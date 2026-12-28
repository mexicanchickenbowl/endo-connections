// Frame-accurate renderer: loads a video page in headless Chromium, seeks the timeline frame by frame,
// and pipes screenshots into ffmpeg.
//   node tools/render.mjs still <vid> <t1> <t2> ...      → out/stills/<vid>_<t>.png (+ contact sheet)
//   node tools/render.mjs sheet <vid> <every seconds>    → contact sheets across the whole video
//   node tools/render.mjs pages <vid> [dir]              → one still per page, taken just before the page turns (everything drawn)
//   node tools/render.mjs video <vid> [workers]          → build/<vid>.video.mp4 (silent) + build/<vid>.meta.json
//   node tools/render.mjs cover <vid> [dir]              → out/covers/<nn>-<slug>.jpg, the cover image (src/cover.js)
// THEME=paper|plain|dark|dark-grid before any of these renders another look (default: "theme" in content/videos.json)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
const FPS = 30;

function serve() {
  return new Promise((res) => {
    const srv = http.createServer((req, rsp) => {
      const p = path.normalize(path.join(ROOT, decodeURIComponent(req.url.split('?')[0])));
      if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { rsp.writeHead(404); return rsp.end('not found'); }
      rsp.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      fs.createReadStream(p).pipe(rsp);
    }).listen(0, '127.0.0.1', () => res({ srv, port: srv.address().port }));
  });
}

async function openPage(browser, port, vid, query = '') {
  const ctx = await browser.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error') console.error('  [page]', m.text()); });
  page.on('pageerror', (e) => console.error('  [pageerror]', e.message));
  await page.goto(`http://127.0.0.1:${port}/src/index.html?v=${vid}${process.env.THEME ? `&theme=${process.env.THEME}` : ''}${query}`);
  await page.waitForFunction('window.__ready || window.__error', null, { timeout: 30000 });
  const err = await page.evaluate('window.__error');
  if (err) throw new Error(err);
  return page;
}

const [, , mode, vid, ...rest] = process.argv;
const { srv, port } = await serve();
const browser = await chromium.launch({ args: ['--font-render-hinting=none', '--disable-lcd-text', '--force-color-profile=srgb'] });
fs.mkdirSync(path.join(ROOT, 'out/stills'), { recursive: true });
fs.mkdirSync(path.join(ROOT, 'build'), { recursive: true });

