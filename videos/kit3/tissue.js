// kit3/tissue.js: what surrounds the tooth, and how it looks on a scan.
//   jaw(rig, o)            a sectioned block of alveolar bone with teeth in a row: trabecular cut face with marrow spaces,
//                          cortical crest, lamina dura, ONE smooth periodontal-ligament band, coral gingiva with sulcus,
//                          optional maxillary sinus floor or inferior alveolar canal. Stand-in teeth are built in, or a
//                          tooth can be left out as a hole for a 3D tooth from teeth.js.
//   lesion(rig, jaw, o)    periapical lesion at a root apex: update({ size, was }) grows it or heals it
//   sinusTract(rig, jaw,o) draining tract from a lesion to a parulis on the gingiva: update({ p })
//   scan(jaw, o)           the same geometry as a periapical radiograph ('pa') or a blue CBCT slice ('cbct'): draw(ctx, ...)
//   row(kinds, o)          tooth list with x positions so that the crowns touch
// Units are millimetres. Local frame of a jaw: x along the arch (mesial −x for the default row), y = 0 at the
// cemento-enamel junction, crowns toward +y, the cut face is the plane z = 0 and faces the viewer.
// arch: 'maxilla' turns the whole block by 180° (crowns down, sinus on top). Use handle.pt(x, y) / anchors for tags.
import { THREE, LIGHT } from './engine/file3d.js';
import { C, clamp, lerp, mulberry32, hexToRgb, smooth } from './engine/core.js';

export const LIGHTS = { ...LIGHT.tissue };                       // spread into st.draw(...) options
const V3 = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const sm01 = (a, b, x) => smooth(a, b, x);

// ------------------------------------------------------------------------------------------------ tooth shapes (2D, mm)
// MD = mesio-distal. Proportions from standard dental anatomy tables (crown height / MD width / root length).
export const KINDS = {
  molar:    { crownH: 7.5, crownW: 10.8, cervW: 8.8, trunk: 3.6, enamel: 1.35, top: 'cusps', fossa: 1.35, depth: 5.0,
              roots: [{ x: -2.75, len: 13.4, r: 1.72, lean: -0.75, bend: 1.25 }, { x: 2.75, len: 12.6, r: 1.6, lean: 0.55, bend: -0.1 }] },
  premolar: { crownH: 8.0, crownW: 7.2, cervW: 5.0, trunk: 0, enamel: 1.4, top: 'cusps', fossa: 0.9, depth: 4.0,
              roots: [{ x: 0, len: 14.4, r: 2.5, lean: 0, bend: 0.7 }] },
  canine:   { crownH: 10.6, crownW: 7.0, cervW: 5.4, trunk: 0, enamel: 1.2, top: 'point', depth: 3.8,
              roots: [{ x: 0, len: 16.2, r: 2.7, lean: 0, bend: 0.6 }] },
  incisor:  { crownH: 9.6, crownW: 6.0, cervW: 4.4, trunk: 0, enamel: 1.0, top: 'edge', depth: 3.2,
              roots: [{ x: 0, len: 12.8, r: 2.2, lean: 0, bend: 0.4 }] },
};
// Tooth list with x positions so that neighbouring crowns touch. kinds: ['premolar', 'molar', {kind:'molar', fill:true}]
export function row(kinds, { gap = 0.05, center = null } = {}) {
  const L = kinds.map(k => (typeof k === 'string' ? { kind: k } : { ...k }));
  let x = 0; for (const t of L) { const w = t.crownW ?? KINDS[t.kind || 'molar'].crownW; t.x = x + w / 2; x += w + gap; }
  const c = center == null ? x / 2 : L[center].x; for (const t of L) t.x -= c;
  return L;
}
function catmull(P, n = 8) {                                      // open uniform Catmull-Rom through P
  const out = [], q = i => P[clamp(i, 0, P.length - 1)];
  for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < n; k++) {
    const t = k / n, a = q(i - 1), b = q(i), c = q(i + 1), d = q(i + 2), t2 = t * t, t3 = t2 * t;
    out.push([0.5 * (2 * b[0] + (c[0] - a[0]) * t + (2 * a[0] - 5 * b[0] + 4 * c[0] - d[0]) * t2 + (3 * b[0] - a[0] - 3 * c[0] + d[0]) * t3),
              0.5 * (2 * b[1] + (c[1] - a[1]) * t + (2 * a[1] - 5 * b[1] + 4 * c[1] - d[1]) * t2 + (3 * b[1] - a[1] - 3 * c[1] + d[1]) * t3)]);
  }
  out.push(P[P.length - 1]); return out;
}
const poly = (pts, close = true) => { const p = new Path2D(); pts.forEach((q, i) => (i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]))); if (close) p.closePath(); return p; };
function blob(pts) {                                              // closed smooth curve through the edge mid-points
  const p = new Path2D(), n = pts.length, m = i => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
  const s = m(n - 1); p.moveTo(s[0], s[1]);
  for (let i = 0; i < n; i++) { const e = m(i); p.quadraticCurveTo(pts[i][0], pts[i][1], e[0], e[1]); }
  p.closePath(); return p;
}
const mirror = P => P.concat(P.slice().reverse().filter(q => Math.abs(q[0]) > 1e-6).map(q => [-q[0], q[1]]));

