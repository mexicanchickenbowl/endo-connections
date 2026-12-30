// kit3/hud.js: data widgets in the instrument-panel style of "why the file broke".
// Canvas 2D, drawn over the 3D stage. Dark gradient panels, 1 px hairlines, glowing accents, JetBrains Mono tags,
// Inter Display numerals. Every widget is a pure function of its arguments.
//
// Shape of every widget:   hud.widget(ctx, x, y, w, h, data, o)     (frame pixels, 1080 x 1920)
// Time (the same three options everywhere):
//   o.t   film time now (leave out: everything is shown, finished)
//   o.t0  when the widget enters (panel fades up over 0.5 s)
//   at    on the widget or on each row / mark: film time when that value appears. Default: t0 + 0.35 + 0.2 * i.
// Numbers are never counted up: a value is drawn at its final string from its `at` on, with a short scale + glow pop.
// Bars, needles and lines may grow. Smallest text is 30 px; the number that matters is 110 px or more.
import { C, F, TAU, OW, clamp, lerp, inv, ease, rgba, mixCss, hash } from './engine/core.js';
import { text, measure, line, polyline, rrect, rrectPath, circle, arc, glow } from './engine/draw.js';
import { HANDLE } from './chrome.js';

export const MIN = 30;                                             // smallest type a widget may set
const MONO = { fam: F.mono, weight: 700, track: 2.5 }, NUM = { fam: F.display, weight: 800 };
const BIG = 1e6;
const LT = o => ((o.t ?? BIG) - (o.t0 ?? -BIG));                   // seconds since the widget entered
const when = (o, it, i) => it.at ?? (o.t0 == null ? -BIG : o.t0 + 0.35 + (o.stagger ?? 0.2) * i);
const since = (o, at) => (o.t ?? BIG) - at;                       // seconds since a moment
const mono = (ctx, s, x, y, o = {}) => text(ctx, String(s).toUpperCase(), x, y, { size: MIN, ...MONO, color: C.mute, ...o });
const mw = (ctx, s, o = {}) => measure(ctx, String(s).toUpperCase(), { size: MIN, ...MONO, ...o });
const nw = (ctx, s, size, o = {}) => measure(ctx, s, { size, ...NUM, track: -size * 0.035, ...o });
// largest size (<= max, >= min) at which str fits in w
function fitSize(ctx, str, w, max, min = MIN, o = {}) { const m = measure(ctx, str, { size: 100, ...o }); return Math.max(min, Math.min(max, (100 * w) / Math.max(1, m))); }
// break a string into lines no wider than w
function wrap(ctx, str, w, o) { const out = []; let cur = ''; for (const word of String(str).split(' ')) { const nx = cur ? cur + ' ' + word : word; if (cur && measure(ctx, nx, o) > w) { out.push(cur); cur = word; } else cur = nx; } if (cur) out.push(cur); return out; }

// ------------------------------------------------------------------ panel
// The instrument card: gradient body, hairline, lit top edge, accent bar, mono title, optional right-hand tag.
// o: { title, accent, tag, tagColor, alpha, r, bare (no card, title only), glowEdge (0..1 accent wash at the top) }
// Returns the inner rectangle { x, y, w, h } below the title.
export function card(ctx, x, y, w, h, o = {}) {
  const r = o.r ?? 20, acc = o.accent ?? null, pad = o.pad ?? 34;
  ctx.save(); ctx.globalAlpha *= o.alpha ?? 1;
  if (!o.bare) {
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, rgba(o.top ?? '#172033', 0.94)); g.addColorStop(0.5, rgba('#101726', 0.94)); g.addColorStop(1, rgba(o.bottom ?? '#0A0F18', 0.95));
    rrect(ctx, x, y, w, h, r, { fill: g, shadow: 46, shadowY: 18, shadowColor: 'rgba(0,0,0,.6)' });
    ctx.save(); rrectPath(ctx, x, y, w, h, r); ctx.clip();
    if (acc) { const rg = ctx.createRadialGradient(x + w * 0.2, y, 0, x + w * 0.2, y, w * 0.75); rg.addColorStop(0, rgba(acc, 0.11 + 0.2 * (o.glowEdge ?? 0))); rg.addColorStop(1, rgba(acc, 0)); ctx.fillStyle = rg; ctx.fillRect(x, y, w, h); }
    const sh = ctx.createLinearGradient(0, y, 0, y + 70); sh.addColorStop(0, 'rgba(255,255,255,0.055)'); sh.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = sh; ctx.fillRect(x, y, w, 70);   // sheen under the top edge
    const bt = ctx.createLinearGradient(0, y + h - 60, 0, y + h); bt.addColorStop(0, 'rgba(0,0,0,0)'); bt.addColorStop(1, 'rgba(0,0,0,0.28)'); ctx.fillStyle = bt; ctx.fillRect(x, y + h - 60, w, 60);
    ctx.restore();
    rrect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, r, { stroke: rgba('#FFFFFF', 0.1), width: 1 });
    const tl = ctx.createLinearGradient(x, 0, x + w, 0); tl.addColorStop(0, 'rgba(255,255,255,0)'); tl.addColorStop(0.25, 'rgba(255,255,255,0.3)'); tl.addColorStop(0.75, 'rgba(255,255,255,0.12)'); tl.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = tl; ctx.fillRect(x + r, y + 0.5, w - 2 * r, 1);                                       // lit top edge
    if (acc) { rrect(ctx, x + pad, y - 1, 72, 5, 2.5, { fill: acc }); glow(ctx, x + pad + 36, y + 2, 46, acc, 0.5); }
  }
  let top = y + pad;
  if (o.title) {
    mono(ctx, o.title, x + pad, y + pad + 26, { color: o.titleColor ?? rgba('#FFFFFF', 0.78) });
    if (o.tag) mono(ctx, o.tag, x + w - pad, y + pad + 26, { align: 'right', color: o.tagColor ?? acc ?? C.mute });
    top = y + pad + 54;
  }
  ctx.restore();
  return { x: x + pad, y: top, w: w - 2 * pad, h: y + h - pad - top };
}
// Enter animation shared by all widgets: fade up 26 px over 0.5 s, then call body(inner rect).
function frame(ctx, x, y, w, h, o, body) {
  const a = ease.out3(inv(0, o.enter ?? 0.5, LT(o))) * (o.alpha ?? 1); if (a <= 0.003) return null;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(0, (1 - a) * 26);
  const r = o.panel === false ? card(ctx, x, y, w, h, { ...o, bare: true, alpha: 1 }) : card(ctx, x, y, w, h, { ...o, alpha: 1 });
  body(r); ctx.restore(); return r;
}
// A number that appears at its value: 1.22 -> 1 scale with overshoot, a flash of glow that settles. s = seconds since it appeared.
export function numeral(ctx, str, x, y, s, o = {}) {
  if (s < 0) return 0;
  const size = o.size ?? 120, col = o.color ?? C.ink, track = o.track ?? -size * 0.035, al = o.align ?? 'left';
  const w = nw(ctx, str, size, { track, weight: o.weight ?? 800 }), q = inv(0, o.dur ?? 0.3, s), k = lerp(o.from ?? 1.22, 1, ease.outBack(q, 1.6)), fl = Math.exp(-s * 5);
  const cx = al === 'center' ? x : al === 'right' ? x - w / 2 : x + w / 2, cy = y - size * 0.36;
  ctx.save(); ctx.globalAlpha *= clamp(q * 3) * (o.alpha ?? 1); ctx.translate(cx, cy); ctx.scale(k, k); ctx.translate(-cx, -cy);
  if (o.glow !== 0) glow(ctx, cx, cy, Math.max(w, size) * (0.7 + 0.5 * fl), col, (o.halo ?? (col === C.ink ? 0.03 : 0.1)) + 0.3 * fl);
  text(ctx, str, cx - w / 2, y, { size, ...NUM, weight: o.weight ?? 800, track, color: col, glow: (o.glow ?? (col === C.ink ? 0 : 18)) + 46 * fl });
  if (fl > 0.02) text(ctx, str, cx - w / 2, y, { size, ...NUM, weight: o.weight ?? 800, track, color: '#FFFFFF', alpha: 0.85 * fl });
  ctx.restore(); return w;
}
// value + small unit on one baseline, e.g. "13" "%"; returns total width. align applies to the pair.
function valueUnit(ctx, v, unit, x, y, s, o = {}) {
  const size = o.size ?? 120, us = o.unitSize ?? Math.max(MIN, size * 0.42), wv = nw(ctx, v, size), wu = unit ? nw(ctx, unit, us) + size * 0.06 : 0, tot = wv + wu;
  const x0 = o.align === 'center' ? x - tot / 2 : o.align === 'right' ? x - tot : x;
  if (s < 0) return tot;
  numeral(ctx, v, x0, y, s, { ...o, align: 'left' });
  if (unit) text(ctx, unit, x0 + wv + size * 0.06, y, { size: us, ...NUM, weight: 700, color: o.unitColor ?? o.color ?? C.ink, alpha: clamp(s * 6) * 0.9, track: -1 });
  return tot;
}

