// kit3 renderer: headless Chromium draws every frame (three.js + canvas 2D), ffmpeg encodes.
//   node kit3/render.mjs <slug> --stills=1.2,3.4      full-size stills            -> <slug>/out3/at-1.20.jpg ...
//   node kit3/render.mjs <slug> --stills=1,5,9 --sheet=x   the same times as one contact sheet -> out3/x.jpg
//   node kit3/render.mjs <slug> --sheet                contact sheet, one frame about every 1.5 s -> out3/sheet.jpg
//   node kit3/render.mjs <slug> --strip=4,5.2          12 consecutive moments between two times -> out3/strip.jpg
//   node kit3/render.mjs <slug> --cover                cover -> out3/cover.jpg
//   node kit3/render.mjs <slug> [--workers=3]          full video with sound -> out3/<slug>.mp4 and out3/cover.jpg
// Options: --nocaptions  --nochrome  --from=s --to=s (only that part of the film -> out3/<slug>_from-to.mp4)  --cols=N --w=px (sheets)  --png (stills as PNG)
// <slug> is a folder of videos/ (or a path, or `demo` for kit3/demo).
import { createRequire } from 'module';
import http from 'http'; import fs from 'fs'; import os from 'os'; import path from 'path'; import { spawn, spawnSync, execFileSync } from 'child_process';
import { makeTiming } from './timing.js';
const require = createRequire('/opt/node-tools/node_modules/');
const { chromium } = require('playwright');
const KIT = path.dirname(new URL(import.meta.url).pathname), ROOT = path.dirname(KIT);
const argv = process.argv.slice(2), pos = argv.filter(a => !a.startsWith('--'));
const args = Object.fromEntries(argv.filter(a => a.startsWith('--')).map(a => { const i = a.indexOf('='); return i < 0 ? [a.slice(2), true] : [a.slice(2, i), a.slice(i + 1)]; }));
if (!pos[0] || args.help) { console.log(fs.readFileSync(new URL(import.meta.url).pathname, 'utf8').split('\n').slice(1, 9).map(l => l.replace(/^\/\/ ?/, '')).join('\n')); process.exit(pos[0] ? 0 : 1); }
const dir = [path.resolve(ROOT, pos[0]), path.resolve(KIT, pos[0]), path.resolve(pos[0])].find(d => fs.existsSync(path.join(d, 'scene3.js')));
if (!dir) { console.error(`no scene3.js found for "${pos[0]}" (looked in ${path.join(ROOT, pos[0])})`); process.exit(1); }
if (!dir.startsWith(ROOT + path.sep)) { console.error('the scene folder must be inside ' + ROOT); process.exit(1); }
const slug = path.basename(dir), out = path.join(dir, 'out3'); fs.mkdirSync(out, { recursive: true });
// narration data: the folder itself, or the folder named in <dir>/data.json {"from": "<slug>"}
let dataDir = dir;
if (!fs.existsSync(path.join(dir, 'script.json'))) { const j = JSON.parse(fs.readFileSync(path.join(dir, 'data.json'), 'utf8')); dataDir = path.resolve(ROOT, j.from); }
const J = f => (fs.existsSync(path.join(dataDir, f)) ? JSON.parse(fs.readFileSync(path.join(dataDir, f), 'utf8')) : null);
const K = makeTiming(J('script.json'), J('timing.json'));
const fps = 30, VW = 1080, VH = 1920, workers = Math.max(1, +(args.workers || 3)), crf = args.crf || 17;
const url = d => '/' + path.relative(ROOT, d).split(path.sep).map(encodeURIComponent).join('/');
const preview = !!(args.stills || args.sheet || args.strip || args.cover);

