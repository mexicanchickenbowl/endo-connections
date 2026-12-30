// Canvas-2D drawing vocabulary: type, lines, callouts, panels, background, grain.
import { C, F, TAU, clamp, lerp, inv, ease, rgba, mulberry32, hash, on, pass } from './core.js';

export const fontStr = (size, weight = 500, fam = F.text, italic = false) =>
  `${italic ? 'italic ' : ''}${weight} ${size}px ${fam}`;

function setType(ctx, o) {
  ctx.font = fontStr(o.size ?? 32, o.weight ?? 500, o.fam ?? F.text, o.italic);
  ctx.letterSpacing = `${o.track ?? 0}px`;
  ctx.textBaseline = o.base ?? 'alphabetic';
}
export function measure(ctx, str, o = {}) {
  ctx.save(); setType(ctx, o); const w = ctx.measureText(str).width - (o.track ?? 0); ctx.restore(); return w;
}
export function text(ctx, str, x, y, o = {}) {
  const alpha = o.alpha ?? 1;
  if (alpha <= 0.003) return 0;
  ctx.save();
  setType(ctx, o);
  const w = ctx.measureText(str).width - (o.track ?? 0);
  const align = o.align ?? 'left';
  const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  ctx.textAlign = 'left';
  ctx.globalAlpha *= alpha;
  if (o.glow) { ctx.shadowColor = o.glowColor ?? o.color ?? C.ink; ctx.shadowBlur = o.glow; }
  ctx.fillStyle = o.color ?? C.ink;
  ctx.fillText(str, x0, y);
  ctx.restore();
  return w;
}
// Word-by-word rise-and-fade reveal. p runs 0..1.
export function reveal(ctx, str, x, y, p, o = {}) {
  const alpha = o.alpha ?? 1;
  if (p <= 0 || alpha <= 0.003) return 0;
  ctx.save();
  setType(ctx, o);
  const size = o.size ?? 32, stagger = o.stagger ?? 0.55, rise = o.rise ?? 0.45;
  const words = str.split(' ');
  const sp = ctx.measureText(' ').width;
  const ws = words.map(w => ctx.measureText(w).width - (o.track ?? 0));
  const total = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
  const align = o.align ?? 'left';
  let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  ctx.textAlign = 'left';
  ctx.fillStyle = o.color ?? C.ink;
  const n = words.length, base = ctx.globalAlpha;
  for (let i = 0; i < n; i++) {
    const s = n > 1 ? (i / (n - 1)) * stagger : 0;
    const lp = ease.out4(inv(s, s + (1 - stagger), p));
    if (lp > 0.003) {
      ctx.globalAlpha = base * alpha * lp;
      ctx.fillText(words[i], cx, y + (1 - lp) * size * rise);
    }
    cx += ws[i] + sp;
  }
  ctx.restore();
  return total;
}
// Text with inline colour runs: parts = [[str, color?, weight?], ...]
export function rich(ctx, parts, x, y, o = {}) {
  const alpha = o.alpha ?? 1; if (alpha <= 0.003) return 0;
  ctx.save();
  const ws = parts.map(([s, , w]) => { setType(ctx, { ...o, weight: w ?? o.weight }); return ctx.measureText(s).width - (o.track ?? 0); });
  const total = ws.reduce((a, b) => a + b, 0);
  const align = o.align ?? 'left';
  let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  ctx.textAlign = 'left'; ctx.globalAlpha *= alpha;
  parts.forEach(([s, col, w], i) => {
    setType(ctx, { ...o, weight: w ?? o.weight });
    ctx.fillStyle = col ?? o.color ?? C.ink; ctx.fillText(s, cx, y); cx += ws[i];
  });
  ctx.restore(); return total;
}