// ------------------------------------------------------------------ tooth glyphs (icon arrays)
// A small lit molar or single-rooted tooth: pearly crown, ivory root, soft top-left light. No outlines that read as hair.
function toothPath(c, kind) {
  c.beginPath();
  if (kind === 'dot') { c.arc(0, 0.75, 0.46, 0, TAU); return; }   // a plain lit bead: patients, files, visits (never a figure)
  if (kind === 'single') {                                       // premolar from the facial: crown taller than wide, one cusp, one long root
    c.moveTo(-0.3, 0.66); c.bezierCurveTo(-0.37, 0.56, -0.4, 0.36, -0.36, 0.22); c.bezierCurveTo(-0.32, 0.1, -0.16, 0.04, 0, 0.0);
    c.bezierCurveTo(0.16, 0.04, 0.32, 0.1, 0.36, 0.22); c.bezierCurveTo(0.4, 0.36, 0.37, 0.56, 0.3, 0.66);
    c.bezierCurveTo(0.29, 0.92, 0.25, 1.2, 0.16, 1.42); c.bezierCurveTo(0.11, 1.53, -0.02, 1.53, -0.06, 1.42); c.bezierCurveTo(-0.2, 1.18, -0.29, 0.92, -0.3, 0.66);
  } else {                                                       // mandibular molar from the facial: two stout roots, short trunk, narrow furcation
    c.moveTo(-0.43, 0.62); c.bezierCurveTo(-0.55, 0.5, -0.55, 0.2, -0.43, 0.08); c.bezierCurveTo(-0.34, -0.01, -0.2, -0.01, -0.1, 0.06);
    c.bezierCurveTo(-0.04, 0.1, 0.04, 0.1, 0.1, 0.06); c.bezierCurveTo(0.2, -0.01, 0.34, -0.01, 0.43, 0.08); c.bezierCurveTo(0.55, 0.2, 0.55, 0.5, 0.43, 0.62);
    c.bezierCurveTo(0.46, 0.9, 0.46, 1.16, 0.38, 1.4); c.bezierCurveTo(0.34, 1.5, 0.2, 1.5, 0.16, 1.4);            // distal root
    c.bezierCurveTo(0.1, 1.24, 0.08, 1.04, 0.0, 0.96);                                                              // furcation
    c.bezierCurveTo(-0.08, 1.04, -0.1, 1.24, -0.17, 1.4); c.bezierCurveTo(-0.21, 1.5, -0.36, 1.5, -0.4, 1.4);     // mesial root
    c.bezierCurveTo(-0.47, 1.16, -0.46, 0.9, -0.43, 0.62);
  }
  c.closePath();
}
const spriteCache = new Map();
function toothSprite(s, color, kind, lit) {
  const key = `${Math.round(s * 2)}|${color}|${kind}|${lit ? 1 : 0}`; let sp = spriteCache.get(key); if (sp) return sp;
  const S = Math.round(s * 2) / 2, pad = Math.ceil(S * 0.5 + 6), W = Math.ceil(S * 1.1 + pad * 2), H = Math.ceil(S * 1.56 + pad * 2);
  const cv = new OffscreenCanvas(W * 2, H * 2), c = cv.getContext('2d'); c.scale(2, 2); c.translate(W / 2, pad); c.scale(S, S);
  if (!lit) {                                                    // a dark socket for a tooth that is not counted
    toothPath(c, kind); c.fillStyle = 'rgba(160,180,220,0.09)'; c.fill(); c.lineWidth = 1.3 / S; c.strokeStyle = 'rgba(190,205,235,0.26)'; c.stroke();
  } else {
    const tint = color && color !== 'natural';
    const top = tint ? mixCss(color, '#FFFFFF', 0.32) : '#FFFDF6', mid = tint ? color : C.enamel, low = tint ? mixCss(color, '#0B0F18', 0.36) : '#D9BE8A';
    if (tint) { c.save(); c.shadowColor = rgba(color, 0.85); c.shadowBlur = S * 0.3; toothPath(c, kind); c.fillStyle = color; c.fill(); c.restore(); }
    else { c.save(); c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = S * 0.16; c.shadowOffsetY = S * 0.12; toothPath(c, kind); c.fillStyle = C.enamel; c.fill(); c.restore(); }
    c.save(); toothPath(c, kind); c.clip();
    let g = c.createLinearGradient(0, 0, 0, 1.55); g.addColorStop(0, top); g.addColorStop(tint ? 0.45 : 0.3, mid); if (!tint) g.addColorStop(0.42, '#EADBB6'); g.addColorStop(1, low);
    c.fillStyle = g; c.fillRect(-0.7, -0.1, 1.4, 1.8);
    g = c.createLinearGradient(-0.55, 0, 0.55, 0); g.addColorStop(0, 'rgba(255,255,255,0.22)'); g.addColorStop(0.35, 'rgba(255,255,255,0)'); g.addColorStop(0.7, 'rgba(10,14,24,0)'); g.addColorStop(1, 'rgba(10,14,24,0.42)');
    c.fillStyle = g; c.fillRect(-0.7, -0.1, 1.4, 1.8);                                                   // form shadow on the far side
    const hx = kind === 'single' ? -0.12 : -0.2, hy = kind === 'dot' ? 0.55 : 0.22; g = c.createRadialGradient(hx, hy, 0, hx, hy, kind === 'single' ? 0.22 : 0.3); g.addColorStop(0, 'rgba(255,255,255,0.85)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.globalAlpha = tint ? 0.55 : 1; c.fillStyle = g; c.fillRect(-0.6, -0.1, 0.9, 0.7); c.globalAlpha = 1;     // specular on the crown
    if (kind !== 'dot') { c.beginPath(); c.moveTo(-0.46, kind === 'single' ? 0.66 : 0.62); c.quadraticCurveTo(0, kind === 'single' ? 0.73 : 0.7, 0.46, kind === 'single' ? 0.66 : 0.62); } c.lineWidth = 0.035; c.strokeStyle = tint ? 'rgba(0,0,0,0.2)' : 'rgba(150,110,60,0.4)'; if (kind !== 'dot') c.stroke();   // cemento-enamel junction
    c.restore();
  }
  sp = { cv, W, H, pad }; spriteCache.set(key, sp); return sp;
}
// One tooth icon. (x, y) = centre of the crown top edge box: x centre, y top. s = crown width in px (height is 1.55 s).
// o: { color: 'natural' | accent hex, kind: 'molar' | 'single', lit: true, alpha, scale }
export function toothGlyph(ctx, x, y, s, o = {}) {
  const a = o.alpha ?? 1; if (a <= 0.003) return;
  const sp = toothSprite(s, o.color ?? 'natural', o.kind ?? 'molar', o.lit !== false), k = o.scale ?? 1;
  ctx.save(); ctx.globalAlpha *= a;
  if (k !== 1) { ctx.translate(x, y + s * 0.78); ctx.scale(k, k); ctx.translate(-x, -(y + s * 0.78)); }
  ctx.drawImage(sp.cv, x - sp.W / 2, y - sp.pad, sp.W, sp.H); ctx.restore();
}

// ------------------------------------------------------------------ 1. big stat
// stat(ctx, x, y, w, h, '13', { unit: '%', title: 'CANAL LEFT UNFILLED', sub: 'after one paper point', color, at, size })
// The value is a string and is drawn exactly as given. o.size: numeral size (default: as large as fits, 110-230).
export function stat(ctx, x, y, w, h, value, o = {}) {
  const col = o.color ?? C.yellow, at = o.at ?? (o.t0 == null ? -BIG : o.t0 + 0.35), s = since(o, at);
  return frame(ctx, x, y, w, h, { accent: col, ...o, glowEdge: Math.exp(-Math.max(0, s) * 3) * (s >= 0 ? 1 : 0) }, r => {
    const v = String(value), unit = o.unit ?? '', subLines = o.sub ? wrap(ctx, o.sub, r.w, { size: o.subSize ?? 36, weight: 600, fam: F.text }) : [];
    const subH = subLines.length * 46 + (subLines.length ? 14 : 0), availH = r.h - subH;
    let size = o.size ?? clamp(availH * 0.98, 110, 230);
    const tw = z => nw(ctx, v, z) + (unit ? nw(ctx, unit, Math.max(MIN, z * 0.42)) + z * 0.06 : 0);
    while (size > 110 && tw(size) > r.w) size -= 4;
    const by = r.y + (availH + size * 0.72) / 2, al = o.align ?? 'left', ax = al === 'center' ? r.x + r.w / 2 : al === 'right' ? r.x + r.w : r.x - size * 0.03;
    if (s < 0) rrect(ctx, r.x, by - 6, Math.min(r.w, size * 1.4), 6, 3, { fill: rgba('#FFFFFF', 0.09) });   // an empty read-out until the number is said
    valueUnit(ctx, v, unit, ax, by, s, { size, color: col, align: al });
    subLines.forEach((ln, i) => text(ctx, ln, al === 'center' ? r.x + r.w / 2 : al === 'right' ? r.x + r.w : r.x, r.y + availH + 44 + i * 46, { size: o.subSize ?? 36, weight: 600, color: rgba('#FFFFFF', 0.82), align: al, alpha: ease.out3(inv(0.1, 0.5, s)) }));
  });
}

// ------------------------------------------------------------------ 2. N of M icon array
// iconArray(ctx, x, y, w, h, { n: 69, of: 100, label: 'healed' }, { color, cols, kind, at })
// or groups: iconArray(ctx, x, y, w, h, { of: 100, groups: [{ n: 69, color, label, at }, { n: 12, ... }] }, o)
// Exactly n icons are lit, in reading order. The icons light in a 0.45 s sweep that ends at `at`, when the count text lands.
// kind: 'molar' (default) | 'single' (one root) | 'dot' (a bead: patients, files). Columns of 20 get a gap after ten.
// o.header: false hides the "69 of 100" line. o.color 'natural' (default) lights teeth in enamel/ivory; a hex tints them.
export function iconArray(ctx, x, y, w, h, d, o = {}) {
  const of = d.of, groups = d.groups ?? [{ n: d.n, color: o.color ?? 'natural', label: d.label, at: o.at }];
  const acc = o.accent ?? (groups[0].color && groups[0].color !== 'natural' ? groups[0].color : C.teal);
  return frame(ctx, x, y, w, h, { accent: acc, ...o }, r => {
    const multi = groups.length > 1, head = o.header === false ? 0 : (multi ? 0 : 132), foot = multi ? 78 * Math.ceil(groups.length / 2) + 10 : 0;
    const gy = r.y + head, gh = r.h - head - foot;
    const fits = c => { const rows = Math.ceil(of / c), gaps = c > 10 && c % 10 === 0 ? c / 10 - 1 : 0; return Math.min((r.w - gaps * 14) / c / 1.26, gh / rows / 1.74, (o.maxCell ?? 150) / 1.26); };
    let cols = o.cols;
    if (!cols) { let best = 0; for (let c = Math.min(of, 3); c <= Math.min(of, 25); c++) { if (of % c && of > 6) continue; const sz = fits(c) * (c % 5 === 0 ? 1.08 : 1); if (sz > best) { best = sz; cols = c; } } cols = cols ?? Math.min(of, 10); }
    const rows = Math.ceil(of / cols), s = fits(cols), cs = s * 1.26, ch = s * 1.74, dg = cols > 10 && cols % 10 === 0 ? 14 : 0, gw = cols * cs + (dg ? (cols / 10 - 1) * dg : 0);
    const gx = r.x + (r.w - gw) / 2 + cs / 2, gy0 = gy + (gh - rows * ch) / 2 + (ch - s * 1.5) / 2, lt = LT(o);
    let k = 0; const starts = groups.map(g => { const a = k; k += g.n; return a; });
    for (let i = 0; i < of; i++) {
      const cx = gx + (i % cols) * cs + (dg ? Math.floor((i % cols) / 10) * dg : 0), cy = gy0 + Math.floor(i / cols) * ch, ga = ease.out3(inv(0.1 + 0.35 * (i / of), 0.4 + 0.35 * (i / of), lt));
      toothGlyph(ctx, cx, cy, s, { lit: false, kind: o.kind, alpha: ga });
      const gi = starts.findIndex((a, j) => i >= a && i < a + groups[j].n); if (gi < 0) continue;
      const g = groups[gi], q = since(o, when(o, g, gi)) + 0.45 - 0.4 * ((i - starts[gi]) / Math.max(1, g.n)), p = inv(0, 0.2, q); if (p <= 0) continue;
      if (q < 0.4) glow(ctx, cx, cy + s * 0.5, s * 1.1, g.color && g.color !== 'natural' ? g.color : '#FFF3D0', 0.3 * (1 - q / 0.4));
      toothGlyph(ctx, cx, cy, s, { color: g.color ?? 'natural', kind: o.kind, alpha: clamp(p * 2), scale: lerp(1.35, 1, ease.outBack(p, 1.4)) });
    }
    if (head) {
      const g = groups[0], sv = since(o, when(o, g, 0)), col = g.color && g.color !== 'natural' ? g.color : (o.numColor ?? C.ink), size = o.size ?? 118;
      const wv = nw(ctx, String(g.n), size);
      numeral(ctx, String(g.n), r.x - 4, r.y + 98, sv, { size, color: col });
      if (sv < 0) rrect(ctx, r.x, r.y + 92, 120, 6, 3, { fill: rgba('#FFFFFF', 0.09) });
      const ox = r.x + (sv >= 0 ? wv + 18 : 140);
      text(ctx, `of ${of}`, ox, r.y + 98, { size: 54, ...NUM, weight: 700, color: rgba('#FFFFFF', 0.62), track: -1.5 });
      if (g.label) { const lw = r.w - (ox - r.x) - nw(ctx, `of ${of}`, 54) - 30, lines = wrap(ctx, g.label, Math.max(160, lw), { size: 38, weight: 700, fam: F.text }).slice(0, 2);
        lines.forEach((ln, i) => text(ctx, ln, r.x + r.w, r.y + 98 - (lines.length - 1 - i) * 46, { size: 38, weight: 700, color: col === C.ink ? rgba('#FFFFFF', 0.9) : col, align: 'right', alpha: ease.out3(inv(0, 0.4, sv)) })); }
    }
    if (multi) groups.forEach((g, gi) => {
      const sv = since(o, when(o, g, gi)), cw = r.w / Math.min(2, groups.length), lx = r.x + (gi % 2) * cw, ly = r.y + r.h - foot + 64 + Math.floor(gi / 2) * 78, col = g.color && g.color !== 'natural' ? g.color : C.ink;
      const wv = numeral(ctx, String(g.n), lx, ly, sv, { size: 72, color: col });
      if (sv >= 0 && g.label) text(ctx, g.label, lx + wv + 16, ly - 4, { size: Math.max(MIN, fitSize(ctx, g.label, cw - wv - 40, 36, MIN, { weight: 600, fam: F.text })), weight: 600, color: rgba('#FFFFFF', 0.85), alpha: clamp(sv * 4) });
    });
  });
}

// ------------------------------------------------------------------ 3. two-group comparison
// compare(ctx, x, y, w, h, [{ label: 'ONE VISIT', value: '89', unit: '%', sub: 'healed', color, at }, { ... }],
//         { verdict: 'NO SIGNIFICANT DIFFERENCE' | { text, p: 'p = 0.42', color, at }, title })
// The two values sit side by side on one baseline; the verdict tag bridges them with a bracket.
export function compare(ctx, x, y, w, h, groups, o = {}) {
  const ver = o.verdict ? (typeof o.verdict === 'string' ? { text: o.verdict } : o.verdict) : null;
  return frame(ctx, x, y, w, h, { accent: groups[0].color ?? C.teal, ...o }, r => {
    const vh = ver ? 118 : 0, ch = r.h - vh, cw = r.w / 2, hasSub = groups.some(g => g.sub), lblH = 40, subH = hasSub ? 50 : 0;
    let size = o.size ?? clamp(ch - lblH - subH - 16, 110, 190);
    for (const g of groups) { const tw = z => nw(ctx, String(g.value), z) + (g.unit ? nw(ctx, g.unit, Math.max(MIN, z * 0.42)) + z * 0.06 : 0); while (size > 110 && tw(size) > cw - 36) size -= 4; }
    const by = r.y + lblH + (ch - lblH - subH + size * 0.72) / 2 + 4, cxs = [];
    line(ctx, r.x + cw, r.y + 6, r.x + cw, r.y + ch - 6, { color: rgba('#FFFFFF', 0.1), width: 1, cap: 'butt' });
    groups.slice(0, 2).forEach((g, i) => {
      const col = g.color ?? (i ? C.blue : C.teal), cx = r.x + cw * i + cw / 2, s = since(o, when(o, g, i)); cxs.push(cx);
      const ls = fitSize(ctx, String(g.label).toUpperCase(), cw - 30, MIN + 2, MIN - 6, MONO);
      circle(ctx, cx - mw(ctx, g.label, { size: ls }) / 2 - 20, r.y + 20, 6, { fill: col, glow: 10 });
      mono(ctx, g.label, cx + 8, r.y + 31, { size: ls, color: col, align: 'center' });
      if (s < 0) rrect(ctx, cx - 60, by - 6, 120, 6, 3, { fill: rgba('#FFFFFF', 0.09) });
      valueUnit(ctx, String(g.value), g.unit, cx, by, s, { size, color: g.numColor ?? C.ink, unitColor: rgba('#FFFFFF', 0.75), align: 'center' });
      if (g.sub) text(ctx, g.sub, cx, by + 50, { size: Math.max(MIN, fitSize(ctx, g.sub, cw - 30, 36, MIN, { weight: 600, fam: F.text })), weight: 600, color: rgba('#FFFFFF', 0.72), align: 'center', alpha: ease.out3(inv(0.05, 0.45, s)) });
    });
    if (ver) {
      const at = ver.at ?? Math.max(...groups.slice(0, 2).map((g, i) => when(o, g, i))) + 0.5, s = since(o, at), p = ease.out3(inv(0, 0.45, s)); if (p <= 0) return;
      const col = ver.color ?? C.yellow, yb = r.y + ch + 26, ym = yb + 44, str = String(ver.text).toUpperCase();
      const ts = fitSize(ctx, str + (ver.p ? '   ' + ver.p : ''), r.w - 90, MIN + 2, 24, MONO), tw = measure(ctx, str, { size: ts, ...MONO, weight: 800 }), pw = ver.p ? measure(ctx, ver.p, { size: ts, ...MONO }) + 26 : 0, bw = tw + pw + 56, bx = r.x + r.w / 2 - bw / 2;
      ctx.save(); ctx.globalAlpha *= clamp(p * 2);
      polyline(ctx, [[cxs[0], yb - 10], [cxs[0], yb + 6], [cxs[1], yb + 6], [cxs[1], yb - 10]], { color: rgba(col, 0.75), width: 2, p });       // bracket from one group to the other
      line(ctx, r.x + r.w / 2, yb + 6, r.x + r.w / 2, ym - 24, { color: rgba(col, 0.75), width: 2, p });
      rrect(ctx, bx, ym - 30, bw, 64, 14, { fill: rgba('#0A0D14', 0.9), stroke: col, width: 2, shadow: 22 * (0.4 + Math.exp(-s * 4)), shadowColor: rgba(col, 0.6) });
      text(ctx, str, bx + 28, ym + ts * 0.36 + 2, { size: ts, ...MONO, weight: 800, color: col });
      if (ver.p) text(ctx, ver.p, bx + bw - 28, ym + ts * 0.36 + 2, { size: ts, ...MONO, color: rgba('#FFFFFF', 0.8), align: 'right' });
      ctx.restore();
    }
  });
}

// ------------------------------------------------------------------ 4. horizontal bars, stacked bar
// One lit bar: glass track, gradient fill with a specular top, glowing leading edge.
export function meter(ctx, x, y, w, h, p, col, o = {}) {
  ctx.save(); ctx.globalAlpha *= o.alpha ?? 1;
  const rr = o.r ?? Math.min(h / 2, 10);
  if (o.track !== false) { rrect(ctx, x, y, w, h, rr, { fill: 'rgba(255,255,255,0.065)' }); rrect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, rr, { stroke: 'rgba(255,255,255,0.08)', width: 1 }); }
  const fw = w * clamp(p);
  if (fw > 1.5) {
    const g = ctx.createLinearGradient(x, 0, x + Math.max(fw, 40), 0); g.addColorStop(0, mixCss(col, '#0B0F18', 0.38)); g.addColorStop(1, rgba(col, 1));
    ctx.save(); rrectPath(ctx, x, y, w, h, rr); ctx.clip();
    ctx.save(); ctx.shadowColor = rgba(col, 0.7); ctx.shadowBlur = 18; ctx.fillStyle = g; ctx.fillRect(x, y, fw, h); ctx.restore();
    const sh = ctx.createLinearGradient(0, y, 0, y + h); sh.addColorStop(0, 'rgba(255,255,255,0.42)'); sh.addColorStop(0.42, 'rgba(255,255,255,0.04)'); sh.addColorStop(1, 'rgba(0,0,0,0.25)');
    ctx.fillStyle = sh; ctx.fillRect(x, y, fw, h);
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(x + fw - 2.5, y, 2.5, h);                      // hot leading edge
    ctx.restore();
    if (o.glow !== 0) glow(ctx, x + fw, y + h / 2, h * 1.5, col, 0.42 * (o.glow ?? 1));
  }
  ctx.restore();
}
// bars(ctx, x, y, w, h, [{ label, value, display, color, at, note }], { max, unit: '%', title, zero: true })
// All bars start on one zero line and share one scale (max: default 100 if unit is '%', else the largest value).
// `display` is the string shown (default value + unit); it appears at `at` while the bar grows to its length.
export function bars(ctx, x, y, w, h, rows, o = {}) {
  return frame(ctx, x, y, w, h, { accent: rows[0]?.color ?? C.teal, ...o }, r => {
    const unit = o.unit ?? '', max = o.max ?? (unit === '%' ? 100 : Math.max(...rows.map(q => q.value))), n = rows.length, rh = r.h / n;
    const ns = clamp(rh * 0.52, 58, o.numSize ?? 112), disp = rows.map(q => q.display ?? `${q.value}${unit}`), numW = Math.max(...disp.map(dd => nw(ctx, dd, ns))) + 26, bw = r.w - numW;
    const bh = clamp(rh * 0.24, 20, 40);
    rows.forEach((q, i) => {
      const col = q.color ?? [C.teal, C.orange, C.yellow, C.blue, C.violet][i % 5], s = since(o, when(o, q, i)), y0 = r.y + i * rh, yb = y0 + rh * 0.5 + 16;
      const ls = Math.max(MIN, fitSize(ctx, q.label, bw - 10, 36, MIN, { weight: 600, fam: F.text }));
      text(ctx, q.label, r.x, yb - 18, { size: ls, weight: 600, color: rgba('#FFFFFF', 0.9) });
      meter(ctx, r.x, yb, bw, bh, ease.out4(inv(0, 0.7, s)) * (q.value / max), col);
      numeral(ctx, disp[i], r.x + r.w, yb + bh - 2, s, { size: ns, color: col, align: 'right', glow: 14 });
      if (q.note) mono(ctx, q.note, r.x, yb + bh + 38, { color: C.mute, alpha: ease.out3(inv(0.1, 0.5, s)) });
      if (i) line(ctx, r.x, y0, r.x + r.w, y0, { color: rgba('#FFFFFF', 0.07), width: 1 });
    });
    if (o.zero !== false) line(ctx, r.x - 0.5, r.y + 8, r.x - 0.5, r.y + r.h - 4, { color: rgba('#FFFFFF', 0.28), width: 1, cap: 'butt' });
  });
}
// stacked(ctx, x, y, w, h, [{ label, value, display, color, at }], { total, unit: '%', title })
// One bar split into exact shares; a legend row per segment carries the label and the number.
export function stacked(ctx, x, y, w, h, segs, o = {}) {
  return frame(ctx, x, y, w, h, { accent: segs[0]?.color ?? C.teal, ...o }, r => {
    const unit = o.unit ?? '', total = o.total ?? segs.reduce((a, q) => a + q.value, 0), n = segs.length, bh = o.barH ?? clamp(r.h * 0.22, 44, 84), lh = (r.h - bh - 22) / n, ns = clamp(lh * 0.8, 56, 96);
    rrect(ctx, r.x, r.y, r.w, bh, 12, { fill: 'rgba(255,255,255,0.065)' });
    let acc = 0;
    ctx.save(); rrectPath(ctx, r.x, r.y, r.w, bh, 12); ctx.clip();
    segs.forEach((q, i) => {
      const col = q.color ?? [C.teal, C.orange, C.yellow, C.blue][i % 4], s = since(o, when(o, q, i)), x0 = r.x + (acc / total) * r.w, fw = (q.value / total) * r.w * ease.out4(inv(0, 0.6, s)); acc += q.value;
      if (fw < 1) return;
      const g = ctx.createLinearGradient(x0, 0, x0 + fw, 0); g.addColorStop(0, mixCss(col, '#0B0F18', 0.3)); g.addColorStop(1, rgba(col, 1)); ctx.fillStyle = g; ctx.fillRect(x0 + (i ? 2 : 0), r.y, fw - (i ? 2 : 0), bh);
      const sh = ctx.createLinearGradient(0, r.y, 0, r.y + bh); sh.addColorStop(0, 'rgba(255,255,255,0.4)'); sh.addColorStop(0.42, 'rgba(255,255,255,0.03)'); sh.addColorStop(1, 'rgba(0,0,0,0.25)'); ctx.fillStyle = sh; ctx.fillRect(x0, r.y, fw, bh);
    });
    ctx.restore();
    rrect(ctx, r.x + 0.5, r.y + 0.5, r.w - 1, bh - 1, 12, { stroke: 'rgba(255,255,255,0.14)', width: 1 });
    segs.forEach((q, i) => {
      const col = q.color ?? [C.teal, C.orange, C.yellow, C.blue][i % 4], s = since(o, when(o, q, i)), ly = r.y + bh + 22 + i * lh + lh * 0.5, dsp = q.display ?? `${q.value}${unit}`;
      if (i) line(ctx, r.x, ly - lh / 2, r.x + r.w, ly - lh / 2, { color: rgba('#FFFFFF', 0.07), width: 1 });
      rrect(ctx, r.x, ly - 14, 28, 28, 7, { fill: col, alpha: s >= 0 ? 1 : 0.25, shadow: s >= 0 ? 14 : 0, shadowColor: rgba(col, 0.7) });
      const nwid = nw(ctx, dsp, ns);
      text(ctx, q.label, r.x + 46, ly + 13, { size: Math.max(MIN, fitSize(ctx, q.label, r.w - nwid - 80, 38, MIN, { weight: 600, fam: F.text })), weight: 600, color: rgba('#FFFFFF', s >= 0 ? 0.92 : 0.4) });
      numeral(ctx, dsp, r.x + r.w, ly + ns * 0.36, s, { size: ns, color: col, align: 'right', glow: 12 });
    });
  });
}