// The machine is shared: at most 3 previews run at once, the rest wait their turn (up to 3 minutes).
if (preview && !process.env.KIT3_NOWAIT) {
  const sd = path.join(os.tmpdir(), 'kit3-slots'); fs.mkdirSync(sd, { recursive: true });
  const nap = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms), t0 = Date.now(); let slot;
  while (!slot && Date.now() - t0 < 180000) {
    for (let i = 0; i < 3 && !slot; i++) { const f = path.join(sd, '' + i); try { fs.writeFileSync(f, '' + process.pid, { flag: 'wx' }); slot = f; } catch { try { const p = +fs.readFileSync(f, 'utf8'); if (p) process.kill(p, 0); } catch (e) { if (e.code === 'ESRCH') fs.rmSync(f, { force: true }); } } }
    if (!slot) nap(150 + Math.random() * 150);
  }
  if (slot) { const free = () => fs.rmSync(slot, { force: true }); process.on('exit', free); for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(1)); }
}

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (req.url === '/favicon.ico') { res.writeHead(204); return res.end(); }
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end('nf'); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  if (req.method === 'HEAD') return res.end(); fs.createReadStream(p).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl', '--disable-gpu-vsync', '--font-render-hinting=none', '--force-color-profile=srgb'] });
const bye = async code => { await browser.close().catch(() => {}); server.close(); process.exit(code); };
async function openPage() {
  const ctx = await browser.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') { const s = m.text(); if (!/GPU stall|GL Driver Message/.test(s)) console.error('[page]', s); } });
  page.on('pageerror', e => console.error('[pageerror]', e.message));
  await page.goto(`${base}/kit3/engine/index.html?dir=${encodeURIComponent(url(dir))}&data=${encodeURIComponent(url(dataDir))}&libs=${['teeth', 'tissue', 'tools', 'hud'].filter(n => fs.existsSync(path.join(KIT, n + '.js'))).join(',')}${args.nocaptions ? '&caps=0' : ''}${args.nochrome ? '&chrome=0' : ''}`);
  await page.waitForFunction('window.__ready || window.__error', null, { timeout: 120000 });
  const err = await page.evaluate('window.__error'); if (err) throw new Error(err);
  const cdp = await ctx.newCDPSession(page);
  return { page, cdp, info: await page.evaluate('window.filmInfo') };
}
async function shot(cdp, fmt = 'png', quality = 92) {
  const r = await cdp.send('Page.captureScreenshot', { format: fmt, quality, optimizeForSpeed: fmt === 'png', clip: { x: 0, y: 0, width: VW, height: VH, scale: 1 } });
  return Buffer.from(r.data, 'base64');
}
const frameAt = (page, t) => page.evaluate(([t, f]) => window.renderFrame(t, f), [t, Math.round(t * fps)]);
async function cover(pg) {
  const { page, cdp } = pg || await openPage();
  await page.evaluate('window.renderCover()');
  const f = path.join(out, 'cover.jpg'); fs.writeFileSync(f, await shot(cdp, 'jpeg', 93)); console.log(f); return f;
}
function sheet(files, labels, name, cols, w) {
  const rows = Math.ceil(files.length / cols), h = Math.round((w * VH) / VW), font = '/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-Bold.ttf';
  const lab = s => (fs.existsSync(font) ? `,drawtext=fontfile=${font}:text='${s}':x=8:y=h-th-8:fontsize=${Math.max(14, Math.round(w / 18))}:fontcolor=white:box=1:boxcolor=black@0.65:boxborderw=5` : '');
  const sc = files.map((_, i) => `[${i}:v]scale=${w}:${h}${lab(labels[i])}[s${i}]`).join(';');
  const lay = files.map((_, i) => `${(i % cols) * (w + 6)}_${Math.floor(i / cols) * (h + 6)}`).join('|');
  const fc = files.length > 1 ? `${sc};${files.map((_, i) => `[s${i}]`).join('')}xstack=inputs=${files.length}:layout=${lay}:fill=0x30343c[o]` : sc.replace('[s0]', '[o]');
  const f = path.join(out, `${name}.jpg`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...files.flatMap(x => ['-i', x]), '-filter_complex', fc, '-map', '[o]', '-frames:v', '1', '-q:v', '3', f]);
  console.log(f, `(${cols}x${rows}, ${files.length} frames)`); return f;
}

