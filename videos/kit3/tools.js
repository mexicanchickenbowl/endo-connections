// kit3/tools.js: instruments and materials as real 3D objects under the shared studio light.
// Every builder: fn(rig, o) -> handle { group, parts, anchor, at(name) -> world Vector3, set({pos, rot, scale, visible}), update(state) }.
// Units mm. Unless noted the working tip is at the local origin and the object extends up +y (the tooth's long axis).
// Common options: pos [x, y, z], rot (number = about z, or [rx, ry, rz]), scale, parent (THREE.Group instead of the rig),
// env (strength of reflections on metal: 1.8 for LIGHT.tissue draws (default), 1 for LIGHT.metal draws).
// Everything is built once; update() only moves things or refills small vertex buffers. No per-frame state is kept.
import { THREE, FilePart, fileMaterial, makePath, FILE, LIGHT as ENGINE_LIGHT } from './engine/file3d.js';
import { C, clamp, lerp, mulberry32 } from './engine/core.js';

const TAU = Math.PI * 2, V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const sm = x => { const t = clamp(x); return t * t * (3 - 2 * t); };
const hashStr = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
// Draw options that suit every object here (pale matte things stay believable, metal keeps its highlights).
export const LIGHT = { ...ENGINE_LIGHT.tissue };

// ───────────────────────────── textures (seeded, drawn once)
const TX = {};
function tex(key, w, h, paint, srgb = false) {
  if (!TX[key]) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h, mulberry32(hashStr(key)));
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; TX[key] = t;
  }
  return TX[key];
}
const rep = (t, x, y) => { const c = t.clone(); c.repeat.set(x, y); c.needsUpdate = true; return c; };
const grey = (c, w, h, v = 128) => { c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(0, 0, w, h); };
const T = {
  brushed: () => tex('brushed', 256, 512, (c, w, h, r) => { grey(c, w, h); for (let i = 0; i < 900; i++) { const v = 128 + (r() - 0.5) * 150; c.globalAlpha = 0.25 + r() * 0.5; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(0, r() * h, w, 0.6 + r() * 1.8); } }),
  knurl: () => tex('knurl', 64, 64, (c, w, h) => { grey(c, w, h, 60); c.strokeStyle = '#fff'; c.lineWidth = 5; c.lineCap = 'square'; for (let i = -2; i < 4; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32 + 64, 64); c.moveTo(i * 32 + 64, 0); c.lineTo(i * 32, 64); c.stroke(); } c.globalCompositeOperation = 'source-over'; }),
  ridges: () => tex('ridges', 8, 64, (c, w, h) => { for (let y = 0; y < h; y++) { const v = 128 + 120 * Math.sin((y / h) * TAU * 4); c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(0, y, w, 1); } }),
  grit: () => tex('grit', 256, 256, (c, w, h, r) => { grey(c, w, h, 110); for (let i = 0; i < 5200; i++) { const v = r() < 0.5 ? 20 + r() * 60 : 190 + r() * 65, s = 1 + r() * 2.2; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(r() * w, r() * h, s, s); } }),
  grain: () => tex('grain', 256, 256, (c, w, h, r) => { grey(c, w, h, 128); for (let i = 0; i < 2600; i++) { const v = 128 + (r() - 0.5) * 200, s = 2 + r() * 5; c.globalAlpha = 0.5; c.fillStyle = `rgb(${v},${v},${v})`; c.beginPath(); c.arc(r() * w, r() * h, s, 0, TAU); c.fill(); } }),
  paper: () => tex('paper', 256, 256, (c, w, h, r) => { grey(c, w, h, 128); for (let i = 0; i < 9000; i++) { const v = 128 + (r() - 0.5) * 120; c.globalAlpha = 0.35; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); } c.globalAlpha = 0.9; c.strokeStyle = 'rgb(40,40,40)'; c.lineWidth = 2.5; for (let i = -1; i < 2; i++) { c.beginPath(); c.moveTo(0, i * h + h * 0.2); c.lineTo(w, i * h + h * 1.2); c.stroke(); } }),
  fibres: () => tex('fibres', 256, 64, (c, w, h, r) => { c.fillStyle = '#ECE9DC'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 1) { const v = r(); c.globalAlpha = 0.5; c.fillStyle = v < 0.5 ? '#FFFFFF' : '#CFCAB6'; c.fillRect(x, 0, 1 + (r() < 0.2 ? 1 : 0), h); } }, true),
  frost: () => tex('frost', 256, 256, (c, w, h, r) => { c.clearRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { const x = r() * w, y = r() * h, s = 2 + r() * 9; const g = c.createRadialGradient(x, y, 0, x, y, s); g.addColorStop(0, `rgba(236,246,255,${0.25 + r() * 0.5})`); g.addColorStop(1, 'rgba(236,246,255,0)'); c.fillStyle = g; c.fillRect(x - s, y - s, 2 * s, 2 * s); } for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(255,255,255,${0.5 + r() * 0.5})`; c.fillRect(r() * w, r() * h, 1.4, 1.4); } }, true),
};

// ───────────────────────────── materials
const MC = {};
const cached = (key, make) => MC[key] || (MC[key] = make());
const ENV0 = 1.8;
export const mat = {
  // polished / satin / dark steel, mirror, gold
  steel: (env = ENV0, rough = 0.24, color = 0xd6dbe3) => cached(`steel|${env}|${rough}|${color}`, () => new THREE.MeshStandardMaterial({ color, metalness: 0.86, roughness: rough + 0.08, bumpMap: rep(T.brushed(), 1, 6), bumpScale: 0.1, envMapIntensity: env * 1.25 })),
  satin: (env = ENV0) => mat.steel(env, 0.42, 0xbcc3cd),
  carbide: (env = ENV0) => mat.steel(env, 0.3, 0x8d949e),
  gold: (env = ENV0) => mat.steel(env, 0.3, 0xd8b56c),
  mirror: (env = ENV0) => cached(`mirror|${env}`, () => new THREE.MeshStandardMaterial({ color: 0xd4deea, metalness: 1, roughness: 0.2, envMapIntensity: env * 0.24 })),
  knurled: (env = ENV0, rx = 22, ry = 14) => cached(`knurl|${env}|${rx}|${ry}`, () => new THREE.MeshStandardMaterial({ color: 0xc9cfd8, metalness: 0.86, roughness: 0.4, bumpMap: rep(T.knurl(), rx, ry), bumpScale: 2.2, envMapIntensity: env * 1.25 })),
  diamond: (env = ENV0) => cached(`diamond|${env}`, () => new THREE.MeshStandardMaterial({ color: 0xa9a394, metalness: 0.85, roughness: 0.62, bumpMap: rep(T.grit(), 3, 4), bumpScale: 3.5, envMapIntensity: env * 0.9 })),
  dark: () => cached('dark', () => new THREE.MeshStandardMaterial({ color: 0x06080c, metalness: 0, roughness: 1 })),
  plastic: (color, rough = 0.36) => cached(`plastic|${color}|${rough}`, () => new THREE.MeshPhysicalMaterial({ color, roughness: rough, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.22 })),
  rubber: (color = '#1B1D22', rough = 0.62) => cached(`rubber|${color}|${rough}`, () => new THREE.MeshPhysicalMaterial({ color, roughness: rough, metalness: 0, sheen: 0.5, sheenRoughness: 0.5, sheenColor: new THREE.Color('#8fa0c0') })),
  gloss: (color) => cached(`gloss|${color}`, () => new THREE.MeshPhysicalMaterial({ color, roughness: 0.16, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06 })),
  chalk: (color = '#F4F1E8') => cached(`chalk|${color}`, () => new THREE.MeshStandardMaterial({ color, roughness: 0.86, metalness: 0, bumpMap: rep(T.grain(), 2, 2), bumpScale: 0.35 })),
  // filling and repair materials, by name
  gp: () => cached('gp', () => new THREE.MeshPhysicalMaterial({ color: '#F7996E', roughness: 0.5, metalness: 0, clearcoat: 0.25, clearcoatRoughness: 0.4, bumpMap: rep(T.grain(), 2, 6), bumpScale: 0.15, emissive: '#7a3a22', emissiveIntensity: 0.3 })),
  mta: () => cached('mta', () => new THREE.MeshStandardMaterial({ color: '#CFCBC0', roughness: 0.92, metalness: 0, bumpMap: rep(T.grit(), 2, 2), bumpScale: 2.4 })),
  putty: () => cached('putty', () => new THREE.MeshPhysicalMaterial({ color: '#EFECE3', roughness: 0.62, metalness: 0, clearcoat: 0.15, bumpMap: rep(T.grain(), 2, 2), bumpScale: 0.6 })),
  caoh: () => cached('caoh', () => new THREE.MeshPhysicalMaterial({ color: '#F7F4EA', roughness: 0.3, metalness: 0, clearcoat: 0.7, clearcoatRoughness: 0.18, bumpMap: rep(T.grain(), 1, 1), bumpScale: 0.25 })),
  sealer: () => cached('sealer', () => new THREE.MeshPhysicalMaterial({ color: C.sealer, roughness: 0.28, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.2 })),
  composite: () => cached('composite', () => new THREE.MeshPhysicalMaterial({ color: '#E9DEC4', roughness: 0.32, metalness: 0, clearcoat: 0.5 })),
  temp: () => cached('temp', () => new THREE.MeshStandardMaterial({ color: '#E3DED3', roughness: 0.8, metalness: 0, bumpMap: rep(T.grain(), 2, 2), bumpScale: 0.5 })),
  clot: () => cached('clot', () => new THREE.MeshPhysicalMaterial({ color: C.blood, roughness: 0.22, metalness: 0, clearcoat: 0.9, clearcoatRoughness: 0.15 })),
  paper: () => paperMaterial(),
};
// Clear glass, clear plastic, liquids, ice: real studio reflections on a see-through body with a Fresnel rim.
// tint = colour of the body, body = opacity face-on, rim = extra opacity at grazing angles, spec = strength of reflections.
export function glassMaterial({ tint = '#CFE2FF', power = 2.4, rim = 0.5, body = 0.04, spec = 2.0, rough = 0.07, shade = 0.3, side = THREE.DoubleSide } = {}) {
  const m = new THREE.MeshPhysicalMaterial({ color: 0x000000, roughness: rough, metalness: 0, envMapIntensity: spec, transparent: true, depthWrite: false, side,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, premultipliedAlpha: true });
  const col = c => { const k = new THREE.Color(c); return new THREE.Vector3(k.r, k.g, k.b).set(...new THREE.Color(c).convertLinearToSRGB().toArray()); };
  const u = (m.userData.u = { gTint: { value: col(tint) }, gPow: { value: power }, gRim: { value: rim }, gBody: { value: body }, gShade: { value: shade }, gFade: { value: 1 } });
  m.userData.setTint = c => { u.gTint.value.copy(col(c)); };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 gTint; uniform float gPow, gRim, gBody, gShade, gFade;')
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
        vec3 gN = normalize(normal); float gF = pow(1.0 - abs(dot(gN, normalize(vViewPosition))), gPow);
        float gA = clamp(gBody + gF * gRim, 0.0, 1.0); float gL = 1.0 - gShade * (0.5 - 0.5 * gN.y);
        float gH = max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b));
        gl_FragColor = vec4(gl_FragColor.rgb + gTint * gA * gL, clamp(gH + gA, 0.0, 1.0)) * gFade;`);
  };
  return m;
}
export const LIQUID = {
  clear: { tint: '#CFE6FF', body: 0.16 }, saline: { tint: '#CFE6FF', body: 0.16 }, naocl: { tint: '#FBF09A', body: 0.58 }, edta: { tint: '#C9F0E4', body: 0.3 },
  chx: { tint: '#F6BFD6', body: 0.4 }, cold: { tint: '#69BEFF', body: 0.5 }, water: { tint: C.water, body: 0.5 }, anaesthetic: { tint: '#DDEBFF', body: 0.14 }, blood: { tint: C.blood, body: 0.85 },
};
export function liquidMaterial(liquid = 'naocl', o = {}) {
  const L = typeof liquid === 'string' ? (LIQUID[liquid] || { tint: liquid, body: 0.5 }) : liquid;
  return glassMaterial({ tint: L.tint, body: L.body, rim: 0.4, power: 2.0, spec: 1.6, rough: 0.05, shade: 0.35, side: THREE.FrontSide, ...o });
}
function paperMaterial() {
  const m = new THREE.MeshStandardMaterial({ color: '#FBF6EA', roughness: 0.95, metalness: 0, bumpMap: rep(T.paper(), 1, 5), bumpScale: 2.2, emissive: '#6b6558', emissiveIntensity: 0.35 });
  const u = (m.userData.u = { pWet: { value: 0 }, pCol: { value: new THREE.Color(C.water) } });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 rodSA; varying vec2 vRod;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRod = rodSA;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vRod; uniform float pWet; uniform vec3 pCol;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float pEdge = pWet + 0.22 * sin(vRod.y * 3.0) + 0.14 * sin(vRod.y * 7.0 + 1.3);
        float pAmt = (1.0 - smoothstep(pEdge - 0.9, pEdge + 0.15, vRod.x)) * step(0.001, pWet);
        diffuseColor.rgb = mix(diffuseColor.rgb, pCol * (0.55 + 0.25 * smoothstep(pEdge - 2.5, pEdge, vRod.x)), pAmt * 0.92);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.32, pAmt);');
  };
  return m;
}

