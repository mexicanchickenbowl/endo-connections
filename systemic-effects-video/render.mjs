#!/usr/bin/env node
// Frame-accurate renderer: seeks the page to each frame time, screenshots it, pipes frames to ffmpeg.
// usage: node render.mjs --theme whiteboard --mode full --out out/video.mp4 [--from 0 --to 10] [--workers 4] [--still 3.5,8]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => {
  if (v.startsWith('--')) a.push([v.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : true]);
  return a;
}, []));
const FPS = +(args.fps || 30);
const theme = args.theme || 'whiteboard';
const mode = args.mode || 'full';
const format = args.format || 'landscape';   // or portrait (1080x1920)
const cut = args.cut || 'full';               // or reel
const voice = args.voice || '';               // or jack
const VIEW = format === 'portrait' ? { width: 1080, height: 1920 } : { width: 1920, height: 1080 };
const QS = `theme=${theme}&mode=${mode}&format=${format}&cut=${cut}${voice ? '&voice=' + voice : ''}${args.captions === '0' ? '&captions=0' : ''}`;
const out = path.resolve(ROOT, args.out || `out/${mode}-${theme}.mp4`);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };

function serve() {
  return new Promise((res) => {
    const s = http.createServer((req, rsp) => {
      const p = path.normalize(path.join(ROOT, decodeURIComponent(req.url.split('?')[0])));
      if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { rsp.writeHead(404); return rsp.end(); }
      rsp.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' });
      fs.createReadStream(p).pipe(rsp);
    }).listen(0, '127.0.0.1', () => res(s));
  });
}

async function openPage(server) {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: VIEW, deviceScaleFactor: 1 });
  page.on('console', (m) => { if (m.type() === 'error') console.error('[page]', m.text()); });
  page.on('pageerror', (e) => console.error('[pageerror]', e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/src/index.html?${QS}`);
  await page.waitForFunction(() => window.READY || window.ERROR, null, { timeout: 60000 });
  const err = await page.evaluate(() => window.ERROR);
  if (err) throw new Error(err);
  const duration = await page.evaluate(() => window.DURATION);
  return { browser, page, duration };
}

async function renderRange(from, to, file) {
  const server = await serve();
  const { browser, page, duration } = await openPage(server);
  const end = Math.min(to ?? duration, duration);
  const f0 = Math.round(from * FPS), f1 = Math.round(end * FPS);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', String(FPS), file], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((r, j) => ff.on('close', (c) => (c === 0 ? r() : j(new Error('ffmpeg ' + c)))));
  for (let f = f0; f < f1; f++) {
    await page.evaluate((t) => window.seek(t), f / FPS);
    const buf = await page.screenshot({ type: 'jpeg', quality: 95 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if ((f - f0) % 150 === 0) process.stdout.write(`  [${path.basename(file)}] ${f - f0}/${f1 - f0}\n`);
  }
  ff.stdin.end();
  await done; await browser.close(); server.close();
}

async function stills(times) {
  const server = await serve();
  const { browser, page, duration } = await openPage(server);
  fs.mkdirSync(path.join(ROOT, 'out/stills'), { recursive: true });
  for (const t of times) {
    const tt = t < 0 ? duration + t : t;
    await page.evaluate((x) => window.seek(x), tt);
    const p = path.join(ROOT, `out/stills/${args.name || mode + '-' + theme}-${tt.toFixed(2)}.png`);
    await page.screenshot({ path: p });
    console.log(p);
  }
  console.log('duration', duration);
  await browser.close(); server.close();
}

async function main() {
  fs.mkdirSync(path.dirname(out), { recursive: true });
  if (args.still) return stills(String(args.still).split(',').map(Number));
  if (args.worker) return renderRange(+args.from, +args.to, out);
  // discover duration, then fan out
  const server = await serve();
  const { browser, duration } = await openPage(server);
  await browser.close(); server.close();
  const from = +(args.from || 0), to = Math.min(+(args.to || duration), duration);
  const n = Math.max(1, +(args.workers || 4));
  const span = (to - from) / n;
  const parts = [];
  const t0 = Date.now();
  await Promise.all(Array.from({ length: n }, (_, i) => new Promise((res, rej) => {
    const a = Math.round((from + i * span) * FPS) / FPS, b = i === n - 1 ? to : Math.round((from + (i + 1) * span) * FPS) / FPS;
    const part = out.replace(/\.mp4$/, `.part${i}.mp4`);
    parts.push(part);
    const c = spawn(process.execPath, [fileURLToPath(import.meta.url), '--worker', '--theme', theme, '--mode', mode, '--format', format, '--cut', cut, ...(voice ? ['--voice', voice] : []), ...(args.captions === '0' ? ['--captions', '0'] : []), '--fps', String(FPS), '--from', String(a), '--to', String(b), '--out', part], { stdio: 'inherit' });
    c.on('close', (code) => (code === 0 ? res() : rej(new Error('worker ' + i + ' failed'))));
  })));
  parts.sort();
  const list = out.replace(/\.mp4$/, '.txt');
  fs.writeFileSync(list, parts.map((p) => `file '${p}'`).join('\n'));
  await new Promise((res, rej) => spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', out], { stdio: 'inherit' }).on('close', (c) => (c === 0 ? res() : rej(new Error('concat')))));
  parts.forEach((p) => fs.unlinkSync(p)); fs.unlinkSync(list);
  console.log(`rendered ${out} (${(to - from).toFixed(1)}s) in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
main().catch((e) => { console.error(e); process.exit(1); });
