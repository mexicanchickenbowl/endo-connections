// How dry is dry?  kit3 version (dark stage, lit 3D objects, instrument panels).
// Hero: the paper point as a dipstick. Water is blue, gutta-percha salmon orange, "dry, go" is gold, "wet, wait" is red.
// Worlds (each built on first use):
//   hero   ONE premolar in a bone block at high resolution; drawn once (b1, b7, b10) or twice side by side (b5, final)
//   jaw    two premolars between a canine and a molar (b4: the trial, the extraction)
//   lab    push-out fixture with four root slices (b2), two slices + alcohol bottle (b8)
//   wall   dentin block with tubules, sealer sheet, delivery tip, crystals (b3, b6)
//   pts    rail, three hanging paper points, tray (b7, b10, cover)
//   film   the follow-up radiograph (b9), 2D
export function build({ K, at, beats, kit }) {
  const { C, F, TAU, OW, clamp, lerp, inv, ease, prog, rgba, THREE, mulberry32 } = kit;
  const { text, panel, rrect, line, glow, tag, sw, fadeTop, measure } = kit;
  const [teeth, tissue, tools, hud] = kit.need('teeth', 'tissue', 'tools', 'hud');
  const st = kit.stage(), B = K.B, PI = Math.PI, GOLD = C.yellow, WET = C.blue;
  const TL = { ...tissue.LIGHTS }, ML = { ...kit.LIGHT.metal };
  // tissue light with a slowly turning studio (the highlight travels over the polished cut) and a darker exposure
  const JL = (t, o = {}) => ({ ...TL, exposure: 0.74, envIntensity: 0.62, key: 0.62, rim: 1.5, envAngle: 0.9 + 0.55 * Math.sin(t * 0.7) + 0.05 * t, ...o });
  const lazy = f => { let v; return () => (v ??= f()); };
  const mono = (ctx, s, x, y, o = {}) => text(ctx, s, x, y, { size: 26, weight: 700, fam: F.mono, color: C.mute, track: 3, ...o });
  const eraseBelow = (ctx, y0, y1) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'destination-out'; const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); ctx.fillStyle = g; ctx.fillRect(0, y0, OW, 1920 - y0); ctx.restore(); };
  // one in-and-out trip of a paper point: 0 = out, 1 = seated
  const trip = (t, a, b) => { const d = b - a; return Math.min(ease.io2(inv(a, a + d * 0.4, t)), 1 - ease.io2(inv(b - d * 0.4, b, t))); };
  const pv = v => st.project(v.x, v.y, v.z);
  // boxed tag whose box is kept inside x 60..1020 whatever the anchor
  const tagIn = (ctx, x, y, dx, dy, str, p, color, size = 26) => { const w = measure(ctx, str, { size, weight: 800, fam: F.mono, track: 3 }) + size * 1.2; let bx = x + dx; if (dx < 0) bx = clamp(bx, 60 + w, 1020); else bx = clamp(bx, 60, 1020 - w); tag(ctx, x, y, bx - x, dy, str, p, color, size); };
  const enter = (ctx, t, t0, fn) => { const p = prog(t, t0, 0.5, ease.out3); if (p <= 0) return; ctx.save(); ctx.globalAlpha *= p; ctx.translate(0, (1 - p) * 26); fn(p); ctx.restore(); };
  const big = (ctx, s, x, y, t, t0, o = {}) => { const q = t - t0; if (q < 0) return; hud.numeral(ctx, s, x, y, q, { size: 96, color: C.ink, ...o }); };
  const OUT = -42;
  // draw into the left (-1) or right (1) half of the frame only: two specimens side by side with a clean seam
  const half = (ctx, side, fn) => { ctx.save(); ctx.beginPath(); if (side < 0) ctx.rect(0, 0, 536, 1920); else ctx.rect(544, 0, 536, 1920); ctx.clip(); fn(); ctx.restore(); };
  const clearHead = (ctx, two) => fadeTop(ctx, two ? 520 : 450, two ? 660 : 620);
  // the cut specimen is polished and wet: clearcoat on the section, darker bone, dark glossy canal and access walls
  const polish = (jaw, list) => {
    const fm = jaw.face.material; fm.clearcoat = 0.6; fm.clearcoatRoughness = 0.2; fm.envMapIntensity = 0.85; fm.color.setScalar(0.8);
    for (const h of list) {
      const cm = h.parts.cap.material; cm.clearcoat = 0.65; cm.clearcoatRoughness = 0.14; cm.envMapIntensity = 0.85; cm.color.setScalar(0.9);
      const u = h.parts.body.material.userData.u; if (u && u.uDen) { u.uDen.value.set('#5E4A30'); u.uEnCut.value.set('#8D8672'); }
      for (const k of Object.keys(h.parts)) if (/^wall/.test(k)) { const m = h.parts[k].material; m.color.set('#5E4A30'); m.roughness = 0.5; m.clearcoat = 0.5; m.clearcoatRoughness = 0.3; m.envMapIntensity = 1.0; }
    }
  };
  // voids: dark gaps drawn to the stated share of the canal's area in this view (slivers along the wall, a few round bubbles)
  const voidMat = new THREE.MeshStandardMaterial({ color: '#05070B', roughness: 0.3, metalness: 0 });
  const mkVoids = (parent, c, frac, seed, nLong, nRound) => {
    const g = new THREE.Group(), R = mulberry32(seed), uA = 0.6, uB = c.uEnd - 1.0, n = nLong + nRound, it = []; let A = 0, sum = 0;
    for (let u = uA; u < uB; u += 0.05) A += 2 * c.radius(u) * 0.05;
    for (let i = 0; i < n; i++) { const long = i % Math.max(2, Math.round(n / Math.max(1, nRound))) !== 1 || nRound === 0 ? it.filter(v => v.long).length < nLong : false, u = lerp(uA + 0.8, uB - 0.6, (i + 0.5 + (R() - 0.5) * 0.4) / n), a = long ? 0.42 + R() * 0.2 : 0.17 + R() * 0.04, b = long ? 0.105 + R() * 0.03 : a; sum += PI * a * b; it.push({ u, a, b, long, side: i % 2 ? 1 : -1, j: R() }); }
    const k = Math.sqrt((frac * A) / sum);
    it.forEach((v, i) => {
      v.a *= k; v.b *= k; const r = c.radius(v.u), p = c.at(v.u), off = v.side * Math.max(0, v.long ? r - v.b - 0.02 : (r - v.b) * (0.35 + 0.4 * v.j));
      const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14), voidMat); m.position.set(p.x + off * p.nx, p.y + off * p.ny, c.z + r + 0.34);
      m.rotation.z = Math.atan2(-p.tx, p.ty) + (v.long ? -v.side * 0.04 : 0); m.userData = { s: [v.b, v.a, 0.04], i }; g.add(m);
    });
    parent.add(g); return { g, n, set(p) { g.visible = p > 0; if (p > 0) g.children.forEach(m => { const q = ease.out3(clamp(p * n - m.userData.i)); m.visible = q > 0.01; m.scale.set(m.userData.s[0] * (0.3 + 0.7 * q), m.userData.s[1] * q, m.userData.s[2]); }); } };
  };

  // ══════════════════════════════════════════════════════════════ world: the hero tooth
  const Hw = lazy(() => {
    const rig = st.rig('hero');
    const tooth = teeth.premolar(rig, { view: 'cut', canals: 'shaped', restoration: false, pulp: false, shaped: { size: 0.5, taper: 0.08 }, capRes: 96 });
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: 19.2, pad: 3.5, pxmm: 104, teeth: tissue.row([{ ext: tooth, crownW: 7.25 }], { center: 0 }) });
    polish(jaw, [tooth]);
    const c = tooth.canals[0], g = tooth.group, rad = u => c.radius(Math.max(0, u)), END = c.uEnd, WL = c.uWL;
    const water = tools.canalLiquid(null, { parent: g, path: c, radius: rad, uApex: END - 0.1, level: 2, liquid: 'water', pos: [0, 0, c.z] });
    const sealer = tools.fill(null, { parent: g, path: c, radius: rad, uA: END - 1, uB: END - 0.5, material: 'sealer', endA: 'meniscus', endB: 'dome', pos: [0, 0, c.z] }); sealer.group.scale.z = 0.5;
    const cone = tools.gpCone(null, { parent: g, path: c, uTip: OUT, size: 30, taper: 0.04, len: 30, pos: [0, 0, c.z + 0.2] });
    const coneS = tools.gpCone(null, { parent: g, path: c, uTip: WL, size: 30, taper: 0.04, len: WL + 0.4, pos: [0, 0, c.z + 0.2] });   // seared off at the orifice
    const pp = tools.paperPoint(null, { parent: g, path: c, uTip: OUT, size: 40, taper: 0.055, len: 30, pos: [0, 0, c.z + 0.05] });
    const drop = tools.drops(null, { parent: g, n: 2, liquid: 'water', pos: [0, 0, c.z + 0.05] });
    const voids = { a: mkVoids(g, c, 0.13, 7, 7, 2), b: mkVoids(g, c, 0.02, 11, 2, 1) };
    const rimL = tissue.lesion(rig, jaw, { tooth: 0, root: 0, size: 0, style: 'void', color: '#C23A44', soft: 0.5 });
    const coreL = tissue.lesion(rig, jaw, { tooth: 0, root: 0, size: 0, style: 'void', color: '#1A080C', soft: 0.35 });
    // master cone held in locking tweezers (in front of the section)
    const held = new THREE.Group(); rig.add(held);
    tools.gpCone(null, { parent: held, size: 30, taper: 0.04, len: 26, marks: true });
    const twG = new THREE.Group(); twG.rotation.z = -1.05; held.add(twG); tools.tweezers(null, { parent: twG, rot: [0, PI / 2, 0], open: 0.02, env: 1.1 });
    const lp = (x, y, z = 0) => tooth.pt([x, y, z]), cu = (u, dx = 0, z = 0.3) => { const p = c.at(u); return lp(p.x + dx, p.y, c.z + z); };
    // s: { water (u of the meniscus), tip (u of the point's tip), wet (mm), fat, drop, sealer (u of its top), cone (u of its tip), voidsA, voidsB 0..1, lesion mm, held: [x, y, rot, scale, grip] }
    const set = (s = {}) => {
      water.group.visible = s.water != null && s.water < END - 0.25; if (water.group.visible) water.update({ level: s.water });
      sealer.group.visible = s.sealer != null && s.sealer < END - 0.7; if (sealer.group.visible) sealer.update({ uA: s.sealer });
      coneS.group.visible = !!s.seared; cone.group.visible = s.cone != null && s.cone > OUT + 1; if (cone.group.visible) cone.update({ uTip: s.cone });
      pp.group.visible = s.tip != null && s.tip > OUT + 1; pp.group.scale.set(s.fat || 1, 1, s.fat || 1); if (pp.group.visible) pp.update({ uTip: s.tip, wet: s.wet || 0 });
      const d = s.drop; drop.update({ drops: k => (d && k === 0 ? d : null) });
      voids.a.set(s.voidsA || 0); voids.b.set(s.voidsB || 0);
      const L = s.lesion || 0; rimL.update({ size: L > 0 ? L + 0.45 : 0 }); coreL.update({ size: L });
      held.visible = !!s.held; if (s.held) { const o = lp(0, 0, 0); held.position.set(o.x + s.held[0], o.y + s.held[1], 2.2); held.rotation.set(0, 0, s.held[2] || 0); held.scale.setScalar(s.held[3] || 1); twG.position.set(0.05, s.held[4] ?? 6.2, 0); }
    };
    return { rig, tooth, jaw, c, END, WL, set, lp, cu, tipU: d => lerp(OUT, WL, d) };
  });
  // aim the camera so that the hero tooth's point (lx, ly) lands on pixel (sx, sy)
  const aimH = (lx, ly, sx, sy, ppm, o) => { const H = Hw(), p = H.lp(lx, ly); st.aim(p.x, p.y, sx, sy, ppm, o); };

  // ══════════════════════════════════════════════════════════════ world: the jaw of the trial (b4)
  const Jw = lazy(() => {
    const rig = st.rig('jaw');
    const mk = () => teeth.premolar(rig, { view: 'cut', canals: 'filled', restoration: false, pulp: false, shaped: { size: 0.5, taper: 0.08 }, fill: { short: 0.7 } });
    const tA = mk(), tB = mk();
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: 19.5, pad: 2, teeth: tissue.row([{ kind: 'canine' }, { ext: tA, crownW: 7.25 }, { ext: tB, crownW: 7.25 }, { kind: 'molar' }]) });
    polish(jaw, [tA, tB]);
    const home = [tA, tB].map(h => h.group.position.clone());
    // the sockets behind the two teeth: shaded walls, so an empty socket is a dark hollow and not a hole in the picture
    { const cv = new OffscreenCanvas(256, 512), x = cv.getContext('2d'); let gr = x.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#5A2A26'); gr.addColorStop(0.5, '#33161A'); gr.addColorStop(1, '#170A0E'); x.fillStyle = gr; x.fillRect(0, 0, 256, 512);
      gr = x.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(0.35, 'rgba(0,0,0,0)'); gr.addColorStop(0.65, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.55)'); x.fillStyle = gr; x.fillRect(0, 0, 256, 512);
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
      for (const h of home) { const m = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 17.2), new THREE.MeshPhysicalMaterial({ map: tx, roughness: 0.4, clearcoat: 0.6 })); m.position.set(h.x, h.y - 8.0, -0.7); jaw.group.add(m); } }
    const kids = h => {
      const c = h.canals[0], g = h.group, rad = u => c.radius(Math.max(0, u));
      const water = tools.canalLiquid(null, { parent: g, path: c, radius: rad, uApex: c.uEnd - 0.1, level: 2, liquid: 'water', pos: [0, 0, c.z] });
      const pp = tools.paperPoint(null, { parent: g, path: c, uTip: OUT, size: 40, taper: 0.055, pos: [0, 0, c.z + 0.05] });
      return { h, c, g, water, pp };
    };
    const TT = [kids(tA), kids(tB)], c0 = TT[0].c;
    const set1 = (T, i, s = {}) => {
      T.g.position.set(home[i].x, home[i].y + (s.lift || 0), home[i].z);
      T.h.set({ gp: s.gp ?? 0 }); if (T.h.parts.wallC) T.h.parts.wallC.material.color.set((s.gp ?? 0) > 0.02 ? '#F1ECDD' : '#4B3A26');
      T.water.group.visible = s.water != null && s.water < T.c.uEnd - 0.25; if (T.water.group.visible) T.water.update({ level: s.water });
      T.pp.group.visible = s.tip != null && s.tip > OUT + 1; if (T.pp.group.visible) T.pp.update({ uTip: s.tip, wet: s.wet || 0 });
    };
    return { rig, jaw, tA, tB, XA: home[0].x, XB: home[1].x, END: c0.uEnd, tipU: d => lerp(OUT, c0.uWL, d), set: s => { set1(TT[0], 0, s.A); set1(TT[1], 1, s.B); } };
  });

  // ══════════════════════════════════════════════════════════════ world: rail, three hanging points, tray
  const HX = [-7.6, 0, 7.6];
  const Pw = lazy(() => {
    const rig = st.rig('points'), steel = tools.mat.steel(1.8, 0.2);
    const hang = [0, 1, 2].map(() => { const h = tools.paperPoint(rig, { size: 30, taper: 0.045, len: 28 }); h.group.scale.set(2.3, 1, 2.3); return h; });
    const hdrop = tools.drops(rig, { n: 3, liquid: 'water' });
    const fix = new THREE.Group(); rig.add(fix);
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 27, 32), steel); rail.rotation.z = PI / 2; rail.position.set(0, 29.2, -0.6); fix.add(rail);
    for (const x of [-13.5, 13.5]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.75, 24, 16), steel); e.position.set(x, 29.2, -0.6); fix.add(e); }
    const clipM = new THREE.MeshStandardMaterial({ color: '#141C30', metalness: 0.9, roughness: 0.32, envMapIntensity: 1.6 });
    const clips = HX.map(x => { const m = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.2, 1.6), clipM); m.position.set(x, 28.4, 0); fix.add(m); return m; });
    const navy = new THREE.MeshPhysicalMaterial({ color: '#0E1730', roughness: 0.32, clearcoat: 0.9, clearcoatRoughness: 0.15, envMapIntensity: 1.5 }), gold = new THREE.MeshStandardMaterial({ color: '#D9A93A', metalness: 1, roughness: 0.22, envMapIntensity: 2 });
    const tray = new THREE.Mesh(new THREE.BoxGeometry(27, 2.3, 7), navy); tray.position.set(0, -4.6, 0); fix.add(tray);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(27.3, 0.3, 7.3), gold); trim.position.set(0, -3.4, 0); fix.add(trim);
    // ps: [{ x, y, wet, rot } | null] x 3, dr: [{...drop} | null], fixtures: bool
    const set = (ps, dr, fixtures = true) => { fix.visible = fixtures; hang.forEach((h, i) => { const p = ps[i]; h.group.visible = !!p; clips[i].visible = !!p && p.y < 0.6; if (p) { h.group.position.set(p.x, p.y, 0); h.group.rotation.set(0, 0, p.rot || 0); h.update({ wet: p.wet || 0 }); } }); hdrop.update({ drops: k => (dr && dr[k]) || null }); };
    return { rig, set };
  });

  // ══════════════════════════════════════════════════════════════ world: the push-out fixture
  const SX = [-12.75, -4.25, 4.25, 12.75], SEAL = ['#9EA4AC', '#D9962E', '#EFE9D8', '#E8B4AE'], Y0 = 5.2, Y1 = 8.5, CR = 1.05, RO = 3.55;
  const Lw = lazy(() => {
    const rig = st.rig('lab'), steel = tools.mat.steel(1, 0.2), dark = new THREE.MeshStandardMaterial({ color: '#161C2A', metalness: 1, roughness: 0.36, envMapIntensity: 1.1 }), blackM = new THREE.MeshStandardMaterial({ color: '#0C1019', metalness: 1, roughness: 0.5, envMapIntensity: 0.8 });
    const WEDGE = 1.75, SEG = 96;
    const dentinM = new THREE.MeshPhysicalMaterial({ color: '#C9AA72', roughness: 0.55, clearcoat: 0.5, clearcoatRoughness: 0.3, envMapIntensity: 0.4, side: THREE.DoubleSide });
    // the sawn top of a slice: dentin with faint growth rings and grain, a cementum rim
    const faceTex = (() => { const cv = new OffscreenCanvas(512, 512), x = cv.getContext('2d'), R = mulberry32(9); const g = x.createRadialGradient(256, 256, 60, 256, 256, 256); g.addColorStop(0, '#B8935A'); g.addColorStop(0.55, '#D2B37A'); g.addColorStop(0.93, '#D8BC86'); g.addColorStop(1, '#BFA06A'); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 9; i++) { x.strokeStyle = `rgba(110,80,40,${0.05 + R() * 0.06})`; x.lineWidth = 3 + R() * 6; x.beginPath(); x.arc(256, 256, 90 + i * 18 + R() * 6, 0, TAU); x.stroke(); }
      for (let i = 0; i < 1500; i++) { x.fillStyle = `rgba(${R() < 0.5 ? '255,240,205' : '100,72,38'},${0.03 + R() * 0.05})`; x.beginPath(); x.arc(R() * 512, R() * 512, 1 + R() * 4, 0, 7); x.fill(); }
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })();
    const faceM = new THREE.MeshPhysicalMaterial({ map: faceTex, roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.2, envMapIntensity: 0.45 });
    const ringGeo = (r0, r1, y0, y1) => new THREE.LatheGeometry([[r0, y0], [r1, y0], [r1, y1], [r0, y1], [r0, y0]].map(p => new THREE.Vector2(p[0], p[1])), SEG, WEDGE / 2, TAU - WEDGE);
    const capGeo = (r0, r1, y0, y1) => { const g = new THREE.BufferGeometry(), v = []; for (const s of [-1, 1]) { const a = (s * WEDGE) / 2, sx = Math.sin(a), cz = Math.cos(a), q = [[r0, y0], [r1, y0], [r1, y1], [r0, y1]].map(p => [p[0] * sx, p[1], p[0] * cz]); for (const k of [0, 1, 2, 0, 2, 3]) v.push(...q[k]); } g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g; };
    const ring = (parent, mat, r0, r1, y0, y1, capMat) => { const g = new THREE.Group(); g.add(new THREE.Mesh(ringGeo(r0, r1, y0, y1), mat)); const cm = (capMat || mat).clone(); cm.side = THREE.DoubleSide; g.add(new THREE.Mesh(capGeo(r0, r1, y0, y1), cm)); parent.add(g); return g; };
    const sealM = SEAL.map(c => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.2, envMapIntensity: 0.55 }));
    const frame = new THREE.Group(); rig.add(frame);
    const put = (parent, m, x, y, z) => { m.position.set(x, y, z); parent.add(m); return m; };
    put(frame, new THREE.Mesh(new THREE.BoxGeometry(40, 1.4, 11), dark), 0, -0.7, 0);
    for (const x of [-17.6, 17.6]) put(frame, new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 17, 48), steel), x, 8.5, -2.8);
    const press = new THREE.Group(); frame.add(press);
    put(press, new THREE.Mesh(new THREE.BoxGeometry(38, 1.9, 2.8), dark), 0, 6.9, -2.8);
    put(press, new THREE.Mesh(new THREE.BoxGeometry(34, 1.3, 4.4), blackM), 0, 6.9, -1.2);
    SX.forEach(x => { put(press, new THREE.Mesh(new THREE.CylinderGeometry(CR * 0.8, CR * 0.8, 6.2, 48), steel), x, 3.2, 0); put(press, new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.7, 48), steel), x, 6.1, 0); });
    const supports = SX.map(x => { const g = ring(rig, steel, CR + 0.45, RO + 0.3, 0, Y0); g.position.x = x; return g; });
    const mkSet = wet => {
      const G = new THREE.Group(); rig.add(G);
      const cells = SX.map((x, i) => {
        const g = new THREE.Group(); g.position.x = x; G.add(g); ring(g, dentinM, CR, RO, Y0, Y1, faceM);
        const top = new THREE.Mesh(new THREE.RingGeometry(CR, RO, SEG, 1, PI / 2 + WEDGE / 2, TAU - WEDGE), faceM); top.rotation.x = -PI / 2; top.position.y = Y1 + 0.006; g.add(top);
        const plug = new THREE.Mesh(new THREE.CylinderGeometry(CR * 0.97, CR * 0.97, Y1 - Y0, 48), sealM[i]); g.add(plug);
        let pud = null, col = null;
        if (wet) { pud = new THREE.Mesh(new THREE.CylinderGeometry(RO - 0.6, RO - 0.5, 0.24, 64), tools.liquidMaterial('water', { body: 0.62 })); pud.position.y = Y1 + 0.13; pud.renderOrder = 2; g.add(pud);
          col = new THREE.Mesh(new THREE.CylinderGeometry(CR, CR, Y1 - Y0, 32), tools.liquidMaterial('water', { body: 0.7 })); col.position.y = (Y0 + Y1) / 2; col.renderOrder = 2; g.add(col); }
        return { g, plug, pud, col };
      });
      return { G, cells };
    };
    const setA = mkSet(false), setB = mkSet(true);
    // alcohol bottle (blue glass, white label) and its stream
    const bottle = new THREE.Group(); rig.add(bottle);
    { const prof = [[0, 0], [4.2, 0], [4.6, 0.5], [4.6, 10.5], [4.1, 12.2], [1.7, 14.2], [1.5, 16.6], [1.9, 16.8], [1.9, 17.4], [1.2, 17.4]].map(p => new THREE.Vector2(p[0], p[1]));
      const gl = new THREE.Mesh(new THREE.LatheGeometry(prof, 64), tools.glassMaterial({ tint: '#2E6BFF', body: 0.34, rim: 0.6, spec: 2.2 })); gl.renderOrder = 3; bottle.add(gl);
      const liq = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 7.5, 48), tools.liquidMaterial('clear', { body: 0.2 })); liq.position.y = 4.2; liq.renderOrder = 2; bottle.add(liq);
      const cv = new OffscreenCanvas(512, 320), c = cv.getContext('2d'); c.fillStyle = '#F4F1E8'; c.fillRect(0, 0, 512, 320); c.fillStyle = '#12306E'; c.fillRect(0, 0, 512, 44); c.fillRect(0, 276, 512, 44);
      c.fillStyle = '#101622'; c.font = '800 92px Inter, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ALCOHOL', 256, 150, 470); c.font = '700 40px Inter, Arial, sans-serif'; c.fillStyle = '#4A5568'; c.fillText('RINSE', 256, 232);
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
      // MeshLambert on purpose: MeshPhysical + map + clearcoat here changed the colour of tissue.js materials in later frames
      const lab = new THREE.Mesh(new THREE.CylinderGeometry(4.66, 4.66, 5.6, 48, 1, true, -1.05, 2.1), new THREE.MeshLambertMaterial({ map: tx, emissive: '#FFFFFF', emissiveMap: tx, emissiveIntensity: 0.32 })); lab.position.y = 5.6; lab.renderOrder = 4; bottle.add(lab); }
    const jet = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 1, 16), tools.liquidMaterial('clear', { body: 0.55, rim: 0.7 })); jet.renderOrder = 5; rig.add(jet);
    const stream = tools.drops(rig, { n: 6, liquid: 'clear' });
    // s: { mode: 'press' | 'rinse', press (mm the bar has come down), slide 0..1 (set A out, set B in), drop[i] mm a plug has been pushed, plugIn 0..1, bottle: [x, y, tilt] | null, pour: {x, ph} | null }
    const set = (s = {}) => {
      const rinse = s.mode === 'rinse'; press.visible = !rinse;
      press.position.y = 8.7 - (s.press || 0);
      supports.forEach((g, i) => { g.visible = !rinse || i === 1 || i === 2; });
      const sl = s.slide || 0; setA.G.position.x = rinse ? 0 : -sl * 46; setB.G.position.x = (1 - sl) * 46; setB.G.visible = !rinse && sl > 0.01; setA.G.visible = rinse || sl < 0.99;
      setA.cells.forEach((c, i) => { c.g.visible = !rinse || i === 1 || i === 2; c.plug.visible = !rinse || (s.plugIn || 0) > 0; c.plug.position.y = (Y0 + Y1) / 2 + (rinse ? (1 - (s.plugIn || 0)) * 9 : 0); });
      setB.cells.forEach((c, i) => { const d = (s.drop && s.drop[i]) || 0; c.plug.position.y = (Y0 + Y1) / 2 - d; c.plug.rotation.z = d > 3.6 ? 0.5 * Math.min(1, (d - 3.6) / 0.6) * (i % 2 ? 1 : -1) : 0; });
      bottle.visible = !!s.bottle; if (s.bottle) { bottle.position.set(s.bottle[0], s.bottle[1], 0.5); bottle.rotation.set(0, 0, s.bottle[2]); }
      const p = s.pour, ya = 10.5, yb = Y0 + 0.5; jet.visible = !!p; if (p) { jet.scale.set(1, ya - yb, 1); jet.position.set(p.x, (ya + yb) / 2, 0.2); }
      stream.update({ drops: k => (p ? { x: p.x + 0.1 * Math.sin(k * 5.1), y: lerp(ya, yb, (k / 6 + p.ph) % 1), z: 0.25, r: 0.26 + 0.06 * (k % 3), stretch: 2.4 } : null) });
    };
    return { rig, set };
  });

  // ══════════════════════════════════════════════════════════════ world: the canal wall, magnified
  const BW = 9, BH = 8, BD = 3, TX = [-8, -6, -4, -2, 0, 2, 4, 6, 8], SH = 1.0;
  const Ww = lazy(() => {
    const rig = st.rig('wall');
    { const R = mulberry32(5), grainOn = (c, w, h, n = 1400) => { for (let i = 0; i < n; i++) { c.fillStyle = `rgba(${R() < 0.5 ? '255,244,214' : '96,70,36'},${0.03 + R() * 0.05})`; c.beginPath(); c.ellipse(R() * w, R() * h, 2 + R() * 9, 1.5 + R() * 4, R() * 3, 0, 7); c.fill(); } };
      // cut face: warm dentin, each tubule a soft recessed channel of its own width; colour and relief from the same drawing
      const kx = 1440 / (2 * BW), ky = 640 / BH, TW = TX.map((x, i) => 0.2 + 0.16 * ((i * 37) % 5) / 4);
      const paintFace = (c, relief) => { let g = c.createLinearGradient(0, 0, 0, 640); if (relief) { c.fillStyle = '#808080'; c.fillRect(0, 0, 1440, 640); } else { g.addColorStop(0, '#C9A566'); g.addColorStop(1, '#A27C44'); c.fillStyle = g; c.fillRect(0, 0, 1440, 640); grainOn(c, 1440, 640);
          for (let j = 0; j < 7; j++) { c.fillStyle = `rgba(120,90,46,${0.05 + 0.03 * (j % 3)})`; c.fillRect(0, 40 + j * 88 + 20 * Math.sin(j * 2.1), 1440, 26); } }
        TX.forEach((x, i) => { const px = (x + BW) * kx, w = TW[i] * kx; g = c.createLinearGradient(px - w, 0, px + w, 0);
          if (relief) { g.addColorStop(0, '#808080'); g.addColorStop(0.3, '#8c8c8c'); g.addColorStop(0.5, '#202020'); g.addColorStop(0.7, '#8c8c8c'); g.addColorStop(1, '#808080'); }
          else { g.addColorStop(0, 'rgba(255,246,220,0)'); g.addColorStop(0.22, 'rgba(255,246,220,0.5)'); g.addColorStop(0.38, 'rgba(104,74,40,0.8)'); g.addColorStop(0.5, 'rgba(60,40,24,0.92)'); g.addColorStop(0.64, 'rgba(120,88,50,0.75)'); g.addColorStop(0.82, 'rgba(255,246,220,0.35)'); g.addColorStop(1, 'rgba(255,246,220,0)'); }
          c.fillStyle = g; c.fillRect(px - w, 0, 2 * w, 640); }); };
      const cf = new OffscreenCanvas(1440, 640), cb = new OffscreenCanvas(1440, 640); paintFace(cf.getContext('2d'), false); paintFace(cb.getContext('2d'), true);
      const tf = new THREE.CanvasTexture(cf); tf.colorSpace = THREE.SRGBColorSpace; tf.anisotropy = 8; const tb = new THREE.CanvasTexture(cb);
      // canal wall (top): smear-free dentin with the tubule mouths
      const ct = new OffscreenCanvas(1440, 480), d = ct.getContext('2d'); d.fillStyle = '#BE9C60'; d.fillRect(0, 0, 1440, 480); grainOn(d, 1440, 480);
      for (const x of TX) for (let j = 0; j < 4; j++) { const px = (x + (j % 2 ? 1 : 0) + BW) * kx, py = 60 + j * 120; if (px > 1420) continue; const g = d.createRadialGradient(px, py, 2, px, py, 0.34 * kx); g.addColorStop(0, 'rgba(40,28,18,0.95)'); g.addColorStop(0.62, 'rgba(70,50,30,0.9)'); g.addColorStop(0.8, 'rgba(255,246,220,0.5)'); g.addColorStop(1, 'rgba(255,246,220,0)'); d.fillStyle = g; d.beginPath(); d.arc(px, py, 0.34 * kx, 0, 7); d.fill(); }
      const tt = new THREE.CanvasTexture(ct); tt.colorSpace = THREE.SRGBColorSpace; tt.anisotropy = 8;
      const side = new THREE.MeshPhysicalMaterial({ color: '#A8844C', roughness: 0.7 }), M = o => new THREE.MeshPhysicalMaterial({ roughness: 0.5, clearcoat: 0.6, clearcoatRoughness: 0.25, envMapIntensity: 1.1, ...o });
      const blk = new THREE.Mesh(new THREE.BoxGeometry(2 * BW, BH, 2 * BD), [side, side, M({ map: tt }), side, M({ map: tf, bumpMap: tb, bumpScale: 3 }), side]); blk.position.set(0, -BH / 2, 0); rig.add(blk); }
    // sealer: one smooth cream sheet with fine filler specks and a rounded advancing front
    const speck = (() => { const cv = new OffscreenCanvas(512, 256), x = cv.getContext('2d'), R = mulberry32(17); x.fillStyle = '#FBF7EA'; x.fillRect(0, 0, 512, 256); for (let i = 0; i < 520; i++) { x.fillStyle = R() < 0.6 ? `rgba(150,128,90,${0.18 + R() * 0.25})` : `rgba(255,255,250,${0.3 + R() * 0.4})`; x.beginPath(); x.arc(R() * 512, R() * 256, 0.8 + R() * 1.8, 0, 7); x.fill(); } const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
    const sealerM = new THREE.MeshPhysicalMaterial({ map: speck, color: '#FFFFFF', roughness: 0.36, clearcoat: 0.75, clearcoatRoughness: 0.18, envMapIntensity: 0.9, emissive: '#3A3426', emissiveIntensity: 0.35 });
    const sheet = new THREE.Mesh(new THREE.BoxGeometry(1, SH, 2 * BD + 0.04), sealerM);
    const lipG = new THREE.CylinderGeometry(1, 1, 2 * BD + 0.04, 40, 1, false, 0, PI); const lip = new THREE.Mesh(lipG, sealerM); rig.add(sheet, lip);
    const stags = [2, 3, 4].map(i => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.13, 1, 16), sealerM); m.position.set(TX[i], 0, BD + 0.02); rig.add(m); return m; });
    // delivery tip: a slim plastic cannula with a bend, on a blue hub
    const tipG = new THREE.Group(); rig.add(tipG);
    { const pl = new THREE.MeshPhysicalMaterial({ color: '#C9D2DE', roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 1.4 }), hub = new THREE.MeshPhysicalMaterial({ color: '#2F6FD8', roughness: 0.28, clearcoat: 1, envMapIntensity: 1.3 });
      const curve = new THREE.CatmullRomCurve3([[0, 0, 0], [0.55, 1.1, 0], [1.2, 2.6, 0], [1.7, 4.4, 0], [2.6, 5.9, 0], [4.4, 7.2, 0], [6.6, 8.3, 0]].map(p => new THREE.Vector3(...p)));
      // tapered tube along the curve
      const N = 60, Cn = 20, pos = [], idx = [], fr = curve.computeFrenetFrames(N, false);
      for (let i = 0; i <= N; i++) { const p = curve.getPointAt(i / N), r = lerp(0.24, 0.5, Math.pow(i / N, 0.8)); for (let k = 0; k <= Cn; k++) { const a = (k / Cn) * TAU, n = fr.normals[i], b = fr.binormals[i]; pos.push(p.x + r * (Math.cos(a) * n.x + Math.sin(a) * b.x), p.y + r * (Math.cos(a) * n.y + Math.sin(a) * b.y), p.z + r * (Math.cos(a) * n.z + Math.sin(a) * b.z)); } }
      for (let i = 0; i < N; i++) for (let k = 0; k < Cn; k++) { const a = i * (Cn + 1) + k, b = a + Cn + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const tube = new THREE.Mesh(g, pl); pl.side = THREE.DoubleSide;
      const h = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 0.55, 4.6, 32), hub), dir = curve.getTangentAt(1); h.position.copy(curve.getPointAt(1)).addScaledVector(dir, 2.2); h.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), sealerM); core.position.set(-0.05, -0.05, 0); tipG.add(tube, h, core); }
    const wpp = tools.paperPoint(rig, { size: 40, taper: 0.06, len: 28 }); wpp.group.scale.setScalar(2.6);
    const wdrop = tools.drops(rig, { n: 12, liquid: 'water' });
    const threads = TX.map((x, i) => { const r = 0.07 + 0.07 * ((i * 53) % 7) / 6, m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.8, 1, 12), new THREE.MeshBasicMaterial({ color: i % 3 ? '#3D8DF0' : '#5AA6FF', transparent: true, opacity: 0.6 + 0.3 * ((i * 29) % 4) / 3 })); m.position.set(x, 0, BD + 0.012); rig.add(m); return m; });
    const NX = 84, xtal = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 6), new THREE.MeshPhysicalMaterial({ color: '#F1E2B8', roughness: 0.22, clearcoat: 1, emissive: '#B07A12', emissiveIntensity: 0.28, flatShading: true }), NX); xtal.frustumCulled = false; rig.add(xtal);
    const XT = (() => { const R = mulberry32(31), a = []; for (let i = 0; i < NX; i++) { const x = -BW + 0.2 + ((i + R() * 0.8) / NX) * (2 * BW - 0.4), near = Math.min(...TX.map(v => Math.abs(v - x))); a.push({ x, y: (R() - 0.5) * 0.3, z: BD + 0.05 + R() * 0.14, r: 0.12 + R() * 0.13, h: 0.1 + R() * 0.2, rx: PI / 2 + (R() - 0.5) * 0.9, rz: R() * 3, near }); } return a; })();
    // s: { edge (x of the sealer front), tip: bool, tags 0..1, pp: {x, y, rot, wet} | null, drop: {x, y, r, stretch} | null, threads 0..1, flow (phase), xt (seconds since the reaction started) }
    const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3();
    const set = (s = {}) => {
      const e = s.edge ?? BW, w = Math.max(0.01, e + BW), LR = 1.5; sheet.visible = lip.visible = e > -BW + 0.05; sheet.scale.x = w; sheet.position.set(-BW + w / 2, SH / 2, 0);
      lip.rotation.set(PI / 2, 0, 0); lip.scale.set(LR, 1, SH / 2); lip.position.set(e, SH / 2, 0);
      stags.forEach((m, i) => { const q = clamp(((s.tags || 0) * 3 - i)) * (e > m.position.x + 0.2 ? 1 : 0), len = 0.05 + 2.3 * ease.out3(q); m.visible = q > 0; m.scale.y = len; m.position.y = -len / 2; });
      tipG.visible = !!s.tip; tipG.position.set(e + LR * 0.75, SH * 0.7, 0);
      wpp.group.visible = !!s.pp; if (s.pp) { wpp.group.position.set(s.pp.x, s.pp.y, 0.5); wpp.group.rotation.set(0, 0, s.pp.rot || 0); wpp.update({ wet: s.pp.wet ?? 8 }); }
      const th = s.threads || 0; threads.forEach((m, i) => { m.visible = th > 0; const top = -0.25, bot = -BH, len = (top - bot) * clamp(th * 1.3 - (i % 3) * 0.1); m.scale.y = Math.max(0.01, len); m.position.y = bot + len / 2; });
      wdrop.update({ drops: k => { if (k === 0) return s.drop || null; if (!(th > 0.6) || k > 9) return null; const f = ((s.flow || 0) * (0.24 + 0.05 * (k % 4)) + k * 0.37) % 1; return { x: TX[k - 1], y: lerp(-BH + 0.3, -0.5, f), z: BD + 0.1, r: 0.14 + 0.03 * (k % 3), stretch: 1.9 }; } });
      let n = 0; if (s.xt != null && s.xt > 0) for (const c of XT) { const q = ease.outBack(clamp((s.xt - c.near * 0.55) / 0.45)); if (q <= 0) continue; P3.set(c.x, c.y, c.z); E.set(c.rx, 0, c.rz); Q.setFromEuler(E); S3.set(c.r * q, c.h * q, c.r * q); M4.compose(P3, Q, S3); xtal.setMatrixAt(n++, M4); }
      xtal.count = n; xtal.instanceMatrix.needsUpdate = true; xtal.visible = n > 0;
    };
    return { rig, set };
  });

  // ══════════════════════════════════════════════════════════════ the radiograph (b9): its own jaw, never drawn in 3D
  const Xw = lazy(() => {
    const rig = st.rig('xray');
    const jaw = tissue.jaw(rig, { arch: 'mandible', teeth: tissue.row(['premolar', { kind: 'premolar', pulp: 'none', fill: true }, 'molar', 'molar'], { center: 1 }), depth: 19, pad: 3 });
    const scan = tissue.scan(jaw, { mode: 'pa', region: [-11.4, -17.6, 24.6, 7.4], pxmm: 40 });
    return { jaw, scan };
  });

  // ══════════════════════════════════════════════════════════════ 2D instruments
  // dial: v 0..1 over a 220 degree arc; no numerals (the studies' numbers are not on screen)
  const dial = (ctx, cx, cy, R, v, o = {}) => {
    const a0 = PI - 0.36, a1 = TAU + 0.36, col = o.color || C.teal, a = lerp(a0, a1, clamp(v));
    ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = R * 0.11; ctx.strokeStyle = rgba('#FFFFFF', 0.1); ctx.beginPath(); ctx.arc(cx, cy, R, a0, a1); ctx.stroke();
    if (v > 0.012) { ctx.strokeStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 18; ctx.beginPath(); ctx.arc(cx, cy, R, a0, a); ctx.stroke(); ctx.shadowBlur = 0; }
    for (let i = 0; i <= 10; i++) { const b = lerp(a0, a1, i / 10), r0 = R * 0.78, r1 = R * (i % 5 ? 0.84 : 0.88); ctx.strokeStyle = rgba('#FFFFFF', i % 5 ? 0.25 : 0.5); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx + Math.cos(b) * r0, cy + Math.sin(b) * r0); ctx.lineTo(cx + Math.cos(b) * r1, cy + Math.sin(b) * r1); ctx.stroke(); }
    if (o.base != null) { const b = lerp(a0, a1, o.base); ctx.strokeStyle = rgba('#FFFFFF', 0.75); ctx.lineWidth = 3; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(cx + Math.cos(b) * R * 0.3, cy + Math.sin(b) * R * 0.3); ctx.lineTo(cx + Math.cos(b) * R * 1.12, cy + Math.sin(b) * R * 1.12); ctx.stroke(); ctx.setLineDash([]); }
    ctx.strokeStyle = '#FFFFFF'; ctx.shadowColor = col; ctx.shadowBlur = 14; ctx.lineWidth = R * 0.05; ctx.beginPath(); ctx.moveTo(cx - Math.cos(a) * R * 0.12, cy - Math.sin(a) * R * 0.12); ctx.lineTo(cx + Math.cos(a) * R * 0.72, cy + Math.sin(a) * R * 0.72); ctx.stroke();
    ctx.fillStyle = '#E8EDF5'; ctx.beginPath(); ctx.arc(cx, cy, R * 0.075, 0, TAU); ctx.fill(); ctx.restore();
    mono(ctx, o.lo ?? 'LOW', cx - R * 0.98, cy + R * 0.62, { size: 22, align: 'center' }); mono(ctx, o.hi ?? 'HIGH', cx + R * 0.98, cy + R * 0.62, { size: 22, align: 'center' });
  };

  // ══════════════════════════════════════════════════════════════ scenes
  const T = { b2: B.b2.t0, b3: B.b3.t0, b4: B.b4.t0, b5: B.b5.t0, b6: B.b6.t0, b7: B.b7.t0, lab2: at('b8', 'in') - 0.15, b9: B.b9.t0, b10: B.b10.t0, fin: at('b10', 'find') - 0.45 };

  // ---- b1: inside one root. A soaked point is being drawn up, its wet line climbing; a drop falls on "dry"; on "fill" the
  //          master cone arrives in locking tweezers and waits.
  const s1 = {
    id: 'hook', t0: 0, t1: T.b2 + 0.25, accent: '#2A5FD0', fadeIn: 0,
    state(t) {
      const H = Hw(), c = H.c, up = ease.io2(inv(-1.6, 3.9, t)), u = lerp(9.75, 8.9, up), p = c.at(u), men = 10.5, my = c.at(men).y, tF = at('b1', 'dry') + 0.02, f = t - tF, sw0 = ease.io2(inv(tF - 0.85, tF, t));
      const dy = p.y - 0.36 - 7.5 * f * f;
      const drop = f < 0 ? (sw0 > 0 ? { x: p.x, y: p.y - 0.12 - 0.2 * sw0, r: 0.08 + 0.13 * sw0, stretch: 1.3 } : null) : dy > my ? { x: p.x, y: dy, r: 0.2, stretch: 1.55 } : null;
      const hit = f > 0 && !drop ? f - Math.sqrt((p.y - 0.36 - my) / 7.5) : -1, q = ease.out3(inv(at('b1', 'fill') - 0.3, at('b1', 'fill') + 0.5, t)), sway = 0.03 * Math.sin(t * 2.2);
      return { water: men - (hit > 0 ? 0.16 * Math.exp(-hit * 5) * Math.sin(hit * 24) : 0), tip: u, wet: lerp(2.0, 2.75, up), fat: 1.3, drop, held: q > 0 ? [lerp(8, 1.25, q), c.at(9.3).y + lerp(2.5, 0, q), -0.8 + sway - (1 - q) * 0.4, 1.15, 2.7] : null, _u: u, _men: men };
    },
    draw(ctx, t) {
      const H = Hw(), s = this.state(t), z = ease.io2(inv(0, T.b2, t)), a = H.c.at(9.7);
      aimH(a.x, a.y, 450, 1060, lerp(178, 142, z), { az: lerp(-0.16, 0.1, z), el: 0.05 });
      st.draw(ctx, H.rig, t, tt => H.set(this.state(tt)), { ...JL(t), bloom: 0.2 });
      clearHead(ctx); eraseBelow(ctx, 1295, 1345);
      if (kit.pass.cover) return;
      const w = pv(H.cu(s._u - s.wet, -0.32));
      tagIn(ctx, w[0], w[1], -110, -60, 'WET LINE', sw(t, 0.2, 2.35, 0.35), WET, 26);
      const m = pv(H.cu(s._men + 0.3, 0.2));
      tagIn(ctx, m[0], m[1], 190, 70, 'WATER', sw(t, at('b1', 'canal') - 0.1, T.b2 - 0.15, 0.35), WET, 26);
    },
  };

  // ---- b2: the push-out fixture. Slightly moist: plugs hold, needle in its top band. Flooded: plugs slide out, needle in its lowest band.
  const tM = at('b2', 'slightly') - 0.1, tMo = at('b2', 'moist'), tSw = at('b2', 'and') - 0.15, tF = at('b2', 'flooded') - 0.1;
  const s2 = {
    id: 'lab', t0: T.b2 - 0.25, t1: T.b3 + 0.25, accent: '#1FA89C',
    state(t) {
      const p1 = ease.io2(inv(tM - 0.2, tM + 0.3, t)) * (1 - ease.io2(inv(tSw + 0.1, tSw + 0.35, t))), p2 = ease.io2(inv(tF - 0.45, tF + 0.1, t));
      const push = ease.in2(inv(tF + 0.05, tF + 0.75, t));
      return { press: 0.25 + 0.5 * p1 + p2 * 0.5 + push * 3.0, slide: ease.io3(inv(tSw + 0.25, tSw + 1.1, t)), drop: SX.map((x, i) => { const q = ease.in2(inv(tF + 0.05 + i * 0.07, tF + 0.7 + i * 0.07, t)); return q * 3.0 + ease.in2(inv(tF + 0.7 + i * 0.07, tF + 1.0 + i * 0.07, t)) * 1.4; }) };
    },
    draw(ctx, t) {
      const L = Lw(), z = inv(this.t0, this.t1, t);
      st.aim(0, 6.2, 540, 850, lerp(29.5, 31.5, z), { az: lerp(0.16, -0.12, z), el: 0.36 });
      st.draw(ctx, L.rig, t, tt => L.set(this.state(tt)), { ...ML, bloom: 0.26 });
      clearHead(ctx);
      hud.badge(ctx, 64, 1010, 'lab', { t, t0: at('b2', 'lab') - 0.1 });
      const wet = t > tSw + 0.7, pushed = t > tF + 0.1;
      enter(ctx, t, tM - 0.7, () => {
        panel(ctx, 64, 1060, 866, 270, { accent: wet ? (pushed ? C.red : WET) : C.teal });
        mono(ctx, 'BOND STRENGTH', 96, 1112, { size: 24 });
        // the needle rests at zero, reads the load while the bar presses, and falls back when the bar lifts
        const v = wet ? 0.11 * ease.out3(inv(tF, tF + 0.35, t)) : 0.9 * ease.outBack(inv(tM + 0.05, tMo + 0.05, t)) * (1 - ease.io2(inv(tSw + 0.1, tSw + 0.55, t)));
        dial(ctx, 740, 1238, 100, v, { color: wet ? C.red : C.teal, lo: 'WEAK', hi: 'STRONG' });
        const a = wet ? prog(t, tSw + 0.75, 0.3) : 1 - prog(t, tSw + 0.35, 0.3);
        ctx.save(); ctx.globalAlpha *= a;
        text(ctx, wet ? 'Flooded' : 'Slightly moist', 96, 1196, { size: 62, weight: 800, fam: F.display, color: wet ? WET : C.ink, track: -1.5 });
        const tv = wet ? tF + 0.3 : tMo; if (t > tv) text(ctx, wet ? 'bonded worst' : 'bonded best', 96, 1262, { size: 46, weight: 700, fam: F.display, color: wet ? C.red : C.teal, track: -1, alpha: prog(t, tv, 0.25), glow: 12 });
        ctx.restore();
      });
    },
  };

  // ---- b3: sealer spreads over dentin from a bent plastic tip, tags run into three tubules; one drop hangs above. Add water?
  const s3 = {
    id: 'wall', t0: T.b3 - 0.25, t1: T.b4 + 0.25, accent: '#B8862A',
    state(t) {
      const e = lerp(-4.6, 1.3, ease.io2(inv(T.b3 - 0.6, at('b3', 'water') + 0.1, t))), tw = at('b3', 'water'), g = ease.io2(inv(tw - 1.1, tw + 0.2, t)), tr = 0.06 * Math.sin(t * 17) * inv(tw - 0.2, tw + 0.3, t);
      const px = e - 3.4 + 0.1 * Math.sin(t * 1.3), py = 3.9 + 0.08 * Math.sin(t * 1.7);
      return { edge: e, tip: true, tags: inv(T.b3 + 0.05, T.b3 + 1.5, t), pp: { x: px, y: py, rot: 0.2, wet: 7 }, drop: { x: px + tr, y: py - 0.35 - 0.5 * g, r: 0.3 + 0.36 * g, stretch: 1.2 + 0.25 * g + 0.1 * Math.sin(t * 9) * g } };
    },
    draw(ctx, t) {
      const W = Ww(), z = inv(this.t0, this.t1, t);
      const s = this.state(t); st.aim(s.edge - 1.2, 0.4, 540, 965, lerp(74, 82, z), { az: lerp(-0.14, -0.04, z), el: 0.24 });
      st.draw(ctx, W.rig, t, tt => W.set(this.state(tt)), { ...TL, exposure: 0.7, key: 0.7, bloom: 0.2 });
      clearHead(ctx); eraseBelow(ctx, 1280, 1340);
      const a = st.project(s.edge - 5.6, SH, BD), b = st.project(-2, -2.6, BD), d = st.project(s.drop.x, s.drop.y - 0.6, 0.5);
      tagIn(ctx, a[0], a[1], -30, -110, 'SEALER', sw(t, at('b3', 'sealer') - 0.1, this.t1 - 0.3, 0.4), C.ink, 26);
      tagIn(ctx, b[0], b[1], 150, 40, 'DENTIN TUBULE', sw(t, at('b3', 'needs') - 0.25, this.t1 - 0.3, 0.4), C.orange, 26);
      const q = prog(t, at('b3', 'water') - 0.08, 0.3, ease.outBack);
      if (q > 0) { ctx.save(); ctx.globalAlpha *= clamp(q * 2); text(ctx, 'Add water?', d[0] + 70, d[1] - 30, { size: 64, weight: 800, fam: F.display, color: WET, track: -1.5, glow: 18 }); ctx.restore(); }
    },
  };

  // ---- b4: the trial. Upper premolars (roots up). Both get a first point; one stays damp, the other is dried; both filled; 1 month; out.
  const tDamp = at('b4', 'damp'), tDry = at('b4', 'dry'), tFill = at('b4', 'canals') + 0.1, tMon = at('b4', 'due') - 0.1, tEx = at('b4', 'extraction') - 0.05, t24 = at('b4', '2024');
  const s4 = {
    id: 'trial', t0: T.b4 - 0.25, t1: T.b5 + 0.25, accent: '#2A5FD0',
    state(t) {
      const J = Jw(), END = J.END, first = trip(t, t24 - 0.1, t24 + 1.3), a = trip(t, t24 + 1.35, tDamp - 0.05), b = trip(t, tDamp, tDry + 0.45);
      const gp = ease.io2(inv(tFill, tFill + 0.9, t)), lift = 13 * ease.in2(inv(tEx, tEx + 0.95, t));
      const w1 = lerp(1.2, END - 3.4, ease.io2(inv(t24 + 0.4, t24 + 1.1, t))), wDry = lerp(lerp(w1, END - 1.2, ease.io2(inv(t24 + 1.8, tDamp - 0.3, t))), END + 1, ease.io2(inv(tDry - 0.2, tDry + 0.3, t)));
      const i = t < t24 + 1.33 ? 0 : t < tDamp - 0.02 ? 1 : 2;
      return { B: { water: gp > 0.02 ? null : w1, tip: J.tipU(first), wet: 12, gp, lift }, A: { water: gp > 0.02 ? null : wDry, tip: J.tipU([first, a, b][i]), wet: [12, 4, 0][i], gp, lift } };
    },
    draw(ctx, t) {
      const J = Jw(), z = ease.io2(inv(this.t0, tEx, t)), mx = (J.XA + J.XB) / 2;
      st.aim(mx, -3.2, 540, 890, lerp(31, 37, z), { roll: PI, az: lerp(0.2, -0.12, z), el: -0.05 });
      st.draw(ctx, J.rig, t, tt => J.set(this.state(tt)), { ...JL(t), bloom: 0.18 });
      clearHead(ctx); eraseBelow(ctx, 1245, 1335);
      const a = pv(J.tB.pt('midC')), b = pv(J.tA.pt('midC'));
      tagIn(ctx, a[0] - 8, a[1], -40, 215, 'ONE POINT · DAMP', sw(t, tDamp - 0.1, tEx, 0.35), WET, 26);
      tagIn(ctx, b[0] + 8, b[1], 60, 215, 'DRIED', sw(t, tDry - 0.1, tEx, 0.35), GOLD, 26);
      enter(ctx, t, tMon, () => {
        panel(ctx, 56, 600, 480, 170, { accent: GOLD });
        const q = t - tMon - 0.1; if (q >= 0) { const w1 = hud.numeral(ctx, '1', 92, 708, q, { size: 100, color: GOLD }); text(ctx, 'month', 170, 706, { size: 76, weight: 800, fam: F.display, color: GOLD, track: -2, alpha: clamp(q * 5), glow: 14 }); }
        mono(ctx, 'FILLED, THEN LEFT IN PLACE', 92, 748, { size: 22 });
      });
    },
  };

  // ---- b5: the payoff. The two canals upright, side by side. Left: one point, filled, 13% gaps. Right: three points, filled, 2%.
  const t13 = at('b5', '13%') - 0.08, t2 = at('b5', '2%') - 0.08, tDd = at('b5', 'dried') - 0.1, tUn = K.end('b5', 'unfilled.');
  const V5 = { ppm: 50, cej: 598, xL: 188, xR: 892 };
  const s5 = {
    id: 'voids', t0: T.b5 - 0.25, t1: T.b6 + 0.25, accent: '#B8862A',
    left(t) {
      const H = Hw(), END = H.END, a = at('b5', 'one') - 0.3, d = trip(t, a, a + 1.05), sl = ease.io2(inv(a + 0.95, a + 1.4, t)), cn = ease.out3(inv(a + 1.2, t13 + 0.05, t));
      return { water: sl > 0.98 ? null : lerp(1.4, END - 4.6, ease.io2(inv(a + 0.3, a + 0.8, t))), tip: H.tipU(d), wet: 13, sealer: sl > 0 ? lerp(END - 0.8, 0.9, sl) : null, cone: cn > 0 ? lerp(-24, H.WL, cn) : null, voidsA: inv(t13 - 0.05, tUn + 0.1, t) };
    },
    right(t) {
      const H = Hw(), END = H.END, a = tUn + 0.1, e = at('b5', 'dry,') + 0.15, n = (e - a) / 3, i = clamp(Math.floor((t - a) / n), 0, 2), d = trip(t, a + i * n, a + (i + 1) * n);
      const lv = [1.4, END - 4.6, END - 1.3, END + 1], w = lerp(lv[i], lv[i + 1], ease.io2(inv(a + i * n + n * 0.3, a + i * n + n * 0.7, t)));
      const sl = ease.io2(inv(e - 0.05, e + 0.35, t)), cn = ease.out3(inv(e + 0.2, t2 + 0.02, t));
      return { water: t < a ? 1.4 : w, tip: H.tipU(d), wet: [13, 4.5, 0][i], sealer: sl > 0 ? lerp(END - 0.8, 0.9, sl) : null, cone: cn > 0 ? lerp(-24, H.WL, cn) : null, voidsB: inv(t2 - 0.05, t2 + 0.5, t), _third: i === 2 && d > 0.02 };
    },
    draw(ctx, t) {
      const H = Hw(), z = inv(this.t0, this.t1, t), ppm = V5.ppm + 1.5 * z, o = dx => ({ az: 0.1 * Math.sin(t * 0.5) + dx, el: 0.03 });
      half(ctx, -1, () => { aimH(0, 0, V5.xL, V5.cej, ppm, o(0.03)); st.draw(ctx, H.rig, t, tt => H.set(this.left(tt)), { ...JL(t), bloom: 0.2 }); });
      half(ctx, 1, () => { aimH(0, 0, V5.xR, V5.cej, ppm, o(-0.03)); st.draw(ctx, H.rig, t + 0.001, tt => H.set(this.right(tt)), { ...JL(t), bloom: 0.2 }); });
      clearHead(ctx); eraseBelow(ctx, 1300, 1345);
      const X = 372, Wd = 336;
      const plate = (y, title, val, col, tIn, tVal) => enter(ctx, t, tIn, () => {
        panel(ctx, X, y, Wd, 250, { accent: col }); mono(ctx, title, X + 28, y + 50, { size: 22, color: C.ink });
        const q = t - tVal; if (q >= 0) { const w = hud.numeral(ctx, val, X + 26, y + 172, q, { size: 132, color: col }); text(ctx, '%', X + 26 + measure(ctx, val, { size: 132, weight: 800, fam: F.display, track: -4.6 }) + 14, y + 172, { size: 64, weight: 800, fam: F.display, color: col, alpha: clamp(q * 5) }); text(ctx, 'unfilled', X + 28, y + 222, { size: 36, weight: 700, fam: F.text, color: C.ink, alpha: clamp(q * 4) }); }
      });
      plate(640, 'ONE PAPER POINT', '13', C.orange, t13 - 0.3, t13); plate(930, 'DRIED UNTIL DRY', '2', GOLD, t2 - 0.3, t2);
      const sR = this.right(t); if (sR._third) { const p = pv(H.cu(-2.5, 0.9)); tagIn(ctx, p[0], p[1], -70, 60, 'DRY', sw(t, at('b5', 'dry,') - 0.25, at('b5', 'dry,') + 0.5, 0.2), GOLD, 26); }
    },
  };

  // ---- b6: the same wall, set. Water comes up the tubules; a crystal crust grows along the seam.
  const tRe = at('b6', 'reacted') - 0.1;
  const s6 = {
    id: 'react', t0: T.b6 - 0.25, t1: T.b7 + 0.25, accent: '#B8862A',
    state(t) { return { edge: BW + 2, tags: 1, threads: inv(T.b6 - 0.4, T.b6 + 0.7, t), flow: t, xt: t - tRe }; },
    draw(ctx, t) {
      const W = Ww(), z = inv(this.t0, this.t1, t);
      st.aim(lerp(-1.2, 0.2, z), -1.0, 540, 900, lerp(66, 72, z), { az: lerp(0.16, 0.06, z), el: 0.22 });
      st.draw(ctx, W.rig, t, tt => W.set(this.state(tt)), { ...TL, exposure: 0.7, key: 0.7, bloom: 0.24 });
      clearHead(ctx); eraseBelow(ctx, 1280, 1340);
      const a = st.project(-3, SH * 0.6, BD), b = st.project(2, -4.4, BD), c = st.project(0.9, 0.05, BD + 0.15);
      tagIn(ctx, a[0], a[1], -70, -130, 'SEALER', sw(t, T.b6 + 0.1, this.t1 - 0.3, 0.4), C.ink, 26);
      tagIn(ctx, c[0], c[1], 70, -200, 'REACTION LAYER', sw(t, tRe + 0.5, this.t1 - 0.3, 0.4), GOLD, 26);
      tagIn(ctx, b[0], b[1], -130, 120, 'WATER FROM DENTIN', sw(t, at('b6', 'dentin') - 0.1, this.t1 - 0.3, 0.4), WET, 26);
    },
  };

  // ---- b7 (+ "Then stop"): points to working length until one comes out dry. Three hang on the rail; the third is dry.
  const c7 = [[at('b7', 'matched') + 0.1, at('b7', 'points') + 0.5], [at('b7', 'to') + 0.25, at('b7', 'until') + 0.25], [at('b7', 'until') + 0.3, at('b7', 'dry') + 0.15]], WET7 = [16, 4, 0];
  const tWL = at('b7', 'working') - 0.1, t3 = at('b7', 'third') - 0.08, tStop = at('b8', 'stop') - 0.05;
  const V7 = { ppm: 38, cej: 720, x: 236 };
  const oneTooth = (ctx, t, state, o = {}) => {
    const H = Hw();
    aimH(0, 0, V7.x, V7.cej, V7.ppm, { az: 0.07 * Math.sin(t * 0.5), el: 0.03 });
    st.draw(ctx, H.rig, t, tt => H.set(state(tt)), { ...JL(t), bloom: 0.18 });
    fadeTop(ctx, 470, 600); eraseBelow(ctx, 1295, 1340);
    const w = pv(H.cu(H.WL, 0)), a = prog(t, o.tWL ?? -9, 0.4);
    if (a > 0) { line(ctx, w[0] - 105 * a, w[1], w[0] + 105 * a, w[1], { color: GOLD, width: 3, glow: 12, dash: [10, 8], alpha: a }); const lw = measure(ctx, 'WORKING LENGTH', { size: 22, weight: 800, fam: F.mono, track: 3 }) + 30; rrect(ctx, w[0] - lw / 2, w[1] + 22, lw, 44, 8, { fill: rgba('#070A11', 0.9), stroke: rgba(GOLD, 0.7), width: 2, alpha: a }); mono(ctx, 'WORKING LENGTH', w[0], w[1] + 52, { size: 22, weight: 800, color: GOLD, align: 'center', alpha: a }); }
  };
  const hangAim = () => st.aim(0, 14, 780, 842, 16.3, { az: 0, el: 0.14 });
  const railNums = (ctx, fn) => HX.forEach((x, i) => { const p = st.project(x, -4.7, 3.5); fn(i, p[0], p[1] + 12); });
  const s7 = {
    id: 'three', t0: T.b7 - 0.25, t1: T.lab2 + 0.25, accent: '#2A5FD0',
    state(t) {
      const H = Hw(), END = H.END, d = c7.map(c => trip(t, c[0], c[1])), i = d[2] > 0 || t > c7[2][0] ? 2 : d[1] > 0 || t > c7[1][0] ? 1 : 0;
      const w = t < c7[0][0] + 0.4 ? END - 6.5 : lerp(END - 6.5, END - 2.6, inv(c7[0][0] + 0.4, c7[0][1], t)), w2 = lerp(w, END - 0.9, inv(c7[1][0] + 0.3, c7[1][1], t)), w3 = lerp(w2, END + 1, inv(c7[2][0] + 0.2, c7[2][0] + 0.5, t));
      return { water: w3, tip: H.tipU(d[i]), wet: WET7[i] * inv(0.5, 1, Math.max(d[i], t > (c7[i][0] + c7[i][1]) / 2 ? 1 : 0)) };
    },
    pts(t) { return HX.map((x, i) => { const q = ease.out3(inv(c7[i][1] - 0.12, c7[i][1] + 0.4, t)); return q > 0 ? { x: x + lerp(22, 0, q), y: 0, wet: WET7[i], rot: 0.03 * Math.sin(t * 1.4 + i * 2) * (1 + 3 * (1 - q)) } : null; }); },
    draw(ctx, t) {
      const P = Pw();
      oneTooth(ctx, t, tt => this.state(tt), { tWL });
      hangAim(); const dry = prog(t, c7[2][1] + 0.1, 0.5), stop = prog(t, tStop, 0.4), g = st.project(HX[2], 13, 0);
      if (dry > 0) glow(ctx, g[0], g[1] + 40, 250, GOLD, 0.2 * dry + 0.14 * stop + 0.03 * Math.sin(t * 3) * stop);
      st.draw(ctx, P.rig, t, tt => { const ps = this.pts(tt), f = (tt - c7[0][1] - 0.5) % 1.3; P.set(ps, [ps[0] && f > 0 && f < 0.42 && tt < t3 ? { x: HX[0], y: -0.5 - 13 * f * f, r: 0.42 * Math.min(1, (0.42 - f) * 8), stretch: 1.4 } : null]); }, { ...TL, bloom: 0.22 });
      railNums(ctx, (i, x, y) => mono(ctx, String(i + 1), x, y, { size: 34, align: 'center', color: i === 2 && dry > 0 ? GOLD : C.ink, alpha: prog(t, c7[i][1] + 0.3, 0.3) }));
      enter(ctx, t, t3 - 0.45, () => {
        panel(ctx, 560, 1168, 370, 162, { accent: GOLD });
        big(ctx, '3rd', 584, 1280, t, t3, { size: 112, color: GOLD });
        text(ctx, 'point was', 770, 1236, { size: 30, weight: 600, fam: F.text, color: C.ink }); text(ctx, 'the last', 770, 1274, { size: 30, weight: 600, fam: F.text, color: C.ink });
        mono(ctx, 'IN THAT TRIAL', 770, 1310, { size: 16, track: 2 });
      });
    },
  };

  // ---- b8: alcohol rinse, first canal then second. Helped one sealer (epoxy resin), weakened another (bioceramic).
  const tAl = at('b8', 'In') + 0.05, tHelp = at('b8', 'helped') - 0.08, tWeak = at('b8', 'weakened') - 0.08, tR1 = at('b8', 'lab') + 0.1, tR2 = at('b8', 'alcohol') + 0.05, tOut = at('b8', 'rinse') + 0.2;
  const s8 = {
    id: 'alcohol', t0: T.lab2 - 0.25, t1: T.b9 + 0.25, accent: '#1FA89C',
    state(t) {
      const inn = ease.out3(inv(this.t0, this.t0 + 0.7, t)), k = ease.io2(inv(tAl, tR1, t)) * (1 - ease.io2(inv(tOut - 0.1, tOut + 0.25, t))), mv = ease.io2(inv(tR2 - 0.3, tR2, t));
      const sx = lerp(SX[1], SX[2], mv), out = ease.in2(inv(tOut, tOut + 0.6, t)), pouring = k > 0.95 && (mv < 0.02 || mv > 0.98);
      return { mode: 'rinse', bottle: [lerp(SX[2] + 10.5, sx + 16.2, k) + lerp(16, 0, inn) + out * 26, lerp(0, 17, k), 1.95 * k], pour: pouring ? { x: sx, ph: t * 2.2 } : null, plugIn: ease.out3(inv(tOut + 0.1, tOut + 0.5, t)) };
    },
    draw(ctx, t) {
      const L = Lw(), z = inv(this.t0, this.t1, t);
      st.aim(1.6, 9.0, 540, 760, lerp(31, 33.5, z), { az: lerp(-0.14, 0.08, z), el: 0.3 });
      st.draw(ctx, L.rig, t, tt => L.set(this.state(tt)), { ...ML, bloom: 0.26 });
      clearHead(ctx);
      hud.badge(ctx, 64, 606, 'lab', { t, t0: at('b8', 'lab') - 0.1 });
      const card = (x, w, title, col, tv, up) => enter(ctx, t, tOut + 0.1, () => {
        panel(ctx, x, 1040, w, 290, { accent: col });
        mono(ctx, title, x + 28, 1090, { size: 24, color: C.ink });
        const v = lerp(0.5, up ? 0.86 : 0.14, ease.outBack(inv(tv, tv + 0.6, t)));
        dial(ctx, x + w / 2, 1204, 80, v, { color: t > tv ? (up ? C.teal : C.red) : C.mute, base: 0.5, lo: 'WEAK', hi: 'STRONG' });
        if (t > tv) text(ctx, up ? 'stronger' : 'weaker', x + w / 2, 1312, { size: 44, weight: 800, fam: F.display, color: up ? C.teal : C.red, align: 'center', alpha: prog(t, tv + 0.1, 0.25), glow: 10 });
      });
      card(56, 424, 'ONE EPOXY RESIN', '#D9962E', tHelp, true); card(506, 424, 'ONE BIOCERAMIC', '#F6F2E6', tWeak, false);
    },
  };

  // ---- b9: the follow-up film. Where healing would show there is a hole: not tested. On "healing" an empty recall mount slides over.
  const tHeal = at('b9', 'healing') - 0.1, tTr = at('b9', 'trial') - 0.1;
  const s9 = {
    id: 'film', t0: T.b9 - 0.25, t1: T.b10 + 0.25, accent: '#3A4FD8',
    draw(ctx, t) {
      const X = Xw(), scan = X.scan, inn = prog(t, this.t0, 0.6, ease.out3), zz = 1 + 0.03 * inv(this.t0, this.t1, t), w = 860 * zz, h = w / scan.aspect, x = 540 - w / 2 - 6 * Math.sin(t * 0.5), y = 592;
      const mount = (mx, my, fn, label) => { rrect(ctx, mx - 24, my - 24, w + 48, h + 48, 28, { fill: '#0A1124', stroke: rgba('#FFFFFF', 0.16), shadow: 46 }); fn();
        for (const [cx, cy] of [[mx - 24, my - 24], [mx + w + 24, my - 24], [mx - 24, my + h + 24], [mx + w + 24, my + h + 24]]) { rrect(ctx, cx - 19, cy - 19, 38, 38, 7, { fill: '#C89A2E' }); rrect(ctx, cx - 19, cy - 19, 38, 14, 5, { fill: '#F0CB62' }); } };
      ctx.save(); ctx.globalAlpha *= inn; ctx.translate(0, (1 - inn) * 30);
      mount(x, y, () => {
        scan.draw(ctx, x, y, w, h, { r: 16, frame: false });
        // the access restoration: radiopaque (bright) in the crown of the treated tooth
        const tp = X.jaw.tooth[1], c0 = scan.at(tp.x, 5.6, x, y, w, h), k = w / 36; ctx.save(); ctx.filter = 'blur(2.5px)'; ctx.fillStyle = 'rgba(244,246,250,0.92)'; ctx.beginPath(); ctx.moveTo(c0[0] - 1.9 * k, c0[1] - 1.2 * k); ctx.lineTo(c0[0] + 1.9 * k, c0[1] - 1.2 * k); ctx.lineTo(c0[0] + 1.0 * k, c0[1] + 3.4 * k); ctx.lineTo(c0[0] - 1.0 * k, c0[1] + 3.4 * k); ctx.closePath(); ctx.fill(); ctx.restore();
        // the hole: cut through the film onto the dark light box
        const ap = tp.anchor.apex[0], lp = X.jaw.group.worldToLocal(ap.clone()), p = scan.at(lp.x, lp.y - 1.3, x, y, w, h), R = 3.1 * k, q = prog(t, tTr, 0.5, ease.out3);
        if (q > 0) {
          ctx.save(); ctx.globalAlpha *= q; ctx.beginPath(); ctx.arc(p[0], p[1], R, 0, TAU); ctx.fillStyle = '#020306'; ctx.fill(); ctx.save(); ctx.clip();
          const g = ctx.createRadialGradient(p[0] + 5, p[1] + 7, R * 0.72, p[0], p[1], R * 1.04); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(120,150,210,0.4)'); ctx.fillStyle = g; ctx.fillRect(p[0] - R, p[1] - R, 2 * R, 2 * R); ctx.restore();
          const pu = 0.5 + 0.5 * Math.sin((t - tTr) * 4.2); ctx.strokeStyle = GOLD; ctx.lineWidth = 5; ctx.setLineDash([16, 11]); ctx.lineDashOffset = -t * 22; ctx.shadowColor = GOLD; ctx.shadowBlur = 10 + 16 * pu; ctx.beginPath(); ctx.arc(p[0], p[1], R + 7 + 3 * pu, 0, TAU); ctx.stroke(); ctx.restore();
          glow(ctx, p[0], p[1], R * 2.2, GOLD, 0.1 * q * (0.6 + 0.4 * pu));
        }
      });
      ctx.restore();
      // the recall mount: same size, empty, slides over from the right
      const sl = prog(t, tHeal - 0.25, 0.75, ease.out3);
      if (sl > 0) { const rx = lerp(1130, 610, sl), ry = y + 96; ctx.save(); ctx.globalAlpha *= clamp(sl * 3);
        mount(rx, ry, () => { rrect(ctx, rx, ry, w, h, 16, { fill: '#020306' }); rrect(ctx, rx + 22, ry + 22, w - 44, h - 44, 10, { stroke: rgba(GOLD, 0.75), width: 3, dash: [16, 11] }); });
        text(ctx, 'Recall', rx + 60, ry + 128, { size: 84, weight: 800, fam: F.display, color: GOLD, track: -2.5, glow: 14 });
        text(ctx, 'no film yet', rx + 62, ry + 190, { size: 44, weight: 700, fam: F.display, color: C.ink, track: -0.5 }); ctx.restore(); }
      enter(ctx, t, at('b9', 'tested') - 0.1, () => { rrect(ctx, 56, 1238, 640, 92, 18, { fill: rgba('#070A11', 0.86), stroke: rgba(GOLD, 0.5), width: 2 }); text(ctx, 'Healing:', 84, 1300, { size: 60, weight: 800, fam: F.display, color: C.ink, track: -1.5 }); text(ctx, 'not tested', 346, 1300, { size: 60, weight: 800, fam: F.display, color: GOLD, track: -1.5, glow: 14 }); });
    },
  };

  // ---- b10a: point after point comes out wet; the cone comes down into the access, stops above the canal and draws back on "don't".
  const c10 = [[T.b10 - 0.3, at('b10', 'points') + 0.2], [at('b10', 'points') + 0.25, at('b10', 'coming') + 0.3], [at('b10', 'coming') + 0.35, at('b10', 'wet') + 0.3]], tDont = at('b10', "don't") - 0.05;
  const s10 = {
    id: 'wet', t0: T.b10 - 0.25, t1: T.fin + 0.25, accent: '#B23A3A',
    state(t) {
      const H = Hw(), d = c10.map(c => trip(t, c[0], c[1])), i = t > c10[2][0] ? 2 : t > c10[1][0] ? 1 : 0, q = ease.io2(inv(tDont - 0.75, tDont - 0.05, t)) * (1 - ease.io2(inv(tDont, tDont + 0.55, t)));
      return { water: H.END - 6.2 + 0.25 * Math.sin(t * 5), tip: H.tipU(d[i]), wet: 15, held: q > 0.01 ? [lerp(3.2, 0.25, q), lerp(15, 2.4, q), lerp(-0.42, -0.05, q), 1, 9] : null };
    },
    pts(t) { return HX.map((x, i) => { const q = ease.out3(inv(c10[i][1] - 0.12, c10[i][1] + 0.4, t)); return q > 0 ? { x: x + lerp(22, 0, q), y: 0, wet: 15 + i, rot: 0.03 * Math.sin(t * 1.4 + i * 2) * (1 + 3 * (1 - q)) } : null; }); },
    draw(ctx, t) {
      const P = Pw();
      oneTooth(ctx, t, tt => this.state(tt), { tWL: this.t0 });
      hangAim();
      st.draw(ctx, P.rig, t, tt => { const ps = this.pts(tt); P.set(ps, ps.map((p, i) => { const f = (tt * 0.9 + i * 0.37) % 1; return p && p.y < 1 && f < 0.42 ? { x: HX[i], y: -0.5 - 13 * f * f, r: 0.4 * Math.min(1, (0.42 - f) * 8), stretch: 1.4 } : null; })); }, { ...TL, bloom: 0.22 });
      railNums(ctx, (i, x, y) => mono(ctx, 'WET', x, y, { size: 28, align: 'center', color: WET, alpha: prog(t, c10[i][1] + 0.3, 0.3) }));
      enter(ctx, t, tDont - 0.1, () => { panel(ctx, 520, 1180, 410, 150, { accent: C.red }); text(ctx, "Don't fill yet", 548, 1276, { size: 58, weight: 800, fam: F.display, color: C.red, track: -1.5, glow: 12 }); });
    },
  };

  // ---- final picture: two paths. Dry point, cone seated in sealer: ready. Wet point, water standing, a dark shadow at the root tip: wait.
  const V11 = { ppm: 33, cej: 716, xL: 200, xR: 880 };
  const s11 = {
    id: 'final', t0: T.fin - 0.25, t1: K.duration, accent: '#2A5FD0',
    left() { const H = Hw(); return { sealer: 0.9, seared: true, tip: -5.2, wet: 0, fat: 1.9 }; },
    right(t) { const H = Hw(), f = ((t - T.fin) * 0.8) % 1, tp = H.c.at(-5.2); return { water: 1.0 + 0.12 * Math.sin(t * 4), tip: -5.2, wet: 12, fat: 1.9, drop: { x: tp.x, y: tp.y - 0.4 - 5.5 * f * f, r: 0.36, stretch: 1.4 }, lesion: 1.75 * ease.out3(inv(T.fin + 0.2, T.fin + 1.0, t)) }; },
    draw(ctx, t) {
      const H = Hw(), z = inv(this.t0, this.t1, t), o = dx => ({ az: 0.08 * Math.sin(t * 0.6) + dx, el: 0.03 });
      aimH(0, 0, V11.xL, V11.cej, V11.ppm, o(0.03)); const g = pv(H.lp(0, 5.5, 1)); glow(ctx, g[0], g[1], 230, GOLD, 0.22 * prog(t, T.fin, 0.6));
      half(ctx, -1, () => st.draw(ctx, H.rig, t, () => H.set(this.left()), { ...JL(t), bloom: 0.18 }));
      half(ctx, 1, () => { aimH(0, 0, V11.xR, V11.cej, V11.ppm, o(-0.03)); st.draw(ctx, H.rig, t + 0.001, tt => H.set(this.right(tt)), { ...JL(t), bloom: 0.18 }); });
      fadeTop(ctx, 480, 600); eraseBelow(ctx, 1295, 1340);
      const plate = (y, col, a, b, tv, dir) => enter(ctx, t, tv, () => { const X = 388, Wd = 304; panel(ctx, X, y, Wd, 196, { accent: col });
        text(ctx, a, X + 26, y + 96, { size: 88, weight: 800, fam: F.display, color: col, track: -2.5, glow: 16 }); text(ctx, b, X + 28, y + 156, { size: 40, weight: 700, fam: F.display, color: C.ink, track: -0.5 });
        const ax = dir < 0 ? X - 6 : X + Wd + 6; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(ax + dir * 26, y + 98); ctx.lineTo(ax, y + 76); ctx.lineTo(ax, y + 120); ctx.closePath(); ctx.fill(); });
      plate(650, GOLD, 'Dry', 'ready to fill', T.fin + 0.1, -1); plate(900, C.red, 'Wet', 'wait', T.fin + 0.45, 1);
    },
  };

  // ══════════════════════════════════════════════════════════════ cover: three giant points on the rail, headline below them
  const cover = {
    t: 1.0, clean: true, text: { pillColor: C.teal, y: 1290, size: 168, subY: 1580 },
    draw(ctx) {
      const P = Pw();
      { const g = ctx.createRadialGradient(540, 700, 60, 540, 700, 1200); g.addColorStop(0, '#12224A'); g.addColorStop(0.55, '#0A1226'); g.addColorStop(1, '#05070B'); ctx.fillStyle = g; ctx.fillRect(0, 0, OW, 1920); }
      st.aim(0, 14, 540, 560, 27, { az: 0.0, el: 0.0 });
      const g = st.project(10.5, 12, 0); glow(ctx, g[0], g[1], 360, GOLD, 0.3);
      st.draw(ctx, P.rig, 1, () => P.set([{ x: -10.5, y: 0, wet: 17, rot: 0.03 }, { x: 0, y: -0.6, wet: 4.5, rot: -0.02 }, { x: 10.5, y: 0, wet: 0, rot: 0.02 }], [{ x: -10.45, y: -2.4, r: 0.7, stretch: 1.5 }], false), { ...TL, bloom: 0.26 });
    },
  };

  return {
    scenes: [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11], cover,
    chrome: { chapters: { b2: 'LAB STUDY', b4: 'RANDOMIZED TRIAL', b5: 'RANDOMIZED TRIAL' } },
  };
}
