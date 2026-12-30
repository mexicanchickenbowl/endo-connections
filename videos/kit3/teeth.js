// kit3/teeth.js: parametric 3D teeth for the dark "why the file broke" look.
// Every tooth is built once from implicit solids (crown, roots, pulp space) meshed with surface nets, plus exact ring
// meshes for the thin things (canals, gutta-percha, posts). A cutaway is the same closed solids clipped by a plane and
// capped with a section texture computed from the same implicit solids, so the cut face is true inner geometry.
// Units: millimetres. Tooth space: y up (crown up, CEJ at y = 0), x mesial (-) to distal (+), z facial (+) to lingual (-).
// See PARTS.md "## teeth.js" for the options.
import { THREE, fresnelMaterial, stage3d } from './engine/file3d.js';
import { C, clamp, lerp, mulberry32 } from './engine/core.js';

// ---------------------------------------------------------------- small maths
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const smax = (a, b, k) => -smin(-a, -b, k);
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hex = h => new THREE.Color(h);
const rgb = h => { const c = new THREE.Color(h).convertLinearToSRGB(); return [c.r * 255, c.g * 255, c.b * 255]; };   // sRGB bytes of a hex

// Smooth profile through [y, value] points (Catmull-Rom, sampled into a table). A number gives a constant.
function prof(pts) {
  if (typeof pts === 'function') return pts;
  if (typeof pts === 'number') return () => pts;
  const n = pts.length, Y = pts.map(p => p[0]), V = pts.map(p => p[1]);
  const sl = i => (V[i + 1] - V[i]) / (Y[i + 1] - Y[i]);
  const M = V.map((v, i) => (i === 0 ? sl(0) : i === n - 1 ? sl(n - 2) : (sl(i) + sl(i - 1)) / 2));
  const y0 = Y[0], y1 = Y[n - 1], st = 0.02, N = Math.ceil((y1 - y0) / st) + 1, lut = new Float32Array(N + 1);
  for (let i = 0, s = 0; i <= N; i++) {
    const y = Math.min(y1, y0 + i * st); while (s < n - 2 && y > Y[s + 1]) s++;
    const h = Y[s + 1] - Y[s], t = (y - Y[s]) / h, t2 = t * t, t3 = t2 * t;
    lut[i] = (2 * t3 - 3 * t2 + 1) * V[s] + (t3 - 2 * t2 + t) * h * M[s] + (-2 * t3 + 3 * t2) * V[s + 1] + (t3 - t2) * h * M[s + 1];
  }
  const f = y => { const q = (y <= y0 ? 0 : y >= y1 ? y1 - y0 : y - y0) / st, i = q | 0, t = q - i; return lut[i] + (lut[i + 1] - lut[i]) * t; };
  f.y0 = y0; f.y1 = y1; return f;
}
// Sum of Gaussian bumps over a base height: occlusal tables, dentin horns, pulp horns. b = [x, z, height, sigma]
const bumps = (base, list, extra) => (x, z) => {
  let h = base; for (const b of list) { const dx = x - b[0], dz = z - b[1]; h += b[2] * Math.exp(-(dx * dx + dz * dz) / (b[3] * b[3])); }
  return extra ? h + extra(x, z) : h;
};

// Generalised cylinder along y: at every height a super-ellipse with its own centre and four half-widths
// (aM mesial, aD distal, bF facial, bL lingual). Optional top surface y = top(x, z), rounded ends (domeB/domeT),
// inset(y, dx, dz) shrinks the outline (enamel thickness). Returns an approximate signed distance (negative inside).
function gencyl(d) {
  const cx = prof(d.cx ?? 0), cz = prof(d.cz ?? 0), aM = prof(d.aM ?? d.a), aD = prof(d.aD ?? d.a), bF = prof(d.bF ?? d.b), bL = prof(d.bL ?? d.b);
  const n = d.n ?? 2, y0 = d.y0, y1 = d.y1, dB = d.domeB ?? 0, dT = d.domeT ?? 0, top = d.top, kTop = d.kTop ?? 0.8, inset = d.inset, sc = d.scale ?? 1, scB = d.scaleB ?? sc;
  const half = (yc, dx, dz) => {
    let a = (dx < 0 ? aM(yc) : aD(yc)) * sc, b = (dz > 0 ? bF(yc) : bL(yc)) * scB;
    if (inset) { const e = inset(yc, dx, dz); a -= e; b -= e; }
    let cl = 1; if (dB > 0) cl *= Math.sqrt(clamp((yc - y0) / dB)); if (dT > 0) cl *= Math.sqrt(clamp((y1 - yc) / dT));
    return [a * cl, b * cl];
  };
  const f = (x, y, z) => {
    const yc = y < y0 ? y0 : y > y1 ? y1 : y, dx = x - cx(yc), dz = z - cz(yc), rad = Math.hypot(dx, dz), [a, b] = half(yc, dx, dz);
    let dd;
    if (a < 1e-4 || b < 1e-4) dd = rad;
    else if (rad < 1e-6) dd = -Math.min(a, b);
    else { const ux = Math.abs(dx) / a, uz = Math.abs(dz) / b, rho = n === 2 ? Math.hypot(ux, uz) : Math.pow(Math.pow(ux, n) + Math.pow(uz, n), 1 / n); dd = rad - rad / rho; }
    const dy = top ? y0 - y : Math.max(y0 - y, y - y1);
    dd = dy > 0 ? (dd > 0 ? Math.hypot(dd, dy) : dy) : Math.max(dd, dy);
    if (top) dd = smax(dd, y - top(x, z), kTop);
    return dd;
  };
  f.cx = cx; f.cz = cz; f.y0 = y0; f.y1 = y1; f.def = d;
  f.radius = (y, ang) => { const dx = Math.cos(ang), dz = Math.sin(ang), [a, b] = half(clamp(y, y0, y1), dx, dz); return 1 / Math.pow(Math.pow(Math.abs(dx) / a, n) + Math.pow(Math.abs(dz) / b, n), 1 / n); };
  return f;
}
const capsule = (ax, ay, az, bx, by, bz, r) => { const ex = bx - ax, ey = by - ay, ez = bz - az, L2 = ex * ex + ey * ey + ez * ez; return (x, y, z) => { const t = clamp(((x - ax) * ex + (y - ay) * ey + (z - az) * ez) / L2); return Math.hypot(x - ax - ex * t, y - ay - ey * t, z - az - ez * t) - r; }; };

