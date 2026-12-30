// Can ice-cold saline cut post-op pain?  kit3 version (dark stage, lit 3D objects, instrument panels).
// Colour code: ice blue + frosted barrel = cold saline, clear + gold hub = room temperature, red = inflamed tissue,
// dark brown = necrotic content (b2 only), gold = the time / verdict plates.
// Worlds (each built on first use):
//   hero   ONE lower molar in its bone block, cut open, clamp + blue dam behind the cut, flexible side-vented needle
//          on a frosted or clear syringe, canal liquids, necrotic content, gutta-percha, two periapical lesions.
//          Drawn once (b1, b8, b9, cover) or twice side by side (b2, b6, b7); sprites of it make the nine cards (b5).
//   intact the same molar before treatment: closed crown, pulp in place (inflamed b4, necrotic / vital b6), mirror handle for percussion
//   bench  the two syringes lying side by side (b3, b4)
//   pills  white bottle with a gold cap + a blister strip of white tablets (b9)
//   film   the periapical film at treatment (b8), 2D
// No faces or figures: patients are counts (hud panels), the operator is the pair of labelled / sleeved syringes.
export function build({ K, at, beats, kit }) {
  const { C, F, TAU, OW, clamp, lerp, inv, ease, prog, rgba, THREE } = kit;
  const { text, panel, rrect, line, glow, tag, sw, fadeTop, measure } = kit;
  const [teeth, tissue, tools, hud] = kit.need('teeth', 'tissue', 'tools', 'hud');
  const st = kit.stage(), B = K.B, PI = Math.PI, GOLD = C.yellow, ICE = '#69BEFF', ROOM = '#E7C53B', RED = C.red;
  const TL = { ...tissue.LIGHTS };
  const JL = (t, o = {}) => ({ ...TL, exposure: 0.74, envIntensity: 0.62, key: 0.62, rim: 1.5, envAngle: 0.9 + 0.55 * Math.sin(t * 0.7) + 0.3 * Math.sin(t * 0.13), ...o });
  const lazy = f => { let v; return () => (v ??= f()); };
  const mono = (ctx, s, x, y, o = {}) => text(ctx, s, x, y, { size: 30, weight: 700, fam: F.mono, color: C.mute, track: 3, ...o });
  const word = (ctx, s, x, y, size, color, o = {}) => text(ctx, s, x, y, { size, weight: 800, fam: F.display, color, track: -size * 0.025, ...o });
  const eraseBelow = (ctx, y0, y1) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'destination-out'; const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); ctx.fillStyle = g; ctx.fillRect(0, y0, OW, 1920 - y0); ctx.restore(); };
  const pv = v => st.project(v.x, v.y, v.z);
  const tagIn = (ctx, x, y, dx, dy, str, p, color, size = 30) => { if (p <= 0) return; const w = measure(ctx, str, { size, weight: 800, fam: F.mono, track: 3 }) + size * 1.2; let bx = x + dx; if (dx < 0) bx = clamp(bx, 60 + w, 1020); else bx = clamp(bx, 60, 1020 - w); tag(ctx, x, y, bx - x, dy, str, p, color, size); };
  // boxed mono tag at a fixed place, with a leader to the point it names
  const tagBox = (ctx, x, y, x0, yc, str, p, color, size = 30) => { if (p <= 0) return; const e = ease.out3(clamp(p)), w = measure(ctx, str, { size, weight: 800, fam: F.mono, track: 3 }) + size * 1.2, h = size * 1.9, ax = clamp(x, x0 + 24, x0 + w - 24), ay = yc + (y < yc ? -h / 2 : h / 2);
    ctx.save(); ctx.globalAlpha *= clamp(p * 2.5); kit.circle(ctx, x, y, 5 * e, { fill: color }); line(ctx, x, y, ax, ay, { color, width: 1.5, p: e, alpha: 0.85 });
    rrect(ctx, x0, yc - h / 2, w, h, 8, { fill: rgba('#0A0D14', 0.88), stroke: color, width: 2 }); text(ctx, str, x0 + size * 0.6, yc + size * 0.36, { size, weight: 800, fam: F.mono, color, track: 3, alpha: e }); ctx.restore(); };
  const enter = (ctx, t, t0, fn, out = 1) => { const p = prog(t, t0, 0.45, ease.out3) * out; if (p <= 0) return; ctx.save(); ctx.globalAlpha *= p; ctx.translate(0, (1 - p) * 26); fn(p); ctx.restore(); };
  const half = (ctx, side, fn) => { ctx.save(); ctx.beginPath(); if (side < 0) ctx.rect(0, 0, 536, 1920); else ctx.rect(544, 0, 536, 1920); ctx.clip(); fn(); ctx.restore(); };
  const clearHead = (ctx, y0 = 450, y1 = 620) => fadeTop(ctx, y0, y1);
  const clearHeadL = (ctx, xMax, y0 = 520, y1 = 660, r0 = 300, r1 = 400) => { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, xMax, 1920); ctx.clip(); fadeTop(ctx, y0, y1); ctx.restore(); ctx.save(); ctx.beginPath(); ctx.rect(xMax, 0, OW - xMax, 1920); ctx.clip(); fadeTop(ctx, r0, r1); ctx.restore(); };
  const seam = (ctx, a = 1) => line(ctx, 540, 640, 540, 1300, { color: rgba(GOLD, 0.5), width: 2, alpha: a });
  const polish = (jaw, list) => {
    const fm = jaw.face.material; fm.clearcoat = 0.6; fm.clearcoatRoughness = 0.2; fm.envMapIntensity = 0.85; fm.color.setScalar(0.8);
    for (const h of list) {
      const cm = h.parts.cap.material; cm.clearcoat = 0.65; cm.clearcoatRoughness = 0.14; cm.envMapIntensity = 0.85; cm.color.setScalar(0.9);
      const u = h.parts.body.material.userData.u; if (u && u.uDen) { u.uDen.value.set('#A58B62'); u.uEnCut.value.set('#B4AD97'); }
      for (const k of Object.keys(h.parts)) if (/^wall/.test(k)) { const m = h.parts[k].material; m.color.set('#66533A'); m.roughness = 0.5; m.clearcoat = 0.5; m.clearcoatRoughness = 0.3; m.envMapIntensity = 1.0; }
    }
  };
  // a text plate: dark instrument card with one or two lines
  const plate = (ctx, t, t0, x, y, w, h, col, lines, o = {}) => enter(ctx, t, t0, () => {
    panel(ctx, x, y, w, h, { accent: col });
    const L = Array.isArray(lines) ? lines : [lines], size = o.size || 52, lh = size * 1.12, y0 = y + h / 2 - ((L.length - 1) * lh) / 2 + size * 0.34;
    L.forEach((s, i) => word(ctx, s, o.align === 'left' ? x + 28 : x + w / 2, y0 + i * lh, i && o.size2 ? o.size2 : size, i && o.col2 ? o.col2 : col, { align: o.align === 'left' ? 'left' : 'center', glow: o.glow ?? 10 }));
  }, o.out ?? 1);
  // a 0..10 pain line drawn to scale: ticks, end numbers, a lit bar from zero to v
  const painLine = (ctx, x, y, w, v, col, p, o = {}) => {
    const hgt = o.h || 22, k = w / 10;
    rrect(ctx, x, y - hgt / 2, w, hgt, hgt / 2, { fill: rgba('#FFFFFF', 0.08), stroke: rgba('#FFFFFF', 0.16), width: 1.5 });
    for (let i = 0; i <= 10; i++) line(ctx, x + i * k, y + hgt / 2 + 6, x + i * k, y + hgt / 2 + (i % 5 ? 16 : 24), { color: rgba('#FFFFFF', i % 5 ? 0.3 : 0.6), width: 2 });
    mono(ctx, '0', x, y + hgt / 2 + 62, { size: 30, align: 'center', color: C.ink }); mono(ctx, '10', x + w, y + hgt / 2 + 62, { size: 30, align: 'center', color: C.ink });
    if (p > 0) { const bw = Math.max(hgt * 0.5, v * k * p); rrect(ctx, x, y - hgt / 2, bw, hgt, hgt / 2, { fill: col, shadow: 22, shadowColor: rgba(col, 0.8) }); rrect(ctx, x + 4, y - hgt / 2 + 3, Math.max(2, bw - 8), hgt * 0.28, hgt * 0.14, { fill: rgba('#FFFFFF', 0.4) });
      line(ctx, x + v * k * p, y - hgt / 2 - 14, x + v * k * p, y + hgt / 2 + 14, { color: '#FFFFFF', width: 3, glow: 10 }); }
  };

  // kit syringe, toned down: finger flange about 1.6 x the barrel, plunger rod thinner and grey instead of a blown-out white bar
  const tame = (h, R) => {
    const dimM = new THREE.MeshPhysicalMaterial({ color: '#7F8898', roughness: 0.55, clearcoat: 0.3, envMapIntensity: 0.5 }), pl = h.parts.plunger;
    h.group.traverse(m => { if (!m.isMesh) return; let inPl = false; for (let q = m.parent; q; q = q.parent) if (q === pl) inPl = true;
      if (inPl) { if (m.geometry.type === 'BoxGeometry') { m.material = dimM; m.scale.x = 0.5; } else if (m.material.color && m.material.color.getHex() > 0x909090) m.material = dimM; return; }
      m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox; if (b.max.x > R + 3 && b.max.y - b.min.y < 2.5) m.scale.set(0.56, 1, 0.56); });
  };
  // ══════════════════════════════════════════════════════════════ world: the hero molar
  const NIN = 1;                                              // mm of its own needle the syringe keeps (hidden in the hub)
  const Hw = lazy(() => {
    const rig = st.rig('hero');
    const tooth = teeth.mandMolar(rig, { view: 'cut', canals: 'shaped', restoration: false, pulp: false, shaped: { size: 0.45, taper: 0.07 }, capRes: 72 });
    const apY = Math.min(tooth.pt('apexM').y, tooth.pt('apexD').y);
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: -apY + 6.4, pad: 4, pxmm: 84, teeth: tissue.row([{ ext: tooth, crownW: 10.6 }], { center: 0 }) });
    polish(jaw, [tooth]);
    const g = tooth.group, loc = v => g.worldToLocal(v.clone());
    const cM = tooth.canals.find(c => c.name === 'M'), cD = tooth.canals.find(c => c.name === 'D');
    const TOPU = 0.02, necM = new THREE.MeshPhysicalMaterial({ color: '#3B2414', roughness: 0.8, clearcoat: 0.25, clearcoatRoughness: 0.5 });
    const kit1 = c => {
      const rad = u => c.radius(Math.max(0, u)), END = c.uEnd, pos = [0, 0, c.z];
      const cold = tools.canalLiquid(null, { parent: g, path: c, radius: rad, uApex: END - 0.1, level: 2, liquid: 'cold', pos });
      const clear = tools.canalLiquid(null, { parent: g, path: c, radius: rad, uApex: END - 0.1, level: 2, liquid: 'clear', liquidOptions: { body: 0.3, rim: 0.7, spec: 2.4 }, pos });
      const nec = tools.fill(null, { parent: g, path: c, radius: rad, uA: 0, uB: END - 0.15, material: necM, endA: 'rough', endB: 'rough', pos });
      const seal = tools.fill(null, { parent: g, path: c, radius: rad, uA: 0.25, uB: END - 0.04, material: 'sealer', endA: 'flat', endB: 'dome', shrink: 1.0, pos }); seal.group.scale.z = 0.6;
      const gp = tools.fill(null, { parent: g, path: c, radius: rad, uA: 0.25, uB: END - 0.9, material: 'gp', endA: 'flat', endB: 'dome', shrink: 0.74, pos: [0, 0, c.z + 0.2] });
      return { c, END, cold, clear, nec, seal, gp };
    };
    const KM = kit1(cM), KD = kit1(cD);
    const setC = (Kc, s = {}) => {
      Kc.cold.group.visible = s.cold != null && s.cold < Kc.END - 0.3; if (Kc.cold.group.visible) Kc.cold.update({ level: Math.max(TOPU, s.cold) });
      Kc.clear.group.visible = s.clear != null && s.clear < Kc.END - 0.3; if (Kc.clear.group.visible) Kc.clear.update({ level: Math.max(TOPU, s.clear) });
      Kc.nec.group.visible = s.nec != null && s.nec > 0.35; if (Kc.nec.group.visible) Kc.nec.update({ uB: s.nec });   // s.nec = how far down the content still reaches
      Kc.gp.group.visible = Kc.seal.group.visible = !!s.gp;
    };
    // dark content in the chamber
    const ch = loc(tooth.pt('chamber')), oM = cM.at(0), oD = cD.at(0);
    const cham = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), necM); cham.position.set(ch.x, Math.max(oM.y, oD.y) + 0.75, cM.z); g.add(cham);
    const chamW = Math.abs(oD.x - oM.x) / 2 + 0.75;
    // rubber dam and clamp: only the half behind the cut is kept
    const iso = new THREE.Group(); rig.add(iso);
    { const wc = tooth.pt([0, 0, 0]); iso.position.set(wc.x, wc.y, 0);
      const dam = tools.damSheet(null, { parent: iso, size: 30, hole: [5.1, 4.6], pos: [0, 2.6, 0], rot: [0.2, 0, 0], sag: 0.9 }), cl = tools.clamp3(null, { parent: iso, width: 9.4, pos: [0, 2.0, 0] });
      const pl = [new THREE.Plane(new THREE.Vector3(0, 0, -1), -0.06)];
      dam.group.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.clippingPlanes = pl; m.material.color.set('#2F74D0'); } });
      // the clamp: the half behind the cut is solid steel, the half that was in front of it (facial jaw, front of the bow) stays as a ghost
      const cs = new THREE.MeshStandardMaterial({ color: 0xdfe3ea, metalness: 0.75, roughness: 0.38, envMapIntensity: 2.0, clippingPlanes: pl, side: THREE.DoubleSide });
      const cg = new THREE.MeshPhysicalMaterial({ color: '#BCD2FF', metalness: 0.2, roughness: 0.25, transparent: true, opacity: 0.3, depthWrite: false, envMapIntensity: 1.6, clippingPlanes: [new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.06)] });
      const cl2 = tools.clamp3(null, { parent: iso, width: 9.4, pos: [0, 2.0, 0] });
      cl.group.traverse(m => { if (m.isMesh) m.material = cs; }); cl2.group.traverse(m => { if (m.isMesh) { m.material = cg; m.renderOrder = 6; } });
      for (const c of [cl, cl2]) { c.group.scale.set(0.84, 0.8, 1); c.group.position.y = 1.7; } }                 // the facial jaw would lie in front of the cut
    // the needle: a flexible 30-gauge tube that slides on a fixed track (the mesial canal, then out through the access)
    const top = loc(tooth.pt('top')), ax = ch.x, ty = top.y;
    const mkTrack = pts => { const cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], 0)), false, 'catmullrom', 0.5); cv.arcLengthDivisions = 300; return { cv, len: cv.getLength() }; };
    const up0 = [oM.x - oM.tx * 1.2, oM.y - oM.ty * 1.2];
    const TR = {
      right: mkTrack([[oM.x, oM.y], up0, [ax - 0.5, ty - 1.6], [ax + 0.3, ty + 0.5], [ax + 2.6, ty + 1.75], [ax + 7.5, ty + 2.1], [ax + 40, ty + 2.5]]),
      up: mkTrack([[oM.x, oM.y], up0, [ax - 0.5, ty - 1.2], [ax - 0.2, ty + 4], [ax + 1.2, ty + 12], [ax + 3.4, ty + 40]]),
    };
    const NL = 26, NS = 90, NC = 10, NR = 0.2, npos = new Float32Array((NS + 1) * (NC + 1) * 3), nidx = [];
    for (let i = 0; i < NS; i++) for (let k = 0; k < NC; k++) { const a = i * (NC + 1) + k, b = a + NC + 1; nidx.push(a, b, a + 1, b, b + 1, a + 1); }
    const ngeo = new THREE.BufferGeometry(); ngeo.setAttribute('position', new THREE.BufferAttribute(npos, 3)); ngeo.setIndex(nidx);
    const nsteel = tools.mat.steel(1.8, 0.2).clone(); nsteel.side = THREE.DoubleSide;
    const needle = new THREE.Mesh(ngeo, nsteel); needle.frustumCulled = false; needle.position.z = cM.z + 0.06; g.add(needle);
    const vent = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial({ color: '#05070B' })); vent.scale.set(0.07, 0.42, 0.12); needle.add(vent);
    const mkSyr = (liquid, hub, frost, R = 3.9) => { const G = new THREE.Group(); g.add(G); const h = tools.syringe(null, { parent: G, liquid, frost, level: 0.7, needleLen: NIN, needleD: 0.42, barrelR: R, barrelLen: 36, hubColor: hub }); tame(h, R); return { G, h }; };
    const SY = { cold: mkSyr('cold', '#3F86D8', 0.9), room: mkSyr('clear', ROOM, 0), blind: mkSyr('cold', '#8D96A6', 0.9, 3.3) };
    { const sl = SY.blind.sl = new THREE.Group(); SY.blind.G.add(sl);
      const navy = new THREE.MeshPhysicalMaterial({ color: '#16254E', roughness: 0.34, clearcoat: 0.9, clearcoatRoughness: 0.18, envMapIntensity: 1.4 }), gold = new THREE.MeshStandardMaterial({ color: '#D9A93A', metalness: 1, roughness: 0.25, envMapIntensity: 1.8 });
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(4.3, 4.3, 52, 64), navy); tube.position.y = NIN + 5.6 + 26; sl.add(tube);
      for (const y of [NIN + 6, NIN + 5.6 + 51.6]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(4.42, 4.42, 0.8, 64), gold); r.position.y = y; sl.add(r); } }
    const P = new Float32Array((NS + 1) * 2);
    const trackPt = (u, tr) => { if (u >= 0) { const p = cM.at(Math.min(u, cM.uEnd)); return [p.x, p.y]; } const p = tr.cv.getPointAt(Math.min(1, -u / tr.len)); return [p.x, p.y]; };
    const setNeedle = n => {
      needle.visible = !!n; SY.cold.G.visible = SY.room.G.visible = SY.blind.G.visible = false; if (!n) return;
      const tr = TR[n.mode || 'right'], len = n.len || NL;
      for (let i = 0; i <= NS; i++) { const p = trackPt(n.u - (i / NS) * len, tr); P[i * 2] = p[0]; P[i * 2 + 1] = p[1]; }
      for (let i = 0; i <= NS; i++) {
        const a = Math.max(0, i - 1), b = Math.min(NS, i + 1); let dx = P[b * 2] - P[a * 2], dy = P[b * 2 + 1] - P[a * 2 + 1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
        const r = NR * (i === 0 ? 0.45 : i === 1 ? 0.85 : 1);
        for (let k = 0; k <= NC; k++) { const an = (k / NC) * TAU, q = (i * (NC + 1) + k) * 3, c = Math.cos(an) * r; npos[q] = P[i * 2] - dy * c; npos[q + 1] = P[i * 2 + 1] + dx * c; npos[q + 2] = Math.sin(an) * r; }
      }
      ngeo.attributes.position.needsUpdate = true; ngeo.computeVertexNormals();
      { const i = 4, dx = P[(i + 1) * 2] - P[(i - 1) * 2], dy = P[(i + 1) * 2 + 1] - P[(i - 1) * 2 + 1]; vent.position.set(P[i * 2], P[i * 2 + 1], NR * 0.95); vent.rotation.z = Math.atan2(-dx, dy); }
      const S = SY[n.kind || 'cold'], i = NS - 3, dx = P[NS * 2] - P[i * 2], dy = P[NS * 2 + 1] - P[i * 2 + 1];
      S.G.visible = true; S.G.position.set(P[NS * 2], P[NS * 2 + 1], cM.z + 0.06); S.G.rotation.set(0, 0, Math.atan2(-dx, dy)); S.h.update({ level: n.level ?? 0.7 }); if (S.sl) S.sl.position.y = (1 - (n.sleeve ?? 1)) * 60;
    };
    // lesions: uneven rose tissue round both root tips; colour runs from calm rose to angry red
    const LES = [0, 1].map(r => tissue.lesion(rig, jaw, { tooth: 0, root: r, size: 0, style: 'tissue', color: '#C24A58', seed: 31 + r * 5 }));
    const cCalm = new THREE.Color('#B97880'), cHot = new THREE.Color('#C43642'), cc = new THREE.Color();
    const lp = (x, y, z = 0) => tooth.pt([x, y, z]);
    const apex = [loc(tooth.pt('apexM')), loc(tooth.pt('apexD'))];
    // s: { M, D: { cold, clear, nec (u where the content now starts), gp }, cham 0..1, needle: { u, mode, kind, level } | null, les: [rM, rD], hot 0..1, dam, tap: { lift, lean } | null }
    const set = (s = {}) => {
      setC(KM, s.M); setC(KD, s.D);
      const cq = s.cham || 0; cham.visible = cq > 0.02; cham.scale.set((chamW - 0.7) * (0.5 + 0.5 * cq), 0.62 * cq, 0.5 * cq);
      setNeedle(s.needle || null);
      const les = s.les || [0, 0], hot = clamp(s.hot ?? 0); cc.lerpColors(cCalm, cHot, hot);
      LES.forEach((L, i) => { L.update({ size: les[i] || 0 }); L.mesh.material.color.copy(cc); });
      iso.visible = s.dam !== false;
    };
    return { rig, tooth, jaw, cM, cD, set, lp, apex, top, WLn: cM.uWL - 2.4, ENDM: cM.uEnd, ENDD: cD.uEnd, cu: (c, u, dx = 0, z = 0.3) => { const p = c.at(u); return lp(p.x + dx, p.y, c.z + z); }, syr: k => SY[k].h };
  });
  const aimW = (W, lx, ly, sx, sy, ppm, o) => { const p = W.lp(lx, ly); st.aim(p.x, p.y, sx, sy, ppm, o); };
  const aimH = (lx, ly, sx, sy, ppm, o) => aimW(Hw(), lx, ly, sx, sy, ppm, o);
  const hotGlow = (ctx, H, t, hotM, hotD = hotM, R = 110) => { [hotM, hotD].forEach((h, i) => { if (h <= 0.02) return; const p = pv(H.lp(H.apex[i].x, H.apex[i].y - 0.9, 0.2)); glow(ctx, p[0], p[1], R, RED, (0.2 + 0.1 * Math.sin(t * 5.2 + i)) * h); }); };
  const NOUT = -15;                                           // needle parked above the crown
  const needleIn = (H, t, a, b) => lerp(NOUT, H.WLn, ease.io2(inv(a, b, t)));
  // both canals at one level (D slightly behind M): cold or clear
  const liq = (H, key, f, lag = 0.08) => { const lv = (END, q) => lerp(END + 0.2, 0, ease.io2(clamp(q))); return { M: { [key]: lv(H.ENDM, f) }, D: { [key]: lv(H.ENDD, f - lag) } }; };

  // ══════════════════════════════════════════════════════════════ world: the same molar before treatment (closed crown, pulp in place)
  const Nw = lazy(() => {
    const rig = st.rig('intact');
    const tooth = teeth.mandMolar(rig, { view: 'cut', pulp: 'inflamed', capRes: 72 });
    const apY = Math.min(tooth.pt('apexM').y, tooth.pt('apexD').y);
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: -apY + 6.4, pad: 4, pxmm: 84, teeth: tissue.row([{ ext: tooth, crownW: 10.6 }], { center: 0 }) });
    polish(jaw, [tooth]);
    const g = tooth.group, loc = v => g.worldToLocal(v.clone()), lp = (x, y, z = 0) => tooth.pt([x, y, z]);
    const pm = new Set(); for (const k of Object.keys(tooth.parts)) if (/^pulp/.test(k) && tooth.parts[k]) tooth.parts[k].traverse(m => { if (m.material && m.material.color) pm.add(m.material); });
    const P0 = [...pm].map(m => ({ m, c: m.color.clone(), e: m.emissive ? m.emissive.clone() : null, ei: m.emissiveIntensity }));
    const PC = { necrotic: '#4A3830', vital: '#D8727E' };
    const setPulp = k => { for (const p of P0) { if (k === 'inflamed' || !PC[k]) { p.m.color.copy(p.c); if (p.e) { p.m.emissive.copy(p.e); p.m.emissiveIntensity = p.ei; } } else { p.m.color.set(PC[k]); if (p.e) p.m.emissiveIntensity = 0; } } };
    const LES = [0, 1].map(r => tissue.lesion(rig, jaw, { tooth: 0, root: r, size: 0, style: 'tissue', color: '#C24A58', seed: 31 + r * 5 }));
    const cCalm = new THREE.Color('#B97880'), cHot = new THREE.Color('#D22C3A'), cc = new THREE.Color();
    // the butt of a mouth-mirror handle, for percussion
    const tapG = new THREE.Group(); rig.add(tapG);
    { const h = tools.mirror(null, { parent: tapG, d: 20, handleLen: 34, env: 1.7 }), e = h.anchor.end; h.group.position.set(-e.x, -e.y, -e.z); }
    const top = loc(tooth.pt('top')), apex = [loc(tooth.pt('apexM')), loc(tooth.pt('apexD'))], ch = loc(tooth.pt('chamber'));
    // s: { pulp: 'inflamed' | 'necrotic' | 'vital', les: [rM, rD], hot 0..1, tap: { x, lift, lean } | null }
    const set = (s = {}) => {
      setPulp(s.pulp || 'inflamed');
      const les = s.les || [0, 0]; cc.lerpColors(cCalm, cHot, clamp(s.hot ?? 0));
      LES.forEach((L, i) => { L.update({ size: les[i] || 0 }); L.mesh.material.color.copy(cc); });
      tapG.visible = !!s.tap; if (s.tap) { const c = lp(s.tap.x ?? 0, top.y + (s.tap.dy ?? 0) + (s.tap.lift || 0), 0); tapG.position.set(c.x, c.y, -0.4); tapG.rotation.set(0, 0, PI + (s.tap.lean || 0)); tapG.scale.setScalar(0.62); }
    };
    return { rig, tooth, jaw, set, lp, apex, top, ch };
  });

  // ══════════════════════════════════════════════════════════════ world: the two syringes on the bench
  const SL = 14, SBL = 34, SBR = 5;
  const Bw = lazy(() => {
    const rig = st.rig('bench');
    const mk = (liquid, hub, frost) => {
      const G = new THREE.Group(); rig.add(G); G.rotation.z = PI / 2;                          // needle tip at the origin pointing right, plunger to the left
      const h = tools.syringe(null, { parent: G, liquid, frost, level: 0.75, needleLen: SL, barrelR: SBR, barrelLen: SBL, hubColor: hub }); tame(h, SBR);
      const bead = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshPhysicalMaterial({ color: liquid === 'cold' ? '#A9D6FF' : '#DCEBFA', roughness: 0.04, clearcoat: 1, transparent: true, opacity: 0.82, envMapIntensity: 1.6 })); rig.add(bead);
      return { G, h, bead };
    };
    const cold = mk('cold', '#3F86D8', 0.92), room = mk('clear', ROOM, 0);
    // s: { cold: [x, y, level, bead r, bead drop], room: [...] }
    const set = (s = {}) => { for (const [k, o] of [['cold', cold], ['room', room]]) { const p = s[k]; o.G.visible = !!p; o.bead.visible = !!p && (p[3] || 0) > 0.03; if (!p) continue; o.G.position.set(p[0], p[1], 0); o.h.update({ level: p[2] ?? 0.75 });
      if (o.bead.visible) { const r = p[3], d = p[4] || 0; o.bead.position.set(p[0] + 0.25, p[1] - r * 0.85 - d, 0); o.bead.scale.set(r, r * (1 + 0.25 * clamp(d)), r); } } };
    return { rig, set, cold, room };
  });
  const beadAt = q => { const f = q - Math.floor(q); return q < 0 ? [0, 0] : [0.95 * ease.out2(clamp(f / 0.55)), f > 0.62 ? Math.pow((f - 0.62) / 0.38, 2) * 9 : 0]; };

  // ══════════════════════════════════════════════════════════════ world: usual pain control (b9): white bottle, gold cap, blister strip
  const Mw = lazy(() => {
    const rig = st.rig('pills'), G = new THREE.Group(); G.scale.setScalar(0.4); rig.add(G);                // the camera's far plane is 400 mm: keep it small and close
    const white = new THREE.MeshPhysicalMaterial({ color: '#E4E6E8', roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.3, envMapIntensity: 0.55 });
    const gold = new THREE.MeshStandardMaterial({ color: '#D9A93A', metalness: 1, roughness: 0.3, envMapIntensity: 1.6 });
    const foil = new THREE.MeshStandardMaterial({ color: '#AEB6C2', metalness: 1, roughness: 0.42, envMapIntensity: 1.3 });
    const tabM = new THREE.MeshPhysicalMaterial({ color: '#F1F1EE', roughness: 0.6, envMapIntensity: 0.5 });
    const bub = new THREE.MeshPhysicalMaterial({ color: '#DDE8F6', roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.22, envMapIntensity: 1.6, depthWrite: false });
    const V = (x, y) => new THREE.Vector2(x, y);
    const body = new THREE.Mesh(new THREE.LatheGeometry([V(0, 0), V(10.2, 0), V(11, 0.9), V(11, 29), V(10.4, 31), V(8.2, 33), V(7.6, 34), V(7.6, 36), V(0, 36)], 64), white); body.position.set(-15, 0, 0); G.add(body);
    const cap = new THREE.Mesh(new THREE.LatheGeometry([V(0, 35), V(8.9, 35), V(9.1, 35.4), V(9.1, 43.2), V(8.5, 44), V(0, 44)], 64), gold); cap.position.copy(body.position); G.add(cap);
    for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU, r = new THREE.Mesh(new THREE.BoxGeometry(0.5, 7, 0.5), gold); r.position.set(-15 + 9.2 * Math.cos(a), 39.4, 9.2 * Math.sin(a)); r.rotation.y = -a; G.add(r); }
    const bl = new THREE.Group(); bl.position.set(13, 21, 0); bl.rotation.set(-0.42, -0.25, 0.06); G.add(bl);
    { const sh = new THREE.Shape(), w = 12.5, hh = 21, rr = 2; sh.moveTo(-w + rr, -hh); sh.lineTo(w - rr, -hh); sh.quadraticCurveTo(w, -hh, w, -hh + rr); sh.lineTo(w, hh - rr); sh.quadraticCurveTo(w, hh, w - rr, hh); sh.lineTo(-w + rr, hh); sh.quadraticCurveTo(-w, hh, -w, hh - rr); sh.lineTo(-w, -hh + rr); sh.quadraticCurveTo(-w, -hh, -w + rr, -hh);
      bl.add(new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: false }), foil));
      for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) { const x = (c - 0.5) * 11.5, y = (r - 1.5) * 10;
        const tb = new THREE.Mesh(new THREE.CylinderGeometry(3.7, 3.7, 2.2, 40), tabM); tb.rotation.x = PI / 2; tb.position.set(x, y, 1.6); bl.add(tb);
        const bb = new THREE.Mesh(new THREE.SphereGeometry(4.6, 32, 16, 0, TAU, 0, PI / 2), bub); bb.rotation.x = PI / 2; bb.scale.set(1, 0.72, 1); bb.position.set(x, y, 0.5); bl.add(bb); } }
    return { rig };
  });

  // ══════════════════════════════════════════════════════════════ the film at treatment (b8): its own jaw, never drawn in 3D
  const Xw = lazy(() => {
    const rig = st.rig('xray');
    const jaw = tissue.jaw(rig, { arch: 'mandible', teeth: tissue.row(['premolar', { kind: 'molar', pulp: 'none', fill: true }, 'molar'], { center: 1 }), depth: 19, pad: 3 });
    const scan = tissue.scan(jaw, { mode: 'pa', region: [-9.2, -17.4, 9.2, 6.2], pxmm: 40 });
    return { jaw, scan };
  });

  // ══════════════════════════════════════════════════════════════ scenes
  const T = { b2: B.b2.t0, pain2: at('b2', 'painful') + 0.1, b3: B.b3.t0, b4: B.b4.t0, b5: B.b5.t0, b6: B.b6.t0, b7: B.b7.t0, b8: B.b8.t0, film: at('b8', 'periapical') + 0.1, b9: B.b9.t0 };
  const LES0 = [2.1, 1.85];
  const chip = (ctx, str, x, y, col, a = 1, o = {}) => { if (a <= 0) return 0; const size = o.size || 30, w = measure(ctx, str, { size, weight: 800, fam: F.mono, track: 3 }) + 40, h = size + 24, x0 = o.center ? x - w / 2 : x; rrect(ctx, x0, y, w, h, 10, { fill: rgba('#070A11', 0.92), stroke: col, width: 2, alpha: a }); mono(ctx, str, x0 + 20, y + h / 2 + size * 0.36, { size, weight: 800, color: col, alpha: a }); return w; };

  // ---- b1: the isolated molar, needle in the mesial canal, ice-blue saline rising. "ease": the red calms but stays. "about": About 1 day.
  const tEase = at('b1', 'ease') - 0.05, tAbout = at('b1', 'about') - 0.08;
  const s1 = {
    id: 'hook', t0: 0, t1: T.b2 + 0.25, accent: '#2A5FD0', fadeIn: 0,
    state(t) {
      const H = Hw(), f = inv(-2.2, 2.9, t), calm = ease.io2(inv(tEase, tEase + 1.0, t));
      return { ...liq(H, 'cold', f), needle: { u: H.WLn + 0.25 * Math.sin(t * 2.1), mode: 'right', kind: 'cold', level: lerp(0.8, 0.45, inv(-1, 4.3, t)) }, les: LES0.map(r => r * (1 - 0.1 * calm)), hot: 1 - 0.8 * calm, _calm: calm };
    },
    draw(ctx, t) {
      const H = Hw(), s = this.state(t), z = ease.io2(inv(0, T.b2, t));
      if (kit.pass.cover) {
        aimH(0, 0, 400, 640, 27.5, { az: -0.1, el: 0.08 });
        const p = pv(H.lp(0, H.apex[0].y - 1, 0)); glow(ctx, p[0], p[1], 420, ICE, 0.1);
        st.draw(ctx, H.rig, t, () => H.set({ ...liq(H, 'cold', 1.2), needle: { u: H.WLn, mode: 'right', kind: 'cold', level: 0.6, len: 23 }, les: LES0, hot: 0.9 }), { ...JL(t), envAngle: 1.5, bloom: 0.2 });
        hotGlow(ctx, H, t, 0.9, 0.9, 110); eraseBelow(ctx, 1150, 1200); return;
      }
      aimH(0, 0, lerp(390, 375, z), lerp(812, 800, z), lerp(29.5, 31.5, z), { az: lerp(-0.12, 0.08, z), el: 0.07 });
      st.draw(ctx, H.rig, t, tt => H.set(this.state(tt)), { ...JL(t), bloom: 0.2 });
      hotGlow(ctx, H, t, s.hot);
      clearHeadL(ctx, 660); eraseBelow(ctx, 1295, 1340);
      if (kit.pass.cover) return;
      const b = pv(H.lp(H.top.x + 17.5, H.top.y - 0.6, 0));
      tagBox(ctx, b[0], b[1], 660, 690, 'ICE-COLD SALINE', sw(t, at('b1', 'saline') - 0.3, T.b2, 0.35), ICE, 30);
      const a = pv(H.lp(H.apex[1].x + 1.2, H.apex[1].y - 0.6, 0.2));
      tagIn(ctx, a[0], a[1], 60, -150, s._calm > 0.5 ? 'CALMER' : 'INFLAMED', sw(t, 0.25, tAbout - 0.2, 0.3), s._calm > 0.5 ? '#E79AA2' : RED, 30);
      enter(ctx, t, tAbout - 0.25, () => {
        panel(ctx, 640, 850, 380, 200, { accent: GOLD });
        word(ctx, 'About', 668, 912, 46, C.ink);
        const q = t - tAbout; if (q >= 0) { const w1 = hud.numeral(ctx, '1', 668, 1024, q, { size: 124, color: GOLD }); word(ctx, 'day', 668 + w1 + 22, 1022, 96, GOLD, { alpha: clamp(q * 5), glow: 14 }); }
      });
    },
  };

  // ---- b2a: 302 molars, dealt 151 and 151.
  const tLarge = at('b2', 'large') - 0.1, tRand = at('b2', 'randomized') - 0.05;
  const s2a = {
    id: 'trial', t0: T.b2 - 0.25, t1: T.pain2 + 0.3, accent: '#2A5FD0',
    draw(ctx, t) {
      enter(ctx, t, tLarge - 0.3, () => {
        panel(ctx, 60, 590, 960, 180, { accent: GOLD });
        const q = t - tLarge; if (q >= 0) { const w1 = hud.numeral(ctx, '302', 96, 730, q, { size: 150, color: C.ink }); word(ctx, 'molars', 96 + w1 + 28, 726, 72, C.ink, { alpha: clamp(q * 5) }); }
        mono(ctx, 'RANDOMIZED', 990, 652, { align: 'right', size: 30, color: GOLD, alpha: prog(t, tRand, 0.3) });
      });
      hud.iconArray(ctx, 60, 792, 470, 520, { n: 151, of: 151 }, { t, t0: tLarge + 0.1, at: tLarge + 0.75, header: false, cols: 14, kind: 'molar', color: ICE, accent: ICE, title: '151 · ICE-COLD' });
      hud.iconArray(ctx, 550, 792, 470, 520, { n: 151, of: 151 }, { t, t0: tLarge + 0.25, at: tLarge + 1.05, header: false, cols: 14, kind: 'molar', color: 'natural', accent: ROOM, title: '151 · ROOM TEMP' });
    },
  };

  // ---- b2b: two of them, side by side. Dark necrotic content, rose tissue at the tips. "rinse": needles in, the content is flushed out.
  //           "ice-cold": the left canals fill ice blue. "room": the right ones fill clear.
  const tNec = at('b2', 'necrotic') - 0.08, tRinse = at('b2', 'rinse') - 0.1, tIce = at('b2', 'ice-cold') - 0.1, tRoom = at('b2', 'room') - 0.1;
  const V2 = { ppm: 27, cej: 884, xL: 268, xR: 812 };
  const s2b = {
    id: 'necrotic', t0: T.pain2 - 0.25, t1: T.b3 + 0.25, accent: '#7A4A2A',
    side(t, k) {
      const H = Hw(), fl = ease.io2(inv(tRinse - 0.05, tRinse + 0.7, t)), tf = k < 0 ? tIce : tRoom, f = inv(tf, tf + 0.8, t), key = k < 0 ? 'cold' : 'clear', L = t > tf ? liq(H, key, f) : { M: {}, D: {} };
      return { M: { ...L.M, nec: (1 - fl) * (H.ENDM - 0.15) }, D: { ...L.D, nec: (1 - fl) * (H.ENDD - 0.15) }, cham: 1 - ease.io2(inv(tRinse - 0.25, tRinse + 0.15, t)),
        needle: { u: needleIn(H, t, tNec + 0.45, tRinse - 0.1) + 0.2 * Math.sin(t * 2.3 + k), mode: 'up', kind: k < 0 ? 'cold' : 'room', level: lerp(0.8, 0.5, inv(tf, tf + 1, t)) }, les: LES0, hot: 0.9 };
    },
    draw(ctx, t) {
      const H = Hw(), up = (1 - ease.out3(inv(this.t0, this.t0 + 0.7, t))) * 420, z = inv(this.t0, this.t1, t), ppm = V2.ppm + 1.0 * z, o = dx => ({ az: 0.09 * Math.sin(t * 0.5) + dx, el: 0.06 });
      half(ctx, -1, () => { aimH(0, 0, V2.xL, V2.cej + up, ppm, o(0.03)); st.draw(ctx, H.rig, t, tt => H.set(this.side(tt, -1)), { ...JL(t), bloom: 0.2 }); hotGlow(ctx, H, t, 0.8, 0.8, 80); });
      half(ctx, 1, () => { aimH(0, 0, V2.xR, V2.cej + up * 1.15, ppm, o(-0.03)); st.draw(ctx, H.rig, t + 0.001, tt => H.set(this.side(tt, 1)), { ...JL(t), bloom: 0.2 }); hotGlow(ctx, H, t, 0.8, 0.8, 80); });
      clearHead(ctx, 596, 672); eraseBelow(ctx, 1300, 1345); seam(ctx, prog(t, this.t0 + 0.4, 0.4));
      const gone = 1 - prog(t, tRinse + 0.5, 0.4);
      plate(ctx, t, tNec, 330, 1040, 420, 110, '#C98A52', 'Necrotic pulp', { size: 54, out: gone });
      enter(ctx, t, tIce, () => { rrect(ctx, 128, 598, 280, 66, 14, { fill: rgba('#070A11', 0.9), stroke: ICE, width: 2 }); word(ctx, 'Ice-cold', 268, 647, 46, ICE, { align: 'center', glow: 12 }); });
      enter(ctx, t, tRoom, () => { rrect(ctx, 660, 598, 304, 66, 14, { fill: rgba('#070A11', 0.9), stroke: ROOM, width: 2 }); word(ctx, 'Room temp', 812, 647, 46, ROOM, { align: 'center', glow: 12 }); });
    },
  };

  // ---- b3: six hours later. Room temperature first: its pain line fills to 3.33, "3.3". "With": the ice-cold row; its line fills to 0.47, "0.5".
  const t33 = at('b3', 'three') - 0.08, tRT = at('b3', 'room') - 0.1, tWith = at('b3', 'With') - 0.15, t05 = at('b3', 'half') - 0.08, tPain3 = at('b3', 'later,') - 0.1;
  const s3 = {
    id: 'six', t0: T.b3 - 0.25, t1: T.b4 + 0.25, accent: '#B8862A',
    state(t) {
      const inn = ease.out3(inv(this.t0, this.t0 + 0.7, t)), c = ease.out3(inv(tWith, tWith + 0.7, t)), bR = beadAt((t - T.b3 - 0.15) / 0.8), bC = beadAt((t - tWith - 0.75) / 0.8);
      return { room: [lerp(40, 0, inn), 0.4 * Math.sin(t * 0.9), lerp(0.82, 0.5, inv(this.t0, this.t1, t)), bR[0], bR[1]], cold: c > 0 ? [lerp(70, 0, c), -23.75 + 0.4 * Math.sin(t * 0.9 + 2), lerp(0.82, 0.55, inv(tWith, this.t1, t)), bC[0], bC[1]] : null };
    },
    draw(ctx, t) {
      const W = Bw();
      st.aim(0, 0, 985, 665, 16, { az: 0.1 * Math.sin(t * 0.45), el: 0.1 });
      st.draw(ctx, W.rig, t, tt => W.set(this.state(tt)), { ...TL, bloom: 0.24 });
      clearHead(ctx, 470, 560);
      const row = (y, col, name, val, v, tIn, tVal, tName) => {
        enter(ctx, t, tIn, () => {
          panel(ctx, 60, y, 960, 200, { accent: col });
          mono(ctx, 'AVERAGE PAIN · 0 TO 10', 430, y + 54, { size: 30 });
          painLine(ctx, 430, y + 106, 500, v, col, ease.out3(inv(tVal, tVal + 0.6, t)));
          const q = t - tVal; if (q >= 0) hud.numeral(ctx, val, 92, y + 160, q, { size: 150, color: col });
        });
        chip(ctx, name, 60, y - 62, col, prog(t, tName, 0.3));
      };
      row(764, ROOM, 'ROOM TEMP', '3.3', 3.33, tPain3 + 0.35, t33, tRT);
      row(1128, ICE, 'ICE-COLD', '0.5', 0.47, tWith + 0.45, t05, tWith + 0.3);
    },
  };

  // ---- b4a: the operator knew which syringe was cold: both lie labelled on the bench.
  const tKnew = at('b4', 'knew') - 0.1, tSmall = at('b4', 'small') - 0.1, tPulp = at('b4', 'pulpitis') - 0.1, tHid = at('b4', 'hid') - 0.1, tFound = at('b4', 'found') - 0.1, tClear = at('b4', 'clear') - 0.15;
  const s4a = {
    id: 'knew', t0: T.b4 - 0.25, t1: tSmall + 0.3, accent: '#2A5FD0',
    state(t) { const inn = ease.out3(inv(this.t0, this.t0 + 0.7, t)), b = beadAt((t - T.b4 - 0.5) / 0.9); return { cold: [lerp(50, 0, inn), 0.3 * Math.sin(t * 1.3), lerp(0.8, 0.62, inv(this.t0, this.t1, t)), b[0], b[1]], room: [lerp(70, 0, inn), -13.8 + 0.3 * Math.sin(t * 1.3 + 2), 0.75] }; },
    draw(ctx, t) {
      const W = Bw();
      st.aim(0, 0, 985, 676, 15, { az: 0.08 * Math.sin(t * 0.5), el: 0.1 });
      st.draw(ctx, W.rig, t, tt => W.set(this.state(tt)), { ...TL, bloom: 0.24 });
      clearHead(ctx, 460, 560);
      chip(ctx, 'ICE-COLD SALINE', 96, 649, ICE, prog(t, T.b4 + 0.05, 0.3)); chip(ctx, 'ROOM TEMP SALINE', 96, 856, ROOM, prog(t, T.b4 + 0.25, 0.3));
      plate(ctx, t, tKnew, 60, 1030, 960, 230, RED, ['Operator knew', 'which rinse was cold'], { size: 84, size2: 46, col2: C.ink });
    },
  };
  // ---- b4b: the small trial. A molar with an inflamed pulp. "hid": it is open, cleaned and isolated, and the cold rinse arrives
  //           in a syringe whose barrel disappears under a navy sleeve. "found": 16 and 16, no clear difference.
  const V4 = { x: 300, cej: 930, ppm: 30 };
  const s4b = {
    id: 'blind', t0: tSmall - 0.2, t1: T.b5 + 0.25, accent: '#2A5FD0',
    hero(t) { const H = Hw(); return { ...(t > tHid + 0.55 ? liq(H, 'cold', inv(tHid + 0.6, tHid + 1.7, t)) : {}), needle: { u: needleIn(H, t, tHid - 0.05, tHid + 0.6) + 0.2 * Math.sin(t * 2.2), mode: 'right', kind: 'blind', sleeve: ease.io2(inv(tHid + 0.05, tHid + 0.7, t)), level: lerp(0.8, 0.5, inv(tHid + 0.6, this.t1, t)) }, les: [0, 0], hot: 0 }; },
    draw(ctx, t) {
      const x = inv(tHid - 0.15, tHid + 0.25, t), z = inv(this.t0, this.t1, t), o = { az: 0.07 * Math.sin(t * 0.6) + 0.04, el: 0.06 }, ppm = V4.ppm + 1.2 * z;
      if (x > 0) { const H = Hw(); aimW(H, 0, 0, V4.x, V4.cej, ppm, o); st.draw(ctx, H.rig, t, tt => H.set(this.hero(tt)), { ...JL(t), bloom: 0.2 }); }
      if (x < 1) { const N = Nw(); aimW(N, 0, 0, V4.x, V4.cej, ppm, o); st.draw(ctx, N.rig, t + 0.002, () => N.set({ pulp: 'inflamed' }), { ...JL(t), bloom: 0.2, alpha: 1 - x });
        const pp = pv(N.lp(N.ch.x, N.ch.y, 0.3)); glow(ctx, pp[0], pp[1], 130, RED, (0.26 + 0.12 * Math.sin(t * 6)) * (1 - x)); }
      clearHead(ctx, 452, 520); eraseBelow(ctx, 1295, 1340);
      const out2 = 1 - prog(t, tFound - 0.15, 0.3);
      plate(ctx, t, tPulp - 0.5, 590, 900, 430, 100, RED, 'Painful pulpitis', { size: 50, out: out2 });
      plate(ctx, t, tHid + 0.1, 590, 782, 430, 96, GOLD, 'Operator blinded', { size: 46 });
      if (t > tFound - 0.3) hud.compare(ctx, 60, 890, 960, 436, [{ label: 'Ice-cold', value: '16', sub: 'patients', color: ICE, at: tFound + 0.05 }, { label: 'Room temp', value: '16', sub: 'patients', color: ROOM, at: tFound + 0.2 }], { t, t0: tFound - 0.25, verdict: { text: 'No clear difference', color: GOLD, at: tClear } });
    },
  };

  // ---- b5: nine trials pooled. Nine cards (cold root tips beside room-temperature ones), then the 0..10 line: a gold bar 1.08 long.
  const tMeta = at('b5', 'meta-analysis') - 0.1, tOne = at('b5', 'one') - 0.08, tLess = at('b5', 'less') - 0.08, tNext = at('b5', 'next') - 0.1, tLow = at('b5', 'low') - 0.1, tAb5 = at('b5', 'about') - 0.1;
  let SPR = null;
  const sprites = ctx => {
    if (SPR) return SPR;
    const H = Hw(), W = 150, Hh = 116, m = ctx.getTransform(), k = m.a, mk = key => {
      const cv = new OffscreenCanvas(ctx.canvas.width, ctx.canvas.height), x = cv.getContext('2d'); x.setTransform(m);
      aimH(0, H.apex[0].y + 1.9, 540, 960, 26, { az: 0.06, el: 0.04 });
      st.draw(x, H.rig, 3.3, () => H.set({ ...liq(H, key, 1.2), les: [1.7, 1.5], hot: key === 'cold' ? 0.1 : 1, dam: false }), { ...JL(3.3), bloom: 0.12 });
      const o = new OffscreenCanvas(W * 2, Hh * 2); o.getContext('2d').drawImage(cv, (540 - W) * k + m.e, (960 - Hh) * k + m.f, W * 2 * k, Hh * 2 * k, 0, 0, W * 2, Hh * 2); return o;
    };
    return (SPR = { cold: mk('cold'), room: mk('clear'), W, Hh });
  };
  const s5 = {
    id: 'pooled', t0: T.b5 - 0.25, t1: T.b6 + 0.25, accent: '#B8862A',
    draw(ctx, t) {
      const S = sprites(ctx), CW = 312, CH = 128, GX = 12, GY = 10, X0 = 60, Y0 = 592;
      for (let i = 0; i < 9; i++) {
        const tc = T.b5 - 0.1 + i * 0.16, p = ease.outBack(inv(tc, tc + 0.42, t)); if (p <= 0) continue;
        const x = X0 + (i % 3) * (CW + GX), y = Y0 + Math.floor(i / 3) * (CH + GY) - (1 - p) * 40 + 2 * Math.sin(t * 1.3 + i);
        ctx.save(); ctx.globalAlpha *= clamp(p * 1.4);
        rrect(ctx, x, y, CW, CH, 16, { fill: '#0A1124', stroke: rgba('#FFFFFF', 0.16), width: 1.5, shadow: 18 });
        for (const [kk, key, col] of [[0, 'cold', ICE], [1, 'room', ROOM]]) { const sx = x + 5 + kk * (S.W + 2), sy = y + 6; ctx.save(); ctx.beginPath(); ctx.roundRect(sx, sy, S.W, S.Hh, 11); ctx.clip(); ctx.drawImage(S[key], sx, sy, S.W, S.Hh); ctx.restore(); rrect(ctx, sx + 1.5, sy + 1.5, S.W - 3, S.Hh - 3, 10, { stroke: col, width: 3 }); rrect(ctx, sx, sy + S.Hh - 12, S.W, 12, 5, { fill: col }); }
        ctx.restore();
      }
      { const q = t - tMeta; if (q >= 0) { const w1 = hud.numeral(ctx, '9', 64, 1092, q, { size: 116, color: GOLD }); word(ctx, 'trials', 64 + w1 + 22, 1088, 66, C.ink, { alpha: clamp(q * 5) });
          const a = clamp(q * 3 - 0.6); rrect(ctx, 452, 1050, 26, 26, 6, { fill: ICE, alpha: a }); mono(ctx, 'ICE-COLD', 490, 1074, { color: ICE, weight: 800, alpha: a }); rrect(ctx, 692, 1050, 26, 26, 6, { fill: ROOM, alpha: a }); mono(ctx, 'ROOM TEMP', 730, 1074, { color: ROOM, weight: 800, alpha: a }); } }
      enter(ctx, t, tAb5, () => {
        panel(ctx, 60, 1108, 960, 216, { accent: GOLD });
        mono(ctx, 'PAIN DIFFERENCE · 0 TO 10', 410, 1156, { size: 30 });
        // the full-width line, to scale: 85 px per point
        const X = 110, Wd = 850, Y = 1284, hg = 18, kk = Wd / 10, p = ease.out3(inv(tOne, tOne + 0.6, t));
        rrect(ctx, X, Y - hg / 2, Wd, hg, hg / 2, { fill: rgba('#FFFFFF', 0.08), stroke: rgba('#FFFFFF', 0.16), width: 1.5 });
        for (let i = 0; i <= 10; i++) line(ctx, X + i * kk, Y + hg / 2 + 5, X + i * kk, Y + hg / 2 + (i % 5 ? 13 : 20), { color: rgba('#FFFFFF', i % 5 ? 0.3 : 0.6), width: 2 });
        mono(ctx, '0', X - 26, Y + 11, { align: 'center', color: C.ink }); mono(ctx, '10', X + Wd + 32, Y + 11, { align: 'center', color: C.ink });
        if (p > 0) { const bw = Math.max(hg * 0.5, 1.08 * kk * p); rrect(ctx, X, Y - hg / 2, bw, hg, hg / 2, { fill: GOLD, shadow: 22, shadowColor: rgba(GOLD, 0.8) }); line(ctx, X + bw, Y - hg / 2 - 12, X + bw, Y + hg / 2 + 12, { color: '#FFFFFF', width: 3, glow: 10 }); }
        const q = t - tOne; if (q >= 0) { const w1 = hud.numeral(ctx, '1', 92, 1244, q, { size: 136, color: GOLD }); word(ctx, 'point', 92 + w1 + 20, 1186, 70, GOLD, { alpha: clamp(q * 5), glow: 12 }); const a = prog(t, tLess, 0.25); if (a > 0) word(ctx, 'less pain', 92 + w1 + 22, 1240, 46, C.ink, { alpha: a }); }
        chip(ctx, 'NEXT DAY', 410, 1180, C.ink, prog(t, tNext, 0.3));
        const a = prog(t, tLow, 0.3, ease.outBack); if (a > 0) { ctx.save(); ctx.globalAlpha *= clamp(a); rrect(ctx, 626, 1172, 308, 70, 12, { fill: rgba('#070A11', 0.94), stroke: C.orange, width: 3, shadow: 20, shadowColor: rgba(C.orange, 0.5) }); word(ctx, 'Low certainty', 780, 1223, 42, C.orange, { align: 'center', glow: 10 }); ctx.restore(); }
      });
    },
  };

  // ---- b6: two diagnoses. First the closed teeth: percussion with the butt of a mirror handle. Left (rose tissue at the tips) hurts,
  //          right does not. Then both opened, cleaned, isolated; the view dives to the root tips. The same cold rinse: left, the
  //          red calms, "Less pain"; right, nothing to change, "No clear difference".
  const tDia = at('b6', 'Diagnosis'), t22 = at('b6', '2022') - 0.1, tRev = at('b6', 'review') - 0.1, tLess6 = at('b6', 'less') - 0.08, tSym = at('b6', 'symptomatic') - 0.1, tBut = at('b6', 'but') - 0.1, tNot = at('b6', 'not') - 0.05, tNorm = at('b6', 'normal') - 0.1;
  const hit = (t, a) => { const q = t - a; return q < -0.3 ? 2.6 : q < 0 ? 2.6 * (1 - ease.in2(inv(-0.3, 0, q))) : q < 0.12 ? 0 : 1.7 * ease.out3(inv(0.12, 0.5, q)); };
  const s6 = {
    id: 'diagnosis', t0: T.b6 - 0.25, t1: T.b7 + 0.25, accent: '#B23A3A',
    tapL: tDia + 0.22, tapR: tDia + 0.66,
    nat(t, k) {
      const a = k < 0 ? this.tapL : this.tapR, fl = t > a ? Math.exp(-(t - a) * 2.4) : 0;
      return { pulp: k < 0 ? 'necrotic' : 'vital', les: k < 0 ? LES0.map(r => r * (1 + 0.08 * fl)) : [0, 0], hot: 0.35 + 0.65 * fl, tap: { x: k < 0 ? -2.3 : 2.3, lean: k < 0 ? 1.36 : -1.36, lift: hit(t, a), dy: 0.45 }, _fl: fl };
    },
    left(t) {
      const H = Hw(), calm = ease.io2(inv(tLess6 - 0.2, tLess6 + 0.8, t));
      return { ...(t > tRev + 0.3 ? liq(H, 'cold', inv(tRev + 0.35, tLess6 + 0.4, t)) : {}), needle: t > t22 + 0.1 ? { u: needleIn(H, t, t22 + 0.15, tRev + 0.4), mode: 'up', kind: 'cold', level: lerp(0.8, 0.5, inv(tRev, tLess6 + 0.5, t)) } : null, les: LES0.map(r => r * (1 - 0.1 * calm)), hot: 0.8 * (1 - 0.8 * calm) };
    },
    right(t) {
      const H = Hw();
      return { ...(t > tBut - 0.15 ? liq(H, 'cold', inv(tBut - 0.1, tNot + 0.8, t)) : {}), needle: t > tSym + 0.4 ? { u: needleIn(H, t, tSym + 0.5, tBut - 0.15), mode: 'up', kind: 'cold', level: lerp(0.8, 0.5, inv(tBut, tNot + 1, t)) } : null, les: [0, 0], hot: 0 };
    },
    draw(ctx, t) {
      const H = Hw(), x = inv(t22 - 0.45, t22 - 0.05, t), d = ease.io2(inv(t22 - 0.1, t22 + 0.75, t)), z = inv(this.t0, this.t1, t), sL = this.left(t);
      const ly = lerp(0, H.apex[0].y + 3.4, d), ppm = lerp(26, 46, d) + 1.5 * z, sy = 905, o = dx => ({ az: 0.08 * Math.sin(t * 0.5) + dx, el: 0.06 });
      for (const k of [-1, 1]) half(ctx, k, () => {
        const sx = k < 0 ? 268 : 812, tt0 = t + (k > 0 ? 0.001 : 0);
        if (x > 0) { aimW(H, 0, ly, sx, sy, ppm, o(-k * 0.03)); st.draw(ctx, H.rig, tt0, tt => H.set(k < 0 ? this.left(tt) : this.right(tt)), { ...JL(t), bloom: 0.2 }); if (k < 0) hotGlow(ctx, H, t, sL.hot * x, sL.hot * x, 100); }
        if (x < 1) { const N = Nw(), sN = this.nat(t, k); aimW(N, 0, ly, sx, sy, ppm, o(-k * 0.03)); st.draw(ctx, N.rig, tt0 + 0.002, tt => N.set(this.nat(tt, k)), { ...JL(t), bloom: 0.2, alpha: 1 - x }); if (k < 0) hotGlow(ctx, N, t, sN.hot * (1 - x), sN.hot * (1 - x), 70 + 70 * sN._fl); }
      });
      clearHead(ctx, 582 + 18 * d, 622 + 138 * d); eraseBelow(ctx, 1300, 1345); seam(ctx);
      const gone = 1 - prog(t, t22 - 0.45, 0.3);
      enter(ctx, t, this.tapL + 0.04, () => { rrect(ctx, 162, 1010, 212, 92, 16, { fill: rgba('#070A11', 0.9), stroke: RED, width: 2 }); word(ctx, 'Pain', 268, 1080, 68, RED, { align: 'center', glow: 16 }); }, gone);
      enter(ctx, t, this.tapR + 0.04, () => { rrect(ctx, 662, 1010, 300, 92, 16, { fill: rgba('#070A11', 0.9), stroke: C.teal, width: 2 }); word(ctx, 'No pain', 812, 1080, 68, C.teal, { align: 'center', glow: 12 }); }, gone);
      plate(ctx, t, tLess6, 100, 628, 336, 104, GOLD, 'Less pain', { size: 58 });
      plate(ctx, t, tNot, 612, 618, 400, 124, C.ink, ['No clear', 'difference'], { size: 46, col2: C.ink, glow: 4 });
      plate(ctx, t, tSym, 60, 1206, 440, 112, RED, ['Symptomatic', 'apical periodontitis'], { size: 38, col2: RED, glow: 6 });
      plate(ctx, t, tNorm, 562, 1206, 368, 112, C.teal, ['Normal', 'periapical tissue'], { size: 38, col2: C.teal, glow: 6 });
    },
  };

  // ---- b7: the root tips of the two groups, filled, hours to days later. At 6 to 24 h the room-temperature side is redder.
  //          "fade": both the same, 48 to 72 h.
  const tAny = at('b7', 'any') - 0.1, tFade = at('b7', 'fade') - 0.1, tDay = at('b7', 'day') - 0.1;
  const s7 = {
    id: 'fade', t0: T.b7 - 0.25, t1: T.b8 + 0.25, accent: '#2A5FD0',
    fade(t) { return ease.io2(inv(tFade, tFade + 1.0, t)); },
    left(t) { return { M: { gp: true }, D: { gp: true }, les: [1.3, 1.15], hot: 0.2, dam: false }; },
    right(t) { const f = this.fade(t), pu = 1 + 0.04 * Math.sin(t * 5) * (1 - f); return { M: { gp: true }, D: { gp: true }, les: [lerp(1.6, 1.3, f) * pu, lerp(1.42, 1.15, f) * pu], hot: lerp(1, 0.2, f), dam: false }; },
    draw(ctx, t) {
      const H = Hw(), z = inv(this.t0, this.t1, t), ppm = 50 + 2.5 * z, f = this.fade(t), ly = H.apex[0].y + 3.4, o = dx => ({ az: 0.08 * Math.sin(t * 0.6) + dx, el: 0.04 });
      half(ctx, -1, () => { aimH(0, ly, 268, 1010, ppm, o(0.03)); st.draw(ctx, H.rig, t, tt => H.set(this.left(tt)), { ...JL(t), bloom: 0.2 }); hotGlow(ctx, H, t, 0.2, 0.2, 110); });
      half(ctx, 1, () => { aimH(0, ly, 812, 1010, ppm, o(-0.03)); st.draw(ctx, H.rig, t + 0.001, tt => H.set(this.right(tt)), { ...JL(t), bloom: 0.2 }); hotGlow(ctx, H, t, lerp(1, 0.2, f), lerp(1, 0.2, f), 130); });
      clearHead(ctx, 600, 800); eraseBelow(ctx, 1290, 1340); seam(ctx);
      const early = t < tFade + 0.45, col = early ? RED : GOLD, tv = early ? this.t0 + 0.35 : tFade + 0.45;
      enter(ctx, t, this.t0 + 0.1, () => {
        panel(ctx, 190, 572, 700, 170, { accent: col });
        const q = t - tv; if (q >= 0) hud.numeral(ctx, early ? '6 to 24 h' : '48 to 72 h', 540, 700, q, { size: 112, color: col, align: 'center' });
      });
      enter(ctx, t, this.t0 + 0.3, () => { chip(ctx, 'ICE-COLD', 268, 772, ICE, 1, { center: true }); chip(ctx, 'ROOM TEMP', 812, 772, ROOM, 1, { center: true }); });
      plate(ctx, t, tAny, 600, 1196, 330, 96, RED, 'more pain', { size: 46, out: 1 - prog(t, tFade + 0.3, 0.4) });
      plate(ctx, t, tDay, 330, 1196, 420, 96, GOLD, 'no difference', { size: 46 });
    },
  };

  // ---- b8a: one root tip, filled: gutta-percha ending short of the foramen in a thin line of sealer; the lesion is still there.
  const s8a = {
    id: 'apex', t0: T.b8 - 0.25, t1: T.film + 0.3, accent: '#B8862A',
    draw(ctx, t) {
      const H = Hw(), z = inv(this.t0, this.t1, t), a = H.apex[0];
      aimH(a.x + 0.2, a.y + 1.3, 520, 940, lerp(104, 122, z), { az: lerp(0.14, -0.06, z), el: 0.05 });
      st.draw(ctx, H.rig, t, () => H.set({ M: { gp: true }, D: { gp: true }, les: [1.7, 0.9], hot: 0.55, dam: false }), { ...JL(t), bloom: 0.2 });
      clearHead(ctx); eraseBelow(ctx, 1290, 1340);
      const gpP = pv(H.cu(H.cM, H.ENDM - 3.2, 0, 0.5)), le = pv(H.lp(a.x + 0.9, a.y - 1.2, 0.3));
      tagIn(ctx, gpP[0], gpP[1], 150, -90, 'GUTTA-PERCHA', sw(t, T.b8 + 0.05, this.t1, 0.3), C.orange, 30);
      tagIn(ctx, le[0], le[1], 120, 96, 'LESION', sw(t, at('b8', 'rinse') - 0.1, this.t1, 0.3), RED, 30);
    },
  };
  // ---- b8b: the lightbox. Left: the film at treatment. Right, "Healed?": an empty dashed mount. "untested": Not tested.
  const tHeal = at('b8', 'healing') - 0.12, tUn = at('b8', 'untested') - 0.1;
  const s8b = {
    id: 'film', t0: T.film - 0.25, t1: T.b9 + 0.25, accent: '#3A4FD8',
    draw(ctx, t) {
      const X = Xw(), scan = X.scan, w = 380, h = w / scan.aspect, y = 668, xl = 84, xr = 528, inn = prog(t, this.t0, 0.55, ease.out3);
      const mount = (mx, fn) => { rrect(ctx, mx - 22, y - 22, w + 44, h + 44, 26, { fill: '#0A1124', stroke: rgba('#FFFFFF', 0.16), shadow: 40 }); fn();
        for (const [cx, cy] of [[mx - 22, y - 22], [mx + w + 22, y - 22], [mx - 22, y + h + 22], [mx + w + 22, y + h + 22]]) { rrect(ctx, cx - 16, cy - 16, 32, 32, 6, { fill: '#C89A2E' }); rrect(ctx, cx - 16, cy - 16, 32, 12, 4, { fill: '#F0CB62' }); } };
      glow(ctx, 520, y + h / 2, 620, '#3A5FD0', 0.1 * inn);
      ctx.save(); ctx.globalAlpha *= inn; ctx.translate(0, (1 - inn) * 30);
      mount(xl, () => scan.draw(ctx, xl, y, w, h, { r: 14, frame: false, lesions: [{ tooth: 1, root: 0, size: 2.0 }] }));
      mono(ctx, 'AT TREATMENT', xl + w / 2, y - 44, { size: 30, weight: 800, color: C.ink, align: 'center' });
      ctx.restore();
      const sl = prog(t, tHeal - 0.3, 0.6, ease.out3);
      if (sl > 0) { ctx.save(); ctx.globalAlpha *= clamp(sl * 2); ctx.translate((1 - sl) * 140, 0);
        mount(xr, () => { rrect(ctx, xr, y, w, h, 14, { fill: '#020306' }); ctx.save(); ctx.setLineDash([26, 18]); ctx.lineDashOffset = -t * 22; ctx.lineCap = 'butt'; ctx.strokeStyle = rgba(GOLD, 0.9); ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(xr + 22, y + 22, w - 44, h - 44, 10); ctx.stroke(); ctx.restore(); });
        const q = t - tHeal; if (q >= 0) hud.numeral(ctx, 'Healed?', xr + w / 2, y + h / 2 + 24, q, { size: 80, color: GOLD, align: 'center' });
        mono(ctx, 'FOLLOW-UP', xr + w / 2, y - 44, { size: 30, weight: 800, color: GOLD, align: 'center' });
        ctx.restore(); }
      enter(ctx, t, tUn, () => { const yy = y + h + 44; rrect(ctx, 230, yy, 580, 112, 20, { fill: rgba('#070A11', 0.94), stroke: GOLD, width: 3, shadow: 30, shadowColor: rgba(GOLD, 0.5) }); word(ctx, 'Not tested', 520, yy + 86, 92, GOLD, { align: 'center', glow: 18 }); });
    },
  };

  // ---- b9: the take-home. Cold final rinse into the molar that already hurts; the usual pain control stays beside it.
  const tCold9 = at('b9', 'cold') - 0.1, tAl = at('b9', 'already') - 0.1, tUs = at('b9', 'usual') - 0.12;
  const s9 = {
    id: 'home', t0: T.b9 - 0.25, t1: K.duration, accent: '#2A5FD0', fadeOut: 0,
    state(t) {
      const H = Hw(), calm = ease.io2(inv(tAl + 0.6, tAl + 2.2, t));
      return { ...liq(H, 'cold', inv(tCold9, tCold9 + 1.3, t)), needle: { u: needleIn(H, t, this.t0 - 0.2, tCold9) + 0.22 * Math.sin(t * 2.1), mode: 'right', kind: 'cold', level: lerp(0.8, 0.4, inv(tCold9, K.duration, t)) }, les: LES0.map(r => r * (1 - 0.1 * calm)), hot: 1 - 0.75 * calm };
    },
    draw(ctx, t) {
      const H = Hw(), s = this.state(t), z = inv(this.t0, this.t1, t);
      aimH(0, 0, 716, lerp(812, 804, z), lerp(30, 31, z), { az: lerp(0.1, -0.06, z), el: 0.07 });
      st.draw(ctx, H.rig, t, tt => H.set(this.state(tt)), { ...JL(t), bloom: 0.2 });
      hotGlow(ctx, H, t, s.hot, s.hot, 95);
      clearHeadL(ctx, 640); eraseBelow(ctx, 1295, 1340);
      const b9 = pv(H.lp(H.top.x + 6.2, H.top.y + 2.0, 0));
      const us = ease.out3(inv(tUs - 0.35, tUs + 0.25, t));
      if (us > 0.01) { const M = Mw(); ctx.save(); ctx.globalAlpha *= us; st.aim(0, 8, 222, 1050 + (1 - us) * 30, 11.5, { az: 0.2 + 0.14 * Math.sin(t * 0.7), el: 0.12 }); st.draw(ctx, M.rig, t, null, { ...TL, bloom: 0.2 }); ctx.restore(); }
      plate(ctx, t, tUs, 60, 760, 330, 112, GOLD, ['Usual', 'pain control'], { size: 40, col2: GOLD, glow: 6 });
      plate(ctx, t, tAl, 60, 610, 330, 112, RED, ['Already', 'hurts'], { size: 44, col2: RED, glow: 8 });
      tagBox(ctx, b9[0], b9[1], 640, 470, 'COLD FINAL RINSE', sw(t, tCold9, this.t1 + 1, 0.35), ICE, 30);
    },
  };

  // ══════════════════════════════════════════════════════════════ cover: the isolated molar being rinsed, headline below
  // the picture itself is drawn by scene s1 (see its kit.pass.cover branch), so it goes through the same layer as the film frames
  const cover = {
    t: 1.0, text: { pillColor: C.teal, y: 1340, size: 138, lines: ['Ice-cold rinse,', 'less pain?'], subY: 1596 },
    draw(ctx) { tagBox(ctx, 890, 372, 640, 500, 'ICE-COLD SALINE', 1, ICE, 36); },
  };

  return {
    scenes: [s1, s2a, s2b, s3, s4a, s4b, s5, s6, s7, s8a, s8b, s9], cover,
    chrome: { chapters: { b2: 'RANDOMIZED TRIAL', b3: 'RANDOMIZED TRIAL', b5: 'META-ANALYSIS', b6: 'REVIEW' } },
  };
}