// ───────────────────────────── geometry helpers
// Surface of revolution about y. prof: [[r, y], ...] traced from the bottom outwards and up (a repeated point = hard edge).
// mod(phi, y, r) -> radial factor (blades, ovals). Smooth normals, uv = (around, along).
function revolve(prof, { seg = 48, mod = null } = {}) {
  const n = prof.length, cols = seg + 1, pos = new Float32Array(n * cols * 3), uv = new Float32Array(n * cols * 2), idx = [], acc = [0];
  for (let i = 1; i < n; i++) acc.push(acc[i - 1] + Math.hypot(prof[i][0] - prof[i - 1][0], prof[i][1] - prof[i - 1][1]));
  for (let i = 0; i < n; i++) for (let k = 0; k < cols; k++) {
    const phi = (k % seg) / seg * TAU, r = prof[i][0] * (mod ? mod(phi, prof[i][1], prof[i][0]) : 1), j = i * cols + k;
    pos[j * 3] = r * Math.cos(phi); pos[j * 3 + 1] = prof[i][1]; pos[j * 3 + 2] = r * Math.sin(phi); uv[j * 2] = k / seg; uv[j * 2 + 1] = acc[i] / (acc[n - 1] || 1);
  }
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < seg; k++) { const a = i * cols + k, b = a + 1, c = a + cols, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
  g.userData.grid = [n, cols]; return renorm(g);
}
function renorm(g) {                                              // smooth normals, with the wrap-around seam stitched
  g.computeVertexNormals(); const [rows, cols] = g.userData.grid, N = g.attributes.normal.array;
  for (let i = 0; i < rows; i++) {
    const a = i * cols * 3, b = (i * cols + cols - 1) * 3; let x = N[a] + N[b], y = N[a + 1] + N[b + 1], z = N[a + 2] + N[b + 2]; const l = Math.hypot(x, y, z) || 1;
    x /= l; y /= l; z /= l; N[a] = N[b] = x; N[a + 1] = N[b + 1] = y; N[a + 2] = N[b + 2] = z;
  }
  g.attributes.normal.needsUpdate = true; return g;
}
const circ = (n = 20) => Array.from({ length: n }, (_, k) => [Math.cos((k / n) * TAU), Math.sin((k / n) * TAU)]);
function rrShape(r = 0.4, n = 5) {                                // rounded square in [-1, 1]²
  const p = []; for (let q = 0; q < 4; q++) { const cx = (q === 0 || q === 3 ? 1 : -1) * (1 - r), cy = (q < 2 ? 1 : -1) * (1 - r); for (let i = 0; i <= n; i++) { const a = (q + i / n) * Math.PI / 2; p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } }
  return p;
}
// Tube swept along a curve (array of [x, y, z] or a THREE.Curve). shape: closed section in [-1, 1]²;
// scale(u, s) -> radius or [a, b] (s = mm along); frames by parallel transport from the hint `up`; flat caps.
function sweep(pts, shape, scale, { nS = 80, twist = null, up = [0, 0, 1], capA = true, capB = true } = {}) {
  const curve = !Array.isArray(pts) ? pts : new THREE.CatmullRomCurve3(pts.map(p => V3(p[0], p[1], p[2] || 0)), false, 'centripetal');
  const L = curve.getLength(), m = shape.length, cols = m + 1, rows = nS + (capA ? 1 : 0) + (capB ? 1 : 0), extra = (capA ? 1 : 0) + (capB ? 1 : 0);
  const pos = new Float32Array((rows * cols + extra) * 3), uv = new Float32Array((rows * cols + extra) * 2), idx = [];
  const Nv = V3(up[0], up[1], up[2]), Tv = V3(), Bv = V3(), P = V3(), frames = [];
  for (let i = 0; i < nS; i++) {
    const u = i / (nS - 1); curve.getPointAt(u, P); curve.getTangentAt(u, Tv);
    Nv.addScaledVector(Tv, -Nv.dot(Tv)).normalize(); Bv.crossVectors(Tv, Nv);
    frames.push([P.clone(), Nv.clone(), Bv.clone(), Tv.clone(), u]);
  }
  const ringAt = (row, fi) => {
    const [p, N, B, , u] = frames[fi], sc = scale(u, u * L), sa = Array.isArray(sc) ? sc[0] : sc, sb = Array.isArray(sc) ? sc[1] : sc, tw = twist ? twist(u, u * L) : 0, ct = Math.cos(tw), st = Math.sin(tw);
    for (let k = 0; k < cols; k++) {
      const q = shape[k % m], a = (q[0] * ct - q[1] * st) * sa, b = (q[0] * st + q[1] * ct) * sb, j = row * cols + k;
      pos[j * 3] = p.x + a * N.x + b * B.x; pos[j * 3 + 1] = p.y + a * N.y + b * B.y; pos[j * 3 + 2] = p.z + a * N.z + b * B.z; uv[j * 2] = k / m; uv[j * 2 + 1] = u;
    }
  };
  let row = 0; const r0 = capA ? 1 : 0;
  if (capA) ringAt(row++, 0);
  for (let i = 0; i < nS; i++) ringAt(row++, i);
  if (capB) ringAt(row++, nS - 1);
  for (let i = r0; i < r0 + nS - 1; i++) for (let k = 0; k < m; k++) { const a = i * cols + k, b = a + 1, c = a + cols, d = c + 1; idx.push(a, b, c, b, d, c); }
  let ci = rows * cols;
  const cap = (rw, fi, flip) => { const p = frames[fi][0]; pos[ci * 3] = p.x; pos[ci * 3 + 1] = p.y; pos[ci * 3 + 2] = p.z; uv[ci * 2] = 0.5; uv[ci * 2 + 1] = frames[fi][4]; for (let k = 0; k < m; k++) { const a = rw * cols + k, b = a + 1; flip ? idx.push(ci, b, a) : idx.push(ci, a, b); } ci++; };
  if (capA) cap(0, 0, true); if (capB) cap(rows - 1, nS - 1, false);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
  g.userData.grid = [rows, cols]; g.userData.frames = frames; g.userData.length = L; return renorm(g);
}
// A slender rod whose centre-line is straight up +y from the origin or follows a canal path (tip at u = uTip), rebuilt on update.
class Rod {
  constructor({ sList, nC = 20, radius, shape = null, twist = null }) {
    this.sList = sList; this.nC = nC; this.radius = radius; this.shape = shape; this.twist = twist; this.len = sList[sList.length - 1];
    const nS = sList.length, cols = nC + 1, rows = nS + 1, nv = rows * cols + 1, idx = [];
    this.pos = new Float32Array(nv * 3); this.sa = new Float32Array(nv * 2); this.uv = new Float32Array(nv * 2);
    for (let i = 0; i < nS - 1; i++) for (let k = 0; k < nC; k++) { const a = i * cols + k, b = a + 1, c = a + cols, d = c + 1; idx.push(a, c, b, b, c, d); }
    for (let k = 0; k < nC; k++) idx.push(nv - 1, nS * cols + k + 1, nS * cols + k);
    const g = (this.geo = new THREE.BufferGeometry());
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('rodSA', new THREE.BufferAttribute(this.sa, 2)); g.setAttribute('uv', new THREE.BufferAttribute(this.uv, 2));
    g.setIndex(idx); g.userData.grid = [rows, cols]; this.update({});
  }
  update({ path = null, uTip = 0, rot = 0 }) {
    const { sList, nC, pos, sa, uv } = this, nS = sList.length, cols = nC + 1;
    const ring = (s, row) => {
      const c = path ? path.at(uTip - s) : { x: 0, y: s, nx: 1, ny: 0 }, R = this.radius(s), th = rot + (this.twist ? this.twist(s) : 0);
      for (let k = 0; k < cols; k++) {
        const phi = (k % nC) / nC * TAU, rho = R * (this.shape ? this.shape(s, phi) : 1), a = phi + th, xn = rho * Math.cos(a), xb = rho * Math.sin(a), j = row * cols + k;
        pos[j * 3] = c.x + xn * c.nx; pos[j * 3 + 1] = c.y + xn * c.ny; pos[j * 3 + 2] = xb; sa[j * 2] = s; sa[j * 2 + 1] = phi; uv[j * 2] = k / nC; uv[j * 2 + 1] = s * 0.25;
      }
      return c;
    };
    for (let i = 0; i < nS; i++) ring(sList[i], i);
    const c = ring(this.len, nS), j = (nS + 1) * cols; pos[j * 3] = c.x; pos[j * 3 + 1] = c.y; pos[j * 3 + 2] = 0; sa[j * 2] = this.len; uv[j * 2] = 0.5; uv[j * 2 + 1] = this.len * 0.25;
    const g = this.geo; g.attributes.position.needsUpdate = true; g.attributes.rodSA.needsUpdate = true; g.attributes.uv.needsUpdate = true; renorm(g); g.computeBoundingSphere();
  }
}
const sRange = (len, n, bias = 1) => Array.from({ length: n }, (_, i) => len * Math.pow(i / (n - 1), bias));
// position and tilt of a point s mm from the tip of a rod (for handles and stoppers)
const along = (path, uTip, s) => { if (!path) return { x: 0, y: s, rz: 0 }; const c = path.at(uTip - s); return { x: c.x, y: c.y, rz: Math.atan2(c.tx, -c.ty) }; };
const STRAIGHT = makePath({ lead: 1, angle: 0, tail: 1 });
function mesh(geo, material, parent, o = {}) { const m = new THREE.Mesh(geo, material); if (o.pos) m.position.set(...o.pos); if (o.rot) m.rotation.set(...o.rot); if (o.order != null) m.renderOrder = o.order; m.frustumCulled = false; if (parent) parent.add(m); return m; }