// ---------------------------------------------------------------- surface nets: implicit solid -> smooth closed mesh
function nets(f, box, h) {
  const [x0, y0, z0, x1, y1, z1] = box, nx = Math.ceil((x1 - x0) / h) + 2, ny = Math.ceil((y1 - y0) / h) + 2, nz = Math.ceil((z1 - z0) / h) + 2;
  const V = new Float32Array(nx * ny * nz); let q = 0;
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) V[q++] = f(x0 + i * h, y0 + j * h, z0 + k * h);
  const cx = nx - 1, cy = ny - 1, cz = nz - 1, id = new Int32Array(cx * cy * cz).fill(-1), pos = [], sx = 1, sy = nx, sz = nx * ny;
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], v = new Float32Array(8);
  for (let k = 0; k < cz; k++) for (let j = 0; j < cy; j++) for (let i = 0; i < cx; i++) {
    const b = i + nx * (j + ny * k); let m = 0;
    for (let c = 0; c < 8; c++) { v[c] = V[b + (c & 1) * sx + ((c >> 1) & 1) * sy + ((c >> 2) & 1) * sz]; if (v[c] < 0) m |= 1 << c; }
    if (m === 0 || m === 255) continue;
    let px = 0, py = 0, pz = 0, cnt = 0;
    for (const [a, c] of E) {
      if ((v[a] < 0) === (v[c] < 0)) continue;
      const t = v[a] / (v[a] - v[c]);
      px += lerp(a & 1, c & 1, t); py += lerp((a >> 1) & 1, (c >> 1) & 1, t); pz += lerp((a >> 2) & 1, (c >> 2) & 1, t); cnt++;
    }
    id[i + cx * (j + cy * k)] = pos.length / 3; pos.push(x0 + (i + px / cnt) * h, y0 + (j + py / cnt) * h, z0 + (k + pz / cnt) * h);
  }
  const idx = [], cell = (i, j, k) => id[i + cx * (j + cy * k)];
  const quad = (a, b, c, d, flip) => { if (flip) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d); };
  for (let k = 1; k < cz; k++) for (let j = 1; j < cy; j++) for (let i = 1; i < cx; i++) {
    const b = i + nx * (j + ny * k), s = V[b] < 0;
    if (s !== V[b + sx] < 0) quad(cell(i, j - 1, k - 1), cell(i, j, k - 1), cell(i, j, k), cell(i, j - 1, k), !s);
    if (s !== V[b + sy] < 0) quad(cell(i - 1, j, k - 1), cell(i - 1, j, k), cell(i, j, k), cell(i, j, k - 1), !s);
    if (s !== V[b + sz] < 0) quad(cell(i - 1, j - 1, k), cell(i, j - 1, k), cell(i, j, k), cell(i - 1, j, k), !s);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

// ---------------------------------------------------------------- materials
const COL = {
  enamel: '#E3DCCB', enamelCerv: '#DCCBA6', enamelCut: '#F3EAD3', dentin: '#E2C690', dentinDeep: '#D2A96C', cementum: '#D8BD8E', pulp: '#D9586A', pulpDeep: '#B63A50',
  necrotic: '#5B4A44', gp: '#EE8254', sealer: '#F1ECDD', composite: '#C8D2D8', amalgam: '#8C939C', temp: '#F3F1EC', mta: '#C9C8C0',
  gold: '#E2B552', ceramic: '#F1EFEA', zirconia: '#EDEBE6', metal: '#B9C1CC', fiber: '#E8E4D2', lesion: '#4A2A22', lesionSoft: '#9C6A3A', crack: '#3A2418', craze: '#B9B3A2',
};
const NOISE = 'float tHash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }\n' +
  'float tNoise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(tHash(i), tHash(i + vec3(1,0,0)), f.x), mix(tHash(i + vec3(0,1,0)), tHash(i + vec3(1,1,0)), f.x), f.y), mix(mix(tHash(i + vec3(0,0,1)), tHash(i + vec3(1,0,1)), f.x), mix(tHash(i + vec3(0,1,1)), tHash(i + vec3(1,1,1)), f.x), f.y), f.z); }\n';
// The natural tooth surface and every wall cut into it, in one material. Per-vertex aT = (enamel, wall, ao, dej):
// enamel 1 on the crown / 0 on the root, wall 1 where the surface is inside the original tooth, dej < 0 inside dentin.
function toothMaterial(u) {
  const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.5, metalness: 0, clearcoat: 0.85, clearcoatRoughness: 0.18, sheen: 0.3, sheenRoughness: 0.5, sheenColor: hex('#BFD4FF'), envMapIntensity: 0.85 });
  m.userData.u = u;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aT; varying vec4 vT; varying vec3 vP; uniform vec2 uYaw;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvT = aT; vP = vec3(uYaw.x * position.x + uYaw.y * position.z, position.y, -uYaw.y * position.x + uYaw.x * position.z);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vT; varying vec3 vP; uniform vec3 uEn, uEnC, uEnCut, uDen, uCem, uLesA, uLesB; uniform vec4 uLes[4]; uniform vec4 uLa[6]; uniform vec4 uLb[6]; uniform vec4 uLc[6]; uniform vec3 uLcol[6]; uniform vec4 uMisc; uniform float uReveal;\n' + NOISE)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float tEn = vT.x, tWall = smoothstep(0.25, 0.75, vT.y), tAo = vT.z, tInD = smoothstep(0.05, -0.05, vT.w);
        float tN = tNoise(vP * 1.7) * 0.6 + tNoise(vP * 5.3) * 0.4;
        vec3 tEnCol = mix(uEnC, uEn, smoothstep(0.2, 4.5, vP.y));
        if (uMisc.x > 0.0) tEnCol = mix(tEnCol, vec3(0.72, 0.78, 0.86), 0.45 * smoothstep(uMisc.x - 2.2, uMisc.x - 0.2, vP.y));   // incisal translucency
        vec3 tCem = uCem * (0.93 + 0.14 * tN);
        vec3 tCol = mix(mix(tCem, tEnCol, tEn), mix(uEnCut, uDen * (0.95 + 0.1 * tN), tInD), tWall);
        float tGloss = tEn * (1.0 - tWall);
        for (int i = 0; i < 4; i++) { float r = uLes[i].w; if (r > 0.0) { float d = length(vP - uLes[i].xyz) + (tN - 0.5) * r * 0.35; float k = 1.0 - smoothstep(r * 0.55, r * 1.05, d);
          tCol = mix(tCol, vec3(0.97, 0.96, 0.92), 0.55 * tGloss * (1.0 - smoothstep(r * 1.05, r * 1.7, d)));
          tCol = mix(tCol, mix(uLesA, uLesB, smoothstep(r * 0.85, r * 0.25, d)), k); tGloss *= 1.0 - k; } }
        for (int i = 0; i < 6; i++) { float w = uLc[i].x; if (w > 0.0) { vec2 rel = vP.xz - (uLa[i].xy + uLa[i].zw * vP.y); float al = dot(rel, uLb[i].xy);
          float wig = (tNoise(vec3(vP.y * 2.3, float(i) * 7.1, al * 0.9)) - 0.5) * uLc[i].w + (tNoise(vec3(vP.y * 9.0, float(i) * 3.3, 0.0)) - 0.5) * uLc[i].w * 0.25;
          float pe = abs(dot(rel, vec2(-uLb[i].y, uLb[i].x)) + wig);
          float rv = uReveal > 1.5 ? 1.0 : clamp(uReveal, 0.0, 1.0), fTop = step(1.5, uLc[i].z), enO = uLc[i].z - 2.0 * fTop;
          float ya = mix(uLb[i].z, mix(uLb[i].w, uLb[i].z, rv), fTop), yb = mix(mix(uLb[i].z, uLb[i].w, rv), uLb[i].w, fTop);
          float k = (1.0 - smoothstep(w * 0.45, w, pe)) * step(0.0, al) * smoothstep(ya, ya + 0.5, vP.y) * (1.0 - smoothstep(yb - 0.5, yb, vP.y)) * uLc[i].y * mix(1.0, tEn * (1.0 - tWall), enO) * step(0.001, rv);
          tCol = mix(tCol, uLcol[i], k); } }
        diffuseColor.rgb = tCol * (0.5 + 0.5 * tAo);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(0.72, 0.24, tGloss);')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat *= tGloss;\n#endif\n#ifdef USE_SHEEN\nmaterial.sheenColor *= tGloss;\n#endif')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat tRim = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 3.0); totalEmissiveRadiance += vec3(0.05, 0.09, 0.2) * tRim * uMisc.y + tEnCol * 0.03 * tGloss;')
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= tAo; reflectedLight.indirectSpecular *= tAo * tAo; reflectedLight.directSpecular *= tAo;');
  };
  return m;
}
const phys = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color: hex(color), roughness: 0.5, metalness: 0, ...o });
function grainTex(seed, amp = 60, w = 128) {
  const cv = document.createElement('canvas'); cv.width = cv.height = w; const c = cv.getContext('2d'), im = c.createImageData(w, w), r = mulberry32(seed);
  for (let i = 0; i < w * w; i++) { const v = 128 + (r() - 0.5) * amp; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; }
  c.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
let _grain = null;
// Materials for everything that is not natural tooth. Exported so other libraries can match them.
export function material(name) {
  switch (name) {
    case 'pulp': return phys(COL.pulp, { roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.3, sheen: 0.5, sheenColor: hex('#FFB3A8'), emissive: hex('#3A0A12'), emissiveIntensity: 0.35 });
    case 'necrotic': return phys(COL.necrotic, { roughness: 0.75 });
    case 'inflamed': return phys('#C22F45', { roughness: 0.36, clearcoat: 0.7, clearcoatRoughness: 0.25, emissive: hex('#5A0A14'), emissiveIntensity: 0.5 });
    case 'gp': return phys(COL.gp, { roughness: 0.58, sheen: 0.4, sheenColor: hex('#FFD0B0'), clearcoat: 0.12, clearcoatRoughness: 0.5 });
    case 'sealer': return phys(COL.sealer, { roughness: 0.6 });
    case 'wall': return phys(COL.dentin, { roughness: 0.78, side: THREE.BackSide });
    case 'composite': return phys(COL.composite, { roughness: 0.38, clearcoat: 0.35, clearcoatRoughness: 0.3 });
    case 'temp': return phys(COL.temp, { roughness: 0.8 });
    case 'amalgam': return phys(COL.amalgam, { roughness: 0.42, metalness: 0.9, envMapIntensity: 1.5 });
    case 'mta': return phys(COL.mta, { roughness: 0.9, bumpMap: (_grain ||= grainTex(11)), bumpScale: 0.6 });
    case 'gold': return phys(COL.gold, { roughness: 0.2, metalness: 1, envMapIntensity: 1.9 });
    case 'ceramic': return phys(COL.ceramic, { roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.06, sheen: 0.3, sheenColor: hex('#C9DCFF') });
    case 'zirconia': return phys(COL.zirconia, { roughness: 0.22, clearcoat: 0.8, clearcoatRoughness: 0.12 });
    case 'metal': return phys(COL.metal, { roughness: 0.24, metalness: 1, envMapIntensity: 1.9 });
    case 'fiber': return phys(COL.fiber, { roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.4 });
    default: throw Error(`teeth.material: unknown material "${name}"`);
  }
}

// ---------------------------------------------------------------- anatomy of the four tooth types (tooth space, mm)
// Each returns { H, crown, dcrown (dentin under the enamel), roots[], chamber, canals[], access(size), cusps, ... }.
const follow = (R, ox, oz, yTop, yB = -5.5) => ({ cx: y => lerp(R.cx(y), ox, sstep(yB, yTop, y)), cz: y => lerp(R.cz(y), oz, sstep(yB, yTop, y)) });
const enamelInset = (eMax, ramp, amp) => (y, dx, dz) => eMax * sstep(0, ramp, y - (amp * (dx * dx - dz * dz)) / (dx * dx + dz * dz + 1e-9));
const DEFS = {
  mandMolar() {
    const cusp = [[-2.9, 2.6, 1.9, 1.7], [0.6, 2.75, 1.7, 1.55], [3.7, 1.9, 1.15, 1.25], [-2.7, -2.6, 2.25, 1.7], [2.4, -2.6, 1.95, 1.65]];
    const groove = (x, z) => -0.55 * Math.exp(-(z * z) / 0.7) * sstep(4.6, 3.2, Math.abs(x)) - 0.32 * Math.exp(-((x + 1.15) * (x + 1.15)) / 0.3) * sstep(-0.3, 1.2, z) - 0.3 * Math.exp(-((x - 2.3) * (x - 2.3)) / 0.25) * sstep(0.2, 1.4, z) - 0.3 * Math.exp(-((x + 0.1) * (x + 0.1)) / 0.3) * sstep(0.3, -1.2, z);
    const cr = { y0: -4.6, y1: 9.6, domeB: 3.4, n: 3.1, kTop: 1.25, top: bumps(5.6, cusp, groove),
      a: [[-4.6, 4.9], [-2, 4.55], [0, 4.45], [0.8, 4.6], [2.4, 5.25], [4.2, 5.45], [6, 5.05], [9.6, 4.4]],
      bF: [[-4.2, 4.0], [0, 4.3], [2, 5.0], [4.5, 4.7], [7.5, 3.9], [9.6, 3.6]], bL: [[-4.2, 4.0], [0, 4.2], [3.6, 4.95], [7.5, 4.2], [9.6, 3.9]] };
    const roots = [
      gencyl({ y0: -14.2, y1: -1, domeB: 1.7, domeT: 3.0, n: 2.4, cx: [[-14.2, -2.7], [-11, -3.45], [-7, -3.35], [-4, -2.95], [-1, -2.7]], a: [[-14.2, 0.95], [-10, 1.25], [-5, 1.6], [-1, 1.72]], b: [[-14.2, 2.0], [-10, 3.0], [-5, 3.8], [-1, 3.9]] }),
      gencyl({ y0: -13.2, y1: -1, domeB: 1.6, domeT: 3.0, n: 2.4, cx: [[-13.2, 4.0], [-9, 3.7], [-4, 3.0], [-1, 2.7]], a: [[-13.2, 0.95], [-9, 1.3], [-4, 1.65], [-1, 1.75]], b: [[-13.2, 1.6], [-9, 2.4], [-4, 3.2], [-1, 3.5]] }),
    ];
    const amp = 0.45;
    return {
      name: 'mandibular molar', H: 7.6, res: 0.2, cejAmp: amp, kRoot: 1.5, crown: gencyl(cr),
      dcrown: gencyl({ ...cr, inset: enamelInset(1.35, 2.8, amp), kTop: 1.0, top: bumps(3.75, cusp.map(c => [c[0] * 0.92, c[1] * 0.9, c[2] * 0.8, c[3] * 0.95])) }),
      roots,
      rootNames: ['mesial', 'distal'],
      chamber: { y0: -1.05, y1: 5, domeB: 0.4, n: 3.4, kTop: 0.45, cx: 0, a: [[-1.05, 2.65], [0.4, 2.85], [3, 2.55]], b: [[-1.05, 1.9], [0.4, 2.1], [3, 1.9]], base: 0.95, horns: [[-2.15, 1.45, 1.75, 0.6], [1.2, 1.5, 1.15, 0.6], [-2.05, -1.45, 1.85, 0.6], [1.8, -1.45, 1.3, 0.6]] },
      canals: [
        { name: 'M', root: 0, y0: -14.2, y1: -0.95, ...follow(roots[0], -2.1, 0, -0.95), fl: 1.55 },
        { name: 'D', root: 1, y0: -13.2, y1: -0.95, ...follow(roots[1], 2.15, 0, -0.95), fl: 1.9 },
      ],
      anatomic: [
        { name: 'MB', root: 0, y0: -14.2, y1: -0.95, cx: follow(roots[0], -2.1, 0, -0.95).cx, cz: [[-14.2, 0.5], [-8, 1.5], [-0.95, 1.3]], fl: 1.1 },
        { name: 'ML', root: 0, y0: -14.2, y1: -0.95, cx: follow(roots[0], -2.1, 0, -0.95).cx, cz: [[-14.2, -0.5], [-8, -1.5], [-0.95, -1.3]], fl: 1.1 },
        { name: 'D', root: 1, y0: -13.2, y1: -0.95, ...follow(roots[1], 2.15, 0, -0.95), fl: 1.9 },
      ],
      access: s => gencyl({ y0: 0.2, y1: 11, n: 3.6, cx: 0, a: [[0.2, 2.45 * s], [6, 2.6 * s], [11, 2.9 * s]], b: [[0.2, 2.0 * s], [6, 2.15 * s], [11, 2.35 * s]] }),
      cusps: { MB: [-2.9, 7.5, 2.6], DB: [0.6, 7.3, 2.75], D: [3.7, 6.75, 1.9], ML: [-2.7, 7.85, -2.6], DL: [2.4, 7.55, -2.6] },
      caries: { occlusal: [0.3, 5.55, 0, 0, -1, 0], mesial: [-5.35, 4.4, 0, 1, -0.1, 0], distal: [5.35, 4.4, 0, -1, -0.1, 0], facial: [0, 1.6, 4.95, 0, 0, -1], root: [4.3, -1.2, 1.6, -1, 0, -0.3] },
      perf: [[-0.1, -0.9, 0], [0.15, -4.5, 0]], furcation: [0.0, -3.7, 0], post: 'D', cutAt: { md: 1.45, fl: 2.4 }, prep: { axial: 1.25, occl: 1.7, margin: 0.7 }, onlayY: 4.5,
    };
  },
  maxMolar() {
    const cusp = [[-2.5, 2.9, 1.85, 1.6], [2.3, 2.95, 1.6, 1.5], [-1.9, -2.7, 2.05, 1.95], [2.7, -2.95, 1.25, 1.3]];
    const groove = (x, z) => -0.5 * Math.exp(-((z - 0.3) * (z - 0.3)) / 0.7) * sstep(4.2, 2.8, Math.abs(x)) - 0.32 * Math.exp(-((x + 0.1) * (x + 0.1)) / 0.3) * sstep(0.0, 1.4, z) - 0.25 * Math.exp(-((x - 1.2) * (x - 1.2)) / 0.3) * sstep(0, -1.4, z);
    const cr = { y0: -4.8, y1: 9.4, domeB: 3.4, n: 3.0, kTop: 1.25, top: bumps(5.35, cusp, groove),
      a: [[-4.8, 4.4], [-2, 4.1], [0, 4.0], [0.8, 4.2], [2.5, 5.0], [4.5, 5.1], [7.2, 4.5], [9.4, 4.2]], bF: [[-4.4, 4.5], [0, 4.9], [2.2, 5.6], [7.2, 4.6], [9.4, 4.3]], bL: [[-4.4, 4.5], [0, 4.9], [3.6, 5.7], [7.2, 4.8], [9.4, 4.5]] };
    const roots = [
      gencyl({ y0: -12.8, y1: -1, domeB: 1.6, domeT: 3.0, n: 2.3, cx: [[-12.8, -2.45], [-9, -2.95], [-4, -2.6], [-1, -2.25]], cz: [[-12.8, 2.2], [-6, 2.35], [-1, 2.1]], a: [[-12.8, 0.9], [-8, 1.2], [-1, 1.7]], b: [[-12.8, 1.4], [-8, 2.1], [-1, 2.3]] }),
      gencyl({ y0: -12, y1: -1, domeB: 1.5, domeT: 3.0, n: 2.2, cx: [[-12, 2.4], [-8, 2.8], [-1, 2.3]], cz: [[-12, 2.2], [-1, 2.2]], a: [[-12, 0.85], [-7, 1.1], [-1, 1.5]], b: [[-12, 0.95], [-7, 1.3], [-1, 1.9]] }),
      gencyl({ y0: -13.6, y1: -1, domeB: 1.7, domeT: 3.0, n: 2.2, cx: 0.2, cz: [[-13.6, -4.4], [-10, -4.95], [-5, -4.1], [-1, -2.5]], a: [[-13.6, 1.2], [-8, 1.75], [-1, 2.3]], b: [[-13.6, 1.0], [-8, 1.45], [-1, 2.0]] }),
    ];
    const amp = 0.4;
    return {
      name: 'maxillary molar', H: 7.5, res: 0.2, cejAmp: amp, kRoot: 1.5, crown: gencyl(cr),
      dcrown: gencyl({ ...cr, inset: enamelInset(1.35, 2.8, amp), kTop: 1.0, top: bumps(3.55, cusp.map(c => [c[0] * 0.92, c[1] * 0.9, c[2] * 0.8, c[3] * 0.95])) }),
      roots,
      rootNames: ['mesiofacial', 'distofacial', 'palatal'],
      chamber: { y0: -1.05, y1: 5, domeB: 0.4, n: 3.4, kTop: 0.45, cx: -0.2, cz: 0.3, a: [[-1.05, 2.3], [0.4, 2.55], [3, 2.3]], b: [[-1.05, 2.5], [0.4, 2.7], [3, 2.4]], base: 0.95, horns: [[-2.0, 2.2, 1.75, 0.6], [1.5, 2.2, 1.2, 0.6], [-1.8, -1.6, 1.6, 0.65], [1.5, -1.6, 0.8, 0.6]] },
      canals: [
        { name: 'MB', root: 0, y0: -12.8, y1: -0.95, ...follow(roots[0], -1.9, 2.2, -0.95), fl: 1.3 },
        { name: 'DB', root: 1, y0: -12, y1: -0.95, ...follow(roots[1], 1.5, 2.2, -0.95), fl: 1.1 },
        { name: 'P', root: 2, y0: -13.6, y1: -0.95, ...follow(roots[2], -0.2, -1.7, -0.95), fl: 1.25 },
      ],
      mb2: { name: 'MB2', root: 0, y0: -9.5, y1: -0.95, cx: follow(roots[0], -1.7, 0, -0.95).cx, cz: [[-9.5, 2.3], [-8, 1.7], [-4, 1.15], [-0.95, 0.8]], fl: 1.0, size: 0.75, joins: 'MB' },
      access: s => gencyl({ y0: 0.2, y1: 11, n: 3.6, cx: -0.2, cz: 0.3, a: [[0.2, 2.2 * s], [6, 2.35 * s], [11, 2.6 * s]], b: [[0.2, 2.55 * s], [6, 2.65 * s], [11, 2.85 * s]] }),
      cusps: { MB: [-2.5, 7.25, 2.9], DB: [2.3, 7.0, 2.95], MP: [-1.9, 7.45, -2.7], DP: [2.7, 6.65, -2.95] },
      caries: { occlusal: [0.2, 5.35, 0.3, 0, -1, 0], mesial: [-5.05, 4.3, 0, 1, -0.1, 0], distal: [5.05, 4.3, 0, -1, -0.1, 0], facial: [0, 1.6, 5.5, 0, 0, -1], root: [3.8, -1.2, 2.6, -1, 0, -0.4] },
      perf: [[0.1, -0.9, 0.3], [0.5, -4.8, 0.3]], furcation: [0.4, -3.9, 0.3], post: 'P', cutAt: { md: 2.2, fl: 1.2 }, prep: { axial: 1.25, occl: 1.7, margin: 0.7 }, onlayY: 4.4,
    };
  },
  premolar() {
    const cusp = [[0, 1.95, 2.45, 1.7], [0, -2.25, 1.55, 1.5]];
    const groove = (x, z) => -0.45 * Math.exp(-((z + 0.25) * (z + 0.25)) / 0.5) * sstep(3.2, 2.0, Math.abs(x));
    const cx = [[-14.5, 0.75], [-11, 0.2], [-6, 0], [9.5, 0]];
    const body = { y0: -14.5, y1: 9.5, domeB: 1.7, n: 2.45, kTop: 1.1, cx, top: bumps(5.55, cusp, groove),
      a: [[-14.5, 0.85], [-10, 1.45], [-5, 2.15], [-1, 2.42], [0, 2.5], [2.5, 3.3], [4.5, 3.55], [6.5, 3.2], [9.5, 2.7]],
      bF: [[-14.5, 1.0], [-10, 2.1], [-5, 3.0], [0, 3.5], [2.5, 4.2], [5, 3.9], [9.5, 2.9]], bL: [[-14.5, 1.0], [-10, 2.1], [-5, 3.0], [0, 3.5], [3.5, 4.25], [9.5, 3.3]] };
    const amp = 0.5;
    return {
      name: 'premolar', H: 8.0, res: 0.16, cejAmp: amp, single: true, crown: gencyl(body),
      dcrown: gencyl({ ...body, inset: enamelInset(1.2, 2.6, amp), kTop: 0.9, top: bumps(3.9, [[0, 1.75, 1.95, 1.5], [0, -2.0, 1.2, 1.35]]) }),
      roots: [], rootNames: ['root'], rootY0: -14.5,
      chamber: { y0: -2.6, y1: 6, domeB: 1.0, n: 2.4, kTop: 0.4, cx: 0, a: [[-2.6, 0.6], [0, 0.95], [1.5, 1.1], [3.5, 0.95]], b: [[-2.6, 1.2], [0, 1.65], [1.5, 1.8], [3.5, 1.5]], base: 2.1, horns: [[0, 1.2, 2.0, 0.5], [0, -1.25, 1.0, 0.5]] },
      canals: [{ name: 'C', root: 0, y0: -14.5, y1: -1.6, cx: [[-14.5, 0.75], [-11, 0.2], [-6, 0], [-1.6, 0]], cz: 0, fl: 2.3 }],
      access: s => gencyl({ y0: 0.5, y1: 11, n: 2.6, a: [[0.5, 0.95 * s], [11, 1.25 * s]], b: [[0.5, 1.7 * s], [11, 2.1 * s]] }),
      cusps: { F: [0, 8.0, 1.95], L: [0, 7.05, -2.25] },
      caries: { occlusal: [0, 5.5, -0.25, 0, -1, 0], mesial: [-3.5, 4.7, 0, 1, -0.1, 0], distal: [3.5, 4.7, 0, -1, -0.1, 0], facial: [0, 1.6, 4.1, 0, 0, -1], root: [2.4, -1.2, 1.2, -1, 0, -0.3] },
      perf: [[0.2, -3.5, 0], [2.6, -4.6, 0]], post: 'C', cutAt: { md: 1.0, fl: 0 }, prep: { axial: 1.1, occl: 1.6, margin: 0.7 }, onlayY: 4.7,
    };
  },
  incisor() {
    const zF = prof([[-13, 0.85], [-9, 1.75], [-4, 2.8], [0, 3.35], [2, 3.6], [5, 3.25], [8.5, 2.2], [10.9, 1.25], [12.5, 1.1]]), zL = prof([[-13, -0.85], [-9, -1.75], [-4, -2.8], [0, -3.35], [2.3, -3.65], [4.6, -2.3], [7.2, -0.75], [9.6, -0.1], [10.9, 0.25], [12.5, 0.3]]);
    const cz = y => (zF(y) + zL(y)) / 2, b = y => (zF(y) - zL(y)) / 2, cx = [[-13, 0.55], [-10, 0.12], [-5, 0], [12.5, 0]];
    const edge = (x, z) => -0.95 * sstep(2.3, 4.35, x) - 0.3 * sstep(-3.0, -4.3, x);
    const body = { y0: -13, y1: 12.5, domeB: 2.4, n: 2.6, kTop: 0.55, cx, cz, b, top: bumps(10.85, [], edge),
      aM: [[-13, 0.85], [-9, 1.55], [-4, 2.55], [0, 3.05], [3, 3.75], [7.5, 4.2], [9.8, 4.2], [12.5, 4.0]], aD: [[-13, 0.85], [-9, 1.55], [-4, 2.55], [0, 3.05], [3, 3.85], [6.8, 4.35], [9.6, 4.25], [12.5, 3.9]] };
    const amp = 1.25;
    return {
      name: 'maxillary incisor', H: 10.85, res: 0.15, cejAmp: amp, single: true, incisal: 10.85, crown: gencyl(body),
      dcrown: gencyl({ ...body, inset: enamelInset(0.95, 3.2, amp), kTop: 0.6, top: bumps(9.0, [[-2.4, 0.9, 0.45, 0.8], [0, 0.9, 0.55, 0.8], [2.2, 0.9, 0.4, 0.8]], (x, z) => edge(x, z) * 0.9) }),
      roots: [], rootNames: ['root'], rootY0: -13,
      chamber: { y0: -2.4, y1: 9, domeB: 1.2, n: 2.4, kTop: 0.35, cx: 0, cz, a: [[-2.4, 0.5], [0, 0.85], [3, 1.5], [6, 2.05], [8, 2.0]], b: [[-2.4, 0.6], [0, 0.85], [2, 0.95], [4.5, 0.62], [7, 0.36], [8, 0.3]], base: 6.2, horns: [[-1.65, 0.75, 1.35, 0.42], [1.65, 0.75, 1.3, 0.42], [0, 0.7, 0.55, 0.5]] },
      canals: [{ name: 'C', root: 0, y0: -13, y1: -1.4, cx: [[-13, 0.55], [-10, 0.12], [-5, 0], [-1.4, 0]], cz: 0, fl: 1.15, size: 1.1 }],
      access: s => { const c = capsule(0, 6.3, -2.6, 0, 2.6, 0.1, 1.05 * s), d = capsule(0, 2.8, 0.05, 0, -0.5, 0, 0.85 * s); return (x, y, z) => Math.min(c(x * 0.8, y, z), d(x, y, z)); },
      cusps: { incisal: [0, 10.85, 0.75], M: [-4.0, 10.4, 0.75], D: [4.1, 9.8, 0.75] },
      caries: { mesial: [-4.15, 7.6, 0.6, 1, -0.05, 0], distal: [4.3, 7.2, 0.6, -1, -0.05, 0], facial: [0, 1.6, 3.55, 0, 0, -1], occlusal: [0, 5.2, -1.95, 0, 0.2, 1], root: [2.6, -1.4, 1.2, -1, 0, -0.3] },
      perf: [[0, -3.5, 0.2], [0.3, -4.6, 2.9]], post: 'C', cutAt: { md: 0.25, fl: 0 }, prep: { axial: 1.0, occl: 1.5, margin: 0.9 }, onlayY: 7.5,
    };
  },
};
export const TYPES = Object.keys(DEFS);
const ALIAS = { molar: 'mandMolar', lowerMolar: 'mandMolar', upperMolar: 'maxMolar', maxillaryMolar: 'maxMolar', mandibularMolar: 'mandMolar', central: 'incisor', anterior: 'incisor' };

// natural canal radius (mesio-distal) at height s above the foramen, for a canal of length L
const natR = (s, L) => (s < 0.6 ? lerp(0.17, 0.11, s / 0.6) : s < 3 ? lerp(0.11, 0.19, (s - 0.6) / 2.4) : s < L - 1.2 ? lerp(0.19, 0.4, (s - 3) / Math.max(0.1, L - 4.2)) : lerp(0.4, 0.56, clamp((s - (L - 1.2)) / 1.2)));

// ring mesh of a canal-like tube between two heights. rad(y) -> [rx, rz] in tooth space; tv maps tooth -> view space.
function tubeGeo(cn, yA, yB, rad, tv, { seg = 22, step = 0.12, capTop = false, capBot = false } = {}) {
  const n = Math.max(2, Math.ceil(Math.abs(yB - yA) / step) + 1), pos = [], idx = [];
  for (let i = 0; i < n; i++) {
    const y = lerp(yA, yB, i / (n - 1)), [rx, rz] = rad(y), X = cn.cx(y), Z = cn.cz(y);
    for (let k = 0; k < seg; k++) { const a = (k / seg) * Math.PI * 2, p = tv(X + rx * Math.cos(a), Z + rz * Math.sin(a)); pos.push(p[0], y, p[1]); }
  }
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < seg; k++) { const a = i * seg + k, b = i * seg + ((k + 1) % seg), c = a + seg, d = b + seg; idx.push(a, c, b, b, c, d); }
  const cap = (i, y, up) => { const p = tv(cn.cx(y), cn.cz(y)), c = pos.length / 3; pos.push(p[0], y + (up ? 0.06 : -0.06), p[1]); for (let k = 0; k < seg; k++) { const a = i * seg + k, b = i * seg + ((k + 1) % seg); if (up) idx.push(a, c, b); else idx.push(a, b, c); } };
  if (capBot) cap(0, yA, false); if (capTop) cap(n - 1, yB, true);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

// ---------------------------------------------------------------- the tooth
const arr = v => (v == null || v === false ? [] : Array.isArray(v) ? v : [v]);
const obj = (v, d = {}) => (v && typeof v === 'object' ? { ...d, ...v } : typeof v === 'string' ? { ...d, kind: v } : { ...d });
/**
 * Build a tooth and add it to a rig. See PARTS.md for every option.
 * Returns { group, parts, anchors, pt(name), canals, dims, set(state), opts }.
 */
export function tooth(rig, o = {}) {
  const type = ALIAS[o.type] || o.type || 'mandMolar'; if (!DEFS[type]) throw Error(`teeth.tooth: unknown type "${o.type}" (use ${TYPES.join(', ')})`);
  const D = DEFS[type](), view = o.view || (o.cut ? 'cut' : 'whole'), cutKind = o.cut === 'fl' ? 'fl' : 'md';
  const yaw = o.yaw ?? (view === 'cut' && cutKind === 'fl' ? -Math.PI / 2 : 0), cy = Math.cos(yaw), sy = Math.sin(yaw);
  const tv = (x, z) => [cy * x - sy * z, sy * x + cy * z], vt = (x, z) => [cy * x + sy * z, -sy * x + cy * z];   // tooth <-> view (rotation about y)
  const isCut = view === 'cut', relief = isCut && (o.inner ?? 'relief') === 'relief', cutZ = o.cutAt ?? D.cutAt[cutKind];
  const imm = o.openApex === true ? 0.7 : +o.openApex || 0, calc = o.calcified === true ? 0.75 : +o.calcified || 0;
  const res = o.res ?? D.res;

  // ---- canals: list, optional snap into the cut plane, state radii
  let cdefs = (o.anatomic && D.anatomic ? D.anatomic : D.canals).map(c => ({ ...c }));
  if (o.mb2 && D.mb2) cdefs.push({ ...D.mb2 });
  const shift = D.roots.map(() => null);
  const canals = cdefs.map(c => {
    let cx = prof(c.cx), cz = prof(c.cz);
    if (isCut && o.snap !== false) {
      const X = cx, Z = cz, dv = y => cutZ - (sy * X(y) + cy * Z(y)); let mx = 0; for (let y = c.y0; y <= c.y1; y += 0.5) mx = Math.max(mx, Math.abs(dv(y)));
      if (mx > 1e-3 && mx < (o.snapTol ?? 2.05)) { cx = y => X(y) + sy * dv(y); cz = y => Z(y) + cy * dv(y); if (D.roots.length && !shift[c.root]) shift[c.root] = y => dv(clamp(y, c.y0, c.y1)) * sstep(-0.2, -3, y); }
    }
    return { ...c, cx, cz, L: c.y1 - c.y0 };
  });
  // ---- hard tissue solids (tooth space)
  const rootsDef = D.roots.map((r, i) => { let d = { ...r.def }; if (shift[i]) { const X = prof(d.cx ?? 0), Z = prof(d.cz ?? 0), s = shift[i]; d.cx = y => X(y) + sy * s(y); d.cz = y => Z(y) + cy * s(y); } if (imm) { d.y0 += imm * 5; d.domeB = 0; } return gencyl(d); });
  let crownF = D.crown, dcrownF = D.dcrown, apexY = D.single ? D.rootY0 : 0;
  if (D.single && imm) { const d = { ...D.crown.def, y0: D.rootY0 + imm * 5, domeB: 0 }; crownF = gencyl(d); dcrownF = gencyl({ ...D.dcrown.def, y0: d.y0, domeB: 0 }); apexY = d.y0; }
  const kR = D.kRoot || 1;
  const outer = (x, y, z) => { let d = crownF(x, y, z); for (const r of rootsDef) d = smin(d, r(x, y, z), kR); return d; };
  const dentin = (x, y, z) => { let d = dcrownF(x, y, z); for (const r of rootsDef) d = smin(d, r(x, y, z), kR); return d; };
  const rootOf = c => (D.single ? crownF : rootsDef[c.root]);
  const cejY = (x, z) => (D.cejAmp * (x * x - z * z)) / (x * x + z * z + 1e-9);
  // pulp chamber (shrinks with calcification)
  const ch = D.chamber, chS = (1 - 0.42 * calc) * (1 + 0.55 * imm);
  const chamber = gencyl({ ...ch, scale: chS, scaleB: (1 - 0.15 * calc) * (1 + 0.45 * imm), top: bumps(ch.base - 0.5 * calc, ch.horns.map(h => [h[0], h[1], h[2] * (1 - 0.85 * calc), h[3]])) });
  // ---- canal state
  const cstate = o.canals || 'natural', acc = o.access ? obj(o.access, { size: 1 }) : cstate !== 'natural' || o.post || o.restoration ? { size: 1 } : null;
  if (acc && acc.kind === 'conservative') acc.size = 0.62;
  const shp = obj(o.shaped, { size: 0.3, taper: 0.06 }), fillO = obj(o.fill, { short: 0.7 });
  const postO = o.post ? obj(o.post === true ? {} : o.post, { kind: 'metal', canal: D.post, depth: 7, r: 0.7 }) : null;
  for (const c of canals) {
    const R = rootOf(c), yApex = D.single ? apexY : R.y0; c.yApex = yApex; c.y0 = yApex - 0.05; c.L = c.y1 - yApex;
    const st = typeof cstate === 'object' ? cstate[c.name] ?? 'natural' : cstate; c.state = st;
    const chA = prof(ch.a)(c.y1) * chS, chB = prof(ch.b)(c.y1) * (1 - 0.15 * calc) * (1 + 0.45 * imm), sz = (c.size || 1) * (1 - 0.72 * calc), wl = yApex + (shp.short ?? 0.6); c.wl = wl;
    const nat = y => { const s = y - yApex; let r = natR(s, c.L) * sz; let f = 1 + (c.fl - 1) * sstep(1.5, 5, s);
      let rz = r * f; if (D.single && !imm) { r = Math.min(r, chA * 0.97); rz = Math.min(rz, chB * 0.97); }
      if (imm) { const w = lerp(0.6, 1.35, clamp(s / 8)), k = sstep(c.L, c.L * 0.55, s), ro = R.radius(y, 0), rf = R.radius(y, Math.PI / 2); return [lerp(D.single ? chA : r, Math.max(r, ro - w), k), lerp(D.single ? chB : rz, Math.max(rz, rf - w), k)]; }
      return [r, rz]; };
    c.nat = nat;
    c.post = postO && postO.canal === c.name ? postO : null;
    if (c.post) { c.postY0 = Math.max(c.y1 - c.post.depth, yApex + 4.5); c.postY1 = c.y1 + 3.0; const X = c.cx, Z = c.cz, ya = c.postY0, yb = c.postY0 + 3, kx = (X(yb) - X(ya)) / (yb - ya), kz = (Z(yb) - Z(ya)) / (yb - ya), w = y => sstep(ya - 2, ya, y); c.cx = y => lerp(X(y), X(ya) + kx * (y - ya), w(y)); c.cz = y => lerp(Z(y), Z(ya) + kz * (y - ya), w(y)); }
    const prep = y => shp.size / 2 + (shp.taper / 2) * Math.max(0, (y - wl) * 1.03);
    c.rad = st === 'natural' ? nat : y => { const [rx, rz] = nat(y); if (y < wl) return [rx, rx]; let p = Math.min(prep(y), 0.68); if (c.post && y > c.postY0) p = Math.max(p, c.post.r + 0.03 * sstep(c.postY0 - 0.3, c.postY0 + 0.3, y)); const k = sstep(wl, wl + 0.4, y); return [lerp(rx, Math.max(p, rx * 0.8), k), lerp(rx, Math.max(p, Math.min(rz, p * 1.3)), k)]; };
    c.sdf = (x, y, z, g = 0) => { if (y > c.y1 + 0.4 || y < c.y0) return 9; const dx = x - c.cx(y), dz = z - c.cz(y), [rx, rz] = c.rad(y), rad = Math.hypot(dx, dz); if (rad < 1e-6) return -rx - g; const rho = Math.hypot(dx / (rx + g), dz / (rz + g)); return rad - rad / rho; };
    if (c.joins) { const m = canals.find(k => k.name === c.joins); if (m) { c.y0 = c.yApex = (D.mb2 && D.mb2.y0) || c.y0; c.L = c.y1 - c.y0; c.wl = c.y0; const X = c.cx, Z = c.cz, k = y => sstep(c.y0 + 2.5, c.y0, y); c.cx = y => lerp(X(y), m.cx(y), k(y)); c.cz = y => lerp(Z(y), m.cz(y), k(y)); } }
  }
  const canalMin = (x, y, z, g = 0) => { let d = 9; for (const c of canals) d = Math.min(d, c.sdf(x, y, z, g)); return d; };
  // ---- voids and restorations
  const accessF = acc ? D.access(acc.size) : null;
  const les = arr(o.caries === true ? { at: D.caries.occlusal ? 'occlusal' : 'mesial', size: 2 } : o.caries).map(l => { const q = obj(l, { at: 'occlusal', size: 2 }); if (q.kind) q.at = q.kind; const p = D.caries[q.at]; if (!p) throw Error(`teeth: no caries site "${q.at}" on ${type} (use ${Object.keys(D.caries).join(', ')})`);
    let [x, y, z, nx, ny, nz] = p; const s = q.size, n = Math.hypot(nx, ny, nz), ux = nx / n, uy = ny / n, uz = nz / n, cav = q.cavity ?? s >= 1;
    if (isCut) { const dv = cutZ - (sy * x + cy * z); if (Math.abs(dv) < 2.6) { x += sy * dv; z += cy * dv; } }
    { let k = 3; x += ux * k; y += uy * k; z += uz * k; while (k > -3 && outer(x, y, z) < 0) { k -= 0.05; x -= ux * 0.05; y -= uy * 0.05; z -= uz * 0.05; } }
    return { ...q, p: [x, y, z], n: [ux, uy, uz], rc: cav ? 0.35 + 0.34 * s : 0, cc: [x + ux * 0.22 * s, y + uy * 0.22 * s, z + uz * 0.22 * s], rd: 0.75 + 0.6 * s, cd: [x + ux * (0.75 + 0.5 * s), y + uy * (0.75 + 0.5 * s), z + uz * (0.75 + 0.5 * s)], re: 0.45 + 0.22 * s }; });
  const perfO = o.perforation ? obj(o.perforation === true ? {} : o.perforation, { repair: true, r: 0.6 }) : null;
  const perfF = perfO ? capsule(...D.perf[0], ...D.perf[1], perfO.r) : null;
  const crownK = o.crown ? obj(o.crown === true ? 'gold' : o.crown, {}).kind || 'gold' : null, onlayK = o.onlay ? obj(o.onlay === true ? 'gold' : o.onlay, {}).kind || 'gold' : null;
  const prepF = crownK ? gencyl({ ...D.crown.def, y0: -2, domeB: 0, kTop: 1.3, inset: (y, dx, dz) => D.prep.axial * sstep(D.prep.margin - 0.25, D.prep.margin + 0.5, y - cejY(dx, dz)) + 0.07 * Math.max(0, y - 1), top: (x, z) => D.dcrown.def.top(x, z) * 0.55 + (D.H - D.prep.occl - 1.1) * 0.45 }) : null;
  const marginY = (x, z) => D.prep.margin + cejY(x, z);
  const onlayF = onlayK ? (x, y, z) => { const box = Math.max(Math.abs(x) - (D.single ? 1.0 : 2.3), Math.abs(z) - (D.single ? 1.5 : 1.3)); return Math.min(D.onlayY - y, Math.max(D.onlayY - 1.5 - y, box)); } : null;   // < 0 inside the onlay region
  const natural0 = (x, y, z) => { let d = outer(x, y, z); if (prepF) d = Math.max(d, Math.min(y - marginY(x, z), prepF(x, y, z))); if (onlayF) d = Math.max(d, -onlayF(x, y, z)); return d; };
  const openV = (x, y, z) => { let d = 9; if (accessF) d = Math.min(d, accessF(x, y, z), chamber(x, y, z)); for (const l of les) if (l.rc) d = Math.min(d, Math.hypot(x - l.cc[0], y - l.cc[1], z - l.cc[2]) - l.rc); return d; };   // spaces open to the outside
  const restK = acc && (o.restoration ?? (cstate === 'filled' || postO ? 'composite' : null));
  const voidAll = (x, y, z) => { let d = openV(x, y, z); if (!accessF) d = Math.min(d, chamber(x, y, z)); if (perfF) d = Math.min(d, perfF(x, y, z)); return d; };
  const needVoid = isCut || acc || les.some(l => l.rc) || perfO || imm;
  const stubY = Math.min(...canals.map(c => c.y1)) - 1.3;
  const struct = (x, y, z) => { let d = natural0(x, y, z); if (!needVoid) return d; d = Math.max(d, -(voidAll(x, y, z) - 0.05)); if (imm || y > stubY) d = Math.max(d, -canalMin(x, y, z, 0.05)); return d; };

  // ---------------------------------------------------------------- meshes
  const group = new THREE.Group(); group.name = 'tooth:' + type; const parts = {}, st = stage3d(); st.renderer.localClippingEnabled = true;
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, -1), cutZ), lplane = plane.clone(), clip = isCut ? [plane] : null;
  const levels = { pulp: new THREE.Plane(new THREE.Vector3(0, -1, 0), 99), gp: new THREE.Plane(new THREE.Vector3(0, -1, 0), 99) }, llev = { pulp: 99, gp: 99 }, down = new THREE.Vector3(0, -1, 0);
  const sync = () => { group.updateWorldMatrix(true, false); plane.copy(lplane).applyMatrix4(group.matrixWorld); for (const k of ['gp', 'pulp']) levels[k].set(down, llev[k]).applyMatrix4(group.matrixWorld); };
  const track = m => { m.onBeforeRender = sync; return m; };
  const V = f => (x, y, z) => { const p = vt(x, z); return f(p[0], y, p[1]); };                      // tooth-space solid -> view space
  const R0 = D.single ? [5.2, 5.2] : [6.6, 6.9], box = [-R0[0], (D.single ? apexY : Math.min(...rootsDef.map(r => r.y0))) - 0.5, -R0[1], R0[0], D.H + 0.6, R0[1]];
  if (yaw && Math.abs(Math.abs(yaw) - Math.PI / 2) > 0.01) { const r = Math.hypot(...R0); box[0] = box[2] = -r; box[3] = box[5] = r; } else if (yaw) { box[0] = -R0[1]; box[3] = R0[1]; box[2] = -R0[0]; box[5] = R0[0]; }
  const u = {
    uYaw: { value: new THREE.Vector2(cy, sy) }, uEn: { value: hex(COL.enamel) }, uEnC: { value: hex(COL.enamelCerv) }, uEnCut: { value: hex(COL.enamelCut) }, uDen: { value: hex(COL.dentin) }, uCem: { value: hex(COL.cementum) },
    uLesA: { value: hex(COL.lesionSoft) }, uLesB: { value: hex(COL.lesion) }, uLes: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 0, 0)) },
    uLa: { value: [0, 1, 2, 3, 4, 5].map(() => new THREE.Vector4()) }, uLb: { value: [0, 1, 2, 3, 4, 5].map(() => new THREE.Vector4()) }, uLc: { value: [0, 1, 2, 3, 4, 5].map(() => new THREE.Vector4(0, 0, 0, 0)) }, uLcol: { value: [0, 1, 2, 3, 4, 5].map(() => new THREE.Color()) },
    uMisc: { value: new THREE.Vector4(D.incisal || 0, 1, 0, 0) }, uReveal: { value: 2 },
  };
  les.slice(0, 4).forEach((l, i) => u.uLes.value[i].set(l.p[0] + l.n[0] * 0.1, l.p[1] + l.n[1] * 0.1, l.p[2] + l.n[2] * 0.1, l.rc ? l.rc * 1.75 : 0.6 + 0.3 * l.size));
  // ---- line features: craze lines, cracks, vertical root fracture (half-planes through a vertical axis)
  const lines = [];
  const addLine = (ax, az, sx, sz, ang, y0, y1, w, k, enOnly, wig, col, kind, fromTop = 1) => lines.push({ ax, az, sx, sz, c: Math.cos(ang), s: Math.sin(ang), y0, y1, w, k, enOnly, wig, col, kind, fromTop });
  for (const cz_ of arr(o.craze === true ? [{ az: 70 }, { az: 100 }, { az: 122 }] : o.craze)) { const q = obj(cz_, { az: 90 }); addLine(0, 0, 0, 0, (q.az * Math.PI) / 180, q.y0 ?? 1.0 + 0.6 * Math.sin(q.az), q.y1 ?? D.H + 1, q.w ?? 0.05, q.k ?? 0.5, 1, 0.22, COL.craze, 'craze'); }
  for (const cr of arr(o.crack === true ? {} : o.crack)) { const q = obj(cr, { side: 'both', depth: D.H + 3, z: D.single ? 0 : 0.3 }); const y0 = D.H - q.depth;
    for (const sd of q.side === 'both' ? [0, 180] : q.side === 'distal' ? [0] : q.side === 'mesial' ? [180] : [q.side]) addLine(0, q.z, 0, 0, (sd * Math.PI) / 180, y0, D.H + 2, q.w ?? 0.085, 0.92, 0, 0.3, COL.crack, 'crack'); }
  for (const vf of arr(o.vrf === true ? {} : o.vrf)) { const q = obj(vf, { canal: canals[0].name, side: 'both', to: -0.5 }), c = canals.find(k => k.name === q.canal) || canals[0];
    const ya = (q.from ?? c.yApex), yb = q.to, s1 = (c.cx(yb) - c.cx(ya)) / (yb - ya), s2 = (c.cz(yb) - c.cz(ya)) / (yb - ya), ax = c.cx(ya) - s1 * ya, az = c.cz(ya) - s2 * ya;
    for (const sd of q.side === 'both' ? [90, 270] : q.side === 'lingual' ? [270] : q.side === 'facial' ? [90] : [q.side]) addLine(ax, az, s1, s2, (sd * Math.PI) / 180, ya - 1, yb, q.w ?? 0.085, 0.95, 0, 0.26, COL.crack, 'vrf', q.fromTop ? 1 : 0); }
  lines.slice(0, 6).forEach((l, i) => { u.uLa.value[i].set(l.ax, l.az, l.sx, l.sz); u.uLb.value[i].set(l.c, l.s, l.y0, l.y1); u.uLc.value[i].set(l.w, l.k, l.enOnly + 2 * l.fromTop, l.wig); u.uLcol.value[i].set(l.col); });

  const mat = toothMaterial(u); if (clip) mat.clippingPlanes = clip;
  const withClip = m => { if (clip) m.clippingPlanes = clip; return m; };
  const attrs = (g, f, fNat, fDen) => {                                   // aT = (enamel, wall, ao, dej) per vertex
    const P = g.attributes.position, N = g.attributes.normal, n = P.count, a = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      const xv = P.getX(i), y = P.getY(i), zv = P.getZ(i), [x, z] = vt(xv, zv), nx = N.getX(i), ny = N.getY(i), nz = N.getZ(i);
      const ao = 0.5 * clamp(f(xv + nx * 0.45, y + ny * 0.45, zv + nz * 0.45) / 0.45) + 0.5 * clamp(f(xv + nx * 1.3, y + ny * 1.3, zv + nz * 1.3) / 1.3);
      a[i * 4] = sstep(-0.16, 0.16, y - cejY(x, z)); a[i * 4 + 1] = sstep(0.07, 0.2, -fNat(x, y, z)); a[i * 4 + 2] = 0.32 + 0.68 * Math.pow(ao, 0.8); a[i * 4 + 3] = fDen(x, y, z);
    }
    g.setAttribute('aT', new THREE.BufferAttribute(a, 4)); return g;
  };
  const add = (name, mesh) => { mesh.name = name; parts[name] = mesh; group.add(track(mesh)); return mesh; };
  const structV = V(struct);
  if (view === 'glass') {
    const g = nets(V(outer), box, res), shell = new THREE.Mesh(g, fresnelMaterial({ color: o.glassColor || '#D2BC8E', power: 2.4, alpha: 0.5, base: 0.04 })); shell.name = 'shell'; parts.shell = shell;
    const gg = new THREE.Group(); gg.add(shell); parts.glassGroup = gg; rig.add(gg, 'glass');
    const dg = nets(V(dcrownF), [box[0], -0.6, box[2], box[3], box[4], box[5]], res * 1.25), dm = new THREE.Mesh(dg, fresnelMaterial({ color: '#E8C98C', power: 2.2, alpha: 0.16, base: 0.02 })); gg.add(dm); parts.dej = dm;
  } else add('body', new THREE.Mesh(attrs(nets(structV, box, res), structV, outer, dentin), mat));
  // restorations: clipped solids with the section painted on the cap
  const solid = (name, f, mname, bx = box, r = res) => { const g = nets(V(f), bx, r); if (g.index.count) add(name, new THREE.Mesh(g, withClip(material(mname)))); };
  const crownBox = [box[0], -1.6, box[2], box[3], box[4], box[5]];
  if (crownK && view !== 'glass') solid('crown', (x, y, z) => Math.max(outer(x, y, z), marginY(x, z) - y, -prepF(x, y, z)), crownK === 'pfm' ? 'ceramic' : crownK, crownBox);
  if (onlayK && view !== 'glass') solid('onlay', (x, y, z) => Math.max(outer(x, y, z), onlayF(x, y, z)), onlayK, crownBox);
  const restF = restK ? (x, y, z) => Math.max(Math.min(accessF(x, y, z), chamber(x, y, z)) - 0.06, natural0(x, y, z)) : null;
  if (restF && view !== 'glass') solid('restoration', restF, restK, [box[0], ch.y0 - 0.6, box[2], box[3], box[4], box[5]], Math.min(res, 0.16));
  if (perfO && perfO.repair && view !== 'glass') { const [a, b] = D.perf, pa = tv(a[0], a[2]), pb = tv(b[0], b[2]), m = 1.2; solid('repair', (x, y, z) => Math.max(perfF(x, y, z) - 0.03, natural0(x, y, z) - 0.25, -chamber(x, y, z)), 'mta', [Math.min(pa[0], pb[0]) - m, Math.min(a[1], b[1]) - m, Math.min(pa[1], pb[1]) - m, Math.max(pa[0], pb[0]) + m, Math.max(a[1], b[1]) + m, Math.max(pa[1], pb[1]) + m], 0.1); }
  // pulp space: tissue, walls, gutta-percha, post
  const pulpK = o.pulp === false || o.pulp === 'none' ? null : o.pulp === 'necrotic' || o.pulp === 'inflamed' ? o.pulp : 'pulp';
  const inner = m => (isCut && !relief ? withClip(m) : m);
  const pulpM = pulpK ? inner(material(pulpK)) : null, gpM = inner(material('gp')), wallM = withClip(material('wall')), wallFilled = withClip(phys(COL.sealer, { roughness: 0.6, side: THREE.BackSide }));
  if (pulpM) pulpM.clippingPlanes = [...(pulpM.clippingPlanes || []), levels.pulp]; gpM.clippingPlanes = [...(gpM.clippingPlanes || []), levels.gp];
  const showInner = view !== 'whole' || imm > 0 || acc;
  if (showInner) {
    const chBox = (() => { const c0 = tv(chamber.cx(0), chamber.cz(0)), r = 4.2; return [c0[0] - r, ch.y0 - 1.6, c0[1] - r, c0[0] + r, Math.min(D.H, ch.base + 3.2), c0[1] + r]; })();
    if (pulpK && !acc) { const f = (x, y, z) => { let d = chamber(x, y, z); if (y < ch.y0 + 1.2) d = smin(d, canalMin(x, y, z), 0.25); return d - 0.03; }; const g = nets(V(f), chBox, Math.min(0.1, res * 0.6)); add('pulp', new THREE.Mesh(g, pulpM)); }
    canals.forEach((c, i) => {
      const top = c.y1 - 0.25, filled = c.state === 'filled', empty = c.state === 'shaped' || c.state === 'empty';
      if (view === 'glass') { if (empty) { const lum = new THREE.Mesh(tubeGeo(c, c.y0, c.y1, c.rad, tv), fresnelMaterial({ color: '#8FC0FF', power: 2, alpha: 0.5 })); parts.glassGroup.add(lum); parts['lumen' + c.name] = lum; } }
      else { const wr = y => { const r = c.rad(y); return [r[0] + 0.012, r[1] + 0.012]; }, ya = c.yApex + 0.03, yf = c.yApex + (fillO.short ?? 0.7) - 0.1;
        if (filled) { add('wall' + c.name, new THREE.Mesh(tubeGeo(c, yf, c.y1 + 0.1, wr, tv), wallFilled)); add('wallApex' + c.name, new THREE.Mesh(tubeGeo(c, ya, yf, wr, tv), wallM)); }
        else add('wall' + c.name, new THREE.Mesh(tubeGeo(c, ya, c.y1 + 0.1, wr, tv), wallM)); }
      if (c.state === 'natural' && pulpK) add('pulp' + c.name, new THREE.Mesh(tubeGeo(c, c.y0 + 0.04, c.y1 + (acc ? -0.15 : imm ? 0.35 : -0.45), y => { const r = c.rad(y), k = imm ? 0.97 : 1; return [r[0] * k, r[1] * k]; }, tv, { capTop: !!acc, capBot: true }), pulpM));
      if (filled) { const y0 = c.yApex + (fillO.short ?? 0.7), y1 = c.post ? c.postY0 : top - 0.25; if (y1 > y0) add('gp' + c.name, new THREE.Mesh(tubeGeo(c, y0, y1, y => { const r = c.rad(y), s = 0.045; return [Math.max(0.03, r[0] - s), Math.max(0.03, Math.min(r[1], r[0] * 1.15) - s)]; }, tv, { capTop: true, capBot: true }), gpM)); }
      if (c.post) { const pm = inner(material(c.post.kind === 'fiber' ? 'fiber' : 'metal')); add('post', new THREE.Mesh(tubeGeo(c, c.postY0, c.postY1, y => { const r = c.post.r * lerp(0.82, 1, clamp((y - c.postY0) / 6)); return [r, r]; }, tv, { capTop: true, capBot: true, seg: 28 }), pm)); }
    });
    if (imm && view === 'whole' && !pulpK) { /* open apex seen from outside: the wall tubes above are enough */ }
  }

  // ---- the cut face: a plane with a painted section (colour + roughness/metal), computed from the same solids
  if (isCut) add('cap', capMesh({ D, box, cutZ, vt, outer, dentin, chamber, natural0, canals, accessF, les, perfF, perfO, crownK, onlayK, prepF, marginY, onlayF, restK, restF, pulpK, relief, lines, cejY, acc, o, imm, viewN: [sy, cy] }));

  // ---- placement and handles
  if (o.pos) group.position.set(...o.pos); if (o.scale) group.scale.setScalar(o.scale); if (o.flip) group.rotation.z = Math.PI; if (o.rot) group.rotation.y = o.rot;
  if (view !== 'glass' || true) rig.add(group);
  if (parts.glassGroup) { parts.glassGroup.position.copy(group.position); parts.glassGroup.scale.copy(group.scale); parts.glassGroup.rotation.copy(group.rotation); }
  const A = {}, P3 = (x, y, z) => { const p = tv(x, z); return new THREE.Vector3(p[0], y, p[1]); };
  A.cej = P3(0, 0, 0); A.top = P3(0, D.H, 0); A.crown = P3(0, D.H * 0.5, 0); A.chamber = P3(chamber.cx(0.5), ch.base - 0.4, chamber.cz(0.5)); A.cejM = P3(-crownF.radius(0, Math.PI), cejY(1, 0), 0); A.cejD = P3(crownF.radius(0, 0), cejY(1, 0), 0);
  for (const [k, p] of Object.entries(D.cusps)) A['cusp' + k] = P3(...p);
  if (D.furcation) A.furcation = P3(...D.furcation);
  canals.forEach(c => { A['apex' + c.name] = P3(c.cx(c.yApex), c.yApex, c.cz(c.yApex)); A['orifice' + c.name] = P3(c.cx(c.y1), c.y1, c.cz(c.y1)); A['mid' + c.name] = P3(c.cx((c.y1 + c.yApex) / 2), (c.y1 + c.yApex) / 2, c.cz((c.y1 + c.yApex) / 2)); A['wl' + c.name] = P3(c.cx(c.wl), c.wl, c.cz(c.wl)); });
  A.apex = A['apex' + canals[0].name];
  les.forEach((l, i) => { A['caries' + (i || '')] = P3(...l.p); });
  if (perfO) { A.perforation = P3(...D.perf[1]); A.perforationTop = P3(...D.perf[0]); }
  if (accessF) A.access = P3(chamber.cx(0), D.H - 1.2, chamber.cz(0));
  lines.forEach((l, i) => { const yy = [l.y0 + 1, (l.y0 + l.y1) / 2, l.y1].map(y => clamp(y, -30, D.H)); A[l.kind + (lines.filter((m, j) => j < i && m.kind === l.kind).length || '')] = P3(l.ax + l.sx * yy[1] + l.c * 2, yy[1], l.az + l.sz * yy[1] + l.s * 2); });
  const world = new THREE.Vector3();
  const handle = {
    group, parts, anchors: A, type, view, opts: o, dims: { H: D.H, apexY: Math.min(...canals.map(c => c.yApex)), cutZ, yaw, box },
    // world position of a named anchor (or of a local [x, y, z] / Vector3) after the group's transform
    pt(n) { const v = typeof n === 'string' ? A[n] : Array.isArray(n) ? new THREE.Vector3(...n) : n; if (!v) throw Error(`teeth: no anchor "${n}" (have ${Object.keys(A).join(', ')})`); group.updateWorldMatrix(true, false); return world.copy(v).applyMatrix4(group.matrixWorld).clone(); },
    // canal centre-lines for instruments: path.at(u) like the engine's makePath (u = mm from the orifice, in the view x-y plane), z = depth
    canals: canals.map(c => canalPath(c, tv)),
    // cheap per-frame state: { reveal: 0..1 (cracks / fracture lines grow from the top or apex), gp: 0..1 and pulp: 0..1 (fill level from the apex, relief cutaway), rim: 0..1 }
    set(s = {}) {
      if (s.reveal != null) u.uReveal.value = s.reveal >= 1 ? 2 : s.reveal;
      if (s.rim != null) u.uMisc.value.y = s.rim;
      const lo = Math.min(...canals.map(c => c.yApex)) - 0.2, hi = D.H + 1;
      for (const k of ['gp', 'pulp']) if (s[k] != null) llev[k] = s[k] >= 1 ? 99 : lerp(lo, k === 'gp' ? -0.9 : hi, clamp(s[k]));
      sync(); return handle;
    },
    dispose() { group.traverse(m => { if (m.geometry) m.geometry.dispose(); }); group.removeFromParent(); if (parts.glassGroup) parts.glassGroup.removeFromParent(); },
  };
  handle.set({});
  return handle;
}
function canalPath(c, tv) {
  const du = 0.05, pts = []; let u = 0, prev = null;
  for (let y = c.y1; y >= c.yApex - 1e-6; y -= 0.04) { const p = tv(c.cx(y), c.cz(y)), q = { x: p[0], y, z: p[1] }; if (prev) u += Math.hypot(q.x - prev.x, q.y - prev.y); q.u = u; pts.push(q); prev = q; }
  const uEnd = u, at = uu => {
    if (uu <= 0) { const a = pts[0], b = pts[1], L = Math.hypot(b.x - a.x, b.y - a.y), tx = (b.x - a.x) / L, ty = (b.y - a.y) / L; return { x: a.x + tx * uu, y: a.y + ty * uu, z: a.z, tx, ty, nx: -ty, ny: tx, k: 0 }; }
    let lo = 0, hi = pts.length - 1; const uc = Math.min(uu, uEnd); while (hi - lo > 1) { const m = (lo + hi) >> 1; if (pts[m].u <= uc) lo = m; else hi = m; }
    const a = pts[lo], b = pts[hi], L = Math.max(1e-6, b.u - a.u), t = (uc - a.u) / L, i0 = Math.max(0, lo - 6), i1 = Math.min(pts.length - 1, hi + 6), ex = pts[i1].x - pts[i0].x, ey = pts[i1].y - pts[i0].y, el = Math.hypot(ex, ey), tx = ex / el, ty = ey / el;
    return { x: lerp(a.x, b.x, t) + tx * (uu - uc), y: lerp(a.y, b.y, t) + ty * (uu - uc), z: lerp(a.z, b.z, t), tx, ty, nx: -ty, ny: tx, k: 0 };
  };
  return { name: c.name, at, uEnd, uWL: Math.max(0, uEnd - (c.wl - c.yApex)), dir: 1, kap: () => 0, z: pts[pts.length >> 1].z, state: c.state, radius: uu => c.rad(clamp(c.y1 - uu * ((c.y1 - c.yApex) / uEnd), c.yApex, c.y1))[0], du };
}