export function line(ctx, x1, y1, x2, y2, o = {}) {
  const p = o.p ?? 1; if (p <= 0 || (o.alpha ?? 1) <= 0.003) return;
  ctx.save();
  ctx.globalAlpha *= o.alpha ?? 1; ctx.strokeStyle = o.color ?? C.line; ctx.lineWidth = o.width ?? 2;
  ctx.lineCap = o.cap ?? 'round'; if (o.dash) ctx.setLineDash(o.dash);
  if (o.glow) { ctx.shadowColor = o.color ?? C.line; ctx.shadowBlur = o.glow; }
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(lerp(x1, x2, p), lerp(y1, y2, p)); ctx.stroke();
  ctx.restore();
}
// Draw the first fraction p (by length) of a polyline.
export function polyline(ctx, pts, o = {}) {
  const p = o.p ?? 1; if (p <= 0 || pts.length < 2 || (o.alpha ?? 1) <= 0.003) return null;
  let total = 0; const seg = [];
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); total += d; }
  let rem = total * clamp(p), end = pts[0];
  ctx.save();
  ctx.globalAlpha *= o.alpha ?? 1; ctx.strokeStyle = o.color ?? C.ink; ctx.lineWidth = o.width ?? 2;
  ctx.lineCap = o.cap ?? 'round'; ctx.lineJoin = o.join ?? 'round'; if (o.dash) ctx.setLineDash(o.dash);
  if (o.glow) { ctx.shadowColor = o.glowColor ?? o.color ?? C.ink; ctx.shadowBlur = o.glow; }
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    if (rem >= seg[i - 1]) { ctx.lineTo(pts[i][0], pts[i][1]); rem -= seg[i - 1]; end = pts[i]; }
    else { const f = seg[i - 1] ? rem / seg[i - 1] : 0; end = [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]; ctx.lineTo(end[0], end[1]); break; }
  }
  if (o.close && p >= 1) ctx.closePath();
  if (o.fill && p >= 1) { ctx.fillStyle = o.fill; ctx.fill(); }
  ctx.stroke(); ctx.restore();
  return end;
}
export function rrectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath(); ctx.roundRect(x, y, w, h, rr);
}
export function rrect(ctx, x, y, w, h, r, o = {}) {
  if ((o.alpha ?? 1) <= 0.003) return;
  ctx.save(); ctx.globalAlpha *= o.alpha ?? 1; rrectPath(ctx, x, y, w, h, r);
  if (o.shadow) { ctx.shadowColor = o.shadowColor ?? 'rgba(0,0,0,.55)'; ctx.shadowBlur = o.shadow; ctx.shadowOffsetY = o.shadowY ?? 0; }
  if (o.fill) { ctx.fillStyle = o.fill; ctx.fill(); }
  ctx.shadowColor = 'transparent';
  if (o.stroke) { ctx.strokeStyle = o.stroke; ctx.lineWidth = o.width ?? 1.5; ctx.stroke(); }
  ctx.restore();
}
export function circle(ctx, x, y, r, o = {}) {
  if ((o.alpha ?? 1) <= 0.003 || r <= 0) return;
  ctx.save(); ctx.globalAlpha *= o.alpha ?? 1; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
  if (o.glow) { ctx.shadowColor = o.glowColor ?? o.fill ?? o.stroke; ctx.shadowBlur = o.glow; }
  if (o.fill) { ctx.fillStyle = o.fill; ctx.fill(); }
  if (o.stroke) { ctx.strokeStyle = o.stroke; ctx.lineWidth = o.width ?? 2; if (o.dash) ctx.setLineDash(o.dash); ctx.stroke(); }
  ctx.restore();
}
export function arc(ctx, x, y, r, a0, a1, o = {}) {
  const p = o.p ?? 1; if (p <= 0 || (o.alpha ?? 1) <= 0.003) return;
  ctx.save(); ctx.globalAlpha *= o.alpha ?? 1; ctx.strokeStyle = o.color ?? C.ink; ctx.lineWidth = o.width ?? 2; ctx.lineCap = o.cap ?? 'round';
  if (o.dash) ctx.setLineDash(o.dash);
  if (o.glow) { ctx.shadowColor = o.color ?? C.ink; ctx.shadowBlur = o.glow; }
  ctx.beginPath(); ctx.arc(x, y, r, a0, lerp(a0, a1, p), a1 < a0); ctx.stroke(); ctx.restore();
}
// Soft additive glow blob.
export function glow(ctx, x, y, r, color, alpha = 1) {
  if (alpha <= 0.003 || r <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(color, alpha)); g.addColorStop(0.35, rgba(color, alpha * 0.35)); g.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
export function arrow(ctx, x1, y1, x2, y2, o = {}) {
  const p = o.p ?? 1; if (p <= 0 || (o.alpha ?? 1) <= 0.003) return;
  const ex = lerp(x1, x2, p), ey = lerp(y1, y2, p), a = Math.atan2(y2 - y1, x2 - x1), h = o.head ?? 12, w = o.width ?? 2.5;
  ctx.save(); ctx.globalAlpha *= o.alpha ?? 1; ctx.strokeStyle = ctx.fillStyle = o.color ?? C.ink; ctx.lineWidth = w; ctx.lineCap = 'round';
  if (o.glow) { ctx.shadowColor = o.color ?? C.ink; ctx.shadowBlur = o.glow; }
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(ex - Math.cos(a) * h * 0.6, ey - Math.sin(a) * h * 0.6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ex, ey);
  ctx.lineTo(ex - Math.cos(a - 0.42) * h, ey - Math.sin(a - 0.42) * h);
  ctx.lineTo(ex - Math.cos(a + 0.42) * h, ey - Math.sin(a + 0.42) * h); ctx.closePath(); ctx.fill();
  ctx.restore();
}

// Leader line from an anchor to a label. dir: which side the label sits on.
export function callout(ctx, o) {
  const p = o.p ?? 1; if (p <= 0) return;
  const { x, y, tx, ty } = o, color = o.color ?? C.ink, size = o.size ?? 28;
  const right = (o.side ?? (tx >= x ? 'right' : 'left')) === 'right';
  const a = o.alpha ?? 1;
  const p1 = ease.out3(inv(0, 0.45, p)), p2 = ease.out3(inv(0.3, 1, p));
  ctx.save(); ctx.globalAlpha *= a;
  circle(ctx, x, y, 5 * p1, { fill: color });
  circle(ctx, x, y, lerp(5, 15, p1), { stroke: color, width: 1.5, alpha: 0.55 * p1 });
  const dy = ty - y, ex = o.elbowX ?? (x + (right ? 1 : -1) * Math.min(Math.abs(tx - x) * 0.6, Math.abs(dy)));
  polyline(ctx, [[x, y], [ex, ty], [tx + (right ? -10 : 10), ty]], { p: p1, color, width: 1.5, alpha: 0.8 });
  const lx = tx + (right ? 4 : -4);
  text(ctx, o.label, lx, ty + size * 0.34, { size, weight: o.weight ?? 600, fam: o.fam ?? F.text, color, align: right ? 'left' : 'right', alpha: p2, track: o.track ?? 0 });
  if (o.sub) text(ctx, o.sub, lx, ty + size * 0.34 + (o.subSize ?? size * 0.72) * 1.4, { size: o.subSize ?? size * 0.72, weight: 400, color: o.subColor ?? C.mute, align: right ? 'left' : 'right', alpha: p2 });
  ctx.restore();
}

// Citation pill in monospace caps.
export function chip(ctx, str, x, y, o = {}) {
  const p = o.p ?? 1; if (p <= 0) return 0;
  const size = o.size ?? 20, padX = size * 0.8, h = size * 1.95, col = o.color ?? C.mute;
  const w = measure(ctx, str, { size, weight: 500, fam: F.mono, track: 0.5 }) + padX * 2;
  const x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
  const e = ease.out3(p);
  ctx.save(); ctx.globalAlpha *= e * (o.alpha ?? 1); ctx.translate(0, (1 - e) * 10);
  rrect(ctx, x0, y - h / 2, w, h, h / 2, { fill: o.fill ?? rgba(C.bg2, 0.85), stroke: rgba(col, 0.45), width: 1.25 });
  text(ctx, str, x0 + padX, y + size * 0.35, { size, weight: 500, fam: F.mono, color: col, track: 0.5 });
  ctx.restore(); return w;
}
// Small-caps eyebrow label.
export function eyebrow(ctx, str, x, y, o = {}) {
  return text(ctx, str.toUpperCase(), x, y, { size: o.size ?? 20, weight: 600, fam: F.mono, color: o.color ?? C.mute, track: o.track ?? 3, align: o.align, alpha: o.alpha ?? 1 });
}
// Yellow numbered evidence marker.
export function marker(ctx, label, x, y, o = {}) {
  const p = o.p ?? 1; if (p <= 0) return;
  const s = (o.size ?? 44) * ease.outBack(clamp(p));
  ctx.save(); ctx.globalAlpha *= clamp(p * 3) * (o.alpha ?? 1);
  rrect(ctx, x - s / 2, y - s / 2, s, s, s * 0.18, { fill: C.yellow, shadow: 18, shadowColor: 'rgba(0,0,0,.6)' });
  text(ctx, String(label), x, y + s * 0.26, { size: s * 0.7, weight: 800, fam: F.display, color: '#141414', align: 'center' });
  ctx.restore();
}
export function panel(ctx, x, y, w, h, o = {}) {
  const a = o.alpha ?? 1; if (a <= 0.003) return;
  ctx.save(); ctx.globalAlpha *= a;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, rgba(o.top ?? '#161D2D', o.fillAlpha ?? 0.92)); g.addColorStop(1, rgba(o.bottom ?? '#0B1019', o.fillAlpha ?? 0.92));
  rrect(ctx, x, y, w, h, o.r ?? 18, { fill: g, shadow: o.shadow ?? 40, shadowY: 14, shadowColor: 'rgba(0,0,0,.5)' });
  rrect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, o.r ?? 18, { stroke: o.stroke ?? rgba('#FFFFFF', 0.09), width: 1 });
  if (o.accent) { ctx.fillStyle = o.accent; rrectPath(ctx, x + 24, y, 64, 4, 2); ctx.fill(); }
  ctx.restore();
}