function handle(rig, g, o, anchor = {}, update = null, parts = {}) {
  const h = {
    group: g, parts, anchor,
    at(name) { const a = anchor[name]; if (!a) throw Error(`tools: no anchor "${name}" (have: ${Object.keys(anchor).join(', ')})`); g.updateWorldMatrix(true, false); return (typeof a === 'function' ? a() : a.clone()).applyMatrix4(g.matrixWorld); },
    set(p = {}) {
      if (p.pos) g.position.set(p.pos[0], p.pos[1], p.pos[2] || 0);
      if (p.rot != null) { if (Array.isArray(p.rot)) g.rotation.set(p.rot[0], p.rot[1], p.rot[2]); else g.rotation.set(0, 0, p.rot); }
      if (p.scale != null) g.scale.setScalar(p.scale); if (p.visible != null) g.visible = !!p.visible; return h;
    },
    update(s = {}) { if (update) update(s); return h; },
  };
  h.set(o); if (o.parent) o.parent.add(g); else rig.add(g); return h;
}

// ───────────────────────────── endodontic files, points, cones
export const ISO = { 6: '#F2A7C0', 8: '#9AA0A8', 10: '#8E5BB8', 15: '#F2F2EE', 20: '#F4CF3A', 25: '#D8362F', 30: '#2F6FD0', 35: '#2E9E57', 40: '#24262C', 45: '#F2F2EE', 50: '#F4CF3A', 55: '#D8362F', 60: '#2F6FD0', 70: '#2E9E57', 80: '#24262C' };
function stopperMesh(color, hole = 0) { return new THREE.Mesh(revolve([[hole, -0.62], [1.55, -0.62], [1.9, -0.36], [1.9, 0.36], [1.55, 0.62], [hole, 0.62]], { seg: 32 }), mat.rubber(color, 0.55)); }
// Hand K-file. o: size (ISO tip, 25), len (25), taper (0.02), stop (mm from tip to the stopper, null = none), handleColor,
// stopColor, path + uTip (follow a canal). update({ path, uTip, rot, stop }). Anchors: tip, stop, handle, top.
export function kFile(rig, o = {}) {
  const { size = 25, len = 25, taper = 0.02, stopColor = '#2B59C3', env = ENV0 } = o, d0 = size / 100, g = new THREE.Group(), fl = 16;
  const radius = s => { const tipf = Math.sqrt(1 - Math.pow(1 - Math.min(s / 0.35, 1), 2)); return Math.max(0.004, ((d0 + taper * Math.min(s, fl)) / 2) * (0.2 + 0.8 * tipf)); };
  const tb = s => sm(s / 0.5) * (1 - sm((s - fl + 0.4) / 1.3)), Q = Math.PI / 2;
  const shape = (s, phi) => { const m = ((phi % Q) + Q) % Q; return 1 - tb(s) * (1 - 0.7071 / Math.cos(m - Q / 2)) * 1.0; };
  const twist = s => -(TAU / 0.045) * Math.log((0.85 + 0.045 * Math.min(s, fl + 1.3)) / 0.85);
  const nF = 600, sList = [...Array.from({ length: nF }, (_, i) => (fl + 1.4) * (i / nF)), ...Array.from({ length: 24 }, (_, i) => lerp(fl + 1.4, len, i / 23))];
  const rod = new Rod({ sList, nC: 28, radius, shape, twist }), shaft = mesh(rod.geo, mat.steel(env, 0.2), g);
  const hp = [[0, -0.6], [0.55, -0.6], [0.8, 0], [0.8, 0], [1.3, 1.2], [1.72, 2.4]];
  for (let y = 2.5; y <= 9.4; y += 0.1) hp.push([1.6 + 0.22 * Math.pow((y - 5.6) / 3.8, 2) - 0.07 * Math.pow(0.5 - 0.5 * Math.cos(((y - 2.5) / 0.86) * TAU), 2), y]);
  hp.push([1.82, 9.6], [1.66, 10.3], [1.1, 10.85], [0, 11.05]);
  const hg = new THREE.Group(); mesh(revolve(hp, { seg: 40 }), mat.plastic(o.handleColor || ISO[size] || '#D8362F', 0.42), hg); g.add(hg);
  const sg = stopperMesh(stopColor); g.add(sg);
  const S = { path: o.path || null, uTip: o.uTip || 0, rot: 0, stop: o.stop === undefined ? len - 4 : o.stop };
  const upd = s => {
    Object.assign(S, s); rod.update(S);
    const a = along(S.path, S.uTip, len); hg.position.set(a.x, a.y, 0); hg.rotation.set(0, -S.rot, a.rz, 'ZYX');
    sg.visible = S.stop != null; if (S.stop != null) { const b = along(S.path, S.uTip, S.stop); sg.position.set(b.x, b.y, 0); sg.rotation.z = b.rz; }
  };
  upd({});
  const P = s => { const a = along(S.path, S.uTip, s); return V3(a.x, a.y, 0); };
  return handle(rig, g, o, { tip: () => P(0), stop: () => P(S.stop ?? len), handle: () => P(len + 5), top: () => P(len + 11), mid: () => P(8) }, upd, { shaft, handle: hg, stop: sg, rod });
}
// NiTi rotary file (the reference reel's file) with latch shank, colour ring and stopper.
// o: path, uTip, len (25), ring (colour of the ID ring), stop (mm from tip | null), shank (true).
// update({ path, uTip, rot, twist: s => rad, glow: 0..1 strain colours, stop }). Anchors: tip, stop, shank, top, mid.
export function rotaryFile(rig, o = {}) {
  const { len = 25, ring = '#D8362F', shank = true, env = ENV0 } = o, g = new THREE.Group();
  const file = new FilePart({}), fm = fileMaterial(); fm.envMapIntensity = env; mesh(file.geo, [fm], g);
  const sh = new THREE.Group(); g.add(sh); sh.visible = shank;
  const gold = mat.steel(env, 0.3, 0xc9b98f);
  mesh(revolve([[0.45, -0.8], [0.5, -0.6], [1.175, 0.5], [1.175, 0.5], [1.175, 2.2]], { seg: 32 }), gold, sh);
  mesh(revolve([[1.175, 2.2], [1.2, 2.25], [1.2, 3.55], [1.175, 3.6]], { seg: 32 }), mat.plastic(ring, 0.4), sh);
  mesh(revolve([[1.175, 3.6], [1.175, 10.2], [1.175, 10.2], [0.78, 10.45], [0.78, 11.1], [1.175, 11.35], [1.175, 11.35], [1.175, 12.6], [1.0, 12.9], [0, 12.9]], { seg: 32 }), gold, sh);
  const sg = stopperMesh(o.stopColor || '#2B2E36'); g.add(sg);
  const S = { path: o.path || STRAIGHT, uTip: o.uTip || 0, rot: 0, twist: null, glow: 0, stop: o.stop === undefined ? null : o.stop };
  const upd = s => {
    Object.assign(S, s); if (!S.path) S.path = STRAIGHT; fm.userData.u.uGlow.value = S.glow;
    file.update({ path: S.path, uTip: S.uTip, rot: S.rot, twist: S.twist || undefined, sA: 0, sB: len, strainFn: s.strainFn });
    const a = along(S.path, S.uTip, len); sh.position.set(a.x, a.y, 0); sh.rotation.set(0, -S.rot, a.rz, 'ZYX');
    sg.visible = S.stop != null; if (S.stop != null) { const b = along(S.path, S.uTip, S.stop); sg.position.set(b.x, b.y, 0); sg.rotation.z = b.rz; }
  };
  upd({});
  const P = s => { const a = along(S.path, S.uTip, s); return V3(a.x, a.y, 0); };
  return handle(rig, g, o, { tip: () => P(0), stop: () => P(S.stop ?? 18), shank: () => P(len + 6), top: () => P(len + 12.9), mid: () => P(8) }, upd, { file, material: fm, shank: sh, stop: sg });
}
// Paper point: matte rolled paper. o: size (25), taper (0.04), len (28), wet (mm of the tip that is wet), wetColor.
// update({ path, uTip, wet, wetColor }). Anchors: tip, top, mid, wet (the wicking front).
export function paperPoint(rig, o = {}) {
  const { size = 25, taper = 0.04, len = 28, nS = 150 } = o, d0 = size / 100, g = new THREE.Group();
  const radius = s => Math.max(0.01, ((d0 + taper * s) / 2) * (0.35 + 0.65 * Math.sqrt(1 - Math.pow(1 - Math.min(s / 0.5, 1), 2))));
  const rod = new Rod({ sList: sRange(len, nS, 1.25), nC: 24, radius }), pm = paperMaterial(), m = mesh(rod.geo, pm, g);
  const S = { path: o.path || null, uTip: o.uTip || 0, wet: o.wet || 0, wetColor: o.wetColor || C.water };
  const upd = s => { const moved = s.path !== undefined || s.uTip !== undefined; Object.assign(S, s); if (moved) rod.update(S); pm.userData.u.pWet.value = S.wet; pm.userData.u.pCol.value.set(S.wetColor); };
  upd({});
  const P = s => { const a = along(S.path, S.uTip, s); return V3(a.x, a.y, 0); };
  return handle(rig, g, o, { tip: () => P(0), top: () => P(len), mid: () => P(len / 2), wet: () => P(S.wet) }, upd, { cone: m, material: pm, rod });
}
// Gutta-percha master cone. o: size (30), taper (0.04), len (28), color, marks (true = length rings at 16/18/19/20/22 mm).
// update({ path, uTip }). Anchors: tip, top, mid.
export function gpCone(rig, o = {}) {
  const { size = 30, taper = 0.04, len = 28, nS = 150, color = null, marks = false } = o, d0 = size / 100, g = new THREE.Group();
  const radius = s => Math.max(0.01, ((d0 + taper * s) / 2) * (0.4 + 0.6 * Math.sqrt(1 - Math.pow(1 - Math.min(s / 0.4, 1), 2))));
  const rod = new Rod({ sList: sRange(len, nS, 1.2), nC: 24, radius }); let gm = mat.gp();
  if (color || marks) {
    gm = gm.clone(); if (color) gm.color.set(color);
    if (marks) gm.map = tex('gpmarks', 4, 512, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#3a2a22'; for (const mm of [16, 18, 19, 20, 22]) c.fillRect(0, h - ((mm * 0.25) / 8) * h - 3, w, 6); }, true);
  }
  const m = mesh(rod.geo, gm, g); if (marks) { gm.map = rep(gm.map, 1, 1 / 8); }
  const S = { path: o.path || null, uTip: o.uTip || 0 };
  const upd = s => { const moved = s.path !== undefined || s.uTip !== undefined; Object.assign(S, s); if (moved) rod.update(S); };
  upd({ path: S.path });
  const P = s => { const a = along(S.path, S.uTip, s); return V3(a.x, a.y, 0); };
  return handle(rig, g, o, { tip: () => P(0), top: () => P(len), mid: () => P(len / 2) }, upd, { cone: m, rod });
}
// Fibre post: translucent glass-fibre, parallel coronal part and tapered apical part. o: len (18), d (1.5), tipD (0.9).
export function fibrePost(rig, o = {}) {
  const { len = 18, d = 1.5, tipD = 0.9 } = o, g = new THREE.Group(), R = d / 2, r0 = tipD / 2, prof = [[0, 0], [r0 * 0.7, 0.05], [r0, 0.35]];
  for (let i = 1; i <= 12; i++) { const y = 0.35 + (len * 0.42 - 0.35) * (i / 12); prof.push([lerp(r0, R, sm(i / 12)), y]); }
  for (const yy of [0.78, 0.88]) prof.push([R, len * yy - 0.22], [R - 0.05, len * yy - 0.1], [R - 0.05, len * yy + 0.1], [R, len * yy + 0.22]);
  prof.push([R, len - 0.12], [R - 0.1, len], [R - 0.1, len], [0, len]);
  const pm = cached('fibrepost', () => new THREE.MeshPhysicalMaterial({ color: '#E9E7DA', map: rep(T.fibres(), 1, 1), roughness: 0.34, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.12, emissive: '#6d6a58', emissiveIntensity: 0.14 }));
  const m = mesh(revolve(prof, { seg: 36 }), pm, g);
  return handle(rig, g, o, { tip: V3(0, 0, 0), top: V3(0, len, 0), mid: V3(0, len / 2, 0) }, null, { post: m });
}

// ───────────────────────────── irrigation
// Irrigation syringe with a 30-gauge-style side-vented needle. Needle tip at the origin, syringe above.
// o: liquid ('naocl' | 'clear' | 'cold' | 'edta' | 'chx' | a colour), level (0..1 of the barrel), frost (0..1), needleLen (25),
//    needleD (0.42), vent ('side' | 'open'), hubColor, barrelR (5), barrelLen (50), marks (true).
// update({ level, frost, liquid }). Anchors: tip, vent, hub, barrel, plunger, liquidTop.
export function syringe(rig, o = {}) {
  const { liquid = 'naocl', needleLen: L = 25, needleD: nd = 0.42, vent = 'side', hubColor = '#E7C53B', barrelR: R = 5, barrelLen: BL = 50, marks = true, env = ENV0 } = o;
  const g = new THREE.Group(), y0 = L + 10.5, yB = y0 + 7.5, yT = yB + BL, span = BL - 11, r = nd / 2;
  mesh(revolve(vent === 'side' ? [[0, 0], [r * 0.55, 0.03], [r * 0.9, 0.14], [r, 0.34], [r, L + 1]] : [[r * 0.55, 0], [r, 0.02], [r, L + 1]], { seg: 20 }), mat.steel(env, 0.2), g);
  if (vent === 'side') { const v = mesh(new THREE.SphereGeometry(1, 14, 10), mat.dark(), g, { pos: [r * 0.95, 1.25, 0] }); v.scale.set(r * 0.1, 0.5, r * 0.55); }
  const ribs = (phi, y) => (y > L + 5.3 && y < L + 10.9 ? 1 + 0.07 * Math.pow(0.5 + 0.5 * Math.cos(phi * 6), 4) : 1);
  mesh(revolve([[r, L - 0.2], [0.78, L], [0.95, L + 0.4], [1.3, L + 5], [1.3, L + 5], [2.05, L + 5.35], [2.35, L + 10.9], [2.35, L + 10.9], [2.95, L + 11.1], [2.95, L + 11.9], [2.2, L + 12], [0, L + 12]], { seg: 48, mod: ribs }), mat.plastic(hubColor, 0.38), g);
  const glass = glassMaterial({ tint: '#D5E6FF', body: 0.035, rim: 0.42, power: 2.6, spec: 1.7 });
  const barrel = mesh(revolve([[2.5, y0], [3.75, y0], [3.75, y0 + 5.2], [3.75, y0 + 5.2], [R, yB], [R, yT], [R, yT]], { seg: 56 }), glass, g, { order: 3 });
  const wing = (phi, y, rr) => 1 + 0.62 * Math.pow(Math.abs(Math.cos(phi)), 2.5) * clamp((rr - R) / 4.2);
  mesh(revolve([[R, yT], [R + 4.2, yT], [R + 4.6, yT + 0.4], [R + 4.6, yT + 0.9], [R + 4.2, yT + 1.3], [R, yT + 1.3]], { seg: 64, mod: wing }), glass, g, { order: 3 });
  const lm = liquidMaterial(liquid), ri = R - 0.5;
  const nose = mesh(revolve([[0, y0 + 0.3], [2.4, y0 + 0.4], [2.6, y0 + 5.4], [ri, yB + 0.5], [ri, yB + 1.2]], { seg: 40 }), lm, g, { order: 1 });
  const col = mesh(revolve([[ri, 0], [ri, 1], [ri, 1], [0, 1]], { seg: 40 }), lm, g, { order: 1, pos: [0, yB + 1.2, 0] });
  const pl = new THREE.Group(); g.add(pl);
  mesh(revolve([[0, 0], [ri - 0.5, 0.9], [ri + 0.12, 1.1], [ri + 0.12, 2.1], [ri - 0.35, 2.4], [ri - 0.35, 3.2], [ri + 0.12, 3.5], [ri + 0.12, 4.5], [ri - 0.3, 4.7], [0, 4.7]], { seg: 40 }), mat.rubber('#16181C', 0.5), pl);
  const white = mat.plastic('#E9EDF2', 0.45);
  for (const ry of [0, Math.PI / 2]) mesh(new THREE.BoxGeometry(ri * 1.72, BL, 0.85), white, pl, { pos: [0, 4.7 + BL / 2, 0], rot: [0, ry, 0] });
  mesh(revolve([[0, 4.7], [ri - 0.3, 4.7], [ri - 0.3, 5.5], [0, 5.5]], { seg: 32 }), white, pl);
  mesh(revolve([[0, 4.7 + BL], [R + 2.6, 4.7 + BL], [R + 3, 4.7 + BL + 0.4], [R + 3, 4.7 + BL + 1.1], [R + 2.6, 4.7 + BL + 1.5], [0, 4.7 + BL + 1.5]], { seg: 40 }), white, pl);
  if (marks) {
    const gt = tex('syringe-marks', 256, 1024, (c, w, h) => {
      c.clearRect(0, 0, w, h); c.fillStyle = '#0b0d12'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = "700 54px 'JetBrains Mono', monospace";
      for (let i = 0; i <= 30; i++) { const y = h - 12 - (i / 30) * (h - 24), major = i % 10 === 0, half = i % 5 === 0; c.fillRect(40, y - (major ? 3 : 2), major ? 92 : half ? 70 : 44, major ? 6 : 4); if (major && i) c.fillText(String(i / 10), 148, y + 2); }
      c.font = "700 34px 'JetBrains Mono', monospace"; c.fillText('mL', 148, h - 60);
    }, true);
    mesh(new THREE.CylinderGeometry(R + 0.04, R + 0.04, span, 40, 1, true, -0.62, 1.24), new THREE.MeshBasicMaterial({ map: gt, transparent: true, depthWrite: false }), g, { order: 2, pos: [0, yB + 1.2 + span / 2, 0] });
  }
  const fm = new THREE.MeshStandardMaterial({ map: rep(T.frost(), 3, 4), transparent: true, opacity: 0, roughness: 0.9, metalness: 0, depthWrite: false, emissive: '#9fc8ff', emissiveIntensity: 0.25 });
  const frostM = mesh(revolve([[2.4, L + 5.2], [2.42, L + 11], [3.8, y0], [3.8, y0 + 5.2], [R + 0.07, yB], [R + 0.07, yT]], { seg: 40 }), fm, g, { order: 4 });
  const S = { level: o.level ?? 0.8, frost: o.frost ?? 0, liquid };
  const upd = s => {
    if (s.liquid && s.liquid !== S.liquid) { const Lq = LIQUID[s.liquid] || { tint: s.liquid, body: 0.5 }; lm.userData.setTint(Lq.tint); lm.userData.u.gBody.value = Lq.body; }
    Object.assign(S, s); const h = clamp(S.level) * span; pl.position.y = yB + 1.2 + h; col.scale.y = Math.max(h + 0.95, 0.01); col.visible = nose.visible = S.level > 0.004;
    fm.opacity = clamp(S.frost) * 0.95; frostM.visible = S.frost > 0.01;
  };
  upd({});
  return handle(rig, g, o, { tip: V3(0, 0, 0), vent: V3(r, 1.25, 0), hub: V3(0, L + 7, 0), barrel: V3(0, yB + BL * 0.45, 0), flange: V3(0, yT, 0), plunger: () => V3(0, pl.position.y + 4.7 + BL + 1.5, 0), liquidTop: () => V3(0, pl.position.y, 0) }, upd, { barrel, liquid: col, plunger: pl, frost: frostM, liquidMaterial: lm });
}
// A canal segment filled with material or liquid, following a canal path. o: path, radius: u => mm, uA (coronal end), uB (apical end),
// material ('gp' | 'mta' | 'putty' | 'caoh' | 'sealer' | 'composite' | 'temp' | 'clot' | a THREE.Material) or liquid ('naocl' ...),
// endA / endB ('flat' | 'dome' | 'meniscus' | 'rough'), shrink (0.97 of the canal radius). update({ uA, uB }). Anchors: top, bottom, mid.
export function fill(rig, o = {}) {
  const { path = STRAIGHT, radius = () => 0.4, nS = 90, nC = 24, endA = 'flat', endB = 'dome', shrink = 0.97, seed = 3 } = o, nR = 5, g = new THREE.Group();
  const material = o.liquid ? liquidMaterial(o.liquid, o.liquidOptions) : typeof o.material === 'object' ? o.material : (mat[o.material || 'gp'] || mat.gp)();
  const cols = nC + 1, rows = nR + 1 + nS + nR + 1, pos = new Float32Array(rows * cols * 3), uv = new Float32Array(rows * cols * 2), idx = [], rnd = mulberry32(seed);
  const jit = Array.from({ length: (nR + 1) * cols * 2 }, () => rnd() - 0.5);
  for (let i = 0; i < rows - 1; i++) for (let k = 0; k < nC; k++) { const a = i * cols + k, b = a + 1, c = a + cols, d = c + 1; idx.push(a, b, c, b, d, c); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx); geo.userData.grid = [rows, cols];
  const endOff = (kind, rho, rr, j, k, sign) => kind === 'dome' ? -sign * 0.55 * rr * Math.sqrt(Math.max(0, 1 - rho * rho)) * 0.999 : kind === 'meniscus' ? sign * 0.5 * rr * (1 - rho * rho) : kind === 'rough' ? rr * 0.42 * jit[(j * cols + (k % nC)) + (sign > 0 ? 0 : (nR + 1) * cols)] * (0.4 + 0.6 * (1 - rho)) * (rho < 0.999 ? 1 : 0.35) : 0;
  const S = { uA: o.uA ?? 0, uB: o.uB ?? 5 };
  const upd = s => {
    Object.assign(S, s); const uA = Math.min(S.uA, S.uB - 0.01), uB = S.uB; let row = 0;
    const ring = (u, rho, kind, j, sign, rr) => {
      for (let k = 0; k < cols; k++) {
        const c = path.at(u + (kind ? endOff(kind, rho, rr, j, k, sign) : 0)), a = (k % nC) / nC * TAU, q = row * cols + k, x = rho * rr * Math.cos(a);
        pos[q * 3] = c.x + x * c.nx; pos[q * 3 + 1] = c.y + x * c.ny; pos[q * 3 + 2] = rho * rr * Math.sin(a); uv[q * 2] = k / nC; uv[q * 2 + 1] = u * 0.3;
      }
      row++;
    };
    const rA = radius(uA) * shrink, rB = radius(uB) * shrink;
    for (let j = 0; j <= nR; j++) ring(uA, j / nR, endA, j, 1, rA);
    for (let i = 0; i < nS; i++) { const u = lerp(uA, uB, i / (nS - 1)); ring(u, 1, null, 0, 0, radius(u) * shrink); }
    for (let j = nR; j >= 0; j--) ring(uB, j / nR, endB, j, -1, rB);
    geo.attributes.position.needsUpdate = true; geo.attributes.uv.needsUpdate = true; renorm(geo); geo.computeBoundingSphere();
  };
  upd({});
  const m = mesh(geo, material, g, { order: o.liquid ? 1 : 0 });
  const P = u => { const c = path.at(u); return V3(c.x, c.y, 0); };
  return handle(rig, g, o, { top: () => P(S.uA), bottom: () => P(S.uB), mid: () => P((S.uA + S.uB) / 2) }, upd, { body: m, material });
}
// Liquid standing in a canal with a concave meniscus. o: path, radius: u => mm, uApex (where the liquid ends apically), level
// (u of the meniscus: smaller = fuller), liquid. update({ level, uApex }). Anchors: meniscus (= top), bottom, mid.
export function canalLiquid(rig, o = {}) {
  const f = fill(rig, { liquid: o.liquid || 'naocl', endA: 'meniscus', endB: 'dome', shrink: 0.96, ...o, uA: o.level ?? 0, uB: o.uApex ?? 10 });
  const up = f.update; f.update = s => up({ ...s, ...(s.level != null ? { uA: s.level } : {}), ...(s.uApex != null ? { uB: s.uApex } : {}) }); f.anchor.meniscus = f.anchor.top; return f;
}
// Droplets (also beads of sealer, splashes). o: n (max count), liquid | material, r (default radius).
// update({ drops: i => ({ x, y, z, r, stretch, tilt }) | null }) places drop i (null hides it).
export function drops(rig, o = {}) {
  const { n = 12, r = 0.35 } = o, g = new THREE.Group(), material = o.material ? (typeof o.material === 'object' ? o.material : mat[o.material]()) : liquidMaterial(o.liquid || 'naocl', { body: 0.5, rim: 0.5 });
  const im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 20, 14), material, n); im.frustumCulled = false; im.renderOrder = 1; g.add(im);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = V3(), sc = V3();
  const upd = s => {
    if (!s.drops) return; let c = 0;
    for (let i = 0; i < n; i++) { const d = s.drops(i); if (!d) continue; const rr = d.r ?? r; p.set(d.x || 0, d.y || 0, d.z || 0); e.set(0, 0, d.tilt || 0); q.setFromEuler(e); sc.set(rr, rr * (d.stretch || 1), rr); M.compose(p, q, sc); im.setMatrixAt(c++, M); }
    im.count = c; im.instanceMatrix.needsUpdate = true;
  };
  im.count = 0; if (o.drops) upd({ drops: o.drops });
  return handle(rig, g, o, { origin: V3() }, upd, { mesh: im, material });
}
// Ice cube: clear ice with a cloudy core and optional frost. Centre at the origin. o: size (16), frost (0..1), seed.
export function iceCube(rig, o = {}) {
  const { size = 16, seed = 5, frost = 0.12 } = o, g = new THREE.Group(), hs = size / 2, rr = size * 0.16, rnd = mulberry32(seed);
  const w = Array.from({ length: 5 }, () => [rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1, rnd() * TAU, 0.5 + rnd()]);
  const box = (h, r, lump) => {
    const b = new THREE.BoxGeometry(2 * h, 2 * h, 2 * h, 14, 14, 14), P = b.attributes.position, v = V3(), q = V3();
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); q.copy(v).clampScalar(-(h - r), h - r); v.sub(q).normalize().multiplyScalar(r).add(q); let d = 0; for (const a of w) d += Math.sin((a[0] * v.x + a[1] * v.y + a[2] * v.z) * a[4] * (2.6 / h) + a[3]); v.multiplyScalar(1 + lump * d * 0.2); P.setXYZ(i, v.x, v.y, v.z); }
    b.computeVertexNormals(); const N = b.attributes.normal;                // rounded box: the normal is the direction from the clamped core
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); q.copy(v).clampScalar(-(h - r), h - r); v.sub(q).normalize(); N.setXYZ(i, v.x, v.y, v.z); }
    return b;
  };
  const core = new THREE.Group(); g.add(core);
  for (let i = 0; i < 4; i++) mesh(box(hs * (0.34 + 0.11 * i), hs * (0.3 + 0.1 * i), 0.9 - 0.15 * i), new THREE.MeshStandardMaterial({ color: '#F2F8FF', transparent: true, opacity: 0.13, roughness: 0.9, depthWrite: false, emissive: '#8FBFF0', emissiveIntensity: 0.3 }), core, { order: 1 });
  const bub = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), glassMaterial({ tint: '#E6F3FF', body: 0.12, rim: 0.7, power: 1.5, spec: 2.5 }), 26), M4 = new THREE.Matrix4(); bub.renderOrder = 1; bub.frustumCulled = false; core.add(bub);
  for (let i = 0; i < 26; i++) { const a = rnd() * TAU, e = (rnd() - 0.5) * 2.4, d = hs * (0.15 + 0.5 * rnd()), sz = hs * (0.012 + 0.03 * rnd()); M4.makeScale(sz, sz * (1 + 2 * rnd()), sz); M4.setPosition(d * Math.cos(a) * Math.cos(e), d * Math.sin(e), d * Math.sin(a) * Math.cos(e)); bub.setMatrixAt(i, M4); }
  const shell = mesh(box(hs, rr, 0.12), glassMaterial({ tint: '#BFE2FF', body: 0.07, rim: 0.75, power: 1.5, spec: 2.6, rough: 0.12 }), g, { order: 2 });
  const fm = new THREE.MeshStandardMaterial({ map: rep(T.frost(), 2, 2), transparent: true, opacity: frost, roughness: 0.9, depthWrite: false, emissive: '#9fc8ff', emissiveIntensity: 0.2 });
  const fr = mesh(box(hs + 0.05, rr, 0.12), fm, g, { order: 3 });
  return handle(rig, g, o, { centre: V3(), top: V3(0, hs, 0), bottom: V3(0, -hs, 0) }, s => { if (s.frost != null) fm.opacity = clamp(s.frost); }, { shell, core, frost: fr });
}