try {
  if (mode === 'still' || mode === 'sheet') {
    const page = await openPage(browser, port, vid);
    const meta = await page.evaluate('window.__meta');
    let times = rest.map(Number);
    if (mode === 'sheet') { const step = Number(rest[0] || 2); const from = Number(rest[1] || 0), to = Number(rest[2] || meta.duration); times = []; for (let t = from; t < to; t += step) times.push(+t.toFixed(2)); }
    const files = [];
    let last = 0;
    for (const t of times) {
      for (let w = Math.floor(last * 4) / 4; w < t; w += .25) await page.evaluate((x) => window.__seek(x), w);  // walk forward so state is exact
      await page.evaluate((x) => window.__seek(x), t); last = t;
      const f = path.join(ROOT, 'out/stills', `${vid}_${t.toFixed(2).padStart(6, '0')}.png`);
      await page.screenshot({ path: f, type: 'png' }); files.push(f);
    }
    if (mode === 'sheet' || files.length > 1) {
      const per = 8;
      for (let i = 0; i < files.length; i += per) {
        const grp = files.slice(i, i + per);
        const out = path.join(ROOT, 'out/stills', `${vid}_sheet_${String(i / per + 1).padStart(2, '0')}.jpg`);
        const inputs = grp.flatMap((f) => ['-i', f]);
        const lab = grp.map((f, k) => `[${k}:v]scale=360:640,drawtext=text='${path.basename(f).replace(/^.*_(\d+\.\d+)\.png$/, '$1')}s':x=10:y=10:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.6[v${k}]`).join(';');
        const cols = Math.min(grp.length, 4), rows = Math.ceil(grp.length / 4);
        const layout = grp.map((_, k) => `${(k % 4) * 360}_${Math.floor(k / 4) * 640}`).join('|');
        execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', `${lab};${grp.map((_, k) => `[v${k}]`).join('')}xstack=inputs=${grp.length}:layout=${layout}:fill=black[o]`, '-map', '[o]', '-frames:v', '1', '-q:v', '3', out].filter(Boolean), { stdio: 'inherit' });
        console.log('sheet', out, `${cols}x${rows}`);
      }
    }
    console.log('stills', files.length, 'duration', meta.duration);
  } else if (mode === 'pages') {
    const page = await openPage(browser, port, vid);
    const meta = await page.evaluate('window.__meta');
    const dir = rest[0] ? path.resolve(rest[0]) : path.join(ROOT, 'out/stills'); fs.mkdirSync(dir, { recursive: true });
    let last = 0;
    for (const [i, [, t1]] of meta.pages.entries()) {
      const t = Math.min(t1, meta.duration) - (i === meta.pages.length - 1 ? .2 : .04);
      for (let w = Math.floor(last * 4) / 4; w < t; w += .25) await page.evaluate((x) => window.__seek(x), w);
      await page.evaluate((x) => window.__seek(x), t); last = t;
      await page.screenshot({ path: path.join(dir, `${vid}_p${i + 1}.png`), type: 'png' });
    }
    console.log('pages', meta.pages.length, '→', dir);
  } else if (mode === 'cover') {
    const page = await openPage(browser, port, vid, '&cover=1');
    const meta = await page.evaluate('window.__meta');
    await page.evaluate((x) => window.__seek(x), meta.duration);
    const dir = rest[0] ? path.resolve(rest[0]) : path.join(ROOT, 'out/covers'); fs.mkdirSync(dir, { recursive: true });
    const png = path.join(ROOT, 'build', `${vid}.cover.png`), out = path.join(dir, `${String(meta.num).padStart(2, '0')}-${meta.slug}.jpg`);
    await page.screenshot({ path: png, type: 'png' });
    // full-colour JPEG (no chroma subsampling), so thin red and blue pen lines stay crisp
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', png, '-vf', 'format=yuvj444p', '-q:v', '2', out], { stdio: 'inherit' });
    console.log('cover', out);
  } else if (mode === 'video') {
    const workers = Number(rest[0] || 3);
    const probe = await openPage(browser, port, vid);
    const meta = await probe.evaluate('window.__meta');
    await probe.context().close();
    const total = Math.round(meta.duration * FPS);
    fs.writeFileSync(path.join(ROOT, 'build', `${vid}.meta.json`), JSON.stringify(meta, null, 1));
    const per = Math.ceil(total / workers);
    const t0 = Date.now(); let done = 0;
    const segs = await Promise.all(Array.from({ length: workers }, async (_, wi) => {
      const a = wi * per, b = Math.min(total, a + per);
      if (a >= b) return null;
      const page = await openPage(browser, port, vid);
      for (let w = 0; w < a / FPS; w += .25) await page.evaluate((x) => window.__seek(x), w);
      const seg = path.join(ROOT, 'build', `${vid}.seg${wi}.mp4`);
      const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
        '-vf', 'scale=1080:1920:in_range=pc:out_range=tv:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int,format=yuv420p',
        '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-profile:v', 'high', '-level', '4.2', '-g', '60', '-bf', '2',
        '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-video_track_timescale', '15360', seg], { stdio: ['pipe', 'inherit', 'inherit'] });
      const cdp = await page.context().newCDPSession(page);
      for (let f = a; f < b; f++) {
        await page.evaluate((x) => window.__seek(x), f / FPS);
        const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true });
        const buf = Buffer.from(data, 'base64');
        if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
        if (++done % 150 === 0) { const el = (Date.now() - t0) / 1000; console.log(`  ${vid} ${done}/${total} frames  ${(done / el).toFixed(1)} fps  eta ${Math.round((total - done) / (done / el))}s`); }
      }
      ff.stdin.end();
      await new Promise((r, j) => ff.on('close', (c) => (c === 0 ? r() : j(new Error('ffmpeg exit ' + c)))));
      await page.context().close();
      return seg;
    }));
    const list = path.join(ROOT, 'build', `${vid}.concat.txt`);
    fs.writeFileSync(list, segs.filter(Boolean).map((s) => `file '${s}'`).join('\n'));
    const out = path.join(ROOT, 'build', `${vid}.video.mp4`);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', out], { stdio: 'inherit' });
    segs.filter(Boolean).forEach((s) => fs.unlinkSync(s)); fs.unlinkSync(list);
    console.log(`rendered ${out}: ${total} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  } else {
    console.error('usage: render.mjs still|sheet|pages|cover|video <vid> ...');
  }
} finally {
  await browser.close(); srv.close();
}