function toothSpec(t0) {
  const base = KINDS[t0.kind || 'molar']; if (!base) throw Error(`tissue.jaw: unknown tooth kind "${t0.kind}" (molar, premolar, canine, incisor)`);
  const T = { standin: true, pulp: 'vital', x: 0, y: 0, ...base, ...t0, kind: t0.kind || 'molar' };
  T.roots = (t0.roots || base.roots).map(r => ({ lean: 0, bend: 0, ...r }));
  if (T.flip) T.roots = T.roots.map(r => ({ ...r, x: -r.x, lean: -r.lean, bend: -r.bend })).reverse();
  const single = (T.single = T.roots.length === 1), H = T.crownH, W = T.crownW / 2, c = T.cervW / 2;
  if (single) { T.trunk = 0; T.roots[0].r = c; }
  // --- roots: centre-line c(s), s = 0 at the top of the root, 1 at the apex; half-width w(s)
  for (const r of T.roots) {
    r.top = single ? 0.3 : -T.trunk; r.L = r.len - (single ? -0.3 : T.trunk);          // root length is measured from the CEJ
    r.c = s => [r.x + r.lean * Math.sin(Math.min(s, 1) * Math.PI * 0.5) + r.bend * Math.pow(Math.max(0, s), 2.6), r.top - r.L * s];
    const wEnd = r.r * (single ? 0.24 : 0.36), e = Math.min(0.12, (wEnd / r.L) * 1.15);
    r.w = s => lerp(r.r, wEnd, Math.pow(clamp(s), single ? 0.95 : 1.1)) * (s > 1 - e ? Math.sqrt(Math.max(0, 1 - Math.pow((s - (1 - e)) / e, 2))) : 1);
    r.n = s => { const a = r.c(s - 0.004), b = r.c(s + 0.004), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [-dy / l, dx / l, dx / l, dy / l]; };
    r.side = (s, k) => { const p = r.c(s), n = r.n(s), w = r.w(s) * k; return [p[0] + n[0] * w, p[1] + n[1] * w]; };   // k = ±1 (or a fraction of the half-width)
    r.poly = (wf = s => r.w(s), s0 = single ? 0 : -0.5 / r.L, s1 = 1, N = 54) => {
      const A = [], B = [];
      for (let i = 0; i <= N; i++) { const s = lerp(s0, s1, i / N), p = r.c(s), n = r.n(s), w = wf(s); A.push([p[0] + n[0] * w, p[1] + n[1] * w]); B.push([p[0] - n[0] * w, p[1] - n[1] * w]); }
      return A.concat(B.reverse());
    };
    r.apex = r.c(1); r.dir = [r.n(0.97)[2], r.n(0.97)[3]];
  }
  // --- crown outline, from the left CEJ over the top to the right CEJ
  let half;
  if (T.top === 'cusps') half = [[-c, 0], [-c - 0.22 * (W - c), 0.9], [-W * 0.95, 2.6], [-W, 0.6 * H], [-W * 0.93, 0.84 * H], [-W * 0.62, H - 0.05], [-W * 0.3, H - T.fossa * 0.55], [0, H - T.fossa]];
  else if (T.top === 'point') half = [[-c, 0], [-c - 0.3 * (W - c), 1.2], [-W * 0.93, 0.36 * H], [-W, 0.6 * H], [-W * 0.8, 0.8 * H], [-W * 0.36, 0.94 * H], [0, H]];
  else half = [[-c, 0], [-c - 0.25 * (W - c), 1.4], [-W * 0.88, 0.45 * H], [-W, 0.78 * H], [-W * 0.92, 0.95 * H], [-W * 0.55, H], [0, H]];
  T.crown = catmull(mirror(half), 9);
  // dentino-enamel junction: the crown outline moved inward, nothing at the CEJ, full thickness over the top
  const cr = T.crown, N = cr.length; let dej = cr.map((p, i) => {
    const a = cr[Math.max(0, i - 1)], b = cr[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, th = T.enamel * sm01(0.02 * H, 0.42 * H, p[1]);
    return [p[0] + (dy / l) * th, p[1] - (dx / l) * th];
  });
  for (let k = 0; k < 5; k++) dej = dej.map((p, i) => (i === 0 || i === N - 1 ? p : [(dej[i - 1][0] + 2 * p[0] + dej[i + 1][0]) / 4, (dej[i - 1][1] + 2 * p[1] + dej[i + 1][1]) / 4]));
  T.dej = dej;
  // --- paths (tooth-local)
  T.pCrown = poly(cr);
  const body = new Path2D();
  if (!single) {
    const a = T.roots[0], b = T.roots[T.roots.length - 1], la = a.side(0, -1), lb = b.side(0, 1), ia = a.side(0.06, 1), ib = b.side(0.06, -1);
    body.moveTo(-c, 0.3); body.lineTo(c, 0.3); body.lineTo(Math.max(lb[0], ib[0] + 0.2), -T.trunk); body.lineTo(ib[0], ib[1]);
    body.quadraticCurveTo((ia[0] + ib[0]) / 2, -T.trunk + 0.75, ia[0], ia[1]); body.lineTo(Math.min(la[0], ia[0] - 0.2), -T.trunk); body.closePath();
  }
  for (const r of T.roots) body.addPath(poly(r.poly()));
  T.pRoots = body;                                               // trunk + roots: everything below the CEJ
  const dent = new Path2D(body); dent.addPath(poly(dej)); T.pDentin = dent;
  const sil = new Path2D(body); sil.addPath(T.pCrown); T.pAll = sil;
  // pulp chamber and canals
  const a = single ? 0.3 * T.cervW : 0.33 * T.cervW;
  const ch = single
    ? (T.top === 'cusps' ? mirror([[-0.5, -2.8], [-a * 0.78, -0.6], [-a, 1.2], [-a * 0.86, 2.9], [0, 2.1]]) : mirror([[-0.48, -2.8], [-a * 0.72, 0], [-a * 0.62, 2.3], [0, 3.5]]))
    : mirror([[-a, -1.55], [-a * 1.02, 0.4], [-a * 0.95, 2.5], [-a * 0.5, 1.5], [0, 1.25]]).concat([[0, -1.3]]);
  T.pChamber = blob(ch);
  const cr0 = single ? 0.5 : 0.42;
  T.canalW = s => lerp(cr0, 0.13, Math.pow(clamp(s / 0.97), 0.7));
  const canals = new Path2D(); for (const r of T.roots) canals.addPath(poly(r.poly(T.canalW, single ? 0.08 : -1.2 / r.L, 0.975, 40)));
  T.pCanals = canals; const pulp = new Path2D(canals); pulp.addPath(T.pChamber); T.pPulp = pulp;
  // root filling: shaped canal, gutta-percha stopping `short` mm from the apex, core and access restoration
  const F = T.fill ? { short: 0.7, ...(T.fill === true ? {} : T.fill) } : null; T.fillO = F;
  if (F) {
    const gp = new Path2D(); T.gpEnd = [];
    for (const r of T.roots) { const s1 = 1 - (F.short + 0.25) / r.L; gp.addPath(poly(r.poly(s => Math.max(0.16, T.canalW(s) * 1.35 + 0.1 * (1 - s)) * Math.sqrt(clamp((s1 - s) / 0.02 + 0.15)), single ? 0.1 : -0.6 / r.L, s1, 40))); T.gpEnd.push(r.c(s1)); }
    T.pGP = gp; const hw = single ? 0.95 : 1.7; T.pAccess = poly([[-hw, 0.8], [hw, 0.8], [hw * 1.08, H + 1], [-hw * 1.08, H + 1]]);
  }
  return T;
}


// ------------------------------------------------------------------------------------------------ a tooth from teeth.js
// Outline of any 3D tooth handle ({ group, anchors, dims }) seen along z: its triangles are projected onto the cut
// plane, filled, and the edge of that shape is traced. Returns loops of [x, y] in the tooth's own millimetres.
function outlineOf(handle, k = 30) {
  const g = handle.group; g.updateWorldMatrix(true, true);
  const inv = new THREE.Matrix4().copy(g.matrixWorld).invert(), M = new THREE.Matrix4(), v = new THREE.Vector3(), meshes = []; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  g.traverse(m => {
    if (!m.isMesh || !m.visible || !m.geometry || !m.geometry.attributes.position) return;
    if (m.geometry.type === 'PlaneGeometry' || [].concat(m.material).some(q => q.alphaTest > 0 || q.isShaderMaterial)) return;     // section plates and glass are not outline
    M.multiplyMatrices(inv, m.matrixWorld); const p = m.geometry.attributes.position, P = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(M); P[i * 2] = v.x; P[i * 2 + 1] = v.y; x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
    meshes.push([P, m.geometry.index ? m.geometry.index.array : null, m.geometry.index ? m.geometry.index.count : p.count]);
  });
  if (!meshes.length) throw Error('tissue.jaw: the tooth handle given as `ext` has no visible meshes');
  x0 -= 1; y0 -= 1; x1 += 1; y1 += 1; const W = Math.ceil((x1 - x0) * k), H = Math.ceil((y1 - y0) * k), a = new OffscreenCanvas(W, H), ac = a.getContext('2d'), b = new OffscreenCanvas(W, H), bc = b.getContext('2d', { willReadFrequently: true });
  ac.setTransform(k, 0, 0, -k, -x0 * k, y1 * k); ac.fillStyle = ac.strokeStyle = '#fff'; ac.lineWidth = 0.04; ac.lineJoin = 'round';
  for (const [P, ix, n] of meshes) { const path = new Path2D();
    for (let i = 0; i + 2 < n; i += 3) { const A = (ix ? ix[i] : i) * 2, B = (ix ? ix[i + 1] : i + 1) * 2, Cc = (ix ? ix[i + 2] : i + 2) * 2, ar = (P[B] - P[A]) * (P[Cc + 1] - P[A + 1]) - (P[Cc] - P[A]) * (P[B + 1] - P[A + 1]);
      path.moveTo(P[A], P[A + 1]); if (ar > 0) { path.lineTo(P[B], P[B + 1]); path.lineTo(P[Cc], P[Cc + 1]); } else { path.lineTo(P[Cc], P[Cc + 1]); path.lineTo(P[B], P[B + 1]); } path.closePath(); }
    ac.fill(path); ac.stroke(path); }
  bc.filter = 'blur(1.4px)'; bc.drawImage(a, 0, 0); const d = bc.getImageData(0, 0, W, H).data, F = (x, y) => d[(y * W + x) * 4 + 3] / 255 - 0.5;
  // marching squares, then chain the segments into closed loops
  const adj = new Map(), link = (e, f) => { (adj.get(e) || adj.set(e, []).get(e)).push(f); (adj.get(f) || adj.set(f, []).get(f)).push(e); };
  for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) {
    const c = (F(x, y) > 0 ? 1 : 0) | (F(x + 1, y) > 0 ? 2 : 0) | (F(x + 1, y + 1) > 0 ? 4 : 0) | (F(x, y + 1) > 0 ? 8 : 0); if (c === 0 || c === 15) continue;
    const T = 2 * (y * W + x), L = T + 1, R = 2 * (y * W + x + 1) + 1, Bt = 2 * ((y + 1) * W + x);
    for (const [e, f] of ({ 1: [[L, T]], 2: [[T, R]], 3: [[L, R]], 4: [[R, Bt]], 5: [[L, T], [R, Bt]], 6: [[T, Bt]], 7: [[L, Bt]], 8: [[Bt, L]], 9: [[T, Bt]], 10: [[T, R], [Bt, L]], 11: [[R, Bt]], 12: [[L, R]], 13: [[T, R]], 14: [[L, T]] })[c]) link(e, f);
  }
  const pos = e => { const q = e >> 1, x = q % W, y = (q / W) | 0, f0 = F(x, y), f1 = e & 1 ? F(x, y + 1) : F(x + 1, y), t = f0 / (f0 - f1); return e & 1 ? [x0 + (x + 0.5) / k, y1 - (y + 0.5 + t) / k] : [x0 + (x + 0.5 + t) / k, y1 - (y + 0.5) / k]; };
  const seen = new Set(), loops = [];
  for (const start of adj.keys()) { if (seen.has(start)) continue; const loop = []; let e = start, prev = -1;
    while (e != null && !seen.has(e)) { seen.add(e); loop.push(pos(e)); const nb = adj.get(e), nx = nb.find(q => q !== prev && !seen.has(q)); prev = e; e = nx; }
    if (loop.length > 24) loops.push(loop); }
  return { loops, x0, y0, x1, y1 };
}
function extSpec(t0) {
  const h = t0.ext, O = outlineOf(h), ty = String(h.type || ''), kind = /premolar/i.test(ty) ? 'premolar' : /molar/i.test(ty) ? 'molar' : /canine/i.test(ty) ? 'canine' : 'incisor';
  const st = 0.1, nb = Math.ceil((O.y1 - O.y0) / st), lo = new Float32Array(nb).fill(1e9), hi = new Float32Array(nb).fill(-1e9);
  for (const L of O.loops) for (const p of L) { const i = clamp(Math.floor((p[1] - O.y0) / st), 0, nb - 1); lo[i] = Math.min(lo[i], p[0]); hi[i] = Math.max(hi[i], p[0]); }
  const bi = y => { let i = clamp(Math.round((y - O.y0) / st), 0, nb - 1), j = i; while (lo[i] > 1e8 && i < nb - 1) i++; if (lo[i] > 1e8) { i = j; while (lo[i] > 1e8 && i > 0) i--; } return i; }, xa = y => lo[bi(y)], xb = y => hi[bi(y)];
  let H = -1e9, yLow = 1e9, W = 0; for (let i = 0; i < nb; i++) if (lo[i] < 1e8) { const y = O.y0 + (i + 0.5) * st; H = Math.max(H, y); yLow = Math.min(yLow, y); if (y > 0.5) W = Math.max(W, hi[i] - lo[i]); }
  const cx = (xa(0) + xb(0)) / 2, cervW = xb(0) - xa(0), path = new Path2D(); for (const L of O.loops) path.addPath(poly(L));
  const A = h.anchors || {}, ap = []; for (const [n, p] of Object.entries(A)) if (/^apex.+/.test(n) && p && !ap.some(q => Math.abs(q[0] - p.x) < 1.2)) ap.push([p.x, p.y]);
  if (!ap.length) ap.push([cx, yLow]); ap.sort((a, b) => a[0] - b[0]);
  const roots = ap.map(a => { const len = -a[1], r = { x: a[0], len, L: len, r: 1.6, apex: [a[0], a[1]], dir: [0, -1] };
    r.c = s => [lerp(cx + (a[0] - cx) * 0.8, a[0], clamp(s)), -len * s]; r.w = s => lerp(1.5, 0.4, clamp(s)); r.n = () => [1, 0, 0, -1]; r.side = (s, k) => [k < 0 ? xa(-len * s) : xb(-len * s), -len * s]; return r; });
  const crown = []; for (let y = 0; y <= H; y += st) crown.push([xa(y) - cx, y]); for (let y = H; y >= 0; y -= st) crown.push([xb(y) - cx, y]);
  // the outline is kept in tooth coordinates; t.x is where the tooth's own origin goes
  const off = cx; return { standin: false, pulp: 'none', y: 0, ...t0, kind, ext: h, x: t0.x ?? 0, crownH: H, crownW: W, cervW, cx: off, trunk: 3.6, single: roots.length === 1, depth: 4, roots,
    crown: crown.map(p => [p[0] + off, p[1]]), pAll: path, pRoots: path, fillO: null };
}

