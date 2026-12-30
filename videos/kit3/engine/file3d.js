// 3D NiTi rotary file in a canal (three.js). Geometry is rebuilt every frame from a parametric model so the
// file can rotate, bend along any canal path, twist under torsion and separate.
import * as THREE from 'three';
import { clamp, lerp, mulberry32 } from './core.js';

const sm = x => { const t = clamp(x); return t * t * (3 - 2 * t); };

// ---- Canal centre-line: straight lead-in, smooth circular arc, straight tail. u = arc length from the orifice.
export function makePath({ lead = 6, R = 5, angle = 60, blend = 1.4, tail = 5, dir = 1, pre = 16, du = 0.01 } = {}) {
  const kmax = angle > 0 ? 1 / R : 0, ang = (angle * Math.PI) / 180;
  const hold = kmax ? Math.max(0, ang / kmax - blend) : 0;
  const u1 = lead, u2 = u1 + blend, u3 = u2 + hold, u4 = u3 + blend, uEnd = u4 + tail;
  const kap = u => (u < u1 ? 0 : u < u2 ? kmax * sm((u - u1) / blend) : u < u3 ? kmax : u < u4 ? kmax * (1 - sm((u - u3) / blend)) : 0);
  const n = Math.ceil((uEnd + pre) / du) + 2, X = new Float64Array(n), Y = new Float64Array(n), P = new Float64Array(n);
  let psi = 0, x = 0, y = pre;
  for (let i = 0; i < n; i++) {
    const u = -pre + i * du; X[i] = x; Y[i] = y; P[i] = psi;
    const k = kap(u + du / 2), pm = psi + (k * du) / 2;
    x += dir * Math.sin(pm) * du; y -= Math.cos(pm) * du; psi += k * du;
  }
  const at = u => {
    const f = clamp((u + pre) / du, 0, n - 1.001), i = Math.floor(f), t = f - i, ps = lerp(P[i], P[i + 1], t);
    let px = lerp(X[i], X[i + 1], t), py = lerp(Y[i], Y[i + 1], t);
    const tx = dir * Math.sin(ps), ty = -Math.cos(ps);
    if (u < -pre) { px += tx * (u + pre); py += ty * (u + pre); }
    return { x: px, y: py, tx, ty, nx: -ty, ny: tx, psi: ps, k: kap(u) };
  };
  return { at, kap, dir, u1, u2, u3, u4, uEnd, uMid: (u1 + u4) / 2, kmax, R, angle };
}

// ---- File profile (mm). s = distance from the tip.
export const FILE = { flutes: 16, len: 27, tipD: 0.25, taper: 0.06, shankR: 0.5 };
export function fileRadius(s, f = FILE) {
  const tip = Math.sqrt(1 - Math.pow(1 - Math.min(s / 0.28, 1), 2));
  const fl = f.tipD / 2 + (f.taper / 2) * Math.min(s, f.flutes);
  const r = lerp(fl, f.shankR, sm((s - f.flutes) / 1.6));
  return Math.max(0.004, r * (0.25 + 0.75 * tip));
}
const triBlend = (s, f = FILE) => sm(s / 0.5) * (1 - sm((s - f.flutes + 0.3) / 1.4));
const PITCH_A = 1.5, PITCH_B = 0.17;                       // pitch(s) = A + B·s  (mm per full turn)
export const helixAngle = s => ((2 * Math.PI) / PITCH_B) * Math.log((PITCH_A + PITCH_B * s) / PITCH_A);

function ringAngles(nC) {
  const a = new Float32Array(nC), per = nC / 3;
  for (let k = 0; k < nC; k++) {
    const j = Math.floor(k / per), f = (k - j * per) / per;
    a[k] = ((2 * Math.PI) / 3) * (j + f - (0.72 * Math.sin(2 * Math.PI * f)) / (2 * Math.PI));
  }
  return a;
}
const triShape = phi => {
  const m = ((phi % (2.0943951)) + 2.0943951) % 2.0943951;
  return 0.5 / Math.cos(m - 1.04719755);
};

function grindTexture() {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 512;
  const c = cv.getContext('2d'), r = mulberry32(7);
  c.fillStyle = '#808080'; c.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 900; i++) {
    const y = r() * 512, v = 128 + (r() - 0.5) * 150, h = 0.6 + r() * 1.8;
    c.globalAlpha = 0.25 + r() * 0.5; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(0, y, 256, h);
  }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}

