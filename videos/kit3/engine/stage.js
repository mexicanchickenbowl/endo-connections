// Page bootstrap + film runner. Scenes draw onto a layer and cross-dissolve over the shared living background;
// the kit then adds the frame furniture (chrome.js), captions, bloom, vignette and grain.
import * as core from './core.js';
import * as draw from './draw.js';
import * as f3d from './file3d.js';
import * as chrome from '../chrome.js';
import { makeTiming } from '../timing.js';
const { C, OW, OH, inv, ease, pass, hexToRgb } = core;
export { OW, OH };

function chroma(ctx, k, A, B) {                                   // brief RGB split on impact
  const [a, ax] = A, [b, bx] = B; ax.globalCompositeOperation = 'copy'; ax.drawImage(ctx.canvas, 0, 0);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, OW, OH); ctx.globalCompositeOperation = 'lighter';
  for (const [col, dx] of [['#FF0000', k], ['#00FF00', 0], ['#0000FF', -k]]) { bx.globalCompositeOperation = 'copy'; bx.drawImage(a, 0, 0); bx.globalCompositeOperation = 'multiply'; bx.fillStyle = col; bx.fillRect(0, 0, OW, OH); ctx.drawImage(b, dx, 0); }
  ctx.restore();
}
const reset = c => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none'; c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0; c.setLineDash([]); c.letterSpacing = '0px'; };

// scenes: [{ id, t0, t1, accent, fadeIn = 0.5, fadeOut = 0.5, cut, draw(ctx, t, lt, frame) }]
export function makeFilm({ scenes, duration, fps = 30, bg = { live: true }, grain = 0.055, bloom = 0.24, overlay = null }) {
  const mk = () => { const c = new OffscreenCanvas(OW, OH); return [c, c.getContext('2d')]; };
  const [layer, lctx] = mk(), cA = mk(), cB = mk();
  for (const s of scenes) { if (!(s.t1 > s.t0)) throw Error(`scene ${s.id}: t1 (${s.t1}) must be after t0 (${s.t0})`); if (typeof s.draw !== 'function') throw Error(`scene ${s.id}: no draw()`); }
  function body(ctx, t, frame, only, clean) {
    pass.aberr = 0;
    let acc = [52, 92, 190];
    for (const s of scenes) { if (!s.accent || t < s.t0 || t > s.t1) continue; const a = Math.min(inv(s.t0, s.t0 + 0.8, t), 1 - inv(s.t1 - 0.8, s.t1, t)), c = hexToRgb(s.accent); acc = acc.map((v, i) => v + (c[i] - v) * Math.max(a, only ? 1 : 0)); }
    reset(ctx); draw.background(ctx, OW, OH, t, { ...bg, accent: acc });
    for (const s of clean ? [] : scenes) {
      const fi = s.fadeIn ?? 0.5, fo = s.fadeOut ?? 0.5;
      if (t < s.t0 - 1e-6 || t > s.t1 + 1e-6) continue;
      const ai = fi > 0 && s.t0 > 0 ? ease.io2(inv(s.t0, s.t0 + fi, t)) : 1, ao = fo > 0 && s.t1 < duration - 1e-3 ? 1 - ease.io2(inv(s.t1 - fo, s.t1, t)) : 1, a = only ? 1 : Math.min(ai, ao);
      if (a <= 0.002) continue;
      reset(lctx); lctx.clearRect(0, 0, OW, OH);
      lctx.save(); s.draw(lctx, t, t - s.t0, frame, s); lctx.restore();
      reset(ctx); ctx.save(); ctx.globalAlpha = a;
      if (!only && (ai < 1 || ao < 1) && !s.cut) { const z = 1 + 0.07 * (1 - ao) - 0.05 * (1 - ai); ctx.translate(OW / 2, 820); ctx.scale(z, z); ctx.translate(-OW / 2, -820); }
      ctx.drawImage(layer, 0, 0); ctx.restore();
    }
    if (pass.aberr > 0.4) chroma(ctx, pass.aberr, cA, cB);
  }
  return {
    duration, fps, scenes,
    render(ctx, t, frame) { body(ctx, t, frame, false); if (overlay) { reset(ctx); overlay(ctx, t, frame); } reset(ctx); draw.finish(ctx, OW, OH, frame, { grain, bloom }); },
    // one still without cross-fades and without the frame furniture; `over` draws on top before bloom and grain
    still(ctx, t, over, clean = false) { const frame = Math.round(t * fps); pass.cover = true; try { body(ctx, t, frame, true, clean); } finally { pass.cover = false; } if (over) { reset(ctx); over(ctx, t, frame); } reset(ctx); draw.finish(ctx, OW, OH, frame, { grain, bloom }); },
  };
}

