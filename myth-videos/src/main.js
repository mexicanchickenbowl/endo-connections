import { createContext } from './lib.js';
import { setPalette, DARK } from './sk.js';

const params = new URLSearchParams(location.search);
const vid = params.get('v') || 'v1';
const stage = document.getElementById('stage');

try {
  const isCover = !!params.get('cover');   // ?cover=1 draws the video's cover image instead of the video (see cover.js)
  const [content, timing] = await Promise.all([
    fetch('/content/videos.json').then((r) => r.json()),
    isCover ? { words: [], scenes: [], duration: 3, voEnd: 0 } : fetch(`/content/timing/${vid}.json`).then((r) => r.json()),
  ]);
  const video = content.videos.find((v) => v.id === vid);
  gsap.registerPlugin(MotionPathPlugin, DrawSVGPlugin, CustomEase);
  gsap.ticker.lagSmoothing(0);
  await Promise.all([
    document.fonts.load('700 100px Kalam'), document.fonts.load('400 40px Kalam'),
    document.fonts.load('400 50px PHand'), document.fonts.load('800 52px InterV'),
  ]);
  await document.fonts.ready;

  // look: plain (paper, no grid) · paper (graph-paper pad) · dark (blackboard, no grid) · dark-grid; the series' own is set in videos.json
  const theme = params.get('theme') || content.theme || 'paper';
  if (theme.startsWith('dark')) { setPalette(DARK); stage.classList.add('theme-dark'); }
  if (theme === 'plain' || theme === 'dark') stage.classList.add('no-grid');
  const ctx = createContext({ stage, video, timing, series: content.series });
  if (isCover) stage.classList.add('cover');
  const mod = await import(isCover ? './cover.js' : `./scenes/${vid}.js`);
  mod.default(ctx);
  ctx.finish();
  ctx.seek(parseFloat(params.get('t') || '0'));

  window.__seek = (t) => ctx.seek(t);
  window.__meta = { id: vid, num: video.num, slug: video.slug, duration: ctx.D, fps: 30, sfx: ctx.sfxCues, pages: ctx.scenes.map((s) => [+s.t0.toFixed(3), +s.t1.toFixed(3)]) };
  window.__ready = true;

  // optional live preview: ?play=1 scales the stage to the window and plays with the mixed audio if present
  if (params.get('play')) {
    const fit = () => { const s = Math.min(innerWidth / 1080, innerHeight / 1920); stage.style.transform = `scale(${s})`; };
    fit(); addEventListener('resize', fit);
    const t0 = performance.now(); const loop = () => { ctx.seek(((performance.now() - t0) / 1000) % ctx.D); requestAnimationFrame(loop); }; loop();
  }
} catch (e) {
  window.__error = String(e && e.stack || e);
  document.body.insertAdjacentHTML('beforeend', `<pre style="position:fixed;inset:0;color:#f66;background:#000;font:20px monospace;padding:40px;white-space:pre-wrap;z-index:9999">${window.__error}</pre>`);
}
