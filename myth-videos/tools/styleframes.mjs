// Renders the style-option mockups (styleframes/*.html) to images: node tools/styleframes.mjs [name ...]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.woff': 'font/woff', '.svg': 'image/svg+xml' };
const srv = http.createServer((req, rsp) => { const p = path.normalize(path.join(ROOT, decodeURIComponent(req.url.split('?')[0])));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { rsp.writeHead(404); return rsp.end(); }
  rsp.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(rsp); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const port = srv.address().port;
const browser = await chromium.launch({ args: ['--font-render-hinting=none', '--disable-lcd-text'] });
const names = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(path.join(ROOT, 'styleframes')).filter((f) => f.endsWith('.html')).map((f) => f.replace('.html', ''));
fs.mkdirSync(path.join(ROOT, 'out/styles'), { recursive: true });
for (const n of names) {
  const page = await (await browser.newContext({ viewport: { width: 3240, height: 1920 }, deviceScaleFactor: 1 })).newPage();
  page.on('pageerror', (e) => console.error(`  [${n}]`, e.message)); page.on('console', (m) => { if (m.type() === 'error') console.error(`  [${n}]`, m.text()); });
  await page.goto(`http://127.0.0.1:${port}/styleframes/${n}.html`);
  await page.waitForFunction('window.__done === true', null, { timeout: 20000 }).catch(() => console.error(`  [${n}] never signalled done`));
  await page.evaluate(() => document.fonts.ready);
  const png = path.join(ROOT, 'out/styles', `${n}.png`);
  await page.screenshot({ path: png });
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', png, '-vf', 'scale=2430:1440:flags=lanczos', '-q:v', '2', path.join(ROOT, 'out/styles', `${n}.jpg`)]);
  console.log('rendered', n);
  await page.context().close();
}
await browser.close(); srv.close();
