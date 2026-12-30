// Root canal while pregnant?  kit3 version (dark stage, lit 3D objects, instrument panels).
// Hero: one lower molar in bone under treatment (rubber dam, clamp, hand file), at the end root-filled.
// People are never drawn: patients are counts (beads), the pregnancy is a week scale, studies are panels.
// Worlds (each built on first use):
//   treat   the molar being treated: dam, clamp, file, pulp coming out, irrigant, lesion at the mesial root tip (b1, b2, cover)
//   sick    three lower molars, the middle one with caries, a dead pulp and two lesions (b4, b7) + the cartridge syringe
//   done    the same molar root-filled with a core (b7 end, b10)
//   film    periapical films of the sick row and of the filled tooth (b3, b4, b10), 2D
//   lab     slab phantom, x-ray tube with rectangular collimator, dosimeter (b5)
//   beads   patients as glass beads: 2 x 8 (b6) and 21 x 10 (b8)
//   meds    ibuprofen bottle, tray, three tablets (b9)
export function build({ K, at, beats, kit, script }) {
  const { C, F, TAU, OW, clamp, lerp, inv, ease, prog, rgba, THREE, mulberry32 } = kit;
  const { text, panel, rrect, line, glow, tag, sw, fadeTop, measure } = kit;
  const [teeth, tissue, tools, hud] = kit.need('teeth', 'tissue', 'tools', 'hud');
  const st = kit.stage(), B = K.B, PI = Math.PI, GOLD = C.yellow, WET = C.blue;
  const TL = { ...tissue.LIGHTS }, ML = { ...kit.LIGHT.metal };
  const JL = (t, o = {}) => ({ ...TL, exposure: 0.74, envIntensity: 0.62, key: 0.62, rim: 1.5, envAngle: 1.55 + 0.12 * Math.sin(t * 0.7), ...o });
  const lazy = f => { let v; return () => (v ??= f()); };
  const mono = (ctx, s, x, y, o = {}) => text(ctx, s, x, y, { size: 30, weight: 700, fam: F.mono, color: C.mute, track: 3, ...o });
  const eraseBelow = (ctx, y0, y1) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'destination-out'; const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); ctx.fillStyle = g; ctx.fillRect(0, y0, OW, 1920 - y0); ctx.restore(); };
  const pv = v => st.project(v.x, v.y, v.z);
  const tagIn = (ctx, x, y, dx, dy, str, p, color, size = 30, xmax = 1020) => { if (p <= 0) return; const w = measure(ctx, str, { size, weight: 800, fam: F.mono, track: 3 }) + size * 1.2; let bx = x + dx; if (dx < 0) bx = clamp(bx, 60 + w, xmax); else bx = clamp(bx, 60, xmax - w); tag(ctx, x, y, bx - x, dy, str, p, color, size); };
  const eraseRight = (ctx, x0, x1, k = 1) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'destination-out'; const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${k})`); ctx.fillStyle = g; ctx.fillRect(x0, 0, OW - x0 + 10, 1920); ctx.restore(); };
  // a file path that follows the canal below the orifice and leans toward the middle of the access above it (the shaft stays inside the opening)
  const leanPath = (c, lean) => { const a0 = c.at(0), phi0 = Math.atan2(-a0.tx, -a0.ty), tb = [{ x: a0.x, y: a0.y, phi: phi0 }], ds = 0.1; for (let i = 1; i <= 420; i++) { const s0 = i * ds, k = clamp(s0 / 3.5), phi = lerp(phi0, lean, k * k * (3 - 2 * k)), q = tb[i - 1]; tb.push({ x: q.x + Math.sin(phi) * ds, y: q.y + Math.cos(phi) * ds, phi }); }
    return { ...c, at: u => { if (u >= 0) return c.at(u); const f = Math.min(-u / ds, 419.999), i = Math.floor(f), a = tb[i], b = tb[i + 1], k = f - i, phi = lerp(a.phi, b.phi, k), tx = -Math.sin(phi), ty = -Math.cos(phi); return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: a0.z, tx, ty, nx: -ty, ny: tx, k: 0 }; } }; };
  const enter = (ctx, t, t0, fn) => { const p = prog(t, t0, 0.5, ease.out3); if (p <= 0) return; ctx.save(); ctx.globalAlpha *= p; ctx.translate(0, (1 - p) * 26); fn(p); ctx.restore(); };
  const clipX = (ctx, x0, x1, fn) => { ctx.save(); ctx.beginPath(); ctx.rect(x0, 0, x1 - x0, 1920); ctx.clip(); fn(); ctx.restore(); };
  const clearHead = (ctx, two) => fadeTop(ctx, two ? 520 : 450, two ? 660 : 620);
  const polish = (jaw, list, dark = true) => {
    const fm = jaw.face.material; fm.clearcoat = 0.6; fm.clearcoatRoughness = 0.2; fm.envMapIntensity = 0.85; fm.color.setScalar(0.8);
    for (const h of list) {
      const cm = h.parts.cap.material; cm.clearcoat = 0.65; cm.clearcoatRoughness = 0.14; cm.envMapIntensity = 0.85; cm.color.setScalar(0.9);
      const u = h.parts.body.material.userData.u; if (dark && u && u.uDen) { u.uDen.value.set('#5E4A30'); u.uEnCut.value.set('#8D8672'); }
      for (const k of Object.keys(h.parts)) if (dark && /^wall/.test(k) && h.parts[k]) { const m = h.parts[k].material; m.color.set('#5E4A30'); m.roughness = 0.5; m.clearcoat = 0.5; m.clearcoatRoughness = 0.3; m.envMapIntensity = 1.0; }
    }
  };
  const behind = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0.02);   // keeps what lies behind the cut face
  const clipBehind = g => g.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.clippingPlanes = [behind]; m.material.side = THREE.DoubleSide; } });
  const canalOf = (tooth, n) => tooth.canals.find(c => c.name === n) || tooth.canals[n === 'M' ? 0 : tooth.canals.length - 1];
  // week plate: kicker (FROM / AFTER), the week number, "weeks", and what to do
  const weekPlate = (ctx, x, y, w, h, col, kick, num, act, t, tIn, tVal, pulse = 0) => enter(ctx, t, tIn, () => {
    panel(ctx, x, y, w, h, { accent: col }); if (pulse > 0) { rrect(ctx, x, y, w, h, 18, { stroke: rgba(col, 0.95 * pulse), width: 5 }); glow(ctx, x + w / 2, y + h / 2, w * 0.6, col, 0.16 * pulse); }
    const tall = h > 170, by = tall ? y + 116 : y + h - 30, sz = tall ? 110 : 104;
    
    const q = t - tVal; if (q >= 0) { hud.numeral(ctx, num, x + 22, by, q, { size: sz, color: col }); const nw = measure(ctx, num, { size: sz, weight: 800, fam: F.display, track: -sz * 0.035 }); text(ctx, 'weeks', x + 22 + nw + 14, by, { size: tall ? 44 : 34, weight: 800, fam: F.display, color: col, alpha: clamp(q * 5) }); mono(ctx, kick, x + 22 + nw + 16, by - (tall ? 54 : 46), { size: 30, track: 2, color: col, alpha: clamp(q * 5) }); }
    if (tall) text(ctx, act, x + 26, y + h - 22, { size: 42, weight: 800, fam: F.display, color: C.ink, track: -1 });
    else { const a = act.split(' '); text(ctx, a[0], x + w - 22, y + 80, { size: 36, weight: 800, fam: F.display, color: C.ink, align: 'right', track: -1 }); text(ctx, a[1], x + w - 22, y + 122, { size: 36, weight: 800, fam: F.display, color: C.ink, align: 'right', track: -1 }); }
  });

  // ══════════════════════════════════════════════════════════════ world: the molar under treatment
  const OUT = -40;
  // rubber-dam clamp (built here; the library clamp has no jaw at the neck in a sectioned view): only the lingual half exists, like the tooth.
  // Tooth-local mm. A jaw band hugging the neck below the height of contour, a wing on it, and the distal bow, all ending on the cut plane (z = cz).
  const mkClamp = (parent, cz) => {
    const g = new THREE.Group(); parent.add(g); const steel = tools.mat.steel(1.8, 0.24);
    const A = 4.64, Bz = 4.4, th0 = -Math.asin(clamp(cz / Bz, -0.9, 0.9));           // the band starts and ends on the cut plane
    const sector = (r0, r1, n = 56) => { const sh = new THREE.Shape(), P = (r, k) => { const th = lerp(th0, PI - th0, k); return [(A + r) * Math.cos(th), (Bz + r) * Math.sin(th)]; };
      for (let i = 0; i <= n; i++) { const q = P(r0, i / n); if (i) sh.lineTo(q[0], q[1]); else sh.moveTo(q[0], q[1]); } for (let i = n; i >= 0; i--) { const q = P(r1, i / n); sh.lineTo(q[0], q[1]); } sh.closePath(); return sh; };
    const ext = (sh, h, y0, bev = 0.08) => { const ge = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 8 }); ge.rotateX(-PI / 2); const m = new THREE.Mesh(ge, steel); m.position.y = y0; g.add(m); return m; };
    ext(sector(0.05, 0.62), 1.25, 0.95); ext(sector(0.62, 1.75), 0.34, 1.86);          // jaw band at the neck, wing on its upper edge
    const pts = [[3.6, 1.7, -4.75], [5.6, 1.95, -5.15], [7.6, 2.9, -4.7], [8.9, 4.3, -3.4], [9.5, 5.4, -1.6], [9.7, 5.75, cz]].map(q => new THREE.Vector3(...q));
    const bow = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.5, 14, false), steel); bow.scale.set(1, 1, 1); g.add(bow);
    const end = new THREE.Mesh(new THREE.CircleGeometry(0.5, 20), new THREE.MeshStandardMaterial({ color: '#7C8592', metalness: 0.9, roughness: 0.5, envMapIntensity: 0.8 })); end.position.set(9.7, 5.75, cz); g.add(end);
    return g;
  };
  const Mw = lazy(() => {
    const rig = st.rig('treat');
    const tooth = teeth.mandMolar(rig, { view: 'cut', canals: 'shaped', restoration: false, pulp: false, shaped: { size: 0.42, taper: 0.06 }, capRes: 80 });
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: 21.5, pad: 7, pxmm: 80, teeth: tissue.row([{ ext: tooth }], { center: 0 }) });
    polish(jaw, [tooth]);
    const g = tooth.group, cM = canalOf(tooth, 'M'), cD = canalOf(tooth, 'D'), cz = cM.z;
    const pM = leanPath(cM, 0.15), pD = leanPath(cD, -0.15);
    const kid = c => {
      const rad = u => c.radius(Math.max(0, u));
      const pulp = tools.fill(null, { parent: g, path: c, radius: rad, uA: 0, uB: c.uEnd - 0.15, material: teeth.material('pulp'), endA: 'rough', endB: 'dome', pos: [0, 0, c.z] });
      const liq = tools.canalLiquid(null, { parent: g, path: c, radius: rad, uApex: 2, level: 0.15, liquid: 'water', pos: [0, 0, c.z] });
      return { c, pulp, liq };
    };
    const KM = kid(cM), KD = kid(cD);
    const mkFile = len => tools.kFile(null, { parent: g, size: 20, len, path: pM, uTip: OUT, stop: 20.2, pos: [0, 0, cM.z + 0.15] }), files = [mkFile(25), mkFile(21)];   // the 21 mm file is for the cover (its handle fits the frame)
    // the back of the open chamber and access: a dark shaded wall, so nothing behind the tooth shows through the opening
    { const cv = new OffscreenCanvas(64, 256), x = cv.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#57432B'); gr.addColorStop(0.55, '#33271A'); gr.addColorStop(1, '#1A130C'); x.fillStyle = gr; x.fillRect(0, 0, 64, 256);
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const back = new THREE.Mesh(new THREE.PlaneGeometry(5.9, 6.0), new THREE.MeshBasicMaterial({ map: tx })); back.position.set(0, 2.0, cz - 0.03); g.add(back);
      { const ge = new THREE.PlaneGeometry(4.3, 2.6), uv = ge.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, lerp(1.4 / 6, 4.0 / 6, uv.getY(i))); const patch = new THREE.Mesh(ge, back.material); patch.position.set(0, 1.7, cz + 0.012); g.add(patch); }   // the same wall, just in front of the cut, over the stray line
      // the painted cut face carries a stray pale line across the open access: make the texels inside the opening fully clear
      const cap = tooth.parts.cap, im = cap.material.map.image; cap.geometry.computeBoundingBox(); const bb = cap.geometry.boundingBox, kx = im.width / (bb.max.x - bb.min.x), ky = im.height / (bb.max.y - bb.min.y);
      for (let j = Math.floor((-0.2 - bb.min.y) * ky); j < (2.2 - bb.min.y) * ky; j++) for (let i = Math.ceil((-1.9 - bb.min.x) * kx); i < (1.9 - bb.min.x) * kx; i++) im.data[(i + j * im.width) * 4 + 3] = 0;
      cap.material.map.needsUpdate = true; }
    // rubber dam and clamp: only the lingual half exists, like the tooth
    const dam = tools.damSheet(null, { parent: g, size: 46, hole: [4.7, 4.4], pos: [0, 1.0, 0], folds: 0.4, sag: 1.6 }); clipBehind(dam.group); dam.group.traverse(m => { if (m.isMesh) { m.material.color.set('#2A6BD8'); m.material.sheen = 0.15; m.material.emissive = new THREE.Color('#0E3A9A'); m.material.emissiveIntensity = 0.35; } });
    const clampG = mkClamp(g, cz);
    const rimL = tissue.lesion(rig, jaw, { tooth: 0, root: 0, size: 0, style: 'void', color: '#C23A44', soft: 0.5 });
    const coreL = tissue.lesion(rig, jaw, { tooth: 0, root: 0, size: 0, style: 'void', color: '#3A0E14', soft: 0.35 });
    const lp = (x, y, z = 0) => tooth.pt([x, y, z]), cu = (c, u, dx = 0, z = 0.3) => { const p = c.at(u); return lp(p.x + dx, p.y, c.z + z); };
    // s: { file: { canal: 'M' | 'D', u, rot }, pulpM, pulpD (u of the pulp's coronal end; >= uEnd: gone), liqM, liqD (u the irrigant has reached, from the orifice down | null), lesion mm, dam: bool }
    const set = (s = {}) => {
      for (const [k, K2] of [['M', KM], ['D', KD]]) {
        const pu = s['pulp' + k] ?? 99, lq = s['liq' + k];
        K2.pulp.group.visible = pu < K2.c.uEnd - 0.6; if (K2.pulp.group.visible) K2.pulp.update({ uA: Math.max(0, pu) });
        K2.liq.group.visible = lq != null && lq > 0.8; if (K2.liq.group.visible) K2.liq.update({ level: 0.15, uApex: Math.min(lq, K2.c.uEnd - 0.3) });
      }
      const f = s.file, file = files[s.short ? 1 : 0]; files[s.short ? 0 : 1].group.visible = false; file.group.visible = !!f && f.u > OUT + 1;
      if (file.group.visible) { const c = f.canal === 'D' ? pD : pM; file.group.position.z = c.z + 0.15; file.update({ path: c, uTip: f.u, rot: f.rot || 0 }); }
      dam.group.visible = clampG.visible = s.dam !== false;
      const L = s.lesion || 0; rimL.update({ size: L > 0 ? L + 0.45 : 0 }); coreL.update({ size: L });
    };
    return { rig, tooth, jaw, cM, cD, pM, pD, set, lp, cu, rimL, cz };
  });
  const aimM = (W, lx, ly, sx, sy, ppm, o) => { const p = W.lp(lx, ly); st.aim(p.x, p.y, sx, sy, ppm, o); };

  // ══════════════════════════════════════════════════════════════ world: three lower molars, the middle one sick (b4, b7)
  const LES = 1.9;
  const mkRow = (name, toothOpts, les, dark = true) => {
    const rig = st.rig(name);
    const tooth = teeth.mandMolar(rig, { view: 'cut', capRes: 72, ...toothOpts });
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: 19, pad: 1.2, pxmm: 60, teeth: tissue.row([{ kind: 'molar', pulp: 'vital' }, { ext: tooth }, { kind: 'molar', pulp: 'vital' }], { center: 1 }) });
    polish(jaw, [tooth], dark); if (!dark) tooth.parts.cap.material.color.setScalar(1.18); 
    const L = les ? [0, 1].map(r => tissue.lesion(rig, jaw, { tooth: 1, root: r, size: 0, seed: 31 + r * 5 })) : [];
    const A = jaw.tooth[1].anchor;
    return { rig, tooth, jaw, L, A, lp: (x, y, z = 0) => tooth.pt([x, y, z]), set: (s = {}) => L.forEach((l, i) => l.update({ size: (s.lesion ?? LES) * (i ? 0.86 : 1) })) };
  };
  const Sw = lazy(() => {
    const R = mkRow('sick', { caries: { at: 'occlusal', size: 2.9, cavity: true }, pulp: 'necrotic' }, true), tooth = R.tooth, cz = canalOf(tooth, 'M').z;
    // the dead pulp: dull grey-brown and matte (the library's necrotic pulp renders near black in this light), with violet bacteria on it
    for (const k of Object.keys(tooth.parts)) if (/^pulp/.test(k) && tooth.parts[k]) { const m = tooth.parts[k].material; m.color.set('#9A8270'); m.roughness = 0.92; if ('clearcoat' in m) m.clearcoat = 0; m.envMapIntensity = 0.7; }
    const vio = new THREE.MeshStandardMaterial({ color: '#9A6BF0', emissive: '#6A3FD8', emissiveIntensity: 0.75, roughness: 0.4 }), geo = new THREE.SphereGeometry(0.31, 20, 14);
    const cP = (n, u) => { const c = canalOf(tooth, n), q = c.at(u); return [q.x, q.y]; };
    for (const [x, y] of [[-1.25, 1.55], [0.75, 0.35], [1.5, 1.9], [-0.2, 2.5], cP('M', 3.2), cP('M', 7.4), cP('D', 4.6)]) { const m = new THREE.Mesh(geo, vio); m.position.set(x, y, cz + 0.1); tooth.group.add(m); }
    return R;
  });
  // the finished tooth: gutta-percha to the orifices (library), and a grey-white core built here as a real lit body in the chamber and access, below the occlusal surface
  const Dw = lazy(() => {
    const R = mkRow('done', { canals: 'filled', restoration: false, pulp: false, fill: { short: 0.7 } }, true, false), tooth = R.tooth, cz = canalOf(tooth, 'M').z;
    const sh = new THREE.Shape(); sh.moveTo(-3.1, -1.35); sh.lineTo(3.1, -1.35); sh.lineTo(3.1, 5.75); sh.quadraticCurveTo(0, 4.0, -3.1, 5.75); sh.closePath();
    const ge = new THREE.ExtrudeGeometry(sh, { depth: 2.3, bevelEnabled: true, bevelThickness: 0.22, bevelSize: 0.2, bevelSegments: 4, curveSegments: 24 });
    const core = new THREE.Mesh(ge, new THREE.MeshPhysicalMaterial({ color: '#C6C8CA', roughness: 0.5, clearcoat: 0.6, clearcoatRoughness: 0.2, envMapIntensity: 0.5 })); core.position.set(0, 0, cz - 0.03 - 2.52); tooth.group.add(core);
    return R;
  });

  // the cartridge syringe (built here): needle tip at the origin, body along +y
  const Yw = lazy(() => {
    const rig = st.rig('syringe'), g = new THREE.Group(); rig.add(g);
    const steel = tools.mat.steel(1.8, 0.22), dark = new THREE.MeshStandardMaterial({ color: '#1A2236', metalness: 1, roughness: 0.35, envMapIntensity: 1.4 });
    const cyl = (r0, r1, len, y, m, seg = 48) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, seg), m); c.position.y = y + len / 2; g.add(c); return c; };
    const NL = 13;
    cyl(0.06, 0.2, 0.9, 0, steel, 16); cyl(0.2, 0.2, NL - 0.9, 0.9, steel, 16);                    // bevel + shaft
    cyl(0.75, 1.25, 4.2, NL, new THREE.MeshPhysicalMaterial({ color: '#E2B33C', roughness: 0.35, clearcoat: 0.8 }));   // plastic hub
    cyl(1.6, 2.1, 2.2, NL + 4.2, steel); cyl(4.1, 4.1, 5.5, NL + 6.4, steel, 64);               // threaded tip, front collar
    const glass = cyl(3.3, 3.3, 30, NL + 11.9, tools.glassMaterial({ tint: '#BFD8FF', body: 0.22, rim: 0.7, spec: 2 }), 48); glass.renderOrder = 3;
    const liq = cyl(3.0, 3.0, 24, NL + 12.2, tools.liquidMaterial('clear', { body: 0.25 })); liq.renderOrder = 2;
    cyl(3.05, 3.05, 4.5, NL + 36.2, new THREE.MeshPhysicalMaterial({ color: '#8E2F2A', roughness: 0.6 }));           // rubber stopper
    for (const z of [-3.9, 3.9]) { const r = new THREE.Mesh(new THREE.BoxGeometry(2.4, 30.5, 0.8), steel); r.position.set(0, NL + 27, z); g.add(r); }   // side rails of the window
    cyl(4.1, 4.1, 7, NL + 41.9, steel, 64); cyl(1.1, 1.1, 16.5, NL + 48.9, steel, 24);                                // rear collar, plunger rod
    { const grip = new THREE.Mesh(new THREE.BoxGeometry(19, 1.7, 3.4), steel); grip.position.set(0, NL + 47.4, 0); g.add(grip);     // finger grip
      const ring = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.95, 20, 56), steel); ring.position.set(0, NL + 70, 0); g.add(ring); }   // thumb ring
    const bleb = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), new THREE.MeshBasicMaterial({ color: '#8CC8FF', transparent: true, opacity: 0.4, depthWrite: false })); bleb.renderOrder = 6; rig.add(bleb);
    const dir = new THREE.Vector3();
    // s: { tip: Vector3 (world), ang (rad from vertical, toward +x), back (mm withdrawn along the axis), bleb (mm radius) }
    const set = s => { g.visible = !!s.tip && s.back < 60; if (!s.tip) { bleb.visible = false; return; } dir.set(Math.sin(s.ang), Math.cos(s.ang), 0); g.rotation.set(0, 0, -s.ang); g.position.copy(s.tip).addScaledVector(dir, s.back || 0); g.position.z = 0.9;
      bleb.visible = (s.bleb || 0) > 0.02; bleb.position.copy(s.tip).addScaledVector(dir, -0.35); bleb.position.z = 0.5; bleb.scale.set(s.bleb * 1.0, s.bleb * 0.7, 0.3); };
    return { rig, set };
  });

  // ══════════════════════════════════════════════════════════════ the films (2D): their own stand-in jaws, never drawn in 3D
  const RG = [-16.6, -17.2, 16.6, 8.6];
  const Xw = lazy(() => {
    const rig = st.rig('films');
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: 19, pad: 1.2, teeth: tissue.row(['molar', { kind: 'molar', pulp: 'necrotic' }, 'molar'], { center: 1 }) });
    const scan = tissue.scan(jaw, { mode: 'pa', region: RG, pxmm: 34 });
    const jawF = tissue.jaw(rig, { arch: 'mandible', depth: 19, pad: 1.2, teeth: tissue.row(['molar', { kind: 'molar', pulp: 'none', fill: true }, 'molar'], { center: 1 }) });
    const scanF = tissue.scan(jawF, { mode: 'pa', region: [-11.6, -16.6, 11.6, 8.6], pxmm: 34 });
    return { jaw, scan, jawF, scanF };
  });
  const mount = (ctx, x, y, w, h, fn, lit = 0) => {
    if (lit > 0) glow(ctx, x + w / 2, y + h / 2, w * 0.85, '#9FC4FF', 0.22 * lit);
    rrect(ctx, x - 20, y - 20, w + 40, h + 40, 26, { fill: '#0A1124', stroke: rgba('#FFFFFF', 0.16 + 0.3 * lit), shadow: 40 }); fn();
    for (const [cx, cy] of [[x - 20, y - 20], [x + w + 20, y - 20], [x - 20, y + h + 20], [x + w + 20, y + h + 20]]) { rrect(ctx, cx - 16, cy - 16, 32, 32, 6, { fill: '#C89A2E' }); rrect(ctx, cx - 16, cy - 16, 32, 12, 4, { fill: '#F0CB62' }); }
  };
  // the sick film: grey scooped cavity in the middle crown, dark halos at its root tips
  const sickFilm = (ctx, x, y, w, o = {}) => {
    const X = Xw(), sc = X.scan, h = w / sc.aspect;
    sc.draw(ctx, x, y, w, h, { r: 14, frame: false, lesions: [{ tooth: 1, root: 0, size: LES, dark: 0.85 }, { tooth: 1, root: 1, size: LES * 0.86, dark: 0.85 }], alpha: o.alpha ?? 1 });
    const c = sc.at(0.4, 6.9, x, y, w, h), k = w / (RG[2] - RG[0]); ctx.save(); ctx.globalAlpha *= o.alpha ?? 1; ctx.filter = `blur(${Math.max(1.5, k * 0.16)}px)`; ctx.fillStyle = 'rgba(52,56,64,0.92)'; ctx.beginPath(); ctx.ellipse(c[0], c[1], 2.5 * k, 2.2 * k, 0, 0, TAU); ctx.fill(); ctx.restore();
    return h;
  };

  // ══════════════════════════════════════════════════════════════ world: slab phantom, x-ray tube, dosimeter (b5)
  // Slabs from the pelvis up: [half-width, half-depth]. Shoulders wider than deep; neck; a plain jaw / head block (no face).
  const PX = -9, PITCH = 2.3, ABD = 3, JAW = 15, LIFT = 4.6;
  const SLAB = [[9.0, 5.4], [9.6, 5.7], [9.8, 5.8], [9.2, 5.6], [8.6, 5.3], [8.4, 5.2], [8.8, 5.4], [9.4, 5.6], [10.0, 5.7], [10.6, 5.6], [11.2, 5.3], [10.3, 4.7], [6.4, 4.1], [3.5, 3.5], [3.4, 3.4], [4.6, 5.0], [5.0, 5.6], [5.2, 5.9], [5.0, 5.7], [4.1, 4.7]], JAWY = (JAW + 0.5) * PITCH;
  const Lw = lazy(() => {
    const rig = st.rig('lab'), dark = new THREE.MeshStandardMaterial({ color: '#161C2A', metalness: 1, roughness: 0.36, envMapIntensity: 1.1 });
    const upper = new THREE.Group(), lower = new THREE.Group(); rig.add(upper); rig.add(lower);
    const seam = new THREE.MeshStandardMaterial({ color: '#2E2116', roughness: 0.9 }), flat = new THREE.MeshPhysicalMaterial({ color: '#A98560', roughness: 0.5, clearcoat: 0.4, envMapIntensity: 0.45 });
    SLAB.forEach(([hw, hd], i) => {
      // side of the slab: tissue-equivalent plastic with its number engraved at the front
      const cv = new OffscreenCanvas(1024, 64), c = cv.getContext('2d'); c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, 1024, 64); c.fillStyle = '#8C8274'; c.font = "800 40px 'JetBrains Mono', monospace"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.save(); c.translate(1024 * 0.045, 34); c.scale(0.62 * (9.5 / hw), 1); c.fillText(String(i + 1).padStart(2, '0'), 0, 0); c.restore();
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
      const side = new THREE.MeshPhysicalMaterial({ color: '#B58E66', map: tx, roughness: 0.46, clearcoat: 0.55, clearcoatRoughness: 0.3, envMapIntensity: 0.45 });
      const grp = i > ABD ? upper : lower, m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, PITCH - 0.13, 72), [side, flat, flat]); m.scale.set(hw, 1, hd); m.position.set(PX, i * PITCH + PITCH / 2, 0); grp.add(m);
      if (i && i !== ABD + 1) { const [w0, d0] = SLAB[i - 1], s2 = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.2, 48), seam); s2.scale.set(Math.min(hw, w0) * 0.975, 1, Math.min(hd, d0) * 0.975); s2.position.set(PX, i * PITCH, 0); grp.add(s2); }
    });
    { const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 20, 0, TAU, 0, PI / 2), new THREE.MeshPhysicalMaterial({ color: '#B58E66', roughness: 0.46, clearcoat: 0.55, clearcoatRoughness: 0.3, envMapIntensity: 0.45 })); dome.scale.set(4.1, 2.3, 4.7); dome.position.set(PX, SLAB.length * PITCH - 0.07, 0); upper.add(dome); }
    // top face of the abdominal slab: grid of dosimeter holes, one dosimeter in place
    { const cv = new OffscreenCanvas(512, 512), c = cv.getContext('2d'); c.fillStyle = '#A27A52'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { c.fillStyle = '#2A1C10'; c.beginPath(); c.arc(40 + i * 54, 40 + j * 54, 12, 0, TAU); c.fill(); }
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
      const top = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshPhysicalMaterial({ map: tx, roughness: 0.5, clearcoat: 0.5, envMapIntensity: 0.5 })); top.rotation.x = -PI / 2; top.scale.set(SLAB[ABD][0], SLAB[ABD][1], 1); top.position.set(PX, (ABD + 1) * PITCH - 0.05, 0); lower.add(top);
      const dos = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.9, 32), new THREE.MeshStandardMaterial({ color: '#F2C14E', emissive: '#F2B632', emissiveIntensity: 1.1, metalness: 0.4, roughness: 0.3 })); dos.position.set(PX + 1.1, (ABD + 1) * PITCH + 0.35, 1.3); lower.add(dos); }
    { const base = new THREE.Mesh(new THREE.BoxGeometry(27, 0.9, 16), dark); base.position.set(PX, -0.45, 0); lower.add(base); }
    // tube head (grey enamel paint) on its arm, rectangular collimator toward the lower-jaw slab
    const tube = new THREE.Group(); rig.add(tube); const TX = PX + SLAB[JAW][0] + 3.2; tube.position.set(TX, JAWY, 0);
    { const paint = new THREE.MeshPhysicalMaterial({ color: '#8B93A0', roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.3, envMapIntensity: 0.45 });
      const h = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.4, 10.5, 64), paint); h.rotation.z = PI / 2; h.position.set(13.4, 0, 0); tube.add(h);
      for (const x of [8.0, 18.8]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.6, 0.7, 64), dark); e.rotation.z = PI / 2; e.position.set(x, 0, 0); tube.add(e); }
      const col = new THREE.Mesh(new THREE.BoxGeometry(8.0, 3.4, 4.4), dark); col.position.set(4.0, 0, 0); tube.add(col);
      const lip = new THREE.Mesh(new THREE.BoxGeometry(0.5, 3.9, 4.9), tools.mat.steel(1.2, 0.3)); lip.position.set(0.1, 0, 0); tube.add(lip);
      const yoke = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 3.2, 32), dark); yoke.position.set(13.4, 5.6, 0); tube.add(yoke);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(60, 2.4, 2.4), paint); arm.position.set(13.4 + 29, 8.2, 0); tube.add(arm); }
    const beam = new THREE.Mesh(new THREE.BoxGeometry(1, 3.0, 4.0), new THREE.MeshBasicMaterial({ color: '#9CCBFF', transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false })); beam.renderOrder = 5; rig.add(beam);
    // s: { lift 0..1 (the slabs above the abdominal slab are raised), beam 0..1 }
    const set = (s = {}) => { const L = (s.lift || 0) * LIFT; upper.position.y = L; tube.position.y = JAWY + L; const b = s.beam || 0, x0 = PX + SLAB[JAW][0] - 0.6, x1 = TX; beam.visible = b > 0.01; beam.material.opacity = 0.36 * b; beam.scale.x = x1 - x0; beam.position.set((x0 + x1) / 2, JAWY + L, 0); };
    return { rig, set, dos: [PX + 1.1, (ABD + 1) * PITCH + 0.35, 1.3], TX };
  });

  // ══════════════════════════════════════════════════════════════ world: patients as beads
  const beadGrid = (name, cols, rows, r, px, py) => {
    const rig = st.rig(name), n = cols * rows, geo = new THREE.SphereGeometry(r, 28, 18);
    const off = new THREE.InstancedMesh(geo, new THREE.MeshPhysicalMaterial({ color: '#5C7FBE', roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.3, envMapIntensity: 0.55 }), n);
    const on = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: '#F2C14E', emissive: '#F2A91E', emissiveIntensity: 0.85, roughness: 0.3, metalness: 0.2 }), n);
    off.frustumCulled = on.frustumCulled = false; rig.add(off); rig.add(on);
    const pos = i => [(i % cols - (cols - 1) / 2) * px, ((rows - 1) / 2 - Math.floor(i / cols)) * py, 0], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3();
    // lit(i) -> bool, show(i) -> 0..1 scale, bump(i) -> extra scale
    const set = (lit, show = () => 1, bump = () => 0) => { let a = 0, b = 0; for (let i = 0; i < n; i++) { const k = show(i); if (k <= 0.01) continue; const p = pos(i), L = lit(i); P.set(p[0], p[1], L ? 0.4 : 0); S.setScalar(k * (1 + bump(i))); M.compose(P, Q, S); if (L) on.setMatrixAt(b++, M); else off.setMatrixAt(a++, M); } off.count = a; on.count = b; off.instanceMatrix.needsUpdate = on.instanceMatrix.needsUpdate = true; };
    return { rig, set, pos, n };
  };
  const B6 = lazy(() => beadGrid('beads6', 8, 2, 3.0, 7.4, 19));
  const B8 = lazy(() => beadGrid('beads8', 21, 10, 1.12, 2.86, 2.86));

  // ══════════════════════════════════════════════════════════════ world: ibuprofen bottle, tray, three tablets (b9)
  const TABX = [8, 22, 36], BOTX = -24, MS = 0.42;
  const Pw = lazy(() => {
    const rig0 = st.rig('meds'), rig = new THREE.Group(); rig.scale.setScalar(MS); rig0.add(rig);
    const bottle = tools.pillBottle(null, { parent: rig, label: ['IBUPROFEN', 'NSAID'], pos: [BOTX, 0, 0], pills: 5 });
    const cap = bottle.group.children[bottle.group.children.length - 1];
    const navy = new THREE.MeshPhysicalMaterial({ color: '#22386E', roughness: 0.34, clearcoat: 0.9, clearcoatRoughness: 0.15, envMapIntensity: 1.3 }), gold = new THREE.MeshPhysicalMaterial({ color: '#E2B23E', metalness: 0.35, roughness: 0.32, clearcoat: 0.6, envMapIntensity: 1.2 });
    const tray = new THREE.Mesh(new THREE.BoxGeometry(52, 2.6, 26), navy); tray.position.set(22, 1.3, 0); rig.add(tray);
    for (const [w, d, x, z] of [[55, 1.5, 22, 13.4], [55, 1.5, 22, -13.4], [1.5, 28.3, -4.8, 0], [1.5, 28.3, 48.8, 0]]) { const r = new THREE.Mesh(new THREE.BoxGeometry(w, 4.4, d), gold); r.position.set(x, 2.2, z); rig.add(r); }   // gold rim
    const tabs = TABX.map((x, i) => { const p = new THREE.Group(); rig.add(p); const h = tools.tablet(null, { parent: p, d: 9.5, h: 4.2, color: '#B5562A', coated: true, score: false }); h.group.scale.set(1.75, 1, 1); let m = null; h.group.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); m = o.material; } }); return { p, m, c0: m.color.clone() }; });
    const grey = new THREE.Color('#7A808A');
    // s: { cap (mm the cap is lifted), tabs: [{ x, y, rot, grey 0..1 } | null] }
    const sm = k => k * k * (3 - 2 * k), set = (s = {}) => { const c = clamp(s.cap || 0); cap.position.set(-32 * sm(inv(0.12, 0.85, c)), 7 * Math.sin(PI * c) - 42.4 * sm(inv(0.4, 1, c)), 0);   /* the cap lifts off and is set down beside the bottle */ tabs.forEach((tb, i) => { const q = s.tabs && s.tabs[i]; tb.p.visible = !!q; if (!q) return; tb.p.position.set(q.x, q.y, q.z ?? 1); tb.p.rotation.set(0.5, 0, q.rot || 0); tb.m.color.copy(tb.c0).lerp(grey, q.grey || 0); }); };
    return { rig: rig0, set };
  });

  // ══════════════════════════════════════════════════════════════ scenes
  const T = Object.fromEntries(beats.map(b => [b.id, b.t0]));

  // ---- b1: the molar under dam. "root canal": the file goes down the mesial canal; "doesn't": the pulp comes out, irrigant in; "wait": distal canal.
  const tPreg = at('b1', 'pregnant'), tRoot = at('b1', 'root'), tHave = at('b1', "doesn't"), tWait = at('b1', 'wait');
  const treatState = t => {
    const W = Mw(), eM = W.cM.uEnd, eD = W.cD.uEnd, wl = eM - 1.0, wlD = eD - 1.0;
    const down = ease.io2(inv(tRoot - 0.15, tRoot + 0.55, t)), outM = ease.io2(inv(tWait - 0.45, tWait - 0.1, t)), inD = ease.io2(inv(tWait - 0.08, tWait + 0.45, t));
    const strokeM = 1.3 * (0.5 - 0.5 * Math.cos((t - tRoot - 0.55) * 9)) * (t > tRoot + 0.55 ? 1 : 0), strokeD = 1.3 * (0.5 - 0.5 * Math.cos((t - tWait - 0.45) * 8)) * (t > tWait + 0.45 ? 1 : 0);
    const inM = t < tWait - 0.1;
    const u = inM ? lerp(lerp(-9 + 0.5 * Math.sin(t * 3), wl, down) - strokeM * down, -9, outM) : lerp(-9, wlD, inD) - strokeD * inD;
    const clean = ease.io2(inv(tHave - 0.1, tHave + 0.6, t)), cleanD = ease.io2(inv(tWait + 0.1, tWait + 0.9, t));
    return { file: { canal: inM ? 'M' : 'D', u, rot: t * 5 }, pulpM: lerp(0, eM + 1, clean), pulpD: lerp(0, eD + 1, cleanD), liqM: clean > 0.12 ? lerp(0, eM, inv(0.12, 1, clean)) - 0.4 : null, liqD: cleanD > 0.12 ? lerp(0, eD, inv(0.12, 1, cleanD)) - 0.4 : null, lesion: 0 };
  };
  const eraseSides = (ctx, w, k = 1) => { if (k <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'destination-out'; for (const sd of [0, 1]) { const g = ctx.createLinearGradient(sd ? OW - w : w, 0, sd ? OW : 0, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${k})`); ctx.fillStyle = g; ctx.fillRect(sd ? OW - w : 0, 0, w, 1920); } ctx.restore(); };
  const camB1 = z => [0, lerp(-1.0, -3.4, z), 540, lerp(1004, 1060, z), lerp(48, 40, z), { az: lerp(-0.2, 0.08, z), el: lerp(0.24, 0.14, z) }];
  const s1 = {
    id: 'hook', t0: 0, t1: T.b2 + 0.25, accent: '#2A5FD0', fadeIn: 0,
    draw(ctx, t) {
      const W = Mw(), z = ease.io2(inv(0, T.b2, t));
      aimM(W, ...camB1(z));
      st.draw(ctx, W.rig, t, tt => W.set(treatState(tt)), { ...JL(t), bloom: 0.2 });
      clearHead(ctx, true); eraseBelow(ctx, 1295, 1350); eraseSides(ctx, 90, inv(0.3, 0.8, z));
      if (kit.pass.cover) return;
      enter(ctx, t, tPreg - 0.12, () => { rrect(ctx, 524, 1196, 404, 80, 16, { fill: rgba('#070A11', 0.88), stroke: rgba(GOLD, 0.7), width: 2 }); mono(ctx, 'PATIENT', 546, 1247, { size: 30, track: 2, color: C.mute }); text(ctx, 'Pregnant', 546 + 166, 1252, { size: 46, weight: 800, fam: F.display, color: GOLD, track: -1, glow: 10 + 8 * sw(t, tPreg, tPreg + 0.5, 0.2) }); });
      const s = treatState(t), c = s.file.canal === 'D' ? W.pD : W.pM, a = c.at(-3.4), p = pv(W.lp(a.x, a.y, c.z + 0.4));
      tagIn(ctx, p[0], p[1], -500, 742 - p[1], 'HAND FILE', Math.min(sw(t, tRoot + 0.3, tWait - 0.3, 0.2) + sw(t, tWait + 0.3, T.b2 + 0.1, 0.2), 1), C.ink, 30);
      const q = pv(W.cu(W.cM, 3.6, 0, 0.4)); tagIn(ctx, q[0], q[1], -500, Math.min(70, 1250 - q[1]), 'IRRIGANT', sw(t, tHave + 0.5, T.b2 + 0.1, 0.3), WET, 30);
    },
  };

  // ---- b2: the same molar, treatment goes on while the three trimesters tick; "waiting": untreated root tip, the lesion grows.
  const tUrg = at('b2', 'urgent'), tAny = at('b2', 'any'), tTri = at('b2', 'trimester'), tWa = at('b2', 'waiting'), tCo = at('b2', 'complicate'), tTh = at('b2', 'things');
  const s2 = {
    id: 'any', t0: T.b2 - 0.25, t1: T.b3 + 0.25, accent: '#1FA89C',
    wait(t) { return { pulpM: 0, pulpD: 0, dam: false, lesion: 0.5 * ease.out3(inv(tWa - 0.2, tWa + 0.3, t)) + 1.7 * ease.io2(inv(tWa + 0.2, tTh + 0.5, t)) }; },
    draw(ctx, t) {
      const W = Mw(), mv = ease.io3(inv(tWa - 0.45, tWa + 0.35, t)), z = inv(this.t0, tWa, t), ap = W.cM.at(W.cM.uEnd);
      aimM(W, lerp(0, ap.x - 0.6, mv), lerp(-3.4, ap.y - 1.2, mv), lerp(lerp(540, 316, ease.io2(inv(this.t0, this.t0 + 0.7, t))), 500, mv), lerp(1060, 900, mv), lerp(lerp(40, 41.5, z), 76 + 3 * inv(tWa, this.t1, t), mv), { az: lerp(0.08, -0.06, z) + 0.1 * mv, el: lerp(0.14, 0.12, z) });
      const x = inv(tWa - 0.35, tWa - 0.05, t);
      if (x < 1) st.draw(ctx, W.rig, t, tt => W.set(treatState(tt)), { ...JL(t), bloom: 0.2 });
      if (x > 0) st.draw(ctx, W.rig, t + 0.001, tt => W.set(this.wait(tt)), { ...JL(t), bloom: 0.2, alpha: x });
      const out = 1 - prog(t, tWa - 0.4, 0.3);
      clearHead(ctx); eraseBelow(ctx, 1295, 1350); if (out > 0) eraseRight(ctx, 500, 610, out * prog(t, tUrg - 0.5, 0.6));
      if (out > 0) { ctx.save(); ctx.globalAlpha *= out;
        enter(ctx, t, tUrg - 0.1, () => mono(ctx, 'URGENT TREATMENT', 604, 632, { size: 30, color: C.teal }));
        [['1st', tUrg + 0.35], ['2nd', tAny - 0.22], ['3rd', tTri]].forEach(([n, tv], i) => enter(ctx, t, tv - 0.12, () => {
          const y = 652 + i * 122, pu = sw(t, tv, tv + 0.45, 0.15); panel(ctx, 600, y, 420, 106, { accent: C.teal }); if (pu > 0) rrect(ctx, 600, y, 420, 106, 18, { stroke: rgba(C.teal, 0.9 * pu), width: 4 });
          text(ctx, n, 626, y + 76, { size: 68, weight: 800, fam: F.display, color: GOLD, track: -2, glow: 10 }); text(ctx, 'trimester', 626 + 128, y + 72, { size: 38, weight: 700, fam: F.text, color: C.ink });
          const q = prog(t, tv + 0.05, 0.3, ease.outBack); if (q > 0) { kit.circle(ctx, 968, y + 53, 24 * q, { fill: rgba(C.teal, 0.22), stroke: C.teal, width: 3 }); kit.polyline(ctx, [[956, y + 54], [965, y + 64], [982, y + 43]], { color: C.teal, width: 5, p: q }); }
        }));
        ctx.restore(); }
      const L = this.wait(t).lesion; if (L > 0.3) { const c = pv(W.rimL.center(L)), e = pv(W.rimL.edge(L, 0.5)); tagIn(ctx, e[0], e[1], 90, 150, 'LESION GROWS', sw(t, tCo - 0.1, this.t1, 0.3), C.red, 30, 924); }
      const a = pv(W.cu(W.cM, W.cM.uEnd - 2.5, 0, 0.4)); tagIn(ctx, a[0], a[1], -190, 40, 'UNTREATED ROOT', sw(t, tWa + 0.1, this.t1, 0.3), C.ink, 30);
    },
  };

  // ---- b3: the dental film on a lit viewer; the 2004 study links it to low birth weight; a British cohort partly agrees.
  const t3 = { y: at('b3', '2004'), l: at('b3', 'linked'), x: at('b3', 'x-rays'), low: at('b3', 'low'), br: at('b3', 'british'), pt: at('b3', 'partly') };
  const plate3 = (ctx, t, x, y, w, h, col, title, num, l1, l2, ci, t0, tv) => enter(ctx, t, t0, () => {
    panel(ctx, x, y, w, h, { accent: col }); mono(ctx, title, x + 24, y + 46, { size: 30, track: 2, color: col });
    const q = t - tv; if (q < 0) return; hud.numeral(ctx, num, x + 22, y + 150, q, { size: 118, color: col }); const nw = measure(ctx, num, { size: 118, weight: 800, fam: F.display, track: -118 * 0.035 }), a = clamp(q * 5);
    text(ctx, l1, x + 22 + nw + 20, y + 106, { size: 32, weight: 700, fam: F.text, color: C.ink, alpha: a }); text(ctx, l2, x + 22 + nw + 20, y + 146, { size: 32, weight: 700, fam: F.text, color: C.ink, alpha: a });
    text(ctx, ci, x + 24, y + h - 20, { size: 30, weight: 600, fam: F.text, color: C.mute, alpha: a });
  });
  const s3 = {
    id: 'linked', t0: T.b3 - 0.25, t1: T.b4 + 0.25, accent: '#3A4FD8',
    draw(ctx, t) {
      const lit = prog(t, t3.x - 0.1, 0.35) * (0.85 + 0.15 * Math.sin(t * 5)), inn = prog(t, this.t0, 0.6, ease.out3), w = 584, x = 88, y = 616 + (1 - inn) * 30 + 3 * Math.sin(t * 0.8), h = w / Xw().scan.aspect;
      // the viewer box: housing, lit panel (comes up on "x-rays"), the film clipped onto it
      ctx.save(); ctx.globalAlpha *= inn;
      glow(ctx, x + w / 2, y + h / 2, w * 0.9, '#9FC4FF', 0.1 + 0.26 * lit);
      rrect(ctx, x - 30, y - 30, w + 60, h + 60, 22, { fill: '#0B1122', stroke: rgba('#FFFFFF', 0.22), width: 2, shadow: 40 });
      rrect(ctx, x - 14, y - 14, w + 28, h + 28, 10, { fill: rgba('#DCE9FF', 0.1 + 0.62 * lit) }); rrect(ctx, x - 14, y - 14, w + 28, h + 28, 10, { stroke: rgba('#FFFFFF', 0.25 + 0.5 * lit), width: 2 });
      sickFilm(ctx, x, y, w, { alpha: 0.96 });
      rrect(ctx, x + w / 2 - 70, y - 30, 140, 22, 6, { fill: '#C89A2E' }); rrect(ctx, x + w / 2 - 70, y - 30, 140, 9, 4, { fill: '#F0CB62' });
      ctx.restore();
      mono(ctx, 'DENTAL X-RAY', x - 30, y - 46, { size: 30, color: lit > 0.1 ? '#BFD6FF' : C.mute, alpha: inn });
      // the link, and what it was linked to
      const q = prog(t, t3.l - 0.05, 0.5, ease.io2), yy = y + h * 0.36, PX0 = 734;
      enter(ctx, t, t3.low - 0.25, () => { panel(ctx, PX0, yy - 130, 286, 268, { accent: GOLD }); mono(ctx, 'LINKED TO', PX0 + 22, yy - 80, { size: 30, track: 2, color: GOLD }); ['Low', 'birth', 'weight'].forEach((s, i) => text(ctx, s, PX0 + 22, yy - 14 + i * 58, { size: 58, weight: 800, fam: F.display, color: C.ink, track: -1.5, alpha: prog(t, t3.low - 0.08 + i * 0.16, 0.2) })); });
      if (q > 0) { line(ctx, x + w + 30, yy, lerp(x + w + 30, PX0, q), yy, { color: GOLD, width: 5, glow: 14, dash: [10, 7] }); kit.circle(ctx, x + w + 30, yy, 8, { fill: GOLD }); }
      plate3(ctx, t, 60, 1124, 470, 206, C.orange, '2004 JAMA STUDY', '2.27', 'case-control', 'odds ratio', '95% CI 1.11 to 4.66', t3.y - 0.3, t3.y + 0.05);
      plate3(ctx, t, 550, 1124, 470, 206, GOLD, 'BRITISH COHORT', '1.9', 'term births only', 'odds ratio', '95% CI 1.0 to 3.4', t3.br - 0.3, t3.br + 0.05);
    },
  };

  // ---- b4: the same film turns into the tissue it shows: caries into the pulp, a dead pulp, two lesions. The x-ray, or the reason?
  const t4 = { n: at('b4', 'neither'), c: at('b4', 'cause'), cu: at('b4', 'culprit'), wh: at('b4', 'whatever'), md: at('b4', 'made'), x: at('b4', 'x-ray'), ne: at('b4', 'necessary') };
  const s4 = {
    id: 'reason', t0: T.b4 - 0.25, t1: T.b5 + 0.1, accent: '#B8862A', fadeOut: 0.25,
    draw(ctx, t) {
      const S = Sw(), zz = ease.io2(inv(t4.cu - 0.3, t4.wh + 0.4, t)), ppm0 = 900 / (RG[2] - RG[0]), ppm = lerp(ppm0, 32, zz), cy = lerp((RG[1] + RG[3]) / 2, -4.5, zz), sy = lerp(936, 962, zz);
      const o = S.lp(0, 0), wipe = ease.io2(inv(t4.n - 0.1, t4.c + 0.5, t)), ex = lerp(60, 1100, wipe);
      // film (left of nothing: it is replaced from the left by the tissue)
      if (wipe < 1) { const w = 900 * (ppm / ppm0), h = w / Xw().scan.aspect, fx = 540 - w / 2, fy = sy - (RG[3] - cy) * ppm; clipX(ctx, ex, 1080, () => mount(ctx, fx, fy, w, h, () => sickFilm(ctx, fx, fy, w), 0.5)); }
      if (wipe > 0) { clipX(ctx, 0, ex, () => { st.aim(o.x, o.y + cy, 540, sy, ppm, { az: 0.1 * zz * Math.sin(t * 0.6), el: 0.04 * zz }); st.draw(ctx, S.rig, t, () => S.set({}), { ...JL(t), bloom: 0.18 }); });
        if (wipe < 1) { line(ctx, ex, 560, ex, 1300, { color: GOLD, width: 4, glow: 22 }); glow(ctx, ex, 930, 240, GOLD, 0.12); } }
      clearHead(ctx); eraseBelow(ctx, 1290, 1345);
      if (zz > 0.5) { st.aim(o.x, o.y + cy, 540, sy, ppm, { az: 0.1 * zz * Math.sin(t * 0.6), el: 0.04 * zz });
        const a = pv(S.lp(0.2, 5.4, 0.3)), b = pv(S.lp(0, 1.2, 0.3)), c = pv(S.L[1].center(LES));
        tagIn(ctx, a[0], a[1], -250, -50, 'CARIES', sw(t, t4.wh - 0.12, this.t1, 0.3), C.orange, 30);
        tagIn(ctx, b[0], b[1], 250, -30, 'DEAD PULP', sw(t, t4.md - 0.05, this.t1, 0.3), C.ink, 30);
        tagIn(ctx, c[0], c[1], 110, -90, 'INFECTION', sw(t, t4.x - 0.05, this.t1, 0.3), C.red, 30, 924); }
      const q1 = sw(t, t4.n - 0.15, t4.cu - 0.2, 0.25); if (q1 > 0) { ctx.save(); ctx.globalAlpha *= q1; rrect(ctx, 60, 1190, 560, 96, 18, { fill: rgba('#070A11', 0.9), stroke: rgba(GOLD, 0.6), width: 2 }); text(ctx, 'Link', 88, 1256, { size: 56, weight: 800, fam: F.display, color: C.ink, track: -1 }); text(ctx, '≠', 216, 1256, { size: 60, weight: 800, fam: F.display, color: GOLD, glow: 12 }); text(ctx, 'cause', 276, 1256, { size: 56, weight: 800, fam: F.display, color: GOLD, track: -1, alpha: prog(t, t4.c - 0.3, 0.25) }); ctx.restore(); }
    },
  };

  // ---- b5: the lab phantom of numbered slabs, the tube at its jaw, the dosimeter in the abdominal slab; a sliver of the yearly limit.
  const t5 = { f: at('b5', 'fetal'), d: at('b5', 'dose'), lab: at('b5', 'lab'), ph: at('b5', 'phantom'), sl: at('b5', 'sliver'), yr: at('b5', 'yearly'), li: at('b5', 'limit') };
  const s5 = {
    id: 'phantom', t0: T.b5 - 0.15, t1: T.b6 + 0.25, accent: '#1FA89C', fadeIn: 0.25,
    state(t) { return { lift: ease.io2(inv(t5.ph - 0.12, t5.ph + 0.45, t)), beam: ease.out3(inv(t5.d - 0.1, t5.d + 0.3, t)) * (0.75 + 0.25 * Math.sin(t * 9)) }; },
    draw(ctx, t) {
      const L = Lw(), z = inv(this.t0, this.t1, t), s = this.state(t);
      st.aim(PX, 0, 262, 1292, 13.5, { az: lerp(-0.3, -0.14, z), el: 0.25 });
      st.draw(ctx, L.rig, t, tt => L.set(this.state(tt)), { ...JL(t, { exposure: 0.8 }), bloom: 0.26 });
      fadeTop(ctx, 448, 560); eraseBelow(ctx, 1304, 1350);
      const d = st.project(...L.dos), j = st.project((PX + SLAB[JAW][0] + L.TX) / 2, JAWY + s.lift * LIFT, 2.2), ab = st.project(PX, (ABD + 0.5) * PITCH, SLAB[ABD][1]);
      { const pu = sw(t, t5.f - 0.05, t5.ph - 0.05, 0.2); if (pu > 0) { kit.circle(ctx, ab[0], ab[1], 54 + 8 * Math.sin(t * 7), { stroke: rgba(GOLD, 0.9 * pu), width: 4 }); glow(ctx, ab[0], ab[1], 120, GOLD, 0.16 * pu); } }
      tagIn(ctx, d[0], d[1], 40, 64, 'DOSIMETER', sw(t, t5.ph + 0.3, this.t1, 0.3), GOLD, 30, 540);
      tagIn(ctx, j[0], j[1], 30, -96, 'X-RAY BEAM', sw(t, t5.d, this.t1, 0.3), '#9CCBFF', 30);
      hud.badge(ctx, 560, 600, 'lab', { t, t0: t5.lab - 0.1, text: 'LAB PHANTOM' });
      // the dose card: the yearly public limit as a tall bar, the fetal dose as the slice at its foot (under 1% of the height)
      enter(ctx, t, t5.sl - 0.4, () => {
        const X = 556, Y = 890, Wd = 404, Hh = 440, bx = X + 30, bw = 70, by0 = Y + 56, by1 = Y + Hh - 34, bh = by1 - by0, gp = prog(t, t5.sl - 0.3, 0.5, ease.out3);
        panel(ctx, X, Y, Wd, Hh, { accent: GOLD });
        rrect(ctx, bx, by1 - bh * gp, bw, bh * gp, 8, { fill: rgba('#DCE6F7', 0.22 + 0.2 * sw(t, t5.yr - 0.05, t5.li + 0.6, 0.2)), stroke: rgba('#DCE6F7', 0.6), width: 2 });
        const hl = prog(t, t5.yr - 0.1, 0.25); text(ctx, '1 mSv', bx + bw + 22, by0 + 40, { size: 54, weight: 800, fam: F.display, color: C.ink, track: -1, alpha: 0.45 + 0.55 * hl }); text(ctx, 'yearly public', bx + bw + 22, by0 + 84, { size: 32, weight: 600, fam: F.text, color: C.ink, alpha: 0.45 + 0.55 * hl }); text(ctx, 'limit', bx + bw + 22, by0 + 122, { size: 32, weight: 600, fam: F.text, color: C.ink, alpha: 0.45 + 0.55 * hl });
        const q = t - t5.sl + 0.06; if (q >= 0) { line(ctx, bx - 8, by1 - 2, bx + bw + 8, by1 - 2, { color: GOLD, width: 3, glow: 16 }); line(ctx, bx + bw + 12, by1 - 2, bx + bw + 30, by1 - 2, { color: GOLD, width: 2, alpha: clamp(q * 4) });
          hud.numeral(ctx, '<1%', bx + bw + 34, by1 - 46, q, { size: 116, color: GOLD }); text(ctx, 'fetal dose', bx + bw + 38, by1 + 2, { size: 40, weight: 700, fam: F.text, color: C.ink, alpha: clamp(q * 4) }); }
      });
    },
  };

  // ---- b6: two groups of eight women (beads). One in each group delivered early: with dental treatment, and with none needed.
  const t6 = { y: at('b6', '2008'), one: at('b6', '1'), w: at('b6', 'women'), dl: at('b6', 'delivered'), ea: at('b6', 'early'), dn: at('b6', 'dental'), ne: at('b6', 'needed'), an: at('b6', 'analysis'), tr: at('b6', 'treatment'), no: at('b6', 'none') };
  const LIT6 = [5, 10];
  const s6 = {
    id: 'eight', t0: T.b6 - 0.25, t1: T.b7 + 0.1, accent: '#B8862A', fadeOut: 0.25,
    draw(ctx, t) {
      const G = B6(), z = inv(this.t0, this.t1, t);
      st.aim(0, 0, 540, 1050, 14.2, { az: lerp(-0.14, 0.12, z), el: 0.1 });
      st.draw(ctx, G.rig, t, tt => G.set(i => tt > t6.one + 0.1 + (i > 7 ? 0.25 : 0) && LIT6.includes(i), i => ease.outBack(inv(this.t0 + 0.1 + (i % 8) * 0.05 + (i > 7 ? 0.25 : 0), this.t0 + 0.5 + (i % 8) * 0.05 + (i > 7 ? 0.25 : 0), tt)), i => { const wv = (tt - t6.an - 0.05 - (i % 8) * 0.07) / 0.13, wave = 0.16 * Math.exp(-wv * wv); return wave + (LIT6.includes(i) ? 0.12 * sw(tt, t6.ea, t6.ea + 0.5, 0.15) + 0.04 * Math.sin(tt * 4) * (tt > t6.one ? 1 : 0) + 0.24 * sw(tt, i > 7 ? t6.no : t6.tr, (i > 7 ? t6.no : t6.tr) + 0.45, 0.14) : 0); }), { ...TL, envAngle: 1.2 + 2.6 * ease.io2(inv(t6.an - 0.2, t6.an + 0.9, t)), bloom: 0.34 });
      { const sx = lerp(60, 1020, inv(t6.an - 0.05, t6.an + 0.6, t)), a = sw(t, t6.an - 0.05, t6.an + 0.6, 0.15); if (a > 0) glow(ctx, sx, 1050, 260, '#BFD6FF', 0.1 * a); }
      clearHead(ctx);
      // the read-out
      enter(ctx, t, t6.y - 0.25, () => { panel(ctx, 60, 590, 960, 220, { accent: GOLD }); mono(ctx, t < t6.one - 0.06 ? 'PRETERM BIRTH' : 'PRETERM BIRTH · 2008 ANALYSIS', 92, 642, { size: 30, color: GOLD });
        const q = t - t6.one + 0.06; if (q < 0) { hud.numeral(ctx, '2008', 88, 776, t - t6.y + 0.06, { size: 132, color: C.ink }); text(ctx, 'analysis', 430, 776, { size: 60, weight: 800, fam: F.display, color: C.mute, track: -1.5, alpha: prog(t, at('b6', 'analysis') - 0.05, 0.25) }); } else { let x = 88; x += hud.numeral(ctx, '1', x, 776, q, { size: 140, color: GOLD }) || 70; text(ctx, 'in', x + 22, 776, { size: 84, weight: 800, fam: F.display, color: C.ink, track: -2, alpha: clamp(q * 5) }); hud.numeral(ctx, '8', x + 132, 776, t - at('b6', '8') + 0.06, { size: 140, color: GOLD });
          text(ctx, 'delivered early', 470, 742, { size: 54, weight: 800, fam: F.display, color: C.ink, track: -1.2, alpha: prog(t, t6.dl - 0.08, 0.3) }); text(ctx, 'in both groups', 470, 790, { size: 38, weight: 700, fam: F.text, color: C.ink, alpha: prog(t, t6.no - 0.05, 0.3) }); } });
      const lab = (i, s, tv) => { const p = st.project(G.pos(i)[0] - 2.6, G.pos(i)[1] + 5.2, 0), pu = sw(t, tv, tv + 0.6, 0.15); text(ctx, s, 80, p[1], { size: 36, weight: 800, fam: F.mono, color: pu > 0.05 ? GOLD : C.ink, track: 3, alpha: prog(t, this.t0 + 0.5, 0.4), glow: 14 * pu }); };
      lab(0, 'DENTAL TREATMENT', t6.dn); lab(8, 'NONE NEEDED', t6.ne);
      LIT6.forEach((i, k) => { const p = st.project(G.pos(i)[0], G.pos(i)[1] - 3.2, 0.4); tagIn(ctx, p[0], p[1] + 8, k ? 60 : -60, 60, 'EARLY BIRTH', sw(t, t6.ea - 0.1 + k * 0.2, this.t1, 0.3), GOLD, 30, 924); });
    },
  };

  // ---- b7: the sick molar gets its local anesthetic; major birth defects 4.8% vs 3.3%, P = .30; 43% endodontic; the tooth is filled.
  const t7 = { c: at('b7', 'cohort'), f: at('b7', 'found'), no: at('b7', 'no'), sg: at('b7', 'significant'), mj: at('b7', 'major'), df: at('b7', 'defects'), dn: at('b7', 'dental', 0), an: at('b7', 'anesthetic'), of: at('b7', 'often'), rt: at('b7', 'root') };
  const V7 = { x: 262, y: 1000, ppm: 33, wide: 8.3 };
  const s7 = {
    id: 'anesthetic', t0: T.b7 - 0.15, t1: T.b8 + 0.25, accent: '#2A5FD0', fadeIn: 0.25,
    draw(ctx, t) {
      const S = Sw(), D = Dw(), Y = Yw(), z = inv(this.t0, this.t1, t), o = S.lp(0, -3.4);
      // the shot opens wide enough for the whole cartridge syringe (barrel, finger grip, thumb ring), then pushes in on the needle tip
      const zk = ease.io3(inv(T.b7 + 0.3, t7.c + 0.5, t)), ppm = V7.wide * Math.pow(V7.ppm / V7.wide, zk) + 1.5 * z, cam = (q = o) => st.aim(q.x, q.y, V7.x, V7.y, ppm, { az: 0.06 * Math.sin(t * 0.5), el: 0.05 });
      const fx = ease.io2(inv(t7.rt - 0.1, t7.rt + 0.6, t));
      const far0 = st.camera.far; st.camera.far = 1600; st.camera.updateProjectionMatrix();   // the wide opening is farther away than the stage's default far plane
      cam(); if (fx < 1) st.draw(ctx, S.rig, t, () => S.set({}), { ...JL(t), bloom: 0.18 });
      if (fx > 0) { cam(D.lp(0, -3.4)); st.draw(ctx, D.rig, t + 0.001, () => D.set({}), { ...JL(t), bloom: 0.18, alpha: fx }); }
      eraseRight(ctx, 486, 540);                                              // keep the tissue to the left column
      cam(); const su = S.A.sulcus.reduce((a, b) => (b.x > a.x ? b : a)).clone(); su.y -= 1.3; su.x += 0.3;
      const sy = tt => ({ tip: su, ang: 1.16, back: lerp(34, 3.5, ease.io2(inv(this.t0, T.b7 + 0.35, tt))) * (1 - ease.io2(inv(T.b7 + 0.35, t7.c + 0.3, tt))) + 80 * ease.in2(inv(t7.of - 0.25, t7.of + 0.45, tt)), bleb: (0.5 * ease.out3(inv(t7.f, t7.f + 0.5, tt)) + 0.75 * ease.io2(inv(t7.dn, t7.an + 0.5, tt))) * (1 - inv(t7.of + 0.2, t7.rt, tt)) });
      st.draw(ctx, Y.rig, t + 0.002, tt => Y.set(sy(tt)), { ...ML, bloom: 0.24 });
      st.camera.far = far0; st.camera.updateProjectionMatrix();
      clearHead(ctx); eraseBelow(ctx, 1295, 1350);
      const sp = pv(su); tagIn(ctx, sp[0], sp[1], 96, 30, 'LOCAL ANESTHETIC', sw(t, t7.dn - 0.1, t7.of - 0.1, 0.25), '#BFE3FF', 30);
      const gpp = pv(D.lp(-2.6, -7, 0.4)); tagIn(ctx, gpp[0], gpp[1], 60, 130, 'ROOT FILLED', sw(t, t7.rt + 0.45, this.t1, 0.3), C.orange, 30);
      // "often for root canals": 43% of the treatments in the cohort were endodontic
      enter(ctx, t, t7.of - 0.14, () => { const X = 548, Y0 = 596, q = t - t7.of + 0.06, cp = pv(S.lp(2.5, -5.5, 0.4));
        line(ctx, X, Y0 + 150, cp[0], cp[1], { color: GOLD, width: 2.5, alpha: 0.85 }); kit.circle(ctx, cp[0], cp[1], 9, { stroke: GOLD, width: 3 });
        panel(ctx, X, Y0, 472, 172, { accent: GOLD });
        if (q >= 0) { hud.numeral(ctx, '43%', X + 24, Y0 + 132, q, { size: 124, color: GOLD }); const nw = measure(ctx, '43%', { size: 124, weight: 800, fam: F.display, track: -124 * 0.035 }); text(ctx, 'endodontic', X + 24 + nw + 16, Y0 + 132, { size: 34, weight: 800, fam: F.display, color: C.ink, track: -0.5, alpha: clamp(q * 5) }); } });
      // the result panel: two bars on one zero line, one scale (0 to 6%)
      enter(ctx, t, t7.f - 0.35, () => {
        const X = 548, Y0 = 890, Wd = 472, Hh = 440, hi = sw(t, t7.mj - 0.05, t7.df + 0.7, 0.2); panel(ctx, X, Y0, Wd, Hh, { accent: C.blue });
        text(ctx, 'Major birth defects', X + 26, Y0 + 50, { size: 38, weight: 800, fam: F.display, color: C.ink, track: -0.8, glow: 12 * hi });
        const row = (y, lab, val, frac, col, tv) => { mono(ctx, lab, X + 26, y, { size: 30, color: C.ink, track: 1.5 }); const q = t - tv; if (q < 0) return; hud.numeral(ctx, val, X + 24, y + 98, q, { size: 110, color: col }); text(ctx, '%', X + 24 + measure(ctx, val, { size: 110, weight: 800, fam: F.display, track: -3.9 }) + 12, y + 98, { size: 56, weight: 800, fam: F.display, color: col, alpha: clamp(q * 5) }); hud.meter(ctx, X + 26, y + 110, (Wd - 110) , 16, frac * ease.out3(clamp(q / 0.5)), col); };
        row(Y0 + 92, 'AFTER ANESTHETIC', '4.8', 4.8 / 6, C.blue, t7.f + 0.02); row(Y0 + 240, 'NO ANESTHETIC', '3.3', 3.3 / 6, '#DCE6F7', t7.no + 0.12);
        const qv = prog(t, t7.sg + 0.12, 0.3, ease.outBack); if (qv > 0) { ctx.save(); ctx.globalAlpha *= clamp(qv); rrect(ctx, X + 22, Y0 + Hh - 66, Wd - 96, 54, 10, { fill: rgba(GOLD, 0.12), stroke: GOLD, width: 2 }); text(ctx, 'P = .30', X + 38, Y0 + Hh - 27, { size: 38, weight: 800, fam: F.display, color: GOLD }); text(ctx, 'not significant', X + 176, Y0 + Hh - 28, { size: 30, weight: 700, fam: F.text, color: C.ink }); ctx.restore(); }
      });
      enter(ctx, t, t7.c + 0.45, () => mono(ctx, '2015 COHORT', 552, 866, { size: 30, color: C.blue, alpha: 1 - prog(t, t7.dn - 0.35, 0.25) }));
    },
  };

  // ---- b8a: 210 pregnancies in the anesthetic cohort; 112 of them in the first trimester.
  const t8 = { f: at('b8', 'first-trimester'), d: at('b8', 'data'), th: at('b8', 'thin'), n: at('b8', 'no'), tr: at('b8', 'trial'), rz: at('b8', 'randomized'), pr: at('b8', 'pregnancy') };
  const tReg = t8.n - 0.3;
  const s8 = {
    id: 'thin', t0: T.b8 - 0.25, t1: tReg + 0.3, accent: '#B8862A',
    draw(ctx, t) {
      const G = B8(), z = inv(this.t0, this.t1, t), tB = t8.d - 0.05;
      st.aim(0, 0, 498, 1050, lerp(13.5, 13.9, z), { az: lerp(-0.1, 0.08, z), el: 0.08 });
      // all 112 light in one quick row sweep that ends as the numeral lands: the grid never rests on another count
      st.draw(ctx, G.rig, t, tt => G.set(i => i < 112 && tt > tB - 0.24 + Math.floor(i / 21) * 0.04, i => ease.out3(inv(this.t0 + Math.floor(i / 21) * 0.03, this.t0 + 0.35 + Math.floor(i / 21) * 0.03, tt)), i => (i < 112 ? 0.16 * sw(tt, t8.th - 0.05, t8.th + 0.4, 0.14) : -0.12 * sw(tt, t8.th - 0.05, this.t1, 0.2))), { ...TL, bloom: 0.3 });
      clearHead(ctx);
      enter(ctx, t, tB - 0.3, () => { panel(ctx, 60, 590, 960, 210, { accent: GOLD }); mono(ctx, 'ANESTHETIC COHORT, 2015', 92, 642, { size: 30, color: GOLD });
        const q = t - tB; if (q >= 0) { hud.numeral(ctx, '112', 88, 772, q, { size: 136, color: GOLD }); const th = sw(t, t8.th - 0.05, this.t1, 0.2); text(ctx, 'of 210', 88 + 262, 772, { size: 72, weight: 800, fam: F.display, color: C.ink, track: -2, alpha: clamp(q * 5) }); text(ctx, 'in the first', 640, 728, { size: 44, weight: 700, fam: F.text, color: th > 0.05 ? GOLD : C.ink, alpha: clamp(q * 4), glow: 12 * th }); text(ctx, 'trimester', 640, 776, { size: 44, weight: 700, fam: F.text, color: th > 0.05 ? GOLD : C.ink, alpha: clamp(q * 4), glow: 12 * th }); } });
    },
  };
  // ---- b8b: the trial registry, searched: no randomized trial of root canals in pregnancy.
  const s8b = {
    id: 'registry', t0: tReg - 0.2, t1: T.b9 + 0.25, accent: '#B23A3A',
    draw(ctx, t) {
      hud.emptyRegistry(ctx, 90, 596, 900, 700, { t, t0: tReg, at: t8.rz + 0.1, query: 'root canal · pregnancy · randomized', columns: ['ID', 'DESIGN', 'WOMEN', 'YEAR'], count: '0', label: 'randomized trials found' });
    },
  };

  // ---- b9: ibuprofen. "limit": two of three tablets go back into the bottle (from 20 weeks); "avoid": the last one greys, the cap closes (after 30).
  const t9 = { i: at('b9', 'ibuprofen'), d: at('b9', 'different'), l: at('b9', 'limit'), ns: at('b9', 'nsaids'), t: at('b9', '20'), a: at('b9', 'avoid'), af: at('b9', 'after'), th: at('b9', '30') };
  const weekBar = (ctx, t, x, y, w, h, t20, t30, alpha = 1) => {
    ctx.save(); ctx.globalAlpha *= alpha; const X = wk => x + (wk / 40) * w, a20 = prog(t, t20, 0.4, ease.out3), a30 = prog(t, t30, 0.4, ease.out3);
    rrect(ctx, x, y, w, h, h / 2, { fill: rgba('#FFFFFF', 0.1) });
    if (a20 > 0) rrect(ctx, X(20), y, (X(30) - X(20)) * a20, h, 0, { fill: GOLD, shadow: 0 });
    if (a30 > 0) { ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.clip(); ctx.fillStyle = C.red; ctx.fillRect(X(30), y, (X(40) - X(30)) * a30, h); ctx.restore(); }
    for (const wk of [0, 10, 20, 30, 40]) { line(ctx, X(wk), y + h + 6, X(wk), y + h + 18, { color: rgba('#FFFFFF', 0.5), width: 2 }); mono(ctx, String(wk), X(wk), y + h + 46, { size: 30, track: 0, align: 'center', color: wk === 20 && a20 > 0 ? GOLD : wk === 30 && a30 > 0 ? C.red : C.mute }); }
    mono(ctx, 'WEEK OF PREGNANCY', x, y - 16, { size: 30 }); ctx.restore();
  };
  const s9 = {
    id: 'nsaid', t0: T.b9 - 0.25, t1: T.b10 + 0.25, accent: '#B8862A',
    state(t) {
      // a tablet rises from the tray, travels over the open mouth of the bottle and drops in
      const fly = (i, t0) => { const q = inv(t0, t0 + 0.8, t); if (q >= 1) return null; if (q <= 0) return { x: TABX[i], y: 5.6, rot: 0 }; const x = lerp(TABX[i], BOTX, ease.io2(inv(0, 0.68, q))), y = q < 0.55 ? lerp(5.6, 60, Math.sin((PI / 2) * (q / 0.55))) : lerp(60, 30, ease.in2(inv(0.68, 1, q))); return { x, y, rot: q * 2.6 }; };
      const g = ease.io2(inv(t9.a - 0.05, t9.a + 0.4, t)), capOpen = ease.io2(inv(t9.l - 0.75, t9.l - 0.1, t)) * (1 - ease.io2(inv(t9.a + 0.15, t9.a + 0.8, t)));
      return { cap: capOpen, tabs: [fly(0, t9.l + 0.42), fly(1, t9.l - 0.05), { x: TABX[2], y: 5.6, rot: 0, grey: g }] };
    },
    draw(ctx, t) {
      const P = Pw(), z = inv(this.t0, this.t1, t);
      st.aim(4 * MS, 0, 540, 990, lerp(6.1, 6.4, z) / MS, { az: lerp(0.16, -0.1, z), el: 0.3 });
      st.draw(ctx, P.rig, t, tt => P.set(this.state(tt)), { ...TL, exposure: 0.8, bloom: 0.22 });
      clearHead(ctx, true);
      const s = this.state(t), lp3 = st.project(TABX[2] * MS, 6 * MS, 4 * MS);
      if (s.tabs[2].grey > 0.02) { ctx.save(); ctx.globalAlpha *= s.tabs[2].grey; line(ctx, lp3[0] - 66, lp3[1] + 27, lp3[0] + 66, lp3[1] - 27, { color: C.red, width: 7, glow: 14 }); ctx.restore(); }
      weekBar(ctx, t, 84, 1070, 820, 18, t9.t - 0.1, t9.th - 0.1, prog(t, t9.d - 0.2, 0.4));
      weekPlate(ctx, 60, 1144, 470, 180, GOLD, 'FROM', '20', 'Limit NSAIDs', t, t9.t - 0.2, t9.t - 0.06);
      weekPlate(ctx, 550, 1144, 470, 180, C.red, 'AFTER', '30', 'Avoid NSAIDs', t, t9.th - 0.2, t9.th - 0.06);
    },
  };

  // ---- b10: the molar finished (gutta-percha, core), its film, and the two week plates.
  const tA = { tr: at('b10', 'treat'), to: at('b10', 'tooth'), x: at('b10', 'x-rays'), ch: at('b10', 'check'), w: at('b10', 'week'), p: at('b10', 'prescribing') };
  const s10 = {
    id: 'end', t0: T.b10 - 0.25, t1: K.duration + 0.1, accent: '#1FA89C', fadeOut: 0,
    draw(ctx, t) {
      const D = Dw(), z = ease.out3(inv(this.t0, this.t0 + 1.2, t)), o = D.lp(0, -3.2), X = Xw();
      st.aim(o.x, o.y, 262, 1000, lerp(31, 34, z) + 0.5 * inv(this.t0, this.t1, t) + 2.2 * ease.io2(inv(tA.p + 0.3, this.t1, t)), { az: 0.07 * Math.sin(t * 0.5) - 0.05, el: 0.05 });
      st.draw(ctx, D.rig, t, () => D.set({ lesion: 0 }), { ...JL(t), bloom: 0.18 + 0.1 * sw(t, tA.tr, tA.to + 0.4, 0.2) });
      eraseRight(ctx, 470, 524);
      clearHead(ctx, true); eraseBelow(ctx, 1295, 1350);
      const g = pv(D.lp(-2.7, -6.5, 0.4)); tagIn(ctx, g[0], g[1], -60, 130, 'TREATED', sw(t, tA.to - 0.1, this.t1 + 1, 0.3), C.teal, 30);
      // the film of the filled tooth
      const q = prog(t, at('b10', 'take') - 0.3, 0.6, ease.out3); if (q > 0) { const w = 330, h = w / X.scanF.aspect, x = lerp(1120, 590, q), y = 640; ctx.save(); ctx.globalAlpha *= clamp(q * 2); mount(ctx, x, y, w, h, () => X.scanF.draw(ctx, x, y, w, h, { r: 12, frame: false }), sw(t, tA.x, tA.x + 1.2, 0.3)); mono(ctx, 'X-RAYS AS NEEDED', x - 18, y - 38, { size: 30, track: 2, color: '#BFD6FF' }); ctx.restore(); }
      const last = sw(t, tA.p + 1.35, tA.p + 1.85, 0.15);
      weekPlate(ctx, 486, 1030, 444, 142, GOLD, 'FROM', '20', 'Limit NSAIDs', t, tA.ch - 0.25, tA.ch - 0.1, Math.max(sw(t, tA.w - 0.05, tA.w + 0.45, 0.15), last));
      weekPlate(ctx, 486, 1188, 444, 142, C.red, 'AFTER', '30', 'Avoid NSAIDs', t, tA.ch - 0.1, tA.ch + 0.05, Math.max(sw(t, tA.p - 0.05, tA.p + 0.6, 0.15), last));
    },
  };

  // ══════════════════════════════════════════════════════════════ cover: the molar under treatment above, the question below
  const cover = {
    t: 2.75, clean: true, text: { pillColor: C.teal, y: 1300, size: 150, subY: 1590 },
    draw(ctx) {
      const W = Mw();
      { const g = ctx.createRadialGradient(540, 640, 60, 540, 640, 1200); g.addColorStop(0, '#12224A'); g.addColorStop(0.55, '#0A1226'); g.addColorStop(1, '#05070B'); ctx.fillStyle = g; ctx.fillRect(0, 0, OW, 1920); }
      aimM(W, 0, -2.6, 540, 940, 42, { az: -0.16, el: 0.2 });
      const cm = W.tooth.parts.cap.material, e0 = cm.envMapIntensity; cm.envMapIntensity = 0.9;
      st.draw(ctx, W.rig, 2.75, () => W.set({ ...treatState(2.5), short: true }), { ...JL(2.75, { exposure: 1.0, key: 0.9, envIntensity: 0.8 }), bloom: 0.24 });
      cm.envMapIntensity = e0;
      eraseBelow(ctx, 1010, 1110);
    },
  };

  return { scenes: [s1, s2, s3, s4, s5, s6, s7, s8, s8b, s9, s10], cover };
}