const LIBS = ['teeth', 'tissue', 'tools', 'hud'];
export async function boot() {
  const Q = new URLSearchParams(location.search), dir = Q.get('dir'), data = Q.get('data') || dir;
  const out = document.getElementById('out'); out.width = OW; out.height = OH; out.style.width = OW + 'px'; out.style.height = OH + 'px';
  const ctx = out.getContext('2d', { alpha: false });
  const faces = ['400', '500', '600', '700', '800'].flatMap(w => [`${w} 24px 'Inter'`, `${w} 24px 'Inter Display'`, `${w} 24px 'JetBrains Mono'`]);
  await Promise.all(faces.map(f => document.fonts.load(f).catch(() => null)));
  await document.fonts.ready;
  const J = async f => { const r = await fetch(`${data}/${f}`, { cache: 'no-store' }); return r.ok ? r.json() : null; };
  const script = await J('script.json'); if (!script) throw Error(`no script.json in ${data}`);
  const K = makeTiming(script, await J('timing.json'));
  // the kit: everything a scene needs, in one bag
  const kit = { ...core, ...draw, ...f3d, ...chrome, core, draw, f3d, chrome, K, script, libErrors: {} };
  kit.stage = () => f3d.stage3d(OW, OH);
  for (const name of LIBS) {
    kit[name] = null;
    if (!(Q.get('libs') || '').split(',').includes(name)) continue;
    try { const m = await import(`/kit3/${name}.js`); kit[name] = m; if (typeof m.init === 'function') await m.init(kit); }
    catch (e) { kit.libErrors[name] = String((e && e.stack) || e); console.warn(`kit3/${name}.js failed to load: ${e && e.message}`); }
  }
  const lib = n => { if (!kit[n]) throw Error(kit.libErrors[n] ? `kit3/${n}.js failed to load:\n${kit.libErrors[n]}` : `kit3/${n}.js does not exist yet`); return kit[n]; };
  kit.need = (...names) => names.map(lib);
  const mod = await import(`${dir}/scene3.js`);
  let R = await mod.build({ K, at: K.at, beats: K.beats, kit, script });
  if (Array.isArray(R)) R = { scenes: R };
  if (!R || !Array.isArray(R.scenes) || !R.scenes.length) throw Error('scene3.js: build() must return an array of scenes or { scenes: [...] }');
  const noCaps = Q.get('caps') === '0' || R.captions === false, noChrome = Q.get('chrome') === '0' || R.chrome === false;
  const caps = noCaps ? null : chrome.makeCaptions(K, typeof R.captions === 'object' ? R.captions : {});
  const furn = noChrome ? null : chrome.makeChrome(K, typeof R.chrome === 'object' ? R.chrome : {});
  const film = makeFilm({ scenes: R.scenes, duration: K.duration, fps: 30, bg: { live: true, ...(R.bg || {}) }, bloom: R.bloom ?? 0.24, grain: R.grain ?? 0.055,
    overlay: (c, t, frame) => { if (R.overlay) { R.overlay(c, t, frame); reset(c); } if (furn) { furn(c, t); reset(c); } if (caps) caps.draw(c, t); } });
  const cov = typeof R.cover === 'number' ? { t: R.cover } : (R.cover || {});
  const coverT = cov.t ?? Math.max(1.4, K.beats[0].t1 - 0.2);
  window.film = film;
  window.filmInfo = { duration: film.duration, fps: film.fps, coverT, estimated: K.estimated, sfx: (R.sfx || []).map(e => ({ t: +(+e.t).toFixed(3), name: e.name, g: e.g ?? 1 })), beats: K.beats.map(b => ({ id: b.id, t0: b.t0, end: b.end })), scenes: R.scenes.map(s => ({ id: s.id, t0: s.t0, t1: s.t1 })), libErrors: kit.libErrors };
  window.renderFrame = (t, frame) => { film.render(ctx, t, frame ?? Math.round(t * film.fps)); return true; };
  window.renderCover = () => {
    film.still(ctx, coverT, (c, t, frame) => {
      if (cov.draw) { cov.draw(c, t, frame); reset(c); }
      if (cov.text !== false) chrome.drawCover(c, script, cov.text || {});
    }, !!cov.clean);
    return true;
  };
  window.__ready = true;
}