export class FilePart {
  constructor({ nS = 560, nC = 60, capA = false, capB = false } = {}) {
    this.nS = nS; this.nC = nC; this.ang = ringAngles(nC);
    const nv = nS * nC + (capA ? nC + 1 : 0) + (capB ? nC + 1 : 0);
    this.pos = new Float32Array(nv * 3); this.strain = new Float32Array(nv); this.uv = new Float32Array(nv * 2);
    const idx = [];
    for (let i = 0; i < nS - 1; i++) for (let k = 0; k < nC; k++) {
      const a = i * nC + k, b = i * nC + ((k + 1) % nC), c = a + nC, d = b + nC;
      idx.push(a, c, b, b, c, d);
    }
    let base = nS * nC; this.capA = capA ? base : -1;
    if (capA) { for (let k = 0; k < nC; k++) idx.push(base + nC, base + ((k + 1) % nC), base + k); base += nC + 1; }
    this.capB = capB ? base : -1;
    if (capB) { for (let k = 0; k < nC; k++) idx.push(base + nC, base + k, base + ((k + 1) % nC)); }
    const g = (this.geo = new THREE.BufferGeometry());
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    g.setAttribute('strain', new THREE.BufferAttribute(this.strain, 1));
    g.setAttribute('uv', new THREE.BufferAttribute(this.uv, 2));
    g.setIndex(idx);
    const nBody = (nS - 1) * nC * 6; g.addGroup(0, nBody, 0); if (idx.length > nBody) g.addGroup(nBody, idx.length - nBody, 1);
  }
  // o: { path, uTip, sA, sB, rot, twist(s)->rad, strainFn(s, xN, r)->number }
  update(o) {
    const { nS, nC, ang, pos, strain, uv } = this, { path, uTip } = o;
    const sA = o.sA ?? 0, sB = o.sB ?? FILE.len, rot = o.rot ?? 0, dir = path.dir;
    const ring = (s, off) => {
      const u = uTip - s, c = path.at(u), R = fileRadius(s), tb = triBlend(s);
      const th = -helixAngle(Math.min(s, FILE.flutes + 1.4)) + rot + (o.twist ? o.twist(s) : 0);
      for (let k = 0; k < nC; k++) {
        const rho = R * (1 - tb * 0.86 * (1 - triShape(ang[k]))), a = ang[k] + th;
        const xn = rho * Math.cos(a), xb = rho * Math.sin(a), j = off + k;
        pos[j * 3] = c.x + xn * c.nx; pos[j * 3 + 1] = c.y + xn * c.ny; pos[j * 3 + 2] = xb;
        strain[j] = o.strainFn ? o.strainFn(s, xn * dir, rho, c.k) : -c.k * xn * dir;
        uv[j * 2] = k / nC; uv[j * 2 + 1] = s * 0.55;
      }
      return c;
    };
    for (let i = 0; i < nS; i++) ring(lerp(sA, sB, i / (nS - 1)), i * nC);
    const cap = (base, s) => {
      if (base < 0) return;
      const c = ring(s, base), j = base + nC;
      pos[j * 3] = c.x; pos[j * 3 + 1] = c.y; pos[j * 3 + 2] = 0; strain[j] = 0; uv[j * 2] = 0.5; uv[j * 2 + 1] = s * 0.55;
    };
    cap(this.capA, sA); cap(this.capB, sB);
    const g = this.geo; g.attributes.position.needsUpdate = true; g.attributes.strain.needsUpdate = true; g.attributes.uv.needsUpdate = true;
    g.computeVertexNormals(); g.computeBoundingSphere();
  }
}
// World position of a point on the file surface (for markers and callouts).
export function surfacePoint({ path, uTip, s, rot = 0, twist, corner = 0, lift = 1 }) {
  const c = path.at(uTip - s), R = fileRadius(s) * lift;
  const a = (corner * 2 * Math.PI) / 3 - helixAngle(Math.min(s, FILE.flutes + 1.4)) + rot + (twist ? twist(s) : 0);
  const xn = R * Math.cos(a), xb = R * Math.sin(a);
  return { p: new THREE.Vector3(c.x + xn * c.nx, c.y + xn * c.ny, xb), xn: xn * path.dir, k: c.k, r: R };
}