// ---- Background, vignette, grain -----------------------------------------
let bgCache = new Map();
// Identity-space drawing (full-frame flashes inside a fitted scene).
export function full(ctx, fn) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); fn(); ctx.restore(); }
const DUST = (() => { const r = mulberry32(4242); return Array.from({ length: 70 }, () => ({ x: r(), y: r(), z: 0.25 + 0.75 * r(), ph: r() * 6.283, sp: 0.4 + r() })); })();
export function background(ctx, W, H, t = 0, o = {}) {
  const key = `${W}x${H}:${o.tint ?? ''}:${o.grid ? 1 : 0}:${o.live ? 1 : 0}`;
  let cv = bgCache.get(key);
  if (!cv) {
    cv = new OffscreenCanvas(W, H); const c = cv.getContext('2d');
    c.fillStyle = C.bg0; c.fillRect(0, 0, W, H);
    const g = c.createRadialGradient(W * 0.5, H * 0.42, 0, W * 0.5, H * 0.5, W * (o.live ? 1.05 : 0.72));
    g.addColorStop(0, rgba(o.tint ?? '#18223A', o.live ? 0.8 : 0.95)); g.addColorStop(0.55, rgba(C.bg1, 0.9)); g.addColorStop(1, rgba(C.bg0, 1));
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (o.grid && !o.live) {
      c.globalAlpha = 0.5;
      for (let x = 0; x <= W; x += 60) for (let y = 0; y <= H; y += 60) { c.fillStyle = rgba('#9FB4DA', 0.07); c.fillRect(x - 1, y - 1, 2, 2); }
      c.globalAlpha = 1;
    }
    bgCache.set(key, cv);
  }
  ctx.drawImage(cv, 0, 0);
  if (!o.live) return;
  // slow aurora in the section's accent colour
  const acc = o.accent ?? [52, 92, 190];
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const blobs = [[0.22, 0.2, 0.62, acc, 0.2, 0.05, 0.7], [0.85, 0.62, 0.7, [40, 70, 160], 0.17, 0.037, 2.1], [0.35, 0.92, 0.66, acc, 0.13, 0.043, 4.0], [0.7, 0.08, 0.5, [90, 60, 190], 0.1, 0.031, 5.3]];
  for (const [bx, by, br, col, al, sp, ph] of blobs) {
    const x = W * (bx + 0.13 * Math.sin(t * sp * 6.283 + ph)), y = H * (by + 0.07 * Math.cos(t * sp * 5.1 + ph * 1.7)), r = W * br * (1 + 0.08 * Math.sin(t * 0.21 + ph));
    const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, al)); g.addColorStop(0.5, rgba(col, al * 0.32)); g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  // drifting dot lattice with a travelling shimmer
  const sx = (t * 5) % 60, sy = (t * 8) % 60, wave = (t * 0.16) % 1.6 - 0.3;
  for (let gx = -60; gx <= W + 60; gx += 60) for (let gy = -60; gy <= H + 60; gy += 60) {
    const x = gx + sx, y = gy - sy + 60, d = Math.abs((x / W) * 0.45 + y / H - wave * 1.45), sh = Math.max(0, 1 - d / 0.11);
    ctx.fillStyle = rgba('#AFC4EE', 0.055 + 0.3 * sh * sh); const s = 2 + 2 * sh; ctx.fillRect(x - s / 2, y - s / 2, s, s);
  }
  // out-of-focus dust rising through the frame
  for (const p of DUST) {
    const y = ((p.y - t * 0.012 * p.sp * (0.4 + p.z)) % 1 + 1) % 1, x = p.x + 0.02 * Math.sin(t * 0.3 * p.sp + p.ph), r = 2.5 + 15 * (1 - p.z) * (1 - p.z), a = (0.05 + 0.14 * p.z) * (0.55 + 0.45 * Math.sin(t * 0.9 * p.sp + p.ph));
    const g = ctx.createRadialGradient(x * W, y * H, 0, x * W, y * H, r); g.addColorStop(0, rgba('#CFE0FF', a)); g.addColorStop(0.6, rgba('#CFE0FF', a * 0.4)); g.addColorStop(1, rgba('#CFE0FF', 0));
    ctx.fillStyle = g; ctx.fillRect(x * W - r, y * H - r, 2 * r, 2 * r);
  }
  ctx.restore();
}
let bloomCv = null, vigCache = null, grainTiles = null;
export function finish(ctx, W, H, frame, o = {}) {
  if (o.bloom > 0) {                                  // highlight bloom: thresholded, blurred quarter-res copy, screened back
    if (!bloomCv) bloomCv = new OffscreenCanvas(W / 4, H / 4);
    const b = bloomCv.getContext('2d'); b.globalCompositeOperation = 'copy'; b.filter = 'blur(7px) contrast(1.75) brightness(0.92)'; b.drawImage(ctx.canvas, 0, 0, W / 4, H / 4); b.filter = 'none';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = o.bloom; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(bloomCv, 0, 0, W, H); ctx.restore();
  }
  if (!vigCache || vigCache.width !== W) { const D = Math.hypot(W, H) / 2;
    vigCache = new OffscreenCanvas(W, H); const c = vigCache.getContext('2d');
    const g = c.createRadialGradient(W / 2, H / 2, D * 0.41, W / 2, H / 2, D * 1.29);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.62)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
  ctx.drawImage(vigCache, 0, 0);
  if (!grainTiles) {
    grainTiles = [];
    for (let k = 0; k < 6; k++) {
      const cv = new OffscreenCanvas(480, 270), c = cv.getContext('2d'), id = c.createImageData(480, 270), r = mulberry32(991 + k * 77);
      for (let i = 0; i < id.data.length; i += 4) { const v = 128 + (r() + r() + r() - 1.5) * 86; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
      c.putImageData(id, 0, 0); grainTiles.push(cv);
    }
  }
  const amt = o.grain ?? 0.055;
  if (amt > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = amt; ctx.imageSmoothingEnabled = true;
    const tile = grainTiles[frame % grainTiles.length];
    const ox = Math.floor(hash(frame * 1.7) * 40), oy = Math.floor(hash(frame * 2.3 + 5) * 40);
    if (W >= H) ctx.drawImage(tile, 0, 0, 480, 270, -ox, -oy, W + 40, H + 40);
    else { ctx.drawImage(tile, 0, 0, 280, 250, -ox, -oy, W + 40, H / 2 + 20); ctx.drawImage(grainTiles[(frame + 3) % grainTiles.length], 200, 20, 280, 250, -ox, H / 2 + 20 - oy, W + 40, H / 2 + 20); }
    ctx.restore();
  }
}

// Section header pinned top-left: "01 — THE METAL".
export function sectionTag(ctx, idx, title, p, o = {}) {
  if (p <= 0) return;
  const x = o.x ?? 96, y = o.y ?? 96, a = ease.out3(clamp(p));
  ctx.save(); ctx.globalAlpha *= a * (o.alpha ?? 1);
  text(ctx, idx, x, y, { size: 22, weight: 700, fam: F.mono, color: C.yellow, track: 2 });
  line(ctx, x + 44, y - 7, x + 44 + 44 * a, y - 7, { color: C.dim, width: 1.5 });
  text(ctx, title.toUpperCase(), x + 104, y, { size: 22, weight: 600, fam: F.mono, color: C.mute, track: 3.5 });
  ctx.restore();
}

// Shaded sphere sprite (cached) for atoms.
const ballCache = new Map();
export function ball(ctx, x, y, r, color, alpha = 1) {
  if (alpha <= 0.003 || r <= 0.2) return;
  const key = color + '|' + Math.round(r * 2);
  let s = ballCache.get(key);
  if (!s) {
    const R = Math.round(r * 2) / 2, d = Math.ceil(R * 2 + 4); s = new OffscreenCanvas(d * 2, d * 2); const c = s.getContext('2d'); c.scale(2, 2);
    const g = c.createRadialGradient(d / 2 - R * 0.35, d / 2 - R * 0.4, R * 0.05, d / 2, d / 2, R);
    g.addColorStop(0, rgba(mixHex(color, '#FFFFFF', 0.75))); g.addColorStop(0.35, rgba(color)); g.addColorStop(1, rgba(mixHex(color, '#05070B', 0.62)));
    c.fillStyle = g; c.beginPath(); c.arc(d / 2, d / 2, R, 0, TAU); c.fill(); s._d = d; ballCache.set(key, s);
  }
  ctx.save(); ctx.globalAlpha *= alpha; ctx.drawImage(s, x - s._d / 2, y - s._d / 2, s._d, s._d); ctx.restore();
}
function mixHex(a, b, t) {
  const p = h => { const v = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(v.slice(i, i + 2), 16)); };
  const A = Array.isArray(a) ? a : p(a), B = p(b); return [0, 1, 2].map(i => A[i] + (B[i] - A[i]) * t);
}