// ------------------------------------------------------------------------------------------------ trabecular pattern
// Marrow spaces = cells of a jittered Voronoi pattern, each pulled back from its neighbours by half a trabecula.
function clipHalf(P, mx, my, nx, ny, off) {
  const out = [], d = p => (p[0] - mx) * nx + (p[1] - my) * ny + off;
  for (let i = 0; i < P.length; i++) {
    const a = P[i], b = P[(i + 1) % P.length], da = d(a), db = d(b);
    if (da <= 0) out.push(a);
    if (da * db < 0) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  }
  return out;
}
function marrowCells(x0, y0, x1, y1, { cs = 0.82, th = 0.3, seed = 11, stretch = 1.25, keep = 0.9 } = {}) {
  const csy = cs * stretch, nx = Math.ceil((x1 - x0) / cs) + 4, ny = Math.ceil((y1 - y0) / csy) + 4, pts = [], R = mulberry32(seed);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) pts.push([x0 + (i - 1.5 + (j % 2) * 0.5 + (R() - 0.5) * 0.85) * cs, y0 + (j - 1.5 + (R() - 0.5) * 0.85) * csy, 0.55 + R() * R() * 1.7, R()]);
  const cells = [];
  for (let j = 2; j < ny - 2; j++) for (let i = 2; i < nx - 2; i++) {
    const p = pts[j * nx + i]; if (p[3] > keep) continue;
    let P = [[p[0] - 1.6 * cs, p[1] - 1.6 * csy], [p[0] + 1.6 * cs, p[1] - 1.6 * csy], [p[0] + 1.6 * cs, p[1] + 1.6 * csy], [p[0] - 1.6 * cs, p[1] + 1.6 * csy]];
    for (let b = -2; b <= 2 && P.length > 2; b++) for (let a = -2; a <= 2 && P.length > 2; a++) {
      if (!a && !b) continue; const q = pts[(j + b) * nx + i + a], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy);
      P = clipHalf(P, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, dx / l, dy / l, (th * (p[2] + q[2])) / 4);
    }
    if (P.length < 3) continue;
    let cx = 0, cy = 0, rr = 0; for (const v of P) { cx += v[0]; cy += v[1]; } cx /= P.length; cy /= P.length; for (const v of P) rr = Math.max(rr, Math.hypot(v[0] - cx, v[1] - cy));
    if (rr < th * 0.7) continue;
    cells.push({ path: blob(P), x: cx, y: cy, r: rr });
  }
  return cells;
}
function normalFromHeight(hc, k, { smoothPx = 2, grain = 0.6, seed = 1 } = {}) {
  const w = hc.width, h = hc.height, src = hc.getContext('2d').getImageData(0, 0, w, h).data, n = w * h;
  let H = new Float32Array(n), B = new Float32Array(n); const R = mulberry32(seed);
  for (let i = 0; i < n; i++) H[i] = src[i * 4] + (R() - 0.5) * grain * 6;
  const box = r => {                                             // separable box blur in float: no 8-bit terraces in the normals
    for (let y = 0; y < h; y++) { let a = 0; const o = y * w; for (let x = -r; x <= r; x++) a += H[o + clamp(x, 0, w - 1)]; for (let x = 0; x < w; x++) { B[o + x] = a / (2 * r + 1); a += H[o + Math.min(w - 1, x + r + 1)] - H[o + Math.max(0, x - r)]; } }
    for (let x = 0; x < w; x++) { let a = 0; for (let y = -r; y <= r; y++) a += B[clamp(y, 0, h - 1) * w + x]; for (let y = 0; y < h; y++) { H[y * w + x] = a / (2 * r + 1); a += B[Math.min(h - 1, y + r + 1) * w + x] - B[Math.max(0, y - r) * w + x]; } }
  };
  box(Math.max(1, Math.round(smoothPx))); box(Math.max(1, Math.round(smoothPx * 0.6)));
  const out = new OffscreenCanvas(w, h), oc = out.getContext('2d'), img = oc.createImageData(w, h), d = img.data;
  for (let y = 0; y < h; y++) { const ym = Math.max(0, y - 1) * w, yp = Math.min(h - 1, y + 1) * w, yy = y * w;
    for (let x = 0; x < w; x++) {
      const xm = Math.max(0, x - 1), xp = Math.min(w - 1, x + 1);
      const dx = (H[yy + xp] - H[yy + xm]) * k, dy = (H[ym + x] - H[yp + x]) * k, l = 1 / Math.sqrt(dx * dx + dy * dy + 1), i = (yy + x) * 4;
      d[i] = (-dx * l * 0.5 + 0.5) * 255; d[i + 1] = (-dy * l * 0.5 + 0.5) * 255; d[i + 2] = (l * 0.5 + 0.5) * 255; d[i + 3] = 255;
    } }
  oc.putImageData(img, 0, 0); return out;
}
const grey = v => { const g = Math.round(clamp(v) * 255); return `rgb(${g},${g},${g})`; };
const shade = (hex, k) => { const [r, g, b] = hexToRgb(hex); return `rgb(${Math.round(clamp(r * k, 0, 255))},${Math.round(clamp(g * k, 0, 255))},${Math.round(clamp(b * k, 0, 255))})`; };
const PAL = {
  color: { bone: '#DBC59C', cortex: '#EADDBD', marrowA: '#B07C64', marrowB: '#7F4A40', pdl: '#C07F72', ging: '#F39C8E', gingDeep: '#E5847C', epi: '#F7B2A5', sulcus: '#6E2630', je: '#F9C6BA',
           dentin: '#E2CB9C', dentinIn: '#D3B680', enamel: '#DCD5C2', pulp: '#D9797C', pulpIn: '#C65F64', necro: '#6B5750', gp: C.gp, sealer: C.sealer, core: '#B9C2CE', memb: '#E79A94', lesion: C.lesion },
  rough: { bone: grey(0.78), cortex: grey(0.6), marrowA: grey(0.42), marrowB: grey(0.3), pdl: grey(0.4), ging: grey(0.36), gingDeep: grey(0.36), epi: grey(0.3), sulcus: grey(0.3), je: grey(0.34),
           dentin: grey(0.5), dentinIn: grey(0.5), enamel: grey(0.2), pulp: grey(0.28), pulpIn: grey(0.26), necro: grey(0.6), gp: grey(0.5), sealer: grey(0.45), core: grey(0.3), memb: grey(0.3) },
  height: { bone: grey(0.5), cortex: grey(0.5), marrowA: grey(0.36), marrowB: grey(0.18), pdl: grey(0.4), ging: grey(0.6), gingDeep: grey(0.6), epi: grey(0.6), sulcus: grey(0.22), je: grey(0.58),
            dentin: grey(0.5), dentinIn: grey(0.5), enamel: grey(0.52), pulp: grey(0.38), pulpIn: grey(0.34), necro: grey(0.3), gp: grey(0.49), sealer: grey(0.47), core: grey(0.5), memb: grey(0.56) },
};