// ───────────────────────────── burs and handpiece
// Bur. Tip at the origin, shank up. o: type ('round' | 'fissure' | 'diamond' | 'endoZ' | 'gates' | 'lnRound'), size (head diameter mm),
// len (19 friction grip; gates uses a 2.35 mm latch shank), band (colour ring on a diamond). update({ rot }). Anchors: tip, head, shank, top.
export function bur(rig, o = {}) {
  const { type = 'round', env = ENV0 } = o, g = new THREE.Group(), spin = new THREE.Group(); g.add(spin);
  const latch = type === 'gates', rs = latch ? 1.175 : 0.8, len = o.len || (latch ? 28 : type === 'endoZ' ? 21 : type === 'lnRound' ? 28 : 19);
  let head = [], headTop = 0, blades = 8, tw = 0.5, depth = 0.2, neckR = 0.36, neckEnd = 5.5, hm = mat.carbide(env);
  const arc = (cy, R, a0, a1, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return [R * Math.cos(a), cy + R * Math.sin(a)]; });
  if (type === 'round' || type === 'lnRound') { const R = (o.size || (type === 'lnRound' ? 1.0 : 1.4)) / 2; head = arc(R, R, -Math.PI / 2, 1.0, 18); headTop = R + R * Math.sin(1.0); neckR = type === 'lnRound' ? 0.22 : Math.min(0.36, R * 0.55); neckEnd = type === 'lnRound' ? 16 : 5.5; tw = 0.9 / R; depth = 0.2; }
  else if (type === 'fissure') { const R = (o.size || 1.0) / 2; head = [[0, 0], [R * 0.8, 0], [R * 0.8, 0], [R, 4.2], [R, 4.2]]; head.splice(2, 0, [R * 0.8, 0.01]); headTop = 4.2; blades = 6; tw = 0.35; depth = 0.24; }
  else if (type === 'endoZ') { const R = (o.size || 1.5) / 2; head = [[0, 0], [R * 0.28, 0.04], [R * 0.46, 0.22], [R * 0.5, 0.55], [R * 0.56, 0.9]]; for (let i = 1; i <= 10; i++) head.push([lerp(R * 0.56, R, i / 10), lerp(0.9, 9, i / 10)]); headTop = 9; blades = 6; tw = 0.22; depth = 0.26; neckEnd = 12; neckR = 0.6; }
  else if (type === 'gates') { const R = (o.size || 0.9) / 2; head = [[0, 0], [R * 0.3, 0.05], [R * 0.45, 0.25], ...Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI; void a; return [R * Math.sin(Math.PI * (0.14 + 0.78 * (i / 12))), 0.3 + 2.4 * (i / 12)]; })]; headTop = 2.7; blades = 6; tw = 1.1; depth = 0.22; neckR = Math.max(0.24, R * 0.55); neckEnd = 15; }
  else { const R = (o.size || 1.4) / 2; head = [...arc(R * 0.62, R * 0.62, -Math.PI / 2, 0, 10), ...Array.from({ length: 8 }, (_, i) => [lerp(R * 0.62, R, (i + 1) / 8), lerp(R * 0.62, 7.5, (i + 1) / 8)])]; headTop = 7.5; depth = 0; hm = mat.diamond(env); neckR = Math.min(0.62, R); neckEnd = 10; }
  const bl = (phi, y) => (depth ? 1 - depth * sm((y - (type === 'endoZ' ? 0.9 : type === 'gates' ? 0.3 : 0.02)) / 0.25) * sm((headTop - y) / 0.2 + 0.2) * Math.pow(0.5 + 0.5 * Math.cos(blades * (phi + tw * y)), 1.6) : 1);
  const hRtop = head[head.length - 1][0];
  mesh(revolve([...head, [Math.max(neckR, hRtop * 0.7), headTop + 0.25], [neckR, headTop + 0.7]], { seg: depth ? 96 : 40, mod: bl }), hm, spin);
  const sp = [[neckR, headTop + 0.7], [neckR, Math.max(headTop + 1, neckEnd - 3)], [rs, neckEnd], [rs, neckEnd]];
  if (latch) sp.push([rs, len - 2.7], [rs, len - 2.7], [0.78, len - 2.45], [0.78, len - 1.8], [rs, len - 1.55], [rs, len - 1.55]);
  sp.push([rs, len - 0.25], [rs - 0.2, len], [0, len]);
  mesh(revolve(sp, { seg: 32 }), mat.steel(env, 0.22), spin);
  if (o.band || type === 'diamond') mesh(revolve([[rs + 0.015, neckEnd + 1.2], [rs + 0.015, neckEnd + 2.4]], { seg: 32 }), mat.plastic(o.band || '#2E9E57', 0.4), spin);
  return handle(rig, g, o, { tip: V3(0, 0, 0), head: V3(0, headTop / 2, 0), neck: V3(0, (headTop + neckEnd) / 2, 0), shank: V3(0, (neckEnd + len) / 2, 0), top: V3(0, len, 0) }, s => { if (s.rot != null) spin.rotation.y = s.rot; }, { spin, len, headTop });
}
// High-speed handpiece head with a bur in the chuck. Bur tip at the origin, the neck leaves towards +x and up.
// o: bur (type, 'round'), burOptions, out (mm of bur outside the head, 9.5), neckLen (46). update({ rot }). Anchors: tip, head, button, neck, end.
export function handpiece(rig, o = {}) {
  const { out: hb = 9.5, neckLen = 46, env = ENV0 } = o, g = new THREE.Group(), body = mat.steel(env, 0.3, 0xc2c8d2), cap = mat.steel(env, 0.2, 0xd2d7de);
  const b = bur(null, { type: o.bur || 'round', env, ...(o.burOptions || {}), parent: g });
  mesh(revolve([[0.82, hb - 0.7], [1.5, hb - 0.7], [1.75, hb - 0.1], [1.75, hb - 0.1], [4.1, hb + 0.25], [4.85, hb + 1.1], [5.0, hb + 2.4], [5.0, hb + 9.3], [4.75, hb + 9.95], [4.75, hb + 9.95], [4.2, hb + 10.0]], { seg: 56 }), body, g);
  mesh(revolve([[4.2, hb + 10.0], [4.2, hb + 10.0], [4.2, hb + 11.5], [3.6, hb + 12.5], [2.2, hb + 13.05], [0, hb + 13.2]], { seg: 56 }), cap, g);
  mesh(revolve([[0.82, hb - 0.75], [0.84, hb + 2]], { seg: 24 }), mat.dark(), g);
  const k = neckLen / 46, pts = [[1.5, hb + 5.3], [7, hb + 5.4], [15 * k + 2, hb + 6.6 * k + 0.6], [27 * k, hb + 10.6 * k], [neckLen, hb + 17.5 * k]];
  const neck = mesh(sweep(pts, circ(32), u => [lerp(3.25, 5.4, sm(u * 1.1) * 0.9 + u * 0.1), lerp(3.4, 5.6, sm(u * 1.1) * 0.9 + u * 0.1)], { nS: 70, up: [0, 0, 1] }), body, g);
  for (const a of [0.5, 2.2, 4.0]) mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.1, 12), mat.dark(), g, { pos: [3.1 * Math.cos(a), hb + 0.16, 3.1 * Math.sin(a)] });
  mesh(revolve([[5.02, hb + 3.1], [5.02, hb + 3.35]], { seg: 56 }), mat.dark(), g); mesh(revolve([[5.02, hb + 8.3], [5.02, hb + 8.5]], { seg: 56 }), mat.dark(), g);
  return handle(rig, g, o, { tip: V3(0, 0, 0), head: V3(0, hb + 5.5, 0), button: V3(0, hb + 13.2, 0), neck: V3(18 * k, hb + 7.5 * k, 0), end: V3(neckLen, hb + 17.5 * k, 0) }, s => { if (s.rot != null) b.update({ rot: s.rot }); }, { bur: b, neck });
}