try {
  if (args.cover && !args.stills && !args.sheet && !args.strip) { await cover(); await bye(0); }
  if (preview) {
    let times, name = args.sheet === true || !args.sheet ? 'sheet' : args.sheet, asSheet = !!args.sheet, cols = +(args.cols || 0), w = +(args.w || 0);
    if (args.strip) { const [a, b] = String(args.strip).split(',').map(Number); times = [...Array(12)].map((_, i) => a + ((b - a) * i) / 11); asSheet = true; if (!args.sheet) name = 'strip'; cols ||= 6; w ||= 360; }
    else if (args.stills) times = String(args.stills).split(',').map(Number);
    else { const n = Math.min(40, Math.ceil(K.duration / 1.5)); times = [...Array(n)].map((_, i) => +((i * K.duration) / n + (i ? 0.35 : 0)).toFixed(2)); cols ||= 8; w ||= 270; }
    const t0 = Date.now(), pg = await openPage(), tLoad = Date.now() - t0, files = [], tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kit3-'));
    for (const t of times) {
      await frameAt(pg.page, t);
      const f = asSheet ? path.join(tmp, `f${files.length}.jpg`) : path.join(out, `at-${t.toFixed(2)}.${args.png ? 'png' : 'jpg'}`);
      fs.writeFileSync(f, await shot(pg.cdp, args.png && !asSheet ? 'png' : 'jpeg', 92)); files.push(f); if (!asSheet) console.log(f);
    }
    if (asSheet) sheet(files, times.map(t => `${t.toFixed(1)}s ${K.beatAt(t).id}`), name, cols || Math.min(6, files.length), w || 540);
    fs.rmSync(tmp, { recursive: true, force: true });
    if (args.cover) await cover(pg);
    console.log(`${times.length} frames in ${((Date.now() - t0 - tLoad) / 1000).toFixed(1)}s (+${(tLoad / 1000).toFixed(1)}s to load)${K.estimated ? '  [estimated timing: no timing.json]' : ''}`);
    await bye(0);
  }

  // ---- full render
  const probe = await openPage(), info = probe.info;
  const part = args.from !== undefined || args.to !== undefined, T0 = +(args.from || 0), T1 = +(args.to || info.duration);
  const f0 = Math.round(T0 * fps), f1 = Math.round(T1 * fps), N = f1 - f0;
  console.log(`${slug}: ${N} frames (${T0}s to ${T1.toFixed(2)}s) at ${fps} fps, ${workers} workers`);
  const started = Date.now(); let done = 0;
  const chunk = Math.ceil(N / workers), segs = [];
  await Promise.all([...Array(workers)].map(async (_, w) => {
    const a = f0 + w * chunk, b = Math.min(f1, a + chunk); if (a >= b) return;
    const { page, cdp } = w === 0 ? probe : await openPage();
    const seg = path.join(out, `.seg${w}.mp4`); segs[w] = seg;
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'png', '-i', '-',
      '-c:v', 'libx264', '-preset', args.preset || 'medium', '-crf', String(crf), '-pix_fmt', 'yuv420p', '-g', String(fps * 2), '-bf', '2', '-threads', '2',
      '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709', seg], { stdio: ['pipe', 'inherit', 'inherit'] });
    const ffDone = new Promise((res, rej) => ff.on('close', c => (c === 0 ? res() : rej(new Error('ffmpeg ' + c)))));
    for (let f = a; f < b; f++) {
      await page.evaluate(([t, fr]) => window.renderFrame(t, fr), [f / fps, f]);
      const buf = await shot(cdp);
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (++done % 150 === 0) { const el = (Date.now() - started) / 1000; console.log(`${done}/${N}  ${(done / el).toFixed(2)} fps  about ${Math.round((N - done) / (done / el))}s left`); }
    }
    ff.stdin.end(); await ffDone; if (w !== 0) await page.context().close();
  }));
  const list = path.join(out, '.list'), silent = path.join(out, '.silent.mp4'), mp4 = path.join(out, part ? `${slug}_${T0}-${T1}.mp4` : `${slug}.mp4`), mix = path.join(out, '.mix.wav');
  fs.writeFileSync(list, segs.filter(Boolean).map(p => `file '${p.replace(/'/g, "'\\''")}'`).join('\n'));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', silent]);
  const flac = path.join(dataDir, 'narration.flac');
  if (fs.existsSync(flac)) {
    buildAudio(flac, info.duration, info.sfx, mix);
    const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', silent, '-ss', T0.toFixed(3), '-i', mix, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', '-t', (N / fps).toFixed(3), mp4], { stdio: 'inherit' });
    if (r.status) throw Error('mux failed');
  } else fs.renameSync(silent, mp4);
  if (!part) await cover(probe);
  for (const f of [...segs.filter(Boolean), list, silent, mix]) fs.rmSync(f, { force: true });
  const got = +spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-count_packets', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', mp4]).stdout.toString().trim();
  if (got !== N) { fs.rmSync(mp4, { force: true }); throw Error(`${mp4}: ${got} frames, should be ${N}`); }
  const el = (Date.now() - started) / 1000;
  console.log(`${mp4}  ${(N / fps).toFixed(1)}s  rendered in ${Math.round(el)}s (${(el / N).toFixed(2)} s per frame)`);
  await bye(0);
} catch (e) { console.error(String((e && e.stack) || e)); await bye(1); }

