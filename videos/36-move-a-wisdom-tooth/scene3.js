// Can you move a wisdom tooth into the gap?  kit3 version (dark stage, lit 3D objects, instrument panels).
// Hero: one wisdom tooth (mandibular molar, cut open) and the socket it is moved into. Gold = the transplant, red = lost.
// Worlds (each built on first use):
//   J   wide jaw: gap socket, second molar, donor socket at the back (b1, b9, cover)
//   N   three whole donor teeth turning (b2, over the 100-tooth array)
//   D   premolar + molar, both seating (b2 "but that includes premolars")
//   C   ONE closed-apex wisdom tooth in its own block: pulp / open access / root-filled, forceps, dam, file,
//       resorption hollows on the root surface (b3, b4, b6, b7 close-up, b8)
//   O   ONE open-apex wisdom tooth in its own block: open root ends, papilla, vessels growing in, lesion, root filling (b4, b5)
//   H   whole tooth held in forceps, ligament coat (b7)
//   I   implant with crown in a block of bone (b8), implant alone (b9)
//   X   radiograph of the wisdom tooth (b9), 2D
// Local parts (not in kit3): forceps, implant + crown, open root end (pulp flare, papilla, plug), resorption lacunae + clast
// cells, ligament coat, gutta-percha from the orifice, warm composite / brighter enamel on the section (texture pass).
export function build({ K, at, beats, kit }) {
  const { C, F, TAU, OW, clamp, lerp, inv, ease, prog, rgba, THREE, mulberry32 } = kit;
  const { text, panel, rrect, line, glow, tag, sw, fadeTop, measure, tick, band } = kit;
  const [teeth, tissue, tools, hud] = kit.need('teeth', 'tissue', 'tools', 'hud');
  const st = kit.stage(), B = K.B, PI = Math.PI, GOLD = C.yellow;
  const TL = { ...tissue.LIGHTS };
  const JL = (t, o = {}) => ({ ...TL, exposure: 0.74, envIntensity: 0.62, key: 0.62, rim: 1.5, envAngle: 0.9 + 0.55 * Math.sin(t * 0.7) + 0.05 * t, ...o });
  const lazy = f => { let v; return () => (v ??= f()); };
  const mono = (ctx, s, x, y, o = {}) => text(ctx, s, x, y, { size: 26, weight: 700, fam: F.mono, color: C.mute, track: 3, ...o });
  const eraseBelow = (ctx, y0, y1) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'destination-out'; const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); ctx.fillStyle = g; ctx.fillRect(0, y0, OW, 1920 - y0); ctx.restore(); };
  const pv = v => st.project(v.x, v.y, v.z);
  // boxed tag with a leader; box, leader and text fade in together and stay inside x 60..1020
  const tagIn = (ctx, x, y, dx, dy, str, p, color, size = 26) => { if (p <= 0) return; const w = measure(ctx, str, { size, weight: 800, fam: F.mono, track: 3 }) + size * 1.2; let bx = x + dx; if (dx < 0) bx = clamp(bx, 60 + w, 1020); else bx = clamp(bx, 60, 1020 - w); ctx.save(); ctx.globalAlpha *= clamp(p * 1.4); tag(ctx, x, y, bx - x, dy, str, 1, color, size); ctx.restore(); };
  const enter = (ctx, t, t0, fn) => { const p = prog(t, t0, 0.5, ease.out3); if (p <= 0) return; ctx.save(); ctx.globalAlpha *= p; ctx.translate(0, (1 - p) * 26); fn(p); ctx.restore(); };
  const half = (ctx, side, fn) => { ctx.save(); ctx.beginPath(); if (side < 0) ctx.rect(0, 0, 536, 1920); else ctx.rect(544, 0, 536, 1920); ctx.clip(); fn(); ctx.restore(); };
  const clearHead = ctx => fadeTop(ctx, 450, 570);
  const disp = (ctx, s, x, y, o = {}) => text(ctx, s, x, y, { size: 44, weight: 800, fam: F.display, color: C.ink, track: -1, ...o });
  const numUnit = (ctx, v, unit, x, y, q, o = {}) => { if (q < 0) return 0; const size = o.size ?? 120, w = hud.numeral(ctx, v, x, y, q, { size, color: o.color ?? C.ink }); if (unit) text(ctx, unit, x + w + size * 0.08, y, { size: size * 0.5, weight: 800, fam: F.display, color: o.color ?? C.ink, alpha: clamp(q * 5) }); return w + size * 0.4; };
  const ACC = 0.74;   // access / core about 3.6 mm wide
  // the section texture of a tooth, repainted once: composite warm off-white instead of grey-blue, enamel kept bright,
  // everything else 20% darker (so the cut face can be lit hard without washing out)
  const retex = h => {
    const m = h.parts.cap.material, d = m.map.image.data, rm = m.roughnessMap.image.data;
    for (let k = 0; k < d.length; k += 4) { const r = d[k], g = d[k + 1], b = d[k + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      if (b >= r - 2 && mx > 150) { d[k] = 204; d[k + 1] = 186; d[k + 2] = 142; rm[k + 1] = 120; }                    // composite core
      else if (mn > 196 && mx - mn < 42) { d[k] = Math.min(255, r * 0.97); d[k + 1] = Math.min(255, g * 0.965); d[k + 2] = b * 0.94; }   // enamel, sealer
      else { d[k] = r * 0.8; d[k + 1] = g * 0.8; d[k + 2] = b * 0.8; } }
    m.map.needsUpdate = true; m.roughnessMap.needsUpdate = true; m.color.setScalar(1);
    const rs = h.parts.restoration; if (rs) { rs.material.color.set('#C9B88C'); rs.material.roughness = 0.4; rs.material.clearcoat = 0.3; }
  };
  // the cut specimen is polished and wet
  const polish = (jaw, list) => {
    const fm = jaw.face.material; fm.clearcoat = 0.6; fm.clearcoatRoughness = 0.2; fm.envMapIntensity = 0.85; fm.color.setScalar(0.8);
    for (const h of list) {
      const cm = h.parts.cap.material; cm.clearcoat = 0.65; cm.clearcoatRoughness = 0.14; cm.envMapIntensity = 0.7; retex(h);
      for (const k of Object.keys(h.parts)) if (/^wall/.test(k) && !/Apex/.test(k) && h.opts.canals !== 'filled') { const m = h.parts[k].material; m.color.set('#4A3824'); m.roughness = 0.5; }
    }
  };
  // gutta-percha from the orifice down to 0.7 mm short of the apex (the library cone starts below a white collar)
  const mkGP = (h, mat) => { for (const k of Object.keys(h.parts)) if (/^gp/.test(k)) h.parts[k].visible = false;
    return h.canals.map(c => { const uB = c.uEnd - 0.75, f = tools.fill(null, { parent: h.group, path: c, radius: u => Math.max(0.06, c.radius(u) - 0.03), uA: 0.05, uB, material: mat || 'gp', endA: 'flat', endB: 'dome', pos: [0, 0, c.z + 0.04] }); f.group.scale.z = 0.6; f.uB = uB; return f; }); };
  // the outline of a tooth in its block (tooth millimetres): inside(x, y), and the edge reached from an inside point going left / right
  const pc = new OffscreenCanvas(8, 8).getContext('2d');
  const outline = (jaw, i = 0) => { const path = jaw.tooth[i].spec.pAll, inside = (x, y) => pc.isPointInPath(path, x, y);
    const edge = (x, y, s) => { if (!inside(x, y)) return x + s * 0.5; let a = x, b = x; while (inside(b, y) && Math.abs(b - x) < 9) { a = b; b += s * 0.06; } for (let k = 0; k < 7; k++) { const m = (a + b) / 2; if (inside(m, y)) a = m; else b = m; } return (a + b) / 2; };
    return { inside, edge }; };
  // an empty socket is a dark hollow, not a hole in the picture (soft upper edge, so no rectangle shows)
  const sockTex = lazy(() => { const cv = new OffscreenCanvas(256, 512), x = cv.getContext('2d'); let gr = x.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#4A2224'); gr.addColorStop(0.5, '#2E1418'); gr.addColorStop(1, '#14090C'); x.fillStyle = gr; x.fillRect(0, 0, 256, 512);
    gr = x.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, 'rgba(0,0,0,0.6)'); gr.addColorStop(0.35, 'rgba(0,0,0,0)'); gr.addColorStop(0.65, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.6)'); x.fillStyle = gr; x.fillRect(0, 0, 256, 512);
    x.globalCompositeOperation = 'destination-out'; gr = x.createLinearGradient(0, 0, 0, 70); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 256, 70);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; });
  const socketBack = (jaw, x, w = 11.6, h = 17) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshPhysicalMaterial({ map: sockTex(), emissiveMap: sockTex(), emissive: '#FFFFFF', emissiveIntensity: 0.35, transparent: true, roughness: 0.75, clearcoat: 0.1, envMapIntensity: 0.3 })); m.position.set(x, -h / 2 + 1.5, -0.7); jaw.group.add(m); return m; };
  const VITAL = new THREE.Color('#D2405C'), GREY = new THREE.Color('#928E94'), DARK = new THREE.Color('#4A3A34'), tmpC = new THREE.Color();
  const pulpCol = (h, k, dark = 0) => { const m = h.parts.pulp && h.parts.pulp.material; if (!m) return; tmpC.copy(VITAL).lerp(GREY, clamp(k)).lerp(DARK, clamp(dark)); m.color.copy(tmpC); };
  // the ligament on a tooth out of its socket: the root surface pushed out a little, one smooth pink coat below the neck.
  // On a cut tooth it is cut with the tooth, so it shows as one thin band round the root outline.
  const mkCoat = (h, off, o = {}) => {
    const bg = h.parts.body.geometry.clone(), P = bg.attributes.position, N = bg.attributes.normal; for (let i = 0; i < P.count; i++) P.setXYZ(i, P.getX(i) + N.getX(i) * off, P.getY(i) + N.getY(i) * off, P.getZ(i) + N.getZ(i) * off);
    const top = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0), cp = h.parts.body.material.clippingPlanes || [];
    const m = new THREE.MeshPhysicalMaterial({ color: '#E19C98', roughness: 0.55, clearcoat: 0.3, clearcoatRoughness: 0.4, emissive: '#FF6A7C', emissiveIntensity: 0, envMapIntensity: 0.55, clippingPlanes: [...cp, top], side: o.side ?? THREE.FrontSide, ...(o.mat || {}) });
    const mesh = new THREE.Mesh(bg, m); h.group.add(mesh); return { mesh, m, top };
  };

  // ------------------------------------------------ local parts
  const steelM = lazy(() => new THREE.MeshStandardMaterial({ color: '#D6DAE0', metalness: 0.4, roughness: 0.34, envMapIntensity: 2.2 }));
  // lower molar forceps, centred on the crown axis: a flat beak down the facial side (+z) and one down the lingual side (-z),
  // both ending at the neck of the tooth; a joint above the crown; two handles leaving to the mesial
  const mkForceps = (parent, hw) => {
    const g = new THREE.Group(), steel = steelM(), V = (x, y, z) => new THREE.Vector3(x, y, z), X = V(1, 0, 0);
    const dark = new THREE.MeshStandardMaterial({ color: '#8E96A4', metalness: 0.4, roughness: 0.55, envMapIntensity: 1.8 });
    const bm = steel.clone(); bm.side = THREE.DoubleSide;
    for (const sg of [1, -1]) {
      const cv = new THREE.CatmullRomCurve3([V(-5.0, 9.3, sg * 0.9), V(-2.5, 9.1, sg * hw * 0.78), V(-0.5, 7.5, sg * (hw + 1.1)), V(0, 4.2, sg * (hw + 1.2)), V(0, 0.9, sg * (hw + 0.28))]);
      const N = 56, Cn = 22, pos = [], idx = [], T = V(0, 0, 0), Wv = V(0, 0, 0), Bv = V(0, 0, 0);
      for (let i = 0; i <= N; i++) { const u = i / N, p = cv.getPointAt(u); T.copy(cv.getTangentAt(u)); Wv.copy(X).addScaledVector(T, -X.dot(T)).normalize(); Bv.crossVectors(T, Wv);
        const tip = u > 0.93 ? Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.93) / 0.07, 2))) * 0.8 + 0.2 : 1, w = (u < 0.7 ? lerp(1.15, 1.95, u / 0.7) : lerp(1.95, 1.15, (u - 0.7) / 0.3)) * tip, th = lerp(1.05, 0.4, Math.pow(u, 0.8)) * (0.5 + 0.5 * tip);
        for (let k = 0; k <= Cn; k++) { const a = (k / Cn) * TAU, ca = Math.cos(a) * w, sa = Math.sin(a) * th; pos.push(p.x + ca * Wv.x + sa * Bv.x, p.y + ca * Wv.y + sa * Bv.y, p.z + ca * Wv.z + sa * Bv.z); } }
      for (let i = 0; i < N; i++) for (let k = 0; k < Cn; k++) { const a = i * (Cn + 1) + k, b = a + Cn + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
      const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bg.setIndex(idx); bg.computeVertexNormals(); g.add(new THREE.Mesh(bg, bm));
      const hp = [V(-5.0, 9.3, sg * 0.9), V(-9.5, 9.5 + sg * 0.2, -sg * 1.3), V(-19, 9.2 + sg * 1.0, -sg * 2.7), V(-38, 8.2 + sg * 2.3, -sg * 3.6), V(-80, 5.6 + sg * 4.6, -sg * 4.2)];
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hp), 60, 1.3, 20), steel));
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([hp[2].clone().lerp(hp[3], 0.35), hp[3], hp[4]]), 30, 1.5, 20), dark));
    }
    const joint = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 3.4, 40), steel); joint.rotation.x = PI / 2; joint.position.set(-5.0, 9.3, 0); g.add(joint);
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 3.8, 24), dark); pin.rotation.x = PI / 2; pin.position.copy(joint.position); g.add(pin);
    parent.add(g); return g;
  };
  // vessels and a nerve: a few smooth curved tubes that can grow along their length
  const mkTubes = (parent, paths, r = 0.11, seg = 64) => {
    const cols = ['#D8343E', '#4763CC', '#E9D07A'], ms = paths.map((pts, i) => { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg, r * (i % 3 === 2 ? 0.85 : 1), 12); const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: cols[i % 3], roughness: 0.3, clearcoat: 0.8, envMapIntensity: 0.8 })); parent.add(m); return m; });
    return { set(p) { ms.forEach(m => { m.visible = p > 0.01; m.geometry.setDrawRange(0, Math.floor(clamp(p) * seg) * 12 * 6); }); } };
  };
  // implant, cut with the specimen: threaded titanium body and abutment in low relief, an opaque ceramic molar crown cut on the same plane
  const mkImplant = (parent, x = 0) => {
    const g = new THREE.Group(), ti = new THREE.MeshStandardMaterial({ color: '#A9AFB7', metalness: 0.42, roughness: 0.38, envMapIntensity: 2.4 }), ab = new THREE.MeshStandardMaterial({ color: '#C2C7CE', metalness: 0.42, roughness: 0.3, envMapIntensity: 2.4 });
    const pts = []; for (let i = 0; i <= 220; i++) { const u = i / 220, y = lerp(-13.2, -1.7, u), base = u < 0.08 ? 1.5 * Math.sqrt(u / 0.08) : lerp(1.5, 2.15, Math.pow((u - 0.08) / 0.92, 0.6)), th = u > 0.1 && u < 0.9 ? 0.26 * Math.abs(((y * 1.15) % 1 + 1) % 1 - 0.5) * 2 : 0; pts.push(new THREE.Vector2(base + th, y)); }
    pts.push(new THREE.Vector2(2.2, -1.55), new THREE.Vector2(0, -1.55)); pts.unshift(new THREE.Vector2(0, -13.2));
    const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), ti); body.scale.z = 0.42; g.add(body);
    const ap = [[0, -1.6], [2.0, -1.6], [2.35, 0.2], [2.2, 1.0], [1.55, 4.6], [1.4, 5.0], [0, 5.0]].map(p => new THREE.Vector2(p[0], p[1])); const abut = new THREE.Mesh(new THREE.LatheGeometry(ap, 40), ab); abut.scale.z = 0.34; g.add(abut);
    // molar crown outline (facial view): neck, bulge, two cusps with a shallow groove
    const Wc = 5.25, Hc = 7.0, cn = 3.5, hf = [[-cn, 0], [-cn - 0.5, 0.8], [-Wc * 0.95, 2.5], [-Wc, 0.6 * Hc], [-Wc * 0.93, 0.84 * Hc], [-Wc * 0.62, Hc - 0.05], [-Wc * 0.3, Hc - 0.55], [0, Hc - 1.0]];
    const all = [...hf, ...hf.slice(0, -1).reverse().map(p => [-p[0], p[1]])], cvC = new THREE.CatmullRomCurve3(all.map(p => new THREE.Vector3(p[0], p[1] + 0.85, 0)), false, 'catmullrom', 0.5);
    const s = new THREE.Shape(cvC.getPoints(90).map(p => new THREE.Vector2(p.x, p.y))); s.quadraticCurveTo(0, 1.35, -cn, 0.85);
    const cg = new THREE.ExtrudeGeometry(s, { depth: 5.6, bevelEnabled: false, curveSegments: 12 }); cg.translate(0, 0, -5.6);
    const crown = new THREE.Mesh(cg, new THREE.MeshPhysicalMaterial({ color: '#FBF7EC', roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.14, envMapIntensity: 0.8, emissive: '#6A6456', emissiveIntensity: 0.3 })); g.add(crown);
    g.position.set(x, 0, 0.02); parent.add(g); return g;
  };

  // ══════════════════════════════════════════════════════════════ world C: one closed-apex wisdom tooth in its block
  const Cw = lazy(() => {
    const rig = st.rig('closed');
    const tP = teeth.mandMolar(rig, { view: 'cut', capRes: 72 });
    const tS = teeth.mandMolar(rig, { view: 'cut', canals: 'shaped', access: { size: ACC }, restoration: false, pulp: false, capRes: 72 });
    const tF = teeth.mandMolar(rig, { view: 'cut', canals: 'filled', access: { size: ACC }, restoration: 'composite', pulp: false, capRes: 72 });
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: 17.2, pad: 3.4, pxmm: 84, teeth: tissue.row([{ ext: tP }], { center: 0 }) });
    const home = tP.group.position.clone(); for (const h of [tS, tF]) { jaw.group.add(h.group); h.group.position.copy(home); }
    polish(jaw, [tP, tS, tF]); socketBack(jaw, home.x);
    const T = { P: tP, S: tS, F: tF }, c0 = tS.canals[0], zc = home.z, gps = mkGP(tF);
    const fg = mkForceps(jaw.group, 4.9); fg.rotation.y = -0.45;
    // vessels in the bone that stop at the foramen
    const stubs = mkTubes(jaw.group, tP.canals.flatMap(c => { const a = c.at(c.uEnd); return [-0.5, 0.5].map(d => [[a.x + d * 3.6, a.y - 3.6, 0.16], [a.x + d * 3.0, a.y - 2.2, 0.18], [a.x + d * 1.4, a.y - 1.5, 0.18], [a.x + d * 0.9, a.y - 0.75, 0.18], [a.x + d * 0.22, a.y - 0.3, 0.16]]); }), 0.1, 48);
    // rubber dam (thin sheet round the neck, cut just in front of the tooth) and a clamp with its bow to the mesial
    const cutD = new THREE.Plane(new THREE.Vector3(0, 0, -1), 3.7), cutJ = new THREE.Plane(new THREE.Vector3(0, 0, -1), 3.7), damG = new THREE.Group(); jaw.group.add(damG);
    tools.damSheet(null, { parent: damG, color: '#2F74C8', size: 34, hole: [5.0, 4.5], pos: [home.x, 1.75, zc], sag: 0.5, folds: 0.2, cuff: 0.9 });
    damG.traverse(m => { if (m.material) { m.material = m.material.clone(); m.material.clippingPlanes = [cutD]; m.material.side = THREE.DoubleSide; } });
    const clG = new THREE.Group(); damG.add(clG); tools.clamp3(null, { parent: clG, pos: [home.x - 0.3, 1.5, zc], rot: [0, PI, 0], env: 1.8 });
    clG.traverse(m => { if (m.material) { m.material = m.material.clone(); m.material.side = THREE.DoubleSide; if (m.geometry.type === 'ExtrudeGeometry') m.material.clippingPlanes = [cutJ]; else m.visible = false; } });
    { const zo = 8.1, hf = [[-4.2, 1.9, zo - 0.4], [-6.4, 2.3, zo], [-8.6, 3.8, zo * 0.95], [-10.3, 6.3, zo * 0.7], [-11.2, 8.1, zo * 0.36]], pts = [...hf, [-11.5, 8.7, 0], ...hf.slice().reverse().map(p => [p[0], p[1], -p[2]])].map(p => new THREE.Vector3(home.x + p[0], p[1], zc + p[2]));
      const bow = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, 0.5, 14), steelM()); bow.scale.set(1, 1, 1); clG.add(bow); }
    const file = tools.kFile(null, { parent: tS.group, size: 25, len: 22, path: c0, uTip: -40, pos: [0, 0, c0.z + 0.12], env: 1.8 });
    const lp = (x, y, z = 0) => jaw.group.localToWorld(new THREE.Vector3(home.x + x, home.y + y, z));
    // resorption: three scalloped hollows eaten into the distal root surface, soft tissue in them, a flat pale clast cell in each
    const ol = outline(jaw), cD = tP.canals[1], cxAt = y => { let u = 0; while (u < cD.uEnd && cD.at(u).y > y) u += 0.05; return cD.at(u).x; }, rx = y => ol.edge(cxAt(y), y, 1);
    const LY = [-6.2, -7.5, -8.8], pm = (col, o = {}) => new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.5, clearcoat: 0.5, clearcoatRoughness: 0.25, envMapIntensity: 0.6, ...o });
    const rimM = pm('#6E4E30', { roughness: 0.8, clearcoat: 0.1 }), softM = pm('#B8616A'), clM = pm('#E6DCEC', { roughness: 0.35, clearcoat: 0.8, emissive: '#5A4A70', emissiveIntensity: 0.18 }), nuM = pm('#CDBFE0', { roughness: 0.4 });
    const lacs = LY.map((yc, i) => { const g = new THREE.Group(), x0 = rx(yc); g.position.set(home.x + x0, home.y + yc, 0);
      const arcs = [[-0.3 + 0.04 * i, 0.27], [0.02, 0.4 - 0.03 * i], [0.31 - 0.03 * i, 0.26]];
      const dep = (y, gr) => { let m = 0; for (const [c, r] of arcs) { const R = r + gr; m = Math.max(m, Math.sqrt(Math.max(0, R * R - (y - c) * (y - c)))); } return m; };
      const mk = (gr, mat, z) => { const P = [], N = 56, H = 0.64 + gr; for (let k = 0; k <= N; k++) { const y = lerp(H, -H, k / N); P.push(new THREE.Vector2(rx(yc + y) - x0 + 0.06, y)); } for (let k = N; k >= 0; k--) { const y = lerp(H, -H, k / N); P.push(new THREE.Vector2(rx(yc + y) - x0 - dep(y, gr), y)); }
        const m = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(P)), mat); m.position.z = z; g.add(m); };
      mk(0.06, rimM, 0.03); mk(0, softM, 0.045);
      const cell = new THREE.Group(), body = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), clM); body.scale.set(0.1, 0.4, 0.07); cell.add(body);
      for (const yy of [-0.24, -0.09, 0.07, 0.22]) { const n = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), nuM); n.position.set(0.01, yy, 0.055); cell.add(n); }
      cell.position.set(-0.19, 0.02, 0.1); cell.rotation.z = (i - 1) * 0.16; g.add(cell); g.userData.cell = cell; g.visible = false; jaw.group.add(g); return g; });
    // s: { tooth 'P' | 'S' | 'F', lift, grey 0..1, gp 0..1, stubs 0..1, dam, file (u of the tip), forceps: { y }, pits 0..1 }
    const set = (s = {}) => {
      const k = s.tooth || 'P'; for (const n of ['P', 'S', 'F']) { T[n].group.visible = n === k; T[n].group.position.set(home.x, home.y + (s.lift || 0), home.z); }
      pulpCol(tP, s.grey ?? 0); if (k === 'F') { const g = clamp(s.gp ?? 1); gps.forEach(f => { f.group.visible = g > 0.01; if (g > 0.01) f.update({ uA: lerp(f.uB - 0.4, 0.05, g) }); }); }
      stubs.set(s.stubs || 0); damG.visible = !!s.dam;
      file.group.visible = k === 'S' && s.file != null; if (file.group.visible) file.update({ uTip: s.file, rot: (s.file || 0) * 1.5 });
      fg.visible = !!s.forceps; if (s.forceps) fg.position.set(home.x, home.y + 0.4 + (s.lift || 0) + (s.forceps.y || 0), zc);
      lacs.forEach((g, i) => { const q = clamp((s.pits || 0) * 2.4 - i * 0.7), e = ease.out3(q); g.visible = q > 0.01; g.scale.set(Math.max(0.02, e), 1, 1); g.userData.cell.scale.setScalar(Math.max(0.01, ease.outBack(clamp(q * 2.2 - 1.1)))); });
    };
    return { rig, jaw, tP, tS, tF, c0, set, lp, rx, LY, apex: i => { const c = tP.canals[i], a = c.at(c.uEnd); return [a.x, a.y]; } };
  });
  // ══════════════════════════════════════════════════════════════ world O: one open-apex wisdom tooth in its block
  const Ow = lazy(() => {
    const rig = st.rig('open');
    // (teeth.js `openApex` gives non-finite vertices on molars, so the immature root end is made here. The root wall and its
    //  socket come from the library; the canal is widened to a thin-walled funnel, the wall ends are rounded off, and below
    //  the open end the socket holds the apical papilla instead of root.)
    const tP = teeth.mandMolar(rig, { view: 'cut', capRes: 96 });
    const tF = teeth.mandMolar(rig, { view: 'cut', canals: 'filled', access: { size: ACC }, restoration: 'composite', pulp: false, capRes: 96 });
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: 17, pad: 3.4, pxmm: 100, teeth: tissue.row([{ ext: tP }], { center: 0 }) });
    const home = tP.group.position.clone(); jaw.group.add(tF.group); tF.group.position.copy(home);
    polish(jaw, [tP, tF]);
    const ol = outline(jaw), G = new THREE.Group(); G.position.set(home.x, home.y, 0); jaw.group.add(G);
    const cs = tP.canals, yE = Math.max(...cs.map(c => c.at(c.uEnd).y)) + 3.4, FL = 5.4, PL = 1.3;
    // the library pulp stops at the open end; the flare below is its own body in the same colour
    const pmat = tP.parts.pulp.material, cutY = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(home.y + yE + 0.3)); pmat.clippingPlanes = [...(pmat.clippingPlanes || []), cutY]; pmat.needsUpdate = true;
    const pulpF = teeth.material('pulp'), lvl = new THREE.Plane(new THREE.Vector3(0, -1, 0), 99), gpM = teeth.material('gp'); gpM.clippingPlanes = [lvl]; const mtaM = teeth.material('mta');
    const PAP = new THREE.Color('#D9A29A'), PAPD = new THREE.Color('#7A5A58'), papM = new THREE.MeshPhysicalMaterial({ color: PAP.clone(), roughness: 0.5, clearcoat: 0.55, clearcoatRoughness: 0.3, envMapIntensity: 0.6 });
    const ext = (s, d, bt, bs, off) => new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: bt, bevelSize: bs, bevelOffset: off, bevelSegments: 4, curveSegments: 14 });
    const roots = cs.map((c, i) => {
      const a = c.at(c.uEnd); let uE = c.uEnd; while (uE > 0 && c.at(uE).y < yE) uE -= 0.02;
      const u0 = uE - FL, N = 40, L = [], R = []; let hE = 0.8;
      for (let k = 0; k <= N; k++) { const u = lerp(u0, uE, k / N), p = c.at(u), s = k / N, hm = Math.max(0.35, Math.min(p.x - ol.edge(p.x, p.y, -1), ol.edge(p.x, p.y, 1) - p.x) - 0.36), h = lerp(c.radius(u) * 1.08, hm, s * s * (3 - 2 * s)); L.push([p.x - h, p.y]); R.push([p.x + h, p.y]); hE = h; }
      const shp = (i0, i1, round) => { const s = new THREE.Shape(); s.moveTo(...L[i0]); for (let k = i0 + 1; k <= i1; k++) s.lineTo(...L[k]); if (round) s.quadraticCurveTo((L[i1][0] + R[i1][0]) / 2, L[i1][1] - 0.3, R[i1][0], R[i1][1]); else s.lineTo(...R[i1]); for (let k = i1 - 1; k >= i0; k--) s.lineTo(...R[k]); s.closePath(); return s; };
      const kS = Math.round(N * (1 - PL / FL)), mesh = (i0, i1, round, m) => { const q = new THREE.Mesh(ext(shp(i0, i1, round), 0.1, 0.1, 0.07, -0.07), m); q.position.z = 0.2; G.add(q); return q; };
      const full = mesh(0, N, true, pulpF), main = mesh(0, kS, false, gpM), plug = mesh(kS, N, true, mtaM);
      // papilla: everything of the root outline below the open end, with the two wall ends left round
      const pE = c.at(uE), xl = ol.edge(pE.x, yE + 0.3, -1), xr = ol.edge(pE.x, yE + 0.3, 1), walls = [[xl, pE.x - hE], [pE.x + hE, xr]];
      const topY = x => { for (const w of walls) if (x >= w[0] && x <= w[1]) { const r = (w[1] - w[0]) / 2, m = (w[0] + w[1]) / 2; return yE + r - Math.sqrt(Math.max(0, r * r - (x - m) * (x - m))); } return yE + 0.12; };
      const P = []; for (let k = 0; k <= 48; k++) { const x = lerp(xl, xr, k / 48); P.push([x, topY(x)]); }
      const down = []; for (let u = uE - 0.4; u <= c.uEnd; u += 0.12) down.push(c.at(u)); let yb = a.y; while (ol.inside(a.x, yb - 0.07) && yb > a.y - 1.5) { yb -= 0.07; down.push({ x: a.x, y: yb }); }
      const yR = yE + (xr - pE.x - hE) / 2, yL = yE + (pE.x - hE - xl) / 2;
      for (const p of down) if (p.y < yR - 0.02) P.push([ol.edge(p.x, p.y, 1), p.y]);
      for (const p of down.slice().reverse()) if (p.y < yL - 0.02) P.push([ol.edge(p.x, p.y, -1), p.y]);
      const pap = new THREE.Mesh(ext(new THREE.Shape(P.map(p => new THREE.Vector2(p[0], p[1]))), 0.03, 0.05, 0.05, 0), papM); pap.position.z = 0.07; G.add(pap);
      // root filling above the wide part
      const gp = tools.fill(null, { parent: tF.group, path: tF.canals[i], radius: u => Math.max(0.06, c.radius(u) - 0.03), uA: 0.05, uB: u0 + 0.25, material: gpM, endA: 'flat', endB: 'flat', pos: [0, 0, c.z + 0.04] }); gp.group.scale.z = 0.6;
      return { c, a, uE, pE, hE, full, main, plug, pap, gp, q: d => c.at(uE - d) };
    });
    for (const k of Object.keys(tF.parts)) if (/^gp/.test(k)) tF.parts[k].visible = false;
    const vess = mkTubes(G, roots.flatMap(r => { const { a, pE } = r; return [-1, 0, 1].map(d => { const q1 = r.q(1.7), q2 = r.q(3.3), q3 = r.q(5.0);
      return [[a.x + d * 2.7 + 0.7, a.y - 3.3, 0.24], [a.x + d * 1.9 - 0.35, a.y - 1.9, 0.26], [a.x + d * 0.95 + 0.3, a.y - 0.5, 0.3], [pE.x + d * 0.5 - 0.22, yE - 1.5, 0.42], [pE.x + d * 0.42 + 0.16, yE + 0.1, 0.5], [q1.x + d * 0.36 - 0.15, q1.y, 0.56], [q2.x + d * 0.22 + 0.11, q2.y, 0.5], [q3.x + d * 0.08, q3.y, 0.44]]; }); }), 0.105);
    const les = [0, 1].map(i => [tissue.lesion(rig, jaw, { tooth: 0, root: i, size: 0, style: 'void', color: '#C23A44', soft: 0.5 }), tissue.lesion(rig, jaw, { tooth: 0, root: i, size: 0, style: 'void', color: '#1A080C', soft: 0.35 })]);
    const lp = (x, y, z = 0) => jaw.group.localToWorld(new THREE.Vector3(home.x + x, home.y + y, z));
    // s: { tooth 'P' | 'F', grey 0..1, dark 0..1, vessels 0..1, lesion mm, gp 0..1 }
    const set = (s = {}) => {
      const f = s.tooth === 'F', g = clamp(s.gp ?? 1); tP.group.visible = !f; tF.group.visible = f; pulpCol(tP, s.grey ?? 0, s.dark ?? 0); pulpF.color.copy(pmat.color); papM.color.copy(PAP).lerp(PAPD, clamp(s.dark ?? 0) * 0.8);
      lvl.constant = f ? home.y + lerp(yE + PL - 0.2, 4, ease.io2(clamp((g - 0.15) / 0.85))) : 99;
      roots.forEach(r => { r.full.visible = !f; r.plug.visible = f && g > 0.02; r.main.visible = f && g > 0.15; r.gp.group.visible = f && g > 0.15; });
      vess.set(f ? 0 : s.vessels || 0); const Ls = s.lesion || 0; les.forEach(([a, b], i) => { const k = i ? 0.85 : 1; a.update({ size: Ls > 0 ? Ls * k + 0.4 : 0 }); b.update({ size: Ls * k }); });
    };
    return { rig, jaw, tP, tF, set, lp, yE, apex: i => [roots[i].a.x, roots[i].a.y], open: i => [roots[i].pE.x, yE], root: i => roots[i] };
  });
  const aimW = (W, lx, ly, sx, sy, ppm, o) => { const p = W.lp(lx, ly); st.aim(p.x, p.y, sx, sy, ppm, o); };

  // ══════════════════════════════════════════════════════════════ world J: the jaw (gap, second molar, donor socket)
  const Jw = lazy(() => {
    const rig = st.rig('jaw');
    const hero = teeth.mandMolar(rig, { view: 'cut', capRes: 64 }), ghost = teeth.mandMolar(rig, { view: 'cut', res: 0.3, capRes: 12 });
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: 17.4, pad: 4.2, teeth: tissue.row([{ ext: hero }, { kind: 'molar' }, { ext: ghost }], { center: 0 }) });
    polish(jaw, [hero]); ghost.group.visible = false;
    const home = hero.group.position.clone(), back = ghost.group.position.clone();
    socketBack(jaw, home.x); socketBack(jaw, back.x);
    const coat = mkCoat(hero, 0.3, { side: THREE.DoubleSide });
    const lp = (x, y, z = 0) => jaw.group.localToWorld(new THREE.Vector3(x, y, z));
    // s: { dx, dy, dz } offset of the wisdom tooth from its seat in the gap
    const set = (s = {}) => { hero.group.position.set(home.x + (s.dx || 0), home.y + (s.dy || 0), home.z + (s.dz || 0)); coat.top.constant = home.y + (s.dy || 0) - 1.9; };
    return { rig, jaw, hero, set, lp, xG: home.x, xB: back.x, xM: jaw.tooth[1].x, span: back.x - home.x };
  });
  // ══════════════════════════════════════════════════════════════ world N: three whole donor teeth
  const Nw = lazy(() => {
    const rig = st.rig('donors');
    const a = teeth.premolar(rig, { view: 'whole', pos: [-9.2, 3, 0] }), b = teeth.mandMolar(rig, { view: 'whole', pos: [0, 3, 0] }), c = teeth.incisor(rig, { view: 'whole', pos: [9.4, 1.2, 0] }); const Y0 = [3, 3, 1.2];
    return { rig, set(t) { [a, b, c].forEach((h, i) => { h.group.rotation.y = 0.55 * Math.sin(t * 0.9 + i * 1.3) + 0.15; h.group.position.y = Y0[i] + 0.35 * Math.sin(t * 1.4 + i * 2); }); } };
  });
  // ══════════════════════════════════════════════════════════════ world D: a premolar and a molar, each into its socket
  const Dw = lazy(() => {
    const rig = st.rig('duo');
    const pm = teeth.premolar(rig, { view: 'cut', capRes: 64 }), mo = teeth.mandMolar(rig, { view: 'cut', capRes: 64 });
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: 17.6, pad: 3.6, teeth: tissue.row([{ ext: pm, crownW: 7.25 }, { ext: mo }], { center: 0 }) });
    polish(jaw, [pm, mo]); const hp = pm.group.position.clone(), hm = mo.group.position.clone(); socketBack(jaw, hp.x, 7.6, 18); socketBack(jaw, hm.x);
    return { rig, jaw, pm, mo, xP: hp.x, xM: hm.x, set(s) { pm.group.position.set(hp.x, hp.y + (s.p || 0), hp.z); mo.group.position.set(hm.x, hm.y + (s.m || 0), hm.z); } };
  });
  // ══════════════════════════════════════════════════════════════ world H: the whole tooth in the forceps, above its socket
  const Hw = lazy(() => {
    const rig = st.rig('held'), G = new THREE.Group(); rig.add(G);
    const tooth = teeth.mandMolar(rig, { view: 'whole', res: 0.16 }); G.add(tooth.group);
    const coat = mkCoat(tooth, 0.09, { mat: { color: '#CF8A84', transparent: true, opacity: 0.6, roughness: 0.62, clearcoat: 0.12, envMapIntensity: 0.4 } });
    const fg = mkForceps(G, 5.0); fg.position.y = 0.3;
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: 12, pad: 5, at: [0, -15.8, 0], teeth: [{ kind: 'molar', x: 0, standin: false }] }); polish(jaw, []); socketBack(jaw, 0);
    // s: { y, glow 0..1, turn }
    const set = (s = {}) => { G.position.y = s.y || 0; G.rotation.y = s.turn || 0; G.updateWorldMatrix(true, false); coat.top.constant = (s.y || 0) - 1.6; coat.m.emissiveIntensity = 0.26 * (s.glow || 0); };
    return { rig, tooth, jaw, set };
  });
  // ══════════════════════════════════════════════════════════════ world I: implant in bone; the implant alone
  const Iw = lazy(() => {
    const rig = st.rig('implant');
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: 17.2, pad: 3, x1: 30, teeth: [{ kind: 'molar', x: 0 }] }); polish(jaw, []);
    const imp = mkImplant(jaw.group, 20);
    return { rig, jaw, X: 20, set(s = {}) { imp.position.y = s.lift || 0; }, lp: (x, y) => jaw.group.localToWorld(new THREE.Vector3(x, y, 0)) };
  });
  const I2w = lazy(() => { const rig = st.rig('implant2'), g = new THREE.Group(); rig.add(g); mkImplant(g, 0); return { rig, g }; });
  // ══════════════════════════════════════════════════════════════ the radiograph of the wisdom tooth and its neighbour (2D only)
  const Xw = lazy(() => { const rig = st.rig('xray'); const jaw = tissue.jaw(rig, { arch: 'mandible', teeth: tissue.row(['molar', 'molar'], { center: 1 }), depth: 18, pad: 8 }); return { jaw, scan: tissue.scan(jaw, { mode: 'pa', region: [-17.5, -15.6, 12, 8.4], pxmm: 34 }) }; });

  // ══════════════════════════════════════════════════════════════ scenes
  const T = Object.fromEntries(beats.map(b => [b.id, b.t0]));

  // ---- b1: the gap, the wisdom tooth above it, the donor socket at the back. It seats on "replace". "? years" on "how long".
  const t1s = at('b1', 'replace') - 0.1, t1e = at('b1', 'molar') + 0.15, tHow = at('b1', 'how') - 0.1;
  const s1 = {
    id: 'hook', t0: 0, t1: T.b2 + 0.25, accent: '#2A5FD0', fadeIn: 0,
    state(t) { const q = ease.io3(inv(t1s, t1e, t)), bump = Math.exp(-Math.max(0, t - t1e) * 9) * Math.sin(Math.max(0, t - t1e) * 30) * 0.12; return { dy: lerp(6.2 + 0.35 * Math.sin(t * 3.2), 0, q) + (t > t1e ? bump : 0), dx: 0.25 * Math.sin(t * 2.1) * (1 - q) }; },
    draw(ctx, t) {
      const J = Jw(), z = ease.io2(inv(t1e - 0.2, T.b2, t)), s = this.state(t);
      const p = J.lp(lerp((J.xG + J.xB) / 2, J.xG + 3.5, z), 0); st.aim(p.x, p.y, 540, lerp(950, 930, z), lerp(25.6, 29, z), { az: lerp(-0.12, 0.1, inv(0, T.b2, t)), el: 0.05 });
      const g = pv(J.lp(J.xG, 3 + s.dy, 1)); glow(ctx, g[0], g[1], 250, GOLD, 0.16 + 0.1 * prog(t, t1e, 0.3));
      st.draw(ctx, J.rig, t, tt => J.set(this.state(tt)), { ...JL(t), bloom: 0.2 });
      clearHead(ctx); eraseBelow(ctx, 1290, 1340);
      if (kit.pass.cover) return;
      const a = pv(J.lp(J.xG + 1.5, 6.9 + s.dy, 0.5)), b = pv(J.lp(J.xB, -5, 0)), c = pv(J.lp(J.xG, -6, 0)), l = pv(J.lp(J.xG - 4.4 + s.dx, -7.5 + s.dy, 0));
      tagIn(ctx, a[0], a[1], 70, -96, 'WISDOM TOOTH', sw(t, 0.15, tHow - 0.1, 0.3), GOLD, 30);
      tagIn(ctx, b[0], b[1] - 190, -30, -120, 'TAKEN FROM HERE', sw(t, 0.5, t1s + 0.05, 0.25), C.ink, 26);
      tagIn(ctx, c[0], c[1], 40, 190, 'LOST MOLAR', sw(t, 0.3, t1s + 0.3, 0.25), C.red, 30);
      tagIn(ctx, l[0], l[1], -30, 150, 'LIGAMENT', sw(t, 0.7, t1s + 0.1, 0.25), '#FF8A98', 26);
      enter(ctx, t, tHow, () => { const x = 580, y = 592; panel(ctx, x, y, 400, 150, { accent: GOLD }); hud.numeral(ctx, '?', x + 34, y + 118, t - tHow - 0.1, { size: 124, color: GOLD }); disp(ctx, 'years', x + 128, y + 114, { size: 88, color: C.ink, track: -2.5, alpha: prog(t, tHow + 0.1, 0.3) }); });
    },
  };

  // ---- b2: 100 transplanted teeth of every kind; 96 in place, 4 lost.
  const t96 = at('b2', '96%') - 0.08, tBut = at('b2', 'but') - 0.2, tPre = at('b2', 'premolars') - 0.1;
  const s2 = {
    id: 'pool', t0: T.b2 - 0.25, t1: tBut - 0.02, accent: '#1FA89C', fadeOut: 0.3,
    draw(ctx, t) {
      const N = Nw(), sl = ease.io3(inv(t96 - 0.55, t96 - 0.05, t));
      st.aim(0, 0, lerp(540, 775, sl), 800, lerp(17.5, 13.6, sl), { az: 0.1 * Math.sin(t * 0.6), el: 0.08 });
      st.draw(ctx, N.rig, t, tt => N.set(tt), { ...TL, exposure: 0.8, bloom: 0.22 });
      fadeTop(ctx, 560, 640); band(ctx, 560, 925, 30);
      mono(ctx, 'ANY DONOR TOOTH', lerp(540, 775, sl), 942, { align: 'center', size: 26, color: C.ink, alpha: prog(t, T.b2 + 0.5, 0.4) });
      enter(ctx, t, t96 - 0.35, () => {
        panel(ctx, 60, 630, 470, 300, { accent: C.teal }); mono(ctx, '46 STUDIES · POOLED', 90, 682, { size: 26, color: C.ink });
        numUnit(ctx, '96', '%', 86, 830, t - t96, { size: 170, color: C.teal });
        text(ctx, 'in place at 1 to 4 years', 90, 896, { size: 34, weight: 700, fam: F.text, color: C.ink, alpha: prog(t, t96 + 0.15, 0.3) });
      });
      // the 100 teeth come onto the tray during the sentence; on "96%" the last four turn red and lift out
      enter(ctx, t, T.b2 + 0.1, () => {
        panel(ctx, 60, 962, 960, 364, { accent: C.teal }); mono(ctx, '100 TRANSPLANTED TEETH', 90, 1012, { size: 26, color: C.ink });
        const cs = 43, s0 = 25, gx = 540 - (20 * cs + 16) / 2 + cs / 2, lost = prog(t, t96 + 0.4, 0.4, ease.out3);
        for (let i = 0; i < 100; i++) { const c = i % 20, r = Math.floor(i / 20), x = gx + c * cs + (c >= 10 ? 16 : 0), y = 1040 + r * 45, a = prog(t, T.b2 + 0.4 + 2.6 * (i / 100), 0.25), red = i >= 96 && lost > 0;
          if (red) rrect(ctx, x - 17, y - 22 - 9 * lost, 34, 42, 6, { stroke: rgba(C.red, 0.8 * lost), width: 2 });
          hud.toothGlyph(ctx, x, y - (red ? 9 * lost : 0), s0, { color: red ? C.red : 'natural', alpha: a, scale: lerp(1.3, 1, a) }); }
        const q = t - t96; if (q >= 0) { const w = hud.numeral(ctx, '96', 90, 1312, q, { size: 56, color: C.ink }); text(ctx, 'in place', 90 + w + 14, 1310, { size: 34, weight: 700, fam: F.text, color: C.ink, alpha: clamp(q * 4) }); }
        if (lost > 0) { ctx.save(); ctx.globalAlpha *= lost; const w = hud.numeral(ctx, '4', 760, 1312, t - t96 - 0.4, { size: 56, color: C.red }); text(ctx, 'lost', 760 + w + 14, 1310, { size: 34, weight: 700, fam: F.text, color: C.ink }); ctx.restore(); }
      });
    },
  };
  const s2b = {
    id: 'mixed', t0: tBut - 0.22, t1: T.b3 + 0.25, accent: '#B8862A', cut: true, fadeIn: 0.35,
    state(t) { return { m: 7.5 * (1 - ease.io3(inv(tBut - 0.1, tBut + 0.6, t))), p: 5 * (1 - ease.io3(inv(tPre - 0.05, tPre + 0.6, t))) }; },
    draw(ctx, t) {
      const D = Dw(), s = this.state(t), z = inv(this.t0, this.t1, t), mid = (D.xP + D.xM) / 2, p = D.jaw.group.localToWorld(new THREE.Vector3(mid, 0, 0));
      st.aim(p.x, p.y, 540, 868, lerp(24, 25, z), { az: lerp(0.12, -0.08, z), el: 0.05 });
      st.draw(ctx, D.rig, t, tt => D.set(this.state(tt)), { ...JL(t), bloom: 0.2 });
      fadeTop(ctx, 560, 650); eraseBelow(ctx, 1196, 1236);
      const a = pv(D.mo.pt([2.5, 5.5, 1.6])), b = pv(D.pm.pt([-1.2, 5.5, 1.2]));
      tagIn(ctx, a[0], a[1], 120, 40, 'WISDOM TOOTH', sw(t, tBut + 0.5, this.t1, 0.3), GOLD, 30);
      tagIn(ctx, b[0], b[1], -90, 40, 'PREMOLAR', sw(t, tPre + 0.45, this.t1, 0.3), C.teal, 30);
      enter(ctx, t, tBut + 0.1, () => { panel(ctx, 60, 1222, 960, 106, { accent: C.teal }); numUnit(ctx, '96', '%', 92, 1312, t - tBut - 0.2, { size: 110, color: C.teal }); disp(ctx, 'any donor tooth', 372, 1298, { size: 62, track: -1.5 }); });
    },
  };

  // ---- b3: Taiwan. The transplanted wisdom tooth, root-filled; 8.3 years; forceps lift it out: 1 in 4.
  const tRec = at('b3', 'records') - 0.1, tTr = at('b3', 'transplanted') - 0.12, tRF = at('b3', 'root-filled') - 0.05, tOv = at('b3', 'Over') - 0.1, tYr = at('b3', 'Over') + 0.1, tAb = at('b3', 'about') - 0.25, tOne = at('b3', 'one') - 0.08, tWas = at('b3', 'was') - 0.05;
  const s3 = {
    id: 'taiwan', t0: T.b3 - 0.25, t1: T.b4 + 0.25, accent: '#B8862A',
    state(t) {
      const seat = ease.io3(inv(tTr, tTr + 0.75, t)), ex = ease.io2(inv(tWas, tWas + 1.0, t)), grab = ease.out3(inv(tOne - 0.6, tOne + 0.2, t));
      return { tooth: t < tRF ? 'P' : 'F', lift: 7 * (1 - seat) + 5.4 * ex, gp: inv(tRF + 0.05, tRF + 0.95, t), forceps: grab > 0 ? { y: 9 * (1 - grab) } : null };
    },
    draw(ctx, t) {
      const W = Cw(), k = ease.io3(inv(tAb, tAb + 0.8, t));
      aimW(W, 0, 0, lerp(236, 250, k), lerp(880, 968, k), lerp(28.5, 23.6, k), { az: 0.07 * Math.sin(t * 0.5) + 0.05, el: 0.04 });
      st.draw(ctx, W.rig, t, tt => W.set(this.state(tt)), { ...JL(t), bloom: 0.2 });
      fadeTop(ctx, 450, 570); eraseBelow(ctx, 1292, 1340);
      const X = 480, Wd = 540;
      enter(ctx, t, tRec - 0.25, () => { panel(ctx, X, 596, Wd, 190, { accent: GOLD }); mono(ctx, 'TAIWAN · INSURANCE RECORDS', X + 26, 640, { size: 26, color: C.ink }); hud.numeral(ctx, '1,811', X + 22, 736, t - tRec, { size: 104, color: GOLD }); text(ctx, 'transplanted wisdom teeth', X + 26, 772, { size: 32, weight: 700, fam: F.text, color: C.ink, alpha: prog(t, tRec + 0.15, 0.3) }); });
      enter(ctx, t, tOv - 0.2, () => { panel(ctx, X, 804, Wd, 190, { accent: C.blue }); hud.numeral(ctx, '8.3', X + 22, 908, t - tYr, { size: 110, color: C.ink }); if (t > tYr) disp(ctx, 'years', X + 222, 906, { size: 66, track: -2, alpha: prog(t, tYr, 0.25) });
        text(ctx, 'average follow-up', X + 26, 948, { size: 32, weight: 700, fam: F.text, color: C.ink }); kit.hbar(ctx, X + 26, 966, Wd - 52, 12, prog(t, tYr + 0.2, 1.5, ease.io2), C.blue, { glow: 1 }); });
      // four transplanted teeth; on "one in four" the third turns red and lifts out of its row
      enter(ctx, t, tOne - 0.45, () => { panel(ctx, X, 1012, Wd, 314, { accent: C.red });
        const up = ease.out3(inv(tOne, tOne + 0.35, t));
        for (let i = 0; i < 4; i++) { const gx = X + 78 + i * 128, red = i === 2 && t > tOne, dy = i === 2 ? -14 * up : 0; if (i === 2 && up > 0) rrect(ctx, gx - 50, 1030 + dy, 100, 134, 12, { stroke: rgba(C.red, 0.85 * up), width: 3, fill: rgba(C.red, 0.08 * up) });
          hud.toothGlyph(ctx, gx, 1040 + dy, 80, { color: red ? C.red : 'natural', alpha: prog(t, tOne - 0.4 + i * 0.07, 0.25) }); }
        const q = t - tOne; if (q >= 0) { hud.numeral(ctx, '1', X + 22, 1276, q, { size: 112, color: C.red }); disp(ctx, 'in', X + 88, 1272, { size: 58, color: C.ink, alpha: clamp(q * 5) }); hud.numeral(ctx, '4', X + 154, 1276, q, { size: 112, color: C.red }); }
        text(ctx, '462 of 1,811', X + 258, 1232, { size: 42, weight: 800, fam: F.display, color: C.ink, alpha: prog(t, tOne + 0.15, 0.3) }); text(ctx, 'extracted', X + 258, 1278, { size: 38, weight: 700, fam: F.text, color: C.red, alpha: prog(t, tOne + 0.25, 0.3) }); });
      const a = pv(W.tF.pt('midD')); tagIn(ctx, a[0], a[1], -60, 170, 'ROOT-FILLED', sw(t, tRF + 0.5, tAb, 0.3), C.orange, 30);
    },
  };

  // ---- b4: open apex (left) and closed apex (right), side by side. "Survived more often"; age differs too.
  const tSurv = at('b4', 'survived') - 0.1, tBut4 = at('b4', 'but') - 0.1, tPat = at('b4', 'patients') - 0.1, tOA = at('b4', 'open-apex') - 0.1;
  const V4 = { ppm: 21.6, cej: 766, xL: 258, xR: 822 };
  const s4 = {
    id: 'apex', t0: T.b4 - 0.25, t1: T.b5 + 0.25, accent: '#2A5FD0',
    draw(ctx, t) {
      const O = Ow(), W = Cw(), z = inv(this.t0, this.t1, t), ppm = V4.ppm + 2.4 * z, o = dx => ({ az: 0.09 * Math.sin(t * 0.55) + dx, el: 0.04 });
      const gl = pv((aimW(O, 0, 0, V4.xL, V4.cej, ppm, o(0.03)), O.lp(0, 2, 1))); glow(ctx, gl[0], gl[1], 250, GOLD, 0.2 * prog(t, tSurv, 0.5));
      half(ctx, -1, () => { st.draw(ctx, O.rig, t, () => O.set({ vessels: 1 }), { ...JL(t), bloom: 0.2 }); });
      const aL = [0, 1].map(i => pv(O.lp(...O.open(i))));
      half(ctx, 1, () => { aimW(W, 0, 0, V4.xR, V4.cej, ppm, o(-0.03)); st.draw(ctx, W.rig, t + 0.001, () => W.set({ grey: 1, stubs: 1 }), { ...JL(t), bloom: 0.2 }); });
      const aR = [0, 1].map(i => pv(W.lp(...W.apex(i))));
      fadeTop(ctx, 540, 640); eraseBelow(ctx, 1110, 1142);
      const pu = 0.5 + 0.5 * Math.sin(t * 4), ring = (p, r, col, a) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.shadowColor = col; ctx.shadowBlur = 10 + 10 * pu; ctx.beginPath(); ctx.arc(p[0], p[1], r + 3 * pu, 0, TAU); ctx.stroke(); ctx.restore(); };
      const a1 = sw(t, tOA, this.t1, 0.3), a2 = sw(t, tOA + 0.45, this.t1, 0.3);
      aL.forEach(p => ring(p, 36, GOLD, a1)); aR.forEach(p => ring(p, 20, C.mute, a2));
      const lab = (x, y, s, col, a) => { if (a <= 0) return; const w = measure(ctx, s, { size: 30, weight: 800, fam: F.mono, track: 3 }) + 36; rrect(ctx, x - w / 2, y - 38, w, 56, 8, { fill: rgba('#0A0D14', 0.88), stroke: col, width: 2, alpha: a }); mono(ctx, s, x, y, { size: 30, weight: 800, color: col, align: 'center', alpha: a }); };
      lab(V4.xL, 1180, 'OPEN APEX', GOLD, a1); lab(V4.xR, 1180, 'CLOSED APEX', C.ink, a2);
      const box = (x, w, y, str, col, tv) => enter(ctx, t, tv, () => { rrect(ctx, x, y, w, 58, 12, { fill: rgba('#0B1019', 0.92), stroke: rgba(col, 0.75), width: 2 }); disp(ctx, str, x + w / 2, y + 42, { size: 40, color: col, align: 'center', glow: 8 }); });
      box(60, 396, 1206, 'Survived more often', GOLD, tSurv);
      enter(ctx, t, tBut4, () => disp(ctx, 'Age differs too', 822, 1250, { size: 40, color: C.ink, align: 'center' }));
      box(60, 396, 1270, 'Younger patients', C.teal, tPat); box(624, 396, 1270, 'Older patients', C.orange, tPat + 0.3);
    },
  };

  // ---- b5: the open root end. Vessels grow in, the pulp turns red. Then: 1 in 3 still needed a root canal.
  const tRev = at('b5', 'revascularize') - 0.1, tIn5 = at('b5', 'In') - 0.25, tTh = at('b5', 'third') - 0.08, tRt = at('b5', 'root') - 0.1;
  const s5 = {
    id: 'revasc', t0: T.b5 - 0.25, t1: tIn5 + 0.25, accent: '#B23A3A',
    state(t) { const r = ease.io2(inv(tRev - 0.2, tRev + 1.3, t)); return { grey: 1 - ease.io2(inv(tRev + 0.25, tRev + 1.35, t)), vessels: 0.4 + 0.6 * r }; },
    draw(ctx, t) {
      const O = Ow(), z = ease.io2(inv(this.t0, this.t1, t)), op = O.open(0), r = O.root(0);
      aimW(O, op[0] + 0.5, op[1] + 0.6, 520, 930, lerp(100, 88, z), { az: lerp(-0.12, 0.08, z), el: 0.05 });
      st.draw(ctx, O.rig, t, tt => O.set(this.state(tt)), { ...JL(t), bloom: 0.22 });
      clearHead(ctx); eraseBelow(ctx, 1290, 1340);
      const q = r.q(3.0), A = pv(O.lp(op[0], op[1] - 0.25, 0.3)), Pp = pv(O.lp(q.x, q.y, 0.4)), Dn = pv(O.lp(op[0] - r.hE - 0.22, op[1] + 1.5)), Bn = pv(O.lp(op[0] - 3.4, op[1] - 1.6)), Vn = pv(O.lp(op[0] + 0.3, op[1] - 2.2, 0.4));
      tagIn(ctx, Dn[0], Dn[1], -90, -190, 'DENTIN', sw(t, T.b5 + 0.1, this.t1, 0.3), C.ink, 26);
      tagIn(ctx, Pp[0], Pp[1], 190, -110, 'PULP', sw(t, at('b5', 'pulp') - 0.15, this.t1, 0.3), C.red, 30);
      tagIn(ctx, Bn[0], Bn[1], -40, 120, 'BONE', sw(t, T.b5 + 0.5, this.t1, 0.3), C.ink, 26);
      tagIn(ctx, A[0], A[1], 200, -20, 'OPEN APEX', sw(t, at('b5', 'open') - 0.1, this.t1, 0.3), GOLD, 30);
      tagIn(ctx, Vn[0], Vn[1], 150, 130, 'VESSELS GROW IN', sw(t, tRev + 0.2, this.t1, 0.3), C.red, 30);
    },
  };
  const s5b = {
    id: 'third', t0: tIn5 - 0.25, t1: T.b6 + 0.25, accent: '#B23A3A',
    state(t) { const d = ease.io2(inv(tTh, tTh + 0.6, t)); return { tooth: t < tRt ? 'P' : 'F', vessels: 1 - d, grey: d, dark: d, lesion: 1.6 * ease.out3(inv(tTh + 0.1, tTh + 0.8, t)), gp: inv(tRt + 0.02, tRt + 0.8, t) }; },
    draw(ctx, t) {
      const O = Ow(), z = inv(this.t0, this.t1, t);
      aimW(O, 0, 0, 250, 772, lerp(26, 27.6, z), { az: 0.07 * Math.sin(t * 0.5) + 0.04, el: 0.04 });
      st.draw(ctx, O.rig, t, tt => O.set(this.state(tt)), { ...JL(t), bloom: 0.2 });
      clearHead(ctx); eraseBelow(ctx, 1262, 1312);
      const X = 500, Wd = 520;
      enter(ctx, t, tIn5 + 0.05, () => { panel(ctx, X, 610, Wd, lerp(250, 520, prog(t, tTh - 0.2, 0.35, ease.out3)), { accent: C.red }); mono(ctx, 'ONE COHORT · OPEN APEX', X + 28, 662, { size: 26, color: C.ink });
        for (let i = 0; i < 3; i++) hud.toothGlyph(ctx, X + 110 + i * 150, 690, 96, { color: i === 2 && t > tTh ? C.red : 'natural', scale: i === 2 ? 1 + 0.2 * Math.exp(-Math.max(0, t - tTh) * 6) : 1, alpha: prog(t, tIn5 + 0.2 + i * 0.12, 0.3) });
        const q = t - tTh; if (q >= 0) { hud.numeral(ctx, '1', X + 28, 986, q, { size: 136, color: C.red }); disp(ctx, 'in', X + 110, 980, { size: 70, alpha: clamp(q * 5) }); hud.numeral(ctx, '3', X + 196, 986, q, { size: 136, color: C.red }); }
        text(ctx, '40 of 116', X + 28, 1050, { size: 46, weight: 800, fam: F.display, color: C.ink, alpha: prog(t, tTh + 0.2, 0.3) }); text(ctx, 'treated for disease', X + 28, 1100, { size: 36, weight: 700, fam: F.text, color: C.ink, alpha: prog(t, tTh + 0.35, 0.3) }); });
      const a = pv(O.lp(O.apex(1)[0] + 1.5, O.apex(1)[1] - 0.6)), b = pv(O.tF.pt('midD'));
      tagIn(ctx, a[0], a[1], 70, 1228 - a[1], 'DISEASE AT THE ROOT END', sw(t, tTh + 0.5, this.t1, 0.25), C.red, 30);
      tagIn(ctx, b[0], b[1], 150, 1162 - b[1], 'ROOT CANAL', sw(t, tRt + 0.3, this.t1, 0.25), C.orange, 30);
    },
  };

  // ---- b6: closed apex: the vessels stop at the foramen. Plan the root canal: dam, file, fill. Commonly within weeks.
  const tPlan = at('b6', 'plan') - 0.2, tCan = at('b6', 'canal') - 0.05, tCom = at('b6', 'commonly') - 0.12, tWk = at('b6', 'weeks') - 0.1, tSur = at('b6', 'surgery') - 0.1;
  const s6 = {
    id: 'closed', t0: T.b6 - 0.25, t1: tPlan + 0.25, accent: '#5A6478',
    draw(ctx, t) {
      const W = Cw(), z = ease.io2(inv(this.t0, this.t1, t)), ap = W.apex(0);
      aimW(W, ap[0] + 0.6, ap[1] + 1.2, 520, 900, lerp(122, 104, z), { az: lerp(0.12, -0.08, z), el: 0.05 });
      st.draw(ctx, W.rig, t, () => W.set({ grey: 1, stubs: 1 }), { ...JL(t), bloom: 0.2 });
      clearHead(ctx); eraseBelow(ctx, 1290, 1340);
      const A = pv(W.lp(ap[0], ap[1])), V = pv(W.lp(ap[0] + 0.9, ap[1] - 2.2));
      tagIn(ctx, A[0], A[1], -70, 130, 'CLOSED APEX', sw(t, at('b6', 'closed') - 0.15, this.t1, 0.3), GOLD, 30);
      tagIn(ctx, V[0], V[1], 90, 60, 'VESSELS STOP HERE', sw(t, at('b6', 'apex') - 0.05, this.t1, 0.3), C.red, 30);
    },
  };
  const tOut = tCan + 0.34, tFill = tCan + 0.5;
  const s6b = {
    id: 'plan', t0: tPlan - 0.25, t1: T.b7 + 0.25, accent: '#2A5FD0',
    state(t) {
      const W = Cw(), f = ease.io2(inv(tPlan - 0.1, tPlan + 0.4, t)), wig = 0.9 * Math.sin((t - tPlan) * 14) * inv(tPlan + 0.35, tPlan + 0.45, t) * (1 - inv(tOut - 0.05, tOut, t)), up = ease.in2(inv(tOut, tFill, t)), out = t >= tFill;
      return { tooth: out ? 'F' : 'S', dam: true, file: out ? null : lerp(-16, W.c0.uWL - 0.6, f) + wig - 15 * up, gp: inv(tFill + 0.03, tFill + 0.7, t) };
    },
    draw(ctx, t) {
      const W = Cw(), z = inv(this.t0, this.t1, t);
      aimW(W, 0, 0, 262, 850, lerp(27, 29, z), { az: 0.1 + 0.05 * Math.sin(t * 0.6), el: 0.16 });
      st.draw(ctx, W.rig, t, tt => W.set(this.state(tt)), { ...JL(t), bloom: 0.2 });
      clearHead(ctx); eraseBelow(ctx, 1200, 1320);
      const d = pv(W.lp(-8.2, 1.9, -5)), c = pv(W.lp(-10.6, 7.2, -1.4));
      tagIn(ctx, d[0], d[1], 14, 150, 'RUBBER DAM', sw(t, tPlan + 0.2, this.t1, 0.25), C.blue, 26);
      tagIn(ctx, c[0], c[1], 30, -70, 'CLAMP', sw(t, tPlan + 0.4, tCom + 0.2, 0.25), C.ink, 26);
      const X = 520, Wd = 500;
      enter(ctx, t, tCom, () => {
        panel(ctx, X, 640, Wd, 470, { accent: GOLD }); mono(ctx, 'WEEKS AFTER SURGERY', X + 28, 694, { size: 26, color: C.ink });
        const cw = 68, gx = X + 28, gy = 770;
        for (let i = 0; i < 6; i++) { const on = i < 4, q = on ? prog(t, tWk + i * 0.09, 0.3, ease.out3) : 0; rrect(ctx, gx + i * (cw + 8), gy, cw, 92, 10, { fill: rgba(on ? GOLD : '#FFFFFF', on ? 0.08 + 0.3 * q : 0.05), stroke: rgba(on ? GOLD : '#FFFFFF', on ? 0.35 + 0.5 * q : 0.18), width: 2 }); text(ctx, String(i + 1), gx + i * (cw + 8) + cw / 2, gy + 62, { size: 44, weight: 800, fam: F.display, color: on && q > 0.5 ? GOLD : C.mute, align: 'center' }); }
        const bq = prog(t, tWk, 0.5, ease.out3), bw = (4 * (cw + 8) - 8) * bq; if (bq > 0) { line(ctx, gx, gy - 22, gx + bw, gy - 22, { color: GOLD, width: 4, glow: 10 }); line(ctx, gx, gy - 22, gx, gy - 8, { color: GOLD, width: 4 }); line(ctx, gx + bw, gy - 22, gx + bw, gy - 8, { color: GOLD, width: 4 }); }
        disp(ctx, 'first 4 weeks', X + 28, 936, { size: 58, color: GOLD, track: -1.5, glow: 10, alpha: prog(t, tWk + 0.1, 0.3) });
        text(ctx, 'per 2022 review', X + 28, 984, { size: 34, weight: 700, fam: F.text, color: C.ink, alpha: prog(t, tWk + 0.25, 0.3) });
        const sq = prog(t, tSur, 0.35, ease.out3); if (sq > 0) { rrect(ctx, X + 24, 1014, Wd - 48, 72, 12, { fill: rgba(C.orange, 0.12), stroke: rgba(C.orange, 0.75), width: 2, alpha: sq }); disp(ctx, 'Timing not settled', X + 44, 1064, { size: 42, color: C.orange, alpha: sq }); }
      });
    },
  };

  // ---- b7: held by the crown only; the ligament lights up. Then the root surface close up: three hollows, a clast cell in each. 128 of 259.
  const tLig = at('b7', 'ligament') - 0.12, tRoot = at('b7', 'Root') - 0.2, tRes = at('b7', 'resorption') - 0.12, tWas7 = at('b7', 'was') - 0.3, tLead = at('b7', 'leading') - 0.08;
  const s7 = {
    id: 'ligament', t0: T.b7 - 0.25, t1: tRoot + 0.25, accent: '#B23A3A',
    state(t) { const pu = 0.5 + 0.5 * Math.sin((t - tLig) * 7); return { y: 0.25 * Math.sin(t * 2.2), turn: -0.62 + 0.1 * Math.sin(t * 1.1), glow: prog(t, tLig, 0.35) * (0.55 + 0.45 * pu) }; },
    draw(ctx, t) {
      const H = Hw(), z = inv(this.t0, this.t1, t), s = this.state(t);
      st.aim(0, 0, 560, 752, lerp(24.4, 26, z), { az: 0.06, el: 0.05 });
      const g = st.project(0, -7, 0); glow(ctx, g[0], g[1], 300, '#FF6A7C', 0.18 * s.glow);
      st.draw(ctx, H.rig, t, tt => H.set(this.state(tt)), { ...JL(t, { envIntensity: 0.7 }), bloom: 0.24 });
      fadeTop(ctx, 450, 570); eraseBelow(ctx, 1280, 1335);
      const l = st.project(-2.2, -7.2 + s.y, 3.6), c = st.project(3.4, 4.6 + s.y, 4.4), k = st.project(5.2, -13.6, 0);
      tagIn(ctx, l[0], l[1], -80, 70, 'LIGAMENT', sw(t, tLig, this.t1, 0.25), '#FF8A98', 30);
      tagIn(ctx, c[0], c[1], 130, 10, 'HELD BY THE CROWN', sw(t, at('b7', 'protect') - 0.1, this.t1, 0.25), C.ink, 26);
      tagIn(ctx, k[0], k[1], 30, 60, 'SOCKET', sw(t, T.b7 + 0.3, this.t1, 0.25), C.ink, 26);
    },
  };
  const s7b = {
    id: 'resorb', t0: tRoot - 0.25, t1: T.b8 + 0.25, accent: '#B23A3A',
    state(t) { return { tooth: 'F', gp: 1, pits: inv(tRes, tRes + 1.25, t) }; },
    draw(ctx, t) {
      const W = Cw(), k2 = ease.io3(inv(tWas7, tWas7 + 0.6, t)), z = inv(this.t0, this.t1, t), yc = W.LY[1];
      aimW(W, W.rx(yc) - 0.25, yc, lerp(560, 640, k2), lerp(905, 722, k2), lerp(126, 96, k2) + 6 * z, { az: lerp(-0.1, 0.06, z), el: 0.04 });
      st.draw(ctx, W.rig, t, tt => W.set(this.state(tt)), { ...JL(t), bloom: 0.22 });
      fadeTop(ctx, 450, 570); eraseBelow(ctx, 1290, 1340); if (k2 > 0) band(ctx, 520, lerp(1330, 912, k2), 36);
      const top = lerp(650, 596, k2), P = (dx, dy) => pv(W.lp(W.rx(yc + dy) + dx, yc + dy, 0.05)), a0 = sw(t, tRoot + 0.15, tLead - 0.2, 0.25);
      const r = P(-1.0, 2.2), lg = P(0.14, 1.75), bn = P(1.3, 2.0), ci = P(-0.19, -1.3), ce = P(-0.2, 0);
      tagIn(ctx, r[0], r[1], -40, top - r[1], 'ROOT', a0, C.ink, 26); tagIn(ctx, lg[0], lg[1], 40, top - 64 - lg[1], 'LIGAMENT', a0, '#FF8A98', 26); tagIn(ctx, bn[0], bn[1], 120, top - bn[1], 'BONE', a0, C.ink, 26);
      tagIn(ctx, ce[0] + 8, ce[1], 200, lerp(-60, 40, k2), 'ROOT RESORPTION', sw(t, tRes + 0.3, this.t1, 0.25), C.red, 30);
      tagIn(ctx, ci[0], ci[1], -150, lerp(120, 60, k2), 'CLAST CELL', sw(t, tRes + 1.0, this.t1, 0.25), '#D9C8F0', 26);
      // 259 lost teeth, 128 of them red
      enter(ctx, t, tWas7 + 0.15, () => {
        panel(ctx, 60, 930, 960, 396, { accent: C.red }); mono(ctx, 'TRANSPLANTS LOST · ANY DONOR TOOTH', 92, 976, { size: 26, color: C.ink });
        const q = t - tLead; if (q >= 0) { const w = hud.numeral(ctx, '128', 88, 1078, q, { size: 110, color: C.red }); disp(ctx, 'of 259', 88 + w + 22, 1074, { size: 62, track: -1.5, alpha: clamp(q * 5) }); }
        text(ctx, 'losses from', 716, 1034, { size: 34, weight: 700, fam: F.text, color: C.ink, alpha: prog(t, tLead + 0.15, 0.3) }); text(ctx, 'root resorption', 716, 1076, { size: 36, weight: 800, fam: F.text, color: C.red, alpha: prog(t, tLead + 0.15, 0.3) });
        const cols = 37, cw = 24.6, x0 = 84 + cw / 2, y0 = 1102, rh = 31;
        for (let i = 0; i < 259; i++) { const cx = x0 + (i % cols) * cw, cy = y0 + Math.floor(i / cols) * rh, on = i < 128 && t > tLead - 0.4 + 0.5 * (i / 128); hud.toothGlyph(ctx, cx, cy, 17, { color: on ? C.red : 'natural', alpha: prog(t, tWas7 + 0.2 + 0.3 * (i / 259), 0.25) }); }
        // outline of the red share: three full rows and 17 teeth of the fourth (128)
        const oa = prog(t, tLead + 0.25, 0.4); if (oa > 0) { const xa = x0 - cw / 2 - 3, xb = x0 + (cols - 0.5) * cw + 3, xm = x0 + 16.5 * cw + 1, ya = y0 - 5, yb = y0 + 3 * rh - 3, yc2 = y0 + 4 * rh - 3; ctx.save(); ctx.globalAlpha *= oa; ctx.strokeStyle = C.red; ctx.lineWidth = 2.5; ctx.shadowColor = C.red; ctx.shadowBlur = 8; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(xa, ya); ctx.lineTo(xb, ya); ctx.lineTo(xb, yb); ctx.lineTo(xm, yb); ctx.lineTo(xm, yc2); ctx.lineTo(xa, yc2); ctx.closePath(); ctx.stroke(); ctx.restore(); }
      });
    },
  };

  // ---- b8: immediate implant (left) and root-filled transplant (right). 97% and 90%; intervals; small separate studies.
  const tSuc = at('b8', 'success') - 0.08, tSig = at('b8', 'significantly') - 0.1, tSm = at('b8', 'small') - 0.1, tSep = at('b8', 'separate') - 0.05, tTie = at('b8', 'prove') - 0.1;
  const V8 = { ppm: 20.5, cej: 722, xL: 270, xR: 810 };
  const s8 = {
    id: 'versus', t0: T.b8 - 0.25, t1: T.b9 + 0.25, accent: '#1FA89C',
    draw(ctx, t) {
      const I = Iw(), W = Cw(), z = inv(this.t0, this.t1, t), ppm = V8.ppm + 0.8 * z, o = dx => ({ az: 0.09 * Math.sin(t * 0.55) + dx, el: 0.04 });
      const s1 = ease.io3(inv(T.b8 + 0.35, T.b8 + 1.0, t)), s2 = ease.io3(inv(T.b8 - 0.1, T.b8 + 0.55, t)), aS = prog(t, tSm + 0.1, 0.35, ease.out3);
      half(ctx, -1, () => { const p = I.lp(I.X, 0); st.aim(p.x, p.y, V8.xL, V8.cej, ppm, o(0.03)); st.draw(ctx, I.rig, t, () => I.set({ lift: 7 * (1 - s1) }), { ...JL(t), bloom: 0.2 }); });
      half(ctx, 1, () => { aimW(W, 0, 0, V8.xR, V8.cej, ppm, o(-0.03)); st.draw(ctx, W.rig, t + 0.001, () => W.set({ tooth: 'F', gp: 1, lift: 7 * (1 - s2) }), { ...JL(t), bloom: 0.2 }); });
      clearHead(ctx); eraseBelow(ctx, lerp(985, 852, aS), lerp(1022, 890, aS));
      line(ctx, 540, 600, 540, 1010, { color: GOLD, width: 2, alpha: 0.5 * prog(t, tSep, 0.4) });
      // plates come in with the objects (titles), the numbers on "success"
      const plate = (x, title, v, col, tv, te) => enter(ctx, t, te, () => { panel(ctx, x, 1026, 470, 152, { accent: col }); mono(ctx, title, x + 26, 1068, { size: 26, color: C.ink }); numUnit(ctx, v, '%', x + 22, 1164, t - tv, { size: 108, color: col }); text(ctx, '3-year', x + 268, 1124, { size: 32, weight: 700, fam: F.text, color: C.ink }); text(ctx, 'success', x + 268, 1160, { size: 32, weight: 700, fam: F.text, color: C.ink }); });
      plate(60, 'IMMEDIATE IMPLANT', '97', C.teal, tSuc, T.b8 + 0.45); plate(550, 'MATURE TRANSPLANT', '90', GOLD, tSuc + 0.22, T.b8 + 0.15);
      // the two intervals on one ruler; it stays while the study counts come in above the plates
      enter(ctx, t, tSig, () => { panel(ctx, 60, 1190, 960, 136, { accent: C.ink });
        const x0 = 560, x1 = 976, X = v => lerp(x0, x1, (v - 70) / 30), g = prog(t, tSig + 0.05, 0.5, ease.out3);
        for (const v of [70, 80, 90, 100]) { line(ctx, X(v), 1204, X(v), 1280, { color: rgba('#FFFFFF', 0.18), width: 2 }); mono(ctx, v + '%', X(v), 1314, { size: 26, align: 'center', color: C.ink }); }
        const row = (y, lab, lo, pt, col) => { text(ctx, lab, 84, y + 11, { size: 30, weight: 700, fam: F.text, color: C.ink }); const a = X(100), b = lerp(a, X(lo), g); rrect(ctx, b, y - 9, a - b, 18, 9, { fill: col, shadow: 12, shadowColor: col }); rrect(ctx, X(pt) - 5, y - 16, 10, 32, 4, { fill: '#FFFFFF', alpha: g }); };
        row(1226, 'Implant 93.7 to 100', 93.7, 97, C.teal); row(1264, 'Transplant 77.2 to 100', 77.2, 90.3, GOLD); });
      if (aS > 0) { ctx.save(); ctx.globalAlpha *= aS; ctx.translate(0, (1 - aS) * 20);
        const col = (x, n, a, b, c) => { panel(ctx, x, 888, 470, 126, { accent: c }); for (let i = 0; i < n; i++) { const dx = x + 24 + i * 30, q = prog(t, tSm + 0.2 + i * 0.05, 0.25, ease.outBack); rrect(ctx, dx, 906 + (1 - q) * 10, 22, 30, 4, { fill: rgba(c, 0.22), stroke: c, width: 2, alpha: clamp(q) }); line(ctx, dx + 5, 916, dx + 17, 916, { color: c, width: 2, alpha: clamp(q) }); line(ctx, dx + 5, 924, dx + 14, 924, { color: c, width: 2, alpha: clamp(q) }); }
          disp(ctx, a, x + 24, 992, { size: 44 }); text(ctx, b, x + 24 + measure(ctx, a, { size: 44, weight: 800, fam: F.display, track: -1 }) + 16, 992, { size: 32, weight: 700, fam: F.text, color: C.ink }); };
        col(60, 7, '7 studies', '153 implants', C.teal); col(550, 6, '6 studies', '189 transplants', GOLD); ctx.restore(); }
      enter(ctx, t, tTie, () => { rrect(ctx, 398, 604, 284, 104, 12, { fill: rgba('#0A0D14', 0.92), stroke: GOLD, width: 2 }); mono(ctx, 'NOT COMPARED', 540, 648, { size: 26, weight: 800, color: GOLD, align: 'center' }); mono(ctx, 'HEAD TO HEAD', 540, 686, { size: 26, weight: 800, color: GOLD, align: 'center' }); });
    },
  };

  // ---- b9: before an implant, check the wisdom tooth: its radiograph, sound, fits. It moves into the gap. Hold.
  const tChk = at('b9', 'check') - 0.12, tSound = at('b9', 'sound') - 0.08, tFits = at('b9', 'fits') - 0.08, tYears = at('b9', 'years') - 0.1, tAlw = at('b9', 'always') - 0.3;
  const V9 = { ppm: 21.5, cej: 806 };
  const s9 = {
    id: 'check', t0: T.b9 - 0.25, t1: K.duration, accent: '#2A5FD0',
    state(t) { const J = Jw(), m = ease.io3(inv(tFits + 0.1, tFits + 1.5, t)), arc = Math.sin(PI * m); return { dx: J.span * (1 - m), dy: 3.3 * arc + 0.1 * Math.sin(t * 2) * arc, dz: 7.5 * arc }; },
    draw(ctx, t) {
      const J = Jw(), I2 = I2w(), z = inv(this.t0, this.t1, t), s = this.state(t), mid = (J.xG + J.xB) / 2;
      const aim = () => { const p = J.lp(mid, 0); st.aim(p.x, p.y, 540, V9.cej, V9.ppm + 1.0 * z, { az: lerp(0.1, -0.08, z), el: 0.05 }); };
      aim(); const gl = pv(J.lp(J.xG + s.dx, 2 + s.dy, 1)); glow(ctx, gl[0], gl[1], 220, GOLD, 0.12 + 0.14 * prog(t, tFits + 1.4, 0.4));
      st.draw(ctx, J.rig, t, tt => J.set(this.state(tt)), { ...JL(t), bloom: 0.2 });
      clearHead(ctx); eraseBelow(ctx, 952, 992);
      // the implant that was about to go in: on "check" it is set aside, dimmed
      const away = ease.io2(inv(tChk - 0.1, tChk + 0.6, t)), ia = lerp(0.9, 0.42, away) * (1 - prog(t, tFits + 0.1, 0.5));
      const g0 = pv(J.lp(J.xG, 0));
      if (ia > 0.01) { st.aim(0, 0, lerp(g0[0], 118, away), lerp(g0[1] - 120, 668, away) + 5 * Math.sin(t * 2.4), lerp(12, 8.6, away), { az: 0.2, el: 0.08 }); st.draw(ctx, I2.rig, t, null, { ...JL(t), alpha: ia, bloom: 0.16 }); clearHead(ctx); aim(); }
      if (t < tChk) mono(ctx, 'IMPLANT?', g0[0], g0[1] + 70, { size: 30, weight: 800, align: 'center', color: C.ink, alpha: prog(t, T.b9 + 0.2, 0.3) * (1 - away) });
      // widths
      const wT = pv(J.lp(J.xG + s.dx - 5.3, 8.7 + s.dy)), wT2 = pv(J.lp(J.xG + s.dx + 5.3, 8.7 + s.dy)), gA = pv(J.lp(J.xG - 5.6, 3.2)), gB = pv(J.lp(J.xG + 5.6, 3.2));
      const brk = (a, b, lab, col, al) => { if (al <= 0) return; ctx.save(); ctx.globalAlpha *= al; line(ctx, a[0], a[1], b[0], a[1], { color: col, width: 3, glow: 8 }); line(ctx, a[0], a[1] - 10, a[0], a[1] + 10, { color: col, width: 3 }); line(ctx, b[0], a[1] - 10, b[0], a[1] + 10, { color: col, width: 3 }); mono(ctx, lab, (a[0] + b[0]) / 2, a[1] - 18, { size: 26, weight: 800, color: col, align: 'center' }); ctx.restore(); };
      brk(wT, wT2, 'TOOTH WIDTH', GOLD, sw(t, tChk + 0.9, tFits + 0.3, 0.25)); brk(gA, gB, 'GAP WIDTH', C.teal, sw(t, tChk + 1.3, tFits + 0.5, 0.25));
      // the film (second molar and wisdom tooth, crowns to apices) and the two checks
      const X = Xw(), fw = 380, fh = fw / X.scan.aspect, fx = 60, fy = 1006;
      enter(ctx, t, tChk, () => { rrect(ctx, fx - 8, fy - 8, fw + 16, fh + 16, 20, { fill: '#0A1124', stroke: rgba('#FFFFFF', 0.22), shadow: 30 }); X.scan.draw(ctx, fx, fy, fw, fh, { r: 14, frame: false });
        const wt = X.scan.at(0, 3.4, fx, fy, fw, fh), pu = 0.5 + 0.5 * Math.sin(t * 4); ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.shadowColor = GOLD; ctx.shadowBlur = 8 + 8 * pu; ctx.beginPath(); ctx.roundRect(wt[0] - 68, fy + 10, 136, fh - 20, 14); ctx.stroke(); ctx.restore();
        const a = pv(J.lp(J.xB, -4)); if (t < tFits) line(ctx, wt[0] + 40, fy - 8, a[0] - 20, 968, { color: rgba('#FFFFFF', 0.55), width: 2, dash: [8, 8] }); });
      const row = (y, lab, tv, col) => enter(ctx, t, tChk + 0.25, () => { panel(ctx, 472, y, 548, 96, { accent: t > tv ? col : C.mute }); tick(ctx, 528, y + 48, prog(t, tv, 0.3), col, 28); if (t <= tv) { ctx.save(); ctx.strokeStyle = rgba('#FFFFFF', 0.3); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(528, y + 48, 28, 0, TAU); ctx.stroke(); ctx.restore(); } disp(ctx, lab, 582, y + 70, { size: 62, track: -1.5, color: t > tv ? col : C.ink }); });
      row(1006, 'Sound', tSound, C.teal); row(1114, 'Fits', tFits, GOLD);
      const ya = sw(t, tYears, tAlw + 0.1, 0.25), yb = prog(t, tAlw + 0.2, 0.35);
      if (ya > 0) { ctx.save(); ctx.globalAlpha *= ya; disp(ctx, 'can last years', 476, 1276, { size: 50, color: C.ink }); ctx.restore(); }
      if (yb > 0) { ctx.save(); ctx.globalAlpha *= yb; disp(ctx, 'not always', 476, 1262, { size: 50, color: C.orange }); disp(ctx, 'a lifetime', 476, 1316, { size: 50, color: C.orange }); ctx.restore(); }
    },
  };

  // ══════════════════════════════════════════════════════════════ cover: the wisdom tooth, ligament on its roots, above the empty socket
  const cover = {
    t: 0.9, clean: true, text: { pillColor: GOLD, y: 1310, size: 132, lines: ['Move a', 'wisdom tooth?'], subY: 1560 },
    draw(ctx) {
      const J = Jw();
      { const g = ctx.createRadialGradient(540, 700, 60, 540, 700, 1300); g.addColorStop(0, '#12224A'); g.addColorStop(0.5, '#0A1226'); g.addColorStop(1, '#05070B'); ctx.fillStyle = g; ctx.fillRect(0, 0, OW, 1920); }
      const p = J.lp(J.xG + 6.5, 0); st.aim(p.x, p.y, 540, 800, 33, { az: -0.1, el: 0.05 });
      const g = pv(J.lp(J.xG, 9, 1)); glow(ctx, g[0], g[1], 340, GOLD, 0.3);
      const hc = J.hero.parts.cap.material.color, hb = J.hero.parts.body.material.color.clone();
      st.draw(ctx, J.rig, 1, () => { J.set({ dy: 6.6 }); hc.setScalar(1.3); J.hero.parts.body.material.color.copy(hb).multiplyScalar(1.15); }, { ...JL(1, { key: 0.95, rim: 2.2, envIntensity: 0.8, exposure: 0.8, envAngle: 0.35 }), bloom: 0.26 });
      hc.setScalar(1); J.hero.parts.body.material.color.copy(hb);
      fadeTop(ctx, 180, 300); eraseBelow(ctx, 950, 1140);
    },
  };

  return { scenes: [s1, s2, s2b, s3, s4, s5, s5b, s6, s6b, s7, s7b, s8, s9], cover, chrome: { chapters: { b3: 'RECORDS STUDY', b8: 'INDIRECT COMPARISON' } } };
}