// ───────────────────────────── isolation
// Rubber dam clamp (winged molar clamp). Centre at the origin at the level of the jaws; tooth axis y; jaws on the facial (+z) and
// lingual (-z) sides; the bow arches to the distal (+x). o: width (facial-lingual gap between the jaws, 9.6), open (extra mm).
// update({ open }). Anchors: bow, facial, lingual, centre.
export function clamp3(rig, o = {}) {
  const { width = 9.6, env = ENV0 } = o, g = new THREE.Group(), steel = cached(`clamp|${env}`, () => new THREE.MeshStandardMaterial({ color: 0xdfe3ea, metalness: 0.72, roughness: 0.44, envMapIntensity: env * 1.2 }));
  const s = new THREE.Shape(); s.moveTo(-3.7, 0.0); s.quadraticCurveTo(-2.4, 1.5, 0, 1.7); s.quadraticCurveTo(2.4, 1.5, 3.7, 0.0); s.lineTo(4.5, 0.9); s.lineTo(4.5, 3.4);
  s.quadraticCurveTo(4.3, 4.9, 2.6, 4.9); s.quadraticCurveTo(0, 7.0, -2.6, 4.9); s.quadraticCurveTo(-4.4, 4.9, -4.5, 3.2); s.lineTo(-4.5, 0.9); s.closePath();
  const hole = new THREE.Path(); hole.absarc(0, 3.7, 0.95, 0, TAU, true); s.holes.push(hole);
  const jg = new THREE.ExtrudeGeometry(s, { depth: 0.55, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 3, curveSegments: 20 }); jg.rotateX(Math.PI / 2);
  const sides = [1, -1].map(sg => { const sd = new THREE.Group(); sd.scale.z = sg; g.add(sd); const j = mesh(jg, steel, sd); j.rotation.x = -0.24; return { sd, j }; });
  let bow = null;
  const S = { open: o.open || 0 };
  const upd = st => {
    Object.assign(S, st); const zj = width / 2 + S.open / 2;
    for (const { j } of sides) j.position.set(0, 0, zj);
    const zo = zj + 3.3, half = [[4.4, 0.55, zo - 0.4], [6.4, 0.9, zo], [8.6, 2.4, zo * 0.95], [10.3, 4.9, zo * 0.7], [11.2, 6.7, zo * 0.36]];
    const pts = [...half, [11.5, 7.3, 0], ...half.slice().reverse().map(p => [p[0], p[1], -p[2]])];
    const geo = sweep(pts, rrShape(0.6, 4), () => [0.36, 1.05], { nS: 64, up: [0, 1, 0] });
    if (bow) { bow.geometry.dispose(); bow.geometry = geo; } else bow = mesh(geo, steel, g);
  };
  upd({});
  return handle(rig, g, o, { centre: V3(), bow: V3(11.5, 7.3, 0), facial: () => V3(0, 0.3, width / 2 + S.open / 2 + 3.7), lingual: () => V3(0, 0.3, -(width / 2 + S.open / 2 + 3.7)) }, upd, { sides });
}
export { clamp3 as damClamp };
// Rubber dam sheet with one punched hole, stretched round a tooth neck. The hole is at the origin, the sheet lies in the xz plane.
// o: size (44 mm shown), hole (radius 3.4; or [rx, rz]), color ('#3F86D8' blue; '#3FAE8C' green), cuff (mm the edge of the hole
// turns down into the sulcus, 1.6), folds (0.5 mm tension folds), sag. Anchors: hole, edge.
export function damSheet(rig, o = {}) {
  const { size = 44, color = '#3F86D8', cuff = 1.6, folds = 0.5, sag = 1.2 } = o, g = new THREE.Group(), hr = Array.isArray(o.hole) ? o.hole : [o.hole || 3.4, o.hole || 3.4];
  const nR = 46, nA = 96, cols = nA + 1, pos = new Float32Array((nR + 1) * cols * 3), uv = new Float32Array((nR + 1) * cols * 2), idx = [], H = size / 2;
  for (let i = 0; i <= nR; i++) for (let k = 0; k < cols; k++) {
    const a = (k % nA) / nA * TAU, f = Math.pow(i / nR, 1.7), ca = Math.cos(a), sa = Math.sin(a), sq = H / Math.max(Math.abs(ca), Math.abs(sa)), rO = lerp(H * 1.06, sq, 0.82);
    const r0 = Math.hypot(hr[0] * ca, hr[1] * sa), r = lerp(r0, rO, f), d = r - r0, j = i * cols + k;
    const y = -cuff * Math.exp(-d / 0.9) + 0.9 * Math.exp(-d / 5) * (1 - Math.exp(-d / 0.9)) + folds * Math.sin(a * 7 + 0.6) * Math.exp(-d / 9) * (1 - Math.exp(-d / 2)) - sag * Math.pow(f, 2) * (0.6 + 0.4 * Math.cos(2 * a));
    pos[j * 3] = r * ca; pos[j * 3 + 1] = y; pos[j * 3 + 2] = r * sa; uv[j * 2] = 0.5 + (r * ca) / size; uv[j * 2 + 1] = 0.5 + (r * sa) / size;
  }
  for (let i = 0; i < nR; i++) for (let k = 0; k < nA; k++) { const a = i * cols + k, b = a + 1, c = a + cols, d = c + 1; idx.push(a, b, c, b, d, c); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx); geo.userData.grid = [nR + 1, cols]; renorm(geo);
  const m = mesh(geo, new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, metalness: 0, sheen: 0.8, sheenRoughness: 0.4, sheenColor: new THREE.Color('#cfe0ff'), clearcoat: 0.35, clearcoatRoughness: 0.35, side: THREE.DoubleSide }), g);
  return handle(rig, g, o, { hole: V3(), edge: V3(H, 0, 0) }, null, { sheet: m });
}