// ------------------------------------------------------------------ 5. odds ratio / confidence interval scale
// forest(ctx, x, y, w, h, [{ label, est, lo, hi, display, color, at }], { min, max, log: true, ticks: [0.25, 0.5, 1, 2, 4],
//        nullAt: 1, nullLabel: 'NO DIFFERENCE', left: 'FEWER FAILURES', right: 'MORE FAILURES', title: 'ODDS RATIO' })
// Each row: a point estimate (diamond) with its interval (whiskers). The dashed line marks no difference.
// A row whose interval crosses the line is drawn white; one that stays on one side is drawn in its colour.
export function forest(ctx, x, y, w, h, rows, o = {}) {
  return frame(ctx, x, y, w, h, { accent: C.teal, title: 'ODDS RATIO', ...o }, r => {
    const log = o.log !== false, nul = o.nullAt ?? 1, lo = o.min ?? Math.min(nul / 2, ...rows.map(q => q.lo)) * (log ? 0.8 : 1), hi = o.max ?? Math.max(nul * 2, ...rows.map(q => q.hi)) * (log ? 1.25 : 1);
    const f = v => (log ? Math.log(v) : v), X = v => r.x + 14 + (r.w - 28) * clamp((f(v) - f(lo)) / (f(hi) - f(lo)));
    const footH = 62 + (o.left || o.right ? 46 : 0), headH = 62, py0 = r.y + headH, py1 = r.y + r.h - footH, rh = (py1 - py0) / rows.length, lt = LT(o);
    const ticks = o.ticks ?? (log ? [0.1, 0.25, 0.5, 1, 2, 4, 10].filter(v => v >= lo && v <= hi) : [lo, nul, hi]);
    line(ctx, r.x, py1, r.x + r.w, py1, { color: rgba('#FFFFFF', 0.28), width: 1, cap: 'butt' });
    ticks.forEach(v => { line(ctx, X(v), py1, X(v), py1 + 10, { color: rgba('#FFFFFF', 0.4), width: 1, cap: 'butt' }); mono(ctx, String(v), X(v), py1 + 46, { align: 'center', color: v === nul ? C.ink : C.mute, track: 0 }); });
    const pn = ease.out3(inv(0.15, 0.7, lt)), xn = X(nul);
    line(ctx, xn, py1, xn, lerp(py1, py0 - 4, pn), { color: rgba('#FFFFFF', 0.75), width: 2, dash: [3, 9], cap: 'butt' });
    const nl = (o.nullLabel ?? 'NO DIFFERENCE').toUpperCase(), nlw = mw(ctx, nl), nx = clamp(xn, r.x + nlw / 2, r.x + r.w - nlw / 2);
    mono(ctx, nl, nx, r.y + 26, { align: 'center', color: C.ink, alpha: pn });
    if (o.left) mono(ctx, '← ' + o.left, r.x, r.y + r.h - 4, { color: C.mute, alpha: pn });
    if (o.right) mono(ctx, o.right + ' →', r.x + r.w, r.y + r.h - 4, { color: C.mute, align: 'right', alpha: pn });
    rows.forEach((q, i) => {
      const s = since(o, when(o, q, i)), crosses = q.lo < nul && q.hi > nul, col = crosses ? (q.crossColor ?? C.ink) : (q.color ?? C.teal), cy = py0 + rh * i + rh * 0.74, p = ease.out3(inv(0, 0.55, s)), ly = py0 + rh * i + Math.min(rh * 0.42, 44);
      if (i) line(ctx, r.x, py0 + rh * i, r.x + r.w, py0 + rh * i, { color: rgba('#FFFFFF', 0.07), width: 1, cap: 'butt' });
      const dsp = q.display ?? `${q.est}  (${q.lo} to ${q.hi})`;
      text(ctx, q.label, r.x, ly, { size: Math.max(MIN, Math.min(36, fitSize(ctx, q.label, r.w * 0.52, 36, MIN, { weight: 600, fam: F.text }))), weight: 600, color: rgba('#FFFFFF', 0.9), alpha: s >= 0 ? 1 : 0.4 });
      if (p <= 0) return;
      text(ctx, dsp, r.x + r.w, ly, { size: MIN, ...MONO, track: 0, color: col, align: 'right', alpha: clamp(s * 5) });
      const xe = X(q.est), xl = lerp(xe, X(q.lo), p), xh = lerp(xe, X(q.hi), p);
      line(ctx, xl, cy, xh, cy, { color: col, width: 3, glow: 12, cap: 'butt' });
      line(ctx, xl, cy - 13, xl, cy + 13, { color: col, width: 3, cap: 'butt' }); line(ctx, xh, cy - 13, xh, cy + 13, { color: col, width: 3, cap: 'butt' });
      const k = lerp(1.6, 1, ease.outBack(inv(0, 0.3, s))) * 15;
      ctx.save(); ctx.translate(xe, cy); ctx.rotate(Math.PI / 4); ctx.shadowColor = rgba(col, 0.9); ctx.shadowBlur = 16 + 30 * Math.exp(-s * 5); ctx.fillStyle = col; ctx.fillRect(-k / 1.2, -k / 1.2, k * 1.67, k * 1.67);
      ctx.shadowColor = 'transparent'; ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(-k / 1.2, -k / 1.2, k * 1.67, k * 0.5); ctx.restore();
    });
  });
}