// ---------------------------------------------------------------- section painter
const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const PAL = Object.fromEntries(Object.entries(COL).map(([k, v]) => [k, rgb(v)]));
const MR = { gold: [0.3, 1], amalgam: [0.5, 0.9], metal: [0.32, 1], ceramic: [0.25, 0], zirconia: [0.3, 0], composite: [0.45, 0], temp: [0.8, 0], mta: [0.9, 0], fiber: [0.5, 0], pfm: [0.25, 0] };
function capMesh(S) {
  const { D, box, cutZ, vt, outer, dentin, chamber, natural0, canals, accessF, les, perfF, perfO, crownK, onlayK, prepF, marginY, onlayF, restK, restF, pulpK, relief, lines, cejY, o, imm } = S;
  const ppm = o.capRes ?? 44, x0 = box[0], x1 = box[3], y0 = box[1], y1 = box[4], W = Math.ceil((x1 - x0) * ppm), H = Math.ceil((y1 - y0) * ppm), tx = 1 / ppm;
  const col = new Uint8Array(W * H * 4), orm = new Uint8Array(W * H * 4), rnd = mulberry32(5), cov = d => clamp(0.5 - d / tx);
  // coarse outside test
  const cs = 6, CW = Math.ceil(W / cs) + 2, CH = Math.ceil(H / cs) + 2, co = new Float32Array(CW * CH);
  const T = (i, j) => { const xv = x0 + (i + 0.5) * tx, y = y0 + (j + 0.5) * tx, p = vt(xv, cutZ); return [p[0], y, p[1]]; };
  for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) { const [x, y, z] = T(i * cs, j * cs); co[i + j * CW] = outer(x, y, z); }
  const pulpC = pulpK ? PAL[pulpK === 'pulp' ? 'pulp' : pulpK === 'necrotic' ? 'necrotic' : 'pulpDeep'] : null;
  // white noise for the faint tubule grain (line integral along the direction away from the pulp)
  const NW = 256, noise = new Float32Array(NW * NW); for (let i = 0; i < NW * NW; i++) noise[i] = rnd();
  const nz = (x, y) => noise[(x & 255) + ((y & 255) << 8)];
  const dp = new Float32Array(W * H).fill(9), inD = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const ci = (i / cs) | 0, cj = (j / cs) | 0; if (Math.min(co[ci + cj * CW], co[ci + 1 + cj * CW], co[ci + (cj + 1) * CW], co[ci + 1 + (cj + 1) * CW]) > 0.45) continue;
    const [x, y, z] = T(i, j), k = (i + j * W) * 4, ot = outer(x, y, z);
    let dn = dentin(x, y, z), yc = y - cejY(x, z), c, r = 0.62, m = 0, hole = 9;
    // hard tissue
    const dPulp = Math.min(chamber(x, y, z), cMin(canals, x, y, z)); dp[i + j * W] = dPulp;
    const dcol = mixc(mixc(PAL.dentin, PAL.dentinDeep, 0.55 * sstep(1.6, 0.0, dPulp)), [246, 232, 196], 0.5 * sstep(0.16, 0.02, dPulp));
    c = mixc(dcol, mixc(mixc(PAL.enamelCut, [226, 222, 208], sstep(1.2, 0, dn)), [250, 248, 240], 0.5 * sstep(0.12, 0.0, -ot)), cov(-dn) * sstep(-0.25, 0.05, yc)); if (dn > 0 && yc > -0.1) r = 0.4; else inD[i + j * W] = 1;
    if (yc < 0.1) c = mixc(c, PAL.cementum, cov(-(ot + lerp(0.07, 0.2, sstep(-3, -12, y)))) * sstep(0.15, -0.15, yc));
    c = mixc(c, mixc(c, [150, 120, 84], 0.5), 0.6 * Math.exp(-(dn * dn) / 0.003) * sstep(-0.3, 0.3, yc));                        // DEJ: a faint line
    for (const l of les) {                                                                   // caries: brown cone in enamel, wider and softer in dentin
      const de = Math.hypot(x - l.p[0], y - l.p[1], z - l.p[2]) - l.re, dd = Math.hypot(x - l.cd[0], y - l.cd[1], z - l.cd[2]) - l.rd;
      if (dn < 0) c = mixc(c, mixc(PAL.lesionSoft, PAL.lesion, sstep(-0.1, -l.rd * 0.75, dd)), sstep(0.12, -0.2, dd) * 0.95); else c = mixc(c, mixc(PAL.lesionSoft, PAL.lesion, sstep(0, -l.re * 0.7, de)), sstep(0.1, -0.12, de) * 0.9);
      if (l.rc) hole = Math.min(hole, Math.hypot(x - l.cc[0], y - l.cc[1], z - l.cc[2]) - l.rc);
    }
    for (const l of lines) {                                                                 // cracks that cross the section
      const nrm = Math.abs(-l.s * S.viewN[0] + l.c * S.viewN[1]); if (nrm > 0.85) continue;
      const rx = x - (l.ax + l.sx * y), rz = z - (l.az + l.sz * y), al = rx * l.c + rz * l.s, pe = Math.abs(-rx * l.s + rz * l.c + (noise[((y * 40) & 255) + 256 * 7] - 0.5) * l.wig * 0.5);
      if (al < 0 || y < l.y0 || y > l.y1) continue; if (l.enOnly && !(dn > 0 && yc > 0)) continue;
      c = mixc(c, rgb(l.col), (1 - sstep(l.w * 0.4, l.w * 0.9, pe)) * l.k);
    }
    // restorations
    const paint = (d, name) => { const a = cov(d); if (a <= 0) return; c = mixc(c, PAL[name === 'pfm' ? 'ceramic' : name], a); if (a > 0.5) { r = MR[name][0]; m = MR[name][1]; } };
    if (crownK) paint(Math.max(marginY(x, z) - y, -prepF(x, y, z)), crownK);
    if (onlayK) paint(onlayF(x, y, z), onlayK);
    // spaces
    const chm = chamber(x, y, z), av = accessF ? Math.min(accessF(x, y, z), chm) : 9;
    if (accessF) { if (restK) paint(Math.max(av, natural0(x, y, z)), restK); else hole = Math.min(hole, av); }
    else if (relief || !pulpK) hole = Math.min(hole, chm); else c = mixc(c, mixc(pulpC, PAL.pulpDeep, pulpK === 'pulp' ? 0.5 * sstep(-0.2, -1.2, chm) : 0), cov(chm));
    if (perfF) { const d = Math.max(perfF(x, y, z), -chm); if (perfO.repair) paint(Math.max(d, natural0(x, y, z) - 0.25), 'mta'); else hole = Math.min(hole, d); }
    for (const cn of canals) {
      if (y > cn.y1 + 0.3 || y < cn.y0) continue; const d = cn.sdf(x, y, z); if (d > 0.15) continue;
      const inRest = accessF && restK && av < 0;
      if (cn.post && y > cn.postY0 && y < cn.postY1) { const pr = cn.post.r * lerp(0.82, 1, clamp((y - cn.postY0) / 6)), dpost = Math.hypot(x - cn.cx(y), z - cn.cz(y)) - pr; if (relief) hole = Math.min(hole, inRest ? 9 : d); else { c = mixc(c, PAL.sealer, cov(d)); paint(dpost, cn.post.kind === 'fiber' ? 'fiber' : 'metal'); } continue; }
      if (inRest) continue;
      if (cn.state === 'natural') { if (!pulpK || relief) hole = Math.min(hole, d); else c = mixc(c, pulpC, cov(d)); }
      else if (cn.state === 'filled' && !relief) { const yT = cn.post ? cn.postY0 : cn.y1 - 0.5, yB = cn.yApex + (obj(o.fill, { short: 0.7 }).short ?? 0.7); if (y < yB - 0.05) hole = Math.min(hole, d); else { c = mixc(c, PAL.sealer, cov(d)); if (y > yB && y < yT) c = mixc(c, PAL.gp, cov(d + 0.05)); r = 0.6; } }
      else if (cn.state === 'filled' && relief && y < cn.yApex + (obj(o.fill, { short: 0.7 }).short ?? 0.7) - 0.1) hole = Math.min(hole, d);
      else hole = Math.min(hole, d);
    }
    // the section is slightly darker next to an open space (contact shadow), and carries a little grain
    if (hole < 9) { const sh = sstep(0.9, 0.0, hole); c = mixc(c, [c[0] * 0.55, c[1] * 0.5, c[2] * 0.5], 0.5 * sh * sh); }
    const solidD = Math.max(ot - 0.045, crownK || onlayK ? -9 : -9, -(hole + 0.03));
    col[k] = c[0]; col[k + 1] = c[1]; col[k + 2] = c[2]; col[k + 3] = 255 * clamp(0.5 - solidD / (tx * 3));
    orm[k] = 255; orm[k + 1] = r * 255; orm[k + 2] = m * 255; orm[k + 3] = 255;
  }
  // faint tubule direction: a soft, low-contrast grain that runs from the pulp to the surface (never drawn as strokes)
  const tub = o.tubules ?? 1;
  if (tub > 0) for (let j = 3; j < H - 3; j++) for (let i = 3; i < W - 3; i++) {
    const q = i + j * W; if (!inD[q] || dp[q] > 8) continue;
    let gx = dp[q + 2] - dp[q - 2], gy = dp[q + 2 * W] - dp[q - 2 * W]; const gl = Math.hypot(gx, gy); if (gl < 1e-5 || gl > 1) continue; gx /= gl; gy /= gl;
    let s = 0; for (let a = -7; a <= 7; a++) s += nz(((i + gx * a * 1.7) * 0.5) | 0, ((j + gy * a * 1.7) * 0.5) | 0);
    const f = 1 + (s / 15 - 0.5) * 0.085 * tub, k = q * 4; col[k] = clamp(col[k] * f, 0, 255); col[k + 1] = clamp(col[k + 1] * f, 0, 255); col[k + 2] = clamp(col[k + 2] * f, 0, 255);
  }
  // bleed colour outwards so the filtered edge never picks up black
  for (let pass = 0; pass < 3; pass++) for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) { const k = (i + j * W) * 4; if (orm[k + 3]) continue; for (const n of [k - 4, k + 4, k - W * 4, k + W * 4]) if (orm[n + 3] === 255 - pass) { col[k] = col[n]; col[k + 1] = col[n + 1]; col[k + 2] = col[n + 2]; orm[k] = 255; orm[k + 1] = orm[n + 1]; orm[k + 2] = orm[n + 2]; orm[k + 3] = 254 - pass; break; } }
  const tex = (data, srgb) => { const t = new THREE.DataTexture(data, W, H, THREE.RGBAFormat); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; };
  const map = tex(col, true), ormT = tex(orm, false);
  const mat = new THREE.MeshPhysicalMaterial({ map, roughnessMap: ormT, metalnessMap: ormT, roughness: 1, metalness: 1, alphaTest: 0.5, clearcoat: 0.1, clearcoatRoughness: 0.4, envMapIntensity: 0.6 });
  const g = new THREE.PlaneGeometry(W * tx, H * tx); g.translate(x0 + (W * tx) / 2, y0 + (H * tx) / 2, cutZ - 0.004);
  return new THREE.Mesh(g, mat);
}
function cMin(canals, x, y, z) { let d = 9; for (const c of canals) d = Math.min(d, c.sdf(x, y, z)); return d; }