// ───────────────────────────── hand instruments
function instHandle(len, r, env, parent, o = {}) {                 // knurled steel handle from y = 0 up to len
  const p = [[0, 0], [r * 0.5, 0], [r * 0.62, 0.3], [r * 0.9, len * 0.1], [r, len * 0.14], [r, len * 0.14], [r, len * 0.2], [r * 0.9, len * 0.21], [r * 0.9, len * 0.225], [r, len * 0.235]];
  const g = new THREE.Group(); mesh(revolve([...p, [r, len * 0.25]], { seg: 32 }), mat.steel(env, 0.3), g);
  mesh(revolve([[r, len * 0.25], [r * 1.03, len * 0.26], [r * 1.03, len * 0.74], [r, len * 0.75]], { seg: 32 }), mat.knurled(env, 20, Math.max(4, Math.round(len * 0.5 / (r * 0.9)))), g);
  mesh(revolve([[r, len * 0.75], [r, len * 0.765], [r * 0.9, len * 0.775], [r * 0.9, len * 0.79], [r, len * 0.8], [r, len - r * 0.5], [r * 0.8, len - r * 0.12], [0, len]], { seg: 32 }), mat.steel(env, 0.3), g);
  if (o.pos) g.position.set(...o.pos); if (o.rz != null) g.rotation.z = o.rz; parent.add(g); return g;
}
// Locking (college) tweezers. Tips at the origin, body up +y with the tips angled. o: len (60, real ones are 150), open (0..1), lock (true).
// update({ open }). Anchors: tips, grip, back.
export function tweezers(rig, o = {}) {
  const { len = 60, lock = true, env = ENV0 } = o, g = new THREE.Group(), steel = mat.steel(env, 0.3), bx = 7.2, by = 11.5;
  const arms = [1, -1].map(sg => {
    const pv = new THREE.Group(); pv.position.set(bx, len, 0); g.add(pv);
    const pts = [[-bx, -len, sg * 0.2], [-bx * 0.5, -len + by * 0.5, sg * 0.3], [-0.6, -len + by * 0.95, sg * 0.42], [0, -len + by + 2.5, sg * 0.6], [0, -len * 0.55, sg * 1.5], [0, -len * 0.3, sg * 1.75], [0, -len * 0.12, sg * 1.0], [0, -1.5, sg * 0.42], [0, 0, sg * 0.42]];
    const geo = sweep(pts, rrShape(0.5, 3), (u, s) => [lerp(0.32, 0.46, sm(u * 3)), lerp(0.55, 3.0, sm((s - 3) / 14)) * lerp(1, 0.8, sm((u - 0.8) / 0.2))], { nS: 90, up: [0, 0, 1] });
    mesh(geo, steel, pv);
    const grip = mesh(new THREE.BoxGeometry(5.4, len * 0.2, 0.12), cached(`ridge|${env}`, () => new THREE.MeshStandardMaterial({ color: 0xb4bbc6, metalness: 1, roughness: 0.4, bumpMap: rep(T.ridges(), 1, 3), bumpScale: 3, envMapIntensity: env })), pv, { pos: [0, -len * 0.5, sg * 2.04] }); grip.rotation.x = sg * -0.02;
    return pv;
  });
  let pin = null, knob = null;
  if (lock) { pin = mesh(new THREE.CylinderGeometry(0.5, 0.5, 1, 16), mat.steel(env, 0.25), g, { pos: [bx, len * 0.66, 0], rot: [Math.PI / 2, 0, 0] }); knob = mesh(revolve([[0, 0], [1.5, 0], [1.7, 0.25], [1.7, 0.7], [1.3, 1.0], [0, 1.0]], { seg: 24 }), mat.steel(env, 0.3), g, { rot: [Math.PI / 2, 0, 0] }); }
  const S = { open: o.open ?? 0.15 };
  const upd = s => { Object.assign(S, s); const a = clamp(S.open) * 0.075; arms[0].rotation.x = -a; arms[1].rotation.x = a; if (pin) { const gap = 1.9 + Math.sin(a) * len * 0.36; pin.scale.y = gap * 2; knob.position.set(bx, len * 0.66, gap + 0.2); } };
  upd({});
  return handle(rig, g, o, { tips: V3(0, 0, 0), grip: V3(bx, len * 0.5, 0), back: V3(bx, len, 0) }, upd, { arms });
}
// Periodontal probe. Tip at the origin, working end up +y, contra-angled shank, handle rising to +x.
// o: type ('unc15' | 'williams' | 'who'), handleLen (34). Anchors: tip, mark(mm) via h.depth(mm), shank, handle, end.
export function probe(rig, o = {}) {
  const { type = 'unc15', handleLen = 34, env = ENV0 } = o, g = new THREE.Group();
  const pts = [[0, 0], [0, 6], [0, 12], [0, 16], [0.25, 18.4], [1.5, 20.6], [4.6, 22.8], [8.2, 25.2], [10.4, 28.2], [11.9, 32], [13.2, 35.6]];
  const bands = type === 'unc15' ? [[4, 5], [9, 10], [14, 15]] : type === 'who' ? [[3.5, 5.5], [8.5, 11.5]] : [], ticks = type === 'unc15' ? [1, 2, 3, 6, 7, 8, 11, 12, 13] : type === 'williams' ? [1, 2, 3, 5, 7, 8, 9, 10] : [];
  const curve = new THREE.CatmullRomCurve3(pts.map(p => V3(p[0], p[1], 0)), false, 'centripetal'), Lc = curve.getLength();
  const mk = new THREE.CanvasTexture((() => { const cv = document.createElement('canvas'); cv.width = 4; cv.height = 2048; const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, 4, 2048); c.fillStyle = '#050608'; const Y = mm => 2048 * (1 - mm / Lc); for (const [a, b] of bands) c.fillRect(0, Y(b), 4, Y(a) - Y(b)); for (const tk of ticks) c.fillRect(0, Y(tk) - 2.5, 4, 5); return cv; })());
  mk.colorSpace = THREE.SRGBColorSpace; mk.anisotropy = 8;
  const ball = type === 'who' ? 0.25 : 0;
  const rad = (u, s) => (ball && s < 0.6 ? Math.max(0.05, Math.sqrt(Math.max(0, 0.0625 - (s - 0.25) ** 2))) : lerp(lerp(0.2, 0.33, clamp(s / 16)), 1.25, sm((s - 17) / (Lc - 19))) * (0.3 + 0.7 * Math.sqrt(clamp(s / 0.25))));
  const pm = new THREE.MeshStandardMaterial({ color: 0xd0d5dd, metalness: 1, roughness: 0.22, envMapIntensity: env, map: mk });
  const m = mesh(sweep(curve, circ(20), rad, { nS: 260, up: [0, 0, 1] }), pm, g);
  const e = pts[pts.length - 1], rz = -Math.atan2(e[0] - pts[pts.length - 2][0], e[1] - pts[pts.length - 2][1]);
  instHandle(handleLen, 1.7, env, g, { pos: [e[0] - 0.3 * Math.sin(-rz), e[1] - 0.3 * Math.cos(rz), 0], rz });
  const h = handle(rig, g, o, { tip: V3(0, 0, 0), shank: V3(4.6, 22.8, 0), handle: V3(e[0] + Math.sin(-rz) * handleLen * 0.5, e[1] + Math.cos(rz) * handleLen * 0.5, 0), end: V3(e[0] + Math.sin(-rz) * handleLen, e[1] + Math.cos(rz) * handleLen, 0) }, null, { tip: m });
  h.depth = mm => { g.updateWorldMatrix(true, false); return V3(0, mm, 0).applyMatrix4(g.matrixWorld); }; return h;
}
// Scalpel. Blade tip at the origin, blade in the xy plane (flat side to the camera), round handle up +y.
// o: blade ('15c' | '15' | 'micro'), handleLen (40). Anchors: tip, edge (belly of the cutting edge), handle, end.
export function scalpel(rig, o = {}) {
  const { blade = '15c', handleLen = 40, env = ENV0 } = o, g = new THREE.Group(), s = new THREE.Shape(), micro = blade === 'micro', k = blade === '15' ? 1.18 : 1;
  let top = 31, edge = [[0.4, 0], [3.2 * k, 2.6], [3.3 * k, 8.2]];
  if (micro) { s.moveTo(0, 0); s.quadraticCurveTo(1.15, 1.6, 0.95, 5.2); s.lineTo(0.5, 7.2); s.lineTo(-0.5, 7.2); s.lineTo(-0.95, 5.2); s.quadraticCurveTo(-1.15, 1.6, 0, 0); top = 7.2; edge = [[0, 0], [1.15, 1.6], [0.95, 5.2]]; }
  else {
    s.moveTo(0.4, 0); s.quadraticCurveTo(3.2 * k, 2.6, 3.3 * k, 8.2); s.lineTo(2.9 * k, 10.6); s.lineTo(1.35, 13.0); s.lineTo(1.7, 29.6); s.lineTo(-2.3, 31.4); s.lineTo(-2.55, 8.6); s.quadraticCurveTo(-2.4, 2.6, 0.4, 0);
    const hole = new THREE.Path(); hole.moveTo(-1.0, 15.2); hole.lineTo(-1.0, 25.4); hole.absarc(-0.45, 25.4, 0.55, Math.PI, 0, true); hole.lineTo(0.1, 17.6); hole.lineTo(0.5, 17.2); hole.lineTo(0.5, 15.2); hole.absarc(-0.25, 15.2, 0.75, 0, Math.PI, true); s.holes.push(hole);
  }
  const bt = tex('blade-' + blade, 256, 1024, (c, w, h, r) => {
    const X = x => ((x + 4.5) / 9) * w, Y = y => h - (y / 34) * h; c.fillStyle = 'rgb(150,150,150)'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 700; i++) { const v = 150 + (r() - 0.5) * 50; c.globalAlpha = 0.5; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(0, r() * h, w, 1); }
    c.globalAlpha = 1; c.strokeStyle = 'rgb(255,255,255)'; c.lineWidth = micro ? 9 : 26; c.lineCap = 'round'; c.beginPath(); c.moveTo(X(edge[0][0]), Y(edge[0][1])); c.quadraticCurveTo(X(edge[1][0]), Y(edge[1][1]), X(edge[2][0]), Y(edge[2][1])); if (!micro) c.lineTo(X(2.9 * k), Y(10.6)); c.stroke();
    if (micro) { c.beginPath(); c.moveTo(X(0), Y(0)); c.quadraticCurveTo(X(-1.15), Y(1.6), X(-0.95), Y(5.2)); c.stroke(); }
  }, true);
  const bm = rep(bt, 1 / 9, 1 / 34); bm.offset.set(0.5, 0); bm.wrapS = bm.wrapT = THREE.ClampToEdgeWrapping;
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.1, bevelSize: micro ? 0.1 : 0.16, bevelSegments: 2, curveSegments: 24 }); geo.translate(0, 0, -0.1);
  const bl = mesh(geo, new THREE.MeshStandardMaterial({ color: 0xffffff, map: bm, metalness: 0.8, roughness: 0.34, bumpMap: rep(T.brushed(), 0.2, 0.05), bumpScale: 0.25, envMapIntensity: env * 1.3 }), g);
  const steel = mat.steel(env, 0.3);
  if (micro) mesh(sweep([[0, 6.4, 0], [0, 12, 0], [0, 20, 0], [0, 26, 0]], circ(16), u => lerp(0.55, 1.5, sm(u * 1.2)), { nS: 30 }), steel, g);
  else { const seat = new THREE.Shape(); seat.moveTo(-1.9, 13.6); seat.lineTo(1.2, 13.6); seat.lineTo(1.4, 31.5); seat.lineTo(2.6, 33.5); seat.lineTo(2.6, 37); seat.lineTo(-2.6, 37); seat.lineTo(-2.6, 33); seat.lineTo(-2.1, 31.5); seat.closePath();
    const sg = new THREE.ExtrudeGeometry(seat, { depth: 1.0, bevelEnabled: true, bevelThickness: 0.15, bevelSize: 0.15, bevelSegments: 2 }); sg.translate(0, 0, -1.25); mesh(sg, steel, g);
    const rb = new THREE.ExtrudeGeometry((() => { const q = new THREE.Shape(); q.moveTo(-0.75, 16); q.lineTo(-0.2, 16); q.lineTo(-0.2, 25); q.absarc(-0.47, 25, 0.27, 0, Math.PI, false); q.closePath(); return q; })(), { depth: 0.5, bevelEnabled: false }); rb.translate(0, 0, -0.2); mesh(rb, steel, g); }
  const y0 = micro ? 25.5 : 36.2; instHandle(handleLen, micro ? 2.2 : 3.0, env, g, { pos: [0, y0, micro ? 0 : -0.6] });
  return handle(rig, g, o, { tip: V3(micro ? 0 : 0.4, 0, 0), edge: V3(edge[1][0] * 0.8, edge[1][1] + 1.5, 0), handle: V3(0, y0 + handleLen / 2, 0), end: V3(0, y0 + handleLen, 0) }, null, { blade: bl });
}
// Ultrasonic tip on its threaded base. Working end at the origin pointing down, the base (handpiece side) leaves to +x.
// o: type ('endo' straight troughing tip | 'retro' 3 mm back-angled surgical tip), diamond (coated working end, true), handpiece (true: stub of the handpiece).
// update({ t, vib }) shivers the tip (vib 0..1) as a function of t. Anchors: tip, bend, base.
export function ultrasonicTip(rig, o = {}) {
  const { type = 'endo', diamond = true, env = ENV0 } = o, g = new THREE.Group(), v = new THREE.Group(); g.add(v);
  const pts = type === 'retro' ? [[-3, 0], [-1.6, 0], [-0.5, 0.25], [0, 1.2], [0, 5], [0, 10], [0.3, 13.6], [1.8, 16.6], [5, 18.3], [9, 18.7], [12, 18.7]] : [[0, 0], [0, 5], [0, 10], [0.25, 14], [1.7, 17.2], [5, 19.2], [9, 19.7], [12, 19.7]];
  const curve = new THREE.CatmullRomCurve3(pts.map(p => V3(p[0], p[1], 0)), false, 'centripetal'), Lc = curve.getLength(), coat = type === 'retro' ? 3.6 : 6;
  const rad = (u, s) => lerp(0.17, 1.15, Math.pow(clamp(s / Lc), 0.8)) * (0.35 + 0.65 * Math.sqrt(clamp(s / 0.3)));
  const geoA = sweep(curve, circ(18), rad, { nS: 200 });
  mesh(geoA, mat.steel(env, 0.22), v);
  if (diamond) { const sub = pts.map(p => V3(p[0], p[1], 0)); const c2 = { isCurve: true, getLength: () => coat, getPointAt: (u, t) => curve.getPointAt((u * coat) / Lc, t), getTangentAt: (u, t) => curve.getTangentAt((u * coat) / Lc, t) }; void sub;
    mesh(sweep(c2, circ(18), (u, s) => rad(0, s) + 0.035 * sm(s / 0.3) * sm((coat - s) / 0.4), { nS: 60, capB: false }), cached(`usgrit|${env}`, () => new THREE.MeshStandardMaterial({ color: 0xc9b683, metalness: 0.8, roughness: 0.6, bumpMap: rep(T.grit(), 2, 3), bumpScale: 3, envMapIntensity: env * 0.9 })), v); }
  const e = pts[pts.length - 1], base = new THREE.Group(); base.position.set(e[0] - 0.4, e[1], 0); base.rotation.z = -Math.PI / 2; v.add(base);
  mesh(revolve([[0, 0], [1.15, 0], [1.7, 0.9], [1.7, 0.9], [2.3, 1.0]], { seg: 32 }), mat.steel(env, 0.26), base);
  mesh(revolve([[2.3, 1.0], [2.3, 1.0], [2.3, 4.2], [2.3, 4.2], [1.6, 4.3]], { seg: 6 }).toNonIndexed(), (() => { const m = mat.steel(env, 0.3).clone(); m.flatShading = true; return m; })(), base).geometry.computeVertexNormals();
  const th = [[1.6, 4.3]]; for (let y = 4.3; y < 7.6; y += 0.11) th.push([1.6 - 0.13 * (0.5 - 0.5 * Math.cos(((y - 4.3) / 0.44) * TAU)), y]); th.push([1.45, 7.6], [0, 7.6]);
  mesh(revolve(th, { seg: 32 }), mat.steel(env, 0.3), base);
  if (o.handpiece !== false) mesh(revolve([[1.7, 5.4], [3.6, 5.5], [4.4, 7.5], [5.2, 15], [5.6, 24], [5.6, 24]], { seg: 40 }), mat.plastic('#2A2F3A', 0.4), base);
  const S = { t: 0, vib: 0 };
  const upd = s => { Object.assign(S, s); const k = clamp(S.vib) * 0.07; v.position.set(k * Math.sin(S.t * 173.0), k * 0.6 * Math.sin(S.t * 211.0 + 1.0), 0); };
  return handle(rig, g, o, { tip: V3(pts[0][0], pts[0][1], 0), bend: V3(1.7, 17, 0), base: V3(e[0] + 3, e[1], 0), working: V3(type === 'retro' ? -1.5 : 0, type === 'retro' ? 0 : 2.5, 0) }, upd, { vib: v });
}
// Mouth mirror (or a micro-mirror for apical surgery). Centre of the mirror face at the origin, face towards the camera (+z) and
// up to the handle; handle up +y. o: d (22 = size 5; micro: 3), tilt (rad between face and handle, 0.9), handleLen (34), micro.
// Anchors: face, rim, handle, end. The face reflects the studio, not the scene (no ray tracing).
export function mirror(rig, o = {}) {
  const micro = !!o.micro, { d = micro ? 3 : 22, tilt = 0.9, handleLen = 34, env = ENV0 } = o, g = new THREE.Group(), R = d / 2, th = micro ? 0.5 : 2.0, lip = micro ? 0.12 : 0.55;
  const head = new THREE.Group(); head.rotation.x = tilt; g.add(head);
  mesh(revolve([[0, -th], [R - th * 0.3, -th], [R, -th * 0.65], [R, 0.12], [R - lip * 0.25, 0.22], [R - lip, 0.22], [R - lip, 0.22], [R - lip, 0.0]], { seg: 64 }), mat.steel(env, 0.26), head);
  const face = mesh(new THREE.CircleGeometry(R - lip, 64), mat.mirror(env), head, { pos: [0, 0.02, 0], rot: [-Math.PI / 2, 0, 0] });
  const a = V3(0, -th * 0.5, -R * 0.96).applyEuler(head.rotation), stemLen = micro ? 22 : 13, y1 = a.y + stemLen;
  mesh(sweep([[a.x, a.y, a.z], [0, a.y + stemLen * 0.35, a.z - 0.5], [0, a.y + stemLen * 0.7, a.z - 0.6], [0, y1 + 0.5, a.z - 0.6]], circ(16), u => (micro ? lerp(0.35, 0.8, u) : lerp(0.85, 1.25, sm(u))), { nS: 40 }), mat.steel(env, 0.25), g);
  instHandle(handleLen, micro ? 1.6 : 2.2, env, g, { pos: [0, y1, a.z - 0.6] });
  return handle(rig, g, o, { face: V3(0, 0, 0), rim: a.clone(), handle: V3(0, y1 + handleLen / 2, a.z - 0.6), end: V3(0, y1 + handleLen, a.z - 0.6) }, null, { head, face });
}