// ------------------------------------------------------------------------------------------------ the jaw block
export function jaw(rig, o = {}) {
  const arch = o.arch || 'mandible', teeth = (o.teeth || row(['premolar', 'molar', 'molar'], { center: 1 })).map(t => (t.ext ? extSpec(t) : toothSpec(t)));
  const pdlW = o.pdl ?? 0.26, ldW = o.lamina ?? 0.34, crest = -(o.crest ?? 1.8), marginH = o.margin ?? 1.35, thick = o.thick ?? 6.5, pad = o.pad ?? 3;
  const xL = o.x0 ?? Math.min(...teeth.map(t => t.x + (t.cx || 0) - t.crownW / 2)) - pad, xR = o.x1 ?? Math.max(...teeth.map(t => t.x + (t.cx || 0) + t.crownW / 2)) + pad;
  const sinusO = o.sinus ? { y: 2.2, amp: 1.1, ...(o.sinus === true ? {} : o.sinus) } : null, ianO = o.ian ? { y: 4.2, r: 1.35, ...(o.ian === true ? {} : o.ian) } : null;
  const rootMax = Math.max(...teeth.map(t => Math.max(...t.roots.map(r => r.len))));
  const yBot = -(o.depth ?? rootMax + (sinusO ? 7.5 : ianO ? 9 : 4.5)), yTop = Math.max(...teeth.map(t => t.crownH + t.y)) + 0.8;
  const X0 = xL - 0.6, X1 = xR + 0.6, Y0 = yBot - 0.6, Y1 = yTop, Wmm = X1 - X0, Hmm = Y1 - Y0;
  const pxmm = o.pxmm ?? clamp(2048 / Math.max(Wmm, Hmm), 24, 170), cw = Math.round(Wmm * pxmm), chh = Math.round(Hmm * pxmm);
  const seed = o.seed ?? 5, hasGing = o.gingiva !== false;
  // gingiva surface: ridge mucosa, a margin at every tooth, a papilla wherever two teeth stand close together
  const baseG = crest + (o.mucosa ?? 2.1), sorted = teeth.slice().sort((a, b) => a.x - b.x);
  const gy = x => {
    let y = baseG;
    for (let i = 0; i < sorted.length; i++) {
      const t = sorted[i], a = t.x + (t.cx || 0) - t.cervW / 2, b = t.x + (t.cx || 0) + t.cervW / 2, m = marginH + t.y - (t.recession ?? 0), nx = sorted[i + 1], pv = sorted[i - 1];
      if (x >= a && x <= b) return m;
      if (x < a && !(pv && x < pv.x + (pv.cx || 0) + pv.cervW / 2)) {
        const g = pv ? a - (pv.x + (pv.cx || 0) + pv.cervW / 2) : 99;
        if (g < 5.5) { const u = (a - x) / g, tip = lerp(Math.min(t.crownH, pv.crownH) * 0.47, m, sm01(3, 5.5, g)); if (u <= 0.5) return m + (tip - m) * Math.pow(Math.sin(Math.PI * u), 0.6); }
        else y = Math.max(y, baseG + (m - baseG) * Math.exp(-Math.pow((a - x) / 1.7, 1.5)));
      }
      if (x > b && !(nx && x > nx.x + (nx.cx || 0) - nx.cervW / 2)) {
        const g = nx ? nx.x + (nx.cx || 0) - nx.cervW / 2 - b : 99;
        if (g < 5.5) { const u = (x - b) / g, tip = lerp(Math.min(t.crownH, nx.crownH) * 0.47, m, sm01(3, 5.5, g)); if (u <= 0.5) return m + (tip - m) * Math.pow(Math.sin(Math.PI * u), 0.6); }
        else y = Math.max(y, baseG + (m - baseG) * Math.exp(-Math.pow((x - b) / 1.7, 1.5)));
      }
    }
    return y;
  };
  const gN = Math.ceil((xR - xL) / 0.12), gTop = []; for (let i = 0; i <= gN; i++) { const x = lerp(xL, xR, i / gN); gTop.push([x, hasGing ? gy(x) : crest]); }
  const pGing = poly([[xL, crest - 0.05], ...gTop, [xR, crest - 0.05]]), pGingTop = poly(gTop, false);
  const pBone = poly([[xL, yBot], [xR, yBot], [xR, crest], [xL, crest]]);
  const sinY = x => yBot + sinusO.y + 3.2 + sinusO.amp * (Math.sin(x * 0.42 + 0.8) + 0.45 * Math.sin(x * 1.1 + 2)) ;      // sinus floor (bone side of the membrane)
  const ianY = x => yBot + ianO.y + 0.5 * Math.sin(x * 0.2 + 1);
  const curve = (f, dy = 0) => { const P = []; for (let i = 0; i <= 80; i++) { const x = lerp(X0, X1, i / 80); P.push([x, f(x) + dy]); } return P; };
  const cellsA = marrowCells(xL, yBot, xR, crest, { seed, cs: o.cell ?? 0.82, th: o.strut ?? 0.3 });
  // where the gingiva surface meets each tooth (free gingival margin), per side
  for (const t of teeth) {
    t.meet = [-1, 1].map(sd => { const pts = sd < 0 ? t.crown : t.crown.slice().reverse(); for (const p of pts) if (p[1] + t.y > (hasGing ? gy(t.x + p[0] + sd * 0.12) : crest)) return [p[0], p[1]]; return [sd * t.cervW / 2, marginH]; });
  }

  // ---- one painter for the three maps of the cut face (colour, height, roughness)
  function paint(kind) {
    const cv = new OffscreenCanvas(cw, chh), main = cv.getContext('2d'), P = PAL[kind], col = kind === 'color', hgt = kind === 'height';
    let ctx = main; const scr = new OffscreenCanvas(cw, chh), sx = scr.getContext('2d'); sx.lineJoin = 'round'; sx.lineCap = 'round';
    // soft(mm, fn): whatever fn draws is blurred by mm as ONE layer (a blur filter per shape is far too slow)
    const soft = (mm, fn, alpha = 1) => { const keep = ctx, m = keep.getTransform(); sx.setTransform(1, 0, 0, 1, 0, 0); sx.clearRect(0, 0, cw, chh); sx.setTransform(m); ctx = sx; ctx.save(); fn(); ctx.restore(); ctx = keep;
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = `blur(${(mm * pxmm).toFixed(2)}px)`; ctx.globalAlpha = alpha; ctx.drawImage(scr, 0, 0); ctx.restore(); };
    ctx.setTransform(pxmm, 0, 0, -pxmm, -X0 * pxmm, Y1 * pxmm); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const fill = (p, c) => { ctx.fillStyle = c; ctx.fill(p); }, stroke = (p, c, w) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(p); };
    // bone
    ctx.save(); ctx.clip(pBone); fill(pBone, P.bone);
    if (col) { const R = mulberry32(seed + 3); soft(1.6, () => { for (let i = 0; i < 26; i++) { ctx.fillStyle = R() > 0.5 ? '#E9D8B4' : '#C9AE82'; ctx.beginPath(); ctx.arc(lerp(xL, xR, R()), lerp(yBot, crest, R()), 1.2 + R() * 2.4, 0, 7); ctx.fill(); } }, 0.22); }
    if (col) for (const c of cellsA) { const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r * 1.05); g.addColorStop(0, P.marrowB); g.addColorStop(0.6, '#935D4E'); g.addColorStop(1, P.marrowA); ctx.fillStyle = g; ctx.fill(c.path); }
    else if (hgt) { soft(0.07, () => { for (const c of cellsA) fill(c.path, P.marrowA); }); soft(0.16, () => { ctx.fillStyle = P.marrowB; for (const c of cellsA) { ctx.beginPath(); ctx.arc(c.x, c.y, c.r * 0.5, 0, 7); ctx.fill(); } }, 0.8); }
    else for (const c of cellsA) fill(c.path, P.marrowA);
    if (col) { ctx.globalAlpha = 0.5; for (const c of cellsA) stroke(c.path, '#B9966B', 0.05); ctx.globalAlpha = 1; }      // soft edge where bone dips into a space
    // cortical bone: crest, and the lower border if asked
    stroke(poly([[xL - 1, crest], [xR + 1, crest]], false), P.cortex, 2 * (o.crestCortex ?? 0.55));
    if (o.cortex) { ctx.fillStyle = P.cortex; ctx.fillRect(xL, yBot, xR - xL, o.cortex); }
    if (o.plates) { ctx.fillStyle = P.cortex; ctx.fillRect(xL, yBot, o.plates, crest - yBot); ctx.fillRect(xR - o.plates, yBot, o.plates, crest - yBot); }
    // sockets: lamina dura, then the ligament as one smooth band
    for (const t of teeth) { ctx.save(); ctx.translate(t.x, t.y); fill(t.pRoots, P.cortex); stroke(t.pRoots, P.cortex, 2 * (pdlW + ldW)); ctx.restore(); }
    if (sinusO) { const fl = curve(sinY); fill(poly([[X0, yBot - 1], ...fl, [X1, yBot - 1]]), P.cortex); }
    if (ianO) stroke(poly(curve(ianY), false), P.cortex, 2 * (ianO.r + 0.4));
    for (const t of teeth) { ctx.save(); ctx.translate(t.x, t.y); fill(t.pRoots, P.pdl); stroke(t.pRoots, P.pdl, 2 * pdlW); ctx.restore(); }
    if (col) { ctx.globalAlpha = 0.35; for (const t of teeth) { ctx.save(); ctx.translate(t.x, t.y); stroke(t.pRoots, '#8E5148', 2 * pdlW * 0.35); ctx.restore(); } ctx.globalAlpha = 1; }
    if (sinusO) { const fl = curve(sinY, -0.5); fill(poly([[X0, yBot - 1], ...fl, [X1, yBot - 1]]), P.memb); }
    ctx.restore();
    // gingiva
    if (hasGing) {
      ctx.save(); ctx.clip(pGing);
      if (col) { const g = ctx.createLinearGradient(0, crest, 0, crest + 4.5); g.addColorStop(0, P.gingDeep); g.addColorStop(1, P.ging); ctx.fillStyle = g; ctx.fill(pGing); stroke(pGingTop, P.epi, 0.62); ctx.globalAlpha = 0.5; stroke(pGingTop, '#FBC9BE', 0.2); ctx.globalAlpha = 1; }
      else if (hgt) { fill(pGing, grey(0.5)); soft(0.28, () => { ctx.fillStyle = P.ging; ctx.fill(poly([[xL - 2, crest + 0.25], ...gTop.map(p => [p[0], p[1] - 0.22]), [xR + 2, crest + 0.25]])); }); }
      else fill(pGing, P.ging);
      // sulcus (a narrow slit against the enamel) and the junctional epithelium below it, down to the CEJ
      for (const t of teeth) { ctx.save(); ctx.translate(t.x, t.y);
        t.meet.forEach((m, k) => { const sd = k ? 1 : -1, sul = t.sulcus ?? 0.8, pocket = (t.pocket ?? 0), si = sorted.indexOf(t), nbr = sorted[si + sd], tight = nbr && Math.abs(nbr.x - t.x) - (nbr.cervW + t.cervW) / 2 < 5.5;
          ctx.save(); ctx.beginPath(); ctx.rect(sd < 0 ? -30 : 0, 0.02 - pocket, 30, m[1] - sul - 0.02 + pocket); ctx.clip(); stroke(t.pAll, P.je, 0.3); ctx.restore();
          if (tight && !pocket) return;                                   // under a papilla the sulcus is hidden by the contact: no slit drawn
          ctx.save(); ctx.beginPath(); ctx.rect(sd < 0 ? -30 : 0, m[1] - sul - pocket, 30, sul + pocket + 0.4); ctx.clip(); stroke(t.pAll, P.sulcus, 0.26); ctx.restore();
        }); ctx.restore(); }
      ctx.restore();
    }
    // teeth: stand-in sections, or a hole for a 3D tooth
    for (const t of teeth) {
      ctx.save(); ctx.translate(t.x, t.y);
      if (!t.standin) { ctx.globalCompositeOperation = 'destination-out'; fill(t.pAll, '#000'); if (t.clear) stroke(t.pAll, '#000', 2 * t.clear); ctx.restore(); continue; }
      fill(t.pCrown, P.enamel);
      if (col) { ctx.save(); ctx.clip(t.pCrown); const g = ctx.createLinearGradient(0, 0, 0, t.crownH); g.addColorStop(0, 'rgba(214,200,170,0.55)'); g.addColorStop(0.5, 'rgba(214,200,170,0)'); ctx.fillStyle = g; ctx.fillRect(-9, 0, 18, t.crownH); ctx.restore(); }
      fill(t.pDentin, P.dentin);
      if (col) {                                                                              // dentin is a little deeper in tone toward the pulp
        ctx.save(); ctx.clip(t.pDentin); soft(0.5, () => stroke(t.pPulp, P.dentinIn, 1.5), 0.55);
        ctx.globalAlpha = 0.5; stroke(poly(t.dej, false), '#F4E6C6', 0.12); ctx.globalAlpha = 1; ctx.restore();
        ctx.save(); ctx.clip(t.pRoots); ctx.globalAlpha = 0.6; stroke(t.pRoots, '#D2B57E', 0.24); ctx.restore();   // cementum: a thin darker skin on the root
      }
      const F = t.fillO;
      if (F) {
        ctx.save(); ctx.clip(t.pCrown); fill(t.pAccess, P.core); ctx.restore(); fill(t.pChamber, P.core);
        fill(t.pGP, P.sealer); stroke(t.pGP, P.sealer, 0.16); ctx.save(); ctx.clip(t.pGP); fill(t.pGP, P.gp); if (col) { ctx.globalAlpha = 0.5; stroke(t.pGP, '#C96A44', 0.14); } ctx.restore();
      } else if (t.pulp !== 'none') {
        const dead = t.pulp === 'necrotic';
        fill(t.pPulp, dead ? P.necro : P.pulp);
        if (col) { ctx.save(); ctx.clip(t.pPulp); soft(0.35, () => fill(t.pChamber, dead ? '#3D302C' : P.pulpIn), 0.45); ctx.restore(); }
      }
      ctx.restore();
    }
    // air spaces are holes in the face: sinus, canal for the inferior alveolar bundle
    ctx.globalCompositeOperation = 'destination-out';
    if (sinusO) { const fl = curve(sinY, -0.78); fill(poly([[X0, Y0 - 1], ...fl, [X1, Y0 - 1]]), '#000'); }
    if (ianO) { ctx.save(); ctx.clip(pBone); stroke(poly(curve(ianY), false), '#000', 2 * ianO.r); ctx.restore(); }
    ctx.globalCompositeOperation = 'source-over';
    if (col) { const nc = new OffscreenCanvas(256, 256), nx = nc.getContext('2d'), im = nx.createImageData(256, 256), R = mulberry32(seed + 77); for (let i = 0; i < 65536; i++) { const v = 128 + (R() + R() - 1) * 70; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } nx.putImageData(im, 0, 0);
      ctx.setTransform(1, 0, 0, 1, 0, 0); sx.setTransform(1, 0, 0, 1, 0, 0); sx.globalCompositeOperation = 'copy'; sx.drawImage(cv, 0, 0); sx.globalCompositeOperation = 'source-atop'; sx.globalAlpha = 0.16; sx.fillStyle = sx.createPattern(nc, 'repeat'); sx.fillRect(0, 0, cw, chh); sx.globalAlpha = 1; sx.globalCompositeOperation = 'source-over';
      ctx.globalCompositeOperation = 'soft-light'; ctx.drawImage(scr, 0, 0); ctx.globalCompositeOperation = 'destination-in'; ctx.drawImage(scr, 0, 0); ctx.globalCompositeOperation = 'source-over'; }
    if (hgt) { ctx.setTransform(1, 0, 0, 1, 0, 0); sx.setTransform(1, 0, 0, 1, 0, 0); sx.globalCompositeOperation = 'copy'; sx.drawImage(cv, 0, 0); sx.globalCompositeOperation = 'source-over'; ctx.filter = `blur(${(0.035 * pxmm).toFixed(2)}px)`; ctx.drawImage(scr, 0, 0); ctx.filter = 'none'; }
    return cv;
  }
  const T0 = performance.now(); const cvC = paint('color'), cvH = paint('height'), cvR = paint('rough'), cvN = normalFromHeight(cvH, (o.relief ?? 1) * 0.0048 * pxmm, { smoothPx: pxmm * 0.028, seed }); if (o.debug) console.warn(`tissue.jaw maps ${cw}x${chh}: ${(performance.now() - T0).toFixed(0)} ms`);
  const tex = (cv, srgb) => { const t = new THREE.CanvasTexture(cv); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; };
  // mask of everything that is tooth (used to keep lesions and tracts off the roots)
  const mk = Math.min(pxmm, 48), cvM = new OffscreenCanvas(Math.round(Wmm * mk), Math.round(Hmm * mk)), mc = cvM.getContext('2d');
  mc.fillStyle = '#ffff00'; mc.fillRect(0, 0, cvM.width, cvM.height); mc.setTransform(mk, 0, 0, -mk, -X0 * mk, Y1 * mk); if (hasGing) { mc.fillStyle = '#00ff00'; mc.fill(pGing); } mc.fillStyle = '#000'; mc.fill(pBone); mc.fillStyle = '#ffff00';   // R: not bone or gingiva, G: not bone
  for (const t of teeth) { mc.save(); mc.translate(t.x, t.y); mc.fill(t.pAll); mc.restore(); }
  const maskTex = new THREE.CanvasTexture(cvM); maskTex.minFilter = THREE.LinearFilter; maskTex.generateMipmaps = false;

  const G = new THREE.Group(); G.name = 'jaw'; if (arch === 'maxilla') G.rotation.z = Math.PI; if (o.at) G.position.set(o.at[0], o.at[1], o.at[2] ?? 0);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(Wmm, Hmm), new THREE.MeshPhysicalMaterial({ map: tex(cvC, true), normalMap: tex(cvN), roughnessMap: tex(cvR), metalness: 0, roughness: 1, clearcoat: 0.12, clearcoatRoughness: 0.4, transparent: true, alphaTest: 0.03, envMapIntensity: 0.9 }));
  face.position.set((X0 + X1) / 2, (Y0 + Y1) / 2, 0); face.renderOrder = 1; G.add(face);
  const M = {
    ging: new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#E98A7E'), roughness: 0.36, clearcoat: 0.55, clearcoatRoughness: 0.3, sheen: 0.4, sheenColor: new THREE.Color('#FFC9BE'), sheenRoughness: 0.5 }),
    enamel: new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#DCD5C2'), roughness: 0.25, clearcoat: 0.6, clearcoatRoughness: 0.18, side: THREE.DoubleSide }),
    cortex: new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#E2D2AE'), roughness: 0.62, clearcoat: 0.1, side: THREE.DoubleSide }),
    memb: new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#D98C86'), roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.3, side: THREE.DoubleSide }),
  };
  // ---- the body behind the cut: gingiva over the ridge, cut ends of the bone
  {
    const nx = Math.ceil((xR - xL) / 0.3), qs = [0, 0.3, 0.55, 0.72, 0.84, 0.92, 0.97, 1], Rf = o.round ?? 2.6, pos = [], idx = [];
    const drop = q => Rf * (1 - Math.sqrt(1 - Math.pow(clamp((q - 0.45) / 0.55), 2)));
    for (let i = 0; i <= nx; i++) { const x = lerp(xL, xR, i / nx), y = hasGing ? gy(x) : crest; for (const q of qs) pos.push(x, y - drop(q) - (hasGing ? 0.35 * sm01(0, 0.5, q) * clamp((y - baseG) / 2) : 0), -thick * q); }
    const m = qs.length; for (let i = 0; i < nx; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + m; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    G.add(new THREE.Mesh(g, hasGing ? M.ging : M.cortex));
    // ends, back and bottom
    const endCv = new OffscreenCanvas(256, Math.round((256 * (crest - yBot)) / thick)), ec = endCv.getContext('2d'), k = 256 / thick;
    ec.setTransform(k, 0, 0, -k, 0, crest * k); ec.fillStyle = PAL.color.bone; ec.fillRect(0, yBot, thick, crest - yBot);
    for (const c of marrowCells(0, yBot, thick, crest, { seed: seed + 9 })) { const gr = ec.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r); gr.addColorStop(0, PAL.color.marrowB); gr.addColorStop(1, PAL.color.marrowA); ec.fillStyle = gr; ec.fill(c.path); }
    ec.fillStyle = PAL.color.cortex; ec.fillRect(0, crest - 0.5, thick, 0.5); ec.fillRect(thick - 0.9, yBot, 0.9, crest - yBot);
    const endMat = new THREE.MeshPhysicalMaterial({ map: tex(endCv, true), roughness: 0.75, clearcoat: 0.1 });
    const quad = (A, B, Cc, D, uv) => { const gq = new THREE.BufferGeometry(); gq.setAttribute('position', new THREE.Float32BufferAttribute([...A, ...B, ...Cc, ...A, ...Cc, ...D], 3)); gq.setAttribute('uv', new THREE.Float32BufferAttribute(uv || [0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); gq.computeVertexNormals(); return gq; };
    G.add(new THREE.Mesh(quad([xR, yBot, 0], [xR, yBot, -thick], [xR, crest, -thick], [xR, crest, 0]), endMat));
    G.add(new THREE.Mesh(quad([xL, yBot, -thick], [xL, yBot, 0], [xL, crest, 0], [xL, crest, -thick], [1, 0, 0, 0, 0, 1, 1, 0, 0, 1, 1, 1]), endMat));
    const gE = hasGing ? M.ging : M.cortex;
    for (const [x, s] of [[xL, -1], [xR, 1]]) { const y1 = hasGing ? gy(x) : crest, P2 = [], I2 = []; qs.forEach(q => { P2.push(x, crest, -thick * q, x, y1 - drop(q), -thick * q); }); for (let j = 0; j < m - 1; j++) { const a = j * 2; if (s > 0) I2.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); else I2.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(P2, 3)); ge.setIndex(I2); ge.computeVertexNormals(); G.add(new THREE.Mesh(ge, gE)); }
    G.add(new THREE.Mesh(quad([xL, yBot, -thick], [xR, yBot, -thick], [xR, yBot, 0], [xL, yBot, 0]), endMat));
  }
  // ---- stand-in crowns: the half of each crown that lies behind the cut (a dome over the crown outline)
  for (const t of teeth) {
    if (!t.standin) continue;
    const ring = t.crown.concat([0.6, 0.2, -0.2, -0.6].map(f => [f * t.cervW / 2 * 1.6, 0])), n = ring.length, K = 12, cx = 0, cy = t.crownH * 0.42, D = t.depth, pos = [], idx = [];
    for (let k = 0; k < K; k++) { const f = 1 - k / K, z = -D * Math.sqrt(1 - f * f); for (const p of ring) pos.push(t.x + cx + (p[0] - cx) * f, t.y + cy + (p[1] - cy) * f, z); }
    pos.push(t.x + cx, t.y + cy, -D);
    for (let k = 0; k < K - 1; k++) for (let i = 0; i < n; i++) { const a = k * n + i, b = k * n + ((i + 1) % n); idx.push(a, b, a + n, b, b + n, a + n); }
    for (let i = 0; i < n; i++) idx.push((K - 1) * n + i, (K - 1) * n + ((i + 1) % n), K * n);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    t.shell = new THREE.Mesh(g, M.enamel); G.add(t.shell);
  }
  // ---- maxillary sinus: a real hollow behind the cut face (membrane-lined floor and back wall)
  if (sinusO) {
    const fl = curve(sinY, -0.78), pos = [], idx = []; fl.forEach(p => pos.push(p[0], p[1], 0.0, p[0], p[1] + 0.5, -thick * 0.5, p[0], p[1] + 1.6, -thick * 0.98));
    for (let i = 0; i < fl.length - 1; i++) { const a = i * 3; idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); G.add(new THREE.Mesh(g, M.memb));
    const bp = [], bi = []; fl.forEach((p, i) => { const x = clamp(p[0], xL, xR); bp.push(x, yBot, -thick * 0.96, x, p[1] + 1.6, -thick * 0.96); if (i) { const a = (i - 1) * 2; bi.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } });
    const gb = new THREE.BufferGeometry(); gb.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3)); gb.setIndex(bi); gb.computeVertexNormals(); G.add(new THREE.Mesh(gb, new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#4A2529'), roughness: 0.6, clearcoat: 0.2 })));
  }
  // ---- inferior alveolar canal: a corticated trough with the nerve, artery and vein lying in it
  if (ianO) {
    const P = curve(ianY), r = ianO.r, pos = [], idx = [], na = 14;
    P.forEach(p => { for (let k = 0; k <= na; k++) { const a = (k / na) * Math.PI; pos.push(p[0], p[1] + r * 1.02 * Math.cos(a), -r * 1.25 * Math.sin(a)); } });
    for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < na; k++) { const a = i * (na + 1) + k, b = a + na + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); G.add(new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#6E4E40'), roughness: 0.8, side: THREE.DoubleSide })));
    const tube = (dy, z, rad, color, ph, extra) => { const pts = []; for (let i = 0; i <= 24; i++) { const x = lerp(X0 + 0.4, X1 - 0.4, i / 24); pts.push(V3(x, ianY(x) + dy + 0.1 * Math.sin(x * 0.9 + ph), z + 0.08 * Math.cos(x * 0.7 + ph))); }
      const me = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, rad, 14, false), new THREE.MeshPhysicalMaterial({ color: new THREE.Color(color), roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.3, ...extra })); G.add(me); return me; };
    tube(-0.3, -0.5, r * 0.4, '#EBD27A', 0); tube(0.55, -0.4, r * 0.15, '#B3202E', 1.3); tube(0.42, -0.95, r * 0.19, '#5B3A63', 2.1);
  }
  rig.add(G); G.updateMatrixWorld(true);
  for (const t of teeth) if (t.ext) {                                // seat the 3D tooth: its cut plane (or its middle) on the cut face
    const h = t.ext, z = t.z ?? -(h.view === 'cut' && h.dims ? h.dims.cutZ || 0 : 0); G.add(h.group); h.group.position.set(t.x, t.y, z); h.group.rotation.set(0, 0, 0);
    const gg = h.parts && h.parts.glassGroup; if (gg) { gg.position.copy(G.localToWorld(V3(t.x, t.y, z))); gg.rotation.z = G.rotation.z; }
  }
  G.updateMatrixWorld(true);
  const pt = (x, y, z = 0) => G.localToWorld(V3(x, y, z));
  const lesionAt = (ti, ri, size) => { const t = teeth[ti], r = t.roots[ri ?? 0]; return [t.x + r.apex[0] + r.dir[0] * size * 0.7, t.y + r.apex[1] + r.dir[1] * size * 0.7]; };
  const tooth = teeth.map((t, i) => {
    const L = (x, y, z) => pt(t.x + x, t.y + y, z), c = t.cervW / 2;
    return { spec: t, i, kind: t.kind, x: t.x, shell: t.shell || null, anchor: {
      apex: t.roots.map(r => L(r.apex[0], r.apex[1])), orifice: t.roots.map(r => L(...r.c(0.02))), canalMid: t.roots.map(r => L(...r.c(0.5))),
      rootSide: t.roots.map(r => [L(...r.side(0.5, -1)), L(...r.side(0.5, 1))]), pdl: t.roots.map(r => { const s = r.x <= 0 ? -1 : 1, p = r.side(0.55, s), n = r.n(0.55); return L(p[0] + s * n[0] * pdlW * 0.5, p[1] + s * n[1] * pdlW * 0.5); }),
      gpEnd: t.gpEnd ? t.gpEnd.map(p => L(p[0], p[1])) : null,
      cej: [L(-c, 0), L(c, 0)], crest: [L(-c - pdlW - 0.5, crest - t.y), L(c + pdlW + 0.5, crest - t.y)], margin: t.meet.map(m => L(m[0], m[1])), sulcus: t.meet.map((m, k) => L(m[0] + (k ? 0.05 : -0.05), m[1] - 0.45)),
      top: L(0, t.crownH), crown: L(0, t.crownH * 0.55), enamel: L(-t.crownW * 0.4, t.crownH * 0.62), dentin: L(c * 0.72, 0.4), pulp: L(0, 0.6), furcation: t.single ? null : L(0, -t.trunk - 0.6),
    } };
  });
  const mid = (xL + xR) / 2;
  return {
    group: G, face, arch, teeth: tooth, tooth, materials: M, pt, gy, lesionAt, maskTex,
    box: { x0: xL, x1: xR, y0: yBot, y1: yTop, crest, X0, X1, Y0, Y1 }, spec: { teeth, pdlW, ldW, crest, xL, xR, yBot, yTop, gTop, hasGing, sinusO, ianO, sinY: sinusO ? sinY : null, ianY: ianO ? ianY : null, seed, o },
    anchor: { center: pt(mid, (yBot + crest) / 2), crest: pt(mid, crest), bone: pt(xL + 1.6, (yBot + crest) / 2), boneR: pt(xR - 1.6, (yBot + crest) / 2), gingiva: pt(xL + 1.2, (crest + baseG) / 2 + 0.2), gingivaR: pt(xR - 1.2, (crest + baseG) / 2 + 0.2),
              sinus: sinusO ? pt(mid, yBot + sinusO.y * 0.5) : null, sinusFloor: sinusO ? pt(mid, sinY(mid)) : null, ian: ianO ? pt(mid, ianY(mid)) : null, bottom: pt(mid, yBot), top: pt(mid, yTop) },
  };
}

