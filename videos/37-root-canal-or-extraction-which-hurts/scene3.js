// Which hurts more: root canal or extraction?  kit3 version (dark stage, lit 3D objects, instrument panels).
// Root canal is always on the left (gold), extraction on the right (red). Blood, bone, gum and gutta-percha keep their real colours.
// Worlds (each built on first use):
//   rc    open lower molar in bone: rubber dam, clamp, hand file in the mesial canal (b1, b8, cover)
//   ex    whole lower molar in bone, extraction forceps, the socket filling with blood (b1, b2, b4, b8, cover)
//   rf    root-filled, restored molar in bone (b2, b3)       ob   the same tooth being filled: gutta-percha, cone, heated plugger (b6)
//   sg    a molar cut into two halves over its socket: surgical extraction (b3)
//   oc    the clamped molar seen from above through the dam: access cavity and orifices (b4)
//   sk    the socket alone: blood clot, then bare bone (b5)
//   sv/pl the tooth that gets saved and the tooth that gets pulled (b7)
//   cr    a crown seating on the root-filled molar (b8)       xr   recall radiographs (b8, 2D)       ph   the phone (b2, b6)
export function build({ K, at, beats, kit }) {
  const { C, F, TAU, OW, clamp, lerp, inv, ease, prog, rgba, THREE, mulberry32 } = kit;
  const { text, panel, rrect, line, glow, tag, sw, fadeTop, measure, circle } = kit;
  const [teeth, tissue, tools, hud] = kit.need('teeth', 'tissue', 'tools', 'hud');
  const st = kit.stage(), B = K.B, PI = Math.PI, GOLD = C.yellow, RED = C.red, OUT = -42;
  const TL = { ...tissue.LIGHTS };
  const JL = (t, o = {}) => ({ ...TL, exposure: 0.74, envIntensity: 0.62, key: 0.62, rim: 1.5, envAngle: 0.9 + 0.55 * Math.sin(t * 0.7) + 0.05 * t, ...o });
  const lazy = f => { let v; return () => (v ??= f()); };
  const mono = (ctx, s, x, y, o = {}) => text(ctx, s, x, y, { size: 26, weight: 700, fam: F.mono, color: C.mute, track: 3, ...o });
  const eraseBelow = (ctx, y0, y1) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'destination-out'; const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); ctx.fillStyle = g; ctx.fillRect(0, y0, OW, 1920 - y0); ctx.restore(); };
  const pv = v => st.project(v.x, v.y, v.z);
  const tagIn = (ctx, x, y, dx, dy, str, p, color, size = 26) => { const w = measure(ctx, str, { size, weight: 800, fam: F.mono, track: 3 }) + size * 1.2; let bx = x + dx; if (dx < 0) bx = clamp(bx, 60 + w, 1020); else bx = clamp(bx, 60, 1020 - w); tag(ctx, x, y, bx - x, dy, str, p, color, size); };
  const enter = (ctx, t, t0, fn) => { const p = prog(t, t0, 0.5, ease.out3); if (p <= 0) return; ctx.save(); ctx.globalAlpha *= p; ctx.translate(0, (1 - p) * 26); fn(p); ctx.restore(); };
  const half = (ctx, side, fn) => { ctx.save(); ctx.beginPath(); if (side < 0) ctx.rect(0, 0, 536, 1920); else ctx.rect(544, 0, 536, 1920); ctx.clip(); fn(); ctx.restore(); };
  const polylineL = (ctx, pts, color, width = 2) => { ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); ctx.restore(); };
  const clipR = (ctx, x, y, w, h, fn) => { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); fn(); ctx.restore(); };
  const clearHead = (ctx, two) => fadeTop(ctx, two ? 520 : 450, two ? 660 : 620);
  // a name plate under a specimen (centred)
  const plate = (ctx, cx, y, str, col, a = 1, size = 30) => { if (a <= 0) return; const w = measure(ctx, str, { size, weight: 800, fam: F.mono, track: 3 }) + 44; ctx.save(); ctx.globalAlpha *= a; rrect(ctx, cx - w / 2, y, w, size + 30, 10, { fill: rgba('#070A11', 0.9), stroke: rgba(col, 0.8), width: 2 }); text(ctx, str, cx, y + size + 8, { size, weight: 800, fam: F.mono, color: col, track: 3, align: 'center' }); ctx.restore(); };
  const behind = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0.02);   // keeps what lies behind the cut face
  const clipBehind = g => g.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.clippingPlanes = [behind]; m.material.side = THREE.DoubleSide; } });
  const canalOf = (tooth, n) => tooth.canals.find(c => c.name === n) || tooth.canals[n === 'M' ? 0 : tooth.canals.length - 1];
  const polishFace = jaw => { const fm = jaw.face.material; fm.clearcoat = 0.6; fm.clearcoatRoughness = 0.2; fm.envMapIntensity = 0.85; fm.color.setScalar(0.8); };
  const polish = (jaw, list, dark = true) => {
    polishFace(jaw);
    for (const h of list) {
      const cm = h.parts.cap && h.parts.cap.material; if (cm) { cm.clearcoat = 0.65; cm.clearcoatRoughness = 0.14; cm.envMapIntensity = 0.85; cm.color.setScalar(0.9); }
      if (!dark) continue;
      const u = h.parts.body.material.userData.u; if (u && u.uDen) { u.uDen.value.set('#5E4A30'); u.uEnCut.value.set('#8D8672'); }
      for (const k of Object.keys(h.parts)) if (/^wall/.test(k)) { const m = h.parts[k].material; m.color.set('#5E4A30'); m.roughness = 0.5; m.clearcoat = 0.5; m.clearcoatRoughness = 0.3; m.envMapIntensity = 1.0; }
    }
  };
  const steel = () => tools.mat.steel(1.8, 0.2);
  // a tube swept along a curve with an elliptical section: rad(u) -> [along the curve's normal, along its binormal]
  const sweep = (P, rad, mat, N = 56, Cn = 20) => {
    const curve = new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(...p))), fr = curve.computeFrenetFrames(N, false), pos = [], idx = [];
    for (let i = 0; i <= N; i++) { const u = i / N, p = curve.getPointAt(u), [rn, rb] = rad(u), n = fr.normals[i], b = fr.binormals[i]; for (let k = 0; k <= Cn; k++) { const a = (k / Cn) * TAU, cn = Math.cos(a) * rn, cb = Math.sin(a) * rb; pos.push(p.x + cn * n.x + cb * b.x, p.y + cn * n.y + cb * b.y, p.z + cn * n.z + cb * b.z); } }
    for (let i = 0; i < N; i++) for (let k = 0; k < Cn; k++) { const a = i * (Cn + 1) + k, b = a + Cn + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); mat.side = THREE.DoubleSide; return m;
  };
  // extraction forceps for a lower molar: two beaks (facial in front, lingual behind the crown), hinge pin above the crown, handles leaving to the upper right.
  // Origin = the grip point at the neck of the tooth. The whole instrument is turned a little about the vertical so both beaks show.
  const HY = 9.0;
  const mkForceps = parent => {
    const g = new THREE.Group(), yg = new THREE.Group(); g.add(yg); yg.rotation.y = -0.52; parent.add(g);
    const m = new THREE.MeshStandardMaterial({ color: '#C2C8D2', metalness: 1, roughness: 0.3, envMapIntensity: 1.8 }), hm = new THREE.MeshStandardMaterial({ color: '#B4BAC5', metalness: 0.55, roughness: 0.46, envMapIntensity: 1.5, emissive: '#39404E', emissiveIntensity: 0.55 }), dk = new THREE.MeshStandardMaterial({ color: '#39404C', metalness: 1, roughness: 0.42, envMapIntensity: 1.2 });
    const arms = [1, -1].map(s => {
      const a = new THREE.Group(); a.position.set(0, HY, 0); yg.add(a);
      const beak = sweep([[0, 0, s * 0.8], [0, -1.8, s * 3.2], [0, -4.2, s * 5.5], [0, -6.8, s * 5.95], [0, -9.6, s * 5.2], [0, -11.5, s * 4.15]], u => [lerp(1.15, 0.36, u), lerp(1.45, 2.05, Math.min(1, u * 2.5)) * (u > 0.7 ? lerp(1, 0.28, (u - 0.7) / 0.3) : 1)], m);
      const handle = sweep([[0, 0, -s * 0.8], [2.4, 1.0, -s * 1.4], [7, 2.8, -s * 2.6], [18, 7, -s * 4.4], [36, 13, -s * 5.6], [70, 22, -s * 6]], u => { const r = lerp(1.35, 2.1, Math.min(1, u * 3)); return [r, r * 0.9]; }, hm);
      a.add(beak, handle); return a;
    });
    const joint = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 3.1, 40), hm); joint.rotation.x = PI / 2; joint.position.set(0, HY, 0); yg.add(joint);
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 3.7, 24), dk); pin.rotation.x = PI / 2; pin.position.set(0, HY, 0); yg.add(pin);
    return { g, set(open) { arms.forEach((a, i) => { a.rotation.x = -(i ? -1 : 1) * (open || 0) * 0.24; }); } };
  };
  // a sheet of liquid seen through the socket: grid with a shaped top edge that rolls back, so the top catches the light. top(x) = height of the edge.
  const sheet = (W, top, mat, rows = [[-20, 0, 0], [-0.5, 0, 1], [-0.15, -0.06, 1], [0, -0.2, 1]]) => {
    const N = 48, pos = [], idx = [], R = rows.length;
    for (let i = 0; i <= N; i++) { const x = -W / 2 + (W * i) / N; for (const [dy, z, k] of rows) pos.push(x, dy + k * top(x), z); }
    for (let i = 0; i < N; i++) for (let j = 0; j < R - 1; j++) { const a = i * R + j, b = a + R; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); mat.side = THREE.DoubleSide; return new THREE.Mesh(g, mat);
  };
  // the socket behind a tooth: a shaded wall, so an empty socket is a dark hollow and not a hole in the picture; blood (lit, glossy, with a meniscus) that rises in it
  const socketTex = () => { const cv = new OffscreenCanvas(256, 512), x = cv.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#4A2422'); gr.addColorStop(0.5, '#2C1316'); gr.addColorStop(1, '#14080C'); x.fillStyle = gr; x.fillRect(0, 0, 256, 512); return cv; };
  const mkSocket = (jaw, x0, y0 = 0) => {
    const tx = new THREE.CanvasTexture(socketTex()); tx.colorSpace = THREE.SRGBColorSpace;
    const back = new THREE.Mesh(new THREE.PlaneGeometry(13.4, 19), new THREE.MeshBasicMaterial({ map: tx })); back.position.set(x0, y0 - 9.5, -0.9); jaw.group.add(back);
    const blood = sheet(13.4, x => 0.42 * clamp(Math.abs(Math.abs(x) - 3.3) / 2.1) ** 2, new THREE.MeshPhysicalMaterial({ color: '#7E0A10', roughness: 0.3, clearcoat: 0.3, clearcoatRoughness: 0.2, envMapIntensity: 0.16, emissive: '#3A0306', emissiveIntensity: 0.7 })); jaw.group.add(blood);
    // top = height of the blood surface in mm from the CEJ, or null (none)
    return { back, blood, set(top) { blood.visible = top != null; if (top != null) blood.position.set(x0, y0 + top, -0.2); } };
  };
  const cutZof = tooth => tooth.parts.cap.geometry.attributes.position.getZ(0) + 0.004;
  // the coronal restoration of a root-filled molar: a lit composite core that fills the access cavity from the orifices up. Built open (restoration: false), the core sits
  // just behind the cut face, so the painted section masks it to the access outline.
  const mkCore = (tooth, yT = 5.75) => {
    const yB = Math.min(...tooth.canals.map(c => c.at(0).y)) - 0.55, s = new THREE.Shape(); s.moveTo(-3.6, yB); s.lineTo(3.6, yB); s.lineTo(3.6, yT); s.quadraticCurveTo(0, yT - 1.0, -3.6, yT); s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: 3.4, bevelEnabled: false, curveSegments: 24 }); geo.translate(0, 0, -3.4);
    const core = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: '#DCCFAC', roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.3, envMapIntensity: 0.6 })); core.position.z = cutZof(tooth) - 0.03; tooth.group.add(core); return core;
  };

  // ══════════════════════════════════════════════════════════════ world: root canal in progress
  const mkRC = (name, caries) => lazy(() => {
    const rig = st.rig(name);
    const tooth = teeth.mandMolar(rig, { view: 'cut', canals: 'shaped', restoration: false, pulp: false, shaped: { size: 0.42, taper: 0.06 }, capRes: 80, ...(caries ? { caries } : {}) });
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: 21, pad: 4.2, pxmm: 84, teeth: tissue.row([{ ext: tooth }], { center: 0 }) });
    polish(jaw, [tooth]);
    const g = tooth.group, cM = canalOf(tooth, 'M');
    const file = tools.kFile(null, { parent: g, size: 25, len: 25, path: cM, uTip: 8, stop: 21, pos: [0, 0, cM.z + 0.15], env: 1.8 });
    const dam = tools.damSheet(null, { parent: g, size: 40, hole: [4.7, 4.4], pos: [0, 1.0, 0], folds: 0.25, sag: 1.6 }); clipBehind(dam.group); dam.group.traverse(m => { if (m.isMesh) { m.material.color.set('#2460CC'); m.material.roughness = 0.75; m.material.sheen = 0.1; m.material.emissive = new THREE.Color('#0E3A9A'); m.material.emissiveIntensity = 0.3; } });
    const cl = tools.clamp3(null, { parent: g, width: 9.4, pos: [0.4, 1.55, 0], env: 1.4 }); clipBehind(cl.group); cl.group.traverse(m => { if (m.isMesh) { m.material.color.set('#C6CCD6'); m.material.metalness = 1; m.material.roughness = 0.34; m.material.envMapIntensity = 1.9; } });
    const lp = (x, y, z = 0) => tooth.pt([x, y, z]);
    // s: { u (file tip, mm from the orifice), rot }
    const set = (s = {}) => { file.group.visible = s.u != null && s.u > OUT + 1; if (file.group.visible) file.update({ path: cM, uTip: s.u, rot: s.rot || 0 }); };
    return { rig, tooth, jaw, cM, set, lp, file };
  });
  const RCw = mkRC('rc'), RC8w = mkRC('rc8', { at: 'occlusal', size: 4.4, cavity: true });

  // ══════════════════════════════════════════════════════════════ world: extraction
  const mkEX = (name, caries) => lazy(() => {
    const rig = st.rig(name);
    const tooth = teeth.mandMolar(rig, { view: 'whole', ...(caries ? { caries } : {}) });
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: 21, pad: 4.2, pxmm: 84, teeth: tissue.row([{ ext: tooth }], { center: 0 }) });
    polishFace(jaw);
    const home = tooth.group.position.clone(), sock = mkSocket(jaw, home.x, home.y), fc = mkForceps(jaw.group);
    const lp = (x, y, z = 0) => jaw.pt(home.x + x, home.y + y, z);
    // s: { lift mm, tilt rad, grip: mm the forceps are above the neck | null (no forceps), side: mm they are to the right, open 0..1 }. Blood follows the lift.
    const set = (s = {}) => {
      const L = s.lift || 0, a = s.tilt || 0; tooth.group.position.set(home.x + a * 6, home.y + L, home.z); tooth.group.rotation.z = a;
      fc.g.visible = s.grip != null; if (fc.g.visible) { fc.g.position.set(home.x + a * 6 - Math.sin(a) * 1.2 + (s.side || 0), home.y + L + 1.2 + s.grip, home.z); fc.g.rotation.z = a; fc.set(s.open || 0); }
      sock.set(L > 0.25 ? Math.min(-2.3, -15.2 + 2.7 * L) : null);
    };
    return { rig, tooth, jaw, set, lp };
  });
  const EXw = mkEX('ex'), EX8w = mkEX('ex8', { at: 'facial', size: 1.7, cavity: true });
  // the pull: the tooth is rocked, then rises; blood follows it up the socket. `blood` 0..1 drives the red glow only.
  const pull = (t, t0, dur = 1.5, top = 9) => { const q = inv(t0, t0 + dur, t), l = ease.io2(inv(0.22, 1, q)); return { lift: top * l + 0.12 * Math.sin(t * 2.2) * l, tilt: 0.07 * Math.sin(q * 9) * (1 - l) * Math.min(1, q * 6) + 0.025 * Math.sin(t * 1.7) * l, grip: 0, open: 0, blood: 0.9 * l }; };

  // ══════════════════════════════════════════════════════════════ worlds: the root-filled molar (restored), and the same tooth while it is being filled
  const mkFilled = (name, restored) => lazy(() => {
    const rig = st.rig(name);
    const tooth = teeth.mandMolar(rig, { view: 'cut', canals: 'filled', restoration: false, pulp: false, shaped: { size: 0.42, taper: 0.06 }, fill: { short: 0.7 }, capRes: 72 });
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: 21, pad: 4.2, pxmm: 84, teeth: tissue.row([{ ext: tooth }], { center: 0 }) });
    polish(jaw, [tooth]);
    const g = tooth.group, cM = canalOf(tooth, 'M'), cD = canalOf(tooth, 'D'), walls = Object.keys(tooth.parts).filter(k => /^wall/.test(k)).map(k => tooth.parts[k]);
    let cone = null, plug = null;
    if (restored) mkCore(tooth);
    else {
      // master cone seared off at the orifice (its size band near the butt end is not modelled)
      cone = tools.gpCone(null, { parent: g, path: cD, uTip: OUT, size: 30, taper: 0.04, len: cD.uWL + 0.5, pos: [0, 0, cD.z + 0.2] });
      // heated plugger: the working end stands in the canal axis and glows; above the crown the shank bends away to the upper right
      plug = new THREE.Group(); g.add(plug);
      const hot = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.3, 2.6, 20), new THREE.MeshStandardMaterial({ color: '#FFB060', emissive: '#FF6A1A', emissiveIntensity: 4, roughness: 0.4 })); hot.position.y = 1.3; plug.add(hot);
      const st1 = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 7.2, 24), steel()); st1.position.y = 6.2; plug.add(st1);
      const arm = new THREE.Group(); arm.position.y = 9.8; arm.rotation.z = -1.02; plug.add(arm);
      const kn = new THREE.Mesh(new THREE.SphereGeometry(0.48, 20, 14), steel()); arm.add(kn);
      const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.42, 12, 24), steel()); sh.position.y = 6; arm.add(sh);
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.3, 26, 24), new THREE.MeshStandardMaterial({ color: '#1A2238', metalness: 0.9, roughness: 0.35, envMapIntensity: 1.4 })); grip.position.y = 25; arm.add(grip);
    }
    const lp = (x, y, z = 0) => tooth.pt([x, y, z]);
    // s: { gp 0..1, cone (u of its tip | null), plug: [mm above the mesial orifice, lean] | null }
    const set = (s = {}) => {
      const gp = s.gp ?? 1; tooth.set({ gp }); for (const w of walls) w.material.color.set(gp > 0.02 ? '#F1ECDD' : '#4B3A26');
      if (cone) { cone.group.visible = s.cone != null && s.cone > OUT + 1; if (cone.group.visible) cone.update({ uTip: s.cone }); }
      if (plug) { plug.visible = !!s.plug; if (s.plug) { const p = cM.at(0.6); plug.position.set(p.x, p.y + s.plug[0], cM.z + 0.5); plug.rotation.z = s.plug[1] || 0; } }
    };
    const tip = () => { const p = cM.at(0.6); return tooth.pt([p.x, p.y, cM.z + 0.5]); };
    return { rig, tooth, jaw, cM, cD, set, lp, tip };
  });
  const RFw = mkFilled('rf', true), OBw = mkFilled('ob', false);

  // ══════════════════════════════════════════════════════════════ world: surgical extraction, the molar cut into two real halves over its socket
  const SGw = lazy(() => {
    const rig = st.rig('sg');
    const ghost = teeth.mandMolar(rig, { view: 'whole' });                       // only traced for the socket, then hidden
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: 21, pad: 4.2, pxmm: 84, teeth: tissue.row([{ ext: ghost }], { center: 0 }) });
    polishFace(jaw); const home = ghost.group.position.clone(); ghost.group.visible = false; const sock = mkSocket(jaw, home.x, home.y);
    // each half is a proximal ('fl') cutaway through the furcation: a painted cut face with enamel, dentin and pulp chamber. Turned back so mesial is on the left.
    const mk = sgn => { const h = teeth.mandMolar(rig, { view: 'cut', cut: 'fl', yaw: -sgn * PI / 2, cutAt: 0, snap: false, pulp: true, inner: 'flat', capRes: 56 }); jaw.group.add(h.group);
      const cm = h.parts.cap.material; cm.clearcoat = 0.6; cm.clearcoatRoughness = 0.16; cm.envMapIntensity = 0.85; cm.color.setScalar(0.92); return h; };
    const M = mk(1), Dh = mk(-1);
    // s: { m: [lift, tilt, turn], d: [lift, tilt, turn], blood: top | null }
    const pose = (h, sgn, q) => { h.group.position.set(home.x - sgn * 0.28 - sgn * q[1] * 5, home.y + q[0], home.z); h.group.rotation.set(0, sgn * (PI / 2 - q[2]), sgn * q[1], 'ZYX'); };
    const set = (s = {}) => { pose(M, 1, s.m || [0, 0, 0.1]); pose(Dh, -1, s.d || [0, 0, 0.1]); sock.set(s.blood ?? null); };
    return { rig, jaw, set, lp: (x, y, z = 0) => jaw.pt(home.x + x, home.y + y, z) };
  });

  // ══════════════════════════════════════════════════════════════ world: the clamped molar from above, through the dam
  const OCw = lazy(() => {
    const rig = st.rig('oc'), G = new THREE.Group(); rig.add(G);
    const tooth = teeth.mandMolar(rig, { view: 'whole', access: true, canals: 'shaped', anatomic: true, restoration: false, pulp: false, shaped: { size: 0.6, taper: 0.08 } }); G.add(tooth.group);
    // the three orifices on the chamber floor (MB, ML, D), and a small warm light so the floor is lit
    const om = new THREE.MeshStandardMaterial({ color: '#120805', roughness: 0.9 });
    for (const c of tooth.canals) { const p = c.at(0), o = new THREE.Mesh(new THREE.SphereGeometry(0.58, 20, 12), om); o.scale.set(1, 0.3, c.name === 'D' ? 1.5 : 1); o.position.set(p.x * 0.86, p.y + 0.32, c.z * 0.55); tooth.group.add(o); }
    { const L = new THREE.PointLight('#FFE9CC', 5, 16, 2); L.position.set(0, 5.5, 0); tooth.group.add(L); }
    const dam = tools.damSheet(null, { parent: G, pos: [0, 1.7, 0], hole: [5.0, 4.7], size: 60, color: '#1F4FB8', folds: 0.1, sag: 0.8 }); dam.group.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.color.set('#1F4FB8'); m.material.roughness = 0.9; if ('sheen' in m.material) m.material.sheen = 0; if ('clearcoat' in m.material) m.material.clearcoat = 0; m.material.envMapIntensity = 0.5; } });
    { const cl = tools.clamp3(null, { parent: G, pos: [0, 1.9, 0], width: 9.7, env: 1.9 }); cl.group.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.color.set('#B4BBC6'); m.material.metalness = 0.6; m.material.roughness = 0.42; m.material.envMapIntensity = 1.2; } }); }
    return { rig, G, set(tilt, spin) { G.rotation.set(tilt, spin || 0, 0); } };
  });

  // ══════════════════════════════════════════════════════════════ world: the socket alone (clot, then bare bone)
  const SKw = lazy(() => {
    const rig = st.rig('sk');
    const ghost = teeth.mandMolar(rig, { view: 'whole' });
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: 21, pad: 5, pxmm: 84, margin: 0.05, teeth: tissue.row([{ ext: ghost, sulcus: 0.1 }], { center: 0 }) });
    polishFace(jaw); const home = ghost.group.position.clone(); ghost.group.visible = false;
    const ax = ['apexM', 'apexD'].map(k => jaw.group.worldToLocal(ghost.pt(k).clone()));
    // the bare socket wall: gum-coloured above the crest, pale bone below, darker down the middle of each root socket, a few grey flecks of debris
    const cv = new OffscreenCanvas(512, 1024), x = cv.getContext('2d'), kx = 512 / 13.4, ky = 1024 / 20, X = v => (v - home.x + 6.7) * kx, Y = v => (-0.2 - (v - home.y)) * ky, sc = new OffscreenCanvas(512, 1024), sx = sc.getContext('2d');
    { const g = x.createLinearGradient(0, Y(-1.6), 0, 1024); g.addColorStop(0, '#DDD1B2'); g.addColorStop(0.5, '#CFC2A2'); g.addColorStop(1, '#A89B7E'); x.fillStyle = g; x.fillRect(0, 0, 512, 1024); }
    { const g = x.createLinearGradient(0, 0, 0, Y(-2.2)); g.addColorStop(0, '#7A3A3E'); g.addColorStop(0.7, '#5A2A2E'); g.addColorStop(1, 'rgba(90,42,46,0)'); x.fillStyle = g; x.fillRect(0, 0, 512, Y(-2.2)); }
    { const g = sx.createLinearGradient(X(home.x - 4.9), 0, X(home.x + 4.9), 0); g.addColorStop(0, 'rgba(34,16,14,0)'); g.addColorStop(0.5, 'rgba(34,16,14,0.5)'); g.addColorStop(1, 'rgba(34,16,14,0)'); sx.fillStyle = g; sx.fillRect(0, 0, 512, Y(-4.4)); }
    for (const a of ax) { const w = 2.3 * kx, g = sx.createLinearGradient(X(a.x) - w, 0, X(a.x) + w, 0); g.addColorStop(0, 'rgba(34,16,14,0)'); g.addColorStop(0.3, 'rgba(34,16,14,0.55)'); g.addColorStop(0.5, 'rgba(30,14,12,0.86)'); g.addColorStop(0.7, 'rgba(34,16,14,0.55)'); g.addColorStop(1, 'rgba(34,16,14,0)'); sx.fillStyle = g; sx.fillRect(X(a.x) - w, Y(-3.2), 2 * w, 1024); }
    { const g = sx.createLinearGradient(0, Y(-0.9), 0, Y(-6)); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); sx.globalCompositeOperation = 'destination-in'; sx.fillStyle = g; sx.fillRect(0, 0, 512, 1024); }
    x.filter = 'blur(6px)'; x.drawImage(sc, 0, 0); x.filter = 'none';
    const FL = [[ax[0].x - 1.0, -4.2, 0.36], [ax[0].x + 0.8, -7.4, 0.32], [ax[0].x - 0.5, -10.4, 0.3], [ax[1].x + 0.9, -3.6, 0.32], [ax[1].x - 0.8, -6.6, 0.36], [ax[1].x + 0.4, -9.6, 0.3]];
    FL.forEach(([fx, fy, r], i) => { x.save(); x.translate(X(fx), Y(fy)); x.rotate(i * 1.1); x.fillStyle = '#55554F'; x.beginPath(); x.ellipse(0, 0, r * kx * 1.15, r * ky * 0.8, 0, 0, 7); x.fill(); x.fillStyle = '#9C9C96'; x.beginPath(); x.ellipse(-r * kx * 0.2, -r * ky * 0.2, r * kx * 0.7, r * ky * 0.45, 0, 0, 7); x.fill(); x.restore(); });
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
    const back = new THREE.Mesh(new THREE.PlaneGeometry(13.4, 20), new THREE.MeshBasicMaterial({ map: tx })); back.position.set(home.x, home.y - 10.2, -0.9); jaw.group.add(back);
    // the clot: dark, glossy, domed, its top below the gum margin
    const clot = sheet(13.4, v => -1.05 * (v / 5.6) ** 2, new THREE.MeshPhysicalMaterial({ color: '#560A10', roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 0.55, emissive: '#240204', emissiveIntensity: 0.6, transparent: true }), [[-20, -0.1, 0], [-2.2, -0.1, 1], [-0.9, -0.3, 1], [-0.25, -0.62, 1], [0, -0.88, 1]]); jaw.group.add(clot);
    const set = (s = {}) => { const c = s.clot ?? 1; clot.visible = c > 0.01; clot.material.opacity = Math.min(1, c * 1.6); clot.position.set(home.x, home.y - 0.15 - (1 - c) * 5, 0); };
    return { rig, jaw, set, lp: (px, py, z = 0) => jaw.pt(home.x + px, home.y + py, z), ax: ax.map(a => ({ x: a.x - home.x })) , FL: FL.map(f => [f[0] - home.x, f[1]]) };
  });

  // ══════════════════════════════════════════════════════════════ worlds: the tooth that gets saved, the tooth that gets pulled
  const mkCase = (name, topt, jopt = {}, after) => lazy(() => {
    const rig = st.rig(name);
    const tooth = teeth.mandMolar(rig, { view: 'cut', capRes: 72, ...topt });
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: 21, pad: 4.2, pxmm: 84, teeth: tissue.row([{ ext: tooth, ...jopt }], { center: 0 }) });
    polish(jaw, [tooth], false); tooth.set({ reveal: 1 }); if (after) after(tooth, jaw, rig);
    return { rig, tooth, jaw, lp: (x, y, z = 0) => tooth.pt([x, y, z]) };
  });
  // saved: normal pink pulp, darker and redder only under the caries (vertex colours on the pulp bodies)
  const SVw = mkCase('sv', { caries: { at: 'occlusal', size: 3.3, cavity: true }, pulp: true }, {}, tooth => {
    const c0 = tooth.anchors.caries, pink = new THREE.Color('#E08A8E'), hot = new THREE.Color('#6E0A14'), tmp = new THREE.Color(); let mat = null;
    for (const k of Object.keys(tooth.parts)) if (/^pulp/.test(k)) { const me = tooth.parts[k], P = me.geometry.attributes.position, col = new Float32Array(P.count * 3); mat = me.material;
      for (let i = 0; i < P.count; i++) { const d = Math.hypot(P.getX(i) - c0.x, P.getY(i) - (c0.y - 2.4)), w = 1 - clamp((d - 2.3) / 2.4); tmp.copy(pink).lerp(hot, w * w * (3 - 2 * w)); col[i * 3] = tmp.r; col[i * 3 + 1] = tmp.g; col[i * 3 + 2] = tmp.b; }
      me.geometry.setAttribute('color', new THREE.BufferAttribute(col, 3)); me.material.vertexColors = true; me.material.color.set('#FFFFFF'); me.material.needsUpdate = true; }
  });
  // pulled: the distal cusp and marginal ridge are gone (two clip planes through the crown), caries runs down the distal surface to below the crest, necrotic pulp,
  // a crack down the distal root with a narrow V of lost bone beside it
  const PLw = mkCase('pl', { caries: [{ at: 'occlusal', size: 4.6, cavity: false }, { at: 'distal', size: 4.6, cavity: false }, { at: 'root', size: 2.6, cavity: false }], pulp: 'necrotic', canals: 'natural' }, { pocket: 3 }, (tooth, jaw) => {
    tooth.group.updateWorldMatrix(true, false);
    const P = [[-0.76, -0.65, 0, 4.68], [0.12, -0.99, 0, 6.9]].map(([a, b, c, d]) => new THREE.Plane(new THREE.Vector3(a, b, c).normalize(), d).applyMatrix4(tooth.group.matrixWorld));
    tooth.group.traverse(m => { if (m.isMesh) m.material.clippingPlanes = [...(m.material.clippingPlanes || []), ...P]; });
    const cD = canalOf(tooth, 'D'), z = cutZof(tooth) + 0.03, pts = []; for (let u = 1.2; u <= cD.uEnd - 0.8; u += 0.7) { const p = cD.at(u), k = u / cD.uEnd; pts.push(new THREE.Vector3(p.x + lerp(0.95, 0.42, k) + 0.07 * Math.sin(u * 2.3), p.y, z)); }
    const crack = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.095, 6, false), new THREE.MeshBasicMaterial({ color: '#1E120C' })); crack.scale.z = 0.3; crack.position.z = z * 0.7; tooth.group.add(crack);
    // V-shaped bone defect along the distal side of that root
    const a = jaw.group.worldToLocal(tooth.pt([cD.at(1.4).x + 1.8, -1.9, 0]).clone()), c = jaw.group.worldToLocal(tooth.pt([cD.at(9.5).x + 1.12, cD.at(9.5).y, 0]).clone());
    const sh = new THREE.Shape(); sh.moveTo(a.x, a.y); sh.lineTo(a.x + 1.25, a.y + 0.25); sh.quadraticCurveTo(a.x + 0.75, (a.y + c.y) / 2, c.x, c.y); sh.closePath();
    const vd = new THREE.Mesh(new THREE.ShapeGeometry(sh, 12), new THREE.MeshPhysicalMaterial({ color: '#6E2426', roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.2, envMapIntensity: 0.5 })); vd.position.z = 0.02; jaw.group.add(vd);
  });

  // ══════════════════════════════════════════════════════════════ world: a gold crown seating on the prepared, root-filled molar (in gum and bone)
  const CRw = lazy(() => {
    const rig = st.rig('cr');
    const tooth = teeth.mandMolar(rig, { view: 'whole', canals: 'filled', crown: 'gold' });
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: 12, pad: 3.2, pxmm: 60, teeth: tissue.row([{ ext: tooth }], { center: 0 }) });
    polishFace(jaw);
    const cr = tooth.parts.crown, y0 = cr ? cr.position.y : 0;
    if (cr) cr.material = new THREE.MeshStandardMaterial({ color: '#D9B45A', metalness: 1, roughness: 0.25, envMapIntensity: 1.7 });
    if (tooth.parts.restoration) tooth.parts.restoration.material = new THREE.MeshPhysicalMaterial({ color: '#E6DCC0', roughness: 0.5, clearcoat: 0.3 });
    return { rig, tooth, lp: (x, y, z = 0) => tooth.pt([x, y, z]), set(lift) { if (cr) cr.position.y = y0 + lift; } };
  });
  const XRw = lazy(() => {
    const rig = st.rig('xr');
    const jaw = tissue.jaw(rig, { arch: 'mandible', teeth: tissue.row(['premolar', { kind: 'molar', pulp: 'none', fill: true }, 'molar'], { center: 1 }), depth: 20, pad: 3 });
    return { jaw, scan: tissue.scan(jaw, { mode: 'pa', region: [-7.8, -18.6, 7.8, 7.4], pxmm: 26 }) };
  });

  // ══════════════════════════════════════════════════════════════ world: the phone
  const PW = 36, PH = 64, PM = 2.6;
  const PHw = lazy(() => {
    const rig = st.rig('ph');
    const rr = (w, h, r) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
    const body = new THREE.Mesh(new THREE.ExtrudeGeometry(rr(PW, PH, 5.2), { depth: 3, bevelEnabled: true, bevelSize: 0.55, bevelThickness: 0.55, bevelSegments: 5, curveSegments: 20 }), new THREE.MeshStandardMaterial({ color: '#8D9AB8', metalness: 1, roughness: 0.24, envMapIntensity: 2.4, emissive: '#27324C', emissiveIntensity: 0.7 })); body.position.z = -3.55; rig.add(body);
    const scr = new THREE.Mesh(new THREE.ShapeGeometry(rr(PW - 2.4, PH - 2.4, 4.2), 20), new THREE.MeshPhysicalMaterial({ color: '#060A14', roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.2, emissive: '#0A1630', emissiveIntensity: 0.9 })); scr.position.z = 0.03; rig.add(scr);
    for (const [y, h] of [[14, 8], [4, 8]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.9, h, 1.4), body.material); b.position.set(PW / 2 + 0.5, y, -2); rig.add(b); }
    return { rig };
  });
  // draw on the phone's screen with the camera as it is: fn gets the screen as { x: 0, y: 0, w, h } in pixels of the unturned phone
  const onScreen = (ctx, ppm, fn) => { const a = st.project(-PW / 2 + PM, PH / 2 - PM, 0.05), b = st.project(PW / 2 - PM, PH / 2 - PM, 0.05), c = st.project(-PW / 2 + PM, -PH / 2 + PM, 0.05), w = (PW - 2 * PM) * ppm, h = (PH - 2 * PM) * ppm;
    ctx.save(); ctx.transform((b[0] - a[0]) / w, (b[1] - a[1]) / w, (c[0] - a[0]) / h, (c[1] - a[1]) / h, a[0], a[1]); const r = { x: 0, y: 0, w, h };
    const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#13244C'); g.addColorStop(1, '#0A1226'); ctx.save(); ctx.globalAlpha *= 0.92; rrect(ctx, 0, 0, w, h, w * 0.11, { fill: g, stroke: rgba('#9DB8FF', 0.35), width: 2 }); ctx.restore();
    ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip(); fn(r); ctx.restore(); };

  // ══════════════════════════════════════════════════════════════ scenes
  const T = { b2: B.b2.t0, b3: B.b3.t0, b4: B.b4.t0, b5: B.b5.t0, b6: B.b6.t0, b7: B.b7.t0, b8: B.b8.t0 };
  const fileState = t => ({ u: 11.2 + 2.6 * Math.sin(t * 3.1) + 0.5 * Math.sin(t * 7.3), rot: 1.4 * Math.sin(t * 6.2) });
  const seam = (ctx, y0, y1, a = 1) => line(ctx, 540, y0, 540, y1, { color: rgba('#FFFFFF', 0.16), width: 2, alpha: a });
  // the two treatments side by side: root canal left, extraction right. cy = pixel row of the necks, ppm = scale.
  const duel = (ctx, t, cy, ppm, exState, o = {}) => {
    const R = RCw(), E = EXw(), sway = 0.07 * Math.sin(t * 0.6);
    half(ctx, -1, () => { const p = R.lp(0, 0); st.aim(p.x, p.y, o.xL ?? 262, cy, ppm, { az: 0.1 + sway, el: 0.11 }); st.draw(ctx, R.rig, t, tt => R.set(fileState(tt)), { ...JL(t), bloom: 0.2 }); });
    half(ctx, 1, () => { const p = E.lp(0, 0); st.aim(p.x, p.y, o.xR ?? 800, cy, ppm, { az: -0.16 + sway, el: 0.2 });
      const s = exState(t), q = st.project(p.x, p.y - 6, 0); glow(ctx, q[0], q[1], 9 * ppm, RED, (o.glow ?? 0.34) * (s.blood || 0) * (0.85 + 0.15 * Math.sin(t * 5)));
      st.draw(ctx, E.rig, t + 0.001, tt => E.set(exState(tt)), { ...JL(t), bloom: 0.22 }); });
  };

  // ---- b1: both at once. Left, the file works in the mesial canal under dam and clamp. Right, the forceps rock the molar and lift it; blood fills the space.
  const ex1 = t => pull(t, -0.2, 2.0, 5);
  const s1 = {
    id: 'hook', t0: 0, t1: T.b2 + 0.25, accent: '#2A5FD0', fadeIn: 0,
    draw(ctx, t) {
      const z = ease.io2(inv(0, T.b2, t));
      duel(ctx, t, 1010, lerp(26.5, 28, z), ex1);
      clearHead(ctx); eraseBelow(ctx, 1295, 1345); seam(ctx, 600, 1290);
      plate(ctx, 262, 1170, 'ROOT CANAL', GOLD, prog(t, 0.1, 0.35));
      plate(ctx, 800, 1170, 'EXTRACTION', RED, prog(t, at('b1', 'Pulling') - 0.1, 0.35));
      const q = prog(t, at('b1', 'hurt') - 0.08, 0.3, ease.outBack); if (q > 0) { ctx.save(); ctx.globalAlpha *= clamp(q * 2); rrect(ctx, 606, 1238, 324, 66, 14, { fill: rgba('#070A11', 0.9) }); text(ctx, 'may hurt more', 768, 1286, { size: 46, weight: 800, fam: F.display, color: RED, align: 'center', track: -1.2, glow: 16 }); ctx.restore(); }
    },
  };

  // ---- b2a: the text-message pain survey. Day 1 is there; days 3, 5 and 7 arrive on "tracked", "first", "week".
  const tEven = at('b2', 'Even') - 0.15, tDays = [T.b2 - 1, at('b2', 'tracked') - 0.05, at('b2', 'first') - 0.05, at('b2', 'week') - 0.05];
  const s2a = {
    id: 'survey', t0: T.b2 - 0.25, t1: tEven + 0.25, accent: '#2A5FD0',
    draw(ctx, t) {
      const P = PHw(), z = inv(this.t0, this.t1, t), ppm = lerp(10.5, 10.9, z);
      st.aim(0, 0, 322, 946, ppm, { az: lerp(0.16, 0.06, z), el: 0 });
      st.draw(ctx, P.rig, t, null, { ...kit.LIGHT.metal, envAngle: 0.4 + 0.5 * t, bloom: 0.22 });
      onScreen(ctx, ppm, r => {
        text(ctx, 'Pain survey', r.w / 2, 56, { size: 34, weight: 800, fam: F.display, color: C.ink, align: 'center', track: -0.5 });
        line(ctx, 18, 78, r.w - 18, 78, { color: rgba('#FFFFFF', 0.16), width: 2 });
        let last = 0;
        tDays.forEach((td, i) => { const q = prog(t, td, 0.35, ease.outBack); if (q <= 0) return; last = i; const y = 94 + i * 98 + (1 - q) * 22; ctx.save(); ctx.globalAlpha *= clamp(q * 2);
          rrect(ctx, 14, y, r.w - 52, 88, 20, { fill: '#17233F', stroke: rgba('#7FA8FF', 0.35), width: 1.5 });
          text(ctx, 'Day ' + [1, 3, 5, 7][i], 32, y + 36, { size: 30, weight: 800, fam: F.display, color: GOLD }); text(ctx, 'Pain, 0 to 10?', 32, y + 72, { size: 30, weight: 600, fam: F.text, color: C.ink }); ctx.restore(); });
        // the 0 to 10 answer row under the newest message: eleven cells, numerals at 0, 5 and 10
        { const y = 94 + (last + 1) * 98 + 2, q = prog(t, tDays[last] + 0.25, 0.3), cw = (r.w - 44) / 11; ctx.save(); ctx.globalAlpha *= q; rrect(ctx, 14, y, r.w - 28, 78, 14, { fill: '#0C1326', stroke: rgba('#FFFFFF', 0.2), width: 1.5 });
          for (let k = 0; k <= 10; k++) rrect(ctx, 22 + cw * k + 2, y + 10, cw - 4, 20, 5, { fill: k > 7 ? RED : k > 3 ? C.orange : C.teal });
          for (const k of [0, 5, 10]) text(ctx, String(k), 22 + cw * (k + 0.5) - (k === 10 ? 6 : 0), y + 66, { size: 30, weight: 700, fam: F.mono, color: C.ink, align: 'center', track: -1 }); ctx.restore(); }
      });
      eraseBelow(ctx, 1300, 1345);
      hud.stat(ctx, 606, 660, 414, 340, '2,674', { t, t0: at('b2', 'cohort') - 0.3, at: at('b2', 'cohort') - 0.08, title: 'US COHORT', sub: 'adults texted for 7 days', color: GOLD, size: 128 });
      hud.badge(ctx, 610, 1030, 'cohort', { t, t0: at('b2', 'tracked') });
      enter(ctx, t, tDays[1] - 0.3, () => { panel(ctx, 606, 1100, 414, 190, { accent: GOLD }); mono(ctx, 'TEXTED ON DAY', 634, 1148, { size: 24, color: C.ink });
        [1, 3, 5, 7].forEach((d, i) => { const q = t - tDays[i] - 0.1, cx = 668 + i * 97; if (q >= 0) hud.numeral(ctx, String(d), cx, 1254, i ? q : 9, { size: 84, color: GOLD, align: 'center' }); else text(ctx, String(d), cx, 1254, { size: 84, weight: 800, fam: F.display, color: rgba('#FFFFFF', 0.14), align: 'center' }); }); });
    },
  };

  // ---- b2b: the odds ratio. Root canal is the reference (1); simple extraction sits at 2.13, interval 1.10 to 4.11.
  const tSim = at('b2', 'simple') - 0.1, tHi = at('b2', 'higher') - 0.1, tOdds = at('b2', 'odds') - 0.08, tSev = at('b2', 'severe') - 0.08;
  const ex2 = t => pull(t, tSim, 1.7, 2.8);
  const s2b = {
    id: 'odds', t0: tEven - 0.25, t1: T.b3 + 0.25, accent: '#B23A3A',
    draw(ctx, t) {
      const Rf = RFw(), E = EXw(), sway = 0.07 * Math.sin(t * 0.6), ppm = 25, cy = 852;
      half(ctx, -1, () => { const p = Rf.lp(0, 0); st.aim(p.x, p.y, 270, cy, ppm, { az: 0.1 + sway, el: 0.04 }); st.draw(ctx, Rf.rig, t, () => Rf.set({ gp: 1 }), { ...JL(t), bloom: 0.2 }); });
      half(ctx, 1, () => { const p = E.lp(0, 0); st.aim(p.x, p.y, 800, cy, ppm, { az: -0.14 + sway, el: 0.04 }); const s = ex2(t), q = st.project(p.x, p.y - 4, 0); glow(ctx, q[0], q[1], 210, RED, 0.3 * s.blood * (0.85 + 0.15 * Math.sin(t * 5))); st.draw(ctx, E.rig, t + 0.001, tt => E.set(ex2(tt)), { ...JL(t), bloom: 0.22 }); });
      fadeTop(ctx, 480, 600); eraseBelow(ctx, 1010, 1056); seam(ctx, 610, 1000);
      const X = v => 130 + 800 * (Math.log2(v / 0.5) / 4), ay = 1152;
      enter(ctx, t, this.t0 + 0.2, () => {
        panel(ctx, 60, 1068, 960, 262, { accent: RED });
        line(ctx, X(0.5), ay, X(8), ay, { color: rgba('#FFFFFF', 0.3), width: 3 });
        for (const v of [0.5, 1, 2, 4, 8]) { line(ctx, X(v), ay - 9, X(v), ay + 9, { color: rgba('#FFFFFF', 0.5), width: 2 }); mono(ctx, String(v), X(v), ay + 42, { size: 30, align: 'center', track: 0, color: v === 1 ? GOLD : C.mute }); }
        line(ctx, X(1), ay - 26, X(1), ay + 14, { color: GOLD, width: 4, glow: 10 });
        // 95% interval: exactly 1.10 to 4.11 on this log scale, square ends with caps
        const b = prog(t, tSev, 0.35, ease.out3); if (b > 0) { const c = X(2.13), x0 = lerp(c, X(1.10), b), x1 = lerp(c, X(4.11), b); ctx.save(); ctx.fillStyle = rgba(RED, 0.4); ctx.fillRect(x0, ay - 10, x1 - x0, 20); ctx.restore(); line(ctx, x0, ay - 10, x1, ay - 10, { color: rgba(RED, 0.9), width: 2 }); line(ctx, x0, ay + 10, x1, ay + 10, { color: rgba(RED, 0.9), width: 2 }); line(ctx, x0, ay - 17, x0, ay + 17, { color: RED, width: 4 }); line(ctx, x1, ay - 17, x1, ay + 17, { color: RED, width: 4 }); }
        const m = ease.io3(inv(tHi, tHi + 0.55, t)), mx = lerp(X(1), X(2.13), m), col = m > 0.5 ? RED : GOLD;
        ctx.save(); ctx.translate(mx, ay); ctx.shadowColor = col; ctx.shadowBlur = 20; circle(ctx, 0, 0, 17, { fill: '#0A0D14', stroke: col, width: 5 }); circle(ctx, 0, 0, 6, { fill: '#FFFFFF' }); ctx.restore();
        const q = t - tOdds; if (q >= 0) { hud.numeral(ctx, '2.1', 92, 1314, q, { size: 118, color: RED }); text(ctx, 'odds ratio', 316, 1272, { size: 52, weight: 800, fam: F.display, color: C.ink, track: -1.5, alpha: clamp(q * 4) }); }
        const q2 = prog(t, tSev + 0.15, 0.3); if (q2 > 0) mono(ctx, '95% CI 1.1 TO 4.1', 318, 1312, { size: 30, color: RED, alpha: q2, track: 2 });
        mono(ctx, 'SEVERE PAIN', 928, 1268, { size: 26, color: C.ink, align: 'right' }); mono(ctx, 'FIRST WEEK', 928, 1310, { size: 24, align: 'right' });
      });
      // name plates sit on the top edge of the panel, clear of crowns, roots and socket; a short leader ties each to its place on the scale
      const pa = prog(t, this.t0 + 0.3, 0.35), pb = prog(t, tSim, 0.35);
      const la = prog(t, this.t0 + 0.6, 0.4), lb = prog(t, tHi + 0.5, 0.4);
      if (la > 0) line(ctx, 300, 1092, lerp(300, X(1), la), lerp(1092, ay - 28, la), { color: GOLD, width: 2.5, alpha: 0.8 * la, dash: [6, 5] });
      if (lb > 0) line(ctx, 700, 1092, lerp(700, X(2.13), lb), lerp(1092, ay - 20, lb), { color: RED, width: 2.5, alpha: 0.8 * lb, dash: [6, 5] });
      plate(ctx, 270, 1036, 'ROOT CANAL = 1', GOLD, pa, 28); plate(ctx, 790, 1036, 'SIMPLE EXTRACTION', RED, pb, 28);
    },
  };

  // ---- b3: the 0 to 10 ruler. Root canal 1.7, surgical extraction 2.7: day 1 averages, one point apart.
  const tAvg = at('b3', 'averages') - 0.08, tClose = at('b3', 'close') - 0.08, tOne = at('b3', 'one') - 0.08, tNext = at('b3', 'next') - 0.1;
  const s3 = {
    id: 'ruler', t0: T.b3 - 0.25, t1: T.b4 + 0.25, accent: '#B8862A',
    // the mesial half is elevated first; after "one point" the distal half starts to follow
    sg(t) { const a = ease.io2(inv(T.b3 - 0.2, T.b3 + 1.4, t)), b = ease.io2(inv(tOne + 0.35, tOne + 1.7, t)); return { m: [3.3 * a + 0.12 * Math.sin(t * 2) * a, 0.14 * a, 0.16 + 0.3 * a], d: [1.5 * b, -0.05 * b, 0.14 + 0.1 * b], blood: a > 0.12 ? lerp(-10, -2.9, a) : null, a }; },
    draw(ctx, t) {
      const Rf = RFw(), S = SGw(), sway = 0.07 * Math.sin(t * 0.6), ppm = 24, cy = 826;
      half(ctx, -1, () => { const p = Rf.lp(0, 0); st.aim(p.x, p.y, 270, cy, ppm, { az: 0.1 + sway, el: 0.04 }); st.draw(ctx, Rf.rig, t, () => Rf.set({ gp: 1 }), { ...JL(t), bloom: 0.2 }); });
      half(ctx, 1, () => { const p = S.lp(0, 0); st.aim(p.x, p.y, 806, cy, ppm, { az: 0.05 + sway, el: 0.05 }); const g = st.project(p.x, p.y - 4, 0); glow(ctx, g[0], g[1], 200, RED, 0.3 * this.sg(t).a * (0.85 + 0.15 * Math.sin(t * 5))); st.draw(ctx, S.rig, t + 0.001, tt => S.set(this.sg(tt)), { ...JL(t), bloom: 0.22 }); });
      fadeTop(ctx, 470, 600); eraseBelow(ctx, 972, 1016); seam(ctx, 610, 960);
      // the ruler panel: both averages, every numeral on its own tick, pointers, bracket and pill
      const X = v => 104 + 80 * v, ty = 1244;
      enter(ctx, t, this.t0 + 0.15, () => {
        panel(ctx, 60, 1030, 960, 300, { accent: GOLD });
        const g = ctx.createLinearGradient(X(0), 0, X(10), 0); g.addColorStop(0, C.teal); g.addColorStop(0.5, GOLD); g.addColorStop(1, RED); rrect(ctx, X(0) - 8, ty - 9, X(10) - X(0) + 16, 18, 9, { fill: g });
        for (let v = 0; v <= 10; v++) { line(ctx, X(v), ty + 14, X(v), ty + 26, { color: rgba('#FFFFFF', 0.5), width: 2 }); mono(ctx, String(v), X(v), ty + 62, { size: 32, align: 'center', track: 0, color: v % 5 ? C.mute : C.ink }); }
        mono(ctx, 'DAY 1 AVERAGE', 928, 1212, { size: 26, color: C.ink, align: 'right' }); mono(ctx, 'PAIN 0 TO 10', 928, 1178, { size: 24, align: 'right' });
        [[1.7, '1.7', GOLD, tAvg, 96], [2.7, '2.7', RED, tClose, 322]].forEach(([v, s, col, ta, nx]) => { const q = t - ta; if (q < 0) return; hud.numeral(ctx, s, nx, 1196, q, { size: 124, color: col });
          ctx.save(); ctx.globalAlpha *= clamp(q * 5); ctx.translate(X(v), ty); ctx.shadowColor = col; ctx.shadowBlur = 18; circle(ctx, 0, 0, 16, { fill: '#0A0D14', stroke: col, width: 5 }); circle(ctx, 0, 0, 5.5, { fill: '#FFFFFF' }); ctx.restore(); });
        const q = prog(t, tOne, 0.35, ease.out3);
        if (q > 0) { const pu = 0.5 + 0.5 * Math.sin((t - tOne) * 4.2), by = ty - 30, w = 5 + 1.5 * pu; ctx.save(); ctx.globalAlpha *= q;
          line(ctx, X(1.7), by, X(2.7), by, { color: C.ink, width: w, glow: 6 + 10 * pu }); line(ctx, X(1.7), by - 9, X(1.7), by + 9, { color: C.ink, width: w }); line(ctx, X(2.7), by - 9, X(2.7), by + 9, { color: C.ink, width: w });
          polylineL(ctx, [[X(2.7), by], [612, by], [612, 1138]], rgba('#FFFFFF', 0.7));
          rrect(ctx, 560, 1058, 372, 80, 40, { fill: C.ink }); text(ctx, 'about 1 point', 746, 1114, { size: 50, weight: 800, fam: F.display, color: '#0A0D14', align: 'center', track: -1 }); ctx.restore(); }
      });
      plate(ctx, 270, 946, 'ROOT CANAL', GOLD, prog(t, this.t0 + 0.3, 0.35), 28);
      plate(ctx, 794, 946, 'SURGICAL EXTRACTION', RED, prog(t, this.t0 + 0.5, 0.35), 28);
    },
  };

  // ---- b4a: in the chair. Left: the clamped molar seen from above through the dam, access cavity and three orifices. Right: the forceps come in from the right and close on the molar.
  const tMost = at('b4', 'Most') - 0.15, tExt4 = at('b4', 'extraction') - 0.1, tHurt4 = at('b4', 'hurt') - 0.08;
  const ex4 = t => { const d = ease.io2(inv(T.b4 - 0.3, tExt4 + 0.2, t)), cl = ease.io2(inv(tExt4 + 0.15, tExt4 + 0.5, t)), q = inv(tHurt4, tHurt4 + 2.2, t), l = ease.io2(inv(0.35, 1, q)); return { grip: lerp(5, 0, d), side: lerp(17, 0, d), open: 1 - cl, tilt: 0.075 * Math.sin(q * 15) * Math.min(1, q * 5), lift: 1.8 * l, blood: 0.5 * l }; };
  const s4a = {
    id: 'chair', t0: T.b4 - 0.25, t1: tMost + 0.25, accent: '#2A5FD0',
    draw(ctx, t) {
      const O = OCw(), E = EXw(), z = inv(this.t0, this.t1, t);
      half(ctx, -1, () => { st.aim(0, 2, 268, 930, lerp(27, 30, z), { az: 0, el: 0 }); st.draw(ctx, O.rig, t, tt => O.set(1.36 + 0.05 * Math.sin(tt * 0.8), 0.12 * Math.sin(tt * 0.5)), { ...JL(t), exposure: 0.66, bloom: 0.2 }); });
      half(ctx, 1, () => { const p = E.lp(0, 0); st.aim(p.x, p.y, 800, 1060, 27, { az: -0.16 + 0.06 * Math.sin(t * 0.6), el: 0.04 }); const q = st.project(p.x, p.y + 2, 0); glow(ctx, q[0], q[1], 260, RED, 0.3 * prog(t, tHurt4, 0.4)); st.draw(ctx, E.rig, t + 0.001, tt => E.set(ex4(tt)), { ...JL(t), bloom: 0.22 }); });
      clearHead(ctx, true); eraseBelow(ctx, 1295, 1345); seam(ctx, 600, 1290);
      plate(ctx, 268, 1212, 'ROOT CANAL', GOLD, prog(t, this.t0 + 0.3, 0.35));
      plate(ctx, 800, 1100, 'EXTRACTION', RED, prog(t, tExt4, 0.35));
      enter(ctx, t, tHurt4, () => { rrect(ctx, 572, 1196, 358, 96, 18, { fill: rgba('#070A11', 0.9), stroke: rgba(RED, 0.7), width: 2 }); text(ctx, 'hurt more', 751, 1262, { size: 60, weight: 800, fam: F.display, color: RED, align: 'center', track: -1.5, glow: 14 }); });
    },
  };
  // ---- b4b: 92 of 100 root canal patients said it hurt less than they had expected.
  const tExp = at('b4', 'expected') - 0.08;
  const s4b = {
    id: 'expected', t0: tMost - 0.25, t1: T.b5 + 0.25, accent: '#B8862A',
    draw(ctx, t) {
      hud.iconArray(ctx, 60, 630, 960, 470, { n: 92, of: 100, label: 'root canal patients' }, { kind: 'dot', color: GOLD, header: false, title: '100 ROOT CANAL (PULPECTOMY) PATIENTS', t, t0: this.t0 + 0.1, at: at('b4', 'root') + 0.3 });
      enter(ctx, t, tExp - 0.3, () => {
        panel(ctx, 60, 1122, 960, 208, { accent: GOLD });
        const q = t - tExp; if (q >= 0) { hud.numeral(ctx, '92', 96, 1290, q, { size: 170, color: GOLD }); text(ctx, '%', 330, 1288, { size: 84, weight: 800, fam: F.display, color: GOLD, alpha: clamp(q * 5) });
          text(ctx, 'hurt less', 440, 1226, { size: 62, weight: 800, fam: F.display, color: C.ink, track: -1.5, alpha: clamp(q * 4) }); text(ctx, 'than expected', 440, 1294, { size: 62, weight: 800, fam: F.display, color: C.ink, track: -1.5, alpha: clamp((q - 0.15) * 4) }); }
      });
    },
  };

  // ---- b5a: the socket. A dark domed clot below the gum; the calendar turns from day 1 to day 3; on "dry" the clot is gone and the bone is bare.
  const tUnc = at('b5', 'uncommon') - 0.15, tDel = at('b5', 'delayed') - 0.05, tDry = at('b5', 'dry') - 0.1;
  const s5a = {
    id: 'socket', t0: T.b5 - 0.25, t1: tUnc + 0.25, accent: '#B23A3A',
    draw(ctx, t) {
      const S = SKw(), z = inv(this.t0, this.t1, t), lost = ease.io2(inv(tDry, tDry + 0.5, t));
      const p = S.lp(0, -6); st.aim(p.x, p.y, 420, 985, lerp(38, 44, z), { az: lerp(0.14, -0.06, z), el: 0.05 });
      st.draw(ctx, S.rig, t, () => S.set({ clot: 1 - lost }), { ...JL(t), bloom: 0.2 });
      // it hurts: a red glow over the bare socket, pulsing once a second (not a measurement)
      { const c = pv(S.lp(0, -5.5)); glow(ctx, c[0], c[1], 300, RED, lost * 0.36 * (0.62 + 0.38 * Math.sin((t - tDry) * TAU))); }
      clearHead(ctx); eraseBelow(ctx, 1295, 1345);
      // calendar
      enter(ctx, t, this.t0 + 0.2, () => {
        const x = 700, y = 610, w = 320, h = 300, f = ease.io2(inv(tDel, tDel + 0.4, t)), day = f < 0.5 ? '1' : '3', sq = Math.abs(1 - 2 * f);
        rrect(ctx, x, y, w, h, 22, { fill: '#0B1224', stroke: rgba('#FFFFFF', 0.2), width: 2, shadow: 30 }); rrect(ctx, x, y, w, 74, 22, { fill: day === '3' ? RED : '#2A5FD0' }); ctx.fillStyle = '#0B1224'; ctx.fillRect(x + 2, y + 62, w - 4, 16);
        mono(ctx, 'AFTER EXTRACTION', x + w / 2, y + 48, { size: 24, color: '#FFFFFF', align: 'center', track: 2 });
        ctx.save(); ctx.translate(0, y + 190); ctx.scale(1, Math.max(0.04, sq)); ctx.translate(0, -(y + 190)); text(ctx, 'Day', x + 40, y + 226, { size: 64, weight: 700, fam: F.display, color: C.ink, track: -1.5 }); text(ctx, day, x + 180, y + 248, { size: 170, weight: 800, fam: F.display, color: day === '3' ? RED : C.ink, track: -4, glow: day === '3' ? 16 : 0 }); ctx.restore();
      });
      const a = pv(S.lp(0, -1.4, 0)), b = pv(S.lp(S.ax[1].x + 1.5, -8.5, 0)), f = pv(S.lp(S.FL[0][0], S.FL[0][1], 0));
      tagIn(ctx, a[0], a[1], -150, -150, 'BLOOD CLOT', sw(t, this.t0 + 0.4, tDry - 0.05, 0.3), C.ink, 28);
      tagIn(ctx, a[0], a[1], -150, -150, 'CLOT LOST', sw(t, tDry + 0.15, this.t1, 0.3), RED, 28);
      tagIn(ctx, b[0], b[1], 150, 220, 'BARE BONE', sw(t, at('b5', 'socket') - 0.05, this.t1, 0.3), RED, 28);
    },
  };
  // ---- b5b: 100 sockets. 95 keep their clot; one empty socket has a solid gold ring, four more a dashed ring: 1% to 5%.
  const EMPTY = [36, 13, 58, 71, 84], tRou = at('b5', 'routine') - 0.08, tSev5 = at('b5', 'severe') - 0.08;
  const s5b = {
    id: 'grid', t0: tUnc - 0.25, t1: T.b6 + 0.25, accent: '#B8862A',
    draw(ctx, t) {
      enter(ctx, t, this.t0 + 0.1, () => {
        panel(ctx, 60, 580, 960, 540, { accent: GOLD }); mono(ctx, '100 ROUTINE EXTRACTIONS', 92, 630, { size: 26, color: C.ink });
        const x0 = 96, y0 = 664, cw = 89, ch = 43, pu = 0.5 + 0.5 * Math.sin(t * 7), sev = prog(t, tSev5, 0.3);
        for (let i = 0; i < 100; i++) { const cx = x0 + (i % 10) * cw + cw / 2, cy = y0 + Math.floor(i / 10) * ch + ch / 2, k = EMPTY.indexOf(i), a = prog(t, this.t0 + 0.15 + (i % 10) * 0.02 + Math.floor(i / 10) * 0.03, 0.25); if (a <= 0) continue;
          ctx.save(); ctx.globalAlpha *= a; const emp = k >= 0 && t > tUnc + 0.2 + k * 0.12;
          rrect(ctx, cx - 30, cy - 15, 60, 30, 7, { fill: '#CDBE9C' }); ctx.fillStyle = emp ? '#170B0C' : '#8E1016'; ctx.beginPath(); ctx.moveTo(cx - 15, cy - 15); ctx.lineTo(cx + 15, cy - 15); ctx.lineTo(cx + 13, cy + 4); ctx.quadraticCurveTo(cx, cy + 16, cx - 13, cy + 4); ctx.closePath(); ctx.fill();
          if (!emp) { ctx.fillStyle = 'rgba(255,170,170,0.35)'; ctx.beginPath(); ctx.ellipse(cx - 4, cy - 9, 7, 2.5, 0, 0, TAU); ctx.fill(); }
          if (emp) { if (sev > 0) glow(ctx, cx, cy, 60, RED, 0.5 * sev * (0.6 + 0.4 * pu)); ctx.strokeStyle = GOLD; ctx.lineWidth = 4; ctx.shadowColor = GOLD; ctx.shadowBlur = 12; if (k > 0) ctx.setLineDash([9, 7]); ctx.beginPath(); ctx.ellipse(cx, cy, 40, 20, 0, 0, TAU); ctx.stroke(); }
          ctx.restore(); }
      });
      enter(ctx, t, tUnc - 0.2, () => {
        const q = t - (tUnc + 0.07); if (q < 0) return;
        const w1 = hud.numeral(ctx, '1%', 70, 1290, q, { size: 140, color: GOLD }); text(ctx, 'to', 280, 1286, { size: 64, weight: 700, fam: F.display, color: C.ink, alpha: clamp(q * 5) }); hud.numeral(ctx, '5%', 366, 1290, q - 0.12, { size: 140, color: GOLD });
        const q2 = prog(t, tRou, 0.3); text(ctx, 'get dry socket', 610, 1262, { size: 46, weight: 800, fam: F.display, color: C.ink, track: -1, alpha: clamp(q * 4) }); if (q2 > 0) mono(ctx, 'ROUTINE CASES', 612, 1306, { size: 26, alpha: q2 });
      });
      const s = prog(t, tSev5, 0.35, ease.outBack); if (s > 0) { ctx.save(); ctx.globalAlpha *= clamp(s * 2); rrect(ctx, 604, 1134, 310, 60, 30, { fill: RED }); text(ctx, 'severe pain', 759, 1178, { size: 42, weight: 800, fam: F.display, color: '#0A0D14', align: 'center', track: -0.5 }); ctx.restore(); }
    },
  };

  // ---- b6: the follow-up phone call at 24 hours (the phone turned, ringing); beside it the canals being filled: cone, gutta-percha from the apex up, heated plugger.
  const tND = at('b6', 'next-day') - 0.1, tMo6 = at('b6', 'most') - 0.08, tFil = at('b6', 'filling') - 0.1;
  const handset = (ctx, s) => { ctx.save(); ctx.strokeStyle = '#FFFFFF'; ctx.fillStyle = '#FFFFFF'; ctx.lineCap = 'butt'; ctx.lineWidth = 9 * s; ctx.beginPath(); ctx.arc(0, 30 * s, 40 * s, PI * 1.25, PI * 1.75); ctx.stroke();
    for (const k of [-1, 1]) { ctx.save(); ctx.translate(k * 28 * s, 3 * s); ctx.rotate(k * 0.82); ctx.beginPath(); ctx.roundRect(-13 * s, -8 * s, 26 * s, 20 * s, 6 * s); ctx.fill(); ctx.restore(); } ctx.restore(); };
  const s6 = {
    id: 'call', t0: T.b6 - 0.25, t1: T.b7 + 0.25, accent: '#B8862A',
    state(t) { const O = OBw(), cn = ease.io2(inv(T.b6 + 0.1, T.b6 + 1.3, t)), gp = ease.io2(inv(T.b6 + 1.2, tND + 0.5, t)), pl = ease.out3(inv(tND + 0.2, tND + 0.9, t)); return { gp, cone: lerp(-12, O.cD.uWL, cn), plug: pl > 0 ? [lerp(9, 0.2, pl) + 0.9 * (0.5 + 0.5 * Math.sin(t * 5.5)) * pl, 0] : null, pl }; },
    draw(ctx, t) {
      const P = PHw(), O = OBw(), z = inv(this.t0, this.t1, t), s = this.state(t);
      clipR(ctx, 396, 0, 684, 1920, () => { const p = O.lp(0, 0); st.aim(p.x, p.y, 716, 868, lerp(29, 31.5, z), { az: lerp(-0.14, 0.06, z), el: 0.04 }); const g = pv(O.lp(0, 3, 1)); glow(ctx, g[0], g[1], 300, RED, 0.26 * prog(t, tMo6, 0.5) * (0.8 + 0.2 * Math.sin(t * 5))); st.draw(ctx, O.rig, t, tt => O.set(this.state(tt)), { ...JL(t), bloom: 0.22 });
        if (s.plug) { const h = pv(O.tip()), k = st.project(0, 1, 0)[1] - st.project(0, 0, 0)[1]; glow(ctx, h[0], h[1] + k * (s.plug[0] + 1.3), 46, '#FF8A2A', 0.55 * s.pl * (0.75 + 0.25 * Math.sin(t * 9))); } });
      clearHead(ctx); eraseBelow(ctx, 1190, 1240);
      const ppm = 8.7, az = 0.62 + 0.05 * Math.sin(t * 0.9), ring = 0.5 + 0.5 * Math.sin(t * 34) * (((t - this.t0) % 1.3) < 0.55 ? 1 : 0);
      st.aim(0, 0, 216, 896 + 2 * ring, ppm, { az, el: 0 }); st.draw(ctx, P.rig, t + 0.002, null, { ...kit.LIGHT.metal, envAngle: 0.4 + 0.5 * t, bloom: 0.2 });
      onScreen(ctx, ppm, r => { const cx = r.w / 2;
        text(ctx, 'Incoming call', cx, 74, { size: 36, weight: 700, fam: F.text, color: C.mute, align: 'center' });
        text(ctx, 'Follow-up', cx, 142, { size: 50, weight: 800, fam: F.display, color: C.ink, align: 'center', track: -1.2 });
        for (let k = 0; k < 2; k++) { const q = ((t * 0.9 + k / 2) % 1); ctx.save(); ctx.globalAlpha *= (1 - q) * 0.7; ctx.strokeStyle = '#3BD487'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, 300, 62 + q * 44, 0, TAU); ctx.stroke(); ctx.restore(); }
        circle(ctx, cx, 300, 60, { fill: '#1E9E5A' }); ctx.save(); ctx.translate(cx, 296); ctx.rotate(0.1 * (ring - 0.5)); handset(ctx, 1.05); ctx.restore();
        circle(ctx, cx - 62, 440, 30, { fill: '#C8343A' }); circle(ctx, cx + 62, 440, 30, { fill: '#1E9E5A' }); });
      // gold sound arcs coming off the phone's upper edge
      { const e = st.project(PW / 2 + 1, PH / 2 - 9, 0); for (let k = 0; k < 3; k++) { const q = ((t * 1.1 + k / 3) % 1); ctx.save(); ctx.globalAlpha *= (1 - q) * 0.9; ctx.strokeStyle = GOLD; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.shadowColor = GOLD; ctx.shadowBlur = 14; ctx.beginPath(); ctx.arc(e[0] - 6, e[1], 22 + q * 62, -0.85, 0.5); ctx.stroke(); ctx.restore(); } }
      plate(ctx, 236, 1122, '24 HOURS LATER', GOLD, prog(t, this.t0 + 0.5, 0.35), 30);
      // "Pain most common", then the plate widens for "after root canal filling"
      enter(ctx, t, tMo6 - 0.12, () => { const q2 = prog(t, tFil, 0.35, ease.out3), w = lerp(586, 870, q2); rrect(ctx, 60, 1218, w, 112, 20, { fill: rgba('#070A11', 0.92), stroke: rgba(RED, 0.6), width: 2 }); const q1 = t - tMo6;
        text(ctx, 'Pain most common', 88, 1294, { size: 62, weight: 800, fam: F.display, color: RED, track: -1.5, glow: 12, alpha: clamp(q1 * 6 + 0.4) });
        if (q2 > 0) { text(ctx, 'after root', 672, 1266, { size: 40, weight: 700, fam: F.text, color: C.ink, alpha: q2 }); text(ctx, 'canal filling', 672, 1310, { size: 40, weight: 700, fam: F.text, color: C.ink, alpha: q2 }); } });
    },
  };

  // ---- b7a: the registry search comes back empty.
  const tAnd = at('b7', 'and') - 0.1, tTurn = at('b7', 'turned') - 0.1;
  const s7a = {
    id: 'registry', t0: T.b7 - 0.25, t1: tAnd + 0.25, accent: '#3A4FD8',
    draw(ctx, t) { hud.emptyRegistry(ctx, 90, 590, 900, 660, { t, t0: this.t0 + 0.05, at: tTurn, query: 'root canal vs extraction, pain', columns: ['ID', 'DESIGN', 'PATIENTS', 'YEAR'] }); },
  };
  // ---- b7b: the two kinds of tooth. Saved: deep caries to a pulp horn, the pulp under it inflamed, sound walls. Pulled: crown broken down, necrotic pulp, caries below the crest, a crack down the root beside a V of lost bone.
  const tPul = at('b7', 'pulled') - 0.1, tSav = at('b7', 'saved') - 0.1, tDif = at('b7', 'differ') - 0.1;
  const s7b = {
    id: 'select', t0: tAnd - 0.25, t1: T.b8 + 0.25, accent: '#2A5FD0',
    draw(ctx, t) {
      const A = SVw(), Pl = PLw(), z = inv(this.t0, this.t1, t), ppm = lerp(29, 31, z), cy = 930, sway = 0.05 * Math.sin(t * 0.6);
      half(ctx, -1, () => { const p = A.lp(0, 0); st.aim(p.x, p.y, 268, cy, ppm, { az: 0.08 + sway, el: 0.04 }); st.draw(ctx, A.rig, t, null, { ...JL(t), bloom: 0.2 }); });
      half(ctx, 1, () => { const p = Pl.lp(0, 0); st.aim(p.x, p.y, 808, cy, ppm, { az: 0.1 + sway, el: 0.04 }); st.draw(ctx, Pl.rig, t + 0.001, null, { ...JL(t), bloom: 0.2 });
        if (!kit.pass.cover) { const c = pv(Pl.lp(1.6, 5.0, 1.5)), d = pv(Pl.lp(3.25, -3.6, 1.5)); tagIn(ctx, c[0], c[1], 40, -120, 'BROKEN DOWN', sw(t, tPul + 0.5, this.t1, 0.3), RED, 24); tagIn(ctx, d[0], d[1], 30, -170, 'CRACKED ROOT', sw(t, tDif, this.t1, 0.3), RED, 24); } });
      half(ctx, -1, () => { const p = A.lp(0, 0); st.aim(p.x, p.y, 268, cy, ppm, { az: 0.08 + sway, el: 0.04 }); const c = pv(A.tooth.pt('caries')); tagIn(ctx, c[0], c[1], -40, -120, 'DEEP CARIES', sw(t, tSav + 0.3, this.t1, 0.3), GOLD, 24); });
      clearHead(ctx, true); eraseBelow(ctx, 1240, 1290); seam(ctx, 600, 1230);
      plate(ctx, 268, 1168, 'SAVED', GOLD, prog(t, tSav, 0.35), 34); plate(ctx, 760, 1168, 'PULLED', RED, prog(t, tPul, 0.35), 34);
      mono(ctx, 'ILLUSTRATION OF SELECTION, NOT STUDY DATA', 540, 1318, { size: 24, align: 'center', alpha: prog(t, tDif, 0.4), track: 2 });
    },
  };

  // ---- b8a: a molar with a small cavity. The forceps come in from the right, close on it, hesitate, let go and leave. The same tooth is treated instead: opened to its caries, dam, clamp, file.
  const tDec = at('b8', 'Decide') - 0.15, tPoor = at('b8', 'poor') - 0.1, tPull8 = at('b8', 'pull') - 0.1;
  const ex8 = t => { const d = ease.io2(inv(T.b8 - 0.5, T.b8 + 0.45, t)), cl = ease.io2(inv(T.b8 + 0.4, T.b8 + 0.75, t)) * (1 - ease.io2(inv(tPoor, tPoor + 0.3, t))), away = ease.in2(inv(tPoor + 0.25, tPoor + 1.0, t)), q = inv(T.b8 + 0.75, tPoor, t); return { grip: lerp(5, 0, d) + 9 * away, side: lerp(15, 0, d) + 34 * away, open: 1 - cl, tilt: 0.045 * Math.sin(q * 11) * (q > 0 && q < 1 ? 1 : 0), lift: 0 }; };
  const s8a = {
    id: 'fear', t0: T.b8 - 0.25, t1: tDec + 0.25, accent: '#2A5FD0',
    draw(ctx, t) {
      const E = EX8w(), R = RC8w(), z = inv(this.t0, this.t1, t), x = ease.io2(inv(tPull8 - 0.25, tPull8 + 0.35, t)), ppm = lerp(33, 36, z), o = { az: lerp(-0.14, 0.1, z), el: 0.04 };
      if (x < 1) { const p = E.lp(0, 0); st.aim(p.x, p.y, 520, 1000, ppm, { ...o, el: 0.2 }); st.draw(ctx, E.rig, t, tt => E.set(ex8(tt)), { ...JL(t), bloom: 0.2, alpha: 1 - x }); }
      if (x > 0) { const p = R.lp(0, 0); st.aim(p.x, p.y, 520, 1000, ppm, { ...o, el: 0.13 }); st.draw(ctx, R.rig, t + 0.001, tt => R.set({ u: lerp(-14, 11.5, ease.io2(inv(tPull8 + 0.1, tPull8 + 0.9, tt))) + 1.8 * Math.sin(tt * 3.4) * inv(tPull8 + 0.8, tPull8 + 1.1, tt), rot: 1.4 * Math.sin(tt * 6.2) }), { ...JL(t), bloom: 0.2, alpha: x }); }
      clearHead(ctx); eraseBelow(ctx, 1295, 1345);
      if (!kit.pass.cover) { const W = x < 0.5 ? E : R, p = W.lp(0, 0); st.aim(p.x, p.y, 520, 1000, ppm, { ...o, el: x < 0.5 ? 0.2 : 0.13 }); const c = x < 0.5 ? pv(W.lp(0.2, 1.7, 5.0)) : pv(W.lp(2.9, 3.4, 1.5)); tagIn(ctx, c[0], c[1], x < 0.5 ? 240 : 225, x < 0.5 ? -200 : -150, x < 0.5 ? 'SMALL CAVITY' : 'DEEP CARIES', sw(t, this.t0 + 0.5, tPoor - 0.1, 0.25) + sw(t, tPull8 + 0.45, this.t1, 0.25), GOLD, 26); }
      const no = prog(t, tPoor, 0.3, ease.outBack);
      enter(ctx, t, at('b8', 'Fear') + 0.1, () => { const a = 1 - prog(t, tPull8 + 0.2, 0.3); if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; rrect(ctx, 60, 1150, 470, 150, 20, { fill: rgba('#070A11', 0.92), stroke: rgba(no > 0 ? RED : '#FFFFFF', 0.5), width: 2 }); text(ctx, 'Pull it', 92, 1222, { size: 60, weight: 800, fam: F.display, color: C.ink, track: -1.5 }); text(ctx, 'out of fear?', 92, 1280, { size: 50, weight: 800, fam: F.display, color: C.mute, track: -1 });
        if (no > 0) { ctx.globalAlpha *= clamp(no * 2); line(ctx, 80, 1208, 80 + 420 * no, 1208, { color: RED, width: 8, glow: 12 }); } ctx.restore(); });
      plate(ctx, 236, 640, 'POOR REASON', RED, sw(t, tPoor + 0.05, tPull8 + 0.2, 0.25), 30);
      plate(ctx, 250, 1220, 'ROOT CANAL', GOLD, prog(t, tPull8 + 0.4, 0.35), 30);
    },
  };

  // ---- b8b: four framed pictures, one per word. Each comes in with its picture, pops on its word; afterwards a slow gold sweep goes round the frames.
  const tW = [at('b8', 'restorability') - 0.1, at('b8', 'prognosis') - 0.1, at('b8', 'cost') - 0.1, at('b8', 'patient') - 0.1];
  const CARD = [[60, 626], [556, 626], [60, 990], [556, 990]], CW = 464, CH = 330, NAMES = ['RESTORABILITY', 'PROGNOSIS', 'COST', 'PATIENT PREFERENCE'];
  const s8b = {
    id: 'decide', t0: tDec - 0.25, t1: K.duration, accent: '#B8862A',
    draw(ctx, t) {
      const tIdle = tW[3] + 1.0, sweep4 = t > tIdle ? Math.floor((t - tIdle) / 0.6) % 4 : -1, sweepP = t > tIdle ? ((t - tIdle) / 0.6) % 1 : 0;
      const cardIn = (i, fn) => { const p = prog(t, tW[i], 0.4, ease.out3), [x, y] = CARD[i]; if (p <= 0) return;
        const q = clamp((t - tW[i]) / 0.55), pop = 1 + 0.15 * Math.sin(PI * q) * (1 - q * 0.3) + (sweep4 === i ? 0.03 * Math.sin(PI * sweepP) : 0), ox = x + CW / 2 + (i % 2 ? -40 : 40), oy = y + CH / 2 + (i < 2 ? 30 : -30);
        ctx.save(); ctx.globalAlpha *= p; ctx.translate(ox, oy + (1 - p) * 24); ctx.scale(pop, pop); ctx.translate(-ox, -oy); rrect(ctx, x, y, CW, CH, 18, { fill: '#0A1020', shadow: 30 }); clipR(ctx, x, y, CW, CH, () => fn(x, y, p));
        const fl = Math.exp(-Math.max(0, t - tW[i]) * 3) + (sweep4 === i ? Math.sin(PI * sweepP) : 0); ctx.save(); if (fl > 0.05) { ctx.shadowColor = GOLD; ctx.shadowBlur = 26 * fl; } rrect(ctx, x, y, CW, CH, 18, { stroke: GOLD, width: 3 + 3 * fl }); ctx.restore();
        const nm = NAMES[i], sz = i === 3 ? 24 : 26, w = measure(ctx, nm, { size: sz, weight: 800, fam: F.mono, track: 2.5 }) + 36; rrect(ctx, x + 22, y - 24, w, 46, 10, { fill: GOLD }); text(ctx, nm, x + 40, y + 9, { size: sz, weight: 800, fam: F.mono, color: '#0A0D14', track: 2.5 }); ctx.restore(); };
      const pics = [
        (x, y) => { const Cw = CRw(), re = t > tIdle ? 0.5 - 0.5 * Math.cos(((t - tIdle) / 2.4) * TAU) : 0, s = ease.io2(inv(tW[0] + 0.3, tW[0] + 0.9, t)) * (1 - 0.6 * re), p = Cw.lp(0, 0); st.aim(p.x, p.y + lerp(4.4, 3.4, s), x + CW / 2, y + 176, 22, { az: 0.22 + 0.1 * Math.sin(t * 0.6), el: 0.2 }); st.draw(ctx, Cw.rig, t, () => Cw.set(lerp(4.2, 0, s)), { ...JL(t), exposure: 0.8, bloom: 0.2 }); },
        (x, y) => { const Xr = XRw(), w = 168, h = w / Xr.scan.aspect, yy = y + 34, heal = prog(t, tW[1] + 0.3, 0.6, ease.out3);
          Xr.scan.draw(ctx, x + 36, yy, w, h, { r: 10, frame: true, lesions: [{ tooth: 1, root: 1, size: 3.0 }] }); ctx.save(); ctx.globalAlpha *= heal; Xr.scan.draw(ctx, x + CW - 36 - w, yy, w, h, { r: 10, frame: true, lesions: [{ tooth: 1, root: 1, size: 1.1 }] });
          line(ctx, x + 36 + w + 14, y + 180, x + CW - 36 - w - 22, y + 180, { color: GOLD, width: 5 }); ctx.fillStyle = GOLD; ctx.beginPath(); ctx.moveTo(x + CW - 36 - w - 8, y + 180); ctx.lineTo(x + CW - 36 - w - 26, y + 168); ctx.lineTo(x + CW - 36 - w - 26, y + 192); ctx.closePath(); ctx.fill(); ctx.restore(); },
        (x, y) => { ctx.save(); ctx.translate(x + CW / 2, y + 180); ctx.rotate(-0.025); rrect(ctx, -214, -128, 428, 262, 8, { fill: '#EDE7D6', shadow: 20 }); text(ctx, 'ESTIMATE', -194, -82, { size: 30, weight: 800, fam: F.mono, color: '#1A2238', track: 3 }); line(ctx, -194, -64, 194, -64, { color: '#1A2238', width: 3 });
          [['Root canal + crown', 0], ['Extraction + replacement', 1]].forEach(([s, k]) => { const yy = -18 + k * 88; text(ctx, s, -194, yy, { size: 30, weight: 700, fam: F.text, color: '#1A2238' }); text(ctx, '$', 60, yy + 46, { size: 34, weight: 800, fam: F.text, color: '#1A2238' }); line(ctx, 86, yy + 48, 194, yy + 48, { color: '#1A2238', width: 3 }); }); ctx.restore(); },
        (x, y) => { const b = (bx, by, w, h, col, flip, fn) => { ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(bx, by, w, h, 26); ctx.fill(); ctx.beginPath(); const tx = flip ? bx + w - 50 : bx + 50; ctx.moveTo(tx - 18, by + h - 2); ctx.lineTo(tx + (flip ? 26 : -26), by + h + 30); ctx.lineTo(tx + 18, by + h - 2); ctx.closePath(); ctx.fill(); fn(bx + w / 2, by + h / 2); };
          const q = prog(t, tW[3] + 0.35, 0.3, ease.outBack);
          b(x + 40, y + 58, 220, 110, '#2A5FD0', false, (cx, cy) => { for (let k = -1; k <= 1; k++) circle(ctx, cx + k * 44, cy - 7 * Math.max(0, Math.sin(t * 5 - k * 0.9)), 13, { fill: '#FFFFFF' }); });
          if (q > 0) { ctx.save(); ctx.globalAlpha *= clamp(q * 2); b(x + 204, y + 172, 220, 110, GOLD, true, (cx, cy) => { ctx.strokeStyle = '#0A0D14'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(cx - 36, cy + 2); ctx.lineTo(cx - 10, cy + 26); ctx.lineTo(cx + 38, cy - 24); ctx.stroke(); }); ctx.restore(); } },
      ];
      // the card that is popping is drawn last, on top of its neighbours
      const order = [0, 1, 2, 3].sort((a, b) => (Math.abs(t - tW[a] - 0.27) < 0.3 ? 1 : 0) - (Math.abs(t - tW[b] - 0.27) < 0.3 ? 1 : 0));
      for (const i of order) cardIn(i, pics[i]);
      enter(ctx, t, this.t0 + 0.1, () => text(ctx, 'Decide on', 60, 590, { size: 50, weight: 800, fam: F.display, color: GOLD, track: -1 }));
    },
  };

  // ══════════════════════════════════════════════════════════════ cover: the two treatments, headline below
  const cover = {
    t: 2.0, clean: true, text: { pillColor: GOLD, y: 1290, size: 150, subY: 1560 },
    draw(ctx) {
      { const g = ctx.createRadialGradient(540, 700, 60, 540, 700, 1200); g.addColorStop(0, '#12224A'); g.addColorStop(0.55, '#0A1226'); g.addColorStop(1, '#05070B'); ctx.fillStyle = g; ctx.fillRect(0, 0, OW, 1920); }
      duel(ctx, 2.0, 806, 27, () => ({ lift: 5, tilt: 0.03, grip: 0, open: 0, blood: 0.9 }), { glow: 0.4 });
      fadeTop(ctx, 180, 300); eraseBelow(ctx, 1010, 1080);
      plate(ctx, 262, 936, 'ROOT CANAL', GOLD, 1, 30); plate(ctx, 808, 936, 'EXTRACTION', RED, 1, 30);
    },
  };

  return {
    scenes: [s1, s2a, s2b, s3, s4a, s4b, s5a, s5b, s6, s7a, s7b, s8a, s8b], cover,
    chrome: { headlines: { b2: { size: 74 } }, chapters: { b2: 'US COHORT', b3: 'SAME COHORT', b4: 'PATIENT SURVEY', b5: 'COCHRANE REVIEW', b6: 'PHONE SURVEY' } },
  };
}