// ───────────────────────────── repair materials, pastes
// A lump of material: MTA / bioceramic putty ball, calcium hydroxide paste dollop, blood clot ... Centre at the origin.
// o: material (name, see mat; 'putty'), r (1.6), squash (0.85 height factor), lumps (0.12), sit (true: flat underside), seed.
export function blob(rig, o = {}) {
  const { r = 1.6, squash = 0.85, lumps = 0.12, sit = false, seed = 9 } = o, g = new THREE.Group(), rnd = mulberry32(seed);
  const material = typeof o.material === 'object' ? o.material : (mat[o.material || 'putty'] || mat.putty)();
  const w = Array.from({ length: 6 }, () => [rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1, rnd() * TAU, 1.2 + rnd() * 2.2]);
  const geo = revolve(Array.from({ length: 33 }, (_, i) => { const a = -Math.PI / 2 + (i / 32) * Math.PI; return [Math.max(0, Math.cos(a)), Math.sin(a)]; }), { seg: 48 }), P = geo.attributes.position, v = V3();
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i); let d = 0; for (const a of w) d += Math.sin((a[0] * v.x + a[1] * v.y + a[2] * v.z) * a[4] + a[3]);
    v.multiplyScalar(r * (1 + (lumps * d) / 2.4)); v.y *= squash; if (sit && v.y < -r * squash * 0.55) v.y = -r * squash * 0.55 - (v.y + r * squash * 0.55) * -0.08; P.setXYZ(i, v.x, v.y, v.z);
  }
  renorm(geo); const m = mesh(geo, material, g);
  return handle(rig, g, o, { centre: V3(), top: V3(0, r * squash, 0), bottom: V3(0, -r * squash * (sit ? 0.55 : 1), 0) }, null, { body: m });
}
// MTA / bioceramic plug in a canal = fill() with the right material and rough ends. o as fill(); material 'mta' (grey-white, grainy) or 'putty'.
export function plug(rig, o = {}) { return fill(rig, { material: 'mta', endA: 'rough', endB: 'rough', ...o }); }