// Narration (+ optional sound effects named as in kit2/mix.py) -> 48 kHz wav at about -14 LUFS, peaks limited.
// Reuses kit2/mix.py unchanged, in a private temp folder so it never touches <slug>/out.
function buildAudio(flac, duration, sfx, wav) {
  const py = '/opt/tts/cb/bin/python', mixPy = path.join(ROOT, 'kit2', 'mix.py'), raw = wav + '.raw.wav'; let ok = false;
  if (fs.existsSync(py) && fs.existsSync(mixPy)) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kit3-mix-')); fs.mkdirSync(path.join(tmp, 'out'));
    fs.symlinkSync(flac, path.join(tmp, 'narration.flac')); fs.writeFileSync(path.join(tmp, 'out', '.sfx.json'), JSON.stringify({ duration, events: sfx || [] }));
    const m = spawnSync(py, [mixPy, tmp], { stdio: ['ignore', 'ignore', 'inherit'] });
    if (!m.status) { fs.copyFileSync(path.join(tmp, 'out', '.mix.wav'), raw); ok = true; } else console.error('kit2/mix.py failed: falling back to ffmpeg loudnorm (narration only)');
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  if (!ok) { const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', flac, '-af', `highpass=f=75,loudnorm=I=-14:TP=-2:LRA=11,apad=whole_dur=${duration.toFixed(3)}`, '-ar', '48000', '-ac', '1', raw], { stdio: 'inherit' }); if (r.status) throw Error('audio failed'); }
  // Final trim: bring it to about -14 LUFS and limit at 4x oversampling, so the true peak stays under -1.5 dB after AAC too.
  const meter = f => { const o = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr.toString(), s = o.slice(o.lastIndexOf('Summary:')); return { I: +(s.match(/I:\s+(-?[\d.]+) LUFS/) || [])[1], TP: +(s.match(/Peak:\s+(-?[\d.]+) dBFS/) || [])[1] }; };
  let gain = Math.min(4, Math.max(-6, -14 - meter(raw).I + 0.8)), m;
  for (let k = 0; k < 3; k++) {
    const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', raw, '-af', `volume=${gain.toFixed(2)}dB,aresample=192000,alimiter=limit=0.77:attack=1:release=5:level=false:asc=0,aresample=48000`, '-c:a', 'pcm_s16le', wav], { stdio: 'inherit' }); if (r.status) throw Error('audio failed');
    m = meter(wav); if (Math.abs(m.I + 14) <= 0.3) break; gain += Math.max(-1.5, Math.min(1.5, -14 - m.I));
  }
  fs.rmSync(raw, { force: true });
  console.log(`audio: ${m.I.toFixed(1)} LUFS, true peak ${m.TP.toFixed(1)} dB${ok ? '' : ' (ffmpeg fallback)'}`);
  if (!(m.TP <= -1.8)) throw Error(`audio true peak ${m.TP} dB is too hot`);
}