export function fileMaterial() {
  const tex = grindTexture();
  const m = new THREE.MeshStandardMaterial({ color: 0xc3cad4, metalness: 1, roughness: 0.25, bumpMap: tex, bumpScale: 0.7, roughnessMap: null, envMapIntensity: 1.0 });
  m.userData.u = { uTen: { value: new THREE.Color('#FF7A45') }, uComp: { value: new THREE.Color('#4DA3FF') }, uGlow: { value: 0 }, uS0: { value: 0.006 }, uS1: { value: 0.05 }, uRim: { value: new THREE.Color(0.1, 0.2, 0.42) } };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, m.userData.u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float strain; varying float vStrain;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvStrain = strain;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vStrain; uniform vec3 uTen; uniform vec3 uComp; uniform float uGlow, uS0, uS1; uniform vec3 uRim;')
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat sAmt = smoothstep(uS0, uS1, abs(vStrain)) * uGlow; vec3 sCol = vStrain > 0.0 ? uTen : uComp; diffuseColor.rgb = mix(diffuseColor.rgb, sCol, sAmt * 0.9);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += sCol * sAmt * 1.1; float rimF = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 3.0); totalEmissiveRadiance += uRim * rimF;');
  };
  return m;
}
export function fractureMaterial() {
  return new THREE.MeshStandardMaterial({ color: 0x9aa3b0, metalness: 0.9, roughness: 0.78, envMapIntensity: 0.8 });
}

// Translucent tube with a Fresnel rim: canal lumen and root surface.
export function fresnelMaterial({ color = '#9CC4FF', power = 2.2, alpha = 0.55, base = 0.03 } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uPower: { value: power }, uAlpha: { value: alpha }, uBase: { value: base } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform vec3 uColor; uniform float uPower, uAlpha, uBase; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), uPower); float a = (uBase + f) * uAlpha; gl_FragColor = vec4(uColor * a, a); }',
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
  });
}
export function tubeGeometry(path, uA, uB, radiusFn, { nS = 260, nC = 48, squashZ = 1 } = {}) {
  const pos = new Float32Array(nS * nC * 3), idx = [];
  for (let i = 0; i < nS; i++) {
    const u = lerp(uA, uB, i / (nS - 1)), c = path.at(u), r = radiusFn(u);
    for (let k = 0; k < nC; k++) {
      const a = (k / nC) * 2 * Math.PI, j = (i * nC + k) * 3;
      pos[j] = c.x + r * Math.cos(a) * c.nx; pos[j + 1] = c.y + r * Math.cos(a) * c.ny; pos[j + 2] = r * Math.sin(a) * squashZ;
    }
  }
  for (let i = 0; i < nS - 1; i++) for (let k = 0; k < nC; k++) { const a = i * nC + k, b = i * nC + ((k + 1) % nC); idx.push(a, a + nC, b, b, a + nC, b + nC); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

// Studio lighting for the metal: soft box overhead, tall cool and warm strips, a teal bounce and two cards.
function studioEnv(renderer) {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.BoxGeometry(80, 80, 80), new THREE.MeshBasicMaterial({ color: 0x1b2331, side: THREE.BackSide })));
  const card = (w, h, d, color, k, pos) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k) })); m.position.set(...pos); s.add(m); };
  card(26, 0.5, 16, '#ffffff', 7, [0, 30, 6]);
  card(0.5, 46, 3.4, '#b9d4ff', 15, [-32, 0, 10]);
  card(0.5, 46, 2.0, '#fff0da', 12, [32, 0, -6]);
  card(0.5, 30, 1.2, '#ffffff', 18, [-20, 4, 30]);
  card(18, 0.4, 3, '#58e0d0', 4.5, [8, -30, 12]);
  card(10, 10, 0.4, '#ffffff', 5, [-12, 10, 34]);
  card(3, 16, 0.4, '#7aa6ff', 9, [18, -8, -34]);
  const pm = new THREE.PMREMGenerator(renderer), tex = pm.fromScene(s, 0.015).texture; pm.dispose(); return tex;
}

// ---- Camera: 26° lens. PPM = px per mm × camera distance for a 1920 px tall frame.
export const PPM = 4158.3;
// Put world point (wx, wy, z=0) at screen pixel (sx, sy) at a scale of ppm px per mm.
// o: az = orbit about the vertical axis (rad), el = elevation (fraction of distance), roll = in-plane rotation,
//    sh = shake amplitude in mm (seeded by o.frame).
export function aim(st, wx, wy, sx, sy, ppm, o = {}) {
  const { az = 0, el = 0.05, roll = 0, sh = 0, frame = 0 } = o, z = (PPM * (st.H / 1920)) / ppm;
  const rx = Math.cos(roll), ry = -Math.sin(roll), ux = Math.sin(roll), uy = Math.cos(roll), a = (sx - st.W / 2) / ppm, b = (st.H / 2 - sy) / ppm;
  const tx = wx - (rx * a + ux * b), ty = wy - (ry * a + uy * b);
  const h1 = Math.sin(frame * 3.1 * 127.1 + 311.7) * 43758.5453123, h2 = Math.sin(frame * 7.7 * 127.1 + 311.7) * 43758.5453123;
  st.look(tx + Math.sin(az) * z + (h1 - Math.floor(h1) - 0.5) * sh, ty + el * z + (h2 - Math.floor(h2) - 0.5) * sh, Math.cos(az) * z, tx, ty, 0, roll);
}