// ------------------------------------------------------------------------------------------------ periapical lesion
function maskedMaterial(J, params, { soft = 0.1, rim = 0.5, ch = 1 } = {}) {
  const m = new THREE.MeshPhysicalMaterial({ transparent: true, depthWrite: false, ...params }), b = J.box;
  m.userData.u = { uMask: { value: J.maskTex }, uOrg: { value: new THREE.Vector2(b.X0, b.Y0) }, uSize: { value: new THREE.Vector2(b.X1 - b.X0, b.Y1 - b.Y0) }, uSoft: { value: soft }, uRimK: { value: rim }, uFade: { value: 1 }, uInv: { value: new THREE.Matrix4().copy(J.group.matrixWorld).invert() }, uCh: { value: new THREE.Vector4(ch === 0 ? 1 : 0, ch === 1 ? 1 : 0, 0, 0) } };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, m.userData.u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float rho; varying float vRho; varying vec2 vMaskUv; uniform vec2 uOrg, uSize; uniform mat4 uInv;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRho = rho; vMaskUv = ((uInv * modelMatrix * vec4(position, 1.0)).xy - uOrg) / uSize;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vRho; varying vec2 vMaskUv; uniform sampler2D uMask; uniform float uSoft, uRimK, uFade; uniform vec4 uCh;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= mix(1.0, uRimK, smoothstep(0.45, 1.0, vRho)); diffuseColor.a *= uFade * (1.0 - smoothstep(1.0 - uSoft, 1.0, vRho)) * (1.0 - smoothstep(0.35, 0.65, dot(texture2D(uMask, vMaskUv), uCh)));');
  };
  return m;
}
function discGeometry(seed, { dome = 0.1, rings = 14, seg = 72, lobes = 1 } = {}) {
  const R = mulberry32(seed), p1 = R() * 6.28, p2 = R() * 6.28, p3 = R() * 6.28, out = a => 1 + lobes * (0.07 * Math.sin(2 * a + p1) + 0.05 * Math.sin(3 * a + p2) + 0.025 * Math.sin(5 * a + p3));
  const pos = [0, 0, dome], rho = [0], uv = [0.5, 0.5], idx = [];
  for (let k = 1; k <= rings; k++) for (let i = 0; i < seg; i++) { const a = (i / seg) * Math.PI * 2, f = k / rings, r = f * out(a); pos.push(r * Math.cos(a), r * Math.sin(a), dome * Math.sqrt(Math.max(0, 1 - f * f))); rho.push(f); uv.push(0.5 + 0.5 * r * Math.cos(a), 0.5 + 0.5 * r * Math.sin(a)); }
  for (let i = 0; i < seg; i++) idx.push(0, 1 + i, 1 + ((i + 1) % seg));
  for (let k = 1; k < rings; k++) for (let i = 0; i < seg; i++) { const a = 1 + (k - 1) * seg + i, b = 1 + (k - 1) * seg + ((i + 1) % seg); idx.push(a, a + seg, b, b, a + seg, b + seg); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('rho', new THREE.Float32BufferAttribute(rho, 1)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function lumpTexture(seed, kind) {
  const cv = new OffscreenCanvas(256, 256), c = cv.getContext('2d'), R = mulberry32(seed);
  if (kind === 'bone') { c.fillStyle = '#E6D6B4'; c.fillRect(0, 0, 256, 256); for (const q of marrowCells(0, 0, 256, 256, { cs: 21, th: 9, seed, stretch: 1 })) { c.fillStyle = '#B98568'; c.fill(q.path); } }
  else { c.fillStyle = '#808080'; c.fillRect(0, 0, 256, 256); const b = new OffscreenCanvas(256, 256), bc = b.getContext('2d'); for (let i = 0; i < 260; i++) { const v = 128 + (R() - 0.5) * 170; bc.fillStyle = `rgb(${v},${v},${v})`; bc.beginPath(); bc.arc(R() * 256, R() * 256, 4 + R() * 13, 0, 7); bc.fill(); } c.filter = 'blur(4px)'; c.drawImage(b, 0, 0); c.filter = 'none'; }
  const t = new THREE.CanvasTexture(cv); if (kind === 'bone') t.colorSpace = THREE.SRGBColorSpace; return t;
}
// o: { tooth: index, root: index, seed, color, style: 'tissue' | 'void', size: starting radius in mm }
// update({ size, was }): size = radius of the lesion now (mm; 0 = none). was = radius it once had: the ring between
// `size` and `was` is drawn as young pale bone (healing). Returns { mesh, heal, center(size) -> Vector3, update }.
export function lesion(rig, J, o = {}) {
  const ti = o.tooth ?? 0, ri = o.root ?? 0, seed = o.seed ?? 21 + ti * 7 + ri, voidS = o.style === 'void';
  const mat = maskedMaterial(J, { color: new THREE.Color(o.color || (voidS ? '#1B0D12' : '#8C3D36')), roughness: voidS ? 0.7 : 0.46, clearcoat: voidS ? 0 : 0.4, clearcoatRoughness: 0.4, bumpMap: lumpTexture(seed), bumpScale: voidS ? 0 : 1.8 }, { soft: o.soft ?? 0.05, rim: voidS ? 1 : 0.6 });   // o.soft: width of the feathered edge (fraction of the radius)
  const mesh = new THREE.Mesh(discGeometry(seed, { dome: voidS ? 0.0 : 0.07, lobes: 1.5 }), mat); mesh.renderOrder = 4;
  const hmat = maskedMaterial(J, { map: lumpTexture(seed + 1, 'bone'), roughness: 0.7, clearcoat: 0.1 }, { soft: 0.3, rim: 1 });
  const heal = new THREE.Mesh(discGeometry(seed, { dome: 0, lobes: 1.5 }), hmat); heal.renderOrder = 3;
  const shade = new THREE.Mesh(discGeometry(seed, { dome: 0, lobes: 1.5 }), maskedMaterial(J, { color: new THREE.Color('#1A0A08'), roughness: 1, opacity: 0.55 }, { soft: 0.22, rim: 1 })); shade.renderOrder = 2;
  J.group.add(shade, heal, mesh);
  const place = (m, r, z) => { const c = J.lesionAt(ti, ri, r); m.visible = r > 0.03; m.position.set(c[0], c[1], z); m.scale.set(Math.max(r, 0.001), Math.max(r, 0.001), Math.max(r, 0.001)); };
  const H = { mesh, heal, tooth: ti, root: ri, size: 0, was: 0,
    center: (size = H.size) => { const c = J.lesionAt(ti, ri, size); return J.pt(c[0], c[1], 0.1); },
    edge: (size = H.size, ang = -0.6) => { const c = J.lesionAt(ti, ri, size); return J.pt(c[0] + Math.cos(ang) * size * 0.9, c[1] + Math.sin(ang) * size * 0.9, 0.1); },
    update({ size = H.size, was = 0 } = {}) { H.size = size; H.was = Math.max(was, 0); place(mesh, size, 0.02); place(shade, size * 1.12, 0.012); place(heal, was > size ? was : 0, 0.006); return H; } };
  return H.update({ size: o.size ?? 0 });
}

// ------------------------------------------------------------------------------------------------ sinus tract
// o: { tooth, root, size: lesion radius it starts from, side: -1 | 1, exit: [x, y] (local), width }.  update({ p }) p 0..1.
export function sinusTract(rig, J, o = {}) {
  const ti = o.tooth ?? 0, ri = o.root ?? 0, S = J.spec, t = S.teeth[ti], r = t.roots[ri], side = o.side ?? (r.x <= 0 ? -1 : 1), w = o.width ?? 0.42;
  const srt = S.teeth.slice().sort((a, b) => a.x - b.x), nb = srt[srt.indexOf(t) + side], edge = t.x + (t.cx || 0) + side * t.cervW / 2, gap = nb ? Math.abs(nb.x + (nb.cx || 0) - side * nb.cervW / 2 - edge) : 99;
  const c0 = J.lesionAt(ti, ri, o.size ?? 2), ex = o.exit ? o.exit[0] : edge + side * (gap < 6 ? gap / 2 : 2.4), ey = o.exit ? o.exit[1] : gap < 6 ? S.crest + 0.9 : J.gy(ex) - 0.1;
  const cur = new THREE.CubicBezierCurve3(V3(c0[0], c0[1], 0.03), V3(c0[0] + side * 4.2, c0[1] + 1, 0.03), V3(ex + side * 0.3, ey - 7, 0.03), V3(ex, ey - 0.15, 0.03)), N = 90, pos = [], rho = [], idx = [];
  for (let i = 0; i <= N; i++) { const p = cur.getPoint(i / N), tg = cur.getTangent(i / N), nx = -tg.y, ny = tg.x, ww = w * (0.8 + 0.2 * Math.sin(i * 0.5));
    for (let k = -2; k <= 2; k++) { const f = k / 2; pos.push(p.x + nx * ww * f, p.y + ny * ww * f, 0.03 + 0.09 * Math.sqrt(1 - f * f * 0.98)); rho.push(Math.abs(f) * 0.96); } }
  for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) { const a = i * 5 + k, b = a + 5; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('rho', new THREE.Float32BufferAttribute(rho, 1)); g.setIndex(idx); g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, maskedMaterial(J, { color: new THREE.Color(o.color || '#8A2F3A'), roughness: 0.3, clearcoat: 0.7, side: THREE.DoubleSide }, { soft: 0.25, rim: 0.5, ch: 0 })); mesh.renderOrder = 5;
  const bump = new THREE.Mesh(new THREE.SphereGeometry(0.8, 28, 18), new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#D9605F'), roughness: 0.3, clearcoat: 0.7 })); bump.position.set(ex, ey - 0.05, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 12), new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#F3E3B8'), roughness: 0.35, clearcoat: 0.6 })); head.position.set(ex, ey + 0.38, 0.12);
  J.group.add(mesh, bump, head);
  const H = { mesh, parulis: bump, exit: J.pt(ex, ey + 0.3, 0.3), mid: J.pt(...cur.getPoint(0.55).toArray()), start: J.pt(c0[0], c0[1], 0.05),
    update({ p = 1 } = {}) { const q = clamp(p / 0.85); g.setDrawRange(0, Math.floor(q * N) * 24); mesh.visible = p > 0.01; const s = sm01(0.8, 1, p); bump.visible = head.visible = s > 0.01; bump.scale.set(s, 0.6 * s, s); head.scale.set(s, 0.55 * s, s); return H; } };
  return H.update({ p: o.p ?? 1 });
}

// ------------------------------------------------------------------------------------------------ imaging
// scan(jaw, { mode: 'pa' | 'cbct', region: [x0, y0, x1, y1] in jaw-local mm (default: the whole block), pxmm, seed })
//   .draw(ctx, x, y, w, h, { lesions: [{ tooth, root, size }], alpha, r, frame: true, zoom, tilt })
// Built once (cached canvases); the lesion is laid in per frame, so it can grow or heal with time.
export function scan(J, o = {}) {
  const S = J.spec, mode = o.mode || 'pa', cb = mode === 'cbct', flip = J.arch === 'maxilla';
  const rg = o.region || [S.xL - 0.3, S.yBot + 0.2, S.xR + 0.3, S.yTop + 0.6], x0 = rg[0], y0 = rg[1], x1 = rg[2], y1 = rg[3];
  const pxmm = o.pxmm ?? clamp(900 / Math.max(x1 - x0, y1 - y0), 14, 60), w = Math.round((x1 - x0) * pxmm), h = Math.round((y1 - y0) * pxmm), seed = o.seed ?? 3;
  const mk = () => { const c = new OffscreenCanvas(w, h); return [c, c.getContext('2d')]; };
  const tf = c => { if (flip) c.setTransform(-pxmm, 0, 0, pxmm, x1 * pxmm, -y0 * pxmm); else c.setTransform(pxmm, 0, 0, -pxmm, -x0 * pxmm, y1 * pxmm); c.lineJoin = 'round'; c.lineCap = 'round'; };
  const [g, c0] = mk(), [mask, mc] = mk(), [tmp, tc] = mk();
  let c = c0; tc.lineJoin = 'round'; tc.lineCap = 'round';
  const blur = mm => { c.filter = mm > 0 ? `blur(${(mm * pxmm).toFixed(2)}px)` : 'none'; };
  const soft = (mm, fn, alpha = 1) => { const keep = c, m = keep.getTransform(); tc.setTransform(1, 0, 0, 1, 0, 0); tc.clearRect(0, 0, w, h); tc.setTransform(m); c = tc; c.save(); fn(); c.restore(); c = keep;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = `blur(${(mm * pxmm).toFixed(2)}px)`; c.globalAlpha = alpha; c.drawImage(tmp, 0, 0); c.restore(); };
  const fill = (p, v, a = 1) => { c.globalAlpha = a; c.fillStyle = grey(v); c.fill(p); c.globalAlpha = 1; }, stroke = (p, v, lw, a = 1) => { c.globalAlpha = a; c.strokeStyle = grey(v); c.lineWidth = lw; c.stroke(p); c.globalAlpha = 1; };
  const pBone = poly([[S.xL - 9, S.yBot - 9], [S.xR + 9, S.yBot - 9], [S.xR + 9, S.crest], [S.xL - 9, S.crest]]);
  const gT = S.gTop.slice(); gT.unshift([S.xL - 9, gT[0][1]]); gT.push([S.xR + 9, gT[gT.length - 1][1]]);
  const pGing = poly([[S.xL - 9, S.crest], ...gT, [S.xR + 9, S.crest]]);
  c.fillStyle = '#000'; c.fillRect(0, 0, w, h); tf(c);
  if (S.hasGing) fill(pGing, cb ? 0.2 : 0.1);
  // bone: trabeculae (two superimposed layers on a radiograph, one crisp layer on a slice)
  c.save(); c.clip(pBone); fill(pBone, cb ? 0.56 : 0.47);
  const cells = (sd, cs) => marrowCells(S.xL - 9, S.yBot - 9, S.xR + 9, S.crest, { seed: sd, cs, th: cb ? 0.34 : 0.3 });
  if (cb) soft(0.05, () => { for (const q of cells(S.seed, S.o.cell ?? 0.82)) fill(q.path, 0.2); });
  else { soft(0.16, () => { for (const q of cells(S.seed, S.o.cell ?? 0.82)) fill(q.path, 0.3); }, 0.75); soft(0.26, () => { for (const q of cells(S.seed + 41, 1.1)) fill(q.path, 0.26); }, 0.4); }
  stroke(poly([[S.xL - 9, S.crest], [S.xR + 9, S.crest]], false), cb ? 0.86 : 0.62, 1.0, 0.9);
  if (S.o.cortex) { c.fillStyle = grey(cb ? 0.9 : 0.74); c.fillRect(S.xL - 9, S.yBot, S.xR - S.xL + 18, S.o.cortex); }
  const curve = (f, dy = 0) => { const P = []; for (let i = 0; i <= 80; i++) { const x = lerp(S.xL - 9, S.xR + 9, i / 80); P.push([x, f(x) + dy]); } return P; };
  if (S.sinusO) { const fl = curve(S.sinY); fill(poly([[S.xL - 9, S.yBot - 9], ...fl, [S.xR + 9, S.yBot - 9]]), cb ? 0.02 : 0.15); stroke(poly(fl, false), cb ? 0.85 : 0.6, cb ? 0.5 : 0.42); if (cb) stroke(poly(curve(S.sinY, -0.55), false), 0.22, 0.6); }
  if (S.ianO) { const P = poly(curve(S.ianY), false); blur(cb ? 0.05 : 0.2); stroke(P, cb ? 0.8 : 0.56, 2 * S.ianO.r + (cb ? 0.7 : 0.5), cb ? 1 : 0.7); stroke(P, cb ? 0.24 : 0.3, 2 * S.ianO.r, cb ? 1 : 0.8); blur(0); }
  // sockets: lamina dura (thin bright line) and the ligament space (thin dark line)
  for (const t of S.teeth) { c.save(); c.translate(t.x, t.y); stroke(t.pRoots, cb ? 0.84 : 0.66, 2 * (S.pdlW + (cb ? 0.3 : 0.26))); c.restore(); }
  for (const t of S.teeth) { c.save(); c.translate(t.x, t.y); stroke(t.pRoots, cb ? 0.12 : 0.16, 2 * S.pdlW); fill(t.pRoots, 0.15); c.restore(); }
  c.restore();
  // teeth
  mc.fillStyle = '#000'; tf(mc); mc.fillStyle = '#fff';
  for (const t of S.teeth) {
    c.save(); c.translate(t.x, t.y); mc.save(); mc.translate(t.x, t.y); mc.fill(t.pAll); mc.restore();
    if (t.ext) { fill(t.pAll, cb ? 0.78 : 0.68); c.restore(); continue; }
    fill(t.pCrown, cb ? 1 : 0.93); fill(t.pDentin, cb ? 0.76 : 0.64);
    if (!cb) { c.save(); c.clip(t.pAll); c.globalCompositeOperation = 'lighter'; blur(0.7); stroke(poly(t.roots.flatMap(r => [r.c(0), r.c(0.3), r.c(0.6), r.c(0.9)]).slice(0, 4), false), 0.1, 1.6); if (!t.single) stroke(poly([t.roots[1].c(0), t.roots[1].c(0.3), t.roots[1].c(0.6), t.roots[1].c(0.9)], false), 0.1, 1.6); fill(poly(t.dej), 0.07); blur(0); c.restore(); }
    const F = t.fillO;
    if (F) { c.save(); c.clip(t.pCrown); fill(t.pAccess, cb ? 0.96 : 0.99); c.restore(); fill(t.pChamber, cb ? 0.96 : 0.99); fill(t.pGP, 1); stroke(t.pGP, 1, 0.14); blur(cb ? 0.04 : 0.1); for (const r of t.roots) { const s1 = 1 - (F.short + 0.25) / r.L; stroke(poly(r.poly(t.canalW, s1, 0.975, 8)), cb ? 0.3 : 0.34, 0.01); fill(poly(r.poly(t.canalW, s1, 0.975, 8)), cb ? 0.3 : 0.34); } blur(0); }
    else if (t.pulp !== 'none') { blur(cb ? 0.05 : 0.13); fill(t.pPulp, cb ? 0.22 : 0.3); blur(0); }
    c.restore();
  }
  // soften, grade, tint and grain: one pass over the pixels
  c.setTransform(1, 0, 0, 1, 0, 0); tc.setTransform(1, 0, 0, 1, 0, 0); tc.globalAlpha = 1; tc.globalCompositeOperation = 'copy'; tc.filter = `blur(${((cb ? 0.085 : 0.11) * pxmm).toFixed(2)}px)`; tc.drawImage(g, 0, 0); tc.filter = 'none'; tc.globalCompositeOperation = 'source-over';
  const img = tc.getImageData(0, 0, w, h), d = img.data, R = mulberry32(seed * 977 + (cb ? 5 : 1)), nz = new Float32Array(w * h);
  for (let i = 0; i < nz.length; i++) nz[i] = R() + R() + R() - 1.5;
  const ramp = cb ? [[0, 2, 5, 12], [0.22, 5, 22, 52], [0.5, 22, 88, 168], [0.78, 96, 178, 236], [1, 226, 245, 255]] : [[0, 6, 7, 8], [0.25, 44, 46, 49], [0.6, 128, 131, 135], [1, 238, 240, 242]];
  const lut = new Uint8Array(256 * 3); for (let v = 0; v < 256; v++) { const t = v / 255; let k = 0; while (k < ramp.length - 2 && t > ramp[k + 1][0]) k++; const a = ramp[k], b = ramp[k + 1], u = clamp((t - a[0]) / (b[0] - a[0])); for (let j = 0; j < 3; j++) lut[v * 3 + j] = lerp(a[j + 1], b[j + 1], u); }
  const amp = cb ? 26 : 13;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, n = cb ? (nz[i] + nz[(y >> 1) * w + (x >> 1)] * 0.9) * 0.6 : nz[i], vx = (x / w - 0.5) * 2, vy = (y / h - 0.5) * 2;
    let v = d[i * 4] / 255; v = v * v * (3 - 2 * v) * 0.55 + v * 0.45; v = v * (1 - 0.2 * (vx * vx + vy * vy) * (cb ? 0.4 : 1)) * 255 + n * amp * (0.35 + 0.65 * v);
    const q = clamp(Math.round(v), 0, 255) * 3; d[i * 4] = lut[q]; d[i * 4 + 1] = lut[q + 1]; d[i * 4 + 2] = lut[q + 2]; d[i * 4 + 3] = 255;
  }
  c.putImageData(img, 0, 0);
  const [scr, sc] = mk(), [fr, fc] = mk(), toPx = (lx, ly) => (flip ? [(x1 - lx) * pxmm, (ly - y0) * pxmm] : [(lx - x0) * pxmm, (y1 - ly) * pxmm]);
  const H = {
    canvas: g, mode, w, h, pxmm, aspect: w / h, toPx,
    // jaw-local mm -> frame pixels for the rectangle given to draw() (for tags on the scan)
    at(lx, ly, x, y, W, Hh) { const k = Math.max(W / w, Hh / h), p = toPx(lx, ly); return [x + W / 2 + (p[0] - w / 2) * k, y + Hh / 2 + (p[1] - h / 2) * k]; },
    draw(ctx, x, y, W, Hh, q = {}) {
      const a = q.alpha ?? 1; if (a <= 0.003) return; const r = q.r ?? 28;
      fc.globalCompositeOperation = 'copy'; fc.drawImage(g, 0, 0); fc.globalCompositeOperation = 'source-over';
      for (const L of q.lesions || []) {
        if (!(L.size > 0.03)) continue; const cc = J.lesionAt(L.tooth ?? 0, L.root ?? 0, L.size), p = toPx(cc[0], cc[1]), rr = L.size * pxmm * 1.08;
        sc.globalCompositeOperation = 'source-over'; sc.clearRect(0, 0, w, h); const gr = sc.createRadialGradient(p[0], p[1], 0, p[0], p[1], rr); const dk = cb ? '3,9,22' : '9,10,11', kA = (L.dark ?? (cb ? 0.94 : 0.8));
        gr.addColorStop(0, `rgba(${dk},${kA})`); gr.addColorStop(cb ? 0.84 : 0.62, `rgba(${dk},${kA * (cb ? 0.96 : 0.8)})`); gr.addColorStop(1, `rgba(${dk},0)`); sc.fillStyle = gr; sc.beginPath(); sc.ellipse(p[0], p[1], rr * 1.04, rr * 0.97, 0.4, 0, 7); sc.fill();
        sc.globalCompositeOperation = 'destination-out'; sc.globalAlpha = cb ? 1 : 0.72; sc.drawImage(mask, 0, 0); sc.globalAlpha = 1; fc.drawImage(scr, 0, 0);
      }
      ctx.save(); ctx.globalAlpha *= a;
      if (q.frame !== false) { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16; ctx.fillStyle = cb ? '#04070D' : '#050607'; ctx.beginPath(); ctx.roundRect(x - 10, y - 10, W + 20, Hh + 20, r + 8); ctx.fill(); ctx.restore(); }
      ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, W, Hh, r); ctx.clip();
      const k = Math.max(W / w, Hh / h) * (q.zoom ?? 1), ox = q.focus ? (w / 2 - toPx(q.focus[0], q.focus[1])[0]) * k : 0, oy = q.focus ? (h / 2 - toPx(q.focus[0], q.focus[1])[1]) * k : 0;
      ctx.imageSmoothingQuality = 'high'; ctx.drawImage(fr, x + W / 2 - (w * k) / 2 + ox, y + Hh / 2 - (h * k) / 2 + oy, w * k, h * k);
      const gl = ctx.createLinearGradient(x, y, x + W, y + Hh); gl.addColorStop(0, 'rgba(255,255,255,0.07)'); gl.addColorStop(0.35, 'rgba(255,255,255,0)'); gl.addColorStop(1, 'rgba(0,0,0,0.18)'); ctx.fillStyle = gl; ctx.fillRect(x, y, W, Hh);
      ctx.restore();
      if (q.frame !== false) { ctx.strokeStyle = cb ? 'rgba(120,180,255,0.28)' : 'rgba(255,255,255,0.16)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(x - 10 + 0.75, y - 10 + 0.75, W + 20 - 1.5, Hh + 20 - 1.5, r + 8); ctx.stroke();
        if (!cb) { ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.beginPath(); ctx.arc(x + W - 30, y + 30, 7, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.arc(x + W - 30, y + 30, 4, 0, 7); ctx.fill(); }
        else { ctx.strokeStyle = 'rgba(140,200,255,0.55)'; ctx.lineWidth = 2; const L = 26, e = 16; for (const [cx, cy, sx, sy] of [[x + e, y + e, 1, 1], [x + W - e, y + e, -1, 1], [x + e, y + Hh - e, 1, -1], [x + W - e, y + Hh - e, -1, -1]]) { ctx.beginPath(); ctx.moveTo(cx + sx * L, cy); ctx.lineTo(cx, cy); ctx.lineTo(cx, cy + sy * L); ctx.stroke(); } } }
      ctx.restore();
    },
  };
  return H;
}