// ------------------------------------------------------------------ 6. pain scale 0-10
// painScale(ctx, x, y, w, h, [{ value: 6.2, display: '6.2', label: 'BEFORE', color, at }, { value: 1.4, ... }], { title, max: 10 })
// A 0-10 track (calm teal to red). Each mark is a pin with its value above the track.
export function painScale(ctx, x, y, w, h, marks, o = {}) {
  return frame(ctx, x, y, w, h, { accent: C.orange, title: 'PAIN  0 TO 10', ...o }, r => {
    const max = o.max ?? 10, th = 26, ty = r.y + r.h - 78, X = v => r.x + 14 + (r.w - 28) * clamp(v / max), lt = LT(o), pt = ease.out3(inv(0.1, 0.7, lt));
    const g = ctx.createLinearGradient(r.x, 0, r.x + r.w, 0); g.addColorStop(0, C.teal); g.addColorStop(0.35, C.green); g.addColorStop(0.55, C.yellow); g.addColorStop(0.78, C.orange); g.addColorStop(1, C.red);
    ctx.save(); rrectPath(ctx, r.x, ty, r.w * pt, th, th / 2); ctx.clip(); ctx.globalAlpha *= 0.9; ctx.fillStyle = g; ctx.fillRect(r.x, ty, r.w, th);
    const sh = ctx.createLinearGradient(0, ty, 0, ty + th); sh.addColorStop(0, 'rgba(255,255,255,0.45)'); sh.addColorStop(0.45, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(0,0,0,0.3)'); ctx.fillStyle = sh; ctx.fillRect(r.x, ty, r.w, th); ctx.restore();
    for (let v = 0; v <= max; v++) { line(ctx, X(v), ty + th + 6, X(v), ty + th + (v % 5 ? 14 : 20), { color: rgba('#FFFFFF', v % 5 ? 0.3 : 0.6), width: 1.5, cap: 'butt', alpha: pt }); mono(ctx, String(v), X(v), ty + th + 54, { align: 'center', track: 0, color: v % 5 ? C.dim : C.ink, alpha: pt }); }
    const srt = marks.map((m, i) => ({ ...m, i })).sort((a, b) => a.value - b.value), ns = clamp(ty - r.y - 62, 110, o.numSize ?? 150);
    srt.forEach((m, j) => {
      const s = since(o, when(o, m, m.i)); if (s < 0) return;
      const px = X(m.value), col = m.color ?? (m.value / max > 0.66 ? C.red : m.value / max > 0.4 ? C.orange : C.teal), dsp = m.display ?? String(m.value);
      const near = (a, b) => a && b && Math.abs(X(a.value) - X(b.value)) < 330, al = near(m, srt[j + 1]) ? 'right' : near(srt[j - 1], m) ? 'left' : 'center';
      const wv = nw(ctx, dsp, ns), lw = m.label ? mw(ctx, m.label) : 0, bw = Math.max(wv, lw);
      let ax = al === 'right' ? px + 10 : al === 'left' ? px - 10 : px; const loX = r.x + (al === 'center' ? bw / 2 : al === 'right' ? bw : 0), hiX = r.x + r.w - (al === 'center' ? bw / 2 : al === 'left' ? bw : 0); ax = clamp(ax, loX, hiX);
      const yv = ty - 34, p = ease.out3(inv(0, 0.35, s));
      line(ctx, px, ty - 4, px, lerp(ty - 4, ty - 26, p), { color: col, width: 3, cap: 'butt' });
      ctx.save(); ctx.translate(px, ty + th / 2); ctx.shadowColor = rgba(col, 0.9); ctx.shadowBlur = 18; circle(ctx, 0, 0, 17 * ease.outBack(p), { fill: '#0A0D14', stroke: col, width: 5 }); circle(ctx, 0, 0, 6 * p, { fill: '#FFFFFF' }); ctx.restore();
      numeral(ctx, dsp, ax, yv, s, { size: ns, color: col, align: al });
      if (m.label) mono(ctx, m.label, ax, yv - ns * 0.8 - 8, { align: al, color: col, alpha: clamp(s * 4) });
    });
  });
}

// ------------------------------------------------------------------ 7. timeline
// timeline(ctx, x, y, w, h, [{ v: 6, label: '6 months', sub: 'first recall', color, at, big }], { min: 0, max: 48, unit: 'MONTHS',
//          ticks: [0, 12, 24, 36, 48], title, side per mark: 'up' | 'down' })
// A time axis with marks. The lit line runs from the start to the latest mark that has appeared. Labels alternate
// above and below the axis so neighbours do not collide. `big: true` draws that mark's label as a 110 px numeral.
export function timeline(ctx, x, y, w, h, marks, o = {}) {
  return frame(ctx, x, y, w, h, { accent: C.blue, tag: o.title ? o.unit : undefined, tagColor: C.mute, ...o }, r => {
    const min = o.min ?? 0, max = o.max ?? Math.max(...marks.map(m => m.v)), X = v => r.x + 16 + (r.w - 32) * clamp((v - min) / (max - min)), lt = LT(o), pa = ease.out3(inv(0.1, 0.7, lt)), col0 = o.color ?? C.blue;
    // layout first (for every mark, shown or not, so nothing jumps): side by side-with-room, second tier if both sides are taken
    const placed = { up: [], down: [] }, BLK = 100;
    const L = marks.map((m, i) => {
      const ls = m.big ? clamp(m.size ?? 110, 110, 160) : (m.size ?? 44), lw = m.big ? nw(ctx, m.label, ls) : measure(ctx, m.label, { size: ls, weight: 800, fam: F.display, track: -1 }), bw = Math.max(lw, m.sub ? mw(ctx, m.sub) : 0), bh = (m.big ? ls * 0.8 : 50) + (m.sub ? 44 : 0);
      const ax = clamp(X(m.v), r.x + bw / 2, r.x + r.w - bw / 2), hit = (side, tier) => placed[side].some(q => q.tier === tier && ax - bw / 2 - 18 < q.x1 && ax + bw / 2 + 18 > q.x0);
      const order = m.side ? [m.side] : marks.length === 1 || o.alternate === false ? ['up'] : (i % 2 ? ['down', 'up'] : ['up', 'down']);
      let side = order[0], tier = 0, ok = false;
      for (let tr = 0; tr < 3 && !ok; tr++) for (const sd of order) if (!hit(sd, tr)) { side = sd; tier = tr; ok = true; break; }
      placed[side].push({ x0: ax - bw / 2, x1: ax + bw / 2, tier, bh }); return { ls, bw, bh, ax, side, tier };
    });
    const ext = side => (placed[side].length ? Math.max(...placed[side].map(q => 54 + q.tier * BLK + q.bh)) + 8 : 30), eu = ext('up'), ed = Math.max(ext('down'), o.ticks && !placed.down.length ? 64 : 30) + (o.unit && !o.title ? 40 : 0);
    const ay = o.axisY ?? r.y + eu + Math.max(0, (r.h - eu - ed) / 2);
    line(ctx, r.x, ay, lerp(r.x, r.x + r.w, pa), ay, { color: rgba('#FFFFFF', 0.22), width: 4, cap: 'round' });
    (o.ticks ?? []).forEach(v => { const tv = typeof v === 'object' ? v : { v, label: String(v) }; line(ctx, X(tv.v), ay - 9, X(tv.v), ay + 9, { color: rgba('#FFFFFF', 0.45), width: 1.5, cap: 'butt', alpha: pa }); if (!placed.down.length) mono(ctx, tv.label, X(tv.v), ay + 52, { align: 'center', track: 0, alpha: pa }); });
    if (o.unit && !o.title) mono(ctx, o.unit, r.x + r.w, r.y + r.h - 2, { align: 'right', color: C.dim, alpha: pa });
    let reach = min, head = 0;                                            // the lit line travels to each mark as it appears
    marks.forEach((m, i) => { const s = since(o, when(o, m, i)); if (s < 0) return; const p = ease.io2(inv(0, 0.5, s)); reach = Math.max(reach, lerp(reach, m.v, p)); head = Math.max(head, p < 1 ? 1 : 0); });
    if (reach > min) { const g = ctx.createLinearGradient(X(min), 0, X(reach), 0); g.addColorStop(0, rgba(col0, 0.25)); g.addColorStop(1, rgba(col0, 1)); ctx.save(); ctx.shadowColor = rgba(col0, 0.9); ctx.shadowBlur = 14; ctx.strokeStyle = g; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(X(min), ay); ctx.lineTo(X(reach), ay); ctx.stroke(); ctx.restore(); if (head) glow(ctx, X(reach), ay, 40, col0, 0.7); }
    marks.forEach((m, i) => {
      const s = since(o, when(o, m, i)) - 0.3, px = X(m.v), col = m.color ?? col0, { ls, ax, side, tier } = L[i], up = side === 'up', dir = up ? -1 : 1;
      circle(ctx, px, ay, 9, { fill: '#0A0D14', stroke: rgba('#FFFFFF', 0.35), width: 2, alpha: pa });
      if (s < 0) return; const p = ease.out3(inv(0, 0.35, s));
      ctx.save(); ctx.shadowColor = rgba(col, 0.9); ctx.shadowBlur = 16 + 24 * Math.exp(-s * 5); circle(ctx, px, ay, 14 * ease.outBack(p), { fill: col }); ctx.restore(); circle(ctx, px, ay, 5, { fill: '#FFFFFF', alpha: p });
      const stem = 26 + tier * BLK; line(ctx, px, ay + dir * 20, px, ay + dir * lerp(20, 20 + stem, p), { color: rgba(col, 0.8), width: 2, cap: 'butt' });
      const y1 = ay + dir * (20 + stem + 10), yl = up ? y1 - (m.sub ? 44 : 0) : y1 + ls * 0.74, ys = up ? y1 : yl + 42;
      if (m.big) numeral(ctx, m.label, ax, yl, s, { size: ls, color: col, align: 'center' });
      else text(ctx, m.label, ax, yl, { size: ls, weight: 800, fam: F.display, track: -1, color: C.ink, align: 'center', alpha: clamp(s * 5) });
      if (m.sub) mono(ctx, m.sub, ax, ys, { align: 'center', color: col, alpha: clamp(s * 4) });
    });
  });
}

// ------------------------------------------------------------------ 8. gauge
// gauge(ctx, x, y, w, h, 0.72, { display: '2.4', unit: 'N·cm', label: 'TORQUE', state: 'OVER THE LIMIT', limit: 0.6, low: 'LOW',
//       high: 'HIGH', color, at, title })
// value 0..1 along a 240 degree dial. The needle swings to it (0.7 s, with a small overshoot); the read-out appears at `at`.
export function gauge(ctx, x, y, w, h, value, o = {}) {
  const lim = o.limit, over = lim != null && value > lim, col = o.color ?? (over ? C.red : C.teal);
  return frame(ctx, x, y, w, h, { accent: col, ...o }, r => {
    const at = o.at ?? (o.t0 == null ? -BIG : o.t0 + 0.35), s = since(o, at), R = Math.min((r.h - (o.low || o.high ? 80 : 40)) / 1.5, r.w * 0.22), cx = r.x + R + 26, cy = r.y + 36 + R;
    const A0 = Math.PI * (5 / 6), SW = Math.PI * (4 / 3), A = v => A0 + SW * clamp(v), lt = LT(o), pa = ease.out3(inv(0.1, 0.7, lt)), lw = Math.max(12, R * 0.13);
    arc(ctx, cx, cy, R, A0, A(1), { color: rgba('#FFFFFF', 0.1), width: lw, cap: 'round', p: pa });
    if (lim != null) arc(ctx, cx, cy, R, A(lim), A(1), { color: rgba(C.red, 0.55), width: lw, cap: 'round', p: pa });
    for (let i = 0; i <= 12; i++) { const a = A(i / 12), r0 = R - lw / 2 - 8, r1 = r0 - (i % 3 ? 8 : 16); line(ctx, cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, cx + Math.cos(a) * r1, cy + Math.sin(a) * r1, { color: rgba('#FFFFFF', i % 3 ? 0.25 : 0.55), width: 1.5, cap: 'butt', alpha: pa }); }
    const q = inv(0, 0.7, s), v = s < 0 ? 0 : value * (1 - Math.exp(-6 * q) * Math.cos(8 * q)) * (q >= 1 ? 1 : 1) + (q >= 1 ? 0 : 0), vv = clamp(q >= 1 ? value : v, 0, 1.02);
    if (vv > 0.005) { ctx.save(); ctx.shadowColor = rgba(col, 0.9); ctx.shadowBlur = 18; arc(ctx, cx, cy, R, A0, A(Math.min(vv, 1)), { color: col, width: lw, cap: 'round' }); ctx.restore(); }
    if (lim != null) { const a = A(lim); line(ctx, cx + Math.cos(a) * (R - lw), cy + Math.sin(a) * (R - lw), cx + Math.cos(a) * (R + lw), cy + Math.sin(a) * (R + lw), { color: C.red, width: 4, cap: 'butt', glow: 10, alpha: pa }); mono(ctx, o.limitLabel ?? 'LIMIT', cx + Math.cos(a) * (R + lw + 12), cy + Math.sin(a) * (R + lw + 12) + (Math.sin(a) < -0.5 ? 0 : 12), { color: C.red, align: Math.cos(a) > 0.25 ? 'left' : Math.cos(a) < -0.25 ? 'right' : 'center', alpha: pa }); }
    const na = A(vv), nx = cx + Math.cos(na) * (R - lw * 1.1), ny = cy + Math.sin(na) * (R - lw * 1.1);
    ctx.save(); ctx.globalAlpha *= pa; ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 5;
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(na + Math.PI / 2) * 7, cy + Math.sin(na + Math.PI / 2) * 7); ctx.lineTo(nx, ny); ctx.lineTo(cx + Math.cos(na - Math.PI / 2) * 7, cy + Math.sin(na - Math.PI / 2) * 7); ctx.closePath(); ctx.fillStyle = over && s >= 0 ? C.red : '#F3F6FB'; ctx.fill(); ctx.restore();
    const hg = ctx.createRadialGradient(cx - 4, cy - 5, 1, cx, cy, 16); hg.addColorStop(0, '#FFFFFF'); hg.addColorStop(0.5, '#AEB8C6'); hg.addColorStop(1, '#3A4356'); circle(ctx, cx, cy, 15, { fill: hg, alpha: pa }); circle(ctx, cx, cy, 15, { stroke: 'rgba(0,0,0,0.5)', width: 1, alpha: pa });
    if (o.low) mono(ctx, o.low, cx + Math.cos(A0) * R, cy + Math.sin(A0) * R + 50, { align: 'center', color: C.dim, alpha: pa });
    if (o.high) mono(ctx, o.high, cx + Math.cos(A(1)) * R, cy + Math.sin(A(1)) * R + 50, { align: 'center', color: C.dim, alpha: pa });
    const tx = cx + R + lw + 70, tw = r.x + r.w - tx, dsp = o.display ?? String(value), unit = o.unit ?? '';
    let size = clamp(r.h * 0.55, 110, 180); while (size > 110 && nw(ctx, dsp, size) + (unit ? nw(ctx, unit, size * 0.42) + 10 : 0) > tw) size -= 4;
    const by = r.y + r.h * 0.5 + size * 0.36 + (o.label ? 14 : 0) - (o.state ? 18 : 0);
    if (o.label) mono(ctx, o.label, tx, by - size * 0.82, { color: C.mute, alpha: pa });
    if (s < 0) rrect(ctx, tx, by - 6, 120, 6, 3, { fill: rgba('#FFFFFF', 0.09) });
    valueUnit(ctx, dsp, unit, tx - 4, by, s, { size, color: over ? C.red : C.ink, unitColor: rgba('#FFFFFF', 0.7) });
    if (o.state) mono(ctx, o.state, tx, by + 50, { color: col, weight: 800, alpha: ease.out3(inv(0.15, 0.5, s)), size: Math.max(24, fitSize(ctx, String(o.state).toUpperCase(), tw, MIN, 24, MONO)) });
  });
}

