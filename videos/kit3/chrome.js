// Frame furniture drawn by the kit on every frame (scenes never redraw it), plus the small HUD vocabulary of the
// original reel: pill, source line, meters, ticks, impact effects, kinetic words.
import { C, F, TAU, OW, OH, clamp, lerp, inv, ease, rgba, mulberry32, pass } from './engine/core.js';
import { text, measure, rrect, circle, glow, line, full } from './engine/draw.js';

export const HANDLE = '@natebrooksendo';
// Instagram safe areas, in frame pixels. Key content stays inside SAFE; the picture itself may bleed to every edge.
export const SAFE = {
  x0: 64, x1: 1016, y0: 250, y1: 1500,             // nothing that must be read goes outside this box
  stage: { x0: 40, x1: 1040, y0: 560, y1: 1330 },  // where the picture lives (below the headline, above the source line)
  buttonsX: 930, buttonsY: 1000,                   // right-edge buttons: keep labels left of x 930 when below y 1000
  headY: 430, srcY: 1392, capY: 1470,
};
export const fadeUp = (ctx, a, dy, fn) => { if (a <= 0.003) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(0, dy); fn(); ctx.restore(); };
export const win = (t, t0, t1, f = 0.4, g = f) => Math.min(inv(t0, t0 + f, t), 1 - inv(t1 - g, t1, t));          // 0→1→0
export const sw = (t, t0, t1, f = 0.4, g = f) => Math.min(ease.io2(inv(t0, t0 + f, t)), 1 - ease.io2(inv(t1 - g, t1, t)));
// Largest font size (≤ max) at which str fits in width w.
export function fit(ctx, str, w, max, o = {}) { const m = measure(ctx, str, { size: 100, weight: 800, fam: F.display, track: -3, ...o }); return Math.min(max, (100 * w) / Math.max(1, m)); }

// ---------------------------------------------------------------- captions: short groups, spoken word in yellow
export function makeCaptions(K, { fixes = {}, skip = [], mute = [], y = SAFE.capY, size = 58, maxChars = 21, maxWords = 4, maxW = 820 } = {}) {
  const groups = [];
  for (const b of K.beats) {
    if (skip.includes(b.id)) continue;
    let cur = [];
    const flush = () => { if (cur.length) groups.push({ words: cur }); cur = []; };
    for (const w0 of b.words) {
      const raw = fixes[w0.w] ?? w0.w, w = { t0: w0.t0, t1: w0.t1, s: raw.replace(/[.,:;…]+$/g, ''), brk: /[.?!:;…]$/.test(raw), soft: /,$/.test(raw) };
      const len = cur.reduce((a, x) => a + x.s.length + 1, 0);
      if (cur.length && (w.t0 - cur[cur.length - 1].t1 > 0.42 || cur.length >= maxWords || len + w.s.length > maxChars)) flush();
      cur.push(w);
      if (w.brk || (w.soft && cur.length >= 2)) flush();
    }
    flush();
  }
  groups.forEach((g, i) => { g.t0 = g.words[0].t0 - 0.06; const last = g.words[g.words.length - 1].t1, nx = groups[i + 1]; g.t1 = Math.min(last + 0.5, nx ? nx.words[0].t0 - 0.06 : 1e9); });
  const mc = new OffscreenCanvas(8, 8).getContext('2d');
  return {
    groups,
    draw(ctx, t) {
      const g = groups.find(q => t >= q.t0 && t < q.t1); if (!g || mute.some(([a, b]) => g.words[0].t0 >= a - 0.05 && g.words[0].t0 < b)) return;
      const font = `800 ${size}px ${F.display}`; mc.font = font; mc.letterSpacing = '-1px';
      const sp = size * 0.36, ws = g.words.map(w => mc.measureText(w.s).width), total = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
      const pop = ease.out3(inv(g.t0, g.t0 + 0.1, t)), out = 1 - inv(g.t1 - 0.06, g.t1, t), k = Math.min(1, maxW / total) * lerp(0.9, 1, pop);
      ctx.save(); ctx.globalAlpha = pop * out;
      const gr = ctx.createLinearGradient(0, y - 120, 0, y + 70); gr.addColorStop(0, 'rgba(3,5,9,0)'); gr.addColorStop(0.5, 'rgba(3,5,9,0.5)'); gr.addColorStop(1, 'rgba(3,5,9,0)');
      ctx.fillStyle = gr; ctx.fillRect(0, y - 120, OW, 190);
      ctx.translate(OW / 2, y); ctx.scale(k, k); ctx.font = font; ctx.letterSpacing = '-1px'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
      const xs = []; let x = -total / 2; for (const w of ws) { xs.push(x); x += w + sp; }
      const act = g.words.map((w, i) => t >= w.t0 - 0.04 && (i === g.words.length - 1 || t < g.words[i + 1].t0 - 0.04));
      const tf = (i, fn) => { const w = g.words[i], b = act[i] ? 1 + 0.06 * Math.exp(-Math.max(0, t - w.t0) * 9) : 1; ctx.save(); ctx.translate(xs[i] + ws[i] / 2, -size * 0.34); ctx.scale(b, b); ctx.translate(-ws[i] / 2, size * 0.34); fn(w); ctx.restore(); };
      ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 4; ctx.strokeStyle = 'rgba(4,6,10,0.94)'; ctx.lineWidth = 13;
      g.words.forEach((w, i) => tf(i, q => ctx.strokeText(q.s, 0, 0)));
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
      g.words.forEach((w, i) => tf(i, q => { ctx.fillStyle = act[i] ? C.yellow : t >= q.t0 - 0.04 ? '#FFFFFF' : 'rgba(255,255,255,0.6)'; ctx.fillText(q.s, 0, 0); }));
      ctx.restore();
    },
  };
}