// One WebGL context for the whole film. Content is organised in rigs. A rig has two THREE.Groups:
//   rig.solid  opaque things (metal, teeth, bone, instruments): re-rendered every frame, optional motion blur
//   rig.glass  see-through shells (canal lumen, root surface, enamel shell): rendered once per camera pose, cached,
//              and laid over the solids as a 2D layer
// (rig.file and rig.tubes are the original names of the same two groups.)
// Everything in the scene is lit by the same studio environment and the two directional lights (st.key, st.rim).
export class Stage3D {
  constructor(W, H) {
    this.W = W; this.H = H;
    const cv = (this.canvas = document.createElement('canvas')); cv.width = W; cv.height = H;
    const r = (this.renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true }));
    r.setPixelRatio(1); r.setSize(W, H, false); r.setClearColor(0x000000, 0);
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 0.8; r.outputColorSpace = THREE.SRGBColorSpace;
    this.scene = new THREE.Scene();
    this.env = this.scene.environment = studioEnv(r); this.envSpin = 0.16;
    this.camera = new THREE.PerspectiveCamera(26, W / H, 0.5, 400);
    const key = (this.key = new THREE.DirectionalLight(0xffffff, 1.0)); key.position.set(-6, 10, 14); this.scene.add(key);
    const rim = (this.rim = new THREE.DirectionalLight(0x9fc4ff, 1.1)); rim.position.set(10, -4, -8); this.scene.add(rim);
    const mk = () => { const c = new OffscreenCanvas(W, H); return { c, x: c.getContext('2d'), key: null }; };
    this.tubeL = mk(); this.fileL = mk();
    this.small = new OffscreenCanvas(W / 4, H / 4); this.sctx = this.small.getContext('2d');
    this.rigs = []; this._v = new THREE.Vector3();
  }
  // New rig. rig.add(object3D, 'solid' | 'glass') or use rig.solid.add(...) / rig.glass.add(...).
  rig(name = '') {
    const g = { name, file: new THREE.Group(), tubes: new THREE.Group(), id: this.rigs.length };
    g.solid = g.file; g.glass = g.tubes;
    g.add = (obj, layer = 'solid') => { (layer === 'glass' ? g.tubes : g.file).add(obj); if (layer === 'glass') this.tubeL.key = null; return obj; };
    g.file.visible = g.tubes.visible = false; this.scene.add(g.file, g.tubes); this.rigs.push(g); return g;
  }
  look(px, py, pz, tx, ty, tz, roll = 0, fov = 26) {
    const c = this.camera; c.fov = fov; c.position.set(px, py, pz); c.up.set(Math.sin(roll), Math.cos(roll), 0); c.lookAt(tx, ty, tz);
    c.updateProjectionMatrix(); c.updateMatrixWorld();
  }
  aim(wx, wy, sx, sy, ppm, o) { aim(this, wx, wy, sx, sy, ppm, o); return this; }
  // World point (mm) → [x, y] in frame pixels for the current camera. Accepts a Vector3, an [x,y,z] array or x, y, z.
  project(v, y, z) {
    const q = this._v; if (typeof v === 'number') q.set(v, y ?? 0, z ?? 0); else if (Array.isArray(v)) q.set(v[0], v[1], v[2] ?? 0); else q.copy(v);
    q.project(this.camera); return [(q.x * 0.5 + 0.5) * this.W, (-q.y * 0.5 + 0.5) * this.H];
  }
  // px per mm at depth z = 0 for the current camera (for sizing 2D overlays).
  pxPerUnit() { const c = this.camera, d = Math.hypot(c.position.x, c.position.y, c.position.z); return this.H / (2 * d * Math.tan((c.fov * Math.PI) / 360)); }
  _show(rigs, file, tubes) { for (const g of this.rigs) { const on = rigs.includes(g); g.file.visible = on && file; g.tubes.visible = on && tubes; } }
  _copy(L) { L.x.globalCompositeOperation = 'copy'; L.x.globalAlpha = 1; L.x.drawImage(this.canvas, 0, 0); }
  // Render a rig (or an array of rigs) with the current camera and composite it into ctx.
  // update(t) is called before each sub-frame: move, deform and show/hide your objects there.
  // o: { samples, shutter   motion blur: sub-frames spread over `shutter` seconds (use 3-4 only around fast motion)
  //      bloom              glow of the 3D layer (0.15-0.35)
  //      alpha              opacity of the whole 3D layer
  //      glass (=tubes)     draw the cached glass layer over the solids (default true), glassAlpha (=tubeAlpha)
  //      glassKey           change it when the glass geometry or materials changed, to refresh the cache
  //      solidKey (=fileKey) set it while the solids do not move: the solid layer is then cached as well
  //      exposure, envIntensity, envAngle   tone-mapping exposure (0.8), environment strength (1), fixed environment angle
  //      key, rim           intensity of the white key light (1.0) and the blue rim light (1.1)
  //      under              true: glass is drawn UNDER the solids instead of over them }
  draw(ctx, rig, t, update, o = {}) {
    const rigs = Array.isArray(rig) ? rig : [rig], rid = rigs.map(g => g.id).join('+');
    const { samples = 1, shutter = 1 / 120, alpha = 1, bloom = 0.22, exposure = 0.8, envIntensity = 1, key = 1.0, rim = 1.1, under = false } = o;
    const tubes = o.glass ?? o.tubes ?? true, tubeAlpha = o.glassAlpha ?? o.tubeAlpha ?? 1, fileKey = o.solidKey ?? o.fileKey, tubesKey = o.glassKey ?? o.tubesKey;
    const envA = o.envAngle ?? 0.9 + Math.sin(t * this.envSpin) * 0.55 + t * 0.02; this.scene.environmentRotation.set(0, envA, 0);
    this.renderer.toneMappingExposure = exposure; this.scene.environmentIntensity = envIntensity; this.key.intensity = key; this.rim.intensity = rim;
    const camKey = Array.from(this.camera.matrixWorld.elements).map(v => v.toFixed(4)).join(',') + '|' + this.camera.fov + '|' + exposure + '|' + envIntensity + '|' + key + '|' + rim;
    if (tubes) {
      const k = rid + '|' + camKey + '|' + (tubesKey ?? '');
      if (this.tubeL.key !== k) { if (update && tubesKey != null) update(t); this._show(rigs, false, true); this.renderer.render(this.scene, this.camera); this._copy(this.tubeL); this.tubeL.key = k; }
    }
    const src = this.fileL.c;
    const fk = fileKey != null ? rid + '|' + camKey + '|' + fileKey + '|' + envA.toFixed(3) : null;
    if (fk === null || this.fileL.key !== fk) {
      this._show(rigs, true, false);
      if (samples <= 1) { if (update) update(t); this.renderer.render(this.scene, this.camera); this._copy(this.fileL); }
      else {
        const a = this.fileL.x; a.globalCompositeOperation = 'copy'; a.globalAlpha = 1 / samples;
        for (let i = 0; i < samples; i++) {
          if (update) update(t + ((i + 0.5) / samples - 0.5) * shutter); this.renderer.render(this.scene, this.camera);
          a.drawImage(this.canvas, 0, 0); a.globalCompositeOperation = 'lighter';
        }
      }
      this.fileL.key = fk;
    }
    ctx.save(); ctx.globalAlpha *= alpha; const a0 = ctx.globalAlpha;
    if (tubes && under) { ctx.globalAlpha = a0 * tubeAlpha; ctx.drawImage(this.tubeL.c, 0, 0); ctx.globalAlpha = a0; }
    ctx.drawImage(src, 0, 0);
    if (bloom > 0) {
      const s = this.sctx; s.globalCompositeOperation = 'copy'; s.filter = 'blur(5px)'; s.drawImage(src, 0, 0, this.W / 4, this.H / 4); s.filter = 'none';
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= bloom; ctx.drawImage(this.small, 0, 0, this.W, this.H); ctx.restore();
    }
    if (tubes && !under) { ctx.globalAlpha = a0 * tubeAlpha; ctx.drawImage(this.tubeL.c, 0, 0); }
    ctx.restore();
  }
}
// Lighting presets for st.draw(): spread one into the options. `metal` is the look of the original reel; `tissue`
// keeps pale matte materials (enamel, dentin, bone, gutta-percha) from washing out to white.
export const LIGHT = { metal: { exposure: 0.8, envIntensity: 1, key: 1.0, rim: 1.1 }, tissue: { exposure: 0.8, envIntensity: 0.55, key: 0.45, rim: 1.1 } };
// The one shared stage (one WebGL context per page). Every library and scene should use this, not `new Stage3D`.
let shared = null;
export function stage3d(W = 1080, H = 1920) { return shared || (shared = new Stage3D(W, H)); }
export { THREE };