// convenience builders
export const mandMolar = (rig, o = {}) => tooth(rig, { ...o, type: 'mandMolar' });
export const maxMolar = (rig, o = {}) => tooth(rig, { ...o, type: 'maxMolar' });
export const premolar = (rig, o = {}) => tooth(rig, { ...o, type: 'premolar' });
export const incisor = (rig, o = {}) => tooth(rig, { ...o, type: 'incisor' });
export const molar = mandMolar;
export { COL as colors };

// ---------------------------------------------------------------- axial slice of a root (cross-section view)
/**
 * A short slab of root seen on its cut face: cementum rim, dentin, canal(s). See PARTS.md.
 * o: { shape: 'oval' | 'round' | 'kidney', a, b (half-widths mm: mesio-distal, facio-lingual), h (slab height),
 *      canals: 'natural' | 'empty' | 'shaped' | 'filled', n (1 or 2 canals), isthmus, vrf: true | { side: 'both'|'facial'|'lingual', gap },
 *      crack (incomplete: stops in dentin), pulp: 'necrotic' | false, tilt (rad, default 1.0: face turned up to the camera), pos, scale, capRes }
 * Returns { group, parts, anchors, pt(name) }. Local frame before the tilt: face in the x-z plane at y = 0, +z facial.
 */
export function rootSlice(rig, o = {}) {
  const shape = o.shape || 'oval', a = o.a ?? (shape === 'round' ? 2.6 : shape === 'kidney' ? 2.3 : 2.2), b = o.b ?? (shape === 'round' ? 2.6 : shape === 'kidney' ? 4.3 : 3.4), h = o.h ?? 2.4, nC = o.n ?? (shape === 'kidney' ? 2 : 1);
  const state = o.canals || 'natural', en = shape === 'round' ? 2 : 2.3;
  const out = (x, z) => { let ax = a; if (shape === 'kidney' && x > 0) ax = a * (1 - 0.3 * Math.exp(-((z / b) * (z / b)) * 7)); const rad = Math.hypot(x, z); if (rad < 1e-6) return -Math.min(ax, b); const rho = Math.pow(Math.pow(Math.abs(x) / ax, en) + Math.pow(Math.abs(z) / b, en), 1 / en); return rad - rad / rho; };
  const cz = nC === 2 ? [b * 0.42, -b * 0.42] : [0], big = state === 'shaped' || state === 'filled';
  const cr = nC === 2 ? [big ? 0.5 : 0.36, big ? 0.5 : 0.36] : [big ? 0.62 : 0.5], cfl = nC === 2 ? 1.15 : big ? 1.25 : shape === 'round' ? 1.1 : 1.9;
  const can = (x, z) => { let d = 9; cz.forEach((c, i) => { d = Math.min(d, (Math.hypot(x / cr[i], (z - c) / (cr[i] * cfl)) - 1) * cr[i]); }); return d; };
  const gpD = (x, z) => { let d = 9; cz.forEach((c, i) => { d = Math.min(d, Math.hypot(x, z - c) - (cr[i] - 0.07)); }); return d; };
  const isth = nC === 2 && o.isthmus !== false ? (x, z) => Math.max(Math.abs(x) - 0.07, Math.abs(z) - cz[0]) : null;
  const vr = o.vrf ? obj(o.vrf === true ? {} : o.vrf, { side: 'both', gap: 0.09 }) : null, ck = o.crack ? obj(o.crack === true ? {} : o.crack, { side: 'facial', len: 0.55 }) : null;
  const ppm = o.capRes ?? 60, R = Math.max(a, b) + 0.25, W = Math.ceil(2 * R * ppm), tx = 1 / ppm, col = new Uint8Array(W * W * 4), cov = d => clamp(0.5 - d / tx), rnd = mulberry32(9), NW = 256, noise = new Float32Array(NW * NW);
  for (let i = 0; i < NW * NW; i++) noise[i] = rnd();
  const pulpC = o.pulp === false ? null : o.pulp === 'necrotic' ? PAL.necrotic : PAL.pulp, wig = z => (noise[(Math.abs(z) * 55) & 255] - 0.5) * 0.14 + (noise[((Math.abs(z) * 9) & 255) + 256] - 0.5) * 0.2;
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) {
    const x = -R + (i + 0.5) * tx, z = -R + (j + 0.5) * tx, k = (i + j * W) * 4, od = out(x, z); if (od > 0.2) continue;
    const dc = can(x, z);
    let c = mixc(mixc(PAL.dentin, PAL.dentinDeep, 0.5 * sstep(1.4, 0, dc)), [246, 232, 196], 0.45 * sstep(0.14, 0.02, dc));
    // faint radial grain away from the nearest canal
    { const zc = cz.reduce((m, q) => (Math.abs(z - q) < Math.abs(z - m) ? q : m), cz[0]), ang = Math.atan2(z - zc, x), rr = Math.hypot(x, z - zc); let s = 0; for (let q = -3; q <= 3; q++) s += noise[((ang * 46) & 255) + ((((rr + q * 0.07) * 7) & 255) << 8)]; const f = 1 + (s / 7 - 0.5) * 0.07 * (o.tubules ?? 1); c = [c[0] * f, c[1] * f, c[2] * f]; }
    c = mixc(c, PAL.cementum, cov(-(od + 0.16)));
    if (isth) c = mixc(c, state === 'filled' ? PAL.sealer : pulpC || [60, 40, 34], cov(isth(x, z)) * 0.9);
    if (state === 'filled') { c = mixc(c, PAL.sealer, cov(dc)); c = mixc(c, PAL.gp, cov(gpD(x, z))); }
    else if (state === 'natural' && pulpC) c = mixc(c, mixc(pulpC, PAL.pulpDeep, o.pulp === 'necrotic' ? 0 : 0.45 * sstep(0, -0.3, dc)), cov(dc));
    else { const dep = sstep(0, -0.35, dc); c = mixc(c, mixc([120, 92, 62], [26, 16, 12], dep), cov(dc)); }
    for (const [q, full] of [[vr, true], [ck, false]]) if (q) for (const sd of q.side === 'both' ? [1, -1] : [q.side === 'lingual' ? -1 : 1]) {
      const z0 = sd > 0 ? cz[0] : cz[cz.length - 1], along = (z - z0) * sd, edge = b - Math.abs(z0), lim = full ? 99 : edge * q.len; if (along < 0 || along > lim || (dc < 0 && state !== 'filled')) continue;
      const w = (full ? q.gap : 0.05) * (full ? 1 : 1 - along / lim * 0.7), pe = Math.abs(x - wig(z) * sstep(0, 0.5, along)); c = mixc(c, [30, 18, 14], (1 - sstep(w * 0.5, w, pe)) * 0.95);
    }
    if (od > -0.05) c = mixc(c, [250, 244, 226], 0.25);
    col[k] = clamp(c[0], 0, 255); col[k + 1] = clamp(c[1], 0, 255); col[k + 2] = clamp(c[2], 0, 255); col[k + 3] = 255;
  }
  const map = new THREE.DataTexture(col, W, W, THREE.RGBAFormat); map.colorSpace = THREE.SRGBColorSpace; map.magFilter = THREE.LinearFilter; map.minFilter = THREE.LinearMipmapLinearFilter; map.generateMipmaps = true; map.anisotropy = 4; map.needsUpdate = true;
  // geometry: rim found by bisection along each direction, top fan with texture coordinates, side wall
  const seg = 96, rim = []; for (let k = 0; k < seg; k++) { const t = (k / seg) * Math.PI * 2, cx = Math.cos(t), sz = Math.sin(t); let lo = 0, hi = R + 1; for (let q = 0; q < 22; q++) { const m = (lo + hi) / 2; if (out(cx * m, sz * m) < 0) lo = m; else hi = m; } rim.push([cx * lo, sz * lo]); }
  const tp = [0, 0, 0], tu = [0.5, 0.5], ti = []; rim.forEach(([x, z], k) => { tp.push(x, 0, z); tu.push((x + R) / (2 * R), (z + R) / (2 * R)); ti.push(0, 1 + ((k + 1) % seg), 1 + k); });
  const gt = new THREE.BufferGeometry(); gt.setAttribute('position', new THREE.BufferAttribute(new Float32Array(tp), 3)); gt.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(tu), 2)); gt.setIndex(ti); gt.computeVertexNormals();
  const sp = [], si = [], taper = o.taper ?? 0.94; rim.forEach(([x, z]) => { sp.push(x, 0, z, x * taper, -h, z * taper); }); for (let k = 0; k < seg; k++) { const p = k * 2, q = ((k + 1) % seg) * 2; si.push(p, q, p + 1, q, q + 1, p + 1); }
  const gs = new THREE.BufferGeometry(); gs.setAttribute('position', new THREE.BufferAttribute(new Float32Array(sp), 3)); gs.setIndex(si); gs.computeVertexNormals();
  const group = new THREE.Group(), tilt = new THREE.Group(); group.name = 'rootSlice'; group.add(tilt);
  const face = new THREE.Mesh(gt, new THREE.MeshPhysicalMaterial({ map, roughness: 0.62, clearcoat: 0.12, clearcoatRoughness: 0.4, envMapIntensity: 0.7 })), side = new THREE.Mesh(gs, phys(COL.cementum, { roughness: 0.7, envMapIntensity: 0.8 }));
  tilt.add(face, side); const parts = { face, side };
  tilt.rotation.x = o.tilt ?? 1.0; if (o.pos) group.position.set(...o.pos); if (o.scale) group.scale.setScalar(o.scale); if (o.spin) tilt.rotation.z = o.spin;
  rig.add(group);
  const A = { centre: new THREE.Vector3(0, 0, 0), facial: new THREE.Vector3(0, 0, b), lingual: new THREE.Vector3(0, 0, -b), mesial: new THREE.Vector3(-a, 0, 0), distal: new THREE.Vector3(a, 0, 0) }; cz.forEach((c, i) => { A['canal' + (i || '')] = new THREE.Vector3(0, 0, c); });
  return { group, tilt, parts, anchors: A, dims: { a, b, h }, pt(n) { const v = typeof n === 'string' ? A[n] : n; if (!v) throw Error(`teeth.rootSlice: no anchor "${n}"`); group.updateWorldMatrix(true, true); return v.clone().applyMatrix4(tilt.matrixWorld); } };
}
