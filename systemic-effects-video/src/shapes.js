// Hand-drawn illustration parts. Each returns the nodes so the caller can time the drawing.
import { el } from './engine.js';

const TOOTH = 'M 40 210 C 20 170, 20 110, 45 70 C 60 40, 95 30, 120 55 C 140 70, 160 45, 180 50 C 200 45, 220 70, 240 55 C 265 30, 300 40, 315 70 C 340 110, 340 170, 320 210 C 316 290, 300 400, 280 490 C 274 512, 252 512, 248 490 C 240 420, 220 310, 180 280 C 140 310, 120 420, 112 490 C 108 512, 86 512, 80 490 C 60 400, 44 290, 40 210 Z';
const PULP = 'M 112 172 C 132 152, 228 152, 248 172 C 256 205, 262 265, 266 335 C 268 400, 267 450, 265 478 L 257 478 C 255 440, 249 380, 240 305 C 232 252, 210 236, 180 233 C 150 236, 128 252, 120 305 C 111 380, 105 440, 103 478 L 95 478 C 93 450, 92 400, 94 335 C 98 265, 104 205, 112 172 Z';
const ENAMEL = 'M 44 200 C 62 196, 60 120, 84 92 C 108 76, 132 104, 152 92 C 168 82, 192 82, 208 92 C 228 104, 252 76, 276 92 C 300 120, 298 196, 316 200';

// molar in section. local size ~360 x 520. options: lesion, treated
export function tooth(b, ox, oy, s, o = {}) {
  const T = b.T;
  const g = el('g', { transform: `translate(${ox} ${oy}) scale(${s})` }, o.parent || b.g);
  const sw = (o.strokeWidth ?? T.stroke + 1) / s;
  const out = {};
  out.g = g;
  out.gum = b.path('M -80 236 C -40 214, 0 232, 40 214 M 320 214 C 360 232, 400 214, 440 236', { parent: g, stroke: T.ink2, strokeWidth: sw * 0.8, roughness: 0.8 });
  out.outline = b.path(TOOTH, { parent: g, stroke: T.ink, strokeWidth: sw, roughness: 0.55 });
  out.enamel = b.path(ENAMEL, { parent: g, stroke: T.ink2, strokeWidth: sw * 0.6, roughness: 0.5 });
  if (o.treated) {
    out.pulp = b.path(PULP, { parent: g, stroke: T.blue, strokeWidth: sw * 0.8, roughness: 0.5, fill: T.blue, fillStyle: 'hachure', hachureGap: 7 / s * s, fillWeight: 3 / s, hachureAngle: 60 });
  } else {
    out.pulp = b.path(PULP, { parent: g, stroke: T.ink, strokeWidth: sw * 0.75, roughness: 0.5, fill: o.pulpFill ?? T.ink2, fillStyle: 'hachure', hachureGap: 9, fillWeight: 2 / s, hachureAngle: 60 });
  }
  if (o.lesion) {
    out.lesion = b.ellipse(266, 528, 56, 50, { parent: g, stroke: T.red, strokeWidth: sw, roughness: 1.1, fill: T.red, fillStyle: 'hachure', hachureGap: 10, fillWeight: 2.6 / s });
  }
  // stage coordinates of landmarks
  out.pt = (lx, ly) => ({ x: ox + lx * s, y: oy + ly * s });
  return out;
}

// simple person icon, ~56 wide x 96 tall at scale 1; origin = top centre of head
export function person(b, cx, y, s, o = {}) {
  const T = b.T;
  const g = el('g', {}, o.parent || b.g);
  const st = { parent: g, stroke: o.stroke ?? T.ink, strokeWidth: o.strokeWidth ?? T.stroke - 0.5, roughness: 0.6 };
  if (o.fill) Object.assign(st, { fill: o.fill, fillStyle: o.fillStyle ?? 'hachure', hachureGap: o.hachureGap ?? 7, fillWeight: 2.4 });
  b.circle(cx, y + 17 * s, 16 * s, st);
  b.path(`M ${cx - 27 * s} ${y + 94 * s} L ${cx - 27 * s} ${y + 62 * s} C ${cx - 27 * s} ${y + 34 * s}, ${cx + 27 * s} ${y + 34 * s}, ${cx + 27 * s} ${y + 62 * s} L ${cx + 27 * s} ${y + 94 * s} Z`, st);
  return g;
}

export function liver(b, ox, oy, s, o = {}) {
  const T = b.T;
  const g = el('g', { transform: `translate(${ox} ${oy}) scale(${s})` }, o.parent || b.g);
  const sw = (T.stroke + 0.5) / s;
  const body = b.path('M 20 62 C 60 8, 205 -4, 272 30 C 304 46, 304 92, 282 112 C 242 142, 180 150, 122 172 C 82 188, 40 182, 25 152 C 8 122, 4 88, 20 62 Z', { parent: g, stroke: T.ink, strokeWidth: sw, roughness: 0.7, fill: T.ink2, fillStyle: 'hachure', hachureGap: 16, fillWeight: 1.6 / s, hachureAngle: -30 });
  const lobe = b.path('M 156 14 C 144 62, 156 112, 142 160', { parent: g, stroke: T.ink, strokeWidth: sw * 0.8, roughness: 0.7 });
  return { g, body, lobe };
}

export function heart(b, ox, oy, s, o = {}) {
  const T = b.T;
  const g = el('g', { transform: `translate(${ox} ${oy}) scale(${s})` }, o.parent || b.g);
  const h = b.path('M 50 22 C 40 -8, 0 -2, 0 32 C 0 66, 38 88, 50 106 C 62 88, 100 66, 100 32 C 100 -2, 60 -8, 50 22 Z', { parent: g, stroke: o.stroke ?? T.red, strokeWidth: (T.stroke + 0.5) / s, roughness: 0.7, fill: o.stroke ?? T.red, fillStyle: 'hachure', hachureGap: 11, fillWeight: 2 / s });
  return { g, h };
}

// small hand-drawn down (or up) arrow used as an inline glyph
export function miniArrow(b, x, y, len, o = {}) {
  const dir = o.up ? -1 : 1;
  return b.arrow(x, y, x, y + dir * len, { stroke: o.stroke ?? b.T.blue, strokeWidth: o.strokeWidth ?? b.T.stroke + 1, head: o.head ?? 16, roughness: 0.5, parent: o.parent });
}

export function check(b, x, y, s, o = {}) {
  return b.path(`M ${x} ${y} L ${x + 12 * s} ${y + 14 * s} L ${x + 34 * s} ${y - 16 * s}`, { stroke: o.stroke ?? b.T.green, strokeWidth: o.strokeWidth ?? b.T.stroke + 1.5, roughness: 0.6, parent: o.parent });
}
