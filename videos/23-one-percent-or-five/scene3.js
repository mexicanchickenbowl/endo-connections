// 1% or 5%?  kit3 version (dark stage, lit 3D objects, instrument panels).
// Hero: one lower molar under a blue rubber dam, cut open. Left is always the weaker solution (pale straw), right the stronger (deep gold).
// Worlds (each built on first use):
//   hero   ONE mandibular molar in a bone block with dam, clamp, two needles, canal solutions, apical lesions (b1, b7, b8, b9, cover)
//   lab    two NaOCl bottles, a glass dish with a block of beef muscle in two baths (b2)
//   trays  86 small molars dealt into two trays of 43 (b3, b4)
//   film   two recall radiographs on a light box (b5), 2D
//   pain   two molars: necrotic pulp, inflamed pulp (b6)
//   fan    nine graded syringes (b8)
export function build({ K, at, beats, kit }) {
  const { C, F, TAU, OW, clamp, lerp, inv, ease, prog, rgba, THREE, mulberry32 } = kit;
  const { text, panel, rrect, line, glow, tag, sw, fadeTop, measure, circle } = kit;
  const [teeth, tissue, tools, hud] = kit.need('teeth', 'tissue', 'tools', 'hud');
  const st = kit.stage(), B = K.B, PI = Math.PI, GOLD = C.yellow, STRAW = '#EFE6A8', DEEP = '#F2A81D';
  const TL = { ...tissue.LIGHTS }, ML = { ...kit.LIGHT.metal };
  const JL = (t, o = {}) => ({ ...TL, exposure: 0.74, envIntensity: 0.62, key: 0.62, rim: 1.5, envAngle: 0.9 + 0.55 * Math.sin(t * 0.7) + 0.05 * t, ...o });
  const lazy = f => { let v; return () => (v ??= f()); };
  const mono = (ctx, s, x, y, o = {}) => text(ctx, s, x, y, { size: 30, weight: 700, fam: F.mono, color: C.mute, track: 2, ...o });
  const eraseBelow = (ctx, y0, y1) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'destination-out'; const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); ctx.fillStyle = g; ctx.fillRect(0, y0, OW, 1920 - y0); ctx.restore(); };
  const pv = v => st.project(v.x, v.y, v.z);
  // boxed mono tag with a leader; the box always stays inside x 60..1020 (60..930 below y 1000: Instagram's buttons)
  const tagIn = (ctx, x, y, dx, dy, str, p, color, size = 30) => { if (p <= 0) return; const e = ease.out3(clamp(p)), w = measure(ctx, str, { size, weight: 800, fam: F.mono, track: 3 }) + size * 1.2, h = size * 1.9, by = y + dy, xm = by + h / 2 > 1000 ? 930 : 1020;
    const x0 = clamp(dx < 0 ? x + dx - w : x + dx, 60, xm - w), ax = clamp(x, x0 + 12, x0 + w - 12), ay = by + (dy < 0 ? h / 2 : -h / 2);
    ctx.save(); ctx.globalAlpha *= clamp(p * 2.5); circle(ctx, x, y, 5 * e, { fill: color }); circle(ctx, x, y, lerp(5, 14, e), { stroke: color, width: 1.5, alpha: 0.6 }); line(ctx, x, y, ax, ay, { color, width: 1.5, p: e, alpha: 0.85 });
    rrect(ctx, x0, by - h / 2, w, h, 8, { fill: rgba('#0A0D14', 0.86), stroke: color, width: 2 }); text(ctx, str, x0 + size * 0.6, by + size * 0.36, { size, weight: 800, fam: F.mono, color, track: 3, alpha: e }); ctx.restore(); };
  const enter = (ctx, t, t0, fn) => { const p = prog(t, t0, 0.5, ease.out3); if (p <= 0) return; ctx.save(); ctx.globalAlpha *= p; ctx.translate(0, (1 - p) * 26); fn(p); ctx.restore(); };
  const half = (ctx, side, fn) => { ctx.save(); ctx.beginPath(); if (side < 0) ctx.rect(0, 0, 536, 1920); else ctx.rect(544, 0, 536, 1920); ctx.clip(); fn(); ctx.restore(); };
  const clearHead = (ctx, two) => fadeTop(ctx, two ? 520 : 450, two ? 660 : 620);
  const polish = (jaw, list) => {
    const fm = jaw.face.material; fm.clearcoat = 0.6; fm.clearcoatRoughness = 0.2; fm.envMapIntensity = 0.85; fm.color.setScalar(0.8);
    for (const h of list) {
      const cm = h.parts.cap.material; cm.clearcoat = 0.65; cm.clearcoatRoughness = 0.14; cm.envMapIntensity = 0.85; cm.color.setScalar(0.9);
      const u = h.parts.body.material.userData.u; if (u && u.uDen) { u.uDen.value.set('#5E4A30'); u.uEnCut.value.set('#8D8672'); }
      for (const k of Object.keys(h.parts)) if (/^wall/.test(k)) { const m = h.parts[k].material; m.color.set('#5E4A30'); m.roughness = 0.5; m.clearcoat = 0.5; m.clearcoatRoughness = 0.3; m.envMapIntensity = 1.0; }
    }
  };
  // a number plate: small mono title, the value at its sourced size, an optional line under it
  const plate = (ctx, t, tIn, x, y, w, h, o) => enter(ctx, t, tIn, () => {
    panel(ctx, x, y, w, h, { accent: o.color }); if (o.title) mono(ctx, o.title, x + 24, y + 50, { size: 30, color: C.ink });
    const q = t - (o.tVal ?? tIn + 0.1); if (q < 0) { line(ctx, x + 24, y + h * 0.62, x + 84, y + h * 0.62, { color: rgba('#FFFFFF', 0.3), width: 4 }); return; } const size = o.size ?? 120, by = y + (o.title ? 60 : 24) + size * 0.8;
    const wv = measure(ctx, o.value, { size, weight: 800, fam: F.display, track: -size * 0.035 });
    hud.numeral(ctx, o.value, x + 22, by, q, { size, color: o.color });
    if (o.unit) text(ctx, o.unit, x + 22 + wv + 8, by, { size: size * 0.5, weight: 800, fam: F.display, color: o.color, alpha: clamp(q * 5) });
    if (o.sub) text(ctx, o.sub, x + 24, by + 50, { size: o.subSize ?? 34, weight: 700, fam: F.text, color: C.ink, alpha: clamp(q * 4) });
  });
  // keep only the triangles of a geometry that lie behind the cut plane (z <= zMax): the dam and clamp are sectioned with the tooth
  const behind = (geo, zMax = 0.02) => { const p = geo.attributes.position, ix = geo.index.array, out = []; for (let i = 0; i < ix.length; i += 3) if (p.getZ(ix[i]) <= zMax && p.getZ(ix[i + 1]) <= zMax && p.getZ(ix[i + 2]) <= zMax) out.push(ix[i], ix[i + 1], ix[i + 2]); geo.setIndex(out); return geo; };
  const NS = 9, FAN = 0.62;
  const LQ = { straw: { tint: STRAW, body: 0.42 }, gold: { tint: DEEP, body: 0.8 }, mid: { tint: '#F3CE5C', body: 0.62 } };

  // ══════════════════════════════════════════════════════════════ world: the hero molar
  const Hw = lazy(() => {
    const rig = st.rig('hero');
    const tooth = teeth.mandMolar(rig, { view: 'cut', canals: 'shaped', restoration: false, pulp: false, shaped: { size: 0.5, taper: 0.08 }, capRes: 96 });
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: 19.5, pad: 3.6, pxmm: 100, teeth: tissue.row([{ ext: tooth, crownW: 10.8 }], { center: 0 }) });
    polish(jaw, [tooth]);
    const g = tooth.group, cM = tooth.canals.find(c => c.name === 'M'), cD = tooth.canals.find(c => c.name === 'D'), CN = { M: cM, D: cD };
    const H = tooth.dims.H, lp = (x, y, z = 0) => tooth.pt([x, y, z]);
    // rubber dam (the half behind the section) and clamp
    const dam = tools.damSheet(null, { parent: g, size: 46, hole: [5.0, 4.6], pos: [0, 2.3, 0], cuff: 1.2, sag: 2.2, folds: 0.6 }); behind(dam.parts.sheet.geometry); { const dm = dam.parts.sheet.material; dm.color.set('#2A66C8'); dm.sheen = 0.15; dm.envMapIntensity = 0.35; dm.clearcoat = 0.2; }
    const clamp3 = tools.clamp3(null, { parent: g, pos: [0, 2.0, 0], width: 9.4, env: 1.6 });
    clamp3.parts.sides[0].sd.visible = false; clamp3.group.children.forEach(m => { if (m.isMesh && m.geometry.index) behind(m.geometry, 0.3); });
    // solutions: each canal can hold the pale or the deep one
    const liq = {}; for (const k of ['M', 'D']) { const c = CN[k], rad = u => c.radius(Math.max(0, u)); liq[k] = {};
      for (const n of ['straw', 'gold', 'mid']) liq[k][n] = tools.canalLiquid(null, { parent: g, path: c, radius: rad, uApex: c.uEnd - 0.1, level: 1, liquid: LQ[n], pos: [0, 0, c.z] }); }
    // side-vented irrigation needles: flexible steel tubes that enter through the access and follow the canal
    const steel = tools.mat.steel(1.8, 0.22), hubM = { M: tools.mat.plastic('#E7C53B', 0.38), D: tools.mat.plastic('#E7C53B', 0.38) }, dark = new THREE.MeshStandardMaterial({ color: '#0B0D12', roughness: 0.6 });
    const way = { M: [[-0.95, H - 1.6], [-1.9, H + 14]], D: [[0.95, H - 1.6], [1.9, H + 14]] }, NR = 0.17;
    const comp = (k, v) => { const c = CN[k]; if (v >= 0) { const p = c.at(v); return [p.x, p.y]; } const o = c.at(0), w = way[k][0], e = way[k][1], d1 = Math.hypot(w[0] - o.x, w[1] - o.y); let q = -v;
      if (q <= d1) return [o.x + (w[0] - o.x) * (q / d1), o.y + (w[1] - o.y) * (q / d1)]; q -= d1; const d2 = Math.hypot(e[0] - w[0], e[1] - w[1]); return [w[0] + (e[0] - w[0]) * (q / d2), w[1] + (e[1] - w[1]) * (q / d2)]; };
    const ndl = {}; for (const k of ['M', 'D']) { const grp = new THREE.Group(); g.add(grp); const tube = new THREE.Mesh(new THREE.BufferGeometry(), steel), hub = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 0.5, 5.2, 28), hubM[k]), vent = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), dark), barrel = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 9, 32), tools.glassMaterial({ tint: '#D5E6FF', body: 0.05, rim: 0.45 })); barrel.renderOrder = 3;
      grp.add(tube, hub, vent, barrel); grp.position.z = CN[k].z + 0.22; ndl[k] = { grp, tube, hub, vent, barrel, u: null }; }
    const setNeedle = (k, u, NL = 17) => { const n = ndl[k]; n.grp.visible = u != null; if (u == null) return; const key = Math.round(u * 200) + NL * 100000; if (n.u !== key) { n.u = key;
        const pts = []; for (let s = 0; s <= NL + 0.01; s += 0.6) { const p = comp(k, u - s); pts.push(new THREE.Vector3(p[0], p[1], 0)); }
        const curve = new THREE.CatmullRomCurve3(pts); n.tube.geometry.dispose(); n.tube.geometry = new THREE.TubeGeometry(curve, 90, NR, 12, false);
        const a = pts[pts.length - 1], b = pts[pts.length - 2], dir = new THREE.Vector3().subVectors(a, b).normalize(); n.hub.position.copy(a).addScaledVector(dir, 2.4); n.hub.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        n.barrel.position.copy(a).addScaledVector(dir, 9.4); n.barrel.quaternion.copy(n.hub.quaternion);
        const v = curve.getPointAt(0.05); n.vent.position.set(v.x, v.y, NR * 0.85); n.vent.scale.set(NR * 0.62, 0.5, NR * 0.45); } };
    // the chamber: the solution lies BEHIND the cut plane, so the real chamber and access walls bound it; meniscus on top.
    // mesial half pale, distal half deep, a hairline seam that stops on the chamber floor
    const CH0 = -1.25, CHT = 2.35, CHD = 1.5, chGeo = (x0, x1) => { const sh = new THREE.Shape(), n = 14; sh.moveTo(x0, CH0); sh.lineTo(x1, CH0); for (let i = 0; i <= n; i++) { const x = lerp(x1, x0, i / n); sh.lineTo(x, CHT + 0.3 * Math.pow(Math.abs(x) / 3.2, 2.2)); } sh.closePath(); return new THREE.ExtrudeGeometry(sh, { depth: CHD, bevelEnabled: false, curveSegments: 4 }); };
    const chL = {}; for (const [n, x0, x1, q] of [['straw', -3.2, 0, 'straw'], ['gold', 0, 3.2, 'gold'], ['mid', -3.2, 3.2, 'mid']]) { const m = new THREE.Mesh(chGeo(x0, x1), tools.liquidMaterial(LQ[q], { side: THREE.DoubleSide })); m.position.set(0, 0, cM.z - CHD - 0.02); m.renderOrder = 1; g.add(m); chL[n] = m; }
    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.07, CHT + 1.0, CHD), new THREE.MeshStandardMaterial({ color: '#D9A93A', metalness: 1, roughness: 0.25, envMapIntensity: 2, emissive: '#6A4A08', emissiveIntensity: 0.6 })); seam.position.set(0, (CHT - 1.0) / 2, cM.z - CHD / 2 + 0.03); g.add(seam);
    // gutta-percha for the recall close-up (b3)
    const gpF = ['M', 'D'].map(k => tools.fill(null, { parent: g, path: CN[k], radius: u => CN[k].radius(Math.max(0, u)), uA: 0.2, uB: CN[k].uEnd - 0.7, material: 'gp', pos: [0, 0, CN[k].z] }));
    // nine small syringes for b8, in tooth millimetres, pivot inside the chamber: every needle passes through the access
    const fan = new THREE.Group(); fan.position.set(0, H - 2.0, cM.z + 0.3); g.add(fan); const FSY = [];
    { const lathe = (pts, seg = 32) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg), ca = new THREE.Color('#F3ECBE'), cb = new THREE.Color('#EE9C12'), glassM = tools.glassMaterial({ tint: '#D5E6FF', body: 0.04, rim: 0.45, spec: 1.6 }), white = tools.mat.plastic('#E9EDF2', 0.45), rub = tools.mat.rubber('#16181C', 0.5), hubM2 = tools.mat.plastic('#DCE2EA', 0.4);
      for (let i = 0; i < NS; i++) { const f = i / (NS - 1), long = i % 2, nL = long ? 6.6 : 3.6, grp = new THREE.Group(), col = '#' + ca.clone().lerp(cb, f).getHexString(), lv = 4.4;
        const nd = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, nL + 1.5, 12), steel); nd.position.y = (nL - 1.3) / 2 - 0.1; grp.add(nd);
        const hub = new THREE.Mesh(lathe([[0.16, 0], [0.34, 0.05], [0.44, 0.9], [0.8, 1.2], [0.84, 2.1], [0.5, 2.2]]), hubM2); hub.position.y = nL; grp.add(hub);
        const B = new THREE.Group(); B.position.y = nL + 2.1; grp.add(B);
        const lq = new THREE.Mesh(lathe([[0, 0.15], [0.35, 0.15], [0.9, 0.6], [0.9, lv], [0, lv]]), tools.liquidMaterial({ tint: col, body: lerp(0.5, 0.9, f) })); lq.renderOrder = 1; B.add(lq);
        const st0 = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.7, 28), rub); st0.position.y = lv + 0.35; B.add(st0);
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 3.4, 14), white); rod.position.y = lv + 2.4; B.add(rod);
        const th = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.26, 28), white); th.position.y = lv + 4.1; B.add(th);
        const gl = new THREE.Mesh(lathe([[0.45, 0], [1.05, 0.5], [1.05, 6.2], [1.75, 6.2], [1.75, 6.4], [1.05, 6.4]], 40), glassM); gl.renderOrder = 3; B.add(gl);
        grp.position.z = long ? -0.7 : 0.5; fan.add(grp); FSY.push({ grp, a: lerp(FAN, -FAN, f), rB: nL + 2.1 + 3.0 }); } }
    // apical granulomas
    const les = [0, 1].map(r => tissue.lesion(rig, jaw, { tooth: 0, root: r, size: 0, style: 'tissue', color: '#A52F38', seed: 31 + r * 5 }));
    // drops of fresh solution (b9) and biofilm cocci (b7), both on the mesial canal
    const fresh = tools.drops(null, { parent: g, n: 10, liquid: { tint: '#FFF7B8', body: 0.9 }, pos: [0, 0, cM.z + 0.25] });
    const NB = 13, bugM = new THREE.MeshPhysicalMaterial({ color: '#A77BF0', roughness: 0.35, clearcoat: 0.8, emissive: '#7A45E0', emissiveIntensity: 0.9 });
    const bugs = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 12), bugM, NB * 2); bugs.frustumCulled = false; g.add(bugs);
    const BUG = (() => { const R = mulberry32(77), a = []; for (let i = 0; i < NB; i++) a.push({ u: lerp(cM.uEnd - 4.4, cM.uEnd - 0.7, (i + 0.5) / NB) + (R() - 0.5) * 0.12, side: i % 2 ? 1 : -1, rot: R() * 3, j: R() }); return a; })();
    const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3();
    // s.bugs: i => null | { lift 0..1 } (0 = on the wall)
    const setBugs = fn => { let n = 0; if (fn) BUG.forEach((b, i) => { const q = fn(i); if (!q) return; const lift = q.lift || 0, u = b.u - lift * 5.5, p = cM.at(u), r = cM.radius(Math.max(0, u)), sc = 0.1 * (1 - 0.6 * lift), off = b.side * (r - 0.09) * (1 - lift * 0.8), a = Math.atan2(p.ty, p.tx) + lift * 4 * b.side;
        for (const e of [-1, 1]) { P3.set(p.x + off * p.nx + e * sc * 0.85 * Math.cos(a), p.y + off * p.ny + e * sc * 0.85 * Math.sin(a), cM.z + 0.34); S3.setScalar(sc); M4.compose(P3, Q, S3); bugs.setMatrixAt(n++, M4); } });
      bugs.count = n; bugs.instanceMatrix.needsUpdate = true; bugs.visible = n > 0; };
    // s: { liq: { M: [kind, level, uApex], D: [...] }, ndl: { M: u, D: u }, les: [rM, rD], dam: bool, fresh: i => drop, bugs: i => ({lift}) }
    const set = (s = {}) => {
      for (const k of ['M', 'D']) { const q = s.liq && s.liq[k]; for (const n of ['straw', 'gold', 'mid']) { const L = liq[k][n], on = !!q && q[0] === n && (q[2] ?? CN[k].uEnd - 0.1) - q[1] > 0.3; L.group.visible = on; if (on) L.update({ level: q[1], uApex: q[2] ?? CN[k].uEnd - 0.1 }); } setNeedle(k, s.ndl ? s.ndl[k] ?? null : null, s.NL); }
      const ch = s.ch || 'split'; chL.straw.visible = chL.gold.visible = seam.visible = ch === 'split'; chL.mid.visible = ch === 'mid'; for (const k in chL) chL[k].position.y = s.chY || 0;
      gpF[0].group.visible = gpF[1].group.visible = !!s.gp; fan.visible = !!s.fan; if (s.fan) { fan.rotation.z = s.fan.sway || 0; FSY.forEach((f, i) => { const q = s.fan.grow(i); f.grp.visible = q > 0.02; f.grp.scale.setScalar(Math.max(0.02, q)); f.grp.rotation.z = f.a; }); }
      const L = s.les || [0, 0], Wz = s.was || [0, 0]; les[0].update(Wz[0] ? { size: L[0], was: Wz[0] } : { size: L[0] }); les[1].update(Wz[1] ? { size: L[1], was: Wz[1] } : { size: L[1] });
      dam.group.visible = clamp3.group.visible = s.dam !== false;
      fresh.update({ drops: i => (s.fresh ? s.fresh(i) : null) }); setBugs(s.bugs);
    };
    return { rig, tooth, jaw, cM, cD, H, set, lp, les, ndl, fanPt: (i, r, sway = 0) => { const f = FSY[i], a = f.a + sway, rr = r ?? f.rB; return lp(fan.position.x - Math.sin(a) * rr, fan.position.y + Math.cos(a) * rr, fan.position.z); }, cu: (c, u, dx = 0, z = 0.3) => { const p = c.at(u); return lp(p.x + dx, p.y, c.z + z); } };
  });
  const aimH = (lx, ly, sx, sy, ppm, o) => { const H = Hw(), p = H.lp(lx, ly); st.aim(p.x, p.y, sx, sy, ppm, o); };

  // ══════════════════════════════════════════════════════════════ world: the lab dish (b2)
  const LS = 0.3;
  const Lw = lazy(() => {
    const rig = st.rig('lab'), root = new THREE.Group(); root.scale.setScalar(LS); rig.add(root);
    const bench = new THREE.Mesh(new THREE.BoxGeometry(170, 2, 110), new THREE.MeshStandardMaterial({ color: '#0D1322', metalness: 0.7, roughness: 0.42, envMapIntensity: 0.8 })); bench.position.set(0, -1.05, -8); root.add(bench);
    const dish = new THREE.Group(); dish.position.set(0, 0, 10); root.add(dish);
    const lathe = pts => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 96);
    const glass = new THREE.Mesh(lathe([[0, 0], [30, 0], [31.2, 1], [31.2, 11], [30.3, 11], [30.1, 1.4], [0, 1.4]]), tools.glassMaterial({ tint: '#CFE2FF', body: 0.03, rim: 0.4, spec: 1.2 })); glass.renderOrder = 4; dish.add(glass);
    const bath = (kind, th0) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(29.6, 29.6, 6.4, 64, 1, false, th0, PI), tools.liquidMaterial({ tint: kind === 'gold' ? '#E09A12' : '#BDB572' }, { body: kind === 'gold' ? 0.5 : 0.22, spec: 0.3, rim: 0.2 })); m.position.y = 1.5 + 3.2; m.renderOrder = 2; dish.add(m); return m; };
    bath('straw', PI); bath('gold', 0);
    const div = new THREE.Mesh(new THREE.BoxGeometry(0.7, 11.5, 59.5), new THREE.MeshStandardMaterial({ color: '#D9A93A', metalness: 1, roughness: 0.24, envMapIntensity: 1.8 })); div.position.y = 6.6; dish.add(div);
    // beef muscle: deep red, broad soft bands along the fibres, pale fat marbling (no fine strokes)
    const tex = (() => { const cv = new OffscreenCanvas(768, 384), x = cv.getContext('2d'), R = mulberry32(12); x.fillStyle = '#8E1F26'; x.fillRect(0, 0, 768, 384);
      for (let i = 0; i < 26; i++) { const y = (i / 26) * 384 + R() * 8, h = 9 + R() * 12; const g = x.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(190,60,62,0)'); g.addColorStop(0.5, `rgba(${R() < 0.5 ? '196,66,66' : '110,18,26'},${0.35 + R() * 0.3})`); g.addColorStop(1, 'rgba(190,60,62,0)'); x.fillStyle = g; x.fillRect(0, y, 768, h); }
      x.filter = 'blur(16px)'; for (let i = 0; i < 3; i++) { x.strokeStyle = `rgba(236,196,176,${0.2 + R() * 0.1})`; x.lineWidth = 44 + R() * 26; x.lineCap = 'round'; x.beginPath(); const y = 60 + i * 120 + R() * 40; x.moveTo(-60, y); x.bezierCurveTo(200, y + 90 * (R() - 0.5), 520, y + 110 * (R() - 0.5), 830, y + 70 * (R() - 0.5)); x.stroke(); } x.filter = 'none';
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })();
    const meat = new THREE.MeshPhysicalMaterial({ map: tex, vertexColors: true, roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.4, envMapIntensity: 0.6 });
    const BW = 19, BHt = 10, BDp = 18;
    const mkHalf = (sx, bites) => { const geo = new THREE.BoxGeometry(BW, BHt, BDp, 56, 24, 48), base = geo.attributes.position.array.slice(), m = new THREE.Mesh(geo, meat), col = new Float32Array(base.length).fill(1); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); m.position.set(sx * BW / 2, 1.5 + BHt / 2, 0); if (sx < 0) m.scale.x = -1; dish.add(m); let last = -1;
      // bites: spheres centred on the surface; vertices inside are pushed out to the sphere: scalloped hollows
      return p => { const key = Math.round(p * 400); if (key === last) return; last = key; const a = geo.attributes.position.array; a.set(base); col.fill(1);
        // a bitten vertex is pushed out to the bite sphere with a rough, frayed offset, and turns pale (digested surface)
        for (const b of bites) { const r = b[3] * clamp(p * 1.25 - b[4]); if (r < 0.05) continue; for (let i = 0; i < a.length; i += 3) { const dx = a[i] - b[0], dy = a[i + 1] - b[1], dz = a[i + 2] - b[2], d = Math.hypot(dx, dy, dz); if (d < r && d > 1e-4) { const k = (r / d) * (1 + 0.16 * (kit.hash(i * 0.37 + 5) - 0.5)); a[i] = b[0] + dx * k; a[i + 1] = b[1] + dy * k; a[i + 2] = b[2] + dz * k; const w = 0.75 + 0.5 * kit.hash(i * 1.3); col[i] = 1 + 0.75 * w; col[i + 1] = 1 + 2.3 * w; col[i + 2] = 1 + 2.0 * w; } } }
        geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.computeVertexNormals(); }; };
    const R = mulberry32(5), BITES = [];
    for (let i = 0; i < 30; i++) { const f = i % 3; BITES.push(f === 0 ? [BW / 2, (R() - 0.5) * 9, (R() - 0.5) * 17, 1.7 + R() * 1.5, R() * 0.3] : f === 1 ? [(R() - 0.25) * 15, BHt / 2, (R() - 0.5) * 17, 1.6 + R() * 1.6, R() * 0.3] : [(R() - 0.25) * 15, (R() - 0.4) * 8, BDp / 2, 1.6 + R() * 1.5, R() * 0.3]); }
    const eatR = mkHalf(1, BITES), eatL = mkHalf(-1, [[BW / 2, 1, 5, 1.5, 0.1], [2, BHt / 2, -3, 1.3, 0.2], [-1, 2, BDp / 2, 1.4, 0.15]]);
    const bub = tools.drops(null, { parent: dish, n: 14, liquid: 'clear' });
    // cloudy fluid around the eaten side
    const cloudM = new THREE.MeshStandardMaterial({ color: '#F6E7C4', transparent: true, opacity: 0, roughness: 0.9, depthWrite: false, emissive: '#6A5A30', emissiveIntensity: 0.5 }), clouds = [[16, 7.2, 9, 9], [19, 7.3, -6, 8], [9, 7.4, 14, 7], [11, 7.3, -13, 7]].map(c => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), cloudM); m.position.set(c[0], c[1], c[2]); m.scale.set(c[3], 0.5, c[3] * 0.8); m.renderOrder = 3; dish.add(m); return m; });
    // two bottles: clear glass, the solution inside, a white label with the strength
    const bottle = (kind, txt) => { const b = new THREE.Group(); root.add(b);
      const prof = [[0, 0], [10.6, 0], [11.6, 1.3], [11.6, 27], [10.4, 31.5], [4.4, 36.5], [3.9, 42], [4.9, 42.6], [4.9, 44.2], [3.1, 44.2]];
      const gl = new THREE.Mesh(lathe(prof), tools.glassMaterial({ tint: '#CFE2FF', body: 0.06, rim: 0.6, spec: 2.2 })); gl.renderOrder = 3; b.add(gl);
      const lq = new THREE.Mesh(new THREE.CylinderGeometry(10.8, 10.8, 25, 48), tools.liquidMaterial(LQ[kind], { body: kind === 'gold' ? 0.7 : 0.36 })); lq.position.y = 13.6; lq.renderOrder = 2; b.add(lq);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(5.4, 5.4, 5, 40), tools.mat.plastic('#E9EDF2', 0.4)); cap.position.y = 45.5; b.add(cap);
      const cv = new OffscreenCanvas(512, 400), c = cv.getContext('2d'); c.fillStyle = '#F4F1E8'; c.fillRect(0, 0, 512, 400); c.fillStyle = kind === 'gold' ? '#B87A08' : '#8E8A56'; c.fillRect(0, 0, 512, 50); c.fillRect(0, 350, 512, 50);
      c.fillStyle = '#101622'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 190px Inter, Arial, sans-serif'; c.fillText(txt, 256, 180); c.font = '700 58px Inter, Arial, sans-serif'; c.fillStyle = '#4A5568'; c.fillText('NaOCl', 256, 305);
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
      const lab = new THREE.Mesh(new THREE.CylinderGeometry(11.75, 11.75, 17, 48, 1, true, -1.1, 2.2), new THREE.MeshLambertMaterial({ map: tx, emissive: '#FFFFFF', emissiveMap: tx, emissiveIntensity: 0.3 })); lab.position.y = 14; lab.renderOrder = 4; b.add(lab); return { b, lab }; };
    const b1 = bottle('straw', '1%'), b5 = bottle('gold', '5%');
    // s: { eat 0..1, fwd 0..1 (the 5% bottle comes forward), t }
    const set = (s = {}) => { const e = s.eat || 0, f = s.fwd || 0; eatR(e); eatL(Math.min(1, e)); cloudM.opacity = 0.34 * e; clouds.forEach((m, i) => { m.visible = e > 0.02; m.position.y = 7.3 + 0.12 * Math.sin((s.t || 0) * 1.3 + i * 2); });
      b1.b.position.set(-27 - 3 * f, 0, -36 - 8 * f); b1.b.scale.setScalar(1 - 0.06 * f); b1.lab.material.emissiveIntensity = 0.3 - 0.2 * f;
      b5.b.position.set(27 + 19 * f, 0, -36 + 6 * f); b5.b.scale.setScalar(1 + 0.08 * f); b5.b.rotation.y = -0.3 * f;
      bub.update({ drops: i => { if (e < 0.04) return null; const b = BITES[i % BITES.length], ph = ((s.t || 0) * (0.5 + 0.07 * (i % 5)) + i * 0.37) % 1; return { x: BW / 2 + b[0] * 0.9 + Math.sin(i * 3.1 + ph * 5) * 0.8, y: 1.5 + BHt / 2 + b[1] * 0.5 + ph * 5.5, z: b[2] * 0.9 + (i % 3 - 1) * 1.5, r: (0.45 + 0.3 * ((i * 7) % 4) / 3) * Math.min(1, e * 3) * (1 - ph * 0.4) }; } }); };
    return { rig, set, top: (x, z) => new THREE.Vector3(x * LS, 12 * LS, (z + 10) * LS) };
  });

  // ══════════════════════════════════════════════════════════════ world: 86 molars, two trays of 43 (b3, b4)
  const NT = 86, CW = 11.4, RH = 24, TXC = 56, HEAL = { '-1': 31, 1: 35 };
  const TS = 0.2;
  const Tw = lazy(() => {
    const rig = st.rig('trays'), G0 = new THREE.Group(); G0.scale.setScalar(TS); rig.add(G0);
    const merge = list => { const pos = [], nor = [], col = []; for (const [g0, c] of list) { const g = g0.index ? g0.toNonIndexed() : g0; g.computeVertexNormals(); const p = g.attributes.position.array, n = g.attributes.normal.array, k = new THREE.Color(c); for (let i = 0; i < p.length; i += 3) { pos.push(p[i], p[i + 1], p[i + 2]); nor.push(n[i], n[i + 1], n[i + 2]); col.push(k.r, k.g, k.b); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g; };
    // one small molar: squared crown with cusps and a central groove, cervical constriction, a trunk, two tapered roots that curve distally
    const crown = new THREE.SphereGeometry(1, 44, 30); { const a = crown.attributes.position.array; for (let i = 0; i < a.length; i += 3) { const x = a[i], y = a[i + 1], z = a[i + 2], bx = Math.sign(x) * Math.pow(Math.abs(x), 0.7), bz = Math.sign(z) * Math.pow(Math.abs(z), 0.7);
        if (y > 0) { const gr = 1 - 0.3 * Math.exp(-Math.pow(x / 0.3, 2)) - 0.12 * Math.exp(-Math.pow(z / 0.34, 2)); a[i + 1] = Math.pow(y, 0.72) * 3.3 * gr; a[i] = bx * 4.9 * (1 - 0.1 * y * y); a[i + 2] = bz * 3.9 * (1 - 0.12 * y * y); }
        else { const k = 1 - 0.32 * y * y; a[i + 1] = y * 3.0; a[i] = bx * 4.9 * k; a[i + 2] = bz * 3.9 * k; } } crown.translate(0, 3.7, 0); }
    const trunk = new THREE.CylinderGeometry(3.75, 3.5, 3.4, 28); trunk.scale(1, 1, 0.82); trunk.translate(0, 0.2, 0);
    const root = sx => { const g = new THREE.CylinderGeometry(1, 1, 1, 20, 14), a = g.attributes.position.array; for (let i = 0; i < a.length; i += 3) { const q = 0.5 - a[i + 1], r = lerp(2.0, 0.5, Math.pow(q, 0.85)) * (q > 0.9 ? Math.sqrt(Math.max(0.04, 1 - Math.pow((q - 0.9) / 0.1, 2))) : 1);
        a[i] = a[i] * r + sx * (1.95 + 0.9 * q) + 0.75 * q * q; a[i + 2] = a[i + 2] * r * 1.3; a[i + 1] = -1.2 - q * 11.4; } return g; };
    const geo = merge([[crown, '#F1EEE2'], [trunk, '#DCC692'], [root(-1), '#D6BD86'], [root(1), '#D6BD86']]); geo.scale(0.9, 0.9, 0.9); geo.translate(0, 3.2, 0);
    const teethIM = new THREE.InstancedMesh(geo, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.22, envMapIntensity: 0.6, emissive: '#5A5446', emissiveIntensity: 0.1 }), NT);
    { const kl = new THREE.DirectionalLight('#FFE6C2', 2.2); kl.position.set(-70, 25, 45); rig.add(kl); rig.add(kl.target); } teethIM.frustumCulled = false; G0.add(teethIM);
    const lesIM = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshPhysicalMaterial({ color: '#B22A36', roughness: 0.4, clearcoat: 0.5, emissive: '#7A0E1C', emissiveIntensity: 0.7 }), NT * 2); lesIM.frustumCulled = false; G0.add(lesIM);
    const navy = new THREE.MeshPhysicalMaterial({ color: '#0E1730', roughness: 0.5, clearcoat: 0.4, clearcoatRoughness: 0.4, envMapIntensity: 0.45 }), gold = new THREE.MeshStandardMaterial({ color: '#D9A93A', metalness: 1, roughness: 0.3, envMapIntensity: 1.2, emissive: '#6A4A08', emissiveIntensity: 0.9 }), slotM = new THREE.MeshStandardMaterial({ color: '#070B18', roughness: 0.6 });
    const TW = 9 * CW + 5, TH = 5 * RH + 8;
    for (const sx of [-1, 1]) { const t = new THREE.Mesh(new THREE.BoxGeometry(TW, TH, 3), navy); t.position.set(sx * TXC, 0, -1.6); G0.add(t); const r = new THREE.Mesh(new THREE.BoxGeometry(TW + 1.6, TH + 1.6, 2.4), gold); r.position.set(sx * TXC, 0, -2.2); G0.add(r);
      for (let i = 0; i < 43; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(CW - 1.4, RH - 2.2, 0.2), slotM); m.position.set(sx * TXC + ((i % 9) - 4) * CW, 48 - Math.floor(i / 9) * RH, -0.05); G0.add(m); } }
    const RND = (() => { const R = mulberry32(86), a = []; for (let j = 0; j < NT; j++) a.push([R() - 0.5, R() - 0.5, R(), R() - 0.5]); return a; })();
    const slot = (side, i) => [side * TXC + ((i % 9) - 4) * CW, 48 - Math.floor(i / 9) * RH, 1.5];
    const M4 = new THREE.Matrix4(), Mc = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3();
    // s: { t, tDeal (start of the deal, 1.25 s), tHeal (start of the healing sweep, 0.9 s), lift 0..1 (the four), wob }
    const set = (s = {}) => { let nl = 0;
      for (let j = 0; j < NT; j++) { const side = j % 2 ? 1 : -1, i = j >> 1, r = RND[j], T0 = slot(side, i), d = ease.io3(inv(s.tDeal + (j / NT) * 1.25, s.tDeal + (j / NT) * 1.25 + 0.5, s.t));
        const four = side > 0 && i >= 31 && i < 35 ? (s.lift || 0) : 0, sc = 1 + 0.16 * four;
        P3.set(lerp(r[0] * 70, T0[0], d), lerp(r[1] * 60 - 4, T0[1], d), lerp(3 + r[2] * 12, T0[2], d) + 16 * Math.sin(PI * d) + 7 * four); E.set(0, 0, (1 - d) * (r[3] * 2.6 + 0.05 * Math.sin(s.t * 1.7 + j))); Q.setFromEuler(E); S3.setScalar(sc); M4.compose(P3, Q, S3); teethIM.setMatrixAt(j, M4);
        const healed = i < HEAL[side], h = healed ? 1 - ease.io2(inv(s.tHeal + (i / 43) * 0.7, s.tHeal + (i / 43) * 0.7 + 0.35, s.t)) : 1, pul = 1 + 0.12 * Math.sin(s.t * 3 + j);
        if (h > 0.02) for (const sx of [-1, 1]) { Mc.makeTranslation(sx < 0 ? -2.0 : 3.3, -8.7, 0.6); Mc.premultiply(M4); P3.setFromMatrixPosition(Mc); S3.setScalar(2.3 * h * pul * sc); Mc.compose(P3, Q, S3); lesIM.setMatrixAt(nl++, Mc); } }
      teethIM.instanceMatrix.needsUpdate = true; lesIM.count = nl; lesIM.instanceMatrix.needsUpdate = true; lesIM.visible = nl > 0; };
    return { rig, set, slot, TW, TH };
  });

  // ══════════════════════════════════════════════════════════════ the recall radiographs (b5): their own jaw, never drawn in 3D
  const Xw = lazy(() => {
    const rig = st.rig('xray');
    const jaw = tissue.jaw(rig, { arch: 'mandible', teeth: tissue.row(['premolar', { kind: 'molar', pulp: 'none', fill: true }, 'molar'], { center: 1 }), depth: 19, pad: 3 });
    const scan = tissue.scan(jaw, { mode: 'pa', region: [-9.6, -17.6, 9.6, 8.2], pxmm: 40 });
    return { jaw, scan };
  });

  // ══════════════════════════════════════════════════════════════ world: two molars for the pain trials (b6)
  const Pw = lazy(() => {
    const rig = st.rig('pain');
    const tA = teeth.mandMolar(rig, { view: 'cut', pulp: 'necrotic', capRes: 64, caries: { at: 'distal', size: 2.6, cavity: true } }), tB = teeth.mandMolar(rig, { view: 'cut', pulp: 'inflamed', capRes: 64, caries: { at: 'mesial', size: 2.3 } });
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: 19, pad: 3, pxmm: 60, teeth: tissue.row([{ ext: tA, crownW: 10.8 }, { ext: tB, crownW: 10.8 }], { gap: 3.5 }) });
    const fm = jaw.face.material; fm.clearcoat = 0.6; fm.clearcoatRoughness = 0.2; fm.envMapIntensity = 0.85; fm.color.setScalar(0.8);
    for (const h of [tA, tB]) { const cm = h.parts.cap.material; cm.clearcoat = 0.65; cm.clearcoatRoughness = 0.14; cm.envMapIntensity = 0.85; cm.color.setScalar(0.9); }
    // pulps: matte tissue, no gloss. Inflamed = deep red; necrotic = grey-brown and shrunken
    for (const [h, col, em] of [[tA, '#57463C', '#000000'], [tB, '#B8404A', '#3A070C']]) for (const k of Object.keys(h.parts)) if (/^pulp/.test(k)) { const m = h.parts[k].material; m.color.set(col); m.roughness = 0.62; m.clearcoat = 0; m.emissive.set(em); m.emissiveIntensity = 0.35; m.envMapIntensity = 0.4; }
    { const g = jaw.materials.ging; g.color.set('#F4AFA4'); g.roughness = 0.6; g.clearcoat = 0.2; }
    return { rig, jaw, tA, tB };
  });

  // ══════════════════════════════════════════════════════════════ scenes
  const T = Object.fromEntries(beats.map(b => [b.id, b.t0]));

  // ---- b1: the molar split 1% against 5%. On "stronger" the gold side floods to the apex; on "heals" and "teeth" both lesions pulse, the same size.
  const tStr = at('b1', 'stronger') - 0.1, tHe = at('b1', 'heals') - 0.08, tTe = at('b1', 'teeth') - 0.05;
  const s1 = {
    id: 'hook', t0: 0, t1: T.b2 + 0.25, accent: '#2A5FD0', fadeIn: 0,
    state(t) {
      const H = Hw(), fl = ease.io2(inv(tStr, tStr + 0.7, t)), pulse = 0.22 * (Math.exp(-Math.max(0, t - tHe) * 5) * (t > tHe ? 1 : 0) + Math.exp(-Math.max(0, t - tTe) * 5) * (t > tTe ? 1 : 0)), L = 1.9 + pulse + 0.03 * Math.sin(t * 3);
      const bob = 0.25 * Math.sin(t * 2.4);
      return { liq: { M: ['straw', 0.6, lerp(5.5, 6.4, ease.io2(inv(0, 1.6, t)))], D: ['gold', 0.6, lerp(5.5, H.cD.uEnd - 0.1, fl)] }, ndl: { M: 3.4 + bob, D: 3.4 - bob }, les: [L, L] };
    },
    draw(ctx, t) {
      const H = Hw(), z = ease.io2(inv(2.0, T.b2, t));
      aimH(0, lerp(-5.2, -12.5, z), 540, lerp(960, 978, z), lerp(33, 54, z), { az: lerp(-0.14, 0.1, inv(0, T.b2, t)), el: lerp(0.2, 0.06, z) });
      const fx = t - tStr - 0.5; if (fx > 0) { const p = pv(H.cu(H.cD, H.cD.uEnd - 1)); glow(ctx, p[0], p[1], 260, DEEP, 0.5 * Math.exp(-fx * 3)); }
      st.draw(ctx, H.rig, t, tt => H.set(this.state(tt)), { ...JL(t), bloom: 0.22 });
      clearHead(ctx); eraseBelow(ctx, 1295, 1345);
      if (kit.pass.cover) return;
      const a = 1 - inv(2.25, 2.7, t);
      ctx.save(); ctx.globalAlpha *= a;
      plate(ctx, t, -1, 60, 600, 196, 170, { value: '1', unit: '%', color: STRAW, size: 124 });
      plate(ctx, t, -1, 824, 600, 196, 170, { value: '5', unit: '%', color: DEEP, size: 124 });
      ctx.restore();
      const lm = pv(H.les[0].center(1.9)), ld = pv(H.les[1].center(1.9));
      tagIn(ctx, lm[0] - 30, lm[1], -170, -150, 'LESION', sw(t, tHe, T.b2 - 0.2, 0.3), C.red);
      tagIn(ctx, ld[0] + 30, ld[1], 110, -150, 'SAME SIZE', sw(t, tTe, T.b2 - 0.2, 0.3), C.red);
    },
  };

  // ---- b2: the lab dish. One block of beef muscle, a pale 1% bath and a gold 5% bath. On "dissolve" the 5% side is eaten into; on "strongest" its bottle comes forward.
  const tDis = at('b2', 'dissolve') - 0.1, tSo = at('b2', 'so') - 0.15, tSt = at('b2', 'strongest') - 0.05;
  const s2 = {
    id: 'lab', t0: T.b2 - 0.25, t1: T.b3 + 0.25, accent: '#1FA89C',
    state(t) { return { eat: ease.out2(inv(tDis, tDis + 2.6, t)), fwd: ease.io2(inv(tSt, tSt + 0.6, t)), t }; },
    draw(ctx, t) {
      const L = Lw(), z = inv(this.t0, this.t1, t);
      st.aim(lerp(-1, 2, z) * LS, 10 * LS, 540, 1010, lerp(9.3, 10.0, z) / LS, { az: lerp(-0.1, 0.1, z), el: 0.42 });
      const f = this.state(t).fwd; if (f > 0) { const p = pv(new THREE.Vector3(42 * LS, 26 * LS, -28 * LS)); glow(ctx, p[0], p[1], 300, DEEP, 0.3 * f); }
      st.draw(ctx, L.rig, t, tt => L.set(this.state(tt)), { ...JL(t, { exposure: 0.66 }), bloom: 0.14 });
      clearHead(ctx); eraseBelow(ctx, 1290, 1340);
      if (f > 0) { const p = pv(new THREE.Vector3(-29 * LS, 22 * LS, -40 * LS)), g = ctx.createRadialGradient(p[0], p[1], 20, p[0], p[1], 250); g.addColorStop(0, `rgba(5,7,11,${0.6 * f})`); g.addColorStop(1, 'rgba(5,7,11,0)'); ctx.fillStyle = g; ctx.fillRect(0, 440, 540, 560); }
      hud.badge(ctx, 540, 640, 'lab', { t, t0: at('b2', 'lab') - 0.1, align: 'center' });
      const a = pv(L.top(-12, 2)), b = pv(L.top(13, 2));
      tagIn(ctx, a[0] - 30, a[1], -40, 170, 'BARELY TOUCHED', sw(t, at('b2', 'more') - 0.05, T.b3, 0.3), STRAW);
      tagIn(ctx, b[0] + 20, b[1], 60, 170, 'EATEN AWAY', sw(t, tDis + 0.25, T.b3, 0.3), DEEP);
      enter(ctx, t, at('b2', 'beef') - 0.1, () => mono(ctx, 'BEEF MUSCLE · 5 MIN · SCHEMATIC', 64, 1318, { size: 30 }));
    },
  };

  // ---- b3 + b4: 86 molars, dealt 43 and 43. A year later 31 and 35 have clean tips. Then the four that make the gap.
  const tRa = at('b3', 'randomized') - 0.1, tYr = at('b3', 'year') - 0.06, tHl = at('b3', 'healing') - 0.15, tNi = at('b3', 'nine') - 0.08, tHi = at('b3', 'higher') + 0.12;
  const tGap = at('b4', 'gap') - 0.12, tNs = at('b4', 'significant') - 0.62, tSm = at('b4', 'small') - 0.08, tRe = at('b4', 'real') - 0.1;
  const s3 = {
    id: 'trays', t0: T.b3 - 0.25, t1: T.b5 + 0.25, accent: '#B8862A',
    state(t) { return { t, tDeal: tRa, tHeal: tYr, lift: ease.out3(inv(tGap, tGap + 0.5, t)) + 0.25 * Math.exp(-Math.max(0, t - tRe) * 3) * (t > tRe ? 1 : 0) }; },
    draw(ctx, t) {
      const W = Tw(), z = inv(this.t0, this.t1, t);
      st.aim(0, 0, 540, lerp(850, 842, z), lerp(4.2, 4.3, z) / TS, { az: 0.07 * Math.sin(t * 0.45), el: 0.5 });
      st.draw(ctx, W.rig, t, tt => W.set(this.state(tt)), { ...JL(t, { exposure: 0.8, envAngle: 1.1 }), bloom: 0.2 });
      fadeTop(ctx, 470, 560); eraseBelow(ctx, 1300, 1340);
      const P = (x, y, z0 = 2) => st.project(x * TS, y * TS, z0 * TS), dealt = t > tRa + 1.5;
      // tray headers
      for (const sx of [-1, 1]) { const p = P(sx * TXC, W.TH / 2 - 1), col = sx < 0 ? STRAW : DEEP; enter(ctx, t, tRa - 0.2, () => { rrect(ctx, p[0] - 78, p[1] - 58, 156, 54, 12, { fill: rgba('#0A0D14', 0.92), stroke: col, width: 2 }); text(ctx, sx < 0 ? '1%' : '5%', p[0], p[1] - 17, { size: 40, weight: 800, fam: F.display, color: col, align: 'center' }); }); }
      // the four that make the gap
      const fr = inv(tGap, tGap + 0.4, t); if (fr > 0) { ctx.save(); ctx.globalAlpha *= fr;
        for (const sx of [-1, 1]) { const a = P(sx * TXC + (4 - 4) * CW - CW / 2, 48 - 3 * RH + RH / 2, sx > 0 ? 8 : 1), b = P(sx * TXC + (7 - 4) * CW + CW / 2, 48 - 3 * RH - RH / 2 + 1, sx > 0 ? 8 : 1); ctx.strokeStyle = sx > 0 ? GOLD : rgba('#FFFFFF', 0.8); ctx.lineWidth = sx > 0 ? 5 : 3; if (sx < 0) ctx.setLineDash([12, 9]); else { ctx.shadowColor = GOLD; ctx.shadowBlur = 18 + 14 * Math.sin(t * 5); }
          ctx.beginPath(); ctx.roundRect(a[0] - 4, a[1] - 4, b[0] - a[0] + 8, b[1] - a[1] + 8, 12); ctx.stroke(); ctx.setLineDash([]); ctx.shadowBlur = 0;
          if (sx > 0) { tagIn(ctx, (a[0] + b[0]) / 2, a[1] - 4, 20, -64, '4 TEETH', sw(t, tGap, tRe, 0.2), GOLD, 30); tagIn(ctx, (a[0] + b[0]) / 2, a[1] - 4, 20, -64, 'NOT RULED OUT', sw(t, tRe + 0.1, this.t1, 0.2), GOLD, 30); } }
        ctx.restore(); }
      // the read-outs
      const py = 1096, ph = 204;
      plate(ctx, t, tHl - 0.3, 60, py, 320, ph, { value: '72', unit: '%', color: STRAW, size: 128, tVal: tHl, sub: '31 of 43 healed' });
      plate(ctx, t, tHl - 0.2, 610, py, 320, ph, { value: '81', unit: '%', color: DEEP, size: 128, tVal: tHl + 0.12, sub: '35 of 43 healed' });
      const mid = (a, b, fn) => { const p = sw(t, a, b, 0.22); if (p <= 0) return; ctx.save(); ctx.globalAlpha *= p; fn(); ctx.restore(); };
      mid(tNi, tNs, () => { hud.numeral(ctx, '9', 495, py + 120, t - tNi, { size: 120, color: C.ink, align: 'center' }); text(ctx, 'points', 495, py + 172, { size: 38, weight: 800, fam: F.display, color: C.ink, align: 'center' }); line(ctx, 392, py + 60, 418, py + 60, { color: C.mute, width: 3 }); line(ctx, 572, py + 60, 598, py + 60, { color: C.mute, width: 3 }); });
      mid(tNs + 0.22, tSm, () => { rrect(ctx, 392, py + 40, 206, 130, 14, { fill: rgba('#0A0D14', 0.9), stroke: GOLD, width: 2 }); text(ctx, 'Not', 495, py + 96, { size: 38, weight: 800, fam: F.display, color: GOLD, align: 'center' }); text(ctx, 'significant', 495, py + 142, { size: 34, weight: 800, fam: F.display, color: GOLD, align: 'center' }); });
      this.card(ctx, t);
      mid(tSm + 0.22, this.t1 + 1, () => { hud.numeral(ctx, '86', 495, py + 124, t - tSm - 0.22, { size: 120, color: C.ink, align: 'center' }); text(ctx, 'molars', 495, py + 172, { size: 38, weight: 800, fam: F.display, color: C.ink, align: 'center' }); });
    },
  };

  // on "higher": one molar close up, twice: the apex a year later, healed and not healed (the hero molar, root filled)
  s3.card = function (ctx, t) {
    const p = sw(t, tHi, T.b4 - 0.12, 0.3); if (p <= 0) return; const H = Hw(), x0 = 60, y0 = 566, w = 960, h = 500, e = ease.out3(p), ap = H.cM.at(H.cM.uEnd);
    ctx.save(); ctx.globalAlpha *= clamp(p * 1.4); ctx.translate(0, (1 - e) * 24);
    rrect(ctx, x0, y0, w, h, 22, { fill: '#070A12', stroke: GOLD, width: 2.5, shadow: 40, shadowColor: rgba('#000000', 0.8) });
    [[0, 'Healed', C.teal, { les: [0, 0], was: [1.45, 0] }], [1, 'Not healed', C.red, { les: [1.45 + 0.04 * Math.sin(t * 4), 0] }]].forEach(([i, lab, col, stt]) => { const cx0 = x0 + 12 + i * 474, cw = 462;
      ctx.save(); ctx.beginPath(); ctx.roundRect(cx0, y0 + 12, cw, h - 24, 14); ctx.clip();
      aimH(ap.x - 0.1, ap.y, cx0 + cw / 2, y0 + 250, lerp(100, 108, inv(tHi, T.b4, t)), { az: 0.05 * Math.sin(t * 0.8), el: 0.05 });
      st.draw(ctx, H.rig, t + i * 0.001, () => H.set({ ch: 'none', gp: true, dam: false, ...stt }), { ...JL(t), bloom: 0.2 });
      const g = ctx.createLinearGradient(0, y0 + 12, 0, y0 + 120); g.addColorStop(0, 'rgba(7,10,18,0.92)'); g.addColorStop(1, 'rgba(7,10,18,0)'); ctx.fillStyle = g; ctx.fillRect(cx0, y0 + 12, cw, 110);
      ctx.restore();
      text(ctx, lab, cx0 + 22, y0 + 70, { size: 50, weight: 800, fam: F.display, color: col, track: -1, glow: 10 }); });
    ctx.restore();
  };

  // ---- b5: two recall radiographs, 0.5% and 3%. Sliders climb from one zero to 74 and 64.
  const tSw = at('b5', 'Swedish') - 0.08, tMi = at('b5', 'milder') - 0.08, tYe = at('b5', 'Years') - 0.08, tLe = at('b5', 'leaned') - 0.05, tOt = at('b5', 'other') - 0.06, tSi = at('b5', 'significant') - 0.05, tEi = at('b5', 'either') - 0.1;
  const s5 = {
    id: 'films', t0: T.b5 - 0.25, t1: T.b6 + 0.25, accent: '#2A5FD0',
    draw(ctx, t) {
      const X = Xw(), fw = 360, fh = fw / X.scan.aspect, fy = 584, tR = T.b5 + 0.7;
      const film = (x, rx, i, lab, col, val, tv) => { const tIn = T.b5 - 0.12 + i * 0.42, p = prog(t, tIn, 0.5, ease.out3);
        if (p > 0) { ctx.save(); ctx.globalAlpha *= p; ctx.translate(0, (1 - p) * -46);
          glow(ctx, x + fw / 2, fy + fh / 2, 320, '#3D6BD8', 0.16);
          X.scan.draw(ctx, x, fy, fw, fh, { lesions: [], r: 22, frame: true });
          rrect(ctx, x + fw / 2 - 30, fy - 16, 60, 30, 6, { fill: '#8C96A8', stroke: '#C9D2DE', width: 2 });
          { const ph = ((t - T.b5) / 2.2 + i * 0.5) % 1, sy = fy + 10 + ph * (fh - 20), g = ctx.createLinearGradient(0, sy - 46, 0, sy + 46); g.addColorStop(0, 'rgba(150,190,255,0)'); g.addColorStop(0.5, 'rgba(150,190,255,0.2)'); g.addColorStop(1, 'rgba(150,190,255,0)'); ctx.save(); ctx.beginPath(); ctx.roundRect(x + 4, fy + 4, fw - 8, fh - 8, 20); ctx.clip(); ctx.fillStyle = g; ctx.fillRect(x, sy - 46, fw, 92); ctx.restore(); }
          const q = prog(t, tMi + i * 0.2, 0.35, ease.outBack); if (q > 0) { ctx.save(); ctx.globalAlpha *= clamp(q * 2); rrect(ctx, x + 14, fy + 14, 132, 60, 10, { fill: rgba('#0A0D14', 0.9), stroke: col, width: 2 }); text(ctx, lab, x + 80, fy + 58, { size: 42, weight: 800, fam: F.display, color: col, align: 'center' }); ctx.restore(); }
          ctx.restore(); }
        // rail: one zero, one scale, engraved 0 and 100
        enter(ctx, t, tR + i * 0.15, () => { const y0 = fy + fh - 40, y1 = fy + 44, wav = i && t > tEi ? 0.035 * Math.exp(-(t - tEi) * 2.6) * Math.sin((t - tEi) * 16) : 0, v = (val / 100) * ease.out3(inv(tv - 0.45, tv + 0.1, t)) + wav;
          line(ctx, rx, y0, rx, y1, { color: rgba('#FFFFFF', 0.22), width: 6 }); for (let k = 0; k <= 10; k++) { const yy = lerp(y0, y1, k / 10); line(ctx, rx - (k % 5 ? 8 : 14), yy, rx + (k % 5 ? 8 : 14), yy, { color: rgba('#FFFFFF', k % 5 ? 0.3 : 0.6), width: 2 }); }
          mono(ctx, '100', rx, y1 - 16, { size: 30, align: 'center', track: 0 }); mono(ctx, '0', rx, y0 + 38, { size: 30, align: 'center', track: 0 });
          if (t > tv - 0.45) { const yy = lerp(y0, y1, v); line(ctx, rx, y0, rx, yy, { color: col, width: 6, glow: 14 }); rrect(ctx, rx - 22, yy - 8, 44, 16, 6, { fill: GOLD, shadow: 16, shadowColor: GOLD }); } }); };
      film(128, 92, 0, '0.5%', STRAW, 74, tLe); film(528, 928, 1, '3%', DEEP, 64, tOt);
      // the flag of Sweden above the gap between the films
      { const q = prog(t, tSw, 0.4, ease.outBack); if (q > 0) { ctx.save(); ctx.globalAlpha *= clamp(q * 2); const w = 66, h = 42, tw = measure(ctx, 'SWEDEN', { size: 30, weight: 700, fam: F.mono, track: 2 }), fx = 508 - (w + 14 + tw) / 2, fY = 516 + (1 - q) * -16; rrect(ctx, fx, fY, w, h, 5, { fill: '#1F5FA8', shadow: 14 }); ctx.fillStyle = '#F2C230'; ctx.fillRect(fx + w * 0.3, fY, w * 0.14, h); ctx.fillRect(fx, fY + h * 0.4, w, h * 0.2); mono(ctx, 'SWEDEN', fx + w + 14, fY + 32, { size: 30, color: C.ink }); ctx.restore(); } }
      const py = fy + fh + 14, ph = 188, tP = T.b5 + 0.9;
      plate(ctx, t, tP, 60, py, 420, ph, { title: 'NO APICAL LESION', value: '74', unit: '%', color: STRAW, size: 112, tVal: tLe });
      plate(ctx, t, tP + 0.15, 510, py, 420, ph, { title: 'NO APICAL LESION', value: '64', unit: '%', color: DEEP, size: 112, tVal: tOt });
      enter(ctx, t, tYe, () => text(ctx, 'at about 6 years', 64, py + ph + 50, { size: 36, weight: 700, fam: F.text, color: C.ink }));
      enter(ctx, t, tSi, () => { rrect(ctx, 420, py + ph + 8, 510, 60, 14, { fill: rgba('#0A0D14', 0.9), stroke: GOLD, width: 2, shadow: 18, shadowColor: rgba(GOLD, 0.5) }); text(ctx, 'NOT SIGNIFICANT', 444, py + ph + 49, { size: 30, weight: 800, fam: F.mono, color: GOLD, track: 2 }); text(ctx, 'p = .20', 906, py + ph + 49, { size: 30, weight: 700, fam: F.mono, color: C.ink, align: 'right' }); });
    },
  };

  // ---- b6: one molar with a dark, dead pulp; on "but" the camera moves to one with an inflamed, red pulp. The result flips.
  const tWk = at('b6', 'weaker') - 0.06, tHu = at('b6', 'hurt') - 0.06, tNe = at('b6', 'necrotic') - 0.08, tBut = at('b6', 'but') - 0.1, tMo = at('b6', 'more') - 0.06, tIr = at('b6', 'irreversible') - 0.08;
  const s6 = {
    id: 'pain', t0: T.b6 - 0.25, t1: T.b7 + 0.25, accent: '#C23A44',
    draw(ctx, t) {
      const W = Pw(), a = W.tA.pt('chamber'), b = W.tB.pt('chamber'), m = ease.io3(inv(tBut, tBut + 0.7, t)), z = inv(this.t0, this.t1, t);
      st.aim(lerp(a.x, b.x, m), a.y + 0.6, 540, 806, lerp(42, 44.5, z) - 6 * Math.sin(PI * m), { az: lerp(-0.1, 0.1, z), el: 0.06 });
      if (m > 0.5) { const p = pv(b); glow(ctx, p[0], p[1], 260, C.red, (0.28 + 0.14 * Math.sin(t * 7)) * inv(0.5, 1, m)); }
      st.draw(ctx, W.rig, t, null, { ...JL(t, { exposure: 0.86, key: 0.7 }), bloom: 0.2 });
      fadeTop(ctx, 450, 560); eraseBelow(ctx, 1022, 1064);
      const pa = pv(a), pb = pv(b);
      tagIn(ctx, pa[0] - 40, pa[1], -60, -190, 'NECROTIC PULP', sw(t, tNe, tBut + 0.2, 0.3), C.ink);
      tagIn(ctx, pb[0] + 40, pb[1], 60, -190, 'INFLAMED PULP', sw(t, tBut + 0.55, this.t1, 0.3), C.red);
      const card = (x, tIn, title, trial, word, col, tW, up) => enter(ctx, t, tIn, () => { const y = 1068; panel(ctx, x, y, 425, 236, { accent: col }); text(ctx, title, x + 24, y + 50, { size: 32, weight: 700, fam: F.text, color: C.ink });
        text(ctx, 'Weaker', x + 24, y + 116, { size: 62, weight: 800, fam: F.display, color: C.ink, track: -2 });
        const q = t - tW; if (q >= 0) { text(ctx, word, x + 24, y + 176, { size: 58, weight: 800, fam: F.display, color: col, track: -1.5, glow: 12 + 30 * Math.exp(-q * 5), alpha: clamp(q * 5) }); const ax = x + 372, ay = y + 136, d = up ? -1 : 1; ctx.save(); ctx.globalAlpha *= clamp(q * 5); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(ax, ay + d * 34); ctx.lineTo(ax - 26, ay); ctx.lineTo(ax - 9, ay); ctx.lineTo(ax - 9, ay - d * 34); ctx.lineTo(ax + 9, ay - d * 34); ctx.lineTo(ax + 9, ay); ctx.lineTo(ax + 26, ay); ctx.closePath(); ctx.fill(); ctx.restore(); }
        mono(ctx, trial, x + 24, y + 218, { size: 30, track: 1 }); });
      card(60, tWk - 0.1, 'Necrotic pulps', '1.3% VS 5.25%', 'hurt less', C.teal, tHu, false);
      card(505, tBut + 0.1, 'Irreversible pulpitis', '2.5% VS 5.25%', 'hurt more', C.red, tMo, true);
    },
  };

  // ---- b7: the same canal twice, 1% and 5.25%. Cocci on the walls; the rinse runs down and back; the same pairs lift off, one pair is left in each.
  const tCut = at('b7', 'cut') - 0.06, tSim = at('b7', 'similarly') - 0.05, tGe = at('b7', 'generous') - 0.12, tFq = at('b7', 'frequent') - 0.12, tRi = at('b7', 'rinsing') - 0.12;
  const V7 = { ppm: 94, y: 1040, xL: 268, xR: 812 }, W7 = [tCut - 0.3, at('b7', 'The') - 0.1, tFq - 0.05];   // three rinses: on "cut", "The authors", "frequent"
  const s7 = {
    id: 'biofilm', t0: T.b7 - 0.25, t1: T.b8 + 0.25, accent: '#7E4FC2',
    // surge 0..1: the irrigant front runs from the needle down to the constriction and back up
    surge(t) { let m = 0; for (const w of W7) { const q = t - w; if (q > 0 && q < 1.5) m = Math.max(m, ease.out3(inv(0, 0.35, q)) * (1 - ease.io2(inv(0.75, 1.45, q)))); } return m; },
    side(t, kind) {
      const H = Hw(), c = H.cM, END = c.uEnd - 0.1, uN = END - 3.0 + 0.22 * Math.sin(t * 2.3), sg = this.surge(t);
      return { liq: { M: [kind, 0.5, lerp(uN + 0.75, END, sg)], D: [kind, 0.8, H.cD.uEnd - 0.1] }, ch: 'none', ndl: { M: uN }, NL: 19, les: [0, 0], dam: false,
        // the pairs leave in three waves with the returning flow; one pair stays in each canal (schematic counts)
        bugs: i => { if (i === 5) return { lift: 0 }; const w = i % 3 === 0 ? (i % 2 ? 1 : 2) : 0, a = W7[w] + 0.42 + ((i * 5) % 7) * 0.07, q = inv(a, a + 0.6, t); return q >= 1 ? null : { lift: ease.in2(q) }; } };
    },
    draw(ctx, t) {
      const H = Hw(), z = inv(this.t0, this.t1, t), ppm = V7.ppm + 4 * z, o = dx => ({ az: 0.06 * Math.sin(t * 0.5) + dx, el: 0.04 }), ap = H.cM.at(H.cM.uEnd), sg = this.surge(t);
      let bp = null, np = null;
      const one = (sd, x, kind, dt) => half(ctx, sd, () => { aimH(ap.x + 0.25, ap.y, x, V7.y, ppm, o(-sd * 0.03)); if (sg > 0.02) { const g = pv(H.cu(H.cM, H.cM.uEnd - 1.4)); glow(ctx, g[0], g[1], 200, kind === 'gold' ? DEEP : STRAW, 0.3 * sg); }
        st.draw(ctx, H.rig, t + dt, tt => H.set(this.side(tt, kind)), { ...JL(t), bloom: 0.2 }); if (sd > 0) { bp = pv(H.cu(H.cM, H.cM.uEnd - 1.6, 0.3)); np = pv(H.cu(H.cM, H.cM.uEnd - 3.4, -0.1)); } });
      one(-1, V7.xL, 'straw', 0); one(1, V7.xR, 'gold', 0.001);
      clearHead(ctx, true); eraseBelow(ctx, 1096, 1132);
      line(ctx, 540, 600, 540, 1110, { color: rgba('#FFFFFF', 0.14), width: 2 });
      const head = (x, s, col) => enter(ctx, t, T.b7 - 0.1, () => { rrect(ctx, x, 596, s.length > 3 ? 200 : 128, 66, 12, { fill: rgba('#0A0D14', 0.92), stroke: col, width: 2 }); text(ctx, s, x + (s.length > 3 ? 100 : 64), 645, { size: 46, weight: 800, fam: F.display, color: col, align: 'center' }); });
      head(60, '1%', STRAW); head(820, '5.25%', DEEP);
      hud.badge(ctx, 540, 628, 'lab', { t, t0: at('b7', 'lab') - 0.1, align: 'center' });
      tagIn(ctx, bp[0], bp[1], 70, 40, 'BACTERIA', sw(t, T.b7 + 0.5, tCut - 0.1, 0.3), '#B48CF0');
      tagIn(ctx, np[0], np[1], -70, 20, 'VENT', sw(t, T.b7 + 0.9, tCut - 0.1, 0.3), C.ink);
      enter(ctx, t, tSim, () => { panel(ctx, 60, 1200, 870, 104, { accent: '#B48CF0' }); text(ctx, 'Similar drop in bacteria', 88, 1268, { size: 50, weight: 800, fam: F.display, color: C.ink, track: -1 }); });
      const chip = (x, s, tv) => { const q = prog(t, tv, 0.35, ease.outBack); if (q <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(q * 2); const w = measure(ctx, s, { size: 36, weight: 800, fam: F.display }) + 48; rrect(ctx, x - w / 2, 1122, w, 64, 32, { fill: GOLD, shadow: 20, shadowColor: rgba(GOLD, 0.6) }); text(ctx, s, x, 1167, { size: 36, weight: 800, fam: F.display, color: '#10141C', align: 'center' }); ctx.restore(); };
      chip(268, 'Generous', tGe); chip(812, 'Frequent', tFq);
    },
  };

  // ---- b8: nine graded syringes, every needle in the same access. The guideline accepts 1% to 5.25% and picks none.
  const tAc = at('b8', 'accepts') - 0.1, t1p = at('b8', '1%') - 0.06, t5p = at('b8', '5%') - 0.06, tNo = at('b8', 'no') - 0.1, tSg = at('b8', 'single') - 0.05, tSn = K.end('b8', 'single');
  const s8 = {
    id: 'range', t0: T.b8 - 0.25, t1: T.b9 + 0.25, accent: '#B8862A',
    draw(ctx, t) {
      const H = Hw(), z = inv(this.t0, this.t1, t), X0 = 500, Y0 = 1046, PPM = lerp(40, 41.5, z), sway = 0.02 * Math.sin(t * 0.9);
      const grow = ease.out3(inv(T.b8 - 0.3, T.b8 + 0.9, t));
      aimH(0, H.H - 2.0, X0, Y0, PPM, { az: 0.05 * Math.sin(t * 0.5), el: 0.15 });
      st.draw(ctx, H.rig, t, () => H.set({ liq: { M: ['straw', 0.5, H.cM.uEnd - 0.1], D: ['gold', 0.5, H.cD.uEnd - 0.1] }, ch: 'split', les: [0, 0], fan: { sway, grow: i => ease.outBack(clamp(grow * 2.2 - Math.abs(i - 4) * 0.28)) } }), { ...JL(t, { exposure: 0.88 }), bloom: 0.22 });
      fadeTop(ctx, 468, 570); eraseBelow(ctx, 1290, 1340);
      const bp = i => pv(H.fanPt(i, null, sway)), c0 = pv(H.fanPt(4, 0, sway));
      // the ring: runs along the syringes on "no single", settles on none, opens out around all of them
      const run = inv(tNo, tSn, t), open = ease.out3(inv(tSn, tSn + 0.5, t));
      if (run > 0 && open < 1) { const f = ease.io2(run) * (NS - 1), i0 = Math.min(NS - 2, Math.floor(f)), a = bp(i0), b = bp(i0 + 1), k = f - i0, x = lerp(a[0], b[0], k), y = lerp(a[1], b[1], k); ctx.save(); ctx.globalAlpha *= 1 - open; ctx.strokeStyle = GOLD; ctx.lineWidth = 6; ctx.shadowColor = GOLD; ctx.shadowBlur = 22; ctx.beginPath(); ctx.arc(x, y, 62 + 60 * open, 0, TAU); ctx.stroke(); ctx.restore(); }
      if (open > 0) { const r0 = PPM * 4.9, r1 = PPM * 16.6, a0 = -PI / 2 - FAN - 0.13 - sway, a1 = -PI / 2 + FAN + 0.13 - sway; ctx.save(); ctx.beginPath(); ctx.rect(0, 540, OW, 800); ctx.clip(); ctx.globalAlpha *= open; ctx.strokeStyle = GOLD; ctx.lineWidth = 5; ctx.shadowColor = GOLD; ctx.shadowBlur = 20 + 10 * Math.sin(t * 4); ctx.beginPath(); ctx.arc(c0[0], c0[1], lerp(r0 + 60, r1, open), a0, a1); ctx.arc(c0[0], c0[1], lerp(r0 + 60, r0, open), a1, a0, true); ctx.closePath(); ctx.stroke(); ctx.restore(); }
      hud.badge(ctx, X0, 596, 'ESE 2023 GUIDELINE', { t, t0: tAc, align: 'center', color: GOLD, size: 30 });
      plate(ctx, t, t1p - 0.25, 60, 850, 226, 176, { value: '1', unit: '%', color: STRAW, size: 124, tVal: t1p });
      plate(ctx, t, t5p - 0.25, 700, 816, 320, 184, { title: 'ACCEPTED RANGE', value: '5.25', unit: '%', color: DEEP, size: 110, tVal: t5p });
    },
  };

  // ---- b9: one loose needle, short of the constriction; fresh solution leaves the vent, the old climbs back.
  const tUse = at('b9', 'Use') - 0.2, tPl = at('b9', 'plenty') - 0.08, tKeep = at('b9', 'keep') - 0.1, tFr = at('b9', 'fresh') - 0.08;
  const s9 = {
    id: 'final', t0: T.b9 - 0.25, t1: K.duration, accent: '#B8862A',
    state(t) {
      const H = Hw(), c = H.cM, dn = ease.io2(inv(T.b9 + 0.1, T.b9 + 1.5, t)), uN = lerp(1.5, c.uEnd - 3.2, dn) + 0.25 * Math.sin(t * 2.1) * dn, flow = clamp((t - tUse) / 0.4);
      return { liq: { M: ['mid', 0.4, c.uEnd - 0.1], D: ['mid', 0.4, H.cD.uEnd - 0.1] }, ch: 'mid', chY: flow * (0.1 + 0.32 * Math.sin((t - tUse) * 4.2)), NL: 32, ndl: { M: uN }, les: [0, 0], _uN: uN,
        fresh: i => { if (flow <= 0) return null; const f = ((t - tUse) * 0.9 + i / 10) % 1, u = uN - 0.6 - f * (uN - 0.4), p = c.at(u), r = c.radius(Math.max(0, u)), sd = i % 2 ? 1 : -1; return { x: p.x + sd * r * 0.5 * p.nx, y: p.y + sd * r * 0.5 * p.ny, r: 0.17 + 0.07 * Math.sin(f * PI), stretch: 1.7 }; } };
    },
    draw(ctx, t) {
      const H = Hw(), z = inv(this.t0, this.t1, t), s = this.state(t), k = ease.io2(inv(tUse - 0.2, K.duration, t)), tip = H.cM.at(H.cM.uEnd - 3.2);
      // a slow push-in toward the needle tip, to the last frame
      aimH(lerp(-1.2, tip.x + 1.6, k), lerp(-4.2, tip.y + 2.4, k), 330, lerp(905, 960, k), lerp(34, 35, z) + 11 * k, { az: lerp(0.12, -0.06, z), el: 0.12 });
      st.draw(ctx, H.rig, t, tt => H.set(this.state(tt)), { ...JL(t), bloom: 0.22 });
      clearHead(ctx); eraseBelow(ctx, 1295, 1345);
      const tp = pv(H.cu(H.cM, s._uN + 0.3)), ap = pv(H.cu(H.cM, H.cM.uEnd - 0.4));
      tagIn(ctx, tp[0] - 8, tp[1] - 60, -50, -70, 'LOOSE NEEDLE', sw(t, T.b9 + 1.3, tUse + 0.2, 0.3), GOLD);
      tagIn(ctx, ap[0] - 6, ap[1], -30, 90, 'STOPS SHORT', sw(t, tUse + 0.5, K.duration + 1, 0.3), C.teal);
      const CX = 600, CW = 330;
      enter(ctx, t, T.b9 + 0.25, () => { panel(ctx, CX, 572, CW, 252, { accent: STRAW }); mono(ctx, 'ANY STRENGTH', CX + 24, 622, { color: C.ink });
        const q = t - T.b9 - 0.35; if (q < 0) return; hud.numeral(ctx, '1%', CX + 22, 722, q, { size: 110, color: STRAW });
        text(ctx, 'to', CX + 24, 798, { size: 36, weight: 700, fam: F.text, color: C.mute, alpha: clamp(q * 4) }); text(ctx, '5.25%', CX + 74, 800, { size: 78, weight: 800, fam: F.display, color: DEEP, track: -2.5, glow: 12, alpha: clamp(q * 4) }); });
      const card = (y, a, b, col, tv) => enter(ctx, t, tv, () => { panel(ctx, CX, y, CW, 156, { accent: col }); text(ctx, a, CX + 24, y + 78, { size: 62, weight: 800, fam: F.display, color: col, track: -1.5, glow: 12 }); text(ctx, b, CX + 24, y + 128, { size: 36, weight: 700, fam: F.text, color: C.ink }); });
      card(840, 'Plenty', 'large volume', GOLD, tPl); card(1012, 'Fresh', 'exchange often', C.teal, tFr);
    },
  };

  const cover = {
    t: 1.0, clean: true, text: { pillColor: C.teal, y: 1330, size: 190, subY: 1600, plate: false },
    draw(ctx) {
      const H = Hw();
      { const g = ctx.createRadialGradient(540, 700, 60, 540, 700, 1200); g.addColorStop(0, '#0C1836'); g.addColorStop(0.55, '#080E1E'); g.addColorStop(1, '#05070B'); ctx.fillStyle = g; ctx.fillRect(0, 0, OW, 1920); }
      aimH(0, -6.2, 540, 690, 32, { az: -0.08, el: 0.2 });
      const p = pv(H.cu(H.cD, 6)); glow(ctx, p[0], p[1], 320, DEEP, 0.25);
      ctx.save(); ctx.filter = 'contrast(1.22) saturate(1.3)';
      st.draw(ctx, H.rig, 1, () => H.set({ liq: { M: ['straw', 0.6, H.cM.uEnd - 0.1], D: ['gold', 0.6, H.cD.uEnd - 0.1] }, ndl: { M: 3.4, D: 3.4 }, NL: 32, les: [1.9, 1.9] }), { ...JL(1, { exposure: 0.66 }), bloom: 0.16 });
      ctx.restore();
      eraseBelow(ctx, 1040, 1090);
      plate(ctx, 2, 0, 60, 300, 210, 170, { value: '1', unit: '%', color: STRAW, size: 124 }); plate(ctx, 2, 0, 810, 300, 210, 170, { value: '5', unit: '%', color: DEEP, size: 124 });
    },
  };
  return {
    scenes: [s1, s2, s3, s5, s6, s7, s8, s9], cover,
    chrome: { chapters: { b2: 'LAB STUDY', b3: 'RANDOMIZED TRIAL', b4: 'RANDOMIZED TRIAL', b5: 'QUASI-RANDOMIZED TRIAL', b7: 'LAB STUDY', b8: 'GUIDELINE' } },
  };
}