// ---------------------------------------------------------------- headline layout: one or two lines, sized to the safe width
function layoutHead(ctx, str, { size = 88, min = 58, maxW = 950 } = {}) {
  const W = (s, z) => measure(ctx, s, { size: z, weight: 800, fam: F.display, track: -z * 0.03 });
  if (str.includes('\n')) { const L = str.split('\n'); let z = size; while (z > min && L.some(l => W(l, z) > maxW)) z -= 2; return { size: z, lines: L }; }
  const w = str.split(' ');
  for (let z = size; z >= min; z -= 2) {
    if (W(str, z) <= maxW && z === size) return { size: z, lines: [str] };
    let best = null, bd = 1e9;
    for (let i = 1; i < w.length; i++) {
      const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), A = W(a, z), B = W(b, z); if (A > maxW || B > maxW) continue;
      const d = Math.abs(A - B) + (/^(a|an|the|of|or|in|is|to|and|for|not|no|it)$/i.test(w[i - 1]) ? 160 : 0); if (d < bd) { bd = d; best = [a, b]; }
    }
    if (best) return { size: z, lines: best };
    if (W(str, z) <= maxW) return { size: z, lines: [str] };
  }
  return { size: min, lines: [str] };
}

// ---------------------------------------------------------------- top chrome, headline, source line, handle
// o: { pill, chapters: {beatId: 'SHORT TAG'}, headlines: {beatId: false | 'Text' | {text, hi: ['word'], color, size, kicker}},
//      sources: {beatId: false | 'text'}, y, headline: false, source: false, handle: false }
export function makeChrome(K, o = {}) {
  const beats = K.beats, n = beats.length, dur = K.duration, X0 = SAFE.x0, X1 = SAFE.x1, GAP = 8, y = o.y ?? 272, BY = y + 36;
  const span = X1 - X0 - GAP * (n - 1), pillStr = (o.pill ?? K.script.pill ?? 'ENDO EXPLAINER').toUpperCase();
  const mc = new OffscreenCanvas(8, 8).getContext('2d');
  // headline runs: consecutive beats with the same text share one run
  const runs = [];
  if (o.headline !== false) beats.forEach(b => {
    let h = o.headlines?.[b.id]; if (h === false) return; if (typeof h === 'string') h = { text: h };
    const txt = h?.text ?? b.headline; if (!txt) return;
    const last = runs[runs.length - 1];
    if (last && last.text === txt && Math.abs(last.t1 - b.t0) < 0.01) { last.t1 = b.end; return; }
    runs.push({ text: txt, t0: b.t0, t1: b.end, hi: h?.hi ?? [], color: h?.color ?? C.yellow, kicker: h?.kicker ?? o.chapters?.[b.id] ?? null, first: b.i === 0, ...layoutHead(mc, txt, { size: h?.size ?? 88 }) });
  });
  const srcs = beats.map(b => { const s = o.sources?.[b.id]; return { s: o.source === false || s === false ? null : (s ?? b.source ?? null), t0: b.t0, t1: b.end }; });
  const norm = s => s.toLowerCase().replace(/[^a-z0-9%]/g, '');
  return (ctx, t, mode = {}) => {
    const a = mode.cover ? 1 : ease.out3(inv(0, 0.35, t + 0.25)); if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a;
    const sg = ctx.createLinearGradient(0, 0, 0, 620); sg.addColorStop(0, 'rgba(5,7,11,0.86)'); sg.addColorStop(0.5, 'rgba(5,7,11,0.6)'); sg.addColorStop(0.8, 'rgba(5,7,11,0.3)'); sg.addColorStop(1, 'rgba(5,7,11,0)'); ctx.fillStyle = sg; ctx.fillRect(0, 0, OW, 620);
    // pill + beat counter (or chapter tag) + handle
    const pw = measure(ctx, pillStr, { size: 23, weight: 800, fam: F.mono, track: 1.5 }) + 32;
    rrect(ctx, X0, y - 21, pw, 42, 21, { fill: C.yellow });
    text(ctx, pillStr, X0 + 16, y + 8, { size: 23, weight: 800, fam: F.mono, color: '#0A0D14', track: 1.5 });
    const cur = K.beatAt(t), ci = cur.i, cp = ease.out3(inv(cur.t0, cur.t0 + 0.45, t));
    if (!mode.cover) {
      const tag = `${String(ci + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
      text(ctx, tag, X0 + pw + 18 + (1 - cp) * 14, y + 8, { size: 23, weight: 600, fam: F.mono, color: C.ink, track: 3, alpha: 0.86 * (ci ? cp : 1) });
    }
    if (o.handle !== false) text(ctx, HANDLE, X1, y + 8, { size: 22, weight: 600, fam: F.mono, color: C.ink, track: 0.5, align: 'right', alpha: 0.62 });
    if (!mode.cover) {
      let x = X0;
      beats.forEach((b, i) => {
        const w = (span * b.dur) / (dur - beats[0].t0), p = inv(b.t0, b.end, t);
        rrect(ctx, x, BY, w, 7, 3.5, { fill: rgba('#FFFFFF', 0.18) });
        if (p > 0) { rrect(ctx, x, BY, Math.max(7, w * p), 7, 3.5, { fill: i === ci ? C.yellow : rgba('#FFFFFF', 0.8) }); if (i === ci && p < 1) glow(ctx, x + w * p, BY + 3, 22, C.yellow, 0.55); }
        x += w + GAP;
      });
    }
    // headline
    if (!mode.cover) for (let k = 0; k < runs.length; k++) {
      const r = runs[k], nx = runs[k + 1], tin = r.first ? -1 : r.t0 - 0.12, tout = nx && nx.t0 - r.t1 < 0.01 ? nx.t0 - 0.16 : r.t1 >= dur - 0.01 ? 1e9 : r.t1;
      if (t < tin || t > tout) continue;
      const fo = 1 - inv(tout - 0.18, tout, t), z = r.size, y0 = SAFE.headY - (88 - z) * 0.3 + (r.kicker ? 34 : 0);
      if (r.kicker) {
        const pk = ease.out3(inv(tin, tin + 0.5, t)) * fo;
        rrect(ctx, X0, y0 - z * 0.74 - 37, 34 * pk, 6, 3, { fill: r.color, alpha: fo });
        text(ctx, String(r.kicker).toUpperCase(), X0 + 48, y0 - z * 0.74 - 24, { size: 24, weight: 700, fam: F.mono, color: r.color, track: 3.5, alpha: pk });
      }
      r.lines.forEach((ln, i) => {
        const p = ease.out4(inv(tin + i * 0.12, tin + i * 0.12 + 0.6, t)); if (p <= 0) return;
        const yy = y0 + i * z * 1.04 + (1 - p) * 26; let x = X0 - 3;
        ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 4;
        for (const w of ln.split(' ')) {
          const ww = text(ctx, w, x, yy, { size: z, weight: 800, fam: F.display, track: -z * 0.03, alpha: p * fo, color: r.hi.some(q => norm(q) === norm(w)) ? r.color : C.ink });
          x += ww + z * 0.235;
        }
        ctx.restore();
      });
    }
    // source line
    if (!mode.cover) {
      const i = srcs.findIndex(q => t >= q.t0 && t < q.t1), c = srcs[i];
      if (c && c.s) {
        const same = srcs[i - 1]?.s === c.s, nx = srcs[i + 1]?.s === c.s, p = Math.min(same ? 1 : inv(c.t0 + 0.1, c.t0 + 0.45, t), nx ? 1 : inv(c.t1, c.t1 - 0.2, t));
        let size = 22; const str = c.s.toUpperCase(); while (size > 15 && measure(ctx, str, { size, weight: 600, fam: F.mono, track: 1.6 }) > 800) size--;
        src(ctx, str, X0, SAFE.srcY, p, { size });
      }
    }
    ctx.restore();
  };
}

// ---------------------------------------------------------------- cover text: big headline, sub line, pill, handle
// o: { y (baseline of the first headline line), size, maxW, subY, color (of the last headline line), plate: false }
export function drawCover(ctx, script, o = {}) {
  const head = (script.cover_headline || script.title || '').trim(), sub = script.cover_sub || '', X = SAFE.x0, maxW = o.maxW ?? 940;
  const words = head.split(' '); let lines = o.lines, size = o.size ?? 190;
  const W = (s, z) => measure(ctx, s, { size: z, weight: 800, fam: F.display, track: -z * 0.03 });
  if (!lines) {                                                  // balanced split into 1-3 lines, at the largest size that fits
    const cand = [[head]], n = words.length, J = (a, b) => words.slice(a, b).join(' ');
    for (let i = 1; i < n; i++) { cand.push([J(0, i), J(i)]); for (let j = i + 1; j < n; j++) cand.push([J(0, i), J(i, j), J(j)]); }
    let best = 0;
    for (const L of cand) { const ws = L.map(l => W(l, 100)), z = Math.min(size, (100 * maxW) / Math.max(...ws), 600 / L.length) * (1 - 0.04 * L.length) - 0.02 * (Math.max(...ws) - Math.min(...ws)); if (z > best) { best = z; lines = L; } }
  }
  while (size > 60 && (lines.some(l => W(l, size) > maxW) || size * lines.length > 600)) size -= 2;
  const y0 = o.y ?? 560, lh = size * 1.0, yEnd = y0 + (lines.length - 1) * lh;
  if (o.plate !== false) { const g = ctx.createLinearGradient(0, 0, 900, 0); g.addColorStop(0, 'rgba(5,7,11,0.6)'); g.addColorStop(0.6, 'rgba(5,7,11,0.3)'); g.addColorStop(1, 'rgba(5,7,11,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 900, OH); }
  pill(ctx, (o.pill ?? script.pill ?? 'ENDO EXPLAINER').toUpperCase(), X, y0 - size * 0.86 - 46, { size: 26, color: o.pillColor ?? C.teal });
  lines.forEach((l, i) => kword(ctx, l.toUpperCase() === l ? l : l, X - 4, y0 + i * lh, 1, 0, { size, color: i === lines.length - 1 && lines.length > 1 ? (o.color ?? C.yellow) : C.ink }));
  if (sub) {
    const sy = o.subY ?? Math.max(yEnd + 120, 1300); let z = 50; while (z > 30 && measure(ctx, sub, { size: z, weight: 800, fam: F.display, track: -1.4 }) > 860) z -= 2;
    rrect(ctx, X - 2, sy - z * 1.0, 8, z * 1.5, 4, { fill: C.yellow });
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 20;
    text(ctx, sub, X + 32, sy, { size: z, weight: 800, fam: F.display, color: C.ink, track: -1.4 }); ctx.restore();
    text(ctx, HANDLE.toUpperCase(), X + 34, sy + 44, { size: 20, weight: 800, fam: F.mono, color: rgba('#FFFFFF', 0.7), track: 3 });
  } else text(ctx, HANDLE.toUpperCase(), X, yEnd + 70, { size: 20, weight: 800, fam: F.mono, color: rgba('#FFFFFF', 0.7), track: 3 });
}

// ---------------------------------------------------------------- HUD vocabulary of the original reel
export function pill(ctx, str, x, y, o = {}) {
  const size = o.size ?? 26, pp = o.p ?? 1; if (pp <= 0) return 0;
  const p = ease.outBack(clamp(pp), 1.2), tr = o.track ?? 2, w = measure(ctx, str, { size, weight: 800, fam: F.mono, track: tr }) + size * 1.3, h = size * 1.9;
  const x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
  ctx.save(); ctx.globalAlpha *= clamp(pp * 3) * (o.alpha ?? 1); ctx.translate(x0 + w / 2, y); ctx.scale(p, p); ctx.translate(-(x0 + w / 2), -y);
  rrect(ctx, x0, y - h / 2, w, h, h / 2, o.outline ? { stroke: o.color ?? C.yellow, width: 3, fill: rgba('#070A11', 0.82) } : { fill: o.color ?? C.yellow, shadow: 18, shadowColor: 'rgba(0,0,0,.45)' });
  text(ctx, str, x0 + size * 0.65, y + size * 0.36, { size, weight: 800, fam: F.mono, color: o.outline ? (o.color ?? C.yellow) : (o.ink ?? '#0A0D14'), track: tr });
  ctx.restore(); return w;
}
// Boxed mono tag with a leader line to a point: tag(ctx, x, y, dx, dy, 'TIP STUCK', p, color)
export function tag(ctx, x, y, dx, dy, str, p = 1, color = C.red, size = 24) {
  if (p <= 0) return; const e = ease.out3(clamp(p)), w = measure(ctx, str, { size, weight: 800, fam: F.mono, track: 3 }) + size * 1.2, h = size * 1.9;
  const bx = x + dx, by = y + dy, left = dx < 0, x0 = left ? bx - w : bx, ax = left ? bx : bx, ay = by;
  ctx.save(); ctx.globalAlpha *= clamp(p * 2.5);
  circle(ctx, x, y, 5 * e, { fill: color }); circle(ctx, x, y, lerp(5, 14, e), { stroke: color, width: 1.5, alpha: 0.6 });
  line(ctx, x, y, ax, ay, { color, width: 1.5, p: e, alpha: 0.85 });
  rrect(ctx, x0, by - h / 2, w, h, 8, { fill: rgba('#0A0D14', 0.86), stroke: color, width: 2 });
  text(ctx, str, x0 + size * 0.6, by + size * 0.36, { size, weight: 800, fam: F.mono, color, track: 3, alpha: e });
  ctx.restore();
}
// Source line: short rule + mono caps.
export function src(ctx, str, x, y, p = 1, o = {}) {
  if (p <= 0) return; const size = o.size ?? 20, al = o.align ?? 'left', col = o.color ?? '#8792A8';
  const w = measure(ctx, str, { size, weight: 600, fam: F.mono, track: 1.6 }), x0 = al === 'center' ? x - (w + 30) / 2 : al === 'right' ? x - w - 30 : x;
  ctx.save(); ctx.globalAlpha *= ease.out3(clamp(p)) * (o.alpha ?? 1);
  line(ctx, x0, y - size * 0.33, x0 + 20, y - size * 0.33, { color: col, width: 2 });
  text(ctx, str, x0 + 30, y, { size, weight: 600, fam: F.mono, color: col, track: 1.6 });
  ctx.restore();
}
export function tick(ctx, x, y, p, col = C.green, r = 20) {
  if (p <= 0) return; const e = ease.outBack(clamp(p));
  ctx.save(); ctx.globalAlpha *= clamp(p * 3); ctx.translate(x, y); ctx.scale(e, e);
  circle(ctx, 0, 0, r, { fill: rgba(col, 0.18), stroke: col, width: 2.5 });
  ctx.strokeStyle = col; ctx.lineWidth = r * 0.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-r * 0.45, r * 0.05); ctx.lineTo(-r * 0.1, r * 0.4); ctx.lineTo(r * 0.5, -r * 0.35); ctx.stroke(); ctx.restore();
}
export function cross(ctx, x, y, p, col = C.red, r = 20) {
  if (p <= 0) return; const e = ease.outBack(clamp(p));
  ctx.save(); ctx.globalAlpha *= clamp(p * 3); ctx.translate(x, y); ctx.scale(e, e);
  circle(ctx, 0, 0, r, { fill: rgba(col, 0.18), stroke: col, width: 2.5 });
  ctx.strokeStyle = col; ctx.lineWidth = r * 0.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-r * 0.38, -r * 0.38); ctx.lineTo(r * 0.38, r * 0.38); ctx.moveTo(r * 0.38, -r * 0.38); ctx.lineTo(-r * 0.38, r * 0.38); ctx.stroke(); ctx.restore();
}
// Horizontal meter: track + fill (p 0..1).
export function hbar(ctx, x, y, w, h, p, col, o = {}) {
  const a = o.alpha ?? 1; if (a <= 0.003) return;
  ctx.save(); ctx.globalAlpha *= a;
  rrect(ctx, x, y, w, h, h / 2, { fill: rgba('#FFFFFF', o.track ?? 0.08) });
  if (p > 0.002) {
    const fw = Math.max(h, w * clamp(p)), g = ctx.createLinearGradient(x, 0, x + fw, 0); g.addColorStop(0, rgba(o.from ?? col, 0.75)); g.addColorStop(1, rgba(col, 1));
    rrect(ctx, x, y, fw, h, h / 2, { fill: g }); if (o.glow) glow(ctx, x + fw, y + h / 2, h * 1.6, col, 0.5 * o.glow);
    const sh = ctx.createLinearGradient(0, y, 0, y + h); sh.addColorStop(0, rgba('#FFFFFF', 0.28)); sh.addColorStop(0.55, rgba('#FFFFFF', 0));
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, fw, h, h / 2); ctx.clip(); ctx.fillStyle = sh; ctx.fillRect(x, y, fw, h); ctx.restore();
  }
  ctx.restore();
}
// Darken the whole frame behind a title or a punch line.
export const dim = (ctx, a) => { if (a > 0.003) full(ctx, () => { ctx.fillStyle = rgba(C.bg0, a); ctx.fillRect(0, 0, OW, OH); }); };
// Erase the top of what has been drawn so far on this scene layer (3D content running up behind the headline).
export function fadeTop(ctx, y0, y1) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'destination-out';
  const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, OW, y1); ctx.restore();
}
// Keep only a horizontal band of what has been drawn so far on this layer (3D content behind 2D panels).
export function band(ctx, y0, y1, f = 46) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'destination-out';
  let g = ctx.createLinearGradient(0, y0 - f, 0, y0); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, OW, y0);
  g = ctx.createLinearGradient(0, y1, 0, y1 + f); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); ctx.fillStyle = g; ctx.fillRect(0, y1, OW, OH - y1);
  ctx.restore();
}
// Impact: flash, heat, shock rings, sparks with trails, brief colour split. ts = effect time (may be slowed), real = wall time since impact.
export function snapFX(ctx, x, y, ts, o = {}) {
  if (ts < 0) return;
  const { color = C.red, seed = 3, n = 64, power = 1, real = ts, flash = 0.62 } = o;
  if (real < 0.5) pass.aberr = Math.max(pass.aberr, 15 * Math.exp(-real * 8) * power);
  full(ctx, () => { ctx.globalAlpha = flash * Math.exp(-real * 13); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, OW, OH); });
  glow(ctx, x, y, lerp(120, 560, ease.out3(inv(0, 0.5, ts))) * power, color, 0.62 * Math.exp(-ts * 2.3) + 0.13 * Math.exp(-ts * 0.35));
  glow(ctx, x, y, 110 * power, '#FFE9B8', 0.95 * Math.exp(-ts * 6));
  for (const [d, r1, w, col, a0] of [[0, 380, 4, color, 0.95], [0.04, 230, 2, '#FFFFFF', 0.75], [0.1, 560, 1.5, color, 0.5]]) { const q = inv(d, d + 0.8, ts); if (q <= 0 || q >= 1) continue; circle(ctx, x, y, lerp(8, r1, ease.out4(q)) * power, { stroke: col, width: w, alpha: a0 * (1 - q) }); }
  const r = mulberry32(seed); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const ang = r() * TAU, sp = (300 + 1250 * r() * r()) * power, life = 0.4 + 1.0 * r(), hot = r(), lw = 1.6 + 3.2 * r(), drag = 2.4;
    if (ts > life) continue;
    const pos = q => { const f = (1 - Math.exp(-drag * q)) / drag; return [x + Math.cos(ang) * sp * f, y + Math.sin(ang) * sp * f + 330 * q * q]; };
    const [px, py] = pos(ts), [qx, qy] = pos(Math.max(0, ts - 0.04)), a = Math.pow(1 - ts / life, 1.4);
    ctx.strokeStyle = hot > 0.62 ? rgba('#FFF4D6', a) : hot > 0.28 ? rgba('#FFB04A', a) : rgba(color, a); ctx.lineWidth = lw * (0.45 + 0.55 * a);
    ctx.beginPath(); ctx.moveTo(qx, qy); ctx.lineTo(px, py); ctx.stroke();
    if (hot > 0.8) glow(ctx, px, py, 16, '#FFD9A0', 0.5 * a);
  }
  ctx.restore();
}
// Slow motion after an impact: effect time runs at `rate` and eases back to real time over `dur`.
export const slowmo = (ts, rate = 0.14, dur = 0.8) => (ts <= 0 ? ts : ts < dur ? rate * ts + ((1 - rate) * ts * ts) / (2 * dur) : rate * dur + ((1 - rate) * dur) / 2 + (ts - dur));
// Kinetic headline word: slams in with overshoot at t0; optional highlight plate.
export function kword(ctx, str, x, y, t, t0, o = {}) {
  const q = inv(t0, t0 + (o.dur ?? 0.22), t); if (q <= 0) return 0;
  const size = o.size ?? 120, weight = o.weight ?? 800, fam = o.fam ?? F.display, track = o.track ?? -size * 0.03;
  const w = measure(ctx, str, { size, weight, fam, track }), s = lerp(o.from ?? 1.5, 1, ease.outBack(q, 1.1)), cx = o.align === 'center' ? x : o.align === 'right' ? x - w / 2 : x + w / 2;
  ctx.save(); ctx.globalAlpha *= Math.min(1, q * 2.5) * (o.alpha ?? 1); ctx.translate(cx, y - size * 0.35); ctx.scale(s, s); ctx.translate(-cx, -(y - size * 0.35));
  if (o.plate) rrect(ctx, cx - w / 2 - size * 0.14, y - size * 0.86, w + size * 0.28, size * 1.1, size * 0.1, { fill: o.plate });
  ctx.shadowColor = o.shadow ?? 'rgba(0,0,0,0.75)'; ctx.shadowBlur = o.blur ?? 30; ctx.shadowOffsetY = 6;
  if (o.stroke !== false) { ctx.font = `${weight} ${size}px ${fam}`; ctx.letterSpacing = `${track}px`; ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.11; ctx.strokeStyle = o.strokeColor ?? 'rgba(4,6,10,0.85)'; ctx.textAlign = 'left'; ctx.strokeText(str, cx - w / 2, y); ctx.shadowColor = 'transparent'; }
  text(ctx, str, cx - w / 2, y, { size, weight, fam, track, color: o.color ?? C.ink });
  ctx.restore(); return w;
}