// ------------------------------------------------------------------ 9. checklist and verdict
const STATES = {
  yes: [C.green, 'tick'], no: [C.red, 'cross'], maybe: [C.yellow, 'query'], pending: [C.dim, 'dot'],
  favourable: [C.green, 'tick', 'FAVOURABLE'], questionable: [C.yellow, 'query', 'QUESTIONABLE'], unfavourable: [C.red, 'cross', 'UNFAVOURABLE'],
};
function stateIcon(ctx, x, y, r, kind, col, p) {
  if (p <= 0) return; const e = ease.outBack(clamp(p), 1.6);
  ctx.save(); ctx.globalAlpha *= clamp(p * 3); ctx.translate(x, y); ctx.scale(e, e);
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.4, 0, 0, 0, r); g.addColorStop(0, rgba(col, 0.5)); g.addColorStop(1, rgba(col, 0.14));
  ctx.shadowColor = rgba(col, 0.8); ctx.shadowBlur = 14; circle(ctx, 0, 0, r, { fill: g, stroke: col, width: 2.5 }); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = kind === 'dot' ? col : '#FFFFFF'; ctx.lineWidth = r * 0.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
  if (kind === 'tick') { ctx.moveTo(-r * 0.45, r * 0.05); ctx.lineTo(-r * 0.1, r * 0.4); ctx.lineTo(r * 0.5, -r * 0.35); }
  else if (kind === 'cross') { ctx.moveTo(-r * 0.36, -r * 0.36); ctx.lineTo(r * 0.36, r * 0.36); ctx.moveTo(r * 0.36, -r * 0.36); ctx.lineTo(-r * 0.36, r * 0.36); }
  else if (kind === 'query') { ctx.moveTo(-r * 0.26, -r * 0.24); ctx.bezierCurveTo(-r * 0.26, -r * 0.62, r * 0.32, -r * 0.62, r * 0.3, -r * 0.22); ctx.bezierCurveTo(r * 0.28, 0.02 * r, 0, 0, 0, r * 0.22); ctx.moveTo(0, r * 0.5); ctx.lineTo(0, r * 0.52); }
  else { ctx.moveTo(-r * 0.3, 0); ctx.lineTo(r * 0.3, 0); }
  ctx.stroke(); ctx.restore();
}
// checklist(ctx, x, y, w, h, [{ label, sub, state: 'yes' | 'no' | 'maybe' | 'favourable' | 'questionable' | 'unfavourable' | 'pending', chip, at }], { title, numbered })
// One row per item. Before its `at` a row waits dim with its number; then its icon stamps in and the row lights.
// States favourable / questionable / unfavourable also print their word as a chip on the right (chip: false to hide, or a string).
export function checklist(ctx, x, y, w, h, rows, o = {}) {
  return frame(ctx, x, y, w, h, { accent: C.teal, ...o }, r => {
    const n = rows.length, gap = 12, rh = (r.h - gap * (n - 1)) / n;
    rows.forEach((q, i) => {
      const s = since(o, when(o, q, i)), [col, kind, word] = STATES[q.state ?? 'yes'] ?? STATES.yes, on = s >= 0, y0 = r.y + i * (rh + gap), p = ease.out3(inv(0, 0.4, s)), cy = y0 + rh / 2;
      const g = ctx.createLinearGradient(r.x, 0, r.x + r.w, 0); g.addColorStop(0, rgba(col, on ? 0.16 * p + 0.2 * Math.exp(-Math.max(s, 0) * 4) : 0)); g.addColorStop(0.6, rgba(col, 0));
      rrect(ctx, r.x, y0, r.w, rh, 14, { fill: 'rgba(255,255,255,0.035)' }); if (on) rrect(ctx, r.x, y0, r.w, rh, 14, { fill: g });
      rrect(ctx, r.x + 0.5, y0 + 0.5, r.w - 1, rh - 1, 14, { stroke: on ? rgba(col, 0.55) : 'rgba(255,255,255,0.08)', width: on ? 1.5 : 1 });
      if (on) rrect(ctx, r.x, y0 + 12, 4, (rh - 24) * p, 2, { fill: col });
      const ir = Math.min(26, rh * 0.3), ix = r.x + 26 + ir;
      if (!on) { circle(ctx, ix, cy, ir, { stroke: 'rgba(255,255,255,0.28)', width: 2 }); if (o.numbered !== false) text(ctx, String(i + 1), ix, cy + 11, { size: MIN, ...MONO, track: 0, color: 'rgba(255,255,255,0.4)', align: 'center' }); }
      stateIcon(ctx, ix, cy, ir, kind, col, inv(0, 0.3, s));
      const chip = q.chip === false ? null : (q.chip ?? word), cs = MIN - 4, cw = chip ? measure(ctx, chip.toUpperCase(), { size: cs, ...MONO, weight: 800 }) + 36 : 0, tx = ix + ir + 24, tw = r.x + r.w - tx - 20 - (chip ? cw + 16 : 0);
      const ls = Math.max(MIN, Math.min(o.labelSize ?? 40, q.sub ? rh * 0.36 : rh * 0.5, fitSize(ctx, q.label, tw, 40, MIN, { weight: 700, fam: F.display })));
      text(ctx, q.label, tx, cy + (q.sub ? -6 : ls * 0.35), { size: ls, weight: 700, fam: F.display, track: -0.5, color: C.ink, alpha: on ? 1 : 0.38 });
      if (q.sub) text(ctx, q.sub, tx, cy + 32, { size: Math.max(MIN - 2, Math.min(MIN + 2, fitSize(ctx, q.sub, tw, MIN + 2, MIN - 2, { weight: 500, fam: F.text }))), weight: 500, color: rgba('#FFFFFF', 0.62), alpha: on ? p : 0.3 });
      if (chip && on) { const bx = r.x + r.w - cw - 18; ctx.save(); ctx.globalAlpha *= p; rrect(ctx, bx, cy - 25, cw, 50, 10, { fill: rgba(col, 0.16), stroke: col, width: 1.5 }); text(ctx, chip.toUpperCase(), bx + 18, cy + cs * 0.36, { size: cs, ...MONO, weight: 800, color: col }); ctx.restore(); }
    });
  });
}
// verdict(ctx, x, y, w, h, 'questionable', { title: 'PROGNOSIS', levels: ['favourable', 'questionable', 'unfavourable'], at, note })
// The three-step prognosis ladder; the chosen step lights at `at`, the others stay dim. levels may be { key, label } objects.
export function verdict(ctx, x, y, w, h, level, o = {}) {
  const levels = (o.levels ?? ['favourable', 'questionable', 'unfavourable']).map(l => (typeof l === 'string' ? { key: l, label: STATES[l]?.[2] ?? l.toUpperCase() } : l));
  const colOf = l => l.color ?? STATES[l.key]?.[0] ?? C.yellow, pick = levels.find(l => l.key === level) ?? levels[0];
  return frame(ctx, x, y, w, h, { accent: colOf(pick), ...o }, r => {
    const at = o.at ?? (o.t0 == null ? -BIG : o.t0 + 0.5), s = since(o, at), n = levels.length, gap = 12, noteH = o.note ? 56 : 0, rh = (r.h - noteH - gap * (n - 1)) / n;
    levels.forEach((l, i) => {
      const col = colOf(l), on = l === pick && s >= 0, y0 = r.y + i * (rh + gap), cy = y0 + rh / 2, p = on ? ease.out3(inv(0, 0.4, s)) : 0, fl = on ? Math.exp(-s * 4) : 0;
      rrect(ctx, r.x, y0, r.w, rh, 14, { fill: on ? rgba(col, 0.16 + 0.2 * fl) : 'rgba(255,255,255,0.03)', shadow: on ? 26 * (0.5 + fl) : 0, shadowColor: rgba(col, 0.55) });
      rrect(ctx, r.x + 0.5, y0 + 0.5, r.w - 1, rh - 1, 14, { stroke: on ? col : 'rgba(255,255,255,0.08)', width: on ? 2 : 1 });
      const ir = Math.min(24, rh * 0.3); circle(ctx, r.x + 28 + ir, cy, ir * 0.42, { fill: col, alpha: on ? 0 : 0.35 });
      if (on) stateIcon(ctx, r.x + 28 + ir, cy, ir, STATES[l.key]?.[1] ?? 'dot', col, inv(0, 0.3, s));
      const ls = Math.min(on ? 58 : 44, rh * 0.62, fitSize(ctx, l.label, r.w - 120, 58, MIN, { weight: 800, fam: F.display }));
      text(ctx, l.label, r.x + 28 + ir * 2 + 24, cy + ls * 0.35, { size: ls, weight: 800, fam: F.display, track: on ? 0 : 0.5, color: on ? col : rgba('#FFFFFF', 0.34), glow: on ? 14 + 30 * fl : 0 });
    });
    if (o.note) text(ctx, o.note, r.x, r.y + r.h - 6, { size: Math.max(MIN, fitSize(ctx, o.note, r.w, 34, MIN, { weight: 500, fam: F.text })), weight: 500, color: rgba('#FFFFFF', 0.7), alpha: ease.out3(inv(0.2, 0.6, s)) });
  });
}

