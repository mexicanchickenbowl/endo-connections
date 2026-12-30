// Does calcium hydroxide weaken roots?  kit3 version (dark stage, lit 3D objects, instrument panels).
// White canal = calcium hydroxide paste, pale blue = saline, navy-black = empty, grey oval in the crown = temporary filling,
// gold on the walls = the thin dentin being discussed. Upper teeth hang crown down in bone; lab teeth stand crown up in resin.
// Worlds (each built on first use):
//   A     least developed upper incisor (wide open end) in bone between two vital neighbours (b1, b5, b6, b7, b9, cover)
//   Bw    most developed immature incisor in its own block (b5, b6)
//   Mw    mature incisor in its own block (b9)
//   LA    immature incisor in a resin block in the testing machine (b2 sheep, b3 lamb, b8 cattle)
//   LB    mature premolar in the same machine (b4, b8)
export function build({ K, at, beats, kit }) {
  const { C, F, TAU, OW, clamp, lerp, inv, ease, prog, rgba, THREE } = kit;
  const { text, panel, rrect, glow, tag, sw, fadeTop, measure, snapFX } = kit;
  const [teeth, tissue, tools, hud] = kit.need('teeth', 'tissue', 'tools', 'hud');
  const st = kit.stage(), B = K.B, PI = Math.PI, GOLD = C.yellow, PASTE = '#F4F1E6', SAL = '#8CC4F4';
  const TL = { ...tissue.LIGHTS };
  const JL = (t, o = {}) => ({ ...TL, exposure: 0.74, envIntensity: 0.62, key: 0.62, rim: 1.5, envAngle: 0.9 + 0.55 * Math.sin(t * 0.7) + 0.05 * t, ...o });
  // lab teeth: the studio is kept where its strips do not veil the polished cut face
  const LL = (t, o = {}) => JL(t, { exposure: 0.64, envAngle: 1.45 + 0.3 * Math.sin(t * 0.7), ...o });
  const lazy = f => { let v; return () => (v ??= f()); };
  const mono = (ctx, s, x, y, o = {}) => text(ctx, s, x, y, { size: 26, weight: 700, fam: F.mono, color: C.mute, track: 3, ...o });
  const eraseBelow = (ctx, y0, y1) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'destination-out'; const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); ctx.fillStyle = g; ctx.fillRect(0, y0, OW, 1920 - y0); ctx.restore(); };
  const pv = v => st.project(v.x, v.y, v.z);
  const tagIn = (ctx, x, y, dx, dy, str, p, color, size = 26) => { const w = measure(ctx, str, { size, weight: 800, fam: F.mono, track: 3 }) + size * 1.2; let bx = x + dx; if (dx < 0) bx = clamp(bx, 60 + w, 1020); else bx = clamp(bx, 60, 1020 - w); tag(ctx, x, y, bx - x, dy, str, p, color, size); };
  const enter = (ctx, t, t0, fn) => { const p = prog(t, t0, 0.5, ease.out3); if (p <= 0) return; ctx.save(); ctx.globalAlpha *= p; ctx.translate(0, (1 - p) * 26); fn(p); ctx.restore(); };
  const half = (ctx, side, fn) => { ctx.save(); ctx.beginPath(); if (side < 0) ctx.rect(0, 0, 536, 1920); else ctx.rect(544, 0, 536, 1920); ctx.clip(); fn(); ctx.restore(); };
  const clearHead = ctx => fadeTop(ctx, 545, 690);
  const clearHead2 = ctx => fadeTop(ctx, 572, 650);

  // ---------------------------------------------------------------- LOCAL BUILD: a sectioned tooth from one outline.
  // teeth.js cannot make a wide, parallel-walled immature canal (its canal pinches at the neck), so every tooth in this
  // film is built here: an extruded slab whose cut face is painted (enamel, dentin, cementum), a dark trough for the
  // canal and chamber, and what lies in it (paste, saline, pulp, apical tissue, temporary filling) as real bodies.
  // The tooth exists twice, clipped along the fracture line at the neck: the crown piece can really move.
  // Tooth-local mm: CEJ at y = 0, crown +y, root end at y = -L, cut face z = 0.
  st.renderer.localClippingEnabled = true;
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const cat = (P, n = 10) => { const out = []; for (let i = 0; i < P.length - 1; i++) { const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    for (let j = 0; j < n; j++) { const u = j / n, u2 = u * u, u3 = u2 * u, f = k => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u2 + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * u3); out.push([f(0), f(1)]); } }
    out.push(P[P.length - 1]); return out; };
  const mir = R => R.concat(R.slice(0, -1).reverse().filter(p => p[0] > 1e-6).map(p => [-p[0], p[1]]));
  const inset = (R, d) => R.map(p => [p[0] - Math.min(d, p[0] * 0.3), p[1]]);
  const shapeOf = pts => new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
  const CROWN = {
    incisor: { o: [[3.05, 0], [3.4, 1.6], [3.9, 4.2], [4.22, 7], [4.25, 9.2], [3.95, 10.35], [3.2, 10.85], [1.6, 10.95], [0, 10.95]], d: [[3.05, 0], [3.12, 1.6], [3.3, 4.2], [3.4, 7], [3.2, 8.6], [2.4, 9.25], [1.1, 9.4], [0, 9.4]] },
    premolar: { o: [[2.45, 0], [2.9, 1.4], [3.45, 3.4], [3.55, 5.2], [3.2, 6.8], [2.2, 7.9], [0.9, 8.4], [0, 8.5]], d: [[2.45, 0], [2.55, 1.4], [2.75, 3.4], [2.7, 5], [2.2, 6.2], [1.2, 6.9], [0, 7.05]] },
  };
  // L root length, wA outer half-width at the root end, cA / cN canal half-width at the root end / at the neck, cW chamber half-width, hornY top of the pulp horns
  const PROF = {
    least: { L: 8, wA: 2.55, cA: 2.15, cN: 2.1, cW: 2.32, hornY: 6.9 },               // very immature: wall under 1 mm at the neck, wide open end
    most: { L: 11.5, wA: 1.35, cA: 0.5, cN: 1.2, cW: 1.75, hornY: 6.6 },              // most developed of the immature: thicker walls, end nearly closed
    mature: { L: 12.5, wA: 1.0, cA: 0.14, cN: 0.72, cW: 1.35, hornY: 6.0 },
    young: { L: 10.5, wA: 1.75, cA: 0.85, cN: 1.1, cW: 1.6, hornY: 6.9 },             // vital neighbour of a child: large pulp, horns, root end still open
    premolar: { L: 14, wA: 0.95, cA: 0.13, cN: 0.62, cW: 1.12, hornY: 5.3, kind: 'premolar' },
  };
  const mkTooth = (rig, P, o = {}) => {
    const { L, wA, cA, cN, cW, hornY, kind = 'incisor' } = P, CR = CROWN[kind], wN = CR.o[0][0], open = cA > 0.3, env = o.env ?? 0.7, split = o.split !== false;
    const yl0 = open ? -L : -L + 0.8, dome = open ? Math.min(1.3, cA * 0.62) : 0, zL = 1.5, zB = 3.0, yc = o.yc ?? -1.05, cm = 0.09;
    const wo = y => { const s = clamp((y + L) / L); return lerp(wA, wN, Math.pow(s, 0.85)) * (open ? 1 : Math.sqrt(Math.max(0, 1 - Math.pow(1 - clamp((y + L) / 1.1), 2)))); };
    const ci = y => lerp(cA, cN, Math.pow(clamp((y - yl0) / -yl0), 0.9));
    const N = 44, rootO = [], rootC = [];
    for (let i = 0; i <= N; i++) { const y = -L + L * Math.pow(i / N, open ? 1 : 1.5); rootO.push([wo(y), y]); }
    for (let i = 0; i <= N; i++) { const y = lerp(yl0, 0, i / N); rootC.push([ci(y), y]); } if (!open) rootC.unshift([0, yl0 - cA]);
    const h = hornY, lumTop = h, outerR = rootO.concat(cat(CR.o).slice(1)), dejR = cat(CR.d);
    const lumR = rootC.concat(cat([[cN, 0], [lerp(cN, cW, 0.7), 0.3 * h], [cW, 0.6 * h], [cW * 0.98, 0.84 * h], [cW * 0.8, h], [cW * 0.42, h - 0.6], [0, h - 0.8]]).slice(1));
    const H = CR.o[CR.o.length - 1][1], accY = h - 1.2, accR = [Math.min(1.5, cW * 0.72), 1.0];
    const domePts = (c, d, y0 = -L) => { const a = []; for (let j = 1; j < 16; j++) { const th = (Math.PI * j) / 16; a.push([-c * Math.cos(th), y0 - d * Math.sin(th)]); } return a; };
    // ---- painted cut face
    const X0 = -5.4, X1 = 5.4, Y0 = -L - 0.6, Y1 = H + 0.6, k = 72, cv = new OffscreenCanvas(Math.round((X1 - X0) * k), Math.round((Y1 - Y0) * k)), c2 = cv.getContext('2d');
    const P2 = (pts, close = true) => { const p = new Path2D(); pts.forEach((q, i) => (i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]))); if (close) p.closePath(); return p; };
    c2.setTransform(k, 0, 0, -k, -X0 * k, Y1 * k); c2.lineJoin = 'round';
    const sil = P2(mir(outerR)), lum = P2(mir(lumR), !open), en = P2(mir(cat(CR.o)).concat(mir(dejR).reverse()));
    c2.fillStyle = '#D8BC86'; c2.fill(sil);
    c2.save(); c2.clip(sil); c2.filter = `blur(${(0.42 * k).toFixed(1)}px)`; c2.globalAlpha = 0.75; c2.strokeStyle = '#B08A4C'; c2.lineWidth = 1.5; c2.stroke(lum);
    c2.beginPath(); c2.rect(X0, Y0, X1 - X0, -Y0 - 0.2); c2.clip(); c2.filter = `blur(${(0.05 * k).toFixed(1)}px)`; c2.globalAlpha = 0.6; c2.strokeStyle = '#C09A5E'; c2.lineWidth = 0.34; c2.stroke(sil); c2.restore();
    { const g = c2.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#DDD6C2'); g.addColorStop(0.55, '#D3D8DA'); g.addColorStop(1, '#BFCAD6'); c2.fillStyle = g; c2.fill(en);
      c2.save(); c2.clip(en); c2.filter = `blur(${(0.12 * k).toFixed(1)}px)`; c2.globalAlpha = 0.55; c2.strokeStyle = '#F3EEDD'; c2.lineWidth = 0.22; c2.stroke(P2(mir(cat(CR.o)), false)); c2.globalAlpha = 0.5; c2.strokeStyle = '#A9A690'; c2.lineWidth = 0.16; c2.stroke(P2(mir(dejR), false)); c2.restore(); }
    const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; map.repeat.set(1 / (X1 - X0), 1 / (Y1 - Y0)); map.offset.set(-X0 / (X1 - X0), -Y0 / (Y1 - Y0));
    // ---- geometry (shared by the two pieces)
    const ex = (shape, depth, bevel) => new THREE.ExtrudeGeometry(shape, { depth, curveSegments: 4, bevelEnabled: !!bevel, ...(bevel || {}) });
    let hardS; if (open) hardS = shapeOf(mir(outerR).concat(mir(lumR).reverse())); else { hardS = shapeOf(mir(outerR)); hardS.holes.push(new THREE.Path(mir(lumR).map(p => new THREE.Vector2(p[0], p[1])))); }
    const tubPts = mir(inset(lumR, 0.04)).concat(open ? domePts(cA - 0.04, dome) : []), gHard = ex(hardS, zB), gTub = ex(shapeOf(tubPts), zL);
    const gFill = ex(shapeOf(mir(inset(lumR, 0.09))), 1.2), gPulp = ex(shapeOf(mir(inset(lumR, 0.3)).concat(open ? domePts(cA - 0.3, dome - 0.22) : [])), 0.7, { bevelThickness: 0.28, bevelSize: 0.24, bevelSegments: 5 });
    const gTis = open ? ex(shapeOf([[cA - 0.3, -L + 0.75], [-(cA - 0.3), -L + 0.75]].concat(domePts(cA - 0.3, dome - 0.22))), 0.6, { bevelThickness: 0.26, bevelSize: 0.22, bevelSegments: 5 }) : null;
    const gTemp = new THREE.SphereGeometry(1, 40, 24), gRing = new THREE.TorusGeometry(1, 0.09, 10, 48);
    const M0 = {
      face: new THREE.MeshPhysicalMaterial({ map, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.18, envMapIntensity: env, color: new THREE.Color().setScalar(0.86) }),
      side: new THREE.MeshPhysicalMaterial({ color: '#C9C4B4', roughness: 0.3, clearcoat: 0.5, clearcoatRoughness: 0.2, envMapIntensity: env }),
      tub: new THREE.MeshPhysicalMaterial({ color: '#10162A', roughness: 0.5, clearcoat: 0.4, clearcoatRoughness: 0.3, envMapIntensity: 0.9, side: THREE.BackSide }),
      paste: new THREE.MeshPhysicalMaterial({ color: '#C6C0AF', roughness: 1, envMapIntensity: env * 0.3, side: THREE.DoubleSide }),
      saline: new THREE.MeshPhysicalMaterial({ color: SAL, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.0, transparent: true, opacity: 0.8, emissive: '#1E4E8A', emissiveIntensity: 0.35, side: THREE.DoubleSide }),
      temp: new THREE.MeshPhysicalMaterial({ color: '#85858A', roughness: 0.9, envMapIntensity: 0.4 }),
      ring: new THREE.MeshPhysicalMaterial({ color: '#3A4258', roughness: 0.5, envMapIntensity: 0.8 }),
      pulp: new THREE.MeshPhysicalMaterial({ color: '#9E2F3C', roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.25, envMapIntensity: 0.8 }),
      tissue: new THREE.MeshPhysicalMaterial({ color: '#A2453E', roughness: 0.4, clearcoat: 0.5, clearcoatRoughness: 0.3, envMapIntensity: 0.8 }),
    };
    const tg = new THREE.Group(), frag = new THREE.Group(); tg.add(frag); rig.add(tg);
    const pieces = (split ? [tg, frag] : [tg]).map((host, pi) => {
      const crack = new THREE.Plane(V3(0, -1, 0), 1e4), level = new THREE.Plane(V3(0, -1, 0), 1e4), g = new THREE.Group(); host.add(g);
      const mt = (n, lv) => { const m = M0[n].clone(); m.clippingPlanes = lv ? [crack, level] : [crack]; return m; };
      const add = (geo, m, z) => { const me = new THREE.Mesh(geo, m); me.position.z = z; g.add(me); return me; };
      const q = { host, crack, level, sgn: pi ? 1 : -1 };
      q.hard = add(gHard, [mt('face'), mt('side')], -zB); q.tub = add(gTub, mt('tub'), -zL);
      q.paste = add(gFill, mt('paste', 1), -1.32); q.saline = add(gFill, mt('saline', 1), -1.3);
      q.temp = add(gTemp, mt('temp'), -0.22); q.temp.position.y = accY; q.ring = add(gRing, mt('ring'), -zL + 0.08); q.ring.position.y = accY; q.ring.scale.set(accR[0], accR[1], 1);
      if (o.pulp) q.pulp = add(gPulp, mt('pulp'), -1.25);
      if (gTis && !o.pulp && o.tissue !== false) q.tis = add(gTis, mt('tissue'), -1.2);
      return q;
    });
    const nR = V3(cm, -1, 0).normalize(), nC = V3(-cm, 1, 0).normalize(), kc = 1 / Math.hypot(cm, 1), down = V3(0, -1, 0);
    // s: { paste 0..1 (level from the root end), saline 0..1, temp 0..1, brk: { q 0..1, side, ang, dx, dy } }
    const set = (s = {}) => {
      const b = s.brk, q = b ? b.q : 0, broken = split && q > 0.001;
      if (broken) { const sd = b.side ?? 1, px = sd * wo(yc), py = yc + cm * px, a = (b.ang ?? 0.07) * q, ca = Math.cos(a), sa = Math.sin(a); frag.rotation.z = a; frag.position.set(px + (b.dx ?? 0) * q - (ca * px - sa * py), py + (b.dy ?? 0) * q - (sa * px + ca * py), 0.03); }
      else { frag.rotation.z = 0; frag.position.set(0, 0, 0); }
      frag.visible = broken; tg.updateWorldMatrix(true, true);
      const lv = Math.max(s.paste ?? 0, s.saline ?? 0), ly = lerp(yl0 - 0.2, lumTop + 0.3, clamp(lv)), tp = ease.outBack(clamp(s.temp ?? 0));
      for (const p of pieces) {
        if (p.sgn < 0) p.crack.set(nR, broken ? yc * kc : 1e4); else p.crack.set(nC, -yc * kc);
        p.level.set(down, lv >= 1 ? 1e4 : ly); p.crack.applyMatrix4(p.host.matrixWorld); p.level.applyMatrix4(p.host.matrixWorld);
        p.paste.visible = (s.paste ?? 0) > 0.004; p.saline.visible = (s.saline ?? 0) > 0.004;
        p.temp.visible = (s.temp ?? 0) > 0.01; p.temp.scale.set(accR[0] * tp, accR[1] * tp, 0.4 * tp); p.ring.visible = !p.temp.visible && !o.pulp && lv < 0.8;
      }
    };
    const pt = v => { tg.updateWorldMatrix(true, false); return (Array.isArray(v) ? V3(...v) : v.clone()).applyMatrix4(tg.matrixWorld); }, lp = (x, y, z = 0) => pt([x, y, z]);
    // fracture line on wall s (-1 | 1): from the outer surface to the canal, a little jagged
    const crack = s => { const xo = s * wo(yc), xi = s * ci(yc), a = [], n = 4; for (let i = 0; i <= n; i++) { const f = i / n, x = lerp(xo, xi, f); a.push(lp(x, yc + cm * x + (i > 0 && i < n ? (i % 2 ? 0.06 : -0.05) : 0), 0.04)); } return a; };
    const wall = (s, ya, yb) => { const a = [], n = 10; for (let i = 0; i <= n; i++) { const y = lerp(ya, yb, i / n); a.push(lp(s * (wo(y) - 0.04), y, 0.04)); } for (let i = n; i >= 0; i--) { const y = lerp(ya, yb, i / n); a.push(lp(s * (ci(y) + 0.04), y, 0.04)); } return a; };
    set({});
    return { group: tg, parts: {}, anchors: { apexC: V3(0, -L - dome * 0.85, 0) }, dims: { cutZ: 0, apexY: -L }, view: 'cut', type: kind, set, pt, lp, crack, wall, wo, ci, yc, cm, L, H, accY, lumTop, open, pivot: s => lp(s * wo(yc), yc + cm * s * wo(yc), 0.04) };
  };
  // 2D on top of the render: the thin walls lit gold (additive glow that follows the real wall outline)
  const wallGlow = (ctx, T, a, ya = 0, yb = null) => { if (a <= 0.01) return; for (const s of [-1, 1]) { const P = T.wall(s, ya, yb ?? -T.L + 0.05).map(pv); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fillStyle = rgba(GOLD, 0.34 * a); ctx.shadowColor = GOLD; ctx.shadowBlur = 26; ctx.fill(); ctx.shadowBlur = 8; ctx.fillStyle = rgba(GOLD, 0.14 * a); ctx.fill(); ctx.restore(); } };
  // dashed gold line across each wall at the neck (dash 0..1), then the crack itself growing from the outer surface inward (open 0..1). Both stay inside the wall.
  const cracks = (ctx, T, dash, open, sides = [-1, 1]) => {
    for (const s of sides) { const P = T.crack(s).map(pv), k = st.pxPerUnit(), n = P.length - 1;
      ctx.save(); ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
      if (dash > 0 && open < 1) { ctx.globalAlpha *= 1 - clamp(open * 2); ctx.setLineDash([9, 7]); ctx.strokeStyle = GOLD; ctx.shadowColor = GOLD; ctx.shadowBlur = 12; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); ctx.lineTo(lerp(P[0][0], P[n][0], clamp(dash)), lerp(P[0][1], P[n][1], clamp(dash))); ctx.stroke(); ctx.setLineDash([]); ctx.shadowBlur = 0; ctx.globalAlpha = 1; }
      if (open > 0) {   // a wedge: widest at the outer surface, closing toward the canal
        const e = clamp(open), Q = []; for (let i = 0; i <= 12; i++) { const f = (i / 12) * e * n, j = Math.min(n - 1, Math.floor(f)), u = f - j; Q.push([lerp(P[j][0], P[j + 1][0], u), lerp(P[j][1], P[j + 1][1], u), Math.max(1.5, k * (0.17 - 0.13 * (i / 12)) * (0.4 + 0.6 * e))]); }
        ctx.beginPath(); Q.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1] - q[2]) : ctx.moveTo(q[0], q[1] - q[2]))); for (let i = Q.length - 1; i >= 0; i--) ctx.lineTo(Q[i][0], Q[i][1] + Q[i][2]); ctx.closePath();
        ctx.fillStyle = '#0A0508'; ctx.fill(); ctx.strokeStyle = 'rgba(120,48,30,0.8)'; ctx.lineWidth = 2; ctx.stroke(); }
      ctx.restore(); }
  };

  // ══════════════════════════════════════════════════════════════ worlds: an incisor in the upper jaw
  const mkJaw = (name, prof, o = {}) => lazy(() => {
    const rig = st.rig(name), tooth = mkTooth(rig, PROF[prof]);
    const nb = o.neighbours ? [mkTooth(rig, PROF.young, { pulp: true, split: false }), mkTooth(rig, PROF.young, { pulp: true, split: false })] : [];
    const row = nb.length ? [{ ext: nb[0], crownW: 8.5 }, { ext: tooth, crownW: 8.5 }, { ext: nb[1], crownW: 8.5 }] : [{ ext: tooth, crownW: 8.5 }], ti = nb.length ? 1 : 0;
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: 15.5, pad: nb.length ? 1.5 : 7.5, pxmm: o.pxmm ?? 84, seed: o.seed ?? 5, teeth: tissue.row(row, { center: ti, gap: 0.45 }) });
    const fm = jaw.face.material; fm.clearcoat = 0.6; fm.clearcoatRoughness = 0.2; fm.envMapIntensity = 0.85; fm.color.setScalar(0.8);
    // dark plate behind the block, so an opened fracture gap or socket never shows the far background as a bright hole
    const les = tooth.open ? tissue.lesion(rig, jaw, { tooth: ti, root: 0, size: 0, style: 'tissue' }) : null;
    // rubber dam (b9): one smooth blue sheet at the necks, behind the cut; a clamp wing on the neighbour; the paste syringe
    const cutP = new THREE.Plane(V3(0, 0, -1), -3.06), extra = new THREE.Group(); jaw.group.add(extra);
    const dam = tools.damSheet(null, { parent: extra, size: 62, hole: [1.2, 1.2], color: '#1D55B8', cuff: 0.9, folds: 0.3, sag: -0.5 }); dam.set({ pos: [0, 2.0, -1.5] }); 
    dam.group.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.clippingPlanes = [cutP]; m.material.envMapIntensity = 0.3; m.material.sheen = 0.25; m.material.clearcoat = 0.15; } });
    let syr = null;
    if (o.syringe) syr = tools.syringe(null, { parent: tooth.group, liquid: PASTE, level: 0.7, needleLen: 22, needleD: 1.25, vent: 'open', hubColor: '#3E7BE0', marks: false });
    // s: tooth state + { lesion mm, dam bool, syr: y of the needle tip | null }
    const set = (s = {}) => { tooth.set(s); nb.forEach(n => n.set({})); if (les) les.update({ size: s.lesion || 0 }); extra.visible = !!s.dam;
      if (syr) { syr.group.visible = s.syr != null; if (s.syr != null) { const d = s.syr + 6.6; syr.set({ pos: [-1.15 + 0.12 * d, s.syr, -0.72 - 0.062 * d], rot: [-0.062, 0, -0.12], scale: 0.8 }); } } };
    return { rig, tooth, jaw, set, lp: tooth.lp };
  });
  const Aw = mkJaw('A', 'least', { neighbours: true, pxmm: 84, syringe: true });
  const Bw = mkJaw('B', 'most', { seed: 12 });
  const Mw = mkJaw('M', 'mature', { seed: 19 });
  // upper jaw: the camera is rolled half a turn. Local point (lx, ly) of the tooth lands on (sx, sy).
  const aimJ = (W, lx, ly, sx, sy, ppm, o = {}) => { const p = W.lp(lx, ly); st.aim(p.x, p.y, sx, sy, ppm, { roll: PI, el: -0.04, ...o }); };

  // ══════════════════════════════════════════════════════════════ worlds: a tooth in resin in the testing machine
  const mkLab = (name, prof, hit) => lazy(() => {
    const rig = st.rig(name), steel = tools.mat.steel(1.8, 0.2), dark = new THREE.MeshStandardMaterial({ color: '#161C2A', metalness: 1, roughness: 0.36, envMapIntensity: 1.5 }), black = new THREE.MeshStandardMaterial({ color: '#0C1019', metalness: 1, roughness: 0.5, envMapIntensity: 1.1 });
    const tooth = mkTooth(rig, PROF[prof], { env: 0.36, yc: -0.75, tissue: false });
    const yA = -tooth.L, yBase = yA - 1.7, put = (m, x, y, z, parent = rig) => { m.position.set(x, y, z); parent.add(m); return m; };
    // clear resin block around the root
    const bw = 12.5, bh = -1.9 - yBase, resin = put(new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 9), new THREE.MeshPhysicalMaterial({ color: '#6FA4F2', transparent: true, opacity: 0.2, roughness: 0.25, metalness: 0, envMapIntensity: 0.25, depthWrite: false })), 0, yBase + bh / 2, -2.2); resin.renderOrder = 5;
    put(new THREE.Mesh(new THREE.BoxGeometry(bw + 1.2, 0.5, 9.6), new THREE.MeshStandardMaterial({ color: GOLD, metalness: 1, roughness: 0.25, envMapIntensity: 1.8 })), 0, yBase - 0.25, -2.2);
    put(new THREE.Mesh(new THREE.BoxGeometry(27, 2.2, 13), dark), 0, yBase - 1.6, -2.2);
    for (const x of [-10.6, 10.6]) { put(new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 60, 64), steel), x, yBase + 29, -4.2); put(new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 1.6, 48), black), x, yBase - 0.2, -4.2); }
    // crosshead with load cell and an angled loading rod ending in a round-nosed steel tip
    const head = new THREE.Group(); rig.add(head);
    put(new THREE.Mesh(new THREE.BoxGeometry(26, 3.4, 5.5), dark), 0, 0, -4.2, head);
    for (const x of [-10.6, 10.6]) put(new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 4.2, 48), black), x, 0, -4.2, head);
    const TILT = -0.3, arm = new THREE.Group(); arm.rotation.z = TILT; head.add(arm);
    const tipS = new THREE.MeshStandardMaterial({ color: '#CBD3E0', metalness: 0.85, roughness: 0.3, envMapIntensity: 2.0 });
    arm.add(new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.1, 0.02], [0.2, 0.1], [0.8, 1.7], [0.8, 6.2]].map(p => new THREE.Vector2(p[0], p[1])), 56), tipS));
    put(new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.5, 48), black), 0, 2.2, 0, arm);
    put(new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 3.2, 56), steel), 0, 7.6, 0, arm); put(new THREE.Mesh(new THREE.CylinderGeometry(2.36, 2.36, 0.9, 56), new THREE.MeshStandardMaterial({ color: '#2B62D9', metalness: 0.6, roughness: 0.35, envMapIntensity: 1.4 })), 0, 7.6, 0, arm);
    put(new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 4, 40), dark), 0, 11.0, 0, arm);
    const HL = 12.4, hy = hit[1] + Math.cos(TILT) * HL;   // height of the crosshead when the tip touches the crown
    arm.position.set(hit[0], hit[1] - hy, -1.5);
    // s: tooth state + { gap (mm between tip and crown) }
    const set = (s = {}) => { head.position.set(0, hy + (s.gap ?? 0), 0); tooth.set(s); };
    return { rig, tooth, set, lp: tooth.lp, hit, yBase };
  });
  const LA = mkLab('LA', 'least', [3.62, 10.62]);
  const LB = mkLab('LB', 'premolar', [2.72, 7.42]);
  const aimL = (W, lx, ly, sx, sy, ppm, o = {}) => { const p = W.lp(lx, ly); st.aim(p.x, p.y, sx, sy, ppm, { el: 0.1, ...o }); };
  // chips of dentin thrown from the neck when a lab tooth breaks (2D, a few bright specks)
  const chips = (ctx, x, y, s, n = 7) => { if (s < 0 || s > 0.7) return; for (let i = 0; i < n; i++) { const a = -0.4 - i * 0.37, v = 240 + 90 * ((i * 7) % 5), px = x + Math.cos(a) * v * s, py = y + Math.sin(a) * v * s + 900 * s * s; ctx.save(); ctx.globalAlpha *= 1 - s / 0.7; ctx.translate(px, py); ctx.rotate(i + s * 9); ctx.fillStyle = i % 2 ? '#E9D9B4' : '#FFF6DE'; ctx.fillRect(-5, -3, 10 + (i % 3) * 3, 6); ctx.restore(); } };
  // icon grid: every icon is one tooth; group g lights in a sweep that ends at g.at, when its number lands. No number is shown before its time.
  const iconGrid = (ctx, t, t0, o) => enter(ctx, t, t0, () => {
    const X = 60, Y = o.y ?? 596, W = 960, Hh = o.h ?? 712, foot = 128, n = o.groups.reduce((a, g) => a + g.n, 0), cols = o.cols, rows = Math.ceil(n / cols);
    panel(ctx, X, Y, W, Hh, { accent: o.accent ?? C.blue }); mono(ctx, o.title, X + 28, Y + 48, { size: 24, color: C.ink });
    const gw = W - 56, gh = Hh - 66 - foot, s = Math.min(gw / cols / 1.22, gh / rows / 1.62, o.max ?? 64), cw = Math.min(gw / cols, s * 2.1), chh = gh / rows, gx = X + (W - cw * cols) / 2 + cw / 2, gy = Y + 66 + (chh - s * 1.5) / 2;
    let i0 = 0;
    o.groups.forEach((g, gi) => {
      for (let j = 0; j < g.n; j++) { const i = i0 + j, x = gx + (i % cols) * cw, y = gy + Math.floor(i / cols) * chh, tl = lerp(g.from, g.at - 0.08, g.n > 1 ? j / (g.n - 1) : 1), p = inv(tl, tl + 0.16, t);
        if (p < 1) hud.toothGlyph(ctx, x, y, s, { lit: false, kind: 'single', alpha: 0.75 });
        if (p > 0) hud.toothGlyph(ctx, x, y, s, { color: g.color ?? 'natural', kind: 'single', alpha: clamp(p * 2), scale: lerp(1.3, 1, ease.out3(p)) }); }
      i0 += g.n;
      const sv = t - g.at, lx = X + 28 + gi * (W - 56) / o.groups.length, by = Y + Hh - 30;
      if (sv >= 0) { const col = g.color && g.color !== 'natural' ? g.color : C.ink, nwd = measure(ctx, String(g.n), { size: 112, weight: 800, fam: F.display, track: -4 }); hud.numeral(ctx, String(g.n), lx, by, sv, { size: 112, color: col }); text(ctx, g.label, lx + nwd + 22, by - 6, { size: 40, weight: 700, fam: F.text, color: C.ink, alpha: clamp(sv * 4) }); }
    });
  });

  const T = { b2: B.b2.t0, b3: B.b3.t0, b4: B.b4.t0, b5: B.b5.t0, b6: B.b6.t0, b7: B.b7.t0, b8: B.b8.t0, b9: B.b9.t0 };
  // fracture of a tooth in bone: the crown piece comes a little out of the socket and tips; of a lab tooth: the crown is pushed over by the tip
  const BJ = q => ({ q, side: 1, ang: 0.09, dx: -0.1, dy: 0.45 }), BL = q => ({ q, side: -1, ang: 0.11, dx: -0.3, dy: -0.12 });

  // ---- b1: the immature incisor in bone, cut open; paste fills it from the root end, a temporary filling closes it, months pass, cracks at the neck.
  const w1 = (x, n) => at('b1', x, n), tDash = w1('weaken') - 0.05, tCrk = w1('might') - 0.1, tTmp = w1('roots') + 0.15, MON = [w1('Months') + 0.02, w1('of') + 0.02, w1('it') + 0.02, w1('might') - 0.02];
  const s1 = {
    id: 'hook', t0: 0, t1: T.b2 + 0.25, accent: '#2A5FD0', fadeIn: 0,
    state(t) { return { paste: lerp(0.25, 1, ease.io2(inv(-0.2, w1('weaken') + 0.1, t))), temp: inv(tTmp, tTmp + 0.35, t), lesion: 1.2, }; },
    draw(ctx, t) {
      const A = Aw(), z = ease.io2(inv(0, T.b2, t));
      aimJ(A, 0, lerp(-9.3, -1, z), 540, lerp(628, 880, z), lerp(40, 50, z), { az: lerp(0.14, -0.08, z) });
      st.draw(ctx, A.rig, t, tt => A.set(this.state(tt)), { ...JL(t), bloom: 0.2 });
      clearHead(ctx); eraseBelow(ctx, 1290, 1345);
      cracks(ctx, A.tooth, inv(tDash, tDash + 0.5, t), ease.out3(inv(tCrk, tCrk + 0.35, t)));
      const cp = pv(A.tooth.pivot(-1)); snapFX(ctx, cp[0], cp[1], t - tCrk, { color: GOLD, power: 0.5 });
      const p = pv(A.lp(0.3, -4.2, 0.1)); tagIn(ctx, p[0], p[1], 150, -70, 'CALCIUM HYDROXIDE', sw(t, w1('calcium') - 0.1, w1('Months') - 0.1, 0.3), C.ink, 26);
      enter(ctx, t, MON[0] - 0.3, () => {
        panel(ctx, 60, 610, 372, 164, { accent: GOLD }); mono(ctx, 'MONTHS IN PLACE', 86, 656, { size: 24, color: C.ink });
        MON.forEach((tm, i) => { const on = t >= tm, f = on ? Math.exp(-(t - tm) * 5) : 0, x = 86 + i * 82; rrect(ctx, x, 680, 68, 68, 10, { fill: on ? rgba(GOLD, 0.85 + 0.15 * f) : rgba('#FFFFFF', 0.07), stroke: rgba(on ? GOLD : '#FFFFFF', on ? 1 : 0.25), width: 2, shadow: on ? 14 + 20 * f : 0, shadowColor: GOLD }); if (on) text(ctx, String(i + 1), x + 34, 732, { size: 50, weight: 800, fam: F.display, color: '#0A0D14', align: 'center' }); });
      });
    },
  };

  // ---- b2: sheep incisor, paste-filled, in the testing machine. Display: strength at the start, predicted at about 1 year: half.
  const w2 = (x, n) => at('b2', x, n), tBar1 = w2('strength') - 0.2, tBar2 = w2('strength') + 0.1, tHalf = w2('half') - 0.02, tBrk2 = w2('half') + 0.12;
  const brkQ = (t, tB) => ease.out3(inv(tB, tB + 0.3, t));
  const labFX = (ctx, L, t, tB) => { const p = pv(L.tooth.pivot(1)); snapFX(ctx, p[0], p[1], t - tB, { color: '#FFE9B0', power: 0.7 }); chips(ctx, p[0], p[1], t - tB); };
  const pressGap = (t, t0, tB) => (t < tB ? lerp(2.6, 0, ease.io2(inv(t0, tB - 0.35, t))) - 0.1 * inv(tB - 0.35, tB, t) : -0.5 - 1.3 * ease.out3(inv(tB, tB + 0.5, t)));
  const s2 = {
    id: 'sheep', t0: T.b2 - 0.25, t1: T.b3 + 0.25, accent: '#1FA89C',
    state(t) { return { paste: 1, temp: 1, gap: pressGap(t, this.t0, tBrk2), brk: BL(brkQ(t, tBrk2)) }; },
    draw(ctx, t) {
      const L = LA(), z = inv(this.t0, this.t1, t);
      aimL(L, 0, 1.2, 318, 1010, lerp(32, 34, z), { az: lerp(0.2, 0.05, z) }); st.draw(ctx, L.rig, t, tt => L.set(this.state(tt)), { ...LL(t), bloom: 0.2 });
      labFX(ctx, L, t, tBrk2);
      clearHead(ctx); eraseBelow(ctx, 1300, 1345);
      hud.badge(ctx, 632, 640, 'lab', { t, t0: w2('lab') - 0.05 });
      // the machine's display
      enter(ctx, t, tBar1 - 0.35, () => {
        const X = 628, Y = 690, Wd = 392, H = 600, yb = Y + H - 96, bh = 330, bw = 124, x1 = X + 44, x2 = X + 44 + bw + 28;
        panel(ctx, X, Y, Wd, H, { accent: C.teal }); mono(ctx, 'FRACTURE STRENGTH', X + 28, Y + 52, { size: 24, color: C.ink });
        const g1 = prog(t, tBar1, 0.5, ease.out3); rrect(ctx, x1, yb - bh * g1, bw, bh * g1, 8, { fill: C.teal, shadow: 18, shadowColor: C.teal });
        text(ctx, 'start', x1 + bw / 2, yb + 44, { size: 32, weight: 700, fam: F.text, color: C.ink, align: 'center', alpha: g1 });
        const g2 = prog(t, tBar2, 0.45, ease.out3), f = ease.io3(inv(tHalf, tHalf + 0.4, t)), hgt = bh * g2 * lerp(1, 0.5, f);
        if (g2 > 0) { rrect(ctx, x2, yb - hgt, bw, hgt, 8, { fill: f > 0.5 ? C.red : C.teal, shadow: 18, shadowColor: f > 0.5 ? C.red : C.teal, alpha: g2 });
          text(ctx, '~1 year', x2 + bw / 2, yb + 44, { size: 32, weight: 700, fam: F.text, color: C.ink, align: 'center', alpha: g2 });
          mono(ctx, 'PREDICTED', x2 + bw / 2, yb - bh - 22, { size: 24, color: GOLD, align: 'center', alpha: g2, track: 2 });
          if (f > 0.02) { rrect(ctx, x2, yb - bh, bw, bh * 0.5 * f, 8, { stroke: rgba('#FFFFFF', 0.7), width: 3, dash: [10, 8], alpha: f });
            const q = t - tHalf - 0.15; if (q >= 0) { hud.numeral(ctx, '1', x2 + bw / 2 - 30, yb - bh * 0.75 + 16, q, { size: 84, color: GOLD, align: 'center' }); hud.numeral(ctx, '2', x2 + bw / 2 + 32, yb - bh * 0.75 + 62, q, { size: 84, color: GOLD, align: 'center' }); ctx.save(); ctx.globalAlpha *= clamp(q * 5); ctx.strokeStyle = GOLD; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x2 + bw / 2 - 26, yb - bh * 0.75 + 62); ctx.lineTo(x2 + bw / 2 + 26, yb - bh * 0.75 - 34); ctx.stroke(); ctx.restore(); } } }
        ctx.fillStyle = rgba('#FFFFFF', 0.5); ctx.fillRect(X + 28, yb, Wd - 56, 3);
      });
    },
  };

  // ---- b3: 330 lamb incisors counted out (15 rows of 22); then two in two machines, paste and saline, 3, 6, 9 months: both break alike.
  const w3 = (x, n) => at('b3', x, n), tPair = w3('months') - 0.3, tNo = w3('no') - 0.1, tBrk3 = w3('difference') - 0.04, MO3 = [tPair + 0.25, w3('months') + 0.12, w3('months') + 0.36];
  const s3a = {
    id: 'lambs', t0: T.b3 - 0.25, t1: tPair + 0.25, accent: '#2A5FD0',
    draw(ctx, t) { iconGrid(ctx, t, this.t0 + 0.05, { title: 'ONE LAB, 2018', cols: 22, groups: [{ n: 330, label: 'lamb incisors', from: this.t0 + 0.2, at: w3('2018') + 0.5 }] }); },
  };
  const s3b = {
    id: 'pair', t0: tPair - 0.25, t1: T.b4 + 0.25, accent: '#1FA89C',
    draw(ctx, t) {
      const L = LA(), z = inv(this.t0, this.t1, t), gap = pressGap(t, this.t0, tBrk3), brk = BL(brkQ(t, tBrk3));
      const one = (side, sx, st8, dt) => half(ctx, side, () => { aimL(L, 0, 1.0, sx, 1035, 24.5 + z, { az: side * -0.08 }); st.draw(ctx, L.rig, t + dt, () => L.set({ ...st8, gap, brk }), { ...LL(t), bloom: 0.2 }); labFX(ctx, L, t, tBrk3); });
      one(-1, 268, { paste: 1, temp: 1 }, 0); one(1, 812, { saline: 1 }, 0.001);
      clearHead(ctx); eraseBelow(ctx, 1300, 1345);
      const lab = (x, s, col, t0) => enter(ctx, t, t0, () => { const wd = measure(ctx, s, { size: 30, weight: 800, fam: F.mono, track: 3 }) + 44; rrect(ctx, x - wd / 2, 664, wd, 58, 12, { fill: rgba('#070A11', 0.9), stroke: rgba(col, 0.8), width: 2 }); mono(ctx, s, x, 704, { size: 30, weight: 800, color: col, align: 'center' }); });
      lab(150, 'PASTE', C.ink, tPair + 0.05); lab(694, 'SALINE', SAL, tPair + 0.2);
      // months tag between the machines: the three test points
      enter(ctx, t, MO3[0] - 0.25, () => { const i = t >= MO3[2] ? 2 : t >= MO3[1] ? 1 : 0, v = ['3', '6', '9'][i]; panel(ctx, 412, 836, 256, 190, { accent: GOLD }); hud.numeral(ctx, v, 540, 950, t - MO3[i], { size: 124, color: GOLD, align: 'center' }); text(ctx, 'months', 540, 1004, { size: 44, weight: 800, fam: F.display, color: C.ink, track: -1, align: 'center' }); });
      enter(ctx, t, tNo, () => { panel(ctx, 236, 1212, 608, 88, { accent: C.teal }); text(ctx, 'No significant difference', 540, 1272, { size: 46, weight: 800, fam: F.display, color: C.teal, align: 'center', track: -1, glow: 10 }); });
    },
  };

  // ---- b4: 27 lab studies, one tooth each; then a mature root, weeks 1 to 6: from week 4 it breaks at lower load.
  const w4 = (x, n) => at('b4', x, n), tDV = w4('found') - 0.05, WK = [w4('mature') + 0.05, w4('roots'), w4('weaker'), w4('four') - 0.05], tBrk4 = WK[3] + 0.12;
  const s4a = {
    id: 'rack', t0: T.b4 - 0.25, t1: tDV + 0.25, accent: '#2A5FD0',
    draw(ctx, t) { iconGrid(ctx, t, this.t0 + 0.05, { title: 'META-ANALYSIS, 2024', cols: 9, max: 84, groups: [{ n: 27, label: 'lab studies, human teeth', from: this.t0 + 0.35, at: w4('meta-analysis') + 0.2 }] }); },
  };
  const s4b = {
    id: 'wall', t0: tDV - 0.25, t1: T.b5 + 0.25, accent: '#B8862A',
    draw(ctx, t) {
      const L = LB(), z = inv(this.t0, this.t1, t);
      aimL(L, 0, 0, 742, 912, lerp(26.5, 28, z), { az: lerp(-0.12, 0.06, z) });
      st.draw(ctx, L.rig, t, tt => L.set({ paste: 1, temp: 1, gap: pressGap(tt, this.t0, tBrk4), brk: BL(brkQ(tt, tBrk4)) }), { ...LL(t), bloom: 0.2 });
      labFX(ctx, L, t, tBrk4);
      clearHead2(ctx); eraseBelow(ctx, 1300, 1345);
      const a = pv(L.lp(0, -5, 0.1)), b = pv(L.lp(1.5, -3.2, 0.1));
      tagIn(ctx, a[0], a[1], 150, 40, 'PASTE', sw(t, this.t0 + 0.5, WK[3] - 0.2, 0.3), C.ink, 26); tagIn(ctx, b[0], b[1], 120, -70, 'THICK WALL', sw(t, WK[0] - 0.2, WK[3] - 0.2, 0.3), C.orange, 26);
      // week counter (left column, under the plate)
      enter(ctx, t, WK[0] - 0.4, () => { panel(ctx, 60, 900, 380, 290, { accent: t >= WK[3] ? GOLD : C.blue }); mono(ctx, 'WEEK', 86, 948, { size: 26, color: C.ink });
        for (let i = 0; i < 6; i++) { const tm = i < 3 ? WK[i] : WK[3] + (i - 3) * 0.12, on = t >= tm, col = i >= 3 ? GOLD : C.blue, f = on ? Math.exp(-(t - tm) * 5) : 0, x = 86 + (i % 3) * 114, y = 968 + Math.floor(i / 3) * 104; rrect(ctx, x, y, 100, 90, 12, { fill: on ? rgba(col, i >= 3 ? 0.9 : 0.55) : rgba('#FFFFFF', 0.06), stroke: rgba(on ? col : '#FFFFFF', on ? 1 : 0.25), width: 2, shadow: on ? 12 + 22 * f : 0, shadowColor: col }); text(ctx, String(i + 1), x + 50, y + 66, { size: 58, weight: 800, fam: F.display, color: on ? (i >= 3 ? '#0A0D14' : C.ink) : C.dim, align: 'center' }); } });
      enter(ctx, t, WK[3] - 0.12, () => { panel(ctx, 60, 630, 380, 250, { accent: GOLD }); const s = t - WK[3]; hud.numeral(ctx, '4+', 86, 770, s, { size: 136, color: GOLD }); if (s >= 0) { text(ctx, 'weeks', 268, 766, { size: 54, weight: 800, fam: F.display, color: C.ink, track: -1, alpha: clamp(s * 5) }); text(ctx, 'breaks at lower load', 88, 840, { size: 34, weight: 700, fam: F.text, color: C.ink, alpha: clamp(s * 4) }); } });
    },
  };

  // ---- b5: two suspects in one tooth: 1 the paste, 2 the root itself. Then the series: every injured incisor got calcium hydroxide.
  const w5 = (x, n) => at('b5', x, n), tTJ = w5('1992') - 0.12, tRoot = w5('the') - 0.1, tEv = w5('every') + 0.1, tGot = w5('got') - 0.08, tCa = w5('calcium') - 0.1;
  const s5a = {
    id: 'suspects', t0: T.b5 - 0.25, t1: tTJ + 0.25, accent: '#B8862A',
    draw(ctx, t) {
      const A = Aw(), z = inv(this.t0, this.t1, t);
      aimJ(A, 0, -4, lerp(520, 500, z), 800, lerp(39, 41.5, z), { az: lerp(-0.12, 0.1, z) });
      st.draw(ctx, A.rig, t, () => A.set({ paste: 1, temp: 1, lesion: 1.2 }), { ...JL(t), bloom: 0.2 });
      wallGlow(ctx, A.tooth, prog(t, tRoot, 0.4) * (0.75 + 0.25 * Math.sin((t - tRoot) * 6)));
      clearHead2(ctx); eraseBelow(ctx, 1290, 1345);
      const plate = (px, py, x, y, n, s, col, t0) => enter(ctx, t, t0, () => { const P = pv(A.lp(px, py, 0.1)); ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.shadowColor = col; ctx.shadowBlur = 10; ctx.beginPath(); ctx.moveTo(P[0], P[1]); ctx.lineTo(x < P[0] ? x + 300 : x, y + 70); ctx.stroke(); ctx.beginPath(); ctx.arc(P[0], P[1], 9, 0, TAU); ctx.fillStyle = col; ctx.fill(); ctx.restore();
        panel(ctx, x, y, 300, 140, { accent: col }); hud.numeral(ctx, n, x + 26, y + 108, t - t0 - 0.1, { size: 112, color: col }); text(ctx, s, x + 112, y + 98, { size: 60, weight: 800, fam: F.display, color: C.ink, track: -1.5 }); });
      plate(0.6, -5.2, 64, 660, '1', 'Paste', C.ink, w5('patients') + 0.25); plate(-2.4, -3.0, 660, 1040, '2', 'Root', GOLD, tRoot);
    },
  };
  const V5 = { ppm: 29, cej: 990, xL: 232, xR: 848 };
  const s5b = {
    id: 'series', t0: tTJ - 0.25, t1: T.b6 + 0.25, accent: '#2A5FD0',
    st8(t, d) { const p = ease.io2(inv(tEv + d, tGot + d + 0.5, t)); return { paste: p, temp: inv(tGot + d + 0.5, tGot + d + 0.8, t), lesion: 1.5 }; },
    draw(ctx, t) {
      const A = Aw(), Bq = Bw(), o = dx => ({ az: 0.08 * Math.sin(t * 0.6) + dx });
      half(ctx, -1, () => { aimJ(A, 0, 0, V5.xL, V5.cej, V5.ppm, o(0.03)); st.draw(ctx, A.rig, t, tt => A.set(this.st8(tt, 0)), { ...JL(t), bloom: 0.2 }); });
      half(ctx, 1, () => { aimJ(Bq, 0, 0, V5.xR, V5.cej, V5.ppm, o(-0.03)); st.draw(ctx, Bq.rig, t, tt => Bq.set({ ...this.st8(tt, 0.25), lesion: 1.3 }), { ...JL(t), bloom: 0.2 }); });
      clearHead2(ctx); eraseBelow(ctx, 1295, 1345);
      { aimJ(A, 0, 0, V5.xL, V5.cej, V5.ppm, o(0.03)); const a = pv(A.lp(0, -8, 0.1)); tagIn(ctx, a[0], a[1], 18, 64, 'OPEN ROOT END', sw(t, w5('series') - 0.05, tEv + 0.3, 0.3), C.ink, 24); }
      enter(ctx, t, w5('1992') - 0.1, () => { panel(ctx, 356, 640, 368, 120, { accent: C.blue }); mono(ctx, '1992 SERIES', 540, 690, { size: 32, color: C.ink, align: 'center' }); mono(ctx, 'INJURED INCISORS', 540, 734, { size: 26, color: C.ink, align: 'center', track: 2 }); });
      enter(ctx, t, tCa, () => { panel(ctx, 330, 800, 420, 206, { accent: C.ink }); text(ctx, 'Calcium hydroxide', 540, 862, { size: 42, weight: 800, fam: F.display, color: C.ink, align: 'center', track: -0.5 }); text(ctx, 'in every one', 540, 958, { size: 70, weight: 800, fam: F.display, color: GOLD, align: 'center', track: -2, glow: 14 }); });
    },
  };

  // ---- b6: least developed (left) against most developed (right). 77% broke at the neck; 28%.
  const w6 = (x, n) => at('b6', x, n), t77 = w6('77%') - 0.1, t28 = w6('far') - 0.05, tBrk6 = w6('77%') + 0.25;
  const plateMid = (ctx, t, y, title, val, col, tIn, tVal, dir, sub) => enter(ctx, t, tIn, () => { const X = 372, Wd = 336;
    panel(ctx, X, y, Wd, 250, { accent: col }); mono(ctx, title, X + 28, y + 50, { size: 24, color: C.ink, track: 2 });
    const q = t - tVal; if (q >= 0) { hud.numeral(ctx, val, X + 26, y + 172, q, { size: 132, color: col }); text(ctx, '%', X + 26 + measure(ctx, val, { size: 132, weight: 800, fam: F.display, track: -4.6 }) + 14, y + 172, { size: 64, weight: 800, fam: F.display, color: col, alpha: clamp(q * 5) }); text(ctx, sub, X + 28, y + 222, { size: 34, weight: 700, fam: F.text, color: C.ink, alpha: clamp(q * 4) }); }
    const ax = dir < 0 ? X - 6 : X + Wd + 6; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(ax + dir * 26, y + 98); ctx.lineTo(ax, y + 76); ctx.lineTo(ax, y + 120); ctx.closePath(); ctx.fill(); });
  const s6 = {
    id: 'stages', t0: T.b6 - 0.25, t1: T.b7 + 0.25, accent: '#B8862A',
    draw(ctx, t) {
      const A = Aw(), Bq = Bw(), dr = ease.io2(inv(this.t0, this.t1, t)), o = dx => ({ az: lerp(-0.1, 0.1, dr) + dx }), pp = V5.ppm + 1.2 * dr;
      half(ctx, -1, () => { aimJ(A, 0, 0, V5.xL, V5.cej, pp, o(0.03)); st.draw(ctx, A.rig, t, tt => A.set({ paste: 1, temp: 1, lesion: 1.5, brk: BJ(ease.out3(inv(tBrk6, tBrk6 + 0.35, tt))) }), { ...JL(t), bloom: 0.2 }); if (t < tBrk6 + 0.2) cracks(ctx, A.tooth, 0, ease.out3(inv(tBrk6 - 0.12, tBrk6 + 0.1, t))); const p = pv(A.tooth.pivot(-1)); snapFX(ctx, p[0], p[1], t - tBrk6, { color: C.red, power: 0.7 }); });
      half(ctx, 1, () => { aimJ(Bq, 0, 0, V5.xR, V5.cej, pp, o(-0.03)); st.draw(ctx, Bq.rig, t + 0.001, () => Bq.set({ paste: 1, temp: 1, lesion: 1.3 }), { ...JL(t), bloom: 0.2 }); });
      clearHead2(ctx); eraseBelow(ctx, 1295, 1345);
      const lab = (x, a, t0) => enter(ctx, t, t0, () => { rrect(ctx, x - 150, 1226, 300, 64, 14, { fill: rgba('#070A11', 0.9), stroke: rgba('#FFFFFF', 0.25), width: 2 }); mono(ctx, a, x, 1270, { size: 28, weight: 800, color: C.ink, align: 'center', track: 2 }); });
      lab(214, 'LEAST DEVELOPED', w6('the') - 0.1); lab(846, 'MOST DEVELOPED', w6('least') + 0.02);
      plateMid(ctx, t, 640, 'NECK FRACTURES', '77', C.red, t77 - 0.3, t77, -1, 'least developed'); plateMid(ctx, t, 910, 'NECK FRACTURES', '28', GOLD, t28 - 0.3, t28, 1, 'most developed');
    },
  };

  // ---- b7: the cohort: 5 fractured, 43 not. One of the five: very immature, and dressed longer (14.6 against 7.1 months).
  const w7 = (x, n) => at('b7', x, n), tC = w7('Fractured') - 0.32, tBrk7 = w7('very') - 0.1, tImm = w7('immature') - 0.05, t146 = w7('dressed') - 0.12, t71 = w7('longer') - 0.12;
  const s7a = {
    id: 'cohort', t0: T.b7 - 0.25, t1: tC + 0.25, accent: '#2A5FD0',
    draw(ctx, t) { iconGrid(ctx, t, this.t0 + 0.05, { title: 'COHORT, 2024', cols: 12, max: 60, groups: [{ n: 5, color: C.red, label: 'fractured', from: w7('small') + 0.1, at: w7('cohort') + 0.3 }, { n: 43, label: 'not fractured', from: w7('cohort') + 0.4, at: w7("can't") + 0.2 }] }); },
  };
  const s7b = {
    id: 'both', t0: tC - 0.25, t1: T.b8 + 0.25, accent: '#B23A3A',
    draw(ctx, t) {
      const A = Aw(), z = inv(this.t0, this.t1, t);
      const sl = ease.io3(inv(t146 - 0.75, t146 - 0.2, t)), sx = lerp(540, 232, sl);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, lerp(1080, 452, sl), 1920); ctx.clip();
      aimJ(A, 0, 0, sx, V5.cej, 35 + z, { az: 0.07 * Math.sin(t * 0.5) }); st.draw(ctx, A.rig, t, tt => A.set({ paste: 1, temp: 1, lesion: 1.5, brk: BJ(ease.out3(inv(tBrk7, tBrk7 + 0.35, tt))) }), { ...JL(t), bloom: 0.2 });
      if (t < tBrk7 + 0.2) cracks(ctx, A.tooth, 0, ease.out3(inv(tBrk7 - 0.12, tBrk7 + 0.1, t)));
      wallGlow(ctx, A.tooth, prog(t, tImm, 0.4) * (0.75 + 0.25 * Math.sin((t - tImm) * 6)), -1.35); ctx.restore();
      const p = pv(A.tooth.pivot(-1)); snapFX(ctx, p[0], p[1], t - tBrk7, { color: C.red, power: 0.7 });
      clearHead2(ctx); eraseBelow(ctx, 1295, 1345);
      { const a = pv(A.lp(2.9, -0.7, 0.1)); tagIn(ctx, a[0], a[1], -70, 250, 'ONE OF THE FIVE', sw(t, tC + 0.25, t146 - 0.8, 0.3), C.red, 26); }
      // paste columns to one scale: months of dressing
      enter(ctx, t, t146 - 0.4, () => { const X = 468, Y = 620, Wd = 552, H = 520, sc = 28; panel(ctx, X, Y, Wd, H, { accent: C.ink }); mono(ctx, 'MEAN DRESSING TIME', X + 28, Y + 52, { size: 24, color: C.ink, track: 2 });
        const row = (y, val, v, lab, col, tv) => { const s = t - tv; if (s < 0) return; mono(ctx, lab, X + 28, y, { size: 24, color: col, track: 2, alpha: clamp(s * 5) }); hud.numeral(ctx, val, X + 28, y + 122, s, { size: 120, color: col }); text(ctx, 'months', X + 28 + measure(ctx, val, { size: 120, weight: 800, fam: F.display, track: -4.2 }) + 18, y + 122, { size: 40, weight: 700, fam: F.text, color: C.ink, alpha: clamp(s * 5) }); const g = ease.out3(clamp(s / 0.5)); rrect(ctx, X + 28, y + 146, v * sc * g, 30, 8, { fill: PASTE, shadow: 14, shadowColor: PASTE }); };
        row(Y + 110, '14.6', 14.6, 'FRACTURED', C.red, t146); row(Y + 330, '7.1', 7.1, 'NOT FRACTURED', C.teal, t71); });
    },
  };

  // ---- b8: short dressings. Two small lab studies disagree; no patient study compares a short dressing with none.
  const w8 = (x, n) => at('b8', x, n), tOP = w8('patient') - 0.1, tV1 = w8('studies') - 0.02, tV2 = w8('studies') + 0.24, tBrk8 = tV1 + 0.05;
  const s8a = {
    id: 'disagree', t0: T.b8 - 0.25, t1: tOP + 0.25, accent: '#1FA89C',
    draw(ctx, t) {
      const I = LA(), P = LB(), z = inv(this.t0, this.t1, t);
      half(ctx, 1, () => { aimL(I, 0, -1.9, 812, 962, 23.5 + z, { az: -0.08 }); st.draw(ctx, I.rig, t + 0.001, tt => I.set({ paste: 1, temp: 1, gap: Math.max(0.05, pressGap(tt, this.t0, tBrk8 + 9)) }), { ...LL(t), bloom: 0.2 }); });
      half(ctx, -1, () => { aimL(P, 0, -1.9, 268, 962, 25.5 + z, { az: 0.08 }); st.draw(ctx, P.rig, t, tt => P.set({ paste: 1, temp: 1, gap: pressGap(tt, this.t0, tBrk8), brk: BL(brkQ(tt, tBrk8)) }), { ...LL(t), bloom: 0.2 }); labFX(ctx, P, t, tBrk8); });
      clearHead(ctx); eraseBelow(ctx, 1300, 1345);
      const card = (x, a, b, v, col, t0, tv) => enter(ctx, t, t0, () => { const g = ease.out3(inv(tv, tv + 0.25, t)), hh = 136 + g * (v.length * 54 + 14), y = 1300 - hh; panel(ctx, x, y, 452, hh, { accent: g > 0 ? col : C.blue }); mono(ctx, a, x + 24, y + 46, { size: 26, color: C.ink, track: 2 }); text(ctx, b, x + 24, y + 96, { size: 34, weight: 700, fam: F.text, color: C.mute });
        if (g > 0) v.forEach((ln, i) => text(ctx, ln, x + 24, y + 158 + i * 54, { size: 48, weight: 800, fam: F.display, color: col, track: -1, alpha: g, glow: 12 })); });
      card(60, 'HUMAN PREMOLARS', '1 week to 3 months', ['weaker overall'], C.red, w8('shorter') + 0.1, tV1); card(568, 'CATTLE INCISORS', '1 to 3 weeks', ['no significant', 'difference'], C.teal, w8('dressings') - 0.05, tV2);
    },
  };
  const s8b = {
    id: 'none', t0: tOP - 0.25, t1: T.b9 + 0.25, accent: '#B23A3A',
    draw(ctx, t) { hud.emptyRegistry(ctx, 60, 620, 960, 680, { t, t0: this.t0 + 0.05, at: w8('settles') - 0.05, title: 'PATIENT STUDIES', query: 'short dressing vs no dressing', columns: ['STUDY', 'SHORT', 'NO DRESSING'], count: 'None', label: 'found comparing these', stamp: 'NONE FOUND' }); },
  };

  // ---- b9: at the chair, under rubber dam. Immature tooth: a short period (paste placed from the open end outward); mature injured tooth: up to 1 month.
  const w9 = (x, n) => at('b9', x, n), tWk = w9('weeks') + 0.1, tMo = w9('months'), tThin = w9('thin') - 0.12, tSet = w9('roots') - 0.05;
  const V9 = { ppm: 24.5, cej: 884, el: 0.3 };
  const s9 = {
    id: 'chair', t0: T.b9 - 0.25, t1: K.duration, accent: '#2A5FD0',
    left(t) { const a = this.t0 + 0.1, p = ease.io2(inv(a + 0.35, tWk + 0.55, t)), out = ease.io2(inv(tWk + 0.5, tThin + 0.3, t)); return { paste: lerp(0.02, 1, p), temp: inv(tSet, tSet + 0.3, t), lesion: 1.2, dam: true, syr: out < 1 ? lerp(-6.6, 5.2, p) + 30 * out : null }; },
    draw(ctx, t) {
      const A = Aw(), M = Mw(), push = ease.io2(inv(tThin - 0.2, K.duration, t)), pp = V9.ppm + 1.6 * push, o = dx => ({ az: 0.07 * Math.sin(t * 0.6) + dx, el: V9.el });
      half(ctx, -1, () => { aimJ(A, 0, 0, V5.xL, V9.cej, pp, o(0.03)); st.draw(ctx, A.rig, t, tt => A.set(this.left(tt)), { ...JL(t), bloom: 0.2 }); wallGlow(ctx, A.tooth, prog(t, tThin, 0.4) * (0.75 + 0.25 * Math.sin((t - tThin) * 5))); });
      half(ctx, 1, () => { aimJ(M, 0, 0, V5.xR, V9.cej, pp, o(-0.03)); st.draw(ctx, M.rig, t + 0.001, () => M.set({ paste: 1, temp: 1, dam: true }), { ...JL(t), bloom: 0.2 }); });
      fadeTop(ctx, 470, 560); eraseBelow(ctx, 1295, 1345);
      const plate = (y, col, kick, fn, tv, dir) => enter(ctx, t, tv, () => { const X = 372, Wd = 336; panel(ctx, X, y, Wd, 236, { accent: col }); mono(ctx, kick, X + 24, y + 48, { size: 24, color: C.ink, track: 2 }); fn(X + 24, y, t - tv - 0.1);
        const ax = dir < 0 ? X - 6 : X + Wd + 6; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(ax + dir * 26, y + 98); ctx.lineTo(ax, y + 76); ctx.lineTo(ax, y + 120); ctx.closePath(); ctx.fill(); });
      plate(590, GOLD, 'IMMATURE TEETH', (x, y, s) => { if (s < 0) return; text(ctx, 'Short', x, y + 136, { size: 92, weight: 800, fam: F.display, color: GOLD, track: -3, glow: 14, alpha: clamp(s * 5) }); text(ctx, 'period', x, y + 204, { size: 58, weight: 800, fam: F.display, color: C.ink, track: -1.5, alpha: clamp(s * 5) }); }, tWk + 0.2, -1);
      plate(846, C.teal, 'INJURED MATURE TEETH', (x, y, s) => { if (s < 0) return; text(ctx, 'up to', x, y + 96, { size: 40, weight: 700, fam: F.text, color: C.ink, alpha: clamp(s * 5) }); hud.numeral(ctx, '1', x, y + 206, s, { size: 124, color: C.teal }); text(ctx, 'month', x + 78, y + 202, { size: 74, weight: 800, fam: F.display, color: C.teal, track: -2, alpha: clamp(s * 5), glow: 12 }); }, tMo, 1);
    },
  };

  // ══════════════════════════════════════════════════════════════ cover
  const cover = {
    t: 1.0, clean: true, text: { pillColor: GOLD, y: 1200, size: 132, subY: 1590 },
    draw(ctx) {
      const A = Aw();
      aimJ(A, 0, 0, 540, 640, 36, { az: -0.1 });
      st.draw(ctx, A.rig, 1, () => A.set({ paste: 1, temp: 1, lesion: 1.2, brk: { q: 1, side: 1, ang: 0.055, dx: 0, dy: 0.3 } }), { ...JL(1), bloom: 0.24 });
      fadeTop(ctx, 150, 250); eraseBelow(ctx, 1040, 1085);
      { const w = measure(ctx, 'MONTH 4', { size: 44, weight: 800, fam: F.mono, track: 3 }) + 56; rrect(ctx, 70, 330, w, 84, 14, { fill: GOLD, shadow: 22, shadowColor: GOLD }); mono(ctx, 'MONTH 4', 98, 388, { size: 44, weight: 800, color: '#0A0D14' }); }
      ctx.save(); ctx.globalCompositeOperation = 'destination-over'; const g = ctx.createRadialGradient(540, 640, 60, 540, 640, 1200); g.addColorStop(0, '#12224A'); g.addColorStop(0.55, '#0A1226'); g.addColorStop(1, '#05070B'); ctx.fillStyle = g; ctx.fillRect(0, 0, OW, 1920); ctx.restore();
    },
  };

  return {
    scenes: [s1, s2, s3a, s3b, s4a, s4b, s5a, s5b, s6, s7a, s7b, s8a, s8b, s9], cover,
    chrome: { chapters: { b2: 'LAB STUDY', b3: 'LAB STUDY', b4: 'LAB STUDIES', b5: 'PATIENT SERIES', b6: 'PATIENT SERIES', b7: 'SMALL COHORT' } },
  };
}
