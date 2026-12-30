// Core math, easing, colour and deterministic-random helpers shared by every film.
export const TAU = Math.PI * 2;
export const OW = 1080, OH = 1920;                              // the frame: Instagram reel, portrait
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const inv = (a, b, x) => (b === a ? (x >= b ? 1 : 0) : clamp((x - a) / (b - a)));
export const remap = (x, a, b, c, d) => lerp(c, d, inv(a, b, x));
export const smooth = (a, b, x) => { const t = inv(a, b, x); return t * t * (3 - 2 * t); };

export const ease = {
  lin: t => t,
  in2: t => t * t,
  out2: t => 1 - (1 - t) * (1 - t),
  io2: t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  in3: t => t * t * t,
  out3: t => 1 - Math.pow(1 - t, 3),
  io3: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  out4: t => 1 - Math.pow(1 - t, 4),
  out5: t => 1 - Math.pow(1 - t, 5),
  io5: t => (t < 0.5 ? 16 * t ** 5 : 1 - Math.pow(-2 * t + 2, 5) / 2),
  outExpo: t => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  ioSine: t => -(Math.cos(Math.PI * t) - 1) / 2,
  outBack: (t, s = 1.4) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2),
  spring: t => 1 - Math.exp(-6.5 * t) * Math.cos(9 * t),
};

// Progress of an animation that starts at t0 and lasts dur, eased.
export const prog = (t, t0, dur, e = ease.out3) => e(inv(t0, t0 + dur, t));
// Rise to 1 over `a` seconds from t0, hold, fall to 0 over `b` seconds ending at t1.
export const window01 = (t, t0, t1, a = 0.4, b = 0.4, e = ease.io2) =>
  Math.min(e(inv(t0, t0 + a, t)), 1 - e(inv(t1 - b, t1, t)));

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123; return s - Math.floor(s); };
export const hash2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123; return s - Math.floor(s); };
export function vnoise(x, y = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return lerp(lerp(hash2(xi, yi), hash2(xi + 1, yi), u), lerp(hash2(xi, yi + 1), hash2(xi + 1, yi + 1), u), v);
}
export function fbm(x, y = 0, oct = 4) {
  let a = 0.5, f = 1, s = 0, n = 0;
  for (let i = 0; i < oct; i++) { s += a * vnoise(x * f, y * f); n += a; a *= 0.5; f *= 2.03; }
  return s / n;
}

export function hexToRgb(h) {
  const s = h.replace('#', '');
  const v = s.length === 3 ? s.split('').map(c => c + c).join('') : s;
  return [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16)];
}
export const rgba = (h, a = 1) => { const [r, g, b] = Array.isArray(h) ? h : hexToRgb(h); return `rgba(${r | 0},${g | 0},${b | 0},${a})`; };
export function mix(h1, h2, t) {
  const a = Array.isArray(h1) ? h1 : hexToRgb(h1), b = Array.isArray(h2) ? h2 : hexToRgb(h2);
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}
export const mixCss = (h1, h2, t, a = 1) => rgba(mix(h1, h2, t), a);

// Shared per-frame state: aberr = RGB split asked for by an impact effect this frame.
export const pass = { only: null, fit: null, aberr: 0, noTag: true, cover: false };   // cover: true while the cover frame is drawn
export const on = () => true;
// Design tokens: one visual system for the whole series.
export const C = {
  bg0: '#05070B', bg1: '#0C111C', bg2: '#141B2B', navy: '#18223A',
  ink: '#EEF2F7', mute: '#8E98AC', dim: '#5B657A', faint: '#252D3D', line: '#38435A',
  // glowing accents
  yellow: '#FFD23F', red: '#FF3B3B', teal: '#2BD4C4', orange: '#FF7A45', blue: '#4DA3FF', green: '#7BE495', violet: '#B583FF',
  // names used by the original reel (kept so ported code runs)
  aus: '#7FB6EA', mar: '#B583FF', ten: '#FF7A45', comp: '#4DA3FF', fat: '#FF7A45', tor: '#2BD4C4', bug: '#7BE495',
  steel: '#AEB8C6',
  // anatomy: believable real colours (use these for materials and 2D diagrams alike)
  enamel: '#F1ECDF', dentin: '#E6CFA0', pulp: '#E0606E', bone: '#DCC7A0', marrow: '#B98A6A', gingiva: '#EE8D80',
  pdl: '#C9A58E', gp: '#F0895C', sealer: '#F2EDE0', water: '#4DA3FF', blood: '#B3202E', lesion: '#5A2A33',
};
export const F = {
  display: "'Inter Display', 'Inter', system-ui, sans-serif",
  text: "'Inter', system-ui, sans-serif",
  mono: "'JetBrains Mono', ui-monospace, monospace",
};