// ------------------------------------------------------------------ 10. dose bar
// doseBar(ctx, x, y, w, h, { value: 600, max: 3200, unit: 'mg', display: '600', label: 'ONE DOSE', limit: { value: 3200, label: 'DAILY MAX' },
//         ticks: [0, 800, 1600, 2400, 3200], doses: 4 }, { color, at, title })
// A filled track from zero to the dose on a true scale; `doses: n` draws that many equal doses as separate segments
// (each lights 0.12 s after the last). The red line is the limit.
export function doseBar(ctx, x, y, w, h, d, o = {}) {
  const col = o.color ?? C.teal;
  return frame(ctx, x, y, w, h, { accent: col, ...o }, r => {
    const at = o.at ?? (o.t0 == null ? -BIG : o.t0 + 0.35), s = since(o, at), max = d.max ?? d.limit?.value ?? d.value, th = clamp(r.h * 0.2, 36, 56), ty = r.y + r.h - 64 - th, X = v => r.x + r.w * clamp(v / max), lt = LT(o), pa = ease.out3(inv(0.1, 0.6, lt));
    const n = d.doses ?? 1, total = d.value * n, unit = d.unit ?? '', dsp = d.display ?? String(d.value);
    rrect(ctx, r.x, ty, r.w, th, 10, { fill: 'rgba(255,255,255,0.065)', alpha: pa }); rrect(ctx, r.x + 0.5, ty + 0.5, r.w - 1, th - 1, 10, { stroke: 'rgba(255,255,255,0.1)', width: 1, alpha: pa });
    for (let i = 0; i < n; i++) { const p = ease.out4(inv(0, 0.5, s - i * 0.12)); if (p <= 0) continue; const x0 = X(d.value * i) + (i ? 3 : 0), x1 = X(d.value * (i + 1)); meter(ctx, x0, ty, x1 - x0, th, p, col, { track: false, r: 10, glow: i === n - 1 ? 1 : 0 }); }
    (d.ticks ?? []).forEach(v => { line(ctx, X(v), ty + th + 6, X(v), ty + th + 16, { color: rgba('#FFFFFF', 0.4), width: 1.5, cap: 'butt', alpha: pa }); mono(ctx, String(v), clamp(X(v), r.x + mw(ctx, String(v), { track: 0 }) / 2, r.x + r.w - mw(ctx, String(v), { track: 0 }) / 2), ty + th + 52, { align: 'center', track: 0, alpha: pa }); });
    if (d.limit) { const lx = Math.min(X(d.limit.value), r.x + r.w - 2), lp = ease.out3(inv(0, 0.4, since(o, d.limit.at ?? at))); line(ctx, lx, ty + th + 4, lx, lerp(ty + th + 4, ty - 44, lp), { color: C.red, width: 3, cap: 'butt', glow: 10 }); mono(ctx, d.limit.label ?? 'LIMIT', lx < r.x + r.w * 0.6 ? lx + 12 : lx - 12, ty - 20, { color: C.red, align: lx < r.x + r.w * 0.6 ? 'left' : 'right', weight: 800, alpha: lp }); }
    const size = clamp((ty - r.y - (d.limit ? 62 : 22)) / 0.8, 110, 170), by = Math.max(r.y + size * 0.76, Math.min(ty - (d.limit ? 62 : 22), r.y + size * 0.76 + 20));
    if (s < 0) rrect(ctx, r.x, by - 6, 120, 6, 3, { fill: rgba('#FFFFFF', 0.09) });
    const wv = valueUnit(ctx, dsp, unit, r.x - 4, by, s, { size, color: col });
    if (d.label && s >= 0) mono(ctx, d.label, r.x + wv + 26, by - size * 0.36 + 10, { color: rgba('#FFFFFF', 0.8), alpha: clamp(s * 4) });
    if (d.note && s >= 0) mono(ctx, d.note, r.x + wv + 26, by, { color: C.mute, alpha: clamp(s * 4) });
  });
}