// ───────────────────────────── medicines
// Capsule, centre at the origin, long axis y. o: len (19), d (6.6), colorA (cap, top), colorB (body).
export function capsule(rig, o = {}) {
  const { len = 19, d = 6.6, colorA = '#C9473F', colorB = '#F2E4B4' } = o, g = new THREE.Group(), R = d / 2, r2 = R - 0.16, H = len / 2;
  const arc = (cy, rr, a0, a1, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return [Math.max(0, rr * Math.cos(a)), cy + rr * Math.sin(a)]; });
  mesh(revolve([...arc(-H + r2, r2, -Math.PI / 2, 0), [r2, 1.2]], { seg: 40 }), mat.gloss(colorB), g);
  mesh(revolve([[r2, -1.6], [R, -1.5], ...arc(H - R, R, 0, Math.PI / 2)], { seg: 40 }), mat.gloss(colorA), g);
  return handle(rig, g, o, { centre: V3(), top: V3(0, H, 0), bottom: V3(0, -H, 0) }, null, {});
}
// Tablet, centre at the origin, faces along y (lay it flat or stand it on edge with rot). o: d (9), h (3.6), color, score (true), coated.
export function tablet(rig, o = {}) {
  const { d = 9, h = 3.6, color = '#F4F1E8', score = true, coated = false } = o, g = new THREE.Group(), R = d / 2, e = h * 0.22, dome = h / 2 - e, prof = [];
  for (let i = 0; i <= 14; i++) { const f = i / 14; prof.push([R * 0.94 * f, -e - dome * (1 - f * f)]); }
  prof.push([R, -e + 0.12], [R, e - 0.12]);
  for (let i = 14; i >= 0; i--) { const f = i / 14; prof.push([R * 0.94 * f, e + dome * (1 - f * f)]); }
  const geo = revolve(prof, { seg: 56 }), P = geo.attributes.position;
  if (score) { for (let i = 0; i < P.count; i++) { const y = P.getY(i), z = P.getZ(i); if (y > e) P.setY(i, y - Math.min(y - e, dome * 0.55) * Math.exp(-((z / 0.42) ** 2))); } renorm(geo); }
  const m = mesh(geo, coated ? mat.gloss(color) : mat.chalk(color), g);
  return handle(rig, g, o, { centre: V3(), top: V3(0, h / 2, 0) }, null, { body: m });
}
// Pill bottle: amber vial, white ribbed cap, label. Base centre at the origin. o: r (13), h (44), label (lines of text), accent (label stripe),
// pills (tablets seen through the amber, 7), cap (colour). Anchors: label, cap, base, centre.
export function pillBottle(rig, o = {}) {
  const { r = 13, h = 44, label = ['IBUPROFEN', '600 mg'], accent = C.orange, pills = 7, cap = '#EEF0F2', seed = 4 } = o, g = new THREE.Group(), rnd = mulberry32(seed);
  for (let i = 0; i < pills; i++) { const a = rnd() * TAU, rr = rnd() * (r - 6.5); tablet(null, { parent: g, d: 8, h: 3.2, score: false, color: '#EFE9DA', pos: [rr * Math.cos(a), 2.2 + i * 1.5 + rnd(), rr * Math.sin(a)], rot: [(rnd() - 0.5) * 1.2, rnd() * 3, (rnd() - 0.5) * 1.2] }); }
  mesh(revolve([[0, 0], [r - 1.2, 0], [r, 1.2], [r, h - 4], [r - 0.6, h - 2.6], [r - 0.9, h - 2.2], [r - 0.9, h]], { seg: 56 }), glassMaterial({ tint: '#D9781F', body: 0.5, rim: 0.4, power: 2.0, spec: 1.6, shade: 0.5 }), g, { order: 2 });
  const lt = tex('label|' + label.join('|') + accent, 1024, 512, (c, w, hh) => {
    c.fillStyle = '#F6F4EE'; c.fillRect(0, 0, w, hh); c.fillStyle = accent; c.fillRect(0, 0, w, 86); c.fillStyle = '#14171d'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = "800 112px 'Inter Display', 'Inter', sans-serif"; c.fillText(label[0] || '', w / 2, 210, w - 80); c.font = "700 84px 'JetBrains Mono', monospace"; if (label[1]) c.fillText(label[1], w / 2, 340, w - 80);
    c.fillStyle = '#9aa1ad'; for (let i = 0; i < 3; i++) c.fillRect(150 + i * 20, 430 + i * 22, w - 300 - i * 40, 8);
  }, true);
  mesh(new THREE.CylinderGeometry(r + 0.06, r + 0.06, h * 0.52, 56, 1, true, -1.25, 2.5), new THREE.MeshStandardMaterial({ map: lt, roughness: 0.75, metalness: 0 }), g, { order: 3, pos: [0, h * 0.44, 0] });
  const rib = (phi, y) => (y > h + 0.5 && y < h + 9.8 ? 1 + 0.022 * Math.pow(0.5 + 0.5 * Math.cos(phi * 44), 2) : 1);
  mesh(revolve([[r - 1.2, h - 1.6], [r + 1.3, h - 1.6], [r + 1.5, h - 1.0], [r + 1.5, h + 10], [r + 0.9, h + 10.9], [0, h + 11]], { seg: 176, mod: rib }), mat.plastic(cap, 0.5), g);
  return handle(rig, g, o, { base: V3(), centre: V3(0, h / 2, 0), label: V3(0, h * 0.44, r), cap: V3(0, h + 11, 0) }, null, {});
}
