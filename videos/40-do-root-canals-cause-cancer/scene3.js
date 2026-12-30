// Do root canals cause cancer?  kit3 version (dark stage, lit 3D objects, instrument panels).
// Claims are gold/orange and always carry their label; teeth, bone, cells and organs keep their real colours.
// Worlds (each built on first use):
//   H      the root canal treated lower molar, cut open in its own bone block (b1, b2 inset, b5, b6, b8, end of b10, cover)
//   I      the same molar untreated: open access, empty dark canals, lesion; files, forceps, dam and clamp (b7, b8, b10)
//   K      a molar with caries into dentin (b6)
//   cells  a round microscope field of tumour cells, optionally inside a duct wall (b1, b2, cover)
//   pens   the 1920s bench: extracted molar with an amalgam, two trays, a patch of shaved skin with a closed incision (b3)
//   page   Price's printed page, a highlighter and a red pencil (b4)
//   organs esophagus, stomach, duodenum, pancreas (b7, b8)
//   film   the radiograph (b9, b10), 2D
export function build({ K, at, beats, kit }) {
  const { C, F, TAU, OW, clamp, lerp, inv, ease, prog, rgba, THREE, mulberry32 } = kit;
  const { text, panel, rrect, line, glow, tag, sw, fadeTop, measure, polyline, circle } = kit;
  const [teeth, tissue, tools, hud] = kit.need('teeth', 'tissue', 'tools', 'hud');
  const st = kit.stage(), B = K.B, PI = Math.PI, GOLD = C.yellow, CLAIM = C.orange;
  const TL = { ...tissue.LIGHTS }, ML = { ...kit.LIGHT.metal };
  const JL = (t, o = {}) => ({ ...TL, exposure: 0.74, envIntensity: 0.62, key: 0.62, rim: 1.5, envAngle: 4.5 + 0.32 * Math.sin(t * 0.8), ...o });   // 4.2-4.8: warm, no white-out (0.7-1.5 and 3.6 wash the section out)
  const lazy = f => { let v; return () => (v ??= f()); };
  const mono = (ctx, s, x, y, o = {}) => text(ctx, s, x, y, { size: 30, weight: 700, fam: F.mono, color: C.mute, track: 3, ...o });
  const eraseBelow = (ctx, y0, y1) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'destination-out'; const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); ctx.fillStyle = g; ctx.fillRect(0, y0, OW, 1920 - y0); ctx.restore(); };
  const trip = (t, a, b) => { const d = b - a; return Math.min(ease.io2(inv(a, a + d * 0.4, t)), 1 - ease.io2(inv(b - d * 0.4, b, t))); };
  const pv = v => st.project(v.x, v.y, v.z);
  const tagIn = (ctx, x, y, dx, dy, str, p, color, size = 30) => { const w = measure(ctx, str, { size, weight: 800, fam: F.mono, track: 3 }) + size * 1.2; let bx = x + dx; if (dx < 0) bx = clamp(bx, 60 + w, 1020); else bx = clamp(bx, 60, 1020 - w); tag(ctx, x, y, bx - x, dy, str, p, color, size); };
  const enter = (ctx, t, t0, fn, dur = 0.5) => { const p = prog(t, t0, dur, ease.out3); if (p <= 0) return; ctx.save(); ctx.globalAlpha *= p; ctx.translate(0, (1 - p) * 26); fn(p); ctx.restore(); };
  const half = (ctx, side, fn) => { ctx.save(); ctx.beginPath(); if (side < 0) ctx.rect(0, 0, 536, 1920); else ctx.rect(544, 0, 536, 1920); ctx.clip(); fn(); ctx.restore(); };
  const clearHead = (ctx, two) => fadeTop(ctx, two ? 530 : 450, two ? 670 : 620);
  // a boxed mono label centred on x (kept inside 60..1020)
  const label = (ctx, str, cx, y, p, color = C.ink, size = 30) => { if (p <= 0) return; const w = measure(ctx, str, { size, weight: 800, fam: F.mono, track: 3 }) + size * 1.3, x = clamp(cx - w / 2, 60, 1020 - w), h = size * 1.75; ctx.save(); ctx.globalAlpha *= clamp(p); rrect(ctx, x, y - h / 2, w, h, 9, { fill: rgba('#070A11', 0.9), stroke: rgba(color, 0.75), width: 2 }); text(ctx, str, x + w / 2, y + size * 0.35, { size, weight: 800, fam: F.mono, color, track: 3, align: 'center' }); ctx.restore(); };
  // a two-line plate: mono title, plain sub line
  const plate2 = (ctx, x, y, w, title, sub, color, p, o = {}) => { if (p <= 0) return; const h = sub ? 112 : 66; ctx.save(); ctx.globalAlpha *= clamp(p); ctx.translate(0, (1 - clamp(p)) * 14); rrect(ctx, x, y, w, h, 12, { fill: rgba('#070A11', 0.9), stroke: rgba(color, 0.7), width: 2 }); mono(ctx, title, x + 22, y + 44, { color, weight: 800, size: o.size ?? 30 }); if (sub) text(ctx, sub, x + 22, y + 92, { size: o.subSize ?? 36, weight: 700, fam: F.text, color: o.subColor ?? C.ink }); ctx.restore(); };
  const polish = (jaw, list) => {
    const fm = jaw.face.material; fm.clearcoat = 0.6; fm.clearcoatRoughness = 0.2; fm.envMapIntensity = 0.85; fm.color.setScalar(0.8);
    for (const h of list) {
      const cm = h.parts.cap.material; cm.clearcoat = 0.65; cm.clearcoatRoughness = 0.14; cm.envMapIntensity = 0.85; cm.color.setScalar(0.9);
      const u = h.parts.body.material.userData.u; if (u && u.uDen) { u.uDen.value.set('#5E4A30'); u.uEnCut.value.set('#8D8672'); }
    }
  };
  const OUT = -40;

  // ══════════════════════════════════════════════════════════════ world: the molar in its bone block
  // kind: 'treated' (gutta-percha, white composite) | 'open' (access cut, canals empty: b10) | 'necrotic' (never treated: caries to the pulp, dead pulp: b7, b8)
  // a flat white composite laid over the painted section: smooth outline traced from the section itself, glossy, thin darker margin
  const compositeFace = tooth => {
    const cap = tooth.parts.cap; if (!cap || !cap.material.map) return null;
    const img = cap.material.map.image, W = img.width, H = img.height, d = img.data; cap.geometry.computeBoundingBox(); const bb = cap.geometry.boundingBox;
    const m = new OffscreenCanvas(W, H), mc = m.getContext('2d'), id = mc.createImageData(W, H); let n = 0;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = (i + j * W) * 4, hit = Math.abs(d[k] - 200) < 9 && Math.abs(d[k + 1] - 210) < 9 && Math.abs(d[k + 2] - 216) < 9 && d[k + 3] > 200, q = (i + (H - 1 - j) * W) * 4; if (hit) { id.data[q] = id.data[q + 1] = id.data[q + 2] = id.data[q + 3] = 255; n++; } }
    if (n < 200) return null;
    mc.putImageData(id, 0, 0);
    const o = new OffscreenCanvas(W, H), oc = o.getContext('2d'), bl = Math.max(2, W / 300); oc.filter = `blur(${bl.toFixed(1)}px)`; oc.drawImage(m, 0, 0); oc.filter = 'none';
    const od = oc.getImageData(0, 0, W, H), e = od.data, R = mulberry32(9);
    for (let k = 0; k < e.length; k += 4) { const al = e[k + 3] / 255, u = clamp((al - 0.5) / 0.22), g = 1 - 0.03 * R(); e[k] = lerp(150, 237, u) * g; e[k + 1] = lerp(140, 232, u) * g; e[k + 2] = lerp(122, 220, u) * g; }
    oc.putImageData(od, 0, 0);
    const tx = new THREE.CanvasTexture(o); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
    const g = new THREE.PlaneGeometry(bb.max.x - bb.min.x, bb.max.y - bb.min.y); g.translate((bb.max.x + bb.min.x) / 2, (bb.max.y + bb.min.y) / 2, bb.max.z + 0.05);
    const mesh = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ map: tx, alphaTest: 0.5, roughness: 0.25, clearcoat: 0.6, clearcoatRoughness: 0.15, envMapIntensity: 0.7 })); mesh.renderOrder = 3; tooth.group.add(mesh);
    if (tooth.parts.restoration) tooth.parts.restoration.material = new THREE.MeshPhysicalMaterial({ color: '#EDE8DC', roughness: 0.3, clearcoat: 0.5, envMapIntensity: 0.6, clippingPlanes: tooth.parts.restoration.material.clippingPlanes });
    return mesh;
  };
  // a swept bar: flat across the path (rx, in the picture plane) and thin through it (rz)
  const sweepBar = (pts, rx, rz, mat, N = 64, Cn = 22) => { const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2]))), pos = [], idx = [], n = new THREE.Vector3(), bq = new THREE.Vector3();
    for (let i = 0; i <= N; i++) { const u = i / N, p = curve.getPointAt(u), T = curve.getTangentAt(u), cap = Math.sqrt(Math.max(0, 1 - Math.pow(1 - Math.min(u / 0.035, 1), 2))) * Math.sqrt(Math.max(0, 1 - Math.pow(1 - Math.min((1 - u) / 0.02, 1), 2))); n.set(T.y, -T.x, 0).normalize(); bq.crossVectors(T, n).normalize(); const a = rx(u) * cap, b = rz(u) * cap;
      for (let k = 0; k <= Cn; k++) { const an = (k / Cn) * TAU, c = Math.cos(an), s2 = Math.sin(an); pos.push(p.x + n.x * a * c + bq.x * b * s2, p.y + n.y * a * c + bq.y * b * s2, p.z + n.z * a * c + bq.z * b * s2); } }
    for (let i = 0; i < N; i++) for (let k = 0; k < Cn; k++) { const a = i * (Cn + 1) + k, b = a + Cn + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); return new THREE.Mesh(geo, mat); };
  const mkMolar = (name, kind) => lazy(() => {
    const rig = st.rig(name), open = kind === 'open', nec = kind === 'necrotic';
    const tooth = nec ? teeth.mandMolar(rig, { view: 'cut', pulp: 'necrotic', caries: { at: 'occlusal', size: 3.3, cavity: true }, capRes: 84 })
      : teeth.mandMolar(rig, { view: 'cut', canals: 'filled', restoration: open ? false : 'composite', pulp: false, fill: { short: 0.7 }, capRes: 84 });
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: 18.6, pad: 3.2, pxmm: 84, teeth: tissue.row([{ ext: tooth }], { center: 0 }) });
    polish(jaw, [tooth]);
    if (kind === 'treated') compositeFace(tooth);
    if (nec) for (const k of Object.keys(tooth.parts)) if (/^pulp/.test(k)) { const m = tooth.parts[k].material; m.color.set('#66524A'); m.roughness = 0.7; }
    const g = tooth.group, home = g.position.clone();
    tooth.parts.cap.geometry.computeBoundingBox(); const cz = tooth.parts.cap.geometry.boundingBox.max.z;
    // the wall of each canal: one material per world so its colour can follow the state
    const walls = Object.keys(tooth.parts).filter(k => /^wall/.test(k)).map(k => tooth.parts[k]);
    const wallM = walls.length && !nec ? walls[0].material.clone() : null; if (wallM) { wallM.roughness = 0.5; wallM.clearcoat = 0.5; wallM.clearcoatRoughness = 0.3; walls.forEach(m => (m.material = wallM)); }
    // the socket behind the tooth: a shaded wall, so an empty socket is a dark hollow
    { const cv = new OffscreenCanvas(256, 512), x = cv.getContext('2d'); let gr = x.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#5A2A26'); gr.addColorStop(0.5, '#33161A'); gr.addColorStop(1, '#170A0E'); x.fillStyle = gr; x.fillRect(0, 0, 256, 512);
      gr = x.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(0.35, 'rgba(0,0,0,0)'); gr.addColorStop(0.65, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.55)'); x.fillStyle = gr; x.fillRect(0, 0, 256, 512);
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(11.6, 16.5), new THREE.MeshPhysicalMaterial({ map: tx, roughness: 0.4, clearcoat: 0.6 })); m.position.set(home.x, home.y - 6.6, -0.7); jaw.group.add(m); }
    const rimL = tissue.lesion(rig, jaw, { tooth: 0, root: 0, size: 0, style: 'void', color: '#C23A44', soft: 0.5 });
    const coreL = tissue.lesion(rig, jaw, { tooth: 0, root: 0, size: 0, style: 'void', color: '#1A080C', soft: 0.35 });
    const cn = n => tooth.canals.find(c => c.name === n) || tooth.canals[n === 'M' ? 0 : tooth.canals.length - 1];
    const files = open ? ['M', 'D'].map(n => { const c = cn(n); const f = tools.kFile(null, { parent: g, size: 25, len: 19.2, stop: 17.2, path: c, uTip: OUT, pos: [0, 0, c.z + 0.12], env: 1.8 }); f.parts.handle.scale.set(0.92, 0.62, 0.92); return { c, f }; }) : [];
    // rubber dam (the half behind the section, both sides of the clamp) and the clamp at the neck
    const dam = new THREE.Group(); jaw.group.add(dam);
    if (!nec) { const geo = new THREE.PlaneGeometry(46, 15, 60, 16); geo.rotateX(-PI / 2); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i) - 7.7, r = Math.hypot(x / 1.25, z); p.setZ(i, z); p.setY(i, -1.3 * Math.exp(-Math.max(0, r - 4.2) / 1.1) + 0.45 * Math.sin(x * 0.38 + 0.7) * Math.sin(z * 0.33) * (1 - Math.exp(-r / 7)) - 0.0022 * x * x); } geo.computeVertexNormals();
      const sheet = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: '#2F78D6', roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.35, side: THREE.DoubleSide, envMapIntensity: 0.9 })); sheet.position.set(home.x, home.y + 1.9, 0); dam.add(sheet);
      const cl = tools.clamp3(null, { parent: dam, width: 9.6, env: 1.5 }); cl.set({ pos: [home.x, home.y + 0.55, -4.9] }); }
    // extraction forceps: two steel beaks, one on the facial and one on the lingual side of the neck, meeting in a joint above and distal to the crown
    const forceps = new THREE.Group(); g.add(forceps);
    if (nec) { const steel = tools.mat.steel(1.5, 0.2), satin = tools.mat.steel(1.3, 0.4, 0xaeb6c2);
      const wB = u => lerp(1.55, 1.05, clamp(u * 1.6)), tB = u => lerp(0.34, 0.8, clamp(u * 1.5));
      const fac = [[0.5, -0.1, cz + 0.42], [0.9, 2.4, cz + 1.0], [1.8, 5.2, cz + 1.5], [3.4, 7.9, cz + 1.7], [5.8, 9.7, cz + 0.4], [8.4, 10.4, cz - 1.5]];
      const lin = [[-0.4, -0.1, cz - 4.6], [-0.7, 2.4, cz - 5.3], [-0.5, 5.4, cz - 5.7], [0.9, 8.6, cz - 5.5], [4.4, 10.6, cz - 4.2], [8.4, 10.4, cz - 2.9]];
      forceps.add(sweepBar(fac, wB, tB, steel), sweepBar(lin, wB, tB, steel));
      const hF = [[8.4, 10.4, cz - 1.5], [10.4, 10.75, cz - 2.9], [13, 10.95, cz - 4.4], [19, 11.2, cz - 5.6]], hL = [[8.4, 10.4, cz - 2.9], [10.4, 10.75, cz - 1.5], [13, 10.95, cz - 0.2], [19, 11.2, cz + 1.0]];
      forceps.add(sweepBar(hF, () => 1.0, () => 0.85, satin, 40), sweepBar(hL, () => 1.0, () => 0.85, satin, 40));
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 2.3, 40), steel); pin.rotation.z = 0.17; pin.position.set(9.4, 10.58, cz - 2.2); forceps.add(pin);
      const scr = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 2.6, 24), satin); scr.rotation.z = 0.17; scr.position.copy(pin.position); forceps.add(scr); }
    const lp = (x, y, z = 0) => tooth.pt([x, y, z]);
    // s: { gp 0..1, clean 0..1 (canal walls pale), lesion mm, lift mm, fileM / fileD (u of the tip | null), rot, forceps, dam }
    const set = (s = {}) => {
      if (!nec) { const gp = s.gp ?? (open ? 0 : 1); tooth.set({ gp });
        if (wallM) { if (gp > 0.02) wallM.color.set('#EFE9D8'); else wallM.color.set('#3A2A1C').lerp(new THREE.Color('#D9C8A2'), clamp(s.clean || 0)); } }
      const L = s.lesion || 0; rimL.update({ size: L > 0 ? L + 0.45 : 0 }); coreL.update({ size: L });
      g.position.set(home.x, home.y + (s.lift || 0), home.z);
      files.forEach((q, i) => { const u = i ? s.fileD : s.fileM; q.f.group.visible = u != null && u > OUT + 1; if (q.f.group.visible) q.f.update({ uTip: u, rot: s.rot || 0, stop: 17.2 }); });
      forceps.visible = !!s.forceps; dam.visible = !!s.dam;
    };
    const apexM = () => { const c = cn('M'); const p = c.at(c.uEnd); return lp(p.x, p.y, 0.3); };
    return { rig, tooth, jaw, set, lp, cn, apexM, home, cz };
  });
  const Hw = mkMolar('molarT', 'treated'), Iw = mkMolar('molarI', 'open'), Nw = mkMolar('molarN', 'necrotic');
  const aimT = (W, lx, ly, sx, sy, ppm, o) => { const p = W.lp(lx, ly); st.aim(p.x, p.y - (W.tooth.group.position.y - W.home.y), sx, sy, ppm, o); };

  // ══════════════════════════════════════════════════════════════ world: a molar with caries into dentin (b6)
  const Kw = lazy(() => {
    const rig = st.rig('molarK');
    const tooth = teeth.mandMolar(rig, { view: 'cut', pulp: true, caries: { at: 'occlusal', size: 2.9, cavity: true }, capRes: 84 });
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: 18.6, pad: 3.2, pxmm: 84, teeth: tissue.row([{ ext: tooth }], { center: 0 }) });
    polish(jaw, [tooth]);
    for (const k of Object.keys(tooth.parts)) if (/^pulp/.test(k)) { const m = tooth.parts[k].material; m.color.set('#C8626A'); m.roughness = 0.6; m.clearcoat = 0.15; m.envMapIntensity = 0.5; }
    { const u = tooth.parts.body.material.userData.u; if (u && u.uLesB) { u.uLesB.value.set('#2A1612'); u.uLesA.value.set('#7A4E2A'); } }
    return { rig, tooth, jaw, home: tooth.group.position.clone(), lp: (x, y, z = 0) => tooth.pt([x, y, z]) };
  });

  // ══════════════════════════════════════════════════════════════ world: a microscope field of tumour cells
  const FR = 10;
  const Cw = lazy(() => {
    const rig = st.rig('cells'), R = mulberry32(40), G = new THREE.Group(); rig.add(G);
    const field = new THREE.Mesh(new THREE.CircleGeometry(FR, 96), new THREE.MeshPhysicalMaterial({ color: '#2A1430', roughness: 0.45, clearcoat: 0.9, clearcoatRoughness: 0.2, envMapIntensity: 0.6 })); field.position.z = -1.0; rig.add(field);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(FR + 0.45, 0.6, 24, 128), new THREE.MeshStandardMaterial({ color: '#C9D2E0', metalness: 1, roughness: 0.24, envMapIntensity: 2.2 })); rig.add(ring);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(FR + 1.25, 0.3, 16, 128), new THREE.MeshStandardMaterial({ color: '#141C30', metalness: 0.9, roughness: 0.35, envMapIntensity: 1.6 })); ring2.position.z = -0.3; rig.add(ring2);
    const bodyM = ['#D77BA6', '#C4649A', '#E08FB6', '#B9588F'].map(c => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.25, envMapIntensity: 0.7 }));
    const nucM = ['#3F2470', '#4E2C86', '#2F1A58'].map(c => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.3, clearcoat: 0.8, envMapIntensity: 0.8 }));
    const sph = new THREE.SphereGeometry(1, 28, 20), cells = [];
    for (let i = 0; i < 900 && cells.length < 64; i++) { const a = R() * TAU, d = Math.sqrt(R()) * (FR - 1.2), r = 0.95 + R() * R() * 1.25, x = Math.cos(a) * d, y = Math.sin(a) * d;
      if (cells.some(c => Math.hypot(c.x - x, c.y - y) < (c.r + r) * 0.86)) continue;
      const gc = new THREE.Group(); gc.position.set(x, y, 0); gc.rotation.z = R() * PI; const ax = 0.85 + R() * 0.4;
      const b = new THREE.Mesh(sph, bodyM[(R() * 4) | 0]); b.scale.set(r * ax, r / ax, r * 0.55); gc.add(b);
      const two = R() < 0.18 && r > 1.3, nr = r * (0.46 + R() * 0.16);
      for (let k = 0; k < (two ? 2 : 1); k++) { const n = new THREE.Mesh(sph, nucM[(R() * 3) | 0]); n.scale.set(nr * (0.85 + R() * 0.4) * (two ? 0.72 : 1), nr * (0.8 + R() * 0.35) * (two ? 0.72 : 1), nr * 0.5); n.position.set((two ? (k ? 0.42 : -0.42) * r : (R() - 0.5) * 0.3 * r), (R() - 0.5) * 0.25 * r, r * 0.34); gc.add(n); }
      G.add(gc); cells.push({ x, y, r, d, gc, ph: R() * TAU }); }
    // duct wall: one smooth band; tumour cells fill the lumen
    const duct = new THREE.Mesh(new THREE.TorusGeometry(7.6, 0.75, 24, 128), new THREE.MeshPhysicalMaterial({ color: '#E7B3A2', roughness: 0.45, clearcoat: 0.6, envMapIntensity: 0.7 })); duct.scale.z = 0.6; G.add(duct);
    const set = (s = {}) => { G.rotation.z = s.spin || 0; duct.visible = !!s.duct; cells.forEach(c => { c.gc.visible = !s.duct || c.d + c.r < 7.0; const k = 1 + 0.035 * Math.sin((s.time || 0) * 1.6 + c.ph); c.gc.scale.setScalar(k); }); };
    return { rig, set };
  });
  const drawCells = (ctx, t, cx, cy, Rpx, duct, o = {}) => { const W = Cw(); st.aim(0, 0, cx, cy, Rpx / (FR + 1.4), { az: 0.1 * Math.sin(t * 0.6), el: 0.08 }); st.draw(ctx, W.rig, t + 0.002, tt => W.set({ spin: tt * 0.06, time: tt, duct }), { ...TL, exposure: 0.82, key: 0.7, rim: 1.2, bloom: 0.22, ...o }); };

  // ══════════════════════════════════════════════════════════════ world: the 1920s bench (b3)
  // tiled lab wall, the extracted molar, and two pens (trays with bedding and a water bottle). Pen A holds a pad of shaved skin:
  // the tooth slides under it through a short incision, a smooth dome rises, the incision is closed with five sutures. Pen B: bedding and bottle only.
  const TILT = 0.72, YA = -24, YB = YA - 11.7, SLAB = [-0.6, 1.2, 0], TOPY = 1.9;
  const trayW = (yT, x, y, z) => [x, yT + y * Math.cos(TILT) - z * Math.sin(TILT), y * Math.sin(TILT) + z * Math.cos(TILT)];
  const Pw = lazy(() => {
    const rig = st.rig('pens'), R = mulberry32(1923);
    const tooth = teeth.mandMolar(rig, { view: 'whole', restoration: 'amalgam', pulp: false });
    { const cv = new OffscreenCanvas(512, 512), x = cv.getContext('2d'); x.fillStyle = '#16244A'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const v = 0.82 + 0.3 * R(); x.fillStyle = `rgb(${10 * v | 0},${19 * v | 0},${46 * v | 0})`; x.beginPath(); x.roundRect(i * 256 + 5, j * 256 + 5, 246, 246, 10); x.fill(); const g = x.createLinearGradient(i * 256, j * 256, i * 256 + 256, j * 256 + 256); g.addColorStop(0, 'rgba(120,150,220,0.10)'); g.addColorStop(0.5, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(i * 256 + 5, j * 256 + 5, 246, 246); }
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(2.2, 3.2); tx.anisotropy = 4;
      const wall = new THREE.Mesh(new THREE.PlaneGeometry(130, 190), new THREE.MeshPhysicalMaterial({ map: tx, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.25, envMapIntensity: 0.55 })); wall.position.set(0, -18, -9); rig.add(wall); }
    const navy = new THREE.MeshPhysicalMaterial({ color: '#0E1730', roughness: 0.5, clearcoat: 0.5, clearcoatRoughness: 0.3, envMapIntensity: 0.6 }), gold = new THREE.MeshStandardMaterial({ color: '#D9A93A', metalness: 1, roughness: 0.26, envMapIntensity: 2 });
    const chipG = new THREE.BoxGeometry(1, 0.1, 0.44), chipM = new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', roughness: 0.8, envMapIntensity: 0.4 });
    const glassM = new THREE.MeshPhysicalMaterial({ color: '#CFE3F7', transparent: true, opacity: 0.3, roughness: 0.05, clearcoat: 1, envMapIntensity: 1.6, depthWrite: false }), waterM = new THREE.MeshPhysicalMaterial({ color: '#3F8FE0', roughness: 0.12, clearcoat: 1, envMapIntensity: 1.1 }), steel = tools.mat.steel(1.5, 0.25);
    const mkTray = (yT, withSlab) => { const gT = new THREE.Group(); gT.position.set(0, yT, 0); gT.rotation.x = TILT; rig.add(gT);
      gT.add(new THREE.Mesh(new THREE.BoxGeometry(16.4, 1.0, 10.4), navy));
      for (const [w, d, px, pz] of [[16.9, 0.5, 0, 5.2], [16.9, 0.5, 0, -5.2], [0.5, 10.4, 8.2, 0], [0.5, 10.4, -8.2, 0]]) { const r = new THREE.Mesh(new THREE.BoxGeometry(w, 1.7, d), gold); r.position.set(px, 0.6, pz); gT.add(r); }
      // bedding: flat wood chips
      const n = 190, im = new THREE.InstancedMesh(chipG, chipM, n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), ps = new THREE.Vector3(), col = new THREE.Color(); let k = 0;
      for (let i = 0; i < 4000 && k < n; i++) { const x = (R() - 0.5) * 15.2, z = (R() - 0.5) * 9.2; if (withSlab && Math.abs(x - SLAB[0]) < 6.3 && Math.abs(z) < 3.6) continue; e.set((R() - 0.5) * 0.7, R() * TAU, (R() - 0.5) * 0.7); q.setFromEuler(e); sc.set(0.6 + R() * 0.9, 1, 0.7 + R() * 0.8); ps.set(x, 0.58 + R() * 0.32, z); m4.compose(ps, q, sc); im.setMatrixAt(k, m4); const v = 0.75 + R() * 0.25; col.setRGB(0.86 * v, 0.72 * v, 0.5 * v); im.setColorAt(k, col); k++; }
      im.count = k; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; gT.add(im);
      // water bottle hanging outside the right wall, cap down, sipper tube over the wall
      const bt = new THREE.Group(); bt.position.set(9.9, 3.4, -1.6); gT.add(bt);
      const water = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.98, 3.0, 40), waterM); water.position.y = -0.6; bt.add(water);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 4.4, 48), glassM); body.renderOrder = 4; bt.add(body);
      const top = new THREE.Mesh(new THREE.SphereGeometry(1.15, 40, 16, 0, TAU, 0, PI / 2), glassM); top.position.y = 2.2; top.scale.y = 0.45; top.renderOrder = 4; bt.add(top);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.7, 0.8, 40), steel); cap.position.y = -2.6; bt.add(cap);
      const sip = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 2.5, 20), steel); sip.rotation.z = -0.95; sip.position.set(-1.0, -3.6, 0); bt.add(sip);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), steel); ball.position.set(-2.02, -4.33, 0); bt.add(ball);
      return gT; };
    const tA = mkTray(YA, true), tB = mkTray(YB, false);
    const skinM = new THREE.MeshPhysicalMaterial({ color: '#E9C0B0', emissive: '#B9796A', emissiveIntensity: 0.32, roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.28, envMapIntensity: 0.75, sheen: 0.4, sheenColor: new THREE.Color('#FFD9CC'), sheenRoughness: 0.5 });
    const SW = 12, SD = 6.6, sg = new THREE.BoxGeometry(SW, 1.4, SD, 84, 2, 46), base0 = sg.attributes.position.array.slice();
    const slab = new THREE.Mesh(sg, skinM); slab.position.set(SLAB[0], SLAB[1], SLAB[2]); tA.add(slab);
    const dome = (x, z, b, dz) => 1.45 * b * Math.exp(-(Math.pow(x / 2.2, 2) + Math.pow((z - dz) / 1.6, 2)));
    const CZ = 1.75, cut = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.05, 1), new THREE.MeshStandardMaterial({ color: '#6A1F28', roughness: 0.6 })); slab.add(cut);
    const thread = new THREE.MeshPhysicalMaterial({ color: '#1A2A72', roughness: 0.4, clearcoat: 0.6 });
    const sut = [0, 1, 2, 3, 4].map(i => { const gS = new THREE.Group(), m = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.075, 12, 28, PI), thread); m.rotation.y = PI / 2; gS.add(m); const kn = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), thread); kn.position.set(0, 0.4, 0.06); gS.add(kn); gS.position.set(-2.0 + i * 1.0, 0.7, CZ); slab.add(gS); return gS; });
    // s: { tooth: [x, y, z, scale, rx, ry, rz] | null, slide 0..1 (tooth under the skin, dome up), closed 0..1, sutures 0..5, second 0..1 }
    const set = (s = {}) => {
      const q = s.tooth; tooth.group.visible = !!q; if (q) { tooth.group.position.set(q[0], q[1], q[2]); tooth.group.scale.setScalar(q[3]); tooth.group.rotation.set(q[4], q[5], q[6]); }
      tB.position.x = (1 - (s.second || 0)) * 30;
      const b = s.slide || 0, dz = lerp(1.1, -0.75, b), p = sg.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = base0[i * 3], y = base0[i * 3 + 1], z = base0[i * 3 + 2]; if (y > 0.1) { const edge = Math.min(SW / 2 - Math.abs(x), SD / 2 - Math.abs(z)); p.setY(i, y - 0.5 * Math.exp(-edge / 0.45) + dome(x, z, b, dz)); } }
      p.needsUpdate = true; sg.computeVertexNormals();
      const c = s.closed || 0, hy = 0.7 + dome(0, CZ, b, dz) * 0.8; cut.position.set(0, hy + 0.012, CZ); cut.scale.z = lerp(0.5, 0.09, c); cut.visible = b > 0.02 || c > 0;
      sut.forEach((gS, i) => { gS.visible = (s.sutures || 0) > i + 0.5; gS.position.y = hy - 0.05; });
    };
    return { rig, set, tooth };
  });

  // ══════════════════════════════════════════════════════════════ world: Price's page (b4)
  const QL = [['I am endeavoring to be', 1], ['very careful not to say', 0], ['that dental infections have', 0], ['been shown to be the cause', 0], ['of cancer. I am trying to', 0], ['illustrate that since cancerous', 0]];
  const Gw = lazy(() => {
    const rig = st.rig('page'), PW = 20, PH = 15.6, TW = 2048, TH = Math.round((TW * PH) / PW), R = mulberry32(12);
    const cv = new OffscreenCanvas(TW, TH), c = cv.getContext('2d');
    // paper with deckled top and left edges
    c.beginPath(); c.moveTo(30, 40); for (let x = 30; x <= TW; x += 26) c.lineTo(x, 14 + R() * 30 + 22 * Math.sin(x * 0.011) + 14 * Math.sin(x * 0.037 + 1)); c.lineTo(TW, TH); c.lineTo(34, TH); for (let y = TH; y >= 40; y -= 26) c.lineTo(10 + R() * 28 + 20 * Math.sin(y * 0.013 + 2) + 12 * Math.sin(y * 0.041), y); c.closePath(); c.save(); c.clip();
    c.fillStyle = '#EDE3CA'; c.fillRect(0, 0, TW, TH);
    for (let i = 0; i < 5200; i++) { c.fillStyle = `rgba(${R() < 0.5 ? '255,250,232' : '150,128,92'},${0.03 + R() * 0.05})`; c.beginPath(); c.ellipse(R() * TW, R() * TH, 2 + R() * 14, 1 + R() * 4, R() * 3, 0, 7); c.fill(); }
    let gr = c.createLinearGradient(TW - 430, 0, TW, 0); gr.addColorStop(0, 'rgba(50,32,14,0)'); gr.addColorStop(0.6, 'rgba(50,32,14,0.22)'); gr.addColorStop(1, 'rgba(40,24,10,0.72)'); c.fillStyle = gr; c.fillRect(TW - 430, 0, 430, TH);
    c.fillStyle = '#2A2118'; c.textBaseline = 'alphabetic';
    c.font = '600 70px Georgia, "Times New Roman", serif'; c.fillText('DENTAL INFECTIONS, VOL. 1', 150, 150); c.textAlign = 'right'; c.fillText('392', TW - 170, 150); c.textAlign = 'left';
    c.fillRect(150, 186, TW - 320, 4);
    let fs = 150; c.font = `500 ${fs}px Georgia, "Times New Roman", serif`; const wmax = Math.max(...QL.map(q => c.measureText(q[0]).width + q[1] * 120)); fs = Math.floor(fs * Math.min(1, (TW - 330) / wmax)); c.font = `500 ${fs}px Georgia, "Times New Roman", serif`;
    const LY = i => 420 + i * 208, LX = i => 150 + QL[i][1] * 120;
    QL.forEach((q, i) => c.fillText(q[0], LX(i), LY(i)));
    const wOf = s => c.measureText(s).width;
    const hi = { x0: LX(1) - 14, x1: LX(1) + wOf(QL[1][0]) + 14, y: LY(1) - fs * 0.3, h: fs * 1.12 };
    const u1 = { x0: LX(3) + wOf('been shown to be '), x1: LX(3) + wOf(QL[3][0]), y: LY(3) + 26 }, u2 = { x0: LX(4), x1: LX(4) + wOf('of cancer'), y: LY(4) + 26 };
    c.restore();
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    const wx = px => -PW / 2 + (px / TW) * PW, wy = py => PH / 2 - (py / TH) * PH, k = PW / TW;
    const pg = new THREE.PlaneGeometry(PW, PH, 48, 24); { const p = pg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, 0.16 * Math.sin(x * 0.33 + 0.6) + 0.1 * Math.sin(y * 0.4) + 0.5 * Math.pow(Math.max(0, x - 7) / 3, 2)); } pg.computeVertexNormals(); }
    const page = new THREE.Mesh(pg, new THREE.MeshPhysicalMaterial({ map: tx, roughness: 0.82, envMapIntensity: 0.5, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide })); rig.add(page);
    const desk = new THREE.Mesh(new THREE.PlaneGeometry(80, 60), new THREE.MeshPhysicalMaterial({ color: '#0A1226', roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.3, envMapIntensity: 1.0 })); desk.position.z = -0.5; rig.add(desk);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(PW + 0.9, PH + 0.9), new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.5 })); shadow.position.set(0.35, -0.4, -0.45); rig.add(shadow);
    const bar = (col, op) => { const gq = new THREE.PlaneGeometry(1, 1); gq.translate(0.5, 0, 0); const m = new THREE.Mesh(gq, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false })); m.renderOrder = 5; rig.add(m); return m; };
    const hl = bar('#FFC21A', 0.5), ul1 = bar('#D0262E', 0.95), ul2 = bar('#D0262E', 0.95);
    // highlighter (chisel tip at its origin) and red pencil (point at its origin), both leaning toward the reader
    const pen = new THREE.Group(), pencil = new THREE.Group(); rig.add(pen); rig.add(pencil);
    { const body = new THREE.MeshPhysicalMaterial({ color: '#F2B705', roughness: 0.3, clearcoat: 1, envMapIntensity: 1.2 }), dark = new THREE.MeshPhysicalMaterial({ color: '#15181F', roughness: 0.4, clearcoat: 0.6 });
      const a = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 7.6, 40), body); a.position.y = 5.4; const n = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.3, 1.0, 32), dark); n.position.y = 1.1; const tp = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.22), new THREE.MeshPhysicalMaterial({ color: '#FFD23F', roughness: 0.5, emissive: '#7A5A00', emissiveIntensity: 0.5 })); tp.position.y = 0.33; const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 1.0, 40), dark); cap.position.y = 9.6; pen.add(a, n, tp, cap);
      const red = new THREE.MeshPhysicalMaterial({ color: '#C4222B', roughness: 0.35, clearcoat: 0.9, envMapIntensity: 1.1, flatShading: true }), wood = new THREE.MeshPhysicalMaterial({ color: '#D9B98A', roughness: 0.7 });
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 8.4, 6), red); b.position.y = 5.3; const w = new THREE.Mesh(new THREE.ConeGeometry(0.36, 1.1, 6), wood); w.rotation.x = PI; w.position.y = 0.55 + 0.0; const ld = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.36, 12), new THREE.MeshStandardMaterial({ color: '#B01820', roughness: 0.5 })); ld.rotation.x = PI; ld.position.y = 0.18; pencil.add(b, w, ld); }
    const lean = g => g.rotation.set(0.55, 0, -0.5);
    lean(pen); lean(pencil);
    // s: { hi 0..1, u1 0..1, u2 0..1, pen: 0..1 presence, pencil: 0..1 presence }
    const set = (s = {}) => {
      const a = s.hi || 0; hl.visible = a > 0.005; hl.position.set(wx(hi.x0), wy(hi.y + hi.h / 2), 0.3); hl.scale.set(Math.max(0.01, (hi.x1 - hi.x0) * k * a), hi.h * k, 1);
      const b1 = s.u1 || 0, b2 = s.u2 || 0; ul1.visible = b1 > 0.005; ul1.position.set(wx(u1.x0), wy(u1.y), 0.3); ul1.scale.set(Math.max(0.01, (u1.x1 - u1.x0) * k * b1), 0.2, 1); ul2.visible = b2 > 0.005; ul2.position.set(wx(u2.x0), wy(u2.y), 0.3); ul2.scale.set(Math.max(0.01, (u2.x1 - u2.x0) * k * b2), 0.2, 1);
      const pp = s.pen || 0, po = s.penOut || 0; pen.visible = pp > 0.01 && po < 0.99; pen.position.set(wx(lerp(hi.x0, hi.x1, a)) - (1 - pp) * 7 + po * 10, wy(hi.y + hi.h / 2), 0.34 + po * 3);
      const pc = s.pencil || 0, on2 = b1 >= 1, ux = on2 ? lerp(u2.x0, u2.x1, b2) : lerp(u1.x0, u1.x1, b1), uy = on2 ? u2.y : u1.y; pencil.visible = pc > 0.01; pencil.position.set(wx(ux) + (1 - pc) * 9, wy(uy) - (1 - pc) * 4, 0.34 + (1 - pc) * 5 + (s.hop || 0));
    };
    return { rig, set };
  });

  // ══════════════════════════════════════════════════════════════ world: esophagus, stomach, duodenum, pancreas (b7, b8)
  const Ow = lazy(() => {
    const rig = st.rig('organs'), R = mulberry32(77);
    const bump = (() => { const cv = new OffscreenCanvas(512, 512), x = cv.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 900; i++) { const v = R() < 0.5 ? 255 : 0; x.fillStyle = `rgba(${v},${v},${v},${0.04 + R() * 0.07})`; x.beginPath(); x.ellipse(R() * 512, R() * 512, 6 + R() * 26, 4 + R() * 12, R() * 3, 0, 7); x.fill(); } const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2); return t; })();
    const tube = (pts, rad, o = {}) => { const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2] || 0))), N = o.N || 110, Cn = 36, pos = [], idx = [], uv = [];
      for (let i = 0; i <= N; i++) { const u = i / N, p = curve.getPointAt(u), T = curve.getTangentAt(u), nl = Math.hypot(T.x, T.y) || 1, nx = -T.y / nl, ny = T.x / nl, end = Math.sqrt(Math.max(0, 1 - Math.pow(1 - Math.min(u / (o.e0 ?? 0.05), 1), 2))) * Math.sqrt(Math.max(0, 1 - Math.pow(1 - Math.min((1 - u) / (o.e1 ?? 0.05), 1), 2)));
        for (let k = 0; k <= Cn; k++) { const a = (k / Cn) * TAU, lump = 1 + (o.lump || 0) * Math.sin(u * (o.lf || 40) + Math.sin(a * 3) * 1.3) * Math.cos(a * 2 + u * 9), r = rad(u) * end * lump; pos.push(p.x + r * Math.cos(a) * nx, p.y + r * Math.cos(a) * ny, p.z + r * Math.sin(a) * (o.squash || 0.8)); uv.push(u, k / Cn); } }
      for (let i = 0; i < N; i++) for (let k = 0; k < Cn; k++) { const a = i * (Cn + 1) + k, b = a + Cn + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
    const M = (col, o = {}) => new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.42, clearcoat: 0.75, clearcoatRoughness: 0.3, envMapIntensity: 0.7, bumpMap: bump, bumpScale: 1.2, side: THREE.DoubleSide, emissive: '#000000', ...o });
    const sm = (a, b, x) => { const q = clamp((x - a) / (b - a)); return q * q * (3 - 2 * q); };
    const mE = M('#C8847B'), mS = M('#D8998B'), mD = M('#D2A08A'), mP = M('#D3A98C', { bumpScale: 2.4, roughness: 0.5 });
    const eso = new THREE.Mesh(tube([[0.1, 13.5], [0.2, 9], [0.45, 5.4], [1.0, 3.4], [2.0, 2.3]], u => 0.78, { e0: 0.001, e1: 0.02, squash: 0.7 }), mE);
    const sto = new THREE.Mesh(tube([[3.3, 4.5], [3.7, 2.7], [3.6, 0.6], [2.8, -1.6], [1.0, -3.0], [-1.2, -3.2], [-2.9, -2.5]], u => lerp(lerp(1.9, 2.45, sm(0, 0.3, u)), 0.78, sm(0.42, 1, u)), { e0: 0.2, e1: 0.02, squash: 0.72, N: 140 }), mS);
    const duo = new THREE.Mesh(tube([[-2.8, -2.5], [-3.9, -2.7], [-4.6, -4.0], [-4.5, -5.8], [-3.6, -7.2], [-2.2, -7.5]], u => 0.72, { e0: 0.02, e1: 0.2, squash: 0.75 }), mD);
    const pan = new THREE.Mesh(tube([[-3.1, -5.4, -0.5], [-1.4, -5.7, -0.5], [0.8, -5.4, -0.5], [3.0, -4.9, -0.5], [5.0, -4.3, -0.5]], u => lerp(1.25, 0.5, Math.pow(u, 0.8)), { e0: 0.12, e1: 0.1, squash: 0.6, lump: 0.07, lf: 46 }), mP);
    for (const m of [eso, sto, duo, pan]) rig.add(m);
    const gold = new THREE.Color('#FFB81F'), grey = new THREE.Color('#9A9EA8'), cS = new THREE.Color('#D8998B');
    // s: { eso 0..1 lit, pan 0..1 lit, grey 0..1 (stomach) }
    const set = (s = {}) => { mE.emissive.copy(gold).multiplyScalar(0.55 * (s.eso || 0)); mP.emissive.copy(gold).multiplyScalar(0.5 * (s.pan || 0)); mS.color.copy(cS).lerp(grey, s.grey || 0); mD.color.set('#D2A08A').lerp(grey, (s.grey || 0) * 0.5); };
    return { rig, set };
  });

  // ══════════════════════════════════════════════════════════════ the radiograph (b9, b10): its own jaw, never drawn in 3D
  // painted here from the jaw's own outlines: enamel brighter than dentin, a dark ligament line inside a white lamina dura,
  // trabecular bone, and only the restoration and the gutta-percha radiopaque
  const XR = { x0: -19.7, x1: 16.5, y0: -15.9, y1: 7.7, px: 40 };
  const Xw = lazy(() => {
    const rig = st.rig('xray'), R = mulberry32(51);
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: 19, pad: 3, teeth: tissue.row([{ kind: 'premolar', crownW: 6.8, roots: [{ x: 0, len: 13.2, r: 2.3, lean: -0.2, bend: 0.5 }] }, { kind: 'premolar', crownW: 7.3, crownH: 7.6 }, { kind: 'molar', pulp: 'none', fill: true }, { kind: 'molar', crownW: 10.1, crownH: 7.0, roots: [{ x: -2.5, len: 12.0, r: 1.62, lean: -0.3, bend: 0.8 }, { x: 2.6, len: 11.3, r: 1.5, lean: 1.0, bend: -0.5 }] }], { center: 2 }) });
    const S = jaw.spec, { x0, x1, y0, y1, px } = XR, w = Math.round((x1 - x0) * px), h = Math.round((y1 - y0) * px), cv = new OffscreenCanvas(w, h), c = cv.getContext('2d'), tmp = new OffscreenCanvas(w, h), tc = tmp.getContext('2d');
    const G = v => { const q = Math.round(clamp(v) * 255); return `rgb(${q},${q},${q})`; }, tf = k => { k.setTransform(px, 0, 0, -px, -x0 * px, y1 * px); k.lineJoin = 'round'; k.lineCap = 'round'; };
    const soft = (mm, alpha, fn) => { tc.setTransform(1, 0, 0, 1, 0, 0); tc.clearRect(0, 0, w, h); tf(tc); tc.save(); fn(tc); tc.restore(); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = `blur(${(mm * px).toFixed(1)}px)`; c.globalAlpha = alpha; c.drawImage(tmp, 0, 0); c.restore(); };
    c.fillStyle = G(0.03); c.fillRect(0, 0, w, h); tf(c);
    const crest = S.crest ?? -1.8, T = S.teeth, pdl = S.pdlW ?? 0.26, each = (k, fn) => { for (const t of T) { k.save(); k.translate(t.x, t.y); fn(t); k.restore(); } };
    // soft tissue: a faint veil above the crest
    c.fillStyle = G(0.09); c.fillRect(x0, crest, x1 - x0, 2.6);
    // bone
    c.save(); c.beginPath(); c.rect(x0 - 1, y0 - 1, x1 - x0 + 2, crest - y0 + 1); c.clip();
    c.fillStyle = G(0.44); c.fillRect(x0, y0, x1 - x0, crest - y0);
    for (const [n, r0, r1, bl, al] of [[1500, 0.22, 0.5, 0.13, 0.8], [520, 0.4, 0.85, 0.26, 0.5]]) soft(bl, al, k => { k.fillStyle = G(0.2); for (let i = 0; i < n; i++) { k.beginPath(); k.ellipse(x0 + R() * (x1 - x0), y0 + R() * (crest - y0), lerp(r0, r1, R()), lerp(r0, r1, R()) * 0.7, R() * PI, 0, TAU); k.fill(); } });
    c.strokeStyle = G(0.7); c.lineWidth = 0.5; c.globalAlpha = 0.85; c.beginPath(); c.moveTo(x0, crest); c.lineTo(x1, crest); c.stroke(); c.globalAlpha = 1;
    each(c, t => { c.strokeStyle = G(0.76); c.lineWidth = 2 * (pdl + 0.3); c.stroke(t.pRoots); });
    each(c, t => { c.strokeStyle = G(0.1); c.lineWidth = 2 * pdl; c.stroke(t.pRoots); c.fillStyle = G(0.1); c.fill(t.pRoots); });
    c.restore();
    // teeth: enamel cap, dentin, a darker edge where the tooth is thin, pulp or filling
    each(c, t => { c.fillStyle = G(0.92); c.fill(t.pCrown); c.fillStyle = G(0.56); c.fill(t.pDentin); });
    soft(0.35, 0.55, k => each(k, t => { k.save(); k.clip(t.pAll); k.strokeStyle = G(0.0); k.lineWidth = 1.5; k.stroke(t.pAll); k.restore(); }));
    each(c, t => { c.save(); c.clip(t.pCrown); c.strokeStyle = G(1); c.globalAlpha = 0.5; c.lineWidth = 0.5; c.stroke(t.pCrown); c.restore(); });
    const canalLine = (k, t, s1, wa, wb) => { for (const r of t.roots) for (let i = 0; i < 24; i++) { const a = lerp(0, s1, i / 24), b = lerp(0, s1, (i + 1.15) / 24), A = r.c(a), B = r.c(Math.min(b, s1)); k.lineWidth = lerp(wa, wb, i / 23); k.beginPath(); k.moveTo(A[0], A[1]); k.lineTo(B[0], B[1]); k.stroke(); } };
    soft(0.12, 1, k => each(k, t => { if (t.fillO) return; k.fillStyle = G(0.2); k.strokeStyle = G(0.2); k.fill(t.pChamber); canalLine(k, t, 0.95, 0.85, 0.22); }));
    const tr = T[2];
    c.save(); c.translate(tr.x, tr.y); c.save(); c.clip(tr.pCrown); c.fillStyle = G(1); c.fill(tr.pAccess); c.restore(); c.fillStyle = G(1); c.fill(tr.pChamber); c.strokeStyle = G(0.98); for (const r of tr.roots) { const s1 = 1 - 0.95 / r.L; canalLine(c, { roots: [r] }, s1, 0.95, 0.34); } c.restore();
    // soften, grade and grain
    tc.setTransform(1, 0, 0, 1, 0, 0); tc.globalCompositeOperation = 'copy'; tc.filter = `blur(${(0.085 * px).toFixed(1)}px)`; tc.drawImage(cv, 0, 0); tc.filter = 'none'; tc.globalCompositeOperation = 'source-over';
    const img = tc.getImageData(0, 0, w, h), d = img.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, vx = (x / w - 0.5) * 2, vy = (y / h - 0.5) * 2; let v = d[i] / 255; v = (v * v * (3 - 2 * v) * 0.4 + v * 0.6) * (1 - 0.16 * (vx * vx + vy * vy)); v = v * 255 + (R() + R() + R() - 1.5) * 11 * (0.35 + 0.65 * v); const q = clamp(v, 0, 255); d[i] = q * 0.97; d[i + 1] = q * 0.985; d[i + 2] = q; d[i + 3] = 255; }
    c.setTransform(1, 0, 0, 1, 0, 0); c.putImageData(img, 0, 0);
    const canals = tr.roots.map(r => { const s1 = 1 - 0.95 / r.L; return [0, 0.25, 0.5, 0.75, 1].map(u => { const q = r.c(u * s1); return [tr.x + q[0], tr.y + q[1]]; }); });
    return { canvas: cv, w, h, canals, focus: [tr.x, -3] };
  });

  // ══════════════════════════════════════════════════════════════ moments
  const T = {}; for (const b of beats) T[b.id] = b.t0;
  const DUR = K.duration;

  // ---- b1: the treated molar, a field of cancer cells, a question mark. "No study shows it". Two claim cards, both stamped.
  const tNo = at('b1', 'No') - 0.08, tBoth = at('b1', 'both') - 0.1, tOver = at('b1', 'overreach') - 0.05;
  const claimCard = (ctx, x, y, w, h, l1, l2, t, t0, tStamp, col) => enter(ctx, t, t0, () => {
    panel(ctx, x, y, w, h, { accent: col }); mono(ctx, 'CLAIM', x + 26, y + 54, { color: col, weight: 800 });
    text(ctx, l1, x + 26, y + 106, { size: 42, weight: 800, fam: F.display, color: C.ink, track: -1 }); text(ctx, l2, x + 26, y + 152, { size: 42, weight: 800, fam: F.display, color: C.ink, track: -1 });
    const q = t - tStamp; if (q > 0) { const k = lerp(2.2, 1, ease.out3(clamp(q / 0.16))); ctx.save(); ctx.translate(x + 268, y + 42); ctx.rotate(-0.05); ctx.scale(k, k); ctx.globalAlpha *= clamp(q / 0.08);
      const sw_ = measure(ctx, 'OVERREACH', { size: 30, weight: 800, fam: F.mono, track: 3 }) + 32; rrect(ctx, -sw_ / 2, -27, sw_, 54, 10, { fill: rgba('#1A0508', 0.88), stroke: C.red, width: 4 }); text(ctx, 'OVERREACH', 0, 11, { size: 30, weight: 800, fam: F.mono, color: C.red, track: 3, align: 'center', glow: 12 }); ctx.restore(); }
  });
  const s1 = {
    id: 'hook', t0: 0, t1: T.b2 + 0.25, accent: '#2A5FD0', fadeIn: 0,
    draw(ctx, t) {
      const H = Hw(), k = ease.io2(inv(tBoth - 0.5, tBoth + 0.2, t)), z = inv(0, T.b2, t);
      if (kit.pass.cover) { aimT(H, 0, 0, 318, 650, 34, { az: -0.1, el: 0.05 }); st.draw(ctx, H.rig, 1, () => H.set({}), { ...JL(0.4), exposure: 0.8, bloom: 0.22 }); eraseBelow(ctx, 1120, 1168); drawCells(ctx, 1, 838, 740, 205, false, { exposure: 0.9 }); return; }
      aimT(H, 0, 0, 286, 850, lerp(29.6, 31.2, z), { az: lerp(-0.12, 0.07, z), el: 0.05 });
      st.draw(ctx, H.rig, t, () => H.set({}), { ...JL(t), bloom: 0.2 });
      clearHead(ctx, true); eraseBelow(ctx, 1296, 1340);
      const cy = lerp(850, 752, k), R = lerp(180, 140, k);
      drawCells(ctx, t, 796, cy, R, false);
      // the question mark between them
      const qp = prog(t, 0.05, 0.4, ease.outBack), qy = lerp(760, 706, k) + 6 * Math.sin(t * 2.2);
      circle(ctx, 548, qy - 56, 68, { fill: rgba('#070A11', 0.86), stroke: rgba(GOLD, 0.8), width: 3, alpha: qp }); text(ctx, '?', 548, qy, { size: 136, weight: 800, fam: F.display, color: GOLD, align: 'center', glow: 22, alpha: qp });
      label(ctx, 'CANCER CELLS', 796, cy - R - 38, sw(t, 0.25, tBoth - 0.15, 0.3), C.ink);
      const np = prog(t, tNo, 0.3, ease.outBack); label(ctx, 'NO STUDY SHOWS IT', 796, cy + R + 44, np, GOLD, 32);
      claimCard(ctx, 572, 978, 448, 168, 'Root canals', 'cause cancer', t, tBoth, tOver, CLAIM);
      claimCard(ctx, 572, 1156, 448, 168, 'Root canals', 'cut cancer risk', t, tBoth + 0.18, tOver + 0.22, C.teal);
    },
  };

  // ---- b2: the film's number, its two pictures, then the empty search.
  const t97 = at('b2', '97%') - 0.08, tBr = at('b2', 'breast') - 0.1, tRo = at('b2', 'root') - 0.1, tSame = at('b2', 'same') - 0.08, tSe = at('b2', 'Searches') - 0.25, tNo2 = at('b2', 'no') - 0.08;
  const s2 = {
    id: 'film', t0: T.b2 - 0.25, t1: T.b3 + 0.25, accent: '#B8862A',
    draw(ctx, t) {
      const out = 1 - prog(t, tSe - 0.1, 0.35), X = 60, Y = lerp(790, 582, ease.io2(inv(tBr - 0.55, tBr - 0.05, t))), Wd = 960, Hh = 246;
      if (out > 0) {
        ctx.save(); ctx.globalAlpha *= out; { const dz = 1 + 0.022 * inv(this.t0, tSe, t); ctx.translate(540, 900); ctx.scale(dz, dz); ctx.translate(-540, -900); }
        // the film: a strip with sprocket holes, the claim on its frame from the first frame
        rrect(ctx, X, Y, Wd, Hh, 14, { fill: '#090B12', stroke: rgba('#FFFFFF', 0.2), width: 2, shadow: 30 });
        for (let i = 0; i < 18; i++) { const hx = X + 22 + i * 52.6 + ((t * 14) % 52.6) - 26; if (hx < X + 10 || hx > X + Wd - 40) continue; rrect(ctx, hx, Y + 12, 28, 18, 4, { fill: rgba('#FFFFFF', 0.2) }); rrect(ctx, hx, Y + Hh - 30, 28, 18, 4, { fill: rgba('#FFFFFF', 0.2) }); }
        { const g = ctx.createLinearGradient(X, 0, X + Wd, 0), fl = 0.2 + 0.03 * Math.sin(t * 31) + 0.02 * Math.sin(t * 13); g.addColorStop(0, rgba('#F6A53A', fl)); g.addColorStop(0.6, rgba('#7A4A1A', fl * 0.6)); g.addColorStop(1, rgba('#20160C', 0.2)); ctx.fillStyle = g; ctx.fillRect(X + 14, Y + 42, Wd - 28, Hh - 84); }
        mono(ctx, 'A FILM SAYS', X + 40, Y + 86, { color: C.ink, size: 30 });
        const q = t - t97; if (q >= 0) hud.numeral(ctx, '97%', X + 36, Y + Hh - 52, q, { size: 136, color: CLAIM }); else { ctx.save(); ctx.globalAlpha *= 0.42; hud.numeral(ctx, '97%', X + 36, Y + Hh - 52, 9, { size: 136, color: CLAIM }); ctx.restore(); }
        const bx = X + 440; rrect(ctx, bx, Y + 78, 480, 112, 10, { fill: rgba('#070A11', 0.85), stroke: rgba(CLAIM, 0.8), width: 2 });
        mono(ctx, "THE FILM'S CLAIM,", bx + 24, Y + 124, { color: CLAIM, weight: 800, size: 32 }); mono(ctx, 'NOT DATA', bx + 24, Y + 168, { color: CLAIM, weight: 800, size: 32 });
        // two round pictures: a breast duct packed with tumour cells, the root canal treated molar
        const R0 = 172, cyI = 1076, pB = prog(t, tBr, 0.45, ease.out3), pR = prog(t, tRo, 0.45, ease.out3);
        const inset = (cx, p, fn, col) => { if (p <= 0) return; ctx.save(); ctx.globalAlpha *= p; const r = R0 * lerp(0.8, 1, p); circle(ctx, cx, cyI, r + 6, { fill: '#0A1124' }); ctx.save(); ctx.beginPath(); ctx.arc(cx, cyI, r, 0, TAU); ctx.clip(); fn(r); ctx.restore(); circle(ctx, cx, cyI, r + 3, { stroke: col, width: 5, glow: 14 }); ctx.restore(); };
        inset(290, pB, r => drawCells(ctx, t, 290, cyI, r * 1.22, true), rgba(GOLD, 0.9));
        inset(790, pR, () => { const H = Hw(); aimT(H, 0, -2.6, 790, cyI, 19, { az: 0.08 * Math.sin(t * 0.7), el: 0.04 }); st.draw(ctx, H.rig, t, () => H.set({}), { ...JL(t), bloom: 0.16 }); }, rgba(GOLD, 0.9));
        label(ctx, 'BREAST CANCER', 290, 870, pB, C.ink); label(ctx, 'ROOT CANAL', 790, 870, pR, C.ink);
        const pS = prog(t, tSame, 0.4, ease.out3); if (pS > 0) { polyline(ctx, [[290, cyI + R0 + 8], [290, 1292], [790, 1292], [790, cyI + R0 + 8]], { color: GOLD, width: 4, glow: 12, p: pS }); label(ctx, 'SAME SIDE', 540, 1292, clamp(pS * 2 - 0.6), GOLD, 34); }
        ctx.restore();
      }
      hud.emptyRegistry(ctx, 60, 600, 960, 700, { t, t0: tSe, at: tNo2, title: 'PUBMED · EUROPE PMC', query: 'root canal + breast cancer', columns: ['ID', 'DESIGN', 'N', 'YEAR'], count: '0', label: 'supporting studies found' });
    },
  };

  // ---- b3: the extracted tooth of the 1920s; it goes under the skin of an animal; the tray for matched controls is empty.
  const t20 = at('b3', '1920s') - 0.08, tWe = at('b3', 'Weston') - 0.1, tRab = at('b3', 'rabbit') - 0.12, tLack = at('b3', 'lacked') - 0.12, tProp = at('b3', 'proper') - 0.05;
  const s3 = {
    id: 'price', t0: T.b3 - 0.25, t1: T.b4 + 0.25, accent: '#B8862A',
    state(t) {
      const f = ease.io3(inv(tRab, tRab + 0.55, t)), sl = ease.io2(inv(tRab + 0.5, tRab + 0.9, t));
      const p0 = trayW(YA, SLAB[0], TOPY + 1.5, 3.4), p1 = trayW(YA, SLAB[0], TOPY - 0.6, -0.75);
      const hx = -6.5, hy = 5 + 0.25 * Math.sin(t * 1.5), a = [lerp(hx, p0[0], f), lerp(hy, p0[1], f) + 5 * Math.sin(PI * f) * 0, lerp(1.5, p0[2], f)];
      const pos = [lerp(a[0], p1[0], sl), lerp(a[1], p1[1], sl), lerp(a[2], p1[2], sl)];
      return { tooth: sl < 0.995 ? [pos[0], pos[1], pos[2], lerp(1.12, 0.3, f), lerp(0.5, TILT, f), (-0.45 + 0.5 * Math.sin(t * 0.8)) * (1 - f), f * PI / 2] : null, slide: sl, closed: inv(tRab + 0.86, tRab + 1.0, t), sutures: 5.4 * inv(tRab + 0.92, tRab + 1.12, t), second: ease.out3(inv(tLack - 0.05, tLack + 0.45, t)) };
    },
    draw(ctx, t) {
      const P = Pw(), z = inv(this.t0, this.t1, t), c1 = ease.io2(inv(tRab - 0.05, tRab + 0.5, t)), c2 = ease.io2(inv(tLack - 0.1, tLack + 0.45, t));
      const wy = lerp(lerp(4, YA + 0.4, c1), (YA + YB) / 2 - 0.2, c2), ppm = lerp(lerp(lerp(25, 26.5, inv(this.t0, tRab, t)), 46, c1), 28.5, c2) * (1 + 0.02 * inv(tLack + 0.45, this.t1, t));
      st.aim(0, wy, 540, lerp(lerp(930, 900, c1), 952, c2), ppm, { az: lerp(0.1, -0.05, z), el: 0.3 });
      st.draw(ctx, P.rig, t, tt => P.set(this.state(tt)), { ...TL, exposure: 0.8, key: 0.7, rim: 1.4, envAngle: 4.4 + 0.3 * Math.sin(t * 0.9), bloom: 0.22 });
      clearHead(ctx, true); eraseBelow(ctx, 1290, 1340);
      const h0 = 1 - c1;
      if (h0 > 0.01) { ctx.save(); ctx.globalAlpha *= h0; const q = t - t20; if (q >= 0) hud.numeral(ctx, '1920s', 560, 900, q, { size: 170, color: GOLD }); label(ctx, 'WESTON PRICE', 790, 962, prog(t, tWe, 0.3), C.ink, 34); label(ctx, 'EXTRACTED TOOTH', 372, 1250, prog(t, T.b3 + 0.2, 0.3), C.ink); ctx.restore(); }
      hud.badge(ctx, 64, 616, 'animal', { t, t0: tRab + 0.6, text: 'ANIMAL DATA' });
      const pj = (yT, x, y, zz) => { const w = trayW(yT, x, y, zz); return st.project(w[0], w[1], w[2]); };
      const la = pj(YA, 0, 2.4, -5.4); label(ctx, 'TOOTH IMPLANTED', 590, Math.max(638, la[1] - 44), prog(t, tRab + 0.75, 0.3), C.ink);
      const pc = prog(t, tLack + 0.3, 0.35, ease.out3);
      if (pc > 0) { const lb = pj(YB, 0, 2.4, -5.4), cs = [[-6.6, 3.3], [5.4, 3.3], [5.4, -3.3], [-6.6, -3.3], [-6.6, 3.3]].map(([x, zz]) => pj(YB, x, 0.62, zz)); polyline(ctx, cs, { color: C.red, width: 4, dash: [16, 11], glow: 8, alpha: pc }); const mid = pj(YB, -0.6, 0.62, 0); label(ctx, 'NO ANIMAL', mid[0], mid[1], pc, C.red, 32);
        label(ctx, 'MATCHED CONTROLS', 590, lb[1] - 34, prog(t, tLack + 0.2, 0.3), C.ink); }
      const pm = prog(t, tProp, 0.3, ease.outBack); if (pm > 0) { ctx.save(); ctx.globalAlpha *= clamp(pm); rrect(ctx, 236, 1232, 608, 84, 14, { fill: rgba('#12060A', 0.92), stroke: rgba(C.red, 0.85), width: 3 }); text(ctx, 'Proper controls:', 262, 1289, { size: 44, weight: 800, fam: F.display, color: C.ink, track: -1 }); text(ctx, 'missing', 640, 1289, { size: 44, weight: 800, fam: F.display, color: C.red, track: -1, glow: 12 }); ctx.restore(); }
    },
  };

  // ---- b4: the printed page. Gold highlighter over "very careful not to say"; red pencil under "the cause of cancer".
  const tCar = at('b4', 'careful') - 0.1, tSay = K.end('b4', 'say'), tCau = at('b4', 'cause') - 0.08, tCan = at('b4', 'cancer') - 0.05;
  const s4 = {
    id: 'page', t0: T.b4 - 0.25, t1: T.b5 + 0.25, accent: '#B8862A',
    state(t) {
      const hi = ease.io2(inv(tCar, tSay, t)), u1 = ease.io2(inv(tCau, tCau + 0.3, t)), u2 = ease.io2(inv(tCan, tCan + 0.4, t));
      return { hi, u1, u2, pen: ease.out3(inv(tCar - 0.6, tCar - 0.05, t)), penOut: ease.io2(inv(tSay + 0.15, tSay + 0.7, t)), pencil: ease.out3(inv(tCau - 0.6, tCau - 0.05, t)), hop: 1.2 * Math.sin(PI * clamp(inv(tCau + 0.3, tCan, t))) };
    },
    draw(ctx, t) {
      const G = Gw(), z = inv(this.t0, this.t1, t);
      st.aim(0, 0, 540, 950, lerp(44.5, 47, z), { az: lerp(-0.1, 0.07, z), el: 0.2 });
      st.draw(ctx, G.rig, t, tt => G.set(this.state(tt)), { ...TL, exposure: 0.78, key: 0.6, rim: 1.0, bloom: 0.12 });
      clearHead(ctx); eraseBelow(ctx, 1300, 1345);
      label(ctx, "PRICE'S OWN WORDS", 540, 1296, prog(t, T.b4 + 0.3, 0.3), GOLD);
    },
  };

  // ---- b5: two root canal treated molars; 45%, the rebuttal's claim; one study, 2013, head and neck only.
  const tR1 = at('b5', 'rebuttal') - 0.1, tR2 = at('b5', 'overreaches') - 0.05, t45 = at('b5', '45%') - 0.08, tOne = at('b5', 'one') - 0.1, t2013 = at('b5', '2013') - 0.08, tHead = at('b5', 'head') - 0.08, tCa5 = at('b5', 'cancer', 1) - 0.05, tRc5 = at('b5', 'with') - 0.05;
  const s5 = {
    id: 'rebut', t0: T.b5 - 0.25, t1: T.b6 + 0.25, accent: '#1FA89C',
    draw(ctx, t) {
      const H = Hw(), k = ease.io2(inv(t45 - 0.5, t45 + 0.2, t)), ppm = lerp(25.5, 28.5, k) + 0.9 * inv(this.t0, this.t1, t), cej = lerp(862, 872, k), o = dx => ({ az: 0.08 * Math.sin(t * 0.55) + dx, el: 0.03 }), tA = 1 - prog(t, tOne - 0.1, 0.35);
      if (tA > 0.01) { half(ctx, -1, () => { aimT(H, 0, 0, 272, cej, ppm, o(0.03)); st.draw(ctx, H.rig, t, () => H.set({}), { ...JL(t), bloom: 0.18, alpha: tA }); });
      half(ctx, 1, () => { aimT(H, 0, 0, 808, cej, ppm, o(-0.03)); st.draw(ctx, H.rig, t + 0.001, () => H.set({}), { ...JL(t + 1.3), bloom: 0.18, alpha: tA }); }); }
      clearHead(ctx, true); eraseBelow(ctx, lerp(1290, 1050, k), lerp(1340, 1110, k));
      // each tooth counted in turn
      [[272, tR1, '1'], [808, tR2, '2']].forEach(([x, t0, n]) => { const p = prog(t, t0, 0.35, ease.outBack), fl = Math.exp(-Math.max(0, t - t0) * 2.2) + (t > tRc5 + (n === '2' ? 0.3 : 0) ? Math.exp(-(t - tRc5 - (n === '2' ? 0.3 : 0)) * 2.5) : 0); if (p <= 0) return; const w = 10.9 * ppm, h = 7.9 * ppm; ctx.save(); ctx.globalAlpha *= clamp(p) * tA;
        rrect(ctx, x - w / 2, cej - h, w, h + 14, 26, { stroke: rgba(GOLD, 0.55 + 0.45 * fl), width: 4, glow: 10 + 20 * fl }); circle(ctx, x - w / 2 + 6, cej - h + 6, 34, { fill: GOLD }); text(ctx, n, x - w / 2 + 6, cej - h + 22, { size: 44, weight: 800, fam: F.display, color: '#141005', align: 'center' }); ctx.restore(); });
      label(ctx, 'TWO OR MORE ROOT CANAL TREATED TEETH', 540, 1262, sw(t, tR2 + 0.3, t45 - 0.45, 0.25), C.ink);
      // the number and its label, together
      enter(ctx, t, t45 - 0.3, () => {
        panel(ctx, 60, 1108, 960, 212, { accent: CLAIM });
        const q = t - t45; if (q >= 0) hud.numeral(ctx, '45%', 90, 1272, q, { size: 156, color: CLAIM });
        text(ctx, 'less cancer', 470, 1196, { size: 50, weight: 800, fam: F.display, color: C.ink, track: -1, alpha: clamp((t - t45 - 0.4) * 4) });
        mono(ctx, "THE REBUTTAL'S CLAIM,", 470, 1250, { color: CLAIM, weight: 800, size: 30 }); mono(ctx, 'OVERSTATED', 470, 1292, { color: CLAIM, weight: 800, size: 30 });
      });
      // where it comes from
      const pO = prog(t, tOne, 0.45, ease.out3);
      if (pO > 0) { ctx.save(); ctx.globalAlpha *= pO; ctx.translate((1 - pO) * 90, 0); { const dz = 1 + 0.02 * inv(tOne, this.t1, t); ctx.translate(540, 840); ctx.scale(dz, dz); ctx.translate(-540, -840); }
        panel(ctx, 60, 640, 960, 420, { accent: GOLD }); mono(ctx, 'WHERE IT COMES FROM', 104, 712, { color: C.mute });
        const q1 = t - tOne - 0.05; if (q1 >= 0) hud.numeral(ctx, '1', 100, 884, q1, { size: 200, color: GOLD });
        text(ctx, 'study', 238, 880, { size: 92, weight: 800, fam: F.display, color: C.ink, track: -2.5 });
        const q2 = t - t2013; if (q2 >= 0) hud.numeral(ctx, '2013', 520, 884, q2, { size: 132, color: C.ink });
        const pH = prog(t, tHead, 0.3, ease.out3), pc = prog(t, tCa5, 0.35, ease.outBack);
        text(ctx, 'Head and neck cancer', 104, 990, { size: 60, weight: 800, fam: F.display, color: C.ink, track: -1.5, alpha: pH });
        if (pc > 0) { const wO = measure(ctx, 'Head and neck cancer', { size: 60, weight: 800, fam: F.display, track: -1.5 }); text(ctx, 'only', 104 + wO + 18, 990, { size: 60, weight: 800, fam: F.display, color: GOLD, track: -1.5, alpha: clamp(pc), glow: 14 }); line(ctx, 104, 1016, 104 + (wO + 140) * clamp(pc), 1016, { color: GOLD, width: 4, glow: 10 }); }
        ctx.restore(); }
    },
  };

  // ---- b6: the odds ratios on a log scale. The root canal row crosses 1; the caries row does not.
  const tW = at('b6', "wasn't") - 0.1, tSig = at('b6', 'significant') - 0.08, tUn = at('b6', 'untreated') - 0.12, tCar6 = at('b6', 'caries') - 0.05, tEv = at('b6', 'even') - 0.05;
  const s6 = {
    id: 'odds', t0: T.b6 - 0.25, t1: T.b7 + 0.25, accent: '#2A5FD0',
    draw(ctx, t) {
      const X0 = 372, X1 = 932, lo = Math.log(0.14), hi = Math.log(2.2), X = v => X0 + (X1 - X0) * (Math.log(v) - lo) / (hi - lo), R1 = 622, R2 = 934, RH = 304, AX = 1268;
      panel(ctx, 60, 606, 960, 726, { accent: C.blue });
      // the teeth: close on the crowns
      const crown = (W, y, a, tt, state) => { if (a <= 0) return; ctx.save(); ctx.beginPath(); ctx.roundRect(76, y + 16, 274, RH - 32, 16); ctx.clip(); ctx.fillStyle = '#060A14'; ctx.globalAlpha *= a; ctx.fillRect(76, y + 16, 274, RH - 32); ctx.globalAlpha /= a; aimT(W, 0, 1.3, 213, y + RH / 2, 22.5 + 1.2 * inv(T.b6, T.b7, t), { az: 0.1 * Math.sin(t * 0.6 + y), el: 0.06 }); st.draw(ctx, W.rig, tt, () => state && W.set(state), { ...JL(t), exposure: 0.92, key: 0.75, bloom: 0.18, alpha: a }); ctx.restore(); rrect(ctx, 76, y + 16, 274, RH - 32, 16, { stroke: rgba('#FFFFFF', 0.16), width: 2, alpha: a }); };
      const pU = prog(t, tUn, 0.45, ease.out3);
      crown(Hw(), R1, 1, t, {}); crown(Kw(), R2, pU, t + 0.003, null);
      // axis
      line(ctx, X0 - 10, AX, X1 + 10, AX, { color: rgba('#FFFFFF', 0.3), width: 2 });
      for (const v of [0.25, 0.5, 1, 2]) { line(ctx, X(v), AX, X(v), AX + 10, { color: rgba('#FFFFFF', 0.5), width: 2 }); mono(ctx, String(v), X(v), AX + 44, { align: 'center', track: 0, color: v === 1 ? C.ink : C.mute }); }
      mono(ctx, 'ODDS RATIO', X0 - 10, AX + 44 - 300 * 0, { size: 30, color: C.mute, align: 'right', alpha: 0 });
      const pn = prog(t, T.b6 - 0.1, 0.5, ease.out3); for (const [ya, yb] of [[AX - 26, AX], [R2 + 76, R2 + 158], [R1 + 76, R1 + 158]]) line(ctx, X(1), yb, X(1), lerp(yb, ya, pn), { color: rgba('#FFFFFF', 0.75), width: 3, dash: [4, 9] });
      mono(ctx, 'NO DIFFERENCE', X(1), R1 + 66, { size: 30, color: C.mute, align: 'center', track: 1, alpha: pn * 0 });
      const row = (y, name, est, a, b, col, t0, tNum, note, noteCol) => { const s = t - t0; text(ctx, name, X0 - 6, y + 52, { size: 38, weight: 700, fam: F.text, color: C.ink, alpha: clamp(0.35 + s * 4) }); if (s < 0) return;
        const p = ease.out3(clamp(s / 0.55)), cy = y + 122, xe = X(est), xa = lerp(xe, X(a), p), xb = lerp(xe, X(b), p);
        line(ctx, xa, cy, xb, cy, { color: col, width: 6, glow: 14, cap: 'butt' }); line(ctx, xa, cy - 16, xa, cy + 16, { color: col, width: 5, cap: 'butt' }); line(ctx, xb, cy - 16, xb, cy + 16, { color: col, width: 5, cap: 'butt' });
        const kk = lerp(1.7, 1, ease.outBack(clamp(s / 0.3))) * 19; ctx.save(); ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 16; ctx.beginPath(); ctx.moveTo(xe, cy - kk); ctx.lineTo(xe + kk, cy); ctx.lineTo(xe, cy + kk); ctx.lineTo(xe - kk, cy); ctx.closePath(); ctx.fill(); ctx.restore();
        mono(ctx, String(est.toFixed(2)), xe, cy - 30, { size: 34, weight: 800, color: col, align: 'center', track: 0, alpha: clamp(s * 5) });
        const q = t - tNum; if (q >= 0) { const sA = a.toFixed(2), sB = b.toFixed(2), o = { size: 112, color: col }, w1 = measure(ctx, sA, { size: 112, weight: 800, fam: F.display, track: -3.9 }); hud.numeral(ctx, sA, X0 - 8, y + 252, q, o); text(ctx, 'to', X0 + w1 + 14, y + 248, { size: 50, weight: 700, fam: F.display, color: C.mute, alpha: clamp(q * 5) }); hud.numeral(ctx, sB, X0 + w1 + 84, y + 252, q - 0.08, o); }
        text(ctx, note, X0 - 6, y + 294, { size: 32, weight: 700, fam: F.text, color: noteCol, alpha: clamp((t - tNum - 0.25) * 4) }); };
      row(R1, '2+ root canal teeth', 0.55, 0.30, 1.01, C.ink, tW, tSig, '95% CI, includes no difference', GOLD);
      ctx.save(); ctx.globalAlpha *= clamp(0.0 + pU); row(R2, '3+ teeth with caries', 0.32, 0.19, 0.55, C.orange, tCar6, tEv, '95% CI, does not reach 1', C.orange); ctx.restore();
      line(ctx, 80, R2 - 4, 1000, R2 - 4, { color: rgba('#FFFFFF', 0.1), width: 2 });
      // where the root canal interval crosses the line
      const cr = sw(t, tSig + 0.2, tUn + 0.2, 0.25); if (cr > 0) { circle(ctx, X(1), R1 + 122, 30 + 5 * Math.sin(t * 6), { stroke: GOLD, width: 4, glow: 16, alpha: cr }); }
      mono(ctx, 'NO DIFFERENCE', X(1) - 16, R1 + 44, { size: 30, color: C.ink, align: 'right', alpha: pn * 0 });
    },
  };

  // ---- b7a: fifty dots, each 100,000 adults: 5 million+.
  const tReg = at('b7', 'registers') - 0.1, t5 = at('b7', '5') - 0.08, tDid = at('b7', 'did') - 0.15, tLink = at('b7', 'link') - 0.08, tTooth = at('b7', 'tooth') - 0.1, tDig = at('b7', 'digestive') - 0.08, tCas = at('b7', 'cancers') - 0.05;
  const s7 = {
    id: 'registers', t0: T.b7 - 0.25, t1: tDid + 0.3, accent: '#2A5FD0',
    draw(ctx, t) {
      // fifty beads, all there from the first frame (5 rows of 10); a light runs over them on "registers"
      const dz = 1 + 0.018 * inv(this.t0, this.t1, t); ctx.save(); ctx.translate(540, 900); ctx.scale(dz, dz); ctx.translate(-540, -900);
      panel(ctx, 60, 612, 960, 440, { accent: C.blue }); mono(ctx, 'SWEDISH REGISTERS', 96, 676, { color: C.ink }); mono(ctx, '1 DOT = 100,000 ADULTS', 984, 676, { color: C.blue, align: 'right', size: 30, track: 2 });
      for (let r = 0; r < 5; r++) for (let c = 0; c < 10; c++) { const x = 198 + c * 76, y = 742 + r * 62, sweep = Math.exp(-Math.pow((t - tReg - 0.04 * c - 0.03 * r) / 0.16, 2)), br = 0.82 + 0.18 * Math.sin(t * 2.2 + c * 0.7 + r * 1.3) * 0.5 + 0.5 * sweep, R0 = 23 * (1 + 0.14 * sweep);
        glow(ctx, x, y, R0 * 2.4, C.blue, 0.12 + 0.3 * sweep); const g = ctx.createRadialGradient(x - R0 * 0.35, y - R0 * 0.4, R0 * 0.1, x, y, R0); g.addColorStop(0, rgba('#DCEBFF', Math.min(1, br))); g.addColorStop(0.45, rgba('#4F9BFF', Math.min(1, br))); g.addColorStop(1, rgba('#1B4FB8', Math.min(1, br))); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R0, 0, TAU); ctx.fill(); }
      ctx.restore();
      enter(ctx, t, t5 - 0.3, () => {
        panel(ctx, 60, 1070, 960, 246, { accent: C.blue });
        const q = t - t5; if (q >= 0) { const w = hud.numeral(ctx, '5', 96, 1262, q, { size: 190, color: C.blue }); text(ctx, 'million+', 220, 1258, { size: 116, weight: 800, fam: F.display, color: C.blue, track: -4, alpha: clamp(q * 5), glow: 16 }); }
        const qa = clamp((q - 0.25) * 4); text(ctx, 'adults in', 730, 1196, { size: 44, weight: 700, fam: F.text, color: C.ink, alpha: qa }); text(ctx, 'each study', 730, 1250, { size: 44, weight: 700, fam: F.text, color: C.ink, alpha: qa });
      });
    },
  };

  // ---- b7b + b8a: one infected tooth with its lesion; esophagus and pancreas light up, linked in records. Then: it varied.
  const tVar = at('b8', 'varied') - 0.1, tAge = at('b8', 'age') - 0.1, tCa8 = at('b8', 'cancer') - 0.08, tRec = at('b8', 'records') - 0.2;
  const OX = 792, OY = 880, OP = 31;
  const s8 = {
    id: 'organs', t0: tDid - 0.2, t1: tRec + 0.3, accent: '#B8862A',
    draw(ctx, t) {
      const N = Nw(), O = Ow(), z = inv(this.t0, this.t1, t), lv = ease.io2(inv(tVar, tVar + 0.6, t));
      // organs
      st.aim(0, 0, OX + 8 * Math.sin(t * 0.4), OY, OP * (1 + 0.03 * z), { az: 0.12 * Math.sin(t * 0.5), el: 0.04 });
      const eL = ease.out3(inv(tDig, tDig + 0.5, t)), pL = ease.out3(inv(tCas, tCas + 0.5, t)), gr = ease.io2(inv(tVar + 0.1, tVar + 0.7, t));
      const pe = st.project(0.55, 4.4, 0.8), pp = st.project(0.6, -5.5, 0.4), pst = st.project(1.2, -0.6, 1.8), ph = st.project(-2.6, -5.5, 0.4);
      glow(ctx, pe[0], pe[1] - 120, 170, GOLD, 0.2 * eL * (0.8 + 0.2 * Math.sin(t * 4))); glow(ctx, pp[0], pp[1], 190, GOLD, 0.2 * pL * (0.8 + 0.2 * Math.sin(t * 4 + 1)));
      st.draw(ctx, O.rig, t + 0.004, () => O.set({ eso: eL * (0.8 + 0.2 * Math.sin(t * 4)), pan: pL * (0.8 + 0.2 * Math.sin(t * 4 + 1)), grey: gr }), { ...TL, exposure: 0.8, key: 0.7, rim: 1.5, envAngle: 4.4 + 0.3 * Math.sin(t * 0.7), bloom: 0.24 });
      // the untreated, infected tooth (leaves on "varied")
      let les = null;
      if (lv < 0.99) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 520, 1920); ctx.clip(); aimT(N, 0, 0, 250 - lv * 560, 852, lerp(25.6, 26.8, z), { az: lerp(0.1, -0.06, z), el: 0.04 }); st.draw(ctx, N.rig, t, () => N.set({ lesion: 1.75 }), { ...JL(t), bloom: 0.18, alpha: 1 - lv }); les = pv(N.apexM()); ctx.restore(); }
      clearHead(ctx, true); eraseBelow(ctx, 1296, 1340);
      if (les && lv < 0.5) { const a = 1 - lv * 2, lx = les[0] + 4, ly = les[1] + 26, pi = prog(t, tTooth, 0.3) * a;
        // the infection tag sits above the crown; its leader runs down the edge of the block to the lesion, which stays clear
        if (pi > 0) { polyline(ctx, [[86, 640], [40, 690], [40, ly], [lx - 62, ly]], { color: C.red, width: 3, glow: 8, alpha: pi, p: pi }); circle(ctx, lx, ly, 60, { stroke: C.red, width: 3, glow: 10, alpha: pi * (0.7 + 0.3 * Math.sin(t * 5)) }); }
        label(ctx, 'TOOTH INFECTION ON RECORD', 342, 614, pi, C.red, 30);
        const pl = prog(t, tLink, 0.5, ease.out3); if (pl > 0) { ctx.save(); ctx.globalAlpha *= a; polyline(ctx, [[lx + 44, ly - 44], [500, 1000], [pe[0] - 6, pe[1]]], { color: GOLD, width: 4, glow: 10, dash: [14, 10], p: pl }); polyline(ctx, [[lx + 60, ly - 8], [520, 1170], [ph[0], ph[1] + 6]], { color: GOLD, width: 4, glow: 10, dash: [14, 10], p: clamp(pl * 1.2 - 0.2) }); circle(ctx, pe[0], pe[1], 11, { fill: GOLD, glow: 14, alpha: clamp(pl * 3 - 2) }); circle(ctx, ph[0], ph[1] + 6, 11, { fill: GOLD, glow: 14, alpha: clamp(pl * 3 - 2) }); ctx.restore(); plate2(ctx, 478, 870, 190, 'LINKED', 'in records', GOLD, clamp(pl * 2 - 0.8) * a, { subSize: 30 }); } }
      const pE = prog(t, tDig + 0.15, 0.3); if (pE > 0) line(ctx, 746, 730, pe[0] - 22, pe[1] - 46, { color: rgba(GOLD, 0.8), width: 3, alpha: pE });
      plate2(ctx, 420, 660, 326, 'ESOPHAGUS', 'adenocarcinoma', GOLD, pE);
      const pP = prog(t, tCas + 0.15, 0.3) * (1 - prog(t, tAge - 0.1, 0.25)); if (pP > 0) line(ctx, 790, 1118, pp[0], pp[1] + 34, { color: rgba(GOLD, 0.8), width: 3, alpha: pP });
      plate2(ctx, 664, 1118, 252, 'PANCREAS', 'under 50', GOLD, pP);
      // b8: by cancer and by age
      const pS = prog(t, tVar + 0.45, 0.35, ease.out3); if (pS > 0) { line(ctx, 460, 842, pst[0] - 40, pst[1], { color: rgba('#C5CBD6', 0.8), width: 3, alpha: pS }); plate2(ctx, 60, 786, 400, 'STOMACH', 'no clear difference', '#C5CBD6', pS, { subSize: 34 }); }
      const pA = prog(t, tAge, 0.35, ease.out3), pB = prog(t, tAge + 0.3, 0.35, ease.out3);
      if (pA > 0) { mono(ctx, 'PANCREAS, BY AGE', 60, 972, { color: C.mute, alpha: pA }); line(ctx, 460, 1046, ph[0] + 10, ph[1], { color: rgba(GOLD, 0.8), width: 3, alpha: pA }); plate2(ctx, 60, 990, 400, 'UNDER 50', 'linked', GOLD, pA); plate2(ctx, 60, 1118, 400, '50 AND UP', 'no clear difference', '#C5CBD6', pB, { subSize: 34 }); }
    },
  };

  // ---- b8b: one record, one code, two different teeth: a treated one and one being pulled. Both with a lesion.
  const tCant = at('b8', "can't") - 0.08, tSep = at('b8', 'separate') - 0.08, tInf8 = at('b8', 'infection') - 0.08, tTr8 = at('b8', 'treatment') - 0.08;
  const s9 = {
    id: 'code', t0: tRec - 0.2, t1: T.b9 + 0.25, accent: '#2A5FD0',
    draw(ctx, t) {
      const H = Hw(), N = Nw(), z = inv(this.t0, this.t1, t), ppm = lerp(20.2, 21, z), cej = 868, o = dx => ({ az: 0.07 * Math.sin(t * 0.6) + dx, el: 0.13 });
      const lift = 4.6 * ease.io2(inv(tSep - 0.05, tInf8 + 0.35, t)) + 0.12 * Math.sin(t * 11) * inv(tCant - 0.2, tSep, t) * (1 - inv(tSep, tSep + 0.4, t));
      let a, b;
      half(ctx, -1, () => { aimT(H, 0, 0, 280, cej, ppm, o(0.03)); st.draw(ctx, H.rig, t, () => H.set({ lesion: 1.7 }), { ...JL(t), bloom: 0.18 }); a = pv(H.apexM()); });
      half(ctx, 1, () => { N.set({ lesion: 1.7 }); aimT(N, 0, 0, 786, cej, ppm, o(-0.03)); st.draw(ctx, N.rig, t + 0.001, () => N.set({ lesion: 1.7, lift, forceps: true }), { ...JL(t + 1), bloom: 0.18 }); N.set({ lesion: 1.7 }); b = pv(N.apexM()); });
      fadeTop(ctx, 462, 540); eraseBelow(ctx, 1176, 1206);
      label(ctx, 'ROOT CANAL TREATED', 280, 600, prog(t, tInf8, 0.3), C.ink); label(ctx, 'PULLED', 640, 600, prog(t, this.t0 + 0.45, 0.3), C.ink);
      enter(ctx, t, this.t0 + 0.15, () => {
        panel(ctx, 60, 1206, 960, 124, { accent: GOLD });
        mono(ctx, 'SWEDISH RECORD', 88, 1256, { color: C.ink }); text(ctx, 'code', 88, 1308, { size: 44, weight: 700, fam: F.text, color: C.mute });
        const q = t - (tRec + 0.25); if (q >= 0) hud.numeral(ctx, '3051', 400, 1312, q, { size: 112, color: GOLD });
        const ps = prog(t, tSep, 0.3, ease.outBack); if (ps > 0) { ctx.save(); ctx.globalAlpha *= clamp(ps); rrect(ctx, 668, 1232, 244, 72, 12, { fill: rgba(GOLD, 0.16), stroke: GOLD, width: 3 }); mono(ctx, 'SAME CODE', 790, 1279, { color: GOLD, weight: 800, align: 'center', size: 30 }); ctx.restore(); }
      });
      const pl = prog(t, tCant, 0.4, ease.out3); if (pl > 0 && a && b) { line(ctx, 280, 1206, lerp(280, a[0], pl), lerp(1206, a[1] + 54, pl), { color: GOLD, width: 4, glow: 10, dash: [12, 9] }); line(ctx, 786, 1206, lerp(786, b[0], pl), lerp(1206, b[1] + 54, pl), { color: GOLD, width: 4, glow: 10, dash: [12, 9] }); circle(ctx, a[0], a[1] + 16, 38, { stroke: GOLD, width: 3, glow: 10, alpha: pl }); circle(ctx, b[0], b[1] + 16, 38, { stroke: GOLD, width: 3, glow: 10, alpha: pl }); }
    },
  };

  // ---- b9 + first half of b10: the radiograph, revealed by a scan line; two statements; the filled canals light up.
  const tZero = at('b9', 'Zero') - 0.05, tProv = at('b9', 'proven') - 0.08, tNo9 = at('b9', 'no') - 0.08, tGood = at('b9', 'good') - 0.05, tRoot9 = at('b9', 'root') - 0.1, tWor = at('b10', 'worried') - 0.1, tThat = at('b10', 'that') - 0.1, tStill = at('b10', 'still') - 0.15;
  const s10 = {
    id: 'film2', t0: T.b9 - 0.25, t1: tStill + 0.3, accent: '#3A4FD8',
    draw(ctx, t) {
      const Xr = Xw(), w = 860, h = 560, x = 110, y = 602, zz = 1 + 0.07 * inv(this.t0, this.t1, t), sc = ease.io2(inv(this.t0 + 0.1, tProv, t)), yS = y + h * lerp(0.2, 1, sc);
      rrect(ctx, x - 22, y - 22, w + 44, h + 44, 26, { fill: '#0A1124', stroke: rgba('#FFFFFF', 0.16), shadow: 46 });
      rrect(ctx, x, y, w, h, 16, { fill: '#020306' });
      const k = (w / Xr.w) * zz, fx = (Xr.focus[0] - XR.x0) * XR.px, fy = (XR.y1 - Xr.focus[1]) * XR.px, cx = x + (fx * w) / Xr.w, cy = y + (fy * h) / Xr.h, ox = cx - fx * k, oy = cy - fy * k, P = q => [ox + (q[0] - XR.x0) * XR.px * k, oy + (XR.y1 - q[1]) * XR.px * k];
      ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, Math.max(1, yS - y), 16); ctx.clip();
      ctx.imageSmoothingQuality = 'high'; ctx.drawImage(Xr.canvas, ox, oy, Xr.w * k, Xr.h * k);
      { const gl = ctx.createLinearGradient(x, y, x + w, y + h), sh = 0.5 + 0.5 * Math.sin(t * 1.3); gl.addColorStop(0, `rgba(255,255,255,${0.05 + 0.04 * sh})`); gl.addColorStop(0.4, 'rgba(255,255,255,0)'); gl.addColorStop(1, 'rgba(0,0,0,0.16)'); ctx.fillStyle = gl; ctx.fillRect(x, y, w, h); }
      // the filled canals light up
      const lit = prog(t, tRoot9, 0.5, ease.out3); if (lit > 0) Xr.canals.forEach((cn, r) => { const pts = cn.map(P), pu = 0.75 + 0.25 * Math.sin(t * 5 + r); polyline(ctx, pts, { color: GOLD, width: 10, glow: 26, alpha: 0.8 * lit * pu, p: lit }); polyline(ctx, pts, { color: '#FFF6D8', width: 3.5, alpha: lit, p: lit }); });
      ctx.restore();
      if (sc < 1) { line(ctx, x, yS, x + w, yS, { color: C.teal, width: 4, glow: 22 }); glow(ctx, 540, yS, 420, C.teal, 0.1); }
      for (const [qx, qy] of [[x - 22, y - 22], [x + w + 22, y - 22], [x - 22, y + h + 22], [x + w + 22, y + h + 22]]) { rrect(ctx, qx - 17, qy - 17, 34, 34, 7, { fill: '#C89A2E' }); rrect(ctx, qx - 17, qy - 17, 34, 12, 5, { fill: '#F0CB62' }); }
      // statements, under the film
      const two = (yy, aStr, bStr, col, p) => { if (p <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(p); ctx.translate(0, (1 - clamp(p)) * 16); const wa = measure(ctx, aStr, { size: 42, weight: 800, fam: F.display, track: -1 }), wb = measure(ctx, bStr, { size: 42, weight: 800, fam: F.display, track: -1 }), W = wa + wb + 70, xq = 540 - W / 2; rrect(ctx, xq, yy, W, 62, 14, { fill: rgba('#070A11', 0.92), stroke: rgba(col, 0.6), width: 2 }); text(ctx, aStr, xq + 26, yy + 45, { size: 42, weight: 800, fam: F.display, color: C.ink, track: -1 }); text(ctx, bStr, xq + 26 + wa + 16, yy + 45, { size: 42, weight: 800, fam: F.display, color: col, track: -1, glow: 12 }); ctx.restore(); };
      const o9 = 1 - prog(t, tWor - 0.25, 0.25);
      two(1198, 'Zero risk:', 'not proven', GOLD, prog(t, tZero + 0.15, 0.3) * o9); two(1268, 'Cause of cancer:', 'no good evidence', C.teal, prog(t, tNo9, 0.3) * o9);
      two(1198, 'Not shown to', 'cause cancer', C.teal, prog(t, tWor, 0.3)); two(1268, 'Zero risk is', 'not proven', GOLD, prog(t, tThat, 0.3));
    },
  };

  // ---- b10: still treat the infected tooth. The untreated tooth is opened (straight-walled access) under dam and clamp; a file works the mesial canal,
  // then the distal; gutta-percha fills them from the tip up; the white filling goes in. The lesion does not change.
  const tThe = at('b10', 'the') - 0.05, tTooth10 = at('b10', 'tooth') - 0.05, F0 = tStill + 0.06, F1 = tThe + 0.12, F2 = tTooth10 + 0.3, G1 = F2 + 1.0, R1 = G1 + 0.55;
  const s11 = {
    id: 'treat', t0: tStill - 0.2, t1: DUR, accent: '#1FA89C',
    state(t) {
      const I = Iw(), cM = I.cn('M'), cD = I.cn('D'), a = trip(t, F0, F1), b = trip(t, F1 - 0.04, F2), wig = 0.45 * Math.sin(t * 24);
      return { lesion: 1.7, dam: true, rot: t * 9, fileM: a > 0.01 ? lerp(OUT, cM.uWL ?? cM.uEnd - 0.7, a) + wig * a : null, fileD: b > 0.01 ? lerp(OUT, cD.uWL ?? cD.uEnd - 0.7, b) + wig * b : null, clean: inv(F0 + 0.25, F2 - 0.1, t), gp: ease.io2(inv(F2, G1, t)) };
    },
    draw(ctx, t) {
      const I = Iw(), H = Hw(), z = inv(this.t0, this.t1, t), ppm = lerp(25, 26.6, z), cam = { az: lerp(-0.12, 0.08, z), el: 0.17 }, fin = prog(t, G1 + 0.1, 0.4, ease.io2), op = prog(t, this.t0 + 0.12, 0.3, ease.io2);
      if (op < 1) { const N = Nw(); aimT(N, 0, 0, 292, 880, ppm, cam); st.draw(ctx, N.rig, t + 0.002, () => N.set({ lesion: 1.7 }), { ...JL(t), bloom: 0.2 }); }
      if (fin < 1) { aimT(I, 0, 0, 292, 880, ppm, cam); st.draw(ctx, I.rig, t, tt => I.set(this.state(tt)), { ...JL(t), bloom: 0.2, alpha: op }); }
      if (fin > 0) { aimT(H, 0, 0, 292, 880, ppm, cam); st.draw(ctx, H.rig, t + 0.001, () => H.set({ lesion: 1.7, dam: true }), { ...JL(t), bloom: 0.2, alpha: fin }); }
      const top = pv(I.lp(0, 6.4, 0.5)), ap = pv(I.apexM());
      fadeTop(ctx, 462, 545); eraseBelow(ctx, 1300, 1340);
      if (kit.pass.cover) return;
      const X = 600, Wd = 350;
      const st2 = (y, l1, l2, col, p) => { if (p <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(p); panel(ctx, X, y, Wd, 168, { accent: col }); text(ctx, l1, X + 26, y + 76, { size: 44, weight: 800, fam: F.display, color: C.ink, track: -1 }); text(ctx, l2, X + 26, y + 132, { size: 44, weight: 800, fam: F.display, color: col, track: -1, glow: 12 }); ctx.restore(); };
      st2(640, 'Not shown to', 'cause cancer', C.teal, prog(t, this.t0 + 0.1, 0.4)); st2(826, 'Zero risk is', 'not proven', GOLD, prog(t, this.t0 + 0.25, 0.4));
      const step = t < F0 + 0.05 ? 'ACCESS' : t < F2 ? 'CLEAN AND SHAPE' : t < G1 + 0.2 ? 'FILL' : 'RESTORE';
      label(ctx, step, 742, 1052, prog(t, this.t0 + 0.2, 0.3), C.teal, 32);
      tagIn(ctx, ap[0] + 8, ap[1] + 26, 200, -46, 'LESION', prog(t, tStill + 0.3, 0.3), C.red, 30);
      if (fin > 0.3) glow(ctx, top[0], top[1], 150, '#FFFFFF', 0.24 * Math.exp(-Math.max(0, t - G1 - 0.3) * 3));
    },
  };

  // ══════════════════════════════════════════════════════════════ cover
  const cover = {
    t: 1.0, text: { pillColor: C.teal, y: 1352, size: 150, subY: 1640, plate: false },
    draw(ctx) {
      glow(ctx, 596, 478, 150, GOLD, 0.16); circle(ctx, 596, 478, 86, { fill: rgba('#0B0E16', 0.9), stroke: GOLD, width: 5, glow: 18 }); text(ctx, '?', 596, 542, { size: 172, weight: 800, fam: F.display, color: '#FFD23F', align: 'center', glow: 30 });
      label(ctx, 'CANCER CELLS', 838, 1002, 1, C.ink, 32);
    },
  };

  return {
    scenes: [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11], cover,
    chrome: { chapters: { b3: 'ANIMAL DATA', b6: 'ONE CASE-CONTROL STUDY', b7: 'REGISTER STUDIES' } },
  };
}