// ------------------------------------------------------------------ 11. callout to a projected 3D point
// const [px, py] = st.project(x, y, z);  callout(ctx, px, py, 'Apical foramen', { dx: 220, dy: -120, sub: '0.3 mm', color, t, t0, mono })
// A ring on the point, an elbow leader, a boxed label. dx, dy place the label's near edge relative to the point.
// mono: true sets the label as tracked caps (tag style); value: '0.3 mm' adds a large number line above the label.
export function callout(ctx, px, py, label, o = {}) {
  const s = LT(o), p = inv(0, 0.5, s); if (p <= 0) return;
  const col = o.color ?? C.yellow, dx = o.dx ?? 200, dy = o.dy ?? -110, left = dx < 0, size = Math.max(MIN, o.size ?? (o.mono ? MIN : 36)), e1 = ease.out3(inv(0, 0.6, p)), e2 = ease.out3(inv(0.4, 1, p));
  const str = o.mono ? String(label).toUpperCase() : String(label), topt = o.mono ? { size, ...MONO, weight: 800 } : { size, weight: 700, fam: F.display, track: -0.3 };
  const tw = measure(ctx, str, topt), sw2 = o.sub ? mw(ctx, o.sub) : 0, vs = o.value ? Math.max(64, o.valueSize ?? 84) : 0, vw = o.value ? nw(ctx, o.value, vs) : 0;
  const bw = Math.max(tw, sw2, vw) + 40, bh = size * 1.75 + (o.sub ? 40 : 0) + (o.value ? vs * 0.86 : 0), bx = clamp(px + dx - (left ? bw : 0), 24, OW - 24 - bw), by = py + dy - bh / 2;
  const ax = left ? bx + bw : bx, ay = py + dy, ex = px + Math.sign(dx) * Math.min(Math.abs(ax - px), Math.abs(dy)) * 0.85;
  ctx.save(); ctx.globalAlpha *= (o.alpha ?? 1);
  const pulse = (s % 2.4) / 2.4;
  circle(ctx, px, py, 6 * e1, { fill: col, glow: 14 }); circle(ctx, px, py, lerp(6, 17, e1), { stroke: col, width: 2, alpha: 0.7 * e1 });
  if (o.pulse !== false && e1 >= 1) circle(ctx, px, py, lerp(17, 40, pulse), { stroke: col, width: 1.5, alpha: 0.45 * (1 - pulse) });
  polyline(ctx, [[px, py], [ex, ay], [ax, ay]], { p: e1, color: col, width: 2, alpha: 0.9, glow: 6 });
  if (e2 > 0) {
    ctx.save(); ctx.globalAlpha *= e2; ctx.translate((1 - e2) * (left ? 14 : -14), 0);
    const g = ctx.createLinearGradient(0, by, 0, by + bh); g.addColorStop(0, 'rgba(22,29,45,0.94)'); g.addColorStop(1, 'rgba(9,13,21,0.94)');
    rrect(ctx, bx, by, bw, bh, 12, { fill: g, shadow: 26, shadowY: 8, shadowColor: 'rgba(0,0,0,.6)' }); rrect(ctx, bx + 0.5, by + 0.5, bw - 1, bh - 1, 12, { stroke: rgba(col, 0.85), width: 1.5 });
    rrect(ctx, left ? bx + bw - 4 : bx, by + 10, 4, bh - 20, 2, { fill: col });
    let ty = by + 8;
    if (o.value) { numeral(ctx, o.value, bx + 20, ty + vs * 0.8, s - 0.25, { size: vs, color: col, glow: 12 }); ty += vs * 0.86; }
    text(ctx, str, bx + 20, ty + size * 1.1, { ...topt, color: o.mono ? col : C.ink });
    if (o.sub) mono(ctx, o.sub, bx + 20, ty + size * 1.1 + 40, { color: o.mono ? C.mute : col });
    ctx.restore();
  }
  ctx.restore();
}

// ------------------------------------------------------------------ 12. chapter pill, source tag, badges
// chapterPill(ctx, x, y, '02', 'WHAT THE TRIAL FOUND', { color, t, t0 }): filled pill with the index, tracked label after it.
export function chapterPill(ctx, x, y, idx, label, o = {}) {
  const s = LT(o), p = inv(0, 0.4, s); if (p <= 0) return 0;
  const col = o.color ?? C.yellow, size = o.size ?? MIN, e = ease.outBack(p, 1.3), istr = String(idx).toUpperCase(), iw = measure(ctx, istr, { size, ...MONO, weight: 800, track: 1.5 }) + size * 1.2, hh = size * 1.8;
  ctx.save(); ctx.globalAlpha *= clamp(p * 3) * (o.alpha ?? 1);
  ctx.save(); ctx.translate(x + iw / 2, y); ctx.scale(e, e); ctx.translate(-(x + iw / 2), -y);
  rrect(ctx, x, y - hh / 2, iw, hh, hh / 2, { fill: col, shadow: 20, shadowColor: rgba(col, 0.5) });
  const sh = ctx.createLinearGradient(0, y - hh / 2, 0, y + hh / 2); sh.addColorStop(0, 'rgba(255,255,255,0.4)'); sh.addColorStop(0.5, 'rgba(255,255,255,0)'); rrect(ctx, x, y - hh / 2, iw, hh, hh / 2, { fill: sh });
  text(ctx, istr, x + size * 0.6, y + size * 0.36, { size, ...MONO, weight: 800, track: 1.5, color: '#0A0D14' }); ctx.restore();
  let wl = 0; if (label) { const q = ease.out3(inv(0.15, 0.6, s)); wl = mono(ctx, label, x + iw + 20 + (1 - q) * 16, y + size * 0.36, { size, color: C.ink, track: 3.5, alpha: 0.9 * q }) + 20; }
  ctx.restore(); return iw + wl;
}
// sourceTag(ctx, x, y, 'Ng 2011 · Int Endod J · n = 1,170 teeth', { maxW: 900, align, color, t, t0 })
// Short rule + mono caps at 30 px; wraps to a second line instead of shrinking. y = baseline of the first line.
export function sourceTag(ctx, x, y, str, o = {}) {
  const p = ease.out3(inv(0, 0.5, LT(o))); if (p <= 0) return 0;
  const col = o.color ?? '#97A2B8', size = Math.max(MIN, o.size ?? MIN), topt = { size, ...MONO, weight: 600, track: 1.2 }, lines = wrap(ctx, String(str).toUpperCase(), (o.maxW ?? 900) - 36, topt);
  ctx.save(); ctx.globalAlpha *= p * (o.alpha ?? 1);
  lines.forEach((ln, i) => { const w = measure(ctx, ln, topt), x0 = o.align === 'center' ? x - (w + 36) / 2 : o.align === 'right' ? x - w - 36 : x;
    if (!i) line(ctx, x0, y - size * 0.33, x0 + 24 * p, y - size * 0.33, { color: col, width: 2.5 });
    text(ctx, ln, x0 + 36, y + i * size * 1.35, { ...topt, color: col }); });
  ctx.restore(); return lines.length * size * 1.35;
}
// What kind of evidence this is. kind: 'lab' (LAB STUDY, flask), 'animal' (ANIMAL STUDY), 'review' (SYSTEMATIC REVIEW),
// 'rct' (RANDOMIZED TRIAL), 'cohort' (COHORT STUDY), 'expert' (EXPERT OPINION),
// certainty: 'high' | 'moderate' | 'low' | 'verylow' (GRADE: four dots, 4 / 3 / 2 / 1 filled), or any string with { color, icon }.
const BADGES = {
  lab: ['LAB STUDY', C.violet, 'flask'], animal: ['ANIMAL STUDY', C.violet, 'flask'], review: ['SYSTEMATIC REVIEW', C.blue, 'stack'], rct: ['RANDOMIZED TRIAL', C.teal, 'split'],
  cohort: ['COHORT STUDY', C.blue, 'stack'], expert: ['EXPERT OPINION', C.mute, 'none'], case: ['CASE REPORT', C.mute, 'none'],
  high: ['HIGH CERTAINTY', C.green, 4], moderate: ['MODERATE CERTAINTY', C.teal, 3], low: ['LOW CERTAINTY', C.orange, 2], verylow: ['VERY LOW CERTAINTY', C.red, 1],
};
export function badge(ctx, x, y, kind, o = {}) {
  const s = LT(o), p = inv(0, 0.4, s); if (p <= 0) return 0;
  const [str0, col0, ic0] = BADGES[kind] ?? [String(kind).toUpperCase(), C.yellow, 'none'], str = o.text ?? str0, col = o.color ?? col0, ic = o.icon ?? ic0, size = Math.max(MIN - 2, o.size ?? MIN), hh = size * 2, e = ease.outBack(p, 1.3);
  const icw = typeof ic === 'number' ? 4 * (size * 0.62) + 3 * 8 : ic === 'none' ? 0 : size * 0.95, tw = measure(ctx, str, { size, ...MONO, weight: 800 }), w = tw + icw + (icw ? 16 : 0) + size * 1.4;
  const x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
  ctx.save(); ctx.globalAlpha *= clamp(p * 3) * (o.alpha ?? 1); ctx.translate(x0 + w / 2, y); ctx.scale(e, e); ctx.translate(-(x0 + w / 2), -y);
  rrect(ctx, x0, y - hh / 2, w, hh, 12, { fill: rgba('#0A0D14', 0.9), shadow: 18, shadowColor: rgba(col, 0.35 + 0.4 * Math.exp(-s * 4)) }); rrect(ctx, x0, y - hh / 2, w, hh, 12, { fill: rgba(col, 0.12), stroke: col, width: 2 });
  let cx = x0 + size * 0.7; ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (typeof ic === 'number') { const d = size * 0.62; for (let i = 0; i < 4; i++) { const on = i < ic; circle(ctx, cx + d / 2 + i * (d + 8), y, d / 2, on ? { fill: col, glow: 8 } : { stroke: rgba(col, 0.55), width: 2 }); } }
  else if (ic === 'flask') { const u = size * 0.5, mx = cx + icw / 2; ctx.beginPath(); ctx.moveTo(mx - u * 0.32, y - u); ctx.lineTo(mx - u * 0.32, y - u * 0.2); ctx.lineTo(mx - u * 0.9, y + u * 0.85); ctx.quadraticCurveTo(mx - u * 0.95, y + u, mx - u * 0.7, y + u); ctx.lineTo(mx + u * 0.7, y + u); ctx.quadraticCurveTo(mx + u * 0.95, y + u, mx + u * 0.9, y + u * 0.85); ctx.lineTo(mx + u * 0.32, y - u * 0.2); ctx.lineTo(mx + u * 0.32, y - u); ctx.moveTo(mx - u * 0.5, y - u); ctx.lineTo(mx + u * 0.5, y - u); ctx.stroke();
    ctx.globalAlpha *= 0.55; ctx.beginPath(); ctx.moveTo(mx - u * 0.62, y + u * 0.35); ctx.lineTo(mx + u * 0.62, y + u * 0.35); ctx.lineTo(mx + u * 0.82, y + u * 0.88); ctx.lineTo(mx - u * 0.82, y + u * 0.88); ctx.closePath(); ctx.fill(); ctx.globalAlpha /= 0.55; }
  else if (ic === 'stack') { const u = size * 0.44, mx = cx + icw / 2; for (let i = 0; i < 3; i++) { ctx.globalAlpha *= i === 0 ? 1 : 0.75; rrect(ctx, mx - u, y - u + i * u * 0.72, u * 2, u * 0.46, 3, { fill: col }); } }
  else if (ic === 'split') { const u = size * 0.5, mx = cx + icw / 2; ctx.beginPath(); ctx.moveTo(mx - u, y); ctx.lineTo(mx - u * 0.2, y); ctx.lineTo(mx + u * 0.4, y - u * 0.7); ctx.lineTo(mx + u, y - u * 0.7); ctx.moveTo(mx - u * 0.2, y); ctx.lineTo(mx + u * 0.4, y + u * 0.7); ctx.lineTo(mx + u, y + u * 0.7); ctx.stroke(); }
  text(ctx, str, x0 + size * 0.7 + icw + (icw ? 16 : 0), y + size * 0.36, { size, ...MONO, weight: 800, color: col });
  ctx.restore(); return w;
}

