// Antibiotic before the root canal: who needs it?  kit3 version (dark stage, lit 3D objects, instrument panels).
// The capsule with a green tick or a red cross answers the question in every scene.
// Worlds (each built on first use; everything that is not a tooth or bone is built here, locally):
//   heart   a whole heart with great vessels, coronaries and a mechanical valve in its seat (b1, b2, b3d, b7, b9, cover)
//   cond    the listed conditions: bileaflet valve + repair ring, native valve with vegetations, septal defect with patch (b2, b3, b5)
//   dev     knee replacement, hip replacement, pacemaker with lead, stent in a coronary artery (b1, b7, b9, cover)
//   cap     the capsule (and the white dummy capsule of b8)
//   tooth   ONE mandibular molar in bone, cut open: file, gutta-percha, vein, bacteria, apple, mirror (b1, b5, b6, b8, cover)
//   ext     the molar that is taken out: forceps, bleeding socket, scalpel, bone window (b4, b5)
export function build({ K, at, beats, kit }) {
  const { C, F, TAU, OW, clamp, lerp, inv, ease, prog, rgba, THREE, mulberry32 } = kit;
  const { text, panel, rrect, line, glow, tag, sw, fadeTop, measure } = kit;
  const [teeth, tissue, tools, hud] = kit.need('teeth', 'tissue', 'tools', 'hud');
  const st = kit.stage(), B = K.B, PI = Math.PI, GOLD = C.yellow, YES = '#3DDC84', NO = C.red;
  const TL = { ...tissue.LIGHTS }, ML = { ...kit.LIGHT.metal };
  const JL = (t, o = {}) => ({ ...TL, exposure: 0.74, envIntensity: 0.62, key: 0.62, rim: 1.5, envAngle: 0.9 + 0.55 * Math.sin(t * 0.7) + 0.05 * t, ...o });
  // soft organs and implants together: a little more studio than the tissue light, turning slowly
  const OL = (t, o = {}) => ({ ...TL, exposure: 0.8, envIntensity: 0.8, key: 0.7, rim: 1.6, envAngle: 0.6 + 0.5 * Math.sin(t * 0.6) + 0.04 * t, ...o });
  const lazy = f => { let v; return () => (v ??= f()); };
  const mono = (ctx, s, x, y, o = {}) => text(ctx, s, x, y, { size: 30, weight: 700, fam: F.mono, color: C.mute, track: 3, ...o });
  const eraseBelow = (ctx, y0, y1) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'destination-out'; const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); ctx.fillStyle = g; ctx.fillRect(0, y0, OW, 1920 - y0); ctx.restore(); };
  const pv = v => st.project(v.x, v.y, v.z);
  // boxed mono tag with a leader to a point; the box is kept inside x 60..1020 whatever the offset asked for
  const tagIn = (ctx, x, y, dx, dy, str, p, color, size = 30) => { if (p <= 0) return; const w = measure(ctx, str, { size, weight: 800, fam: F.mono, track: 3 }) + size * 1.3, h = size * 1.75, L = clamp(dx >= 0 ? x + dx : x + dx - w, 60, 1020 - w), by = y + dy, q = clamp(p), ex = clamp(x, L + 14, L + w - 14), ey = by + (dy < 0 ? h / 2 : -h / 2);
    ctx.save(); ctx.globalAlpha *= q; line(ctx, x, y, lerp(x, ex, q), lerp(y, ey, q), { color, width: 2, alpha: 0.85 }); ctx.beginPath(); ctx.arc(x, y, 7, 0, TAU); ctx.lineWidth = 2; ctx.strokeStyle = color; ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, 3, 0, TAU); ctx.fillStyle = color; ctx.fill();
    rrect(ctx, L, by - h / 2, w, h, 8, { fill: rgba('#070A11', 0.92), stroke: color, width: 2 }); text(ctx, str, L + size * 0.65, by + size * 0.35, { size, weight: 800, fam: F.mono, color, track: 3 }); ctx.restore(); };
  const enter = (ctx, t, t0, fn) => { const p = prog(t, t0, 0.5, ease.out3); if (p <= 0) return; ctx.save(); ctx.globalAlpha *= p; ctx.translate(0, (1 - p) * 26); fn(p); ctx.restore(); };
  const half = (ctx, side, fn) => { ctx.save(); ctx.beginPath(); if (side < 0) ctx.rect(0, 0, 536, 1920); else ctx.rect(544, 0, 536, 1920); ctx.clip(); fn(); ctx.restore(); };
  const clearHead = (ctx, two) => fadeTop(ctx, two ? 520 : 450, two ? 660 : 620);
  // erase a vertical band softly (x0 = untouched, x1 = gone), for block edges that would end in a hard cut
  const eraseSide = (ctx, x0, x1) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'destination-out'; const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); ctx.fillStyle = g; if (x1 > x0) ctx.fillRect(x0, 0, OW - x0, 1920); else ctx.fillRect(0, 0, x0, 1920); ctx.restore(); };
  // top fade inside one x range only (a short headline leaves the other half of the frame free)
  const fadeTopIn = (ctx, x0, x1, y0, y1) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'destination-out'; const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = '#000'; ctx.fillRect(x0, 0, x1 - x0, y0); ctx.fillStyle = g; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); ctx.restore(); };
  const polish = (jaw, list) => {
    const fm = jaw.face.material; fm.clearcoat = 0.6; fm.clearcoatRoughness = 0.2; fm.envMapIntensity = 0.85; fm.color.setScalar(0.8);
    for (const h of list) {
      const cm = h.parts.cap.material; cm.clearcoat = 0.65; cm.clearcoatRoughness = 0.14; cm.envMapIntensity = 0.85; cm.color.setScalar(0.9);
      const u = h.parts.body.material.userData.u; if (u && u.uDen) { u.uDen.value.set('#5E4A30'); u.uEnCut.value.set('#8D8672'); }
      for (const k of Object.keys(h.parts)) if (/^wall/.test(k) && h.parts[k] && h.parts[k].material) { const m = h.parts[k].material; m.color.set('#5E4A30'); m.roughness = 0.5; m.clearcoat = 0.5; m.clearcoatRoughness = 0.3; m.envMapIntensity = 1.0; }
    }
  };
  const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
  const tubeG = (pts, r, seg = 64, closed = false, rs = 16) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p)), closed), seg, r, rs, closed);
  const M = (geo, mat, parent, pos, rot) => { const m = new THREE.Mesh(geo, mat); if (pos) m.position.set(...pos); if (rot) m.rotation.set(...rot); if (parent) parent.add(m); return m; };
  // closed outline round a centre line (2D), for extruded metal parts
  const ribbon = (pts, th) => { const c = new THREE.SplineCurve(pts.map(p => new THREE.Vector2(...p))), N = 56, L = [], R = []; for (let i = 0; i <= N; i++) { const u = i / N, p = c.getPoint(u), g = c.getTangent(u), h = (typeof th === 'function' ? th(u) : th) / 2; L.push(new THREE.Vector2(p.x - g.y * h, p.y + g.x * h)); R.push(new THREE.Vector2(p.x + g.y * h, p.y - g.x * h)); } return new THREE.Shape([...L, ...R.reverse()]); };
  const extrude = (shape, depth, bevel = 0.2) => { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 24 }); g.translate(0, 0, -depth / 2); return g; };
  const canvasTex = (w, h, fn, srgb = true) => { const cv = new OffscreenCanvas(w, h); fn(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const beat = t => Math.pow(Math.max(0, Math.sin(t * TAU * 1.1)), 0.7);
  // a bar swept along a spine that lies in the y-z plane (spine(u) -> [y, z]); w(u) its width along x, th(u) its thickness,
  // bow(u) domes the outer face, x(u) shifts the bar sideways. Used for forceps beaks and the femoral component of the knee.
  const loft = (spine, w, th, o = {}) => { const nu = o.nu || 56, na = o.na || 24, pos = [], idx = [], bow = o.bow || (() => 0), xo = o.x || (() => 0), sq = o.sq ?? 0.7;
    for (let i = 0; i <= nu; i++) { const u = i / nu, p = spine(u), a = spine(Math.max(0, u - 0.01)), b = spine(Math.min(1, u + 0.01)); let ty = b[0] - a[0], tz = b[1] - a[1]; const L = Math.hypot(ty, tz) || 1; ty /= L; tz /= L; const ny = -tz, nz = ty, W = w(u) / 2, Tk = th(u) / 2, bw = bow(u);
      for (let j = 0; j < na; j++) { const an = (j / na) * TAU, cx = Math.cos(an), X = W * Math.sign(cx) * Math.pow(Math.abs(cx), sq), n = Tk * Math.sin(an) + bw * (1 - (X / W) * (X / W)); pos.push(xo(u) + X, p[0] + ny * n, p[1] + nz * n); } }
    for (let i = 0; i < nu; i++) for (let j = 0; j < na; j++) { const a = i * na + j, b = i * na + (j + 1) % na, c = a + na, d = b + na; idx.push(a, c, b, b, c, d); }
    for (const [i, flip] of [[0, 0], [nu, 1]]) { const p = spine(i / nu), c = pos.length / 3; pos.push(xo(i / nu), p[0], p[1]); for (let j = 0; j < na; j++) { const a = i * na + j, b = i * na + (j + 1) % na; if (flip) idx.push(c, b, a); else idx.push(c, a, b); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  const spline2 = pts => { const c = new THREE.SplineCurve(pts.map(p => new THREE.Vector2(...p))); return u => { const p = c.getPoint(u); return [p.x, p.y]; }; };
  // a puff of small additive particles (jets of blood): set(i => ({ x, y, z, r }) | null)
  const puffs = (parent, n, color, opacity = 0.5) => { const im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false }), n); im.frustumCulled = false; im.renderOrder = 6; parent.add(im); const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3();
    return { mesh: im, set(fn) { let c = 0; for (let i = 0; i < n; i++) { const d = fn(i); if (!d) continue; P.set(d.x, d.y, d.z); S.set(d.r, d.r, d.rz ?? d.r); M4.compose(P, Q, S); im.setMatrixAt(c++, M4); } im.count = c; im.instanceMatrix.needsUpdate = true; im.visible = c > 0; } }; };

  // ---------------------------------------------------------------- shared materials (local)
  const weaveTex = lazy(() => { const t = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) { const a = ((x + y) / 8) % 2; c.fillStyle = a ? '#B8B8B8' : '#585858'; c.fillRect(x + 1, y + 1, 6, 6); } }, false); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; });
  const fabric = (rx = 10, ry = 3, color = '#EFECE2') => { const t = weaveTex().clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return new THREE.MeshPhysicalMaterial({ color, roughness: 0.85, bumpMap: t, bumpScale: 0.7, sheen: 0.6, sheenRoughness: 0.6, sheenColor: new THREE.Color('#FFFFFF'), envMapIntensity: 0.6 }); };
  const carbon = () => new THREE.MeshPhysicalMaterial({ color: '#1C212B', metalness: 0.85, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 2.2, side: THREE.DoubleSide });
  const chrome = (env = 1.8, rough = 0.12, color = '#DCE2EA') => new THREE.MeshStandardMaterial({ color, metalness: 1, roughness: rough, envMapIntensity: env, emissive: '#39414E', emissiveIntensity: 0.55 });
  const fibreTex = lazy(() => { const t = canvasTex(512, 512, (c, w, h) => { const R = mulberry32(3); c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { const v = 128 + (R() - 0.5) * 90; c.strokeStyle = `rgba(${v},${v},${v},0.35)`; c.lineWidth = 2 + R() * 5; const x = R() * w, y = R() * h, l = 40 + R() * 90; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + l * 0.3, y + l * 0.2, x + l * 0.6, y + l * 0.5, x + l, y + l * 0.6); c.stroke(); } }, false); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; });
  const muscle = (color = '#9A2B2A') => new THREE.MeshPhysicalMaterial({ color, roughness: 0.46, clearcoat: 0.7, clearcoatRoughness: 0.3, bumpMap: fibreTex(), bumpScale: 0.5, envMapIntensity: 0.9, sheen: 0.4, sheenColor: new THREE.Color('#FF9A8A'), sheenRoughness: 0.5 });
  // steel that still reads as steel under the dim tissue light (a pure mirror goes black there)
  const softSteel = () => new THREE.MeshStandardMaterial({ color: '#CDD3DC', metalness: 0.62, roughness: 0.3, envMapIntensity: 2.3 });
  const wet = (color, rough = 0.35) => new THREE.MeshPhysicalMaterial({ color, roughness: rough, clearcoat: 0.8, clearcoatRoughness: 0.2, envMapIntensity: 0.9 });

  // ══════════════════════════════════════════════════════════════ part: the mechanical (bileaflet) valve
  const mkValve = (parent, R) => {
    const g = new THREE.Group(); parent.add(g);
    M(new THREE.TorusGeometry(R * 1.2, R * 0.27, 24, 72), fabric(18, 3), g);
    const ring = new THREE.LatheGeometry([[R * 0.86, -R * 0.2], [R * 1.0, -R * 0.2], [R * 1.03, 0], [R * 1.0, R * 0.2], [R * 0.86, R * 0.2], [R * 0.86, -R * 0.2]].map(p => new THREE.Vector2(...p)), 72); ring.rotateX(PI / 2);
    M(ring, new THREE.MeshStandardMaterial({ color: '#B4BCC8', metalness: 1, roughness: 0.25, envMapIntensity: 1.8, emissive: '#30363F', emissiveIntensity: 0.5, side: THREE.DoubleSide }), g); M(new THREE.CircleGeometry(R * 0.9, 48), new THREE.MeshBasicMaterial({ color: '#3A0D12' }), g, [0, 0, -R * 0.5]);
    const sh = new THREE.Shape(); sh.absarc(0, 0, R * 0.83, 0.04, PI - 0.04); sh.closePath();
    const lm = new THREE.MeshPhysicalMaterial({ color: '#8A95A8', emissive: '#2A3242', emissiveIntensity: 0.6, metalness: 0.9, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 2.6, side: THREE.DoubleSide });
    const piv = [1, -1].map(s => { const p = new THREE.Group(); p.position.y = s * R * 0.05; g.add(p); const m = M(extrude(sh, R * 0.05, R * 0.02), lm, p); if (s < 0) m.rotation.z = PI; return p; });
    return { g, set(open) { const o2 = 0.18 + 0.82 * open; piv[0].rotation.x = -o2 * 1.2; piv[1].rotation.x = o2 * 1.2; } };
  };

  // ══════════════════════════════════════════════════════════════ world: the heart
  const hmap = (x, y, z) => { const d = Math.max(0, -y), u = Math.max(0, y), k = (1 - 0.6 * Math.pow(d, 1.7)) * (1 - 0.22 * u * u); let X = x * k * 9.6 + 3.0 * Math.pow(d, 1.4) - 0.6, Z = z * k * 7.6; const Y = y < 0 ? y * 14.5 : y * 7.5;
    if (z > 0) { const gx = lerp(-2.2, 2.6, d), dd = (X - gx) / 1.5; Z -= 0.75 * Math.exp(-dd * dd) * z * (1 - 0.6 * u); } return [X, Y, Z]; };
  const hsurf = (x, y, off = 0.12) => { const z = Math.sqrt(Math.max(0, 1 - x * x - y * y)), p = hmap(x, y, z); return [p[0], p[1], p[2] + off]; };
  const Hw = lazy(() => {
    const rig = st.rig('heart'), G = new THREE.Group(); rig.add(G);
    const geo = new THREE.SphereGeometry(1, 96, 72), P = geo.attributes.position;
    for (let i = 0; i < P.count; i++) { const p = hmap(P.getX(i), P.getY(i), P.getZ(i)); P.setXYZ(i, p[0], p[1], p[2]); } geo.computeVertexNormals();
    const body = M(geo, muscle(), G); body.material.bumpMap = fibreTex().clone(); body.material.bumpMap.needsUpdate = true; body.material.bumpMap.repeat.set(3, 2); body.material.clearcoat = 0.38; body.material.clearcoatRoughness = 0.4; body.material.bumpScale = 1.0; body.material.roughness = 0.52;
    // atria and auricles
    const atr = muscle('#8A2630');
    { const a = M(new THREE.SphereGeometry(1, 48, 32), atr, G, [-5.6, 6.4, -0.6]); a.scale.set(4.4, 3.9, 4.6); const b = M(new THREE.SphereGeometry(1, 48, 32), atr, G, [5.4, 6.8, -1.6]); b.scale.set(3.8, 3.2, 4.2);
      const c = M(new THREE.SphereGeometry(1, 32, 24), atr, G, [-4.4, 6.6, 3.6]); c.scale.set(2.6, 1.7, 1.6); c.rotation.z = -0.5; const d = M(new THREE.SphereGeometry(1, 32, 24), atr, G, [5.6, 6.6, 2.6]); d.scale.set(2.3, 1.5, 1.5); d.rotation.z = 0.5; }
    // great vessels
    const art = wet('#C9443A', 0.4), vein = wet('#3F5CB4', 0.4), pulm = wet('#5E6FC2', 0.42);
    M(tubeG([[0.6, 5.5, 0.6], [0.3, 10, 0.2], [1.2, 14.2, -0.6], [4.2, 16.4, -2.2], [7.2, 15, -4.2], [8.2, 10, -5.5], [8.2, 4, -6]], 2.1, 80, false, 24), art, G);
    for (const [x, z, h] of [[1.6, -0.8, 20.5], [3.6, -1.9, 21.5], [5.6, -3.1, 20.8]]) M(tubeG([[x, 15.6, z], [x + 0.2, 18, z], [x + 0.5, h, z - 0.3]], 0.72, 24), art, G);
    M(tubeG([[-2.4, 5.2, 3.6], [-1.4, 8.6, 3.2], [1.6, 11.6, 1.6], [4.6, 12.4, -1.2], [7.5, 12.2, -3]], 1.95, 64, false, 24), pulm, G);
    M(tubeG([[-6.4, 7, -1.2], [-6.5, 12, -1.2], [-6.3, 19, -1.4]], 1.55, 32, false, 20), vein, G);
    M(tubeG([[-6.0, 3, -2.2], [-6.2, -3, -3], [-6.0, -12, -3.4]], 1.5, 32, false, 20), vein, G);
    // coronary arteries and a vein on the surface
    const cor = wet('#D65A48', 0.3), cv = wet('#4A62B8', 0.32);
    const lad = []; for (let i = 0; i <= 12; i++) { const d = 0.02 + 0.8 * (i / 12), k = (1 - 0.6 * Math.pow(d, 1.7)), gx = lerp(-2.2, 2.6, d), x = (gx + 0.6 - 3.0 * Math.pow(d, 1.4)) / (k * 9.6); lad.push(hsurf(x + 0.02 * Math.sin(i * 1.7), -d, 0.02)); }
    // epicardial fat along the grooves, under the vessels
    { const fat = new THREE.MeshPhysicalMaterial({ color: '#C4A466', roughness: 0.62, clearcoat: 0.25, clearcoatRoughness: 0.5, bumpMap: fibreTex(), bumpScale: 0.8, envMapIntensity: 0.6 });
      M(tubeG([-0.92, -0.6, -0.3, 0, 0.3, 0.6, 0.88].map(x => hsurf(x, 0.3 + 0.05 * Math.sin(x * 5), -0.3)), 0.56, 64, false, 12), fat, G);
      M(tubeG(lad.slice(0, 9).map(p => [p[0], p[1], p[2] - 0.3]), 0.42, 48, false, 12), fat, G); }
    M(tubeG(lad, 0.3, 64), cor, G);
    M(tubeG([0.2, 0.33, 0.47, 0.6].map((q, i) => hsurf(lerp(-0.05, 0.42, q) , -0.12 - q * 0.62 + 0.03 * Math.sin(i * 2), 0.05)).concat([]), 0.2, 32), cor, G);
    M(tubeG([0.0, 0.25, 0.5, 0.75, 1].map((q, i) => hsurf(lerp(-0.2, -0.62, q), -0.2 - q * 0.42 + 0.03 * Math.sin(i * 2.3), 0.05)), 0.2, 32), cor, G);
    M(tubeG([-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.86].map(x => hsurf(x, 0.3 + 0.05 * Math.sin(x * 5), 0.1)), 0.34, 64), cor, G);
    M(tubeG([0, 0.25, 0.5, 0.75, 1].map((q, i) => hsurf(lerp(0.3, 0.6, q) + 0.02 * Math.sin(i * 3), 0.2 - q * 0.75, 0.05)), 0.22, 32), cv, G);
    M(tubeG([0, 0.3, 0.6, 1].map((q, i) => hsurf(lerp(-0.5, -0.36, q) + 0.02 * Math.sin(i * 3), 0.24 - q * 0.6, 0.05)), 0.2, 32), cv, G);
    // the valve in its seat (an opening at the root of the aorta, turned to the viewer)
    const seat = new THREE.Group(), sp = hsurf(0.0, 0.12, 0.25); seat.position.set(sp[0], sp[1], sp[2] + 0.15); seat.rotation.x = -0.16; G.add(seat);
    M(new THREE.CircleGeometry(4.3, 64), new THREE.MeshStandardMaterial({ color: '#2A0A0E', roughness: 0.6 }), seat, [0, 0, -0.35]);
    M(new THREE.TorusGeometry(4.3, 0.5, 20, 64), muscle('#7E2226'), seat, [0, 0, -0.3]);
    const fly = new THREE.Group(); seat.add(fly); const valve = mkValve(fly, 2.95);
    // suture lines of a transplant: running stitches round the aorta, the pulmonary trunk and both venae cavae
    const sut = new THREE.Group(); G.add(sut);
    { const sm = new THREE.MeshPhysicalMaterial({ color: '#7FD0FF', roughness: 0.3, emissive: '#2A7FD0', emissiveIntensity: 0.7 });
      const loop = (c, r, n, rx, rz) => { const g = new THREE.Group(); g.position.set(...c); g.rotation.set(rx, 0, rz); for (let i = 0; i < n; i++) { const m = M(new THREE.TorusGeometry(r + 0.2, 0.27, 10, 12, (TAU / n) * 0.58), sm, g); m.rotation.set(PI / 2, 0, (i / n) * TAU); } sut.add(g); };
      loop([0.55, 11.6, 0.0], 2.28, 9, 0.05, -0.12); loop([0.2, 10.2, 2.4], 2.12, 9, 0.5, -0.75); loop([-6.45, 12.6, -1.2], 1.72, 8, 0, 0); loop([-6.15, -3.4, -3.0], 1.67, 8, 0, 0); }
    const anchor = { valve: V(sp[0], sp[1], sp[2] + 0.4), lad: V(...lad[6]), aorta: V(0.3, 11.6, 2.2), top: V(0, 17, 0) };
    // s: { t (beats), seated 0..1 (the valve flies in, turning), valve: bool, sutures: bool, open (overrides the beating leaflets) }
    const set = (s = {}) => {
      const b = s.t != null ? beat(s.t) : 0; G.scale.setScalar((s.scale ?? 1) * (1 + 0.022 * b));
      const q = s.seated ?? 1; seat.visible = s.valve !== false; fly.position.set(0, 0, (1 - q) * 9); fly.rotation.z = (1 - q) * 2.6; fly.rotation.y = (1 - q) * 0.5; valve.set(s.open ?? (q < 1 ? 0.15 : 0.15 + 0.85 * b));
      sut.visible = !!s.sutures;
    };
    return { rig, G, set, anchor };
  });

  // ══════════════════════════════════════════════════════════════ world: the listed conditions
  const Cw = lazy(() => {
    const rig = st.rig('cond');
    // 0: valve prosthesis + annuloplasty (repair) ring
    const g0 = new THREE.Group(); rig.add(g0); const vp = new THREE.Group(); g0.add(vp); const valve = mkValve(vp, 4.3);
    const rep = new THREE.Group(); g0.add(rep);
    { const pts = []; for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU, flat = Math.sin(a) > 0 ? 0.62 : 1; pts.push([4.6 * Math.cos(a), 3.6 * Math.sin(a) * flat, 0.5 * Math.cos(2 * a)]); }
      M(tubeG(pts, 0.62, 120, true, 20), fabric(40, 3, '#F3F0E6'), rep);
      const mk = new THREE.MeshPhysicalMaterial({ color: '#2F7FE0', roughness: 0.4 }); for (const a of [0.5, PI / 2, PI - 0.5]) M(new THREE.SphereGeometry(0.3, 16, 12), mk, rep, [4.6 * Math.cos(a), 3.6 * Math.sin(a) * 0.62, 0.5 * Math.cos(2 * a) + 0.55]); }
    // 1: a native three-cusp valve; vegetations on the free edges; a perforated, scarred cusp is left
    const g1 = new THREE.Group(); rig.add(g1);
    const cuspM = new THREE.MeshPhysicalMaterial({ color: '#CF8F84', roughness: 0.5, clearcoat: 0.5, clearcoatRoughness: 0.3, envMapIntensity: 0.5 });
    const CU = [PI / 2, PI / 2 + TAU / 3, PI / 2 + 2 * TAU / 3].map(a => [2.15 * Math.cos(a), 2.15 * Math.sin(a)]);
    for (const c of CU) { const m = M(new THREE.SphereGeometry(1, 48, 32), cuspM, g1, [c[0], c[1], 0]); m.scale.set(2.42, 2.42, 0.95); }
    M(new THREE.CircleGeometry(4.6, 64), new THREE.MeshStandardMaterial({ color: '#4A1418', roughness: 0.6 }), g1, [0, 0, -0.1]); M(new THREE.TorusGeometry(4.7, 0.95, 24, 72), wet('#B8443F', 0.42), g1, [0, 0, 0.1]);
    const veg = [[0.5, 0.4, 1.15], [-0.6, 0.9, 0.85], [1.3, -0.3, 0.75], [-0.2, -0.4, 0.9], [0.9, 1.3, 0.6]].map((v, i) => { const h = tools.blob(null, { parent: g1, material: new THREE.MeshPhysicalMaterial({ color: '#C8A56A', roughness: 0.6, clearcoat: 0.3, bumpMap: fibreTex(), bumpScale: 0.6 }), r: v[2], lumps: 0.28, seed: 11 + i, pos: [v[0], v[1], 1.05] }); h.r0 = 1; return h; });
    // what is left after the infection: a ragged hole and a pale fibrous scar across the cusp (one decal on the cusp surface)
    const scarT = canvasTex(512, 512, (c, w, h) => { const R = mulberry32(5); c.clearRect(0, 0, w, h); c.lineCap = 'round';
      for (let i = 0; i < 30; i++) { const y0 = 180 + R() * 150; c.strokeStyle = `rgba(250,236,222,${0.22 + R() * 0.3})`; c.lineWidth = 5 + R() * 15; c.beginPath(); c.moveTo(50 + R() * 60, y0 + 60); c.bezierCurveTo(170, y0 + (R() - 0.5) * 50, 340, y0 - 20 + (R() - 0.5) * 50, 465 - R() * 50, y0 - 70); c.stroke(); }
      const pts = []; for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU, r = 84 * (0.68 + 0.5 * R()) * (1 + 0.25 * Math.cos(a * 2 + 0.6)); pts.push([r * Math.cos(a) * 1.25, r * Math.sin(a) * 0.85]); }
      const sh = k => { c.beginPath(); pts.forEach((q, i) => { const x = 256 + q[0] * k, y = 250 + q[1] * k; if (i) c.lineTo(x, y); else c.moveTo(x, y); }); c.closePath(); };
      sh(1.2); c.fillStyle = 'rgba(120,32,40,0.92)'; c.fill(); sh(1); c.fillStyle = '#12040A'; c.fill(); });
    const scarG = new THREE.CircleGeometry(1.9, 48); { const P = scarG.attributes.position; for (let i = 0; i < P.count; i++) { const r = Math.hypot(P.getX(i), P.getY(i)) / 2.42; P.setZ(i, 0.95 * Math.sqrt(Math.max(0, 1 - r * r)) + 0.09); } scarG.computeVertexNormals(); }
    const scar = M(scarG, new THREE.MeshPhysicalMaterial({ map: scarT, transparent: true, roughness: 0.6, clearcoat: 0.2, depthWrite: false, envMapIntensity: 0.4, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), g1, [CU[2][0], CU[2][1], 0]); scar.renderOrder = 3;
    // 2: the wall between the chambers: a hole, a jet of blood, a woven patch sewn round its edge, a small leak
    const g2 = new THREE.Group(); rig.add(g2);
    { const wm = muscle('#7E2226'); wm.bumpMap = fibreTex().clone(); wm.bumpMap.needsUpdate = true; wm.bumpMap.repeat.set(5, 5); wm.bumpScale = 1.6; wm.clearcoat = 0.3; wm.clearcoatRoughness = 0.45; wm.roughness = 0.56;
      const wg = new THREE.PlaneGeometry(44, 44, 180, 180), P = wg.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), r = Math.hypot(x, y), pit = 1 - clamp((r - 1.6) / 0.9), lip = Math.exp(-((r - 2.7) * (r - 2.7)) / 0.5);
        const trab = 0.5 * Math.pow(Math.abs(Math.sin(x * 0.62 + 1.2 * Math.sin(y * 0.4))), 0.6) + 0.35 * Math.pow(Math.abs(Math.sin(y * 0.8 - x * 0.25 + 1)), 0.7);
        P.setZ(i, 0.9 + trab * (1 - 0.7 * lip) + 0.35 * lip - 5 * pit * pit * (3 - 2 * pit)); } wg.computeVertexNormals();
      M(wg, wm, g2);
      const rim = M(new THREE.TorusGeometry(2.05, 0.55, 16, 48), new THREE.MeshPhysicalMaterial({ color: '#3E0C12', roughness: 0.5, clearcoat: 0.4 }), g2, [0, 0, 0.75]); rim.scale.z = 0.5;
      M(new THREE.CircleGeometry(2.6, 40), new THREE.MeshBasicMaterial({ color: '#0E0306' }), g2, [0, 0, -3.2]); }
    // the jet: a soft, see-through stream of blood through the hole (no gloss), and a spray of small particles
    const jg = new THREE.LatheGeometry([[0.01, 0], [0.75, 0.2], [1.0, 4], [1.5, 8.5], [2.0, 12], [1.6, 13.4], [0.01, 14]].map(p => new THREE.Vector2(...p)), 40); jg.rotateX(PI / 2);
    const jm = (op) => new THREE.MeshBasicMaterial({ color: '#B4161F', transparent: true, opacity: op, depthWrite: false });
    const jetA = M(jg, jm(0.42), g2, [0, 0, -0.8]), jetB = M(jg, jm(0.5), g2, [0, 0, -0.8]); jetA.renderOrder = jetB.renderOrder = 5; const spray = puffs(g2, 46, '#C81E28', 0.6); spray.mesh.material.blending = THREE.NormalBlending;
    const patch = new THREE.Group(); g2.add(patch);
    { const pt = weaveTex().clone(); pt.needsUpdate = true; pt.repeat.set(7, 7); const pg = new THREE.CircleGeometry(3.3, 64), P = pg.attributes.position; for (let i = 0; i < P.count; i++) { const r = Math.hypot(P.getX(i), P.getY(i)) / 3.3; P.setZ(i, 0.35 * (1 - r * r)); } pg.computeVertexNormals();
      M(pg, new THREE.MeshPhysicalMaterial({ color: '#CFCBBE', roughness: 0.85, bumpMap: pt, bumpScale: 1.4, envMapIntensity: 0.35, side: THREE.DoubleSide }), patch);
      const sm = new THREE.MeshPhysicalMaterial({ color: '#3F8FE8', roughness: 0.35, emissive: '#1C5FB0', emissiveIntensity: 0.4 }); for (let i = 0; i < 16; i++) { const m = M(new THREE.TorusGeometry(3.05, 0.13, 10, 10, (TAU / 16) * 0.6), sm, patch, [0, 0, 0.1]); m.rotation.z = (i / 16) * TAU; } }
    // s: { which: 0 | 1 | 2, tt, ring 0..1 (repair ring arrives), veg 1..0 (vegetations), holeP 0..1, patch 0..1, jet 0..1 (1 = full jet, small = leak) }
    const set = (s = {}) => {
      g0.visible = s.which === 0; g1.visible = s.which === 1; g2.visible = s.which === 2; const tt = s.tt || 0;
      if (g0.visible) { const r = s.ring ?? 0; valve.set(0.12 + 0.88 * beat(tt)); vp.position.set(lerp(0, -2.6, r), lerp(0, 2.3, r), 0); vp.scale.setScalar(lerp(1, 0.74, r)); vp.rotation.set(-0.25, 0.3 * Math.sin(tt * 0.9), 0);
        rep.visible = r > 0.01; rep.position.set(lerp(16, 3.0, r), -3.6, 1); rep.scale.setScalar(0.86); rep.rotation.set(-0.5, 0.25 * Math.sin(tt * 0.8 + 1), 0.2 + (1 - r) * 1.5); }
      if (g1.visible) { const v = s.veg ?? 1, hp = s.holeP ?? 0; veg.forEach((h, i) => { const q = clamp(v * 1.25 - i * 0.05); h.group.visible = q > 0.02; h.group.scale.setScalar(Math.max(0.01, q) * (1 + 0.03 * Math.sin(tt * 3 + i))); }); scar.visible = hp > 0.02; scar.material.opacity = hp; g1.rotation.set(-0.3, 0.18 * Math.sin(tt * 0.8), 0); }
      if (g2.visible) { const p = s.patch ?? 0, e = ease.out3(p), jv = 1 - clamp(p * 1.5), pul = 0.86 + 0.14 * Math.sin(tt * 14);
        patch.visible = p > 0.01; patch.position.set(0, 0, lerp(11, 1.5, e)); patch.rotation.set(0, 0, (1 - e) * 0.6);
        jetA.visible = jetB.visible = jv > 0.03; jetA.scale.set(jv * pul, jv * pul, 0.5 + 0.5 * jv); jetB.scale.set(jv * pul * 0.55, jv * pul * 0.55, 0.5 + 0.5 * jv); jetA.rotation.x = jetB.rotation.x = 0.1;
        spray.set(k => { if (p > 0.9) { if (k > 8) return null; const f = (tt * 1.7 + k / 9) % 1; return { x: 2.75 + 1.3 * f + 0.1 * Math.sin(k * 5), y: -2.0 - 1.9 * f * f, z: 1.7 + 2.8 * f, r: 0.2 * (1 - 0.5 * f) }; }
          if (jv < 0.05) return null; const f = (tt * 1.3 + k * 0.618) % 1, a = k * 2.4, rr = (0.25 + 1.5 * f) * (0.25 + 0.75 * ((k * 7) % 5) / 5); return { x: rr * Math.cos(a), y: rr * Math.sin(a) - 1.6 * f * f, z: -0.6 + 13.5 * f, r: (0.22 + 0.42 * f) * jv }; });
        g2.rotation.set(0.05, lerp(-0.66, -0.2, e) + 0.06 * Math.sin(tt * 0.7), 0); }
    };
    return { rig, set };
  });

  // ══════════════════════════════════════════════════════════════ world: implants and devices
  const Dw = lazy(() => {
    const rig = st.rig('dev');
    const boneT = canvasTex(256, 256, (c, w, h) => { const R = mulberry32(8); c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); for (let i = 0; i < 1600; i++) { const v = 128 + (R() - 0.5) * 80; c.fillStyle = `rgba(${v},${v},${v},0.5)`; c.beginPath(); c.ellipse(R() * w, R() * h, 1 + R() * 3, 3 + R() * 10, 0, 0, 7); c.fill(); } }, false); boneT.wrapS = boneT.wrapT = THREE.RepeatWrapping;
    const bone = new THREE.MeshPhysicalMaterial({ color: '#B9A275', roughness: 0.78, clearcoat: 0.12, clearcoatRoughness: 0.6, bumpMap: boneT, bumpScale: 0.8, envMapIntensity: 0.34 });
    const poly = new THREE.MeshPhysicalMaterial({ color: '#A3A198', roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.4, envMapIntensity: 0.26 });
    const ti = new THREE.MeshStandardMaterial({ color: '#C2C8D1', metalness: 0.55, roughness: 0.42, envMapIntensity: 1.8 });
    const cr = new THREE.MeshStandardMaterial({ color: '#D3D8E0', metalness: 0.82, roughness: 0.24, envMapIntensity: 2.0 });
    const lathe = (pts, seg = 64) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), seg);
    // ---- knee: femur, cobalt-chrome femoral component, polyethylene insert, titanium tibial tray, tibia
    const knee = new THREE.Group(); rig.add(knee);
    { const fem = M(lathe([[0, 16], [2.5, 16], [2.5, 12], [2.9, 8.5], [4.3, 5.2], [5.5, 3.0], [5.75, 1.2], [5.2, 0.5], [0, 0.5]]), bone, knee); fem.scale.z = 0.78;
      // cobalt-chrome femoral component: two condylar runners (posterior condyle, round the end of the bone, to the front) joined by the anterior flange with its groove
      const J = spline2([[5.4, -4.5], [2.4, -5.3], [-0.3, -4.2], [-1.5, -1.2], [-1.3, 1.8], [0.3, 4.2], [2.2, 5.1]]);
      for (const x of [-3.05, 3.05]) M(loft(J, u => 4.7 * (0.55 + 0.45 * Math.min(1, u * 6)), () => 1.7, { bow: () => 0.7, nu: 72, na: 28 }), cr, knee, [x, 0, 0]);
      const Fl = spline2([[-0.6, 3.2], [1.2, 4.75], [4.4, 5.35], [7.4, 4.9], [8.6, 4.3]]);
      M(loft(Fl, u => lerp(10.6, 6.2, Math.pow(u, 1.6)) * (u > 0.9 ? lerp(1, 0.75, (u - 0.9) * 10) : 1), u => lerp(1.7, 1.1, u), { bow: () => -0.42, nu: 64, na: 32, sq: 0.55 }), cr, knee);
      const ins = new THREE.Shape(); { const w = 6.3, h = 1.25, r = 0.9; ins.moveTo(-w + r, -h); ins.lineTo(w - r, -h); ins.quadraticCurveTo(w, -h, w, -h + r); ins.lineTo(w, h * 0.4); ins.quadraticCurveTo(w * 0.8, h * 1.05, w * 0.5, h * 0.3); ins.quadraticCurveTo(0, h * 1.9, -w * 0.5, h * 0.3); ins.quadraticCurveTo(-w * 0.8, h * 1.05, -w, h * 0.4); ins.lineTo(-w, -h + r); ins.quadraticCurveTo(-w, -h, -w + r, -h); }
      M(extrude(ins, 7.6, 0.45), poly, knee, [0, -3.5, 0]);
      const tray = M(new THREE.CylinderGeometry(1, 1, 0.8, 72), ti, knee, [0, -5.5, 0]); tray.scale.set(6.7, 1, 4.5);
      M(new THREE.CylinderGeometry(1.5, 0.9, 6.5, 48), ti, knee, [0, -9.0, 0]);
      const tib = M(lathe([[0, -5.15], [6.3, -5.15], [6.1, -7], [4.4, -10.5], [3.0, -15], [2.7, -19], [0, -19]]), bone, knee, [0, -0.78, 0]); tib.scale.z = 0.76; }
    // ---- hip: titanium stem, neck, ceramic head, polyethylene liner, porous metal cup
    const hip = new THREE.Group(); rig.add(hip); let hipCup, hipHome, hipDir;
    { const stemC = [[0.4, -14], [0.5, -8], [0.2, -2], [-0.6, 2.6], [-2.4, 5.6], [-4.4, 7.6]];
      M(extrude(ribbon(stemC, u => lerp(1.1, 3.7, Math.pow(Math.min(1, u / 0.62), 0.8)) * (u > 0.72 ? lerp(1, 0.5, (u - 0.72) / 0.28) : 1)), 1.7, 0.55), ti, hip);
      const dir = V(-0.72, 0.69, 0).normalize(), nk = M(new THREE.CylinderGeometry(0.72, 0.95, 3.4, 32), cr, hip, [-5.3, 8.5, 0]); nk.quaternion.setFromUnitVectors(V(0, 1, 0), dir);
      const hc = V(-7.2, 10.3, 0); M(new THREE.SphereGeometry(2.55, 64, 48), new THREE.MeshPhysicalMaterial({ color: '#E7A9B0', roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.2 }), hip, [hc.x, hc.y, hc.z]);
      const cup = new THREE.Group(); cup.position.copy(hc); cup.quaternion.setFromUnitVectors(V(0, 1, 0), dir); hip.add(cup);
      const por = new THREE.MeshStandardMaterial({ color: '#8F97A3', metalness: 1, roughness: 0.6, envMapIntensity: 1.2, bumpMap: boneT, bumpScale: 0.6, side: THREE.DoubleSide });
      hipCup = cup; hipHome = hc.clone(); hipDir = dir.clone(); M(new THREE.SphereGeometry(3.75, 64, 32, 0, TAU, 0, PI * 0.36), por, cup); const lin = M(new THREE.SphereGeometry(3.3, 64, 32, 0, TAU, 0, PI * 0.4), poly.clone(), cup); lin.material.side = THREE.DoubleSide;  }
    // ---- pacemaker: titanium can, clear header with two connector blocks, silicone lead
    const pace = new THREE.Group(); rig.add(pace);
    { const sh = new THREE.Shape(); sh.moveTo(-3.6, 3.2); sh.lineTo(3.6, 3.2); sh.bezierCurveTo(5.6, 3.2, 5.6, -1, 4.6, -2.8); sh.bezierCurveTo(3.4, -5.2, -3.4, -5.2, -4.6, -2.8); sh.bezierCurveTo(-5.6, -1, -5.6, 3.2, -3.6, 3.2);
      const can = new THREE.MeshStandardMaterial({ color: '#D5DAE2', emissive: '#4A525E', emissiveIntensity: 0.6, metalness: 1, roughness: 0.34, envMapIntensity: 1.6, bumpMap: tools.mat.satin(1).bumpMap, bumpScale: 0.05 });
      M(extrude(sh, 0.9, 0.55), can, pace);
      const hs = new THREE.Shape(); hs.moveTo(-3.3, 3.3); hs.lineTo(3.4, 3.3); hs.bezierCurveTo(3.9, 5.3, 1.6, 5.9, 0, 5.9); hs.bezierCurveTo(-2.0, 5.9, -3.6, 5.2, -3.3, 3.3);
      const hd = M(extrude(hs, 0.8, 0.35), tools.glassMaterial({ tint: '#CFE4FF', body: 0.22, rim: 0.7, spec: 2.2 }), pace); hd.renderOrder = 3;
      for (const y of [4.0, 5.0]) { const b = M(new THREE.CylinderGeometry(0.34, 0.34, 3.6, 16), chrome(1.6, 0.25), pace, [0.6, y, 0], [0, 0, PI / 2]); b.renderOrder = 2; }
      const lt = canvasTex(512, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#39414E'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 64px Inter, Arial, sans-serif'; c.fillText('PACEMAKER', w / 2, 96, 470); c.font = '700 34px Inter, Arial, sans-serif'; c.fillStyle = '#5A6472'; c.fillText('PULSE GENERATOR', w / 2, 170); });
      M(new THREE.PlaneGeometry(7.4, 3.7), new THREE.MeshBasicMaterial({ map: lt, transparent: true }), pace, [0, -0.6, 1.02]); }
    const leadM = new THREE.MeshPhysicalMaterial({ color: '#B9C6D6', roughness: 0.3, clearcoat: 0.8, envMapIntensity: 1.0 });
    let lead = null, leadKey = '';
    // ---- stent: a zigzag mesh of polished wire inside a coronary artery (wall cut open in front)
    const stent = new THREE.Group(); rig.add(stent);
    { const wall = new THREE.MeshPhysicalMaterial({ color: '#C25A52', roughness: 0.45, clearcoat: 0.5, clearcoatRoughness: 0.3, envMapIntensity: 0.6, side: THREE.DoubleSide });
      // the artery, cut open lengthwise toward the viewer: a thick half pipe (pink-red wall, cut faces), dark lumen
      const gap = 1.3, sec = new THREE.Shape(); sec.absarc(0, 0, 2.05, PI + gap, 3 * PI - gap, false); sec.absarc(0, 0, 1.72, 3 * PI - gap, PI + gap, true); sec.closePath();
      const sg = new THREE.ExtrudeGeometry(sec, { depth: 26, bevelEnabled: false, curveSegments: 48 }); sg.translate(0, 0, -13); sg.rotateY(PI / 2); M(sg, wall, stent);
      M(new THREE.CylinderGeometry(1.7, 1.7, 26, 48, 1, true), new THREE.MeshPhysicalMaterial({ color: '#5E1216', roughness: 0.5, clearcoat: 0.4, side: THREE.BackSide }), stent, null, [0, 0, PI / 2]);
      // plaque, pressed flat against the wall behind the struts
      const pm = new THREE.MeshPhysicalMaterial({ color: '#D9B866', roughness: 0.55, clearcoat: 0.3, bumpMap: fibreTex(), bumpScale: 0.5 });
      for (const [x, a, L] of [[-1.5, -2.2, 3.4], [2.6, -1.2, 2.6], [0.6, -2.9, 2.2]]) { const pl = M(new THREE.SphereGeometry(1, 32, 24), pm, stent, [x, 1.56 * Math.sin(a), 1.56 * Math.cos(a)]); pl.scale.set(L, 0.9, 0.2); pl.rotation.x = -a + PI / 2 + PI / 2; }
      const wm = new THREE.MeshStandardMaterial({ color: '#DCE2EA', metalness: 1, roughness: 0.16, envMapIntensity: 2.0 }), R = 1.5, n = 7, L = 1.75;
      for (let k = 0; k < n; k++) { const x0 = (k - (n - 1) / 2) * L, pts = []; for (let i = 0; i < 48; i++) { const a2 = (i / 48) * TAU, tri = Math.abs(((i / 48) * 8 + (k % 2) * 0.5) % 1 - 0.5) * 4 - 1; pts.push([x0 + 0.62 * tri, R * Math.cos(a2), R * Math.sin(a2)]); } M(tubeG(pts, 0.1, 240, true, 8), wm, stent);
        if (k < n - 1) for (let j = 0; j < 4; j++) { const a2 = ((j + (k % 2) * 0.5) / 4) * TAU; M(tubeG([[x0 + 0.6, R * Math.cos(a2), R * Math.sin(a2)], [x0 + L - 0.6, R * Math.cos(a2), R * Math.sin(a2)]], 0.09, 4, false, 8), wm, stent); } } }
    const G = { knee, hip, pace, stent };
    // s: { knee | hip | pace | stent: [x, y, z, scale, rotY, rotZ, rotX] | null, lead: [[x, y, z], ...] | null (world points) }
    const set = (s = {}) => {
      for (const k of Object.keys(G)) { const p = s[k], g = G[k]; g.visible = !!p; if (p) { g.position.set(p[0], p[1], p[2] || 0); g.scale.setScalar(p[3] ?? 1); g.rotation.set(p[6] || 0, p[4] || 0, p[5] || 0); } }
      { const q = 1 - (s.hipSeat ?? 1); hipCup.position.copy(hipHome).addScaledVector(hipDir, q * 6); }
      const key = s.lead ? JSON.stringify(s.lead) : ''; if (key !== leadKey) { if (lead) { rig.solid.remove(lead); lead.geometry.dispose(); lead = null; } if (s.lead) { lead = M(tubeG(s.lead, 0.42, 96, false, 12), leadM); rig.add(lead); } leadKey = key; }
      if (lead) lead.visible = !!s.lead;
    };
    return { rig, set };
  });

  // ══════════════════════════════════════════════════════════════ world: the capsule
  const Kw = lazy(() => {
    const rig = st.rig('cap'), a = tools.capsule(rig, {}), b = tools.capsule(rig, { colorA: '#F4F2EC', colorB: '#E6E3DA' });
    return { rig, set(kind, rot, tilt, sc = 1) { a.group.visible = kind !== 'dummy'; b.group.visible = kind === 'dummy'; for (const h of [a, b]) { h.group.rotation.set(tilt || 0.25, 0.5, rot); h.group.scale.setScalar(sc); } } };
  });
  // the capsule (about `len` px long) with its verdict: a green tick or a red cross; p = 0..1 arrival, m = 0..1 the mark
  const capsule = (ctx, t, cx, cy, len, verdict, p = 1, m = 1, kind) => {
    if (p <= 0) return; const Kc = Kw(), ppm = 14, e = ease.outBack(clamp(p));
    ctx.save(); ctx.globalAlpha *= clamp(p * 3);
    st.aim(0, 0, cx, cy - (1 - e) * 60, ppm, { az: 0, el: 0.1 });
    st.draw(ctx, Kc.rig, t, () => Kc.set(kind, -0.9 + 0.06 * Math.sin(t * 1.6 + cx), 0.25, len / 266), { ...TL, key: 0.7, envIntensity: 0.9, bloom: 0.22 });
    if (verdict && m > 0 && !kit.pass.cover2) { const r = len * 0.3, x = cx + len * 0.36, y = cy + len * 0.3, col = verdict === 'yes' ? YES : NO, k = ease.outBack(clamp(m));
      ctx.save(); ctx.translate(x, y); ctx.scale(k, k); glow(ctx, 0, 0, r * 2.6, col, 0.35 * clamp(m)); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = '#06090F'; ctx.fill(); ctx.lineWidth = r * 0.16; ctx.strokeStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 16; ctx.stroke();
      ctx.lineWidth = r * 0.26; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); if (verdict === 'yes') { ctx.moveTo(-r * 0.48, r * 0.02); ctx.lineTo(-r * 0.12, r * 0.38); ctx.lineTo(r * 0.5, -r * 0.36); } else { ctx.moveTo(-r * 0.38, -r * 0.38); ctx.lineTo(r * 0.38, r * 0.38); ctx.moveTo(r * 0.38, -r * 0.38); ctx.lineTo(-r * 0.38, r * 0.38); } ctx.stroke(); ctx.restore(); }
    ctx.restore();
  };

  // ══════════════════════════════════════════════════════════════ world: the molar in bone, cut open
  const Tw = lazy(() => {
    const rig = st.rig('tooth');
    const tooth = teeth.mandMolar(rig, { view: 'cut', canals: 'shaped', restoration: false, pulp: false, shaped: { size: 0.32, taper: 0.045 }, capRes: 96 });
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: 19.5, pad: 3.4, pxmm: 100, teeth: tissue.row([{ ext: tooth, crownW: 10.8 }], { center: 0 }) });
    polish(jaw, [tooth]);
    // dentin stays warm ivory-tan, only the canal and access walls are dark, so the canal reads as a narrow lumen
    { const u = tooth.parts.body.material.userData.u; if (u && u.uDen) u.uDen.value.set('#8E7448'); for (const k of Object.keys(tooth.parts)) if (/^wall/.test(k) && tooth.parts[k] && tooth.parts[k].material) tooth.parts[k].material.color.set('#2E2117'); }
    const g = tooth.group, cD = tooth.canals.find(c => c.name === 'D') || tooth.canals[tooth.canals.length - 1], cM = tooth.canals.find(c => c.name === 'M') || tooth.canals[0];
    const file = tools.kFile(null, { parent: g, path: cD, uTip: 2, size: 25, len: 25, stop: 19, pos: [0, 0, cD.z + 0.08] });
    const gps = [cM, cD].map(c => tools.fill(null, { parent: g, path: c, radius: u => c.radius(Math.max(0, u)), uA: 0.2, uB: c.uEnd - 0.8, material: 'gp', endA: 'flat', endB: 'dome', pos: [0, 0, c.z] }));
    const core = tools.blob(null, { parent: g, material: 'composite', r: 2.6, squash: 0.9, lumps: 0.03, pos: [0, 2.6, 0.4] }); core.group.scale.set(1.25, 1.35, 0.5);
    const lp = (x, y, z = 0) => tooth.pt([x, y, z]), cu = (c, u, dx = 0, z = 0.3) => { const p = c.at(u); return lp(p.x + dx, p.y, c.z + z); };
    // s: { file: u of the tip | null, canal: 'M' | 'D', spin, gp: bool }
    const set = (s = {}) => {
      file.group.visible = s.file != null; if (s.file != null) { const c = s.canal === 'M' ? cM : cD; file.group.position.z = c.z + 0.08; file.update({ path: c, uTip: s.file, rot: s.spin || 0 }); }
      gps.forEach(h => { h.group.visible = !!s.gp; }); core.group.visible = !!s.gp;
    };
    return { rig, tooth, jaw, cD, cM, set, lp, cu };
  });

  // ══════════════════════════════════════════════════════════════ world: an untouched molar that chews (b8)
  // a vein in the gum and bone beside the tooth, chains of cocci, a bitten piece of apple under the upper molar, a mouth mirror
  const NB = 60;
  const Vw = lazy(() => {
    const rig = st.rig('chew');
    const tooth = teeth.mandMolar(rig, { view: 'cut', capRes: 72 });
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: 19.5, pad: 3.4, pxmm: 72, teeth: tissue.row([{ ext: tooth, crownW: 10.8 }], { center: 0 }) });
    { const fm = jaw.face.material; fm.clearcoat = 0.6; fm.clearcoatRoughness = 0.2; fm.envMapIntensity = 0.85; fm.color.setScalar(0.8); const cm = tooth.parts.cap.material; cm.clearcoat = 0.65; cm.clearcoatRoughness = 0.14; cm.envMapIntensity = 0.85; cm.color.setScalar(0.9); }
    const J = jaw.group, toL = v => J.worldToLocal(v.clone()), su = toL(jaw.tooth[0].anchor.sulcus[1]), mg = toL(jaw.tooth[0].anchor.margin[1]);
    const veinPts = [[mg.x + 1.5, mg.y - 1.3, 0.5], [mg.x + 1.9, mg.y - 4, 0.55], [mg.x + 2.4, -8, 0.6], [mg.x + 1.9, -13, 0.6], [mg.x + 2.3, -19, 0.6]];
    const vcurve = new THREE.CatmullRomCurve3(veinPts.map(p => V(...p)));
    const vein = M(new THREE.TubeGeometry(vcurve, 64, 0.62, 16), new THREE.MeshPhysicalMaterial({ color: '#4A5FC0', roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.15, envMapIntensity: 1.0, transparent: true, opacity: 0.78 }), J);
    const bugs = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshPhysicalMaterial({ color: '#B8FFD0', roughness: 0.3, emissive: '#3DDC84', emissiveIntensity: 1.3 }), NB); bugs.frustumCulled = false; bugs.renderOrder = 5; J.add(bugs);
    // a bitten piece of apple: red skin on top, pale flesh where it was bitten off
    const apple = new THREE.Group(); J.add(apple);
    { const ag = new THREE.SphereGeometry(1, 72, 48), P = ag.attributes.position, col = [], R = mulberry32(21), skin = new THREE.Color('#B3202A'), skin2 = new THREE.Color('#C9552E'), flesh = new THREE.Color('#EFE2B4'), c = new THREE.Color();
      for (let i = 0; i < P.count; i++) { let x = P.getX(i) * 4.4, y = P.getY(i) * 2.1, z = P.getZ(i) * 3.3; const ny = P.getY(i);
        y -= 0.25 * Math.exp(-(x * x + z * z) / 2.5) * (ny > 0 ? 1 : 0);                       // dimple
        const bx = x - 4.4, by = y - 0.7, d = Math.hypot(bx, by, z); let bit = 0; if (d < 2.5) { const k = 2.5 / Math.max(d, 0.4); x = 4.4 + bx * k; y = 0.7 + by * k; z = z * k; bit = 1; }
        if (ny < -0.15) { bit = Math.max(bit, clamp((-ny - 0.15) * 4)); y = Math.max(y, -1.25 + 0.12 * Math.sin(x * 2.1) * Math.cos(z * 1.7)); }   // the underside is cut flesh too
        P.setXYZ(i, x, y, z); c.copy(skin).lerp(skin2, 0.5 + 0.5 * Math.sin(x * 1.3 + z * 2.1)).lerp(flesh, bit); col.push(c.r, c.g, c.b); }
      ag.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); ag.computeVertexNormals();
      M(ag, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.25, envMapIntensity: 0.7 }), apple); }
    // the upper molar that bites on it (whole, crown down)
    const up = teeth.maxMolar(rig, { view: 'whole', flip: true }); J.add(up.group); up.group.rotation.set(0, 0, PI);
    const mirror = tools.mirror(null, { parent: J, d: 5.5, handleLen: 30, env: 1.8 }); mirror.group.traverse(o => { if (o.isMesh && o.geometry.type === 'CircleGeometry') o.material = new THREE.MeshStandardMaterial({ color: '#E8EEF6', metalness: 0.9, roughness: 0.08, envMapIntensity: 2.6, emissive: '#FFFFFF', emissiveIntensity: 0.5,
      // what the glass shows: a soft, out-of-focus picture of gum and tooth, and the lamp
      emissiveMap: canvasTex(256, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#9FB2CC'); g.addColorStop(0.5, '#5E6E88'); g.addColorStop(1, '#2C3648'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.filter = 'blur(14px)'; c.fillStyle = '#D98C80'; c.beginPath(); c.ellipse(150, 190, 90, 40, 0.2, 0, 7); c.fill(); c.fillStyle = '#E9E2CC'; c.beginPath(); c.ellipse(140, 120, 55, 45, 0, 0, 7); c.fill(); c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(70, 60, 26, 12, -0.6, 0, 7); c.fill(); c.filter = 'none'; }) }); });
    const tp = toL(tooth.pt('top')), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), S3 = V(1, 1, 1);
    // path of a chain: out of the sulcus, through the gum into the vein, then down the vein
    const bpath = f => { if (f < 0.22) { const q = f / 0.22; return V(lerp(su.x + 0.1, veinPts[0][0], q), lerp(su.y + 0.2, veinPts[0][1], q) + 0.5 * Math.sin(q * PI), 0.9); } const p = vcurve.getPoint((f - 0.22) / 0.78); p.z += 0.75; return p; };
    // s: { vein, chains: [phase 0..1, ...], per: cocci per chain, bugR, bite 0..1 | null (apple + upper molar), mirror: [x, y, rot] | null }
    const set = (s = {}) => {
      vein.visible = !!s.vein; let n = 0; const per = s.per || 4, br = s.bugR || 0.3;
      if (s.chains) for (const ph of s.chains) { if (ph == null || ph <= 0 || ph >= 1) continue; { const ci = n; for (let k = 0; k < per && n < NB; k++) { const f = ph - k * 0.03; if (f <= 0 || f >= 1) continue; const p = bpath(f); p.x += 0.22 * Math.sin(ci * 2.3 + k * 1.1); S3.setScalar(br); M4.compose(p, Q, S3); bugs.setMatrixAt(n++, M4); } } }
      bugs.count = n; bugs.instanceMatrix.needsUpdate = true; bugs.visible = n > 0;
      const b = s.bite; apple.visible = up.group.visible = b != null;
      if (b != null) { apple.position.set(tp.x + 0.2, tp.y + 0.75 - 0.2 * b, 0.2); apple.scale.set(1 + 0.05 * b, 1 - 0.16 * b, 1); apple.rotation.z = 0.06; up.group.position.set(tp.x + 0.6, tp.y + 2.4 + 7.3 + (1 - b) * 2.4, 0); }
      mirror.group.visible = !!s.mirror; if (s.mirror) mirror.set({ pos: [s.mirror[0], s.mirror[1], 1.6], rot: [0.35, 0, s.mirror[2]] });
    };
    return { rig, tooth, jaw, set, su, mg, tp, toW: v => J.localToWorld(v.clone()) };
  });

  // ══════════════════════════════════════════════════════════════ world: the molar that is taken out
  const Xw = lazy(() => {
    const rig = st.rig('ext');
    const tooth = teeth.mandMolar(rig, { view: 'cut', capRes: 64 });
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: 19, pad: 3.2, pxmm: 80, teeth: tissue.row([{ ext: tooth, crownW: 10.8 }], { center: 0 }) });
    { const fm = jaw.face.material; fm.clearcoat = 0.6; fm.clearcoatRoughness = 0.2; fm.envMapIntensity = 0.85; fm.color.setScalar(0.8); const cm = tooth.parts.cap.material; cm.clearcoat = 0.65; cm.clearcoatRoughness = 0.14; cm.envMapIntensity = 0.85; cm.color.setScalar(0.9);
      const u = tooth.parts.body.material.userData.u; if (u && u.uEnCut) u.uEnCut.value.set('#D6D0BC');                     // opaque, pearly enamel on the cut
      if (jaw.materials && jaw.materials.cortex) jaw.materials.cortex.color.multiplyScalar(0.5); }                         // the cut ends of the block stay in shadow
    const home = tooth.group.position.clone(), J = jaw.group;
    // the socket behind the tooth: a dark red hollow, wet
    { const tx = canvasTex(256, 512, (x) => { let gr = x.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#7A1F22'); gr.addColorStop(0.5, '#4A1218'); gr.addColorStop(1, '#22080C'); x.fillStyle = gr; x.fillRect(0, 0, 256, 512); gr = x.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, 'rgba(0,0,0,0.5)'); gr.addColorStop(0.3, 'rgba(0,0,0,0)'); gr.addColorStop(0.7, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.5)'); x.fillStyle = gr; x.fillRect(0, 0, 256, 512); });
      const m = M(new THREE.PlaneGeometry(12.5, 16.5), new THREE.MeshPhysicalMaterial({ map: tx, roughness: 0.3, clearcoat: 0.8 }), J); m.position.set(home.x, home.y - 7.2, -0.7); }
    const blood = tools.drops(null, { parent: J, n: 8, material: 'clot', r: 0.4 });
    const AP = [[-2.7, -14.2], [4.0, -13.2]];
    const pools = AP.map(([x, y], i) => tools.blob(null, { parent: J, material: 'clot', r: 1.3, squash: 0.75, lumps: 0.1, seed: 4 + i, pos: [home.x + x, home.y + y + 0.75, -0.2] }));
    // extraction forceps, steel: the facial beak on the crown in front of the cut, the lingual beak behind it, the joint and the handles above
    const fc = new THREE.Group(); tooth.group.add(fc); fc.rotation.y = 0.24;
    { const stl = softSteel();
      const bF = spline2([[0.3, 4.5], [2.6, 5.6], [5.5, 5.7], [9, 4.7], [13, 2.7], [18, 0.9]]), bL = u => { const p = bF(u); return [p[0], -p[1]]; };
      const bw = u => lerp(2.8, 4.4, Math.min(1, u * 1.5)) * (u < 0.08 ? 0.55 + u * 5.6 : 1), bt = u => lerp(0.8, 2.0, u);
      M(loft(bF, bw, bt, { bow: () => 0.55 }), stl, fc); M(loft(bL, bw, bt, { bow: () => -0.55 }), stl, fc);
      M(new THREE.CylinderGeometry(1.7, 1.7, 6.6, 40), stl, fc, [0, 18.6, 0], [0, 0, PI / 2]);
      for (const sg of [1, -1]) M(loft(u => [18.6 + 34 * u, -sg * (0.7 + 3.4 * u)], u => lerp(5.2, 6.4, u), () => 2.3, { bow: () => -sg * 0.5, x: u => 9 * Math.pow(u, 1.4) }), stl, fc); }
    const top = tooth.pt('top');
    // s: { lift mm, rock rad, forceps: bool, bleed (seconds since the tooth left) }
    const set = (s = {}) => {
      tooth.group.position.set(home.x, home.y + (s.lift || 0), home.z); tooth.group.rotation.z = s.rock || 0; fc.visible = !!s.forceps;
      const b = s.bleed, L = s.lift || 0; pools.forEach((h, i) => { const q = b == null ? 0 : ease.out3(clamp((b - i * 0.2) / 1.4)); h.group.visible = q > 0.02; h.group.scale.set(Math.max(0.01, q), 0.35 + 0.65 * q, 0.45); });
      blood.update({ drops: k => { if (b == null || b < 0) return null; const a = AP[k % 2], f = (b * 0.75 + k * 0.29) % 1, y0 = home.y + a[1] + L - 0.1, y1 = home.y + a[1] + 1.2; if (y0 < y1 + 0.5) return null; return { x: home.x + a[0] + 0.3 * Math.sin(k * 3), y: lerp(y0, y1, f * f), z: 0.5, r: 0.34 * Math.min(1, (1 - f) * 5, f * 8 + 0.3), stretch: 1.7 }; } });
    };
    return { rig, tooth, jaw, set, top, home };
  });

  // ══════════════════════════════════════════════════════════════ world: oral surgery, seen from the facial side (b5)
  // a whole molar in its bone and gingiva; the scalpel cuts along the gum margin, the flap is folded down and held by a
  // retractor, a round window in the bone over the distal root shows the root end cut flat
  const Sw = lazy(() => {
    const rig = st.rig('surg'), G = new THREE.Group(); rig.add(G);
    teeth.mandMolar(rig, { view: 'whole' });
    const WX = 9.4, BOT = -21, CR = -1.7, wc = [3.9, -11.5], wr = 2.55, ZF = 5.3;
    const bt = canvasTex(256, 256, (c, w, h) => { const R = mulberry32(13); c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const v = 128 + (R() - 0.5) * 70; c.fillStyle = `rgba(${v},${v},${v},0.5)`; c.beginPath(); c.arc(R() * w, R() * h, 0.8 + R() * 2.2, 0, 7); c.fill(); } }, false); bt.wrapS = bt.wrapT = THREE.RepeatWrapping; bt.repeat.set(0.12, 0.12);
    const boneM = new THREE.MeshPhysicalMaterial({ color: '#CDBA90', roughness: 0.6, clearcoat: 0.25, clearcoatRoughness: 0.4, bumpMap: bt, bumpScale: 0.35, envMapIntensity: 0.6 });
    { const bs = new THREE.Shape(); bs.moveTo(-WX, BOT); bs.lineTo(WX, BOT); bs.lineTo(WX, CR + 0.9); bs.quadraticCurveTo(5.6, CR + 1.3, 3.2, CR - 0.3); bs.quadraticCurveTo(0, CR - 1.0, -3.2, CR - 0.3); bs.quadraticCurveTo(-5.6, CR + 1.3, -WX, CR + 0.9); bs.closePath();
      const hp = new THREE.Path(); hp.absarc(wc[0], wc[1], wr, 0, TAU, true); bs.holes.push(hp);
      const bg = new THREE.ExtrudeGeometry(bs, { depth: 5.6, bevelEnabled: true, bevelThickness: 0.3, bevelSize: 0.3, bevelSegments: 3, curveSegments: 40 }); bg.translate(0, 0, ZF - 5.9); M(bg, boneM, G); }
    for (const [x, y, ry] of [[-3.1, -8, 6.2], [3.7, -5.2, 3.3]]) { const e = M(new THREE.SphereGeometry(1, 32, 24), boneM, G, [x, y, ZF - 1.0]); e.scale.set(2.0, ry, 1.4); }
    // inside the window: the dark crypt, the root end cut flat (dentin, gutta-percha in the canal), a bleeding rim
    const crypt = new THREE.Group(); G.add(crypt);
    { M(new THREE.CircleGeometry(wr + 0.2, 48), new THREE.MeshBasicMaterial({ color: '#1E080C' }), crypt, [wc[0], wc[1], 2.5]);
      const dm = new THREE.MeshPhysicalMaterial({ color: '#D9C28E', roughness: 0.5, clearcoat: 0.35, envMapIntensity: 0.6 });
      M(new THREE.CylinderGeometry(1.35, 1.2, 3.4, 40), dm, crypt, [wc[0] - 0.05, wc[1] + 1.45, 3.75]);
      const face = M(new THREE.CircleGeometry(1.2, 40), new THREE.MeshPhysicalMaterial({ color: '#E6D2A2', roughness: 0.4, clearcoat: 0.5 }), crypt, [wc[0] - 0.05, wc[1] - 0.2, 3.85], [0.95, 0, 0]); face.scale.y = 1.2;
      M(new THREE.CircleGeometry(0.34, 24), new THREE.MeshPhysicalMaterial({ color: '#F0875A', roughness: 0.5 }), face, [0, 0, 0.02]);
      const rim = M(new THREE.TorusGeometry(wr + 0.02, 0.2, 12, 56), new THREE.MeshPhysicalMaterial({ color: '#8E1C24', roughness: 0.3, clearcoat: 0.8 }), crypt, [wc[0], wc[1], ZF - 0.05]); rim.scale.z = 0.5; }
    let cover = null, coverK = -1;
    // the gingiva: one sheet in front of the bone, scalloped margin; it folds down over a small roll
    const margin = x => 1.9 - 1.0 * Math.exp(-(x * x) / 14) + 0.8 * Math.exp(-Math.pow(Math.abs(x) - 5.6, 2) / 3), z0 = x => ZF + 0.5 + 0.2 * Math.exp(-(x * x) / 30);
    const NX = 44, NY = 80, fg = new THREE.PlaneGeometry(2 * WX, 1, NX, NY), FP = fg.attributes.position, base = [];
    for (let i = 0; i < FP.count; i++) { const x = FP.getX(i), v = FP.getY(i) + 0.5; base.push([x, lerp(BOT, margin(x), v)]); }
    const gt = canvasTex(256, 256, (c, w, h) => { const R = mulberry32(31); c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(80,80,80,${0.25 + R() * 0.3})`; c.beginPath(); c.arc(R() * w, R() * h, 1.6 + R() * 1.6, 0, 7); c.fill(); } }, false); gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(5, 6);
    const FC = new Float32Array(FP.count * 3); fg.setAttribute('color', new THREE.BufferAttribute(FC, 3)); const cGin = new THREE.Color('#FFB8AA'), cMuc = new THREE.Color('#F28C86'), cIn = new THREE.Color('#B8424A');
    M(fg, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.45, clearcoat: 0.45, clearcoatRoughness: 0.3, bumpMap: gt, bumpScale: 0.2, sheen: 0.9, sheenRoughness: 0.5, sheenColor: new THREE.Color('#FFD2C6'), emissive: '#6A2E2A', emissiveIntensity: 0.55, envMapIntensity: 1.0, side: THREE.DoubleSide }), G);
    const RR = 0.95, foldY = f => lerp(3.4, -15.6, f);
    const fold = f => { const yf = foldY(f); for (let i = 0; i < FP.count; i++) { const [x, y] = base[i], z = z0(x), d = y - yf, k = clamp((d - 0.6) / 0.8), cc = cGin.clone().lerp(cMuc, clamp((-4.5 - y) / 4)).lerp(cIn, k); FC[i * 3] = cc.r; FC[i * 3 + 1] = cc.g; FC[i * 3 + 2] = cc.b; if (d <= 0) FP.setXYZ(i, x, y, z); else if (d < PI * RR) { const a = d / RR; FP.setXYZ(i, x, yf + RR * Math.sin(a), z + RR * (1 - Math.cos(a))); } else FP.setXYZ(i, x, yf - (d - PI * RR), z + 2 * RR + 0.15 * Math.sin(x * 0.9)); } FP.needsUpdate = true; fg.attributes.color.needsUpdate = true; fg.computeVertexNormals(); };
    // the incision along the margin
    const cutPts = []; for (let i = 0; i <= 40; i++) { const x = lerp(WX - 0.6, -WX + 0.6, i / 40); cutPts.push([x, margin(x) - 0.12, z0(x) + 0.06]); }
    const cutG = tubeG(cutPts, 0.16, 120, false, 8), cutM = M(cutG, new THREE.MeshPhysicalMaterial({ color: '#8A0F18', roughness: 0.25, clearcoat: 1 }), G);
    const scalpel = tools.scalpel(rig, { blade: '15c', handleLen: 40, env: 1.9 }); { const sm = softSteel(); sm.side = THREE.DoubleSide; sm.emissive.set('#56606C'); sm.emissiveIntensity = 0.55; scalpel.group.traverse(o => { if (o.isMesh) o.material = sm; }); }
    // the retractor: a polished blade on the folded flap, its shank leaving downward
    const ret = new THREE.Group(); G.add(ret);
    { const stl = softSteel();
      stl.emissive.set('#56606C'); stl.emissiveIntensity = 0.4; const rs = new THREE.Shape(), w = 6.4, h = 2.3, r = 1.1; rs.moveTo(-w + r, -h); rs.lineTo(w - r, -h); rs.quadraticCurveTo(w, -h, w, -h + r); rs.lineTo(w, h - r); rs.quadraticCurveTo(w, h, w - r, h); rs.lineTo(-w + r, h); rs.quadraticCurveTo(-w, h, -w, h - r); rs.lineTo(-w, -h + r); rs.quadraticCurveTo(-w, -h, -w + r, -h);
      M(extrude(rs, 0.5, 0.22), stl, ret, null, [0.3, 0, 0]); M(tubeG([[0, -1.6, 0.4], [1.2, -6, 1.6], [3.5, -14, 4], [6, -26, 8]], 1.0, 32, false, 16), stl, ret); }
    const anchor = { win: V(wc[0], wc[1], ZF), marginD: V(6.5, margin(6.5), ZF + 0.4) };
    // s: { cut 0..1 (the incision runs distal to mesial), away 0..1 (the scalpel leaves), flap 0..1, win 0..1 }
    const set = (s = {}) => {
      const c = clamp(s.cut ?? 0), f = clamp(s.flap ?? 0), w = clamp(s.win ?? 0), aw = clamp(s.away ?? 0);
      fold(ease.io2(f));
      cutM.visible = c > 0.02 && f < 0.08; cutG.setDrawRange(0, Math.floor(c * 120) * 8 * 6);
      const sx = lerp(WX - 0.6, -WX + 0.6, c); scalpel.group.visible = aw < 0.98; scalpel.set({ pos: [sx - 0.3 + aw * 7, margin(sx) - 0.15 + aw * 16 + 0.12 * Math.sin(c * 40), z0(sx) + 0.5 + aw * 3], rot: -0.42 - 0.2 * aw, scale: 0.85 });
      ret.visible = f > 0.25; { const q = ease.out3(inv(0.25, 0.95, f)); ret.position.set(-0.6, foldY(ease.io2(f)) - 2.9 - (1 - q) * 9, ZF + 2 * RR + 0.75); }
      const k = Math.round(w * 40); if (k !== coverK) { if (cover) { G.remove(cover); cover.geometry.dispose(); cover = null; } if (k < 40) { cover = M(k === 0 ? new THREE.CircleGeometry(wr + 0.1, 48) : new THREE.RingGeometry((wr + 0.1) * (k / 40), wr + 0.1, 48), boneM, G, [wc[0], wc[1], ZF + 0.02]); } coverK = k; }
      crypt.visible = w > 0.01;
    };
    return { rig, set, anchor };
  });

  // ══════════════════════════════════════════════════════════════ 2D bits
  // a small infected valve: ring, three cusps, a tan vegetation
  const vIcon = (ctx, x, y, r, a = 1, col = '#E9B7A6') => { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = rgba(col, 0.22); ctx.fill(); ctx.lineWidth = r * 0.2; ctx.strokeStyle = col; ctx.stroke(); ctx.lineWidth = r * 0.13; ctx.lineCap = 'round'; ctx.beginPath(); for (let i = 0; i < 3; i++) { const an = -PI / 2 + i * TAU / 3; ctx.moveTo(0, 0); ctx.lineTo(Math.cos(an) * r * 0.82, Math.sin(an) * r * 0.82); } ctx.stroke(); ctx.fillStyle = '#D7B06A'; ctx.shadowColor = '#D7B06A'; ctx.shadowBlur = 8; ctx.beginPath(); ctx.arc(r * 0.3, r * 0.2, r * 0.36, 0, TAU); ctx.arc(-r * 0.1, r * 0.42, r * 0.24, 0, TAU); ctx.fill(); ctx.restore(); };
  // a round window onto another picture
  const porthole = (ctx, cx, cy, r, p, col, fn) => { if (p <= 0) return; const rr = r * ease.outBack(clamp(p)); ctx.save(); ctx.globalAlpha *= clamp(p * 2.5); ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rr, 0, TAU); ctx.clip(); const g = ctx.createRadialGradient(cx, cy - rr * 0.3, rr * 0.1, cx, cy, rr); g.addColorStop(0, '#15233F'); g.addColorStop(1, '#070B14'); ctx.fillStyle = g; ctx.fillRect(cx - rr, cy - rr, 2 * rr, 2 * rr); fn(); ctx.restore(); ctx.beginPath(); ctx.arc(cx, cy, rr, 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 18; ctx.stroke(); ctx.restore(); };
  const plate = (ctx, x, y, w, h, col, big, small, o = {}) => { panel(ctx, x, y, w, h, { accent: col }); const s = kit.fit ? Math.min(o.size || 58, 200) : 58; text(ctx, big, x + (o.pad ?? 28), y + h * 0.5 + (small ? -4 : s * 0.34), { size: o.size || 58, weight: 800, fam: F.display, color: col, track: -1.5, glow: 12 }); if (small) text(ctx, small, x + (o.pad ?? 28), y + h * 0.5 + 44, { size: 34, weight: 600, fam: F.text, color: C.ink }); };

  const chip = (ctx, str, cx, y, a, col = C.ink) => { if (a <= 0) return; const w = measure(ctx, str, { size: 30, weight: 800, fam: F.mono, track: 3 }) + 44; rrect(ctx, cx - w / 2, y - 40, w, 58, 10, { fill: rgba('#070A11', 0.9), stroke: rgba(col, 0.6), width: 2, alpha: a }); mono(ctx, str, cx, y, { size: 30, weight: 800, align: 'center', color: col, alpha: a }); };
  const T = Object.fromEntries(beats.map(b => [b.id, b.t0])); T.b1 = 0;

  // ---------------------------------------------------------------- drawing the heart, the devices and the conditions
  const drawHeart = (ctx, t, cx, cy, ppm, s = {}, o = {}) => { const H = Hw(); st.aim(0, 0, cx, cy, ppm, { az: (o.az ?? 0) + 0.12 * Math.sin(t * 0.5), el: o.el ?? 0.06 }); st.draw(ctx, o.rigs ? [H.rig, ...o.rigs] : H.rig, t, tt => { H.set({ t: tt, ...(typeof s === 'function' ? s(tt) : s) }); if (o.update) o.update(tt); }, { ...OL(t), bloom: 0.2, ...(o.light || {}) }); };
  const drawDev = (ctx, t, wx, wy, cx, cy, ppm, s, o = {}) => { const D = Dw(); st.aim(wx, wy, cx, cy, ppm, { az: (o.az ?? 0) + 0.1 * Math.sin(t * 0.6 + 1), el: o.el ?? 0.08 }); st.draw(ctx, D.rig, t, tt => D.set(typeof s === 'function' ? s(tt) : s), { ...ML, exposure: 0.78, envAngle: 0.4 + 0.6 * Math.sin(t * 0.5), bloom: 0.24, ...(o.light || {}) }); };
  const drawCond = (ctx, t, cx, cy, ppm, s, o = {}) => { const W = Cw(); st.aim(0, 0, cx, cy, ppm, { az: o.az ?? 0, el: o.el ?? 0.1 }); st.draw(ctx, W.rig, t, tt => W.set({ tt, ...(typeof s === 'function' ? s(tt) : s) }), { ...OL(t), bloom: 0.2 }); };

  // ---- b1: the heart with its new valve; capsule + tick; the molar with a file; the knee; capsule + cross.
  const t1 = { valve: at('b1', 'valve'), anti: at('b1', 'antibiotic') - 0.1, root: at('b1', 'root') - 0.15, knee: at('b1', 'new', 1) - 0.15, not: at('b1', 'usually') - 0.08 };
  const s1 = {
    id: 'hook', t0: 0, t1: T.b2 + 0.25, accent: '#2A5FD0', fadeIn: 0,
    draw(ctx, t) {
      const mv = ease.io2(inv(t1.anti - 0.5, t1.anti + 0.3, t)), seated = ease.out3(inv(-0.6, t1.valve + 0.35, t));
      const hx = lerp(540, 250, mv), hy = lerp(1000, 790, mv), hp = lerp(25.5, 15.5, mv);
      const g0 = prog(t, 0, 0.6); glow(ctx, hx, hy - 30, 420 * (1 - 0.3 * mv), '#3A6BE0', 0.16 * g0);
      drawHeart(ctx, t, hx, hy + 60 * (hp / 27), hp, { seated }); fadeTop(ctx, 550, 690);
      // the knee
      const kn = ease.out3(inv(t1.knee - 0.2, t1.knee + 0.55, t));
      if (kn > 0) { ctx.save(); ctx.globalAlpha *= clamp(kn * 2); drawDev(ctx, t, 0, -2, 830 + (1 - kn) * 300, 810, 14.5, { knee: [0, 0, 0, 1, -0.55, 0] }, { az: 0.0 }); ctx.restore(); }
      // the molar with a file in its canal
      const tq = ease.out3(inv(t1.root, t1.root + 0.6, t));
      if (tq > 0) { const Tt = Tw(), u = lerp(3, Tt.cD.uWL, ease.io2(inv(t1.root + 0.2, t1.root + 1.5, t))) - 0.5 * (0.5 - 0.5 * Math.cos((t - t1.root) * 5)) * inv(t1.root + 1.5, t1.root + 1.7, t);
        ctx.save(); ctx.globalAlpha *= clamp(tq * 2); const p = Tt.lp(0, -4); st.aim(p.x, p.y, 540, 1130 + (1 - tq) * 40, 17, { az: 0.08 * Math.sin(t * 0.7), el: 0.04 });
        st.draw(ctx, Tt.rig, t, tt => Tt.set({ file: u, spin: tt * 3 }), { ...JL(t), bloom: 0.18 }); ctx.restore(); }
      clearHead(ctx, true); eraseBelow(ctx, 1300, 1345);
      if (kit.pass.cover) return;
      capsule(ctx, t, 250, 1150, 150, 'yes', prog(t, t1.anti, 0.45), prog(t, t1.anti + 0.25, 0.35));
      capsule(ctx, t, 830, 1150, 150, 'no', prog(t, t1.not - 0.3, 0.4), prog(t, t1.not, 0.35));
      const v = pv(Hw().anchor.valve); tagIn(ctx, v[0], v[1], 150, -190, 'NEW VALVE', sw(t, 0.25, t1.anti - 0.3, 0.3), GOLD);
      mono(ctx, 'NEW VALVE', 250, 1266, { align: 'center', color: C.ink, alpha: prog(t, t1.anti + 0.3, 0.3) });
      mono(ctx, 'NEW KNEE', 830, 1266, { align: 'center', color: C.ink, alpha: prog(t, t1.knee + 0.3, 0.3) });
    },
  };

  // ---- b2: the heart; four windows open onto the four conditions; a gold 4 in the middle.
  const WIN = [[214, 700], [866, 700], [214, 1130], [866, 1130]], WR = 168;
  const t2w = [at('b2', 'limits') - 0.1, at('b2', 'limits') + 0.22, at('b2', 'prophylaxis') - 0.05, at('b2', 'prophylaxis') + 0.3], t24 = at('b2', 'four') - 0.08;
  const condIn = (ctx, t, i, cx, cy, r, state = {}) => {
    if (i === 0) drawCond(ctx, t, cx, cy, r / 7.2, { which: 0, ring: 1, ...state }, { az: 0.1 });
    else if (i === 1) drawCond(ctx, t, cx, cy, r / 6.6, { which: 1, veg: 1, holeP: 0, ...state }, { az: 0, el: 0.1 });
    else if (i === 2) drawCond(ctx, t, cx, cy, Math.max(r / 8.4, 12), { which: 2, patch: 0, ...state }, { az: 0.0 });
    else drawHeart(ctx, t, cx, cy + r * 0.06, 16, { sutures: true, valve: false, scale: r / 16.5 / 16, ...state });
  };
  const s2 = {
    id: 'four', t0: T.b2 - 0.25, t1: T.b3 + 0.25, accent: '#B8862A',
    draw(ctx, t) {
      const z = ease.io2(inv(this.t0, t2w[0] + 0.2, t)), k = inv(this.t0, this.t1, t);
      ctx.save(); ctx.globalAlpha *= lerp(1, 0.5, ease.io2(inv(t2w[0] - 0.2, t2w[3] + 0.3, t)));
      drawHeart(ctx, t, 540, lerp(900, 960, z), lerp(17.5, 30, z) + 1.5 * k, {}, { az: lerp(-0.1, 0.05, z) }); ctx.restore();
      clearHead(ctx); eraseBelow(ctx, 1300, 1345);
      WIN.forEach(([x, y], i) => { const p = prog(t, t2w[i], 0.45); porthole(ctx, x, y, WR, p, GOLD, () => condIn(ctx, t, i, x, y, WR)); if (p > 0.5) { ctx.save(); ctx.globalAlpha *= clamp((p - 0.5) * 2); const bx = x + (i % 2 ? WR * 0.62 : -WR * 0.62), by = y - WR * 0.78; ctx.beginPath(); ctx.arc(bx, by, 26, 0, TAU); ctx.fillStyle = '#06090F'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = GOLD; ctx.stroke(); text(ctx, String(i + 1), bx, by + 12, { size: 34, weight: 800, fam: F.display, color: GOLD, align: 'center' }); ctx.restore(); } });
      const q = t - t24; if (q >= 0) { glow(ctx, 540, 915, 220, GOLD, 0.25 * clamp(q * 3)); ctx.save(); ctx.globalAlpha *= clamp(q * 4); ctx.beginPath(); ctx.arc(540, 915, 128, 0, TAU); ctx.fillStyle = rgba('#06090F', 0.82); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = rgba(GOLD, 0.6); ctx.stroke(); ctx.restore();
        hud.numeral(ctx, '4', 540, 985, q, { size: 210, color: GOLD, align: 'center' }); mono(ctx, 'HEART GROUPS', 540, 1090, { track: 1, align: 'center', color: C.ink, alpha: prog(t, at('b2', 'groups') - 0.05, 0.3) }); }
    },
  };

  // ---- b3: each condition large as it is named.
  const t3 = [T.b3 - 0.1, at('b3', 'past') - 0.2, at('b3', 'certain') - 0.2, at('b3', 'heart') - 0.12, T.b4 + 0.3];
  const t3r = at('b3', 'repair') - 0.2, t3lens = at('b3', 'valve') - 0.25, t3patch = at('b3', 'congenital') + 0.3;
  const L3 = [['Prosthetic valve', 'or repair material'], ['Past endocarditis', null], ['Certain congenital', 'heart defects'], ['Heart transplant', 'with valve disease']];
  const s3 = {
    id: 'list', t0: T.b3 - 0.25, t1: T.b4 + 0.25, accent: '#B8862A',
    draw(ctx, t) {
      for (let i = 0; i < 4; i++) {
        const a = Math.min(prog(t, t3[i], 0.35), 1 - prog(t, t3[i + 1] - 0.1, 0.3)); if (a <= 0 || (i === 3 && t < t3[3])) continue;
        const lt = t - t3[i], zz = 1 + 0.04 * lt;
        ctx.save(); ctx.globalAlpha *= a; glow(ctx, 540, 880, 420, i === 2 ? '#B23A3A' : '#3A6BE0', 0.12);
        if (i === 0) drawCond(ctx, t, 540, 800, 42 * zz, { which: 0, ring: ease.out3(inv(t3r, t3r + 0.6, t)) }, { az: 0.12 });
        else if (i === 1) drawCond(ctx, t, 540, 820, 54 * zz, { which: 1, veg: 1 - ease.io2(inv(t3[1] + 0.45, t3[1] + 1.25, t)), holeP: ease.out3(inv(t3[1] + 0.9, t3[1] + 1.4, t)) }, { el: 0.12 });
        else if (i === 2) porthole(ctx, 540, 830, 345, 1, rgba('#B23A3A', 0.9), () => drawCond(ctx, t, 520, 830, 34 * zz, { which: 2, patch: ease.io2(inv(t3patch, t3patch + 0.42, t)), jet: 1 }, {}));
        else { drawHeart(ctx, t, 330, 900, 19 * zz, { sutures: true, valve: false }); }
        ctx.restore();
      }
      clearHead(ctx); eraseBelow(ctx, 1300, 1345);
      for (let i = 0; i < 4; i++) {
        const a = Math.min(prog(t, t3[i] + 0.05, 0.3), 1 - prog(t, t3[i + 1] - 0.1, 0.25)); if (a <= 0) continue;
        ctx.save(); ctx.globalAlpha *= a;
        if (i === 0) { const r = ease.out3(inv(t3r, t3r + 0.6, t)); tagIn(ctx, 540 - 110 * r - 60, 800 - 100 * r - 150, -60, -70, 'VALVE PROSTHESIS', 1, GOLD); if (r > 0.6) tagIn(ctx, 760, 900, 40, -110, 'REPAIR RING', clamp((r - 0.6) * 3), C.teal); }
        if (i === 1) { tagIn(ctx, 580, 790, 170, -180, 'VEGETATIONS', sw(t, t3[1] + 0.1, t3[1] + 0.9, 0.2), '#D7B06A'); tagIn(ctx, 650, 890, -10, -280, 'SCARRED, PERFORATED CUSP', prog(t, t3[1] + 1.25, 0.3), GOLD); }
        if (i === 2) { tagIn(ctx, 540, 800, -120, -190, 'HOLE IN THE WALL', sw(t, t3[2] + 0.15, t3patch + 0.1, 0.2), NO); tagIn(ctx, 500, 740, -120, -170, 'WOVEN PATCH', prog(t, t3patch + 0.3, 0.2), C.teal); tagIn(ctx, 640, 930, 60, 110, 'SMALL LEAK', prog(t, t3patch + 0.45, 0.2), NO); }
        if (i === 3) { const H = Hw(); st.aim(0, 0, 330, 900, 19 * (1 + 0.04 * (t - t3[3])), { az: 0.12 * Math.sin(t * 0.5), el: 0.06 }); const p = pv(H.anchor.aorta); tagIn(ctx, p[0], p[1], -60, -150, 'SUTURE LINES', prog(t, t3[3] + 0.4, 0.3), '#7FD0FF');
          const lp2 = prog(t, t3lens, 0.45); if (lp2 > 0) { const v = pv(H.anchor.valve); line(ctx, v[0], v[1], 790, 910, { color: GOLD, width: 3, alpha: lp2 * 0.8, dash: [8, 8] }); porthole(ctx, 800, 910, 172, lp2, GOLD, () => drawCond(ctx, t, 800, 910, 27, { which: 1, veg: 0.7, holeP: 0 }, { el: 0.1 })); tagIn(ctx, 800, 738, -40, -46, 'DISEASED VALVE', prog(t, t3lens + 0.3, 0.3), GOLD); } }
        // the name, and which of the four
        ctx.beginPath(); ctx.arc(104, 1196, 40, 0, TAU); ctx.fillStyle = '#06090F'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = GOLD; ctx.stroke(); text(ctx, String(i + 1), 104, 1214, { size: 50, weight: 800, fam: F.display, color: GOLD, align: 'center' });
        if (i !== 3) { text(ctx, L3[i][0], 166, L3[i][1] ? 1200 : 1218, { size: 60, weight: 800, fam: F.display, color: C.ink, track: -1.5 }); if (L3[i][1]) text(ctx, L3[i][1], 166, 1264, { size: 52, weight: 700, fam: F.display, color: GOLD, track: -1.2 }); }
        else { text(ctx, L3[i][0], 166, 1200, { size: 54, weight: 800, fam: F.display, color: C.ink, track: -1.5 }); text(ctx, L3[i][1], 166, 1262, { size: 48, weight: 700, fam: F.display, color: GOLD, track: -1.2 }); }
        ctx.restore();
      }
    },
  };

  // ---- b4: two columns. A molar lifted by forceps out of its bleeding socket in each; the capsule on the right. Ten infected valves against five.
  const t4 = { anti: at('b4', 'antibiotics') - 0.1, tied: at('b4', 'tied') - 0.1, half: at('b4', 'about') - 0.08, lift: at('b4', 'those') - 0.1 };
  const exAim = (cx, cy, ppm, o = {}) => { const X = Xw(); st.aim(X.home.x, X.home.y, cx, cy, ppm, { az: o.az ?? 0, el: 0.04 }); };
  const s4 = {
    id: 'odds', t0: T.b4 - 0.25, t1: T.b5 + 0.25, accent: '#2A5FD0',
    // the forceps rock the tooth, then lift it until the root tips are clear of the gum; the socket bleeds
    state(t, d = 0) { const a = t4.lift + d, l = ease.io2(inv(a + 0.25, a + 1.45, t)), rk = Math.sin((t - a) * 13) * 0.07 * inv(a - 0.4, a, t) * (1 - inv(a + 0.25, a + 0.7, t)); return { lift: 15.4 * l + 0.2 * Math.sin(t * 1.4 + d * 9) * l, rock: rk + 0.03 * Math.sin(t * 1.1 + d) * l, forceps: true, bleed: l > 0.12 ? t - a - 0.45 : null }; },
    draw(ctx, t) {
      const X = Xw(), ppm = 20, o = dx => ({ az: 0.06 * Math.sin(t * 0.5) + dx });
      half(ctx, -1, () => { exAim(268, 748, ppm, o(-0.05)); st.draw(ctx, X.rig, t, tt => X.set(this.state(tt)), { ...JL(t), bloom: 0.18 }); });
      half(ctx, 1, () => { exAim(812, 748, ppm, o(0.05)); st.draw(ctx, X.rig, t + 0.001, tt => X.set(this.state(tt, 0.22)), { ...JL(t), bloom: 0.18 }); });
      fadeTop(ctx, 485, 585); eraseBelow(ctx, 1036, 1072);
      const col = (x, title, val, sub, c, n, tv) => {
        enter(ctx, t, t4.tied - 0.35, () => { panel(ctx, x, 1056, 480, 274, { accent: c }); mono(ctx, title, x + 28, 1104, { color: C.ink });
          for (let i = 0; i < 10; i++) { const a = prog(t, t4.tied + i * 0.05, 0.25, ease.outBack), ix = x + 50 + (i % 5) * 52, iy = 1146 + Math.floor(i / 5) * 50 - (1 - clamp(a)) * 24; if (i < n) vIcon(ctx, ix, iy, 20, a); else { ctx.save(); ctx.globalAlpha *= 0.28 * clamp(a); ctx.beginPath(); ctx.arc(ix, iy, 20, 0, TAU); ctx.lineWidth = 3; ctx.setLineDash([6, 6]); ctx.strokeStyle = C.mute; ctx.stroke(); ctx.restore(); } }
          const q = t - tv; if (q >= 0) { hud.numeral(ctx, val, x + 26, 1312, q, { size: 112, color: c }); text(ctx, sub, x + 452, 1306, { size: 32, weight: 600, fam: F.text, color: C.ink, align: 'right', alpha: clamp(q * 4) }); } });
      };
      col(56, 'NO ANTIBIOTIC', '1.0', 'reference', C.orange, 10, t4.half); col(544, 'ANTIBIOTIC', '0.49', 'odds ratio', YES, 5, t4.half + 0.3);
      capsule(ctx, t, 962, 668, 120, 'yes', prog(t, t4.anti, 0.45), prog(t, t4.anti + 0.25, 0.3));
    },
  };

  // ---- b5a: what drove it: the extraction, and surgery (scalpel along the gum margin, the flap folded back under a retractor,
  //           a round window in the bone at the root end).
  const t5 = { surg: at('b5', 'surgery') - 0.15, drove: at('b5', 'drove') - 0.1, b: at('b5', 'a') - 0.15, link: at('b5', 'no') - 0.1, found: at('b5', 'found') - 0.2, meta: at('b5', 'meta-analysis') - 0.2, rc: at('b5', 'root') };
  const s5a = {
    id: 'drove', t0: T.b5 - 0.25, t1: t5.b + 0.25, accent: '#B23A3A',
    surg(t) { const a = this.t0 + 0.12; return { cut: ease.io2(inv(a, a + 0.75, t)), away: ease.io2(inv(a + 0.75, a + 1.15, t)), flap: inv(a + 0.7, a + 1.3, t), win: ease.out3(inv(t5.surg + 0.1, t5.surg + 0.55, t)) }; },
    draw(ctx, t) {
      const X = Xw(), S = Sw(), o = dx => ({ az: 0.06 * Math.sin(t * 0.5) + dx }), sa = () => st.aim(0, -6, 812, 806, 19.5, { az: 0.1 * Math.sin(t * 0.6) - 0.04, el: 0.05 });
      half(ctx, -1, () => { exAim(268, 800, 19.5, o(-0.05)); st.draw(ctx, X.rig, t, tt => X.set({ lift: 15.4 + 2.6 * ease.io2(inv(T.b5 - 0.2, T.b5 + 1.8, tt)), rock: 0.03 * Math.sin(tt * 1.1), forceps: true, bleed: tt - T.b5 + 6 }), { ...JL(t), bloom: 0.18 }); });
      half(ctx, 1, () => { sa(); st.draw(ctx, S.rig, t + 0.001, tt => S.set(this.surg(tt)), { ...JL(t), envIntensity: 0.8, bloom: 0.18 }); });
      fadeTopIn(ctx, 0, 580, 585, 665); fadeTopIn(ctx, 580, 1080, 320, 420); eraseBelow(ctx, 1120, 1165);
      chip(ctx, 'EXTRACTION', 268, 1150, prog(t, T.b5 + 0.1, 0.3)); chip(ctx, 'ORAL SURGERY', 812, 1150, prog(t, t5.surg, 0.3));
      half(ctx, 1, () => { sa(); const p = pv(S.anchor.win); tagIn(ctx, p[0] - 44, p[1] - 30, -30, -150, 'BONE WINDOW', prog(t, t5.surg + 0.45, 0.3), GOLD); });
      enter(ctx, t, t5.drove - 0.2, () => { panel(ctx, 180, 1188, 720, 140, { accent: C.orange }); const q = t - t5.drove; if (q >= 0) { hud.numeral(ctx, '0.49', 208, 1302, q, { size: 112, color: C.orange }); text(ctx, 'driven by these', 520, 1286, { size: 46, weight: 800, fam: F.display, color: C.ink, alpha: clamp(q * 4) }); } });
    },
  };

  // ---- b5b: a filled root in bone. A vein from the root tip toward a heart valve: on "no clear link" it is only a dashed outline.
  //           Below: the odds ratio 1.04 with its interval 0.73 to 1.49 on a ruler, to scale (log axis).
  const s5b = {
    id: 'nolink', t0: t5.b - 0.25, t1: T.b6 + 0.25, accent: '#2A5FD0',
    draw(ctx, t) {
      const Tt = Tw(), z = inv(this.t0, this.t1, t), ap = Tt.cu(Tt.cD, Tt.cD.uEnd, 0, 0), ppm = lerp(40, 44, z);
      st.aim(ap.x - 1.5, ap.y, 300, 950, ppm, { az: 0.1 * Math.sin(t * 0.5), el: 0.04 });
      st.draw(ctx, Tt.rig, t, () => Tt.set({ gp: true }), { ...JL(t), bloom: 0.18 });
      clearHead(ctx, true); eraseBelow(ctx, 1010, 1060); eraseSide(ctx, 505, 580);
      const a = pv(Tt.cu(Tt.cD, Tt.cD.uEnd + 0.3, 0, 0.4)), vx = 830, vy = 790, R = 128;
      // the vessel
      const cut = prog(t, t5.link, 0.5), grow = ease.io2(inv(this.t0 + 0.3, t5.found, t));
      const P0 = [a[0], a[1]], P1 = [a[0] + 60, a[1] + 150], P2 = [640, 1010], P3 = [vx - 40, vy + R + 4];
      const bez = u => { const m = 1 - u; return [m * m * m * P0[0] + 3 * m * m * u * P1[0] + 3 * m * u * u * P2[0] + u * u * u * P3[0], m * m * m * P0[1] + 3 * m * m * u * P1[1] + 3 * m * u * u * P2[1] + u * u * u * P3[1]]; };
      const path = (u1) => { ctx.beginPath(); for (let i = 0; i <= 40; i++) { const p = bez((i / 40) * u1); if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); } };
      ctx.save(); ctx.lineCap = 'round';
      if (cut < 1) { ctx.globalAlpha = 1 - cut; path(grow); ctx.lineWidth = 22; ctx.strokeStyle = '#2B3F9A'; ctx.shadowColor = '#4A6CFF'; ctx.shadowBlur = 22; ctx.stroke(); ctx.shadowBlur = 0; path(grow); ctx.lineWidth = 13; ctx.strokeStyle = '#4E66D0'; ctx.stroke(); path(grow); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(190,205,255,0.7)'; ctx.setLineDash([26, 60]); ctx.lineDashOffset = -t * 90; ctx.stroke(); ctx.setLineDash([]); }
      if (cut > 0) { ctx.globalAlpha = cut; path(1); ctx.lineWidth = 4; ctx.strokeStyle = C.mute; ctx.setLineDash([14, 14]); for (const off of [-11, 11]) { ctx.save(); ctx.translate(off * 0.7, -off * 0.7); ctx.stroke(); ctx.restore(); } ctx.setLineDash([]); }
      ctx.restore();
      porthole(ctx, vx, vy, R, prog(t, this.t0 + 0.2, 0.45), cut > 0.5 ? C.mute : '#4E66D0', () => drawCond(ctx, t, vx, vy, R / 6.3, { which: 1, veg: 0, holeP: 0 }, { el: 0.1 }));
      mono(ctx, 'HEART VALVE', vx, vy - R - 22, { align: 'center', color: C.ink, alpha: prog(t, this.t0 + 0.5, 0.3) });
      tagIn(ctx, a[0], a[1] - 150, -70, -120, 'ROOT CANAL FILLING', sw(t, t5.rc - 0.1, this.t1, 0.3), C.gp || '#F7996E');
      if (cut > 0) { const m = bez(0.82), k = ease.outBack(clamp(cut)); ctx.save(); ctx.translate(m[0], m[1]); ctx.scale(k, k); ctx.beginPath(); ctx.arc(0, 0, 50, 0, TAU); ctx.fillStyle = '#06090F'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = GOLD; ctx.shadowColor = GOLD; ctx.shadowBlur = 16; ctx.stroke(); ctx.restore(); text(ctx, '?', m[0], m[1] + 26, { size: 76, weight: 800, fam: F.display, color: GOLD, align: 'center', alpha: clamp(cut * 2), glow: 14 }); }
      // the ruler
      enter(ctx, t, t5.meta, () => {
        const X = 56, Y = 1072, Wd = 874, Hh = 258; panel(ctx, X, Y, Wd, Hh, { accent: GOLD }); mono(ctx, 'ODDS RATIO', X + 28, Y + 50, {});
        const x0 = X + 380, x1 = X + Wd - 40, ax = v => lerp(x0, x1, (Math.log(v) - Math.log(0.5)) / (Math.log(2) - Math.log(0.5))), yy = Y + 150;
        line(ctx, x0, yy + 44, x1, yy + 44, { color: rgba('#FFFFFF', 0.35), width: 2 });
        for (const v of [0.5, 0.75, 1, 1.5, 2]) { line(ctx, ax(v), yy + 36, ax(v), yy + 52, { color: rgba('#FFFFFF', 0.5), width: 2 }); mono(ctx, String(v), ax(v), yy + 88, { align: 'center', track: 0 }); }
        line(ctx, ax(1), Y + 64, ax(1), yy + 44, { color: rgba('#FFFFFF', 0.7), width: 2, dash: [6, 6] }); mono(ctx, 'NO DIFFERENCE', ax(1), Y + 50, { align: 'center', color: C.ink, track: 1 });
        const q = t - (t5.link + 0.02);
        if (q >= 0) { const g = ease.out3(clamp(q / 0.5)); hud.numeral(ctx, '1.04', X + 28, Y + 178, q, { size: 136, color: GOLD });
          text(ctx, 'mixed heart risks', X + 30, Y + 226, { size: 32, weight: 700, fam: F.text, color: C.ink, alpha: clamp(q * 3) });
          const xa = lerp(ax(1.04), ax(0.73), g), xb = lerp(ax(1.04), ax(1.49), g); line(ctx, xa, yy, xb, yy, { color: C.ink, width: 6, glow: 10 }); line(ctx, xa, yy - 14, xa, yy + 14, { color: C.ink, width: 5 }); line(ctx, xb, yy - 14, xb, yy + 14, { color: C.ink, width: 5 });
          ctx.save(); ctx.translate(ax(1.04), yy); ctx.rotate(PI / 4); ctx.fillStyle = GOLD; ctx.shadowColor = GOLD; ctx.shadowBlur = 18; ctx.fillRect(-13, -13, 26, 26); ctx.restore();
          text(ctx, '0.73', xa, yy - 28, { size: 30, weight: 700, fam: F.text, color: C.ink, align: 'center', alpha: clamp(q * 3 - 0.6) }); text(ctx, '1.49', xb, yy - 28, { size: 30, weight: 700, fam: F.text, color: C.ink, align: 'center', alpha: clamp(q * 3 - 0.6) }); }
      });
    },
  };

  // ---- b6: the root tip, very close. A file follows the curved mesial canal to the constriction. ESC: root canals. AHA: the periapical region (gold ring).
  const t6 = { esc: at('b6', 'root') - 0.15, by: at('b6', 'by') - 0.05, aha: at('b6', 'aha') - 0.1, peri: at('b6', 'periapical') - 0.1 };
  const s6 = {
    id: 'apex', t0: T.b6 - 0.25, t1: T.b7 + 0.25, accent: '#B8862A',
    draw(ctx, t) {
      const Tt = Tw(), c = Tt.cM, z = ease.io2(inv(this.t0, this.t1, t)), ap = Tt.cu(c, c.uEnd, 0, 0), ppm = lerp(84, 104, z);
      // down the canal to 1.2 mm short on "root canals", the last millimetre on "by name", then small watch-winding strokes
      const u = lerp(c.uWL - 7, c.uWL - 1.2, ease.io2(inv(this.t0 + 0.2, t6.esc + 0.3, t))) + 1.2 * ease.io2(inv(t6.by, t6.by + 0.55, t)) - 0.3 * (0.5 - 0.5 * Math.cos(t * 4.2)) * inv(t6.by + 0.6, t6.by + 0.9, t);
      st.aim(ap.x + 0.5, ap.y + 1.3, 540, 900, ppm, { az: lerp(-0.12, 0.1, z), el: 0.04 });
      const rp = prog(t, t6.peri - 0.15, 0.6, ease.out3), a = pv(Tt.cu(c, c.uEnd - 0.2, 0, 0.3)), R = 2.0 * ppm;
      st.draw(ctx, Tt.rig, t, tt => Tt.set({ file: u, canal: 'M', spin: tt * 4 }), { ...JL(t), bloom: 0.2 });
      clearHead(ctx); eraseBelow(ctx, 1300, 1345);
      if (rp > 0) { const pu = 0.5 + 0.5 * Math.sin((t - t6.peri) * 3.6); glow(ctx, a[0], a[1], R * 1.5, GOLD, 0.14 * rp); ctx.save(); ctx.globalAlpha *= rp; ctx.beginPath(); ctx.arc(a[0], a[1], R * lerp(1.5, 1, rp), 0, TAU); ctx.lineWidth = 6; ctx.strokeStyle = GOLD; ctx.shadowColor = GOLD; ctx.shadowBlur = 14 + 14 * pu; ctx.stroke(); ctx.restore(); }
      const f = pv(Tt.cu(c, u - 3.2, 0, 0.5)), pe = sw(t, t6.by, t6.by + 0.7, 0.25);
      if (pe > 0) glow(ctx, f[0] + 150, f[1] - 82, 190, C.teal, 0.3 * pe);
      tagIn(ctx, f[0], f[1], 40, -60, 'ESC · ROOT CANALS', prog(t, t6.esc, 0.35), C.teal, 34);
      tagIn(ctx, a[0] - R * 0.7, a[1] - R * 0.7, -40, -70, 'AHA · PERIAPICAL REGION', prog(t, t6.peri, 0.35), GOLD, 34);
      enter(ctx, t, this.t0 + 0.3, () => { panel(ctx, 56, 1120, 250, 200, { accent: YES }); });
      capsule(ctx, t, 170, 1220, 140, 'yes', prog(t, this.t0 + 0.35, 0.45), prog(t, t6.esc + 0.3, 0.35));
    },
  };

  // ---- b7: a pacemaker by the heart and a stent in a coronary artery (lens): capsule + cross. Then a hip replacement: ADA 2015, in general, no.
  const t7 = { stent: at('b7', 'stents') - 0.2, dont: at('b7', "don't") - 0.08, joints: at('b7', 'for') - 0.2, y15: at('b7', '2015') - 0.12, gen: at('b7', 'generally') - 0.1, no: at('b7', 'no.') - 0.08 };
  const LEAD = [[15.5, 19.6, 5], [11, 23.5, 3.5], [2, 24.5, 1.5], [-4.6, 22.5, -0.4], [-6.3, 17, -1.2], [-6.3, 9, -1]];
  const s7 = {
    id: 'not', t0: T.b7 - 0.25, t1: T.b8 + 0.25, accent: '#B23A3A',
    draw(ctx, t) {
      const A = 1 - prog(t, t7.joints, 0.4), Bq = prog(t, t7.joints + 0.1, 0.5, ease.out3);
      if (A > 0) { ctx.save(); ctx.globalAlpha *= A; const D = Dw(), pin = ease.out3(inv(this.t0, this.t0 + 0.7, t));
        drawHeart(ctx, t, 330, 1040, 18.5, { valve: false }, { rigs: [D.rig], update: () => D.set({ pace: [17.5, 13.5 + (1 - pin) * 3, 5, 1.05, -0.2, 0.1], lead: LEAD }), light: { envIntensity: 1.0 } });
        ctx.restore(); }
      const hipAim = [-3, -1.5, 600 + (1 - Bq) * 200, 880, lerp(22, 24, inv(t7.joints, this.t1, t))];
      if (Bq > 0) { ctx.save(); ctx.globalAlpha *= clamp(Bq * 2); glow(ctx, 560, 880, 420, '#3A6BE0', 0.13);
        // the stem turns slowly; the cup comes down onto the ball on "joints"
        drawDev(ctx, t, ...hipAim, tt => ({ hip: [0, 0, 0, 1, lerp(-0.1, 0.55, ease.io2(inv(t7.joints, this.t1, tt))), -0.12], hipSeat: ease.out3(inv(t7.joints + 0.2, t7.joints + 0.85, tt)) })); ctx.restore(); }
      clearHead(ctx); eraseBelow(ctx, 1300, 1345);
      if (A > 0) { ctx.save(); ctx.globalAlpha *= A; const H = Hw(); st.aim(0, 0, 330, 1040, 18.5, { az: 0.12 * Math.sin(t * 0.5), el: 0.06 });
        const pc = st.project(17.5, 13.5, 6), la = pv(H.anchor.lad), sp = prog(t, t7.stent, 0.45);
        tagIn(ctx, pc[0] + 40, pc[1] + 95, 30, 70, 'PACEMAKER', prog(t, T.b7 + 0.15, 0.3), C.ink);
        if (sp > 0) { line(ctx, la[0], la[1], 790, 1150, { color: GOLD, width: 3, alpha: sp * 0.8, dash: [8, 8] }); porthole(ctx, 800, 1150, 165, sp, GOLD, () => drawDev(ctx, t, 0, 0, 800, 1150, 30, { stent: [0, 0, 0, 1, 0.28, -0.16, 0.5] }, { az: 0 })); tagIn(ctx, 690, 1030, -60, -50, 'STENT', prog(t, t7.stent + 0.3, 0.3), C.ink); }
        ctx.restore();
        capsule(ctx, t, 170, 690, 150, 'no', prog(t, t7.dont - 0.3, 0.4) * A, prog(t, t7.dont, 0.35)); }
      if (Bq > 0) { tagIn(ctx, 640, 770, -150, -70, 'HIP REPLACEMENT', prog(t, t7.joints + 0.6, 0.3), C.ink);
        enter(ctx, t, t7.y15, () => { panel(ctx, 60, 1130, 560, 172, { accent: NO }); text(ctx, 'ADA 2015', 244, 1206, { size: 58, weight: 800, fam: F.display, color: C.ink, track: -1.5 }); text(ctx, 'in general, no', 244, 1266, { size: 46, weight: 800, fam: F.display, color: NO, track: -1, glow: 12, alpha: prog(t, t7.gen, 0.25) }); });
        capsule(ctx, t, 132, 1212, 104, 'no', prog(t, t7.y15 + 0.1, 0.4), prog(t, t7.no, 0.35)); }
    },
  };

  // ---- b8a: the trial that was never run: antibiotic against a dummy capsule; the registry is empty.
  const t8 = { tested: at('b8', 'tested') - 0.1, b: at('b8', 'guideline') - 0.2, chew: at('b8', 'chewing') - 0.15, more: at('b8', 'more') - 0.1, dent: at('b8', 'dentistry') - 0.05 };
  const s8a = {
    id: 'notrial', t0: T.b8 - 0.25, t1: t8.b + 0.25, accent: '#B23A3A',
    draw(ctx, t) {
      capsule(ctx, t, 290, 650, 250, null, prog(t, this.t0 + 0.1, 0.45)); capsule(ctx, t, 790, 650, 250, null, prog(t, this.t0 + 0.3, 0.45), 0, 'dummy');
      mono(ctx, 'ANTIBIOTIC', 290, 772, { align: 'center', color: C.ink, alpha: prog(t, this.t0 + 0.3, 0.3) }); mono(ctx, 'PLACEBO', 790, 772, { align: 'center', color: C.ink, alpha: prog(t, this.t0 + 0.5, 0.3) });
      text(ctx, 'vs', 540, 660, { size: 54, weight: 800, fam: F.display, color: C.mute, align: 'center', alpha: prog(t, this.t0 + 0.4, 0.3) });
      hud.emptyRegistry(ctx, 90, 800, 900, 520, { t, t0: this.t0 + 0.15, at: t8.tested, query: 'antibiotic prophylaxis vs placebo, endocarditis', columns: ['ID', 'DESIGN', 'PATIENTS', 'YEAR'], count: '0', label: 'randomized trials' });
    },
  };

  // ---- b8b: everyday chewing against one dental visit: chains of bacteria pass from the gum margin into a vein.
  const s8b = {
    id: 'chew', t0: t8.b - 0.25, t1: T.b9 + 0.25, accent: '#1FA89C',
    left(t) { const bite = Math.pow(0.5 - 0.5 * Math.cos((t - t8.b) * TAU * 1.25), 1.5), n = 7; return { vein: true, bite, chains: Array.from({ length: n }, (_, i) => t < t8.chew - 0.4 ? null : ((t - t8.chew + 0.4) * 0.36 + i / n + 0.05 * Math.sin(i * 4)) % 1) }; },
    // the mirror waits above the gum, then its rim taps the gingival margin on "dentistry": one chain of five cocci goes in
    right(t) { const tap = 0.35 * ease.io2(inv(this.t0, this.t0 + 1.2, t)) + 0.03 * Math.sin(t * 2.5) + 0.65 * ease.io2(inv(t8.dent - 0.45, t8.dent, t)) * (1 - 0.35 * ease.io2(inv(t8.dent + 0.25, t8.dent + 0.7, t))); return { vein: true, mirror: [this._mx + lerp(6.5, 2.35, tap), this._my + lerp(9, 1.55, tap), -0.75], per: 5, bugR: 0.36, chains: [t > t8.dent ? (t - t8.dent) * 0.5 + 0.04 : null] }; },
    draw(ctx, t) {
      const W = Vw(), ppm = 28, wm = W.toW(V(W.mg.x, W.mg.y, 0)); this._mx = W.mg.x; this._my = W.mg.y;
      const o = dx => ({ az: 0.07 * Math.sin(t * 0.5) + dx, el: 0.04 });
      half(ctx, -1, () => { st.aim(wm.x - 3.2, wm.y - 2.5, 268, 1062, ppm, o(0.03)); st.draw(ctx, W.rig, t, tt => W.set(this.left(tt)), { ...JL(t), bloom: 0.26 }); });
      half(ctx, 1, () => { st.aim(wm.x - 1.6, wm.y - 2.5, 812, 1062, ppm, o(-0.03)); st.draw(ctx, W.rig, t + 0.001, tt => W.set(this.right(tt)), { ...JL(t), bloom: 0.26 }); });
      fadeTop(ctx, 500, 600); eraseBelow(ctx, 1210, 1260);
      const pl = (x, col, a, b, tv) => enter(ctx, t, tv, () => { panel(ctx, x, 1180, 470, 140, { accent: col }); text(ctx, a, x + 26, 1244, { size: 52, weight: 800, fam: F.display, color: col, track: -1.5, glow: 12 }); text(ctx, b, x + 28, 1294, { size: 32, weight: 600, fam: F.text, color: C.ink }); });
      pl(56, YES, 'Every day', 'chewing: many', t8.chew - 0.1); pl(554, C.ink, 'Dental visit', 'one tap: a few', t8.dent - 0.2);
      half(ctx, -1, () => { st.aim(wm.x - 3.2, wm.y - 2.5, 268, 1062, ppm, o(0.03)); const p = pv(W.toW(V(W.mg.x + 1.8, -2.6, 0.6))); tagIn(ctx, p[0], p[1], -120, 10, 'VEIN', prog(t, this.t0 + 0.5, 0.3), '#8FA6FF'); const b = pv(W.toW(V(W.su.x, W.su.y, 0.9))); tagIn(ctx, b[0], b[1], -150, -30, 'BACTERIA', sw(t, t8.chew, this.t1, 0.3), YES); });
    },
  };

  // ---- b9: the split again. A heart with the four windows: capsule + tick. Knee, pacemaker, stent: capsule + cross.
  const t9 = { pre: at('b9', 'precaution') - 0.1, hearts: at('b9', 'hearts') - 0.12, least: at('b9', 'least') - 0.1, inf: at('b9', 'infection') - 0.08, knee: at('b9', 'new') - 0.45, not: at('b9', "doesn't") - 0.08 };
  const W9 = [[104, 650], [436, 650], [104, 1000], [436, 1000]], t9w = [t9.hearts, t9.hearts + 0.22, t9.least, t9.least + 0.3];
  const s9 = {
    id: 'final', t0: T.b9 - 0.25, t1: K.duration, accent: '#2A5FD0',
    draw(ctx, t) {
      const g0 = prog(t, t9.pre, 0.6), rq = lerp(0.6, 1, prog(t, t9.knee, 0.5)), fl = sw(t, t9.inf, t9.inf + 0.5, 0.2);
      glow(ctx, 268, 800, 300 + 60 * fl, GOLD, 0.2 * g0 + 0.25 * fl);
      drawHeart(ctx, t, 268, 850, 15.5, {}, { az: lerp(-0.22, 0.2, inv(this.t0, this.t1, t)) });
      ctx.save(); ctx.globalAlpha *= rq;
      drawDev(ctx, t, 0, 0, 812, 800, 13.5, { knee: [0, 3.5, 0, 0.95, lerp(-0.75, -0.35, inv(this.t0, this.t1, t)), 0], pace: [-8, -17.5, 0, 0.62, -0.2, 0.1], stent: [7, -18.5, 0, 0.62, 0.3, -0.3, 0.5] });
      ctx.restore();
      clearHead(ctx); eraseBelow(ctx, 1300, 1345);
      // the four listed conditions, as four small windows on the heart, opening one by one
      W9.forEach(([x, y], i) => { const p = prog(t, t9w[i], 0.4); if (p <= 0) return; porthole(ctx, x, y, 80 * (1 + 0.07 * fl), p, GOLD, () => condIn(ctx, t, i, x, y, 80));
        ctx.save(); ctx.globalAlpha *= clamp(p * 2 - 1); const bx = x + (i % 2 ? 58 : -58), by = y - 62; ctx.beginPath(); ctx.arc(bx, by, 21, 0, TAU); ctx.fillStyle = '#06090F'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = GOLD; ctx.stroke(); text(ctx, String(i + 1), bx, by + 11, { size: 30, weight: 800, fam: F.display, color: GOLD, align: 'center' }); ctx.restore(); });
      enter(ctx, t, t9.pre - 0.2, () => { panel(ctx, 56, 1120, 470, 200, { accent: YES }); text(ctx, 'Four heart', 226, 1210, { size: 52, weight: 800, fam: F.display, color: C.ink, track: -1.5 }); text(ctx, 'groups', 226, 1270, { size: 52, weight: 800, fam: F.display, color: YES, track: -1.5, glow: 12 }); });
      capsule(ctx, t, 128, 1206, 104, 'yes', prog(t, t9.pre - 0.1, 0.4), prog(t, t9.pre + 0.2, 0.35));
      enter(ctx, t, t9.knee, () => { panel(ctx, 554, 1120, 470, 200, { accent: NO }); text(ctx, 'Not', 724, 1210, { size: 52, weight: 800, fam: F.display, color: NO, track: -1.5, glow: 12 }); text(ctx, 'routinely', 724, 1270, { size: 52, weight: 800, fam: F.display, color: C.ink, track: -1.5 }); });
      capsule(ctx, t, 626, 1206, 104, 'no', prog(t, t9.knee + 0.1, 0.4), prog(t, t9.not, 0.35));
    },
  };

  // ══════════════════════════════════════════════════════════════ cover: heart + tick, knee + cross, the molar with a file between them
  const cover = {
    t: 1.0, clean: true, text: { pillColor: C.teal, y: 1330, size: 132, subY: 1600 },
    draw(ctx) {
      { const g = ctx.createRadialGradient(540, 700, 60, 540, 700, 1200); g.addColorStop(0, '#12224A'); g.addColorStop(0.55, '#0A1226'); g.addColorStop(1, '#05070B'); ctx.fillStyle = g; ctx.fillRect(0, 0, OW, 1920); }
      glow(ctx, 270, 560, 330, YES, 0.12); glow(ctx, 815, 560, 330, NO, 0.1);
      drawHeart(ctx, 1.02, 270, 600, 17, { seated: 1, open: 0.5 }, { az: -0.1 });
      drawDev(ctx, 1, 0, -2, 815, 590, 15.5, { knee: [0, 0, 0, 1, -0.55, 0] }, { az: -0.06 });
      const Tt = Tw(), p = Tt.lp(0, -4); st.aim(p.x, p.y, 540, 900, 15.5, { az: 0.04, el: 0.04 }); st.draw(ctx, Tt.rig, 1, () => Tt.set({ file: Tt.cD.uWL - 1, spin: 1 }), { ...JL(1), bloom: 0.18 });
      eraseBelow(ctx, 1070, 1120);
      capsule(ctx, 1, 200, 1010, 150, 'yes'); capsule(ctx, 1, 860, 1010, 150, 'no');
    },
  };

  return {
    scenes: [s1, s2, s3, s4, s5a, s5b, s6, s7, s8a, s8b, s9], cover,
    chrome: { chapters: { b4: 'US CLAIMS DATA · ASSOCIATION', b5: 'META-ANALYSIS', b8: 'EVIDENCE GAP' } },
  };
}