// ------------------------------------------------------------------ 13. empty registry ("0 randomized trials found")
// emptyRegistry(ctx, x, y, w, h, { title: 'TRIAL REGISTRY', query: 'pulpotomy vs root canal, adults', columns: ['ID', 'DESIGN', 'TEETH', 'YEAR'],
//               count: '0', label: 'randomized trials found', rows: 4, at })
// A registry search panel shown literally: search field with the query, table header, empty row slots. A scan line runs
// down the empty rows, then "0" lands at `at` with its label. Nothing is invented: the rows stay empty.
export function emptyRegistry(ctx, x, y, w, h, o = {}) {
  const col = o.color ?? C.red;
  return frame(ctx, x, y, w, h, { accent: col, title: 'TRIAL REGISTRY', tag: 'SEARCH', tagColor: C.mute, ...o }, r => {
    const at = o.at ?? (o.t0 == null ? -BIG : o.t0 + 1.3), s = since(o, at), lt = LT(o), cols = o.columns ?? ['ID', 'DESIGN', 'TEETH', 'YEAR'];
    const fh = 64, q = o.query ?? '', tq = ease.lin(inv(0.25, 0.25 + Math.min(0.9, q.length * 0.03), lt)), shown = q.slice(0, Math.round(q.length * tq));
    rrect(ctx, r.x, r.y, r.w, fh, 12, { fill: 'rgba(0,0,0,0.35)', stroke: 'rgba(255,255,255,0.16)', width: 1 });
    circle(ctx, r.x + 32, r.y + fh / 2 - 3, 11, { stroke: C.mute, width: 3 }); line(ctx, r.x + 40, r.y + fh / 2 + 6, r.x + 48, r.y + fh / 2 + 15, { color: C.mute, width: 3.5 });
    const qs = Math.max(26, fitSize(ctx, q, r.w - 90, MIN + 2, 26, { fam: F.mono, weight: 600 }));
    const qw = text(ctx, shown, r.x + 64, r.y + fh / 2 + qs * 0.36, { size: qs, fam: F.mono, weight: 600, color: C.ink });
    if (tq < 1 || (lt % 1) < 0.5) rrect(ctx, r.x + 68 + qw, r.y + 16, 3, fh - 32, 1, { fill: C.ink, alpha: s >= 0 ? 0 : 0.9 });
    const hy = r.y + fh + 50, footH = 168, ty0 = hy + 18, th = r.y + r.h - footH - ty0, nrows = Math.max(1, Math.min(o.rows ?? 4, Math.floor(th / 46))), rh = th / nrows, cw = r.w / cols.length, pa = ease.out3(inv(0.3, 0.8, lt));
    cols.forEach((c, i) => mono(ctx, c, r.x + cw * i + 14, hy, { color: C.mute, alpha: pa, size: Math.max(24, fitSize(ctx, c.toUpperCase(), cw - 24, MIN, 24, MONO)) }));
    line(ctx, r.x, hy + 16, r.x + r.w * pa, hy + 16, { color: rgba('#FFFFFF', 0.3), width: 1, cap: 'butt' });
    for (let i = 0; i < nrows; i++) {
      const y0 = ty0 + i * rh, pr = ease.out3(inv(0.4 + i * 0.07, 0.8 + i * 0.07, lt));
      ctx.save(); ctx.globalAlpha *= pr; ctx.setLineDash([6, 8]); ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 1.5; rrectPath(ctx, r.x + 2, y0 + 6, r.w - 4, rh - 12, 8); ctx.stroke(); ctx.setLineDash([]);
      cols.forEach((c, j) => rrect(ctx, r.x + cw * j + 14, y0 + rh / 2 - 4, Math.min(cw - 40, 30 + 50 * hash(i * 7 + j * 3 + 1)), 8, 4, { fill: 'rgba(255,255,255,0.05)' }));   // faint dashes: no entry
      ctx.restore();
    }
    const sc = inv(at - 1.0, at - 0.1, o.t ?? BIG);                         // the search runs through the empty rows just before the count lands
    if (sc > 0 && sc < 1) { const sy = ty0 + th * sc; const g = ctx.createLinearGradient(0, sy - 40, 0, sy); g.addColorStop(0, rgba(C.blue, 0)); g.addColorStop(1, rgba(C.blue, 0.22)); ctx.fillStyle = g; ctx.fillRect(r.x, Math.max(ty0, sy - 40), r.w, Math.min(40, sy - ty0)); line(ctx, r.x, sy, r.x + r.w, sy, { color: C.blue, width: 2, glow: 12, cap: 'butt' }); }
    const by = r.y + r.h - 16, size = clamp(footH - 16, 120, 170), cnt = String(o.count ?? '0');
    line(ctx, r.x, r.y + r.h - footH + 8, r.x + r.w, r.y + r.h - footH + 8, { color: rgba('#FFFFFF', 0.1), width: 1, cap: 'butt' });
    if (s < 0) { mono(ctx, sc > 0 ? 'SEARCHING' + '.'.repeat(1 + Math.floor((lt * 3) % 3)) : '', r.x, by - 40, { color: C.blue }); return; }
    const wv = numeral(ctx, cnt, r.x - 4, by, s, { size, color: col });
    const lab = wrap(ctx, o.label ?? 'randomized trials found', r.w - wv - 40, { size: 46, weight: 800, fam: F.display }).slice(0, 2);
    lab.forEach((ln, i) => text(ctx, ln, r.x + wv + 28, by - (lab.length - 1 - i) * 54 - (lab.length === 1 ? 26 : 6), { size: 46, weight: 800, fam: F.display, track: -1, color: C.ink, alpha: ease.out3(inv(0.1, 0.5, s)) }));
    const st = ease.outBack(inv(0.25, 0.55, s), 1.4);                       // "NO RESULTS" stamped over the empty table
    if (st > 0) { const cx = r.x + r.w / 2, cy = ty0 + th / 2, str = o.stamp ?? 'NO RESULTS', ss = Math.min(64, fitSize(ctx, str, r.w * 0.7, 64, 36, { ...MONO, weight: 800, track: 6 })), tw = measure(ctx, str, { size: ss, ...MONO, weight: 800, track: 6 });
      ctx.save(); ctx.globalAlpha *= clamp(st * 2); ctx.translate(cx, cy); ctx.rotate(-0.07); ctx.scale(lerp(1.5, 1, st), lerp(1.5, 1, st));
      rrect(ctx, -tw / 2 - 26, -ss * 0.85, tw + 52, ss * 1.7, 10, { fill: rgba('#0A0D14', 0.82), stroke: col, width: 3, shadow: 24, shadowColor: rgba(col, 0.6) });
      text(ctx, str, -tw / 2, ss * 0.36, { size: ss, ...MONO, weight: 800, track: 6, color: col }); ctx.restore(); }
  });
}

// ------------------------------------------------------------------ 14. end card
// endCard(ctx, x, y, w, h, { kicker: 'TAKE-HOME', title: 'Dry the canal until the point comes out dry', lines: ['...', '...'],
//         cta: 'SAVE THIS  ·  FOLLOW FOR MORE', handle, t, t0, color })
// Take-home panel: kicker, headline, up to four arrow lines (each rises in turn), then the yellow call-to-action bar and the handle.
export function endCard(ctx, x, y, w, h, o = {}) {
  const col = o.color ?? C.yellow;
  return frame(ctx, x, y, w, h, { accent: col, ...o, title: undefined }, r => {
    const lt = LT(o), lines = o.lines ?? [], ctaH = 84, handle = o.handle ?? HANDLE;
    let yy = r.y + 30;
    rrect(ctx, r.x, yy - 14, 34, 6, 3, { fill: col }); mono(ctx, o.kicker ?? 'TAKE-HOME', r.x + 48, yy, { color: col, track: 3.5 }); if (handle) mono(ctx, handle, r.x + r.w, yy, { align: 'right', color: rgba('#FFFFFF', 0.6), track: 1 }); yy += 22;
    if (o.title) { let ts = o.titleSize ?? 66, tl = wrap(ctx, o.title, r.w, { size: ts, weight: 800, fam: F.display, track: -ts * 0.03 }); while (tl.length > 3 && ts > 44) { ts -= 4; tl = wrap(ctx, o.title, r.w, { size: ts, weight: 800, fam: F.display, track: -ts * 0.03 }); }
      tl.forEach((ln, i) => { const p = ease.out4(inv(0.15 + i * 0.1, 0.7 + i * 0.1, lt)); yy += ts * 1.06; text(ctx, ln, r.x - 2, yy + (1 - p) * 22, { size: ts, weight: 800, fam: F.display, track: -ts * 0.03, color: C.ink, alpha: p }); }); yy += 26; }
    const avail = r.y + r.h - ctaH - 22 - yy, lh = lines.length ? Math.min(92, Math.max(56, avail / lines.length)) : 0;
    lines.forEach((ln, i) => {
      const it = typeof ln === 'string' ? { text: ln } : ln, s = since(o, when({ ...o, stagger: 0.3, t0: o.t0 == null ? null : o.t0 + 0.5 }, it, i)), p = ease.out3(inv(0, 0.45, s)); if (p <= 0) return;
      const cy = yy + lh * i + lh / 2, c2 = it.color ?? col, ls = Math.max(MIN, Math.min(40, fitSize(ctx, it.text, r.w - 64, 40, MIN, { weight: 600, fam: F.text })));
      ctx.save(); ctx.globalAlpha *= p; ctx.translate((1 - p) * -18, 0);
      if (i) line(ctx, r.x, cy - lh / 2, r.x + r.w, cy - lh / 2, { color: rgba('#FFFFFF', 0.07), width: 1 });
      line(ctx, r.x + 2, cy, r.x + 30, cy, { color: c2, width: 3.5, glow: 8 }); polyline(ctx, [[r.x + 20, cy - 10], [r.x + 32, cy], [r.x + 20, cy + 10]], { color: c2, width: 3.5, glow: 8 });
      text(ctx, it.text, r.x + 56, cy + ls * 0.35, { size: ls, weight: 600, color: C.ink }); ctx.restore();
    });
    const pc = ease.outBack(inv(0, 0.45, lt - (o.ctaAt != null ? o.ctaAt - (o.t0 ?? 0) : 0.9 + lines.length * 0.3)), 1.2); if (pc <= 0) return;
    const cta = (o.cta ?? 'SAVE THIS  ·  FOLLOW FOR MORE') + '  →', cs = fitSize(ctx, cta, r.w - 56, MIN + 2, 24, { ...MONO, weight: 800 }), cw = measure(ctx, cta, { size: cs, ...MONO, weight: 800 }) + 56, cy = r.y + r.h - ctaH / 2 + 6;
    ctx.save(); ctx.globalAlpha *= clamp(pc * 2); ctx.translate((1 - pc) * -30, 0);
    rrect(ctx, r.x, cy - 34, cw, 68, 34, { fill: col, shadow: 26, shadowColor: rgba(col, 0.5) });
    const sh = ctx.createLinearGradient(0, cy - 34, 0, cy + 34); sh.addColorStop(0, 'rgba(255,255,255,0.45)'); sh.addColorStop(0.5, 'rgba(255,255,255,0)'); rrect(ctx, r.x, cy - 34, cw, 68, 34, { fill: sh });
    text(ctx, cta, r.x + 28, cy + cs * 0.36, { size: cs, ...MONO, weight: 800, color: '#0A0D14' }); ctx.restore();
  });
}

// names of every widget, for look sheets and docs
export const WIDGETS = ['card', 'numeral', 'toothGlyph', 'stat', 'iconArray', 'compare', 'meter', 'bars', 'stacked', 'forest', 'painScale', 'timeline', 'gauge', 'checklist', 'verdict', 'doseBar', 'callout', 'chapterPill', 'sourceTag', 'badge', 'emptyRegistry', 'endCard'];
