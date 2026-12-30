// How big should you prepare the apex?  kit3 version (dark stage, lit 3D objects, instrument panels).
// Hero: ONE root tip of a lower first molar in its bone: real canal, real hand files, gutta-percha, lesion, new bone.
// Trials sit in warm bone, cohorts in blue-tinted bone. Lesion area left = share not healed (illustration).
// Worlds (each built on first use):
//   M      the molar cut open in its bone block (all root-tip shots, the wide molar, the lifted molar)
//   rack   hand files 20, 25, 30, 35, 40 standing side by side (b7, b8)
//   tray   six roots cut across on a navy tray (b6)
//   why    oval canal, side-vented needle, master cone (b9)
export function build({ K, at, beats, kit }) {
  const { C, F, TAU, OW, clamp, lerp, inv, ease, prog, rgba, THREE, mulberry32 } = kit;
  const { text, panel, rrect, line, glow, tag, sw, fadeTop, measure } = kit;
  const [teeth, tissue, tools, hud] = kit.need('teeth', 'tissue', 'tools', 'hud');
  const st = kit.stage(), B = K.B, PI = Math.PI, GOLD = C.yellow, BLUE = '#5AA0FF', GREEN = C.green;
  const TL = { ...tissue.LIGHTS };
  const JL = (t, o = {}) => ({ ...TL, exposure: 0.74, envIntensity: 0.62, key: 0.62, rim: 1.5, envAngle: 0.95 + 0.45 * Math.sin(t * 0.7) + 0.12 * Math.sin(t * 0.23), ...o });
  const lazy = f => { let v; return () => (v ??= f()); };
  const mono = (ctx, s, x, y, o = {}) => text(ctx, s, x, y, { size: 26, weight: 700, fam: F.mono, color: C.mute, track: 3, ...o });
  const disp = (ctx, s, x, y, o = {}) => text(ctx, s, x, y, { size: 60, weight: 800, fam: F.display, color: C.ink, track: -1.5, ...o });
  const eraseBelow = (ctx, y0, y1) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'destination-out'; const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); ctx.fillStyle = g; ctx.fillRect(0, y0, OW, 1920 - y0); ctx.restore(); };
  const trip = (t, a, b) => { const d = b - a; return Math.min(ease.io2(inv(a, a + d * 0.4, t)), 1 - ease.io2(inv(b - d * 0.4, b, t))); };
  const pv = v => st.project(v.x, v.y, v.z);
  const tagIn = (ctx, x, y, dx, dy, str, p, color, size = 26) => { const w = measure(ctx, str, { size, weight: 800, fam: F.mono, track: 3 }) + size * 1.2; let bx = x + dx; if (dx < 0) bx = clamp(bx, 60 + w, 1020); else bx = clamp(bx, 60, 1020 - w); tag(ctx, x, y, bx - x, dy, str, p, color, size); };
  const enter = (ctx, t, t0, fn) => { const p = prog(t, t0, 0.5, ease.out3); if (p <= 0) return; ctx.save(); ctx.globalAlpha *= p; ctx.translate(0, (1 - p) * 26); fn(p); ctx.restore(); };
  const clipTo = (ctx, x, y, w, h, fn, r = 0) => { ctx.save(); ctx.beginPath(); if (r) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); ctx.clip(); fn(); ctx.restore(); };
  const clearHead = (ctx, kick) => fadeTop(ctx, kick ? 556 : 524, kick ? 690 : 660);
  // tick / cross in a ring
  const mark = (ctx, x, y, r, ok, q, okCol) => { if (q <= 0) return; const col = ok ? (okCol || GREEN) : C.red, s = ease.outBack(clamp(q)); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= clamp(q * 3);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = rgba('#070A11', 0.9); ctx.fill(); ctx.lineWidth = r * 0.13; ctx.strokeStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 22; ctx.stroke();
    ctx.lineWidth = r * 0.22; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); if (ok) { ctx.moveTo(-r * 0.45, r * 0.02); ctx.lineTo(-r * 0.12, r * 0.36); ctx.lineTo(r * 0.48, -r * 0.34); } else { ctx.moveTo(-r * 0.36, -r * 0.36); ctx.lineTo(r * 0.36, r * 0.36); ctx.moveTo(r * 0.36, -r * 0.36); ctx.lineTo(-r * 0.36, r * 0.36); } ctx.stroke(); ctx.restore(); };
  const polish = (jaw, list) => {
    const fm = jaw.face.material; fm.clearcoat = 0.6; fm.clearcoatRoughness = 0.2; fm.envMapIntensity = 0.85; fm.color.setScalar(0.8);
    for (const h of list) {
      const cm = h.parts.cap.material; cm.clearcoat = 0.65; cm.clearcoatRoughness = 0.14; cm.envMapIntensity = 0.85; cm.color.setScalar(0.9);
      const u = h.parts.body.material.userData.u; if (u && u.uDen) { u.uDen.value.set('#5E4A30'); u.uEnCut.value.set('#8D8672'); }
      for (const k of Object.keys(h.parts)) if (/^wall/.test(k)) { const m = h.parts[k].material; m.color.set('#4A3824'); m.roughness = 0.5; m.clearcoat = 0.5; m.clearcoatRoughness = 0.3; m.envMapIntensity = 1.0; }
    }
  };
  // a tube along a path whose ends, radius (and path) can be restated every frame (canal lumen, gutta-percha)
  const mkTube = (c, parent, mat, { nS = 120, nC = 24, squash = 1, z = 0 } = {}) => {
    const pos = new Float32Array(nS * nC * 3), uv = new Float32Array(nS * nC * 2), idx = [];
    for (let i = 0; i < nS; i++) for (let k = 0; k < nC; k++) { uv[(i * nC + k) * 2] = k / nC; uv[(i * nC + k) * 2 + 1] = (i / nS) * 4; }
    for (let i = 0; i < nS - 1; i++) for (let k = 0; k < nC; k++) { const a = i * nC + k, b = i * nC + ((k + 1) % nC); idx.push(a, b, a + nC, b, b + nC, a + nC); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
    const m = new THREE.Mesh(g, mat); m.position.z = z; m.frustumCulled = false; parent.add(m);
    return { mesh: m, set(uA, uB, rf, pf) { for (let i = 0; i < nS; i++) { const f = i / (nS - 1), u = lerp(uA, uB, f), p = pf ? pf(u) : c.at(u), r = Math.max(0.001, rf(u, f)); for (let k = 0; k < nC; k++) { const a = (k / nC) * TAU, j = (i * nC + k) * 3; pos[j] = p.x + r * Math.cos(a) * p.nx; pos[j + 1] = p.y + r * Math.cos(a) * p.ny; pos[j + 2] = r * Math.sin(a) * squash; } } g.attributes.position.needsUpdate = true; g.computeVertexNormals(); } };
  };
  // an open canal seen in section: lit dentin at both walls, dark in the middle (texture runs across the tube)
  const lumenMat = lazy(() => { const cv = new OffscreenCanvas(128, 4), x = cv.getContext('2d'), g = x.createLinearGradient(0, 0, 128, 0);
    for (const [o, c] of [[0, '#CDA970'], [0.05, '#94703F'], [0.13, '#4E3520'], [0.25, '#1E130C'], [0.37, '#4E3520'], [0.45, '#94703F'], [0.5, '#CDA970'], [0.75, '#1E130C'], [1, '#CDA970']]) g.addColorStop(o, c);
    x.fillStyle = g; x.fillRect(0, 0, 128, 4); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
    return new THREE.MeshPhysicalMaterial({ map: tx, emissiveMap: tx, emissive: '#FFFFFF', emissiveIntensity: 0.4, roughness: 0.6, clearcoat: 0.12, clearcoatRoughness: 0.4, envMapIntensity: 0.25 }); });
  // hand files: the kit's K-file with shallower flutes and a tighter pitch (close up the square blank reads as a rope)
  const soften = f => { const rod = f.parts.rod; if (rod && rod.shape) { const sh = rod.shape, tw = rod.twist; rod.shape = (s, phi) => 1 - 0.36 * (1 - sh(s, phi)); if (tw) rod.twist = s => 1.6 * tw(s); } const m = f.parts.shaft && f.parts.shaft.material; if (m) { m.roughness = 0.3; if (m.emissive) { m.emissive.set('#93A0B4'); m.emissiveIntensity = 0.3; } } return f; };
  // trabecular bone, cut and polished: cream struts, sunken red marrow spaces. Returns a colour map and a height map (tiles).
  const trab = ({ px = 1024, mm = 8, cell = 0.85, strut = 0.3, seed = 5, bone = '#E2D0A2', m0 = '#521718', m1 = '#96392F', keep = 0.94, hi = 0.55 } = {}) => {
    const k = px / mm, n = Math.round(mm / cell), cs = mm / n, R = mulberry32(seed);
    const col = new OffscreenCanvas(px, px), c = col.getContext('2d'), hgt = new OffscreenCanvas(px, px), h = hgt.getContext('2d');
    c.fillStyle = bone; c.fillRect(0, 0, px, px); h.fillStyle = '#fff'; h.fillRect(0, 0, px, px);
    for (let i = 0; i < 40; i++) { const x = R() * px, y = R() * px, r = (0.06 + 0.12 * R()) * px; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(176,140,92,0.22)'); g.addColorStop(1, 'rgba(176,140,92,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
    c.setTransform(k, 0, 0, k, 0, 0); h.setTransform(k, 0, 0, k, 0, 0); h.filter = `blur(${(0.06 * cs * k).toFixed(1)}px)`; h.fillStyle = '#000';
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const cx = (i + 0.5 + (j % 2) * 0.5 + (R() - 0.5) * 0.5) * cs, cy = (j + 0.5 + (R() - 0.5) * 0.5) * cs, r0 = ((cs - strut) / 2) * (0.85 + 0.4 * R()), rot = R() * TAU, el = 0.8 + 0.5 * R(), rr = Array.from({ length: 7 }, () => 0.72 + 0.5 * R()), show = R() < keep;
      if (!show) continue;
      const pt = q => { const a = (q / 7) * TAU, r = r0 * rr[q % 7], x = r * Math.cos(a) * el, y = r * Math.sin(a) / el; return [x * Math.cos(rot) - y * Math.sin(rot), x * Math.sin(rot) + y * Math.cos(rot)]; };
      const path = (g, ox, oy) => { g.beginPath(); for (let q = 0; q <= 7; q++) { const a = pt(q), b = pt(q + 1), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; if (q === 0) g.moveTo(ox + mx, oy + my); else { g.quadraticCurveTo(ox + a[0], oy + a[1], ox + mx, oy + my); } } g.closePath(); };
      for (const dx of [-mm, 0, mm]) for (const dy of [-mm, 0, mm]) { const ox = cx + dx, oy = cy + dy; if (ox < -cs || ox > mm + cs || oy < -cs || oy > mm + cs) continue;
        path(c, ox, oy); const g = c.createRadialGradient(ox, oy + r0 * 0.25, 0, ox, oy, r0 * 1.3); g.addColorStop(0, m1); g.addColorStop(1, m0); c.fillStyle = g; c.fill();
        c.save(); c.clip(); path(c, ox, oy + r0 * 0.22); c.strokeStyle = 'rgba(22,3,6,0.7)'; c.lineWidth = r0 * 0.34; c.stroke(); c.restore();
        path(c, ox, oy); c.strokeStyle = `rgba(255,246,222,${hi})`; c.lineWidth = cs * 0.045; c.stroke();
        path(h, ox, oy); h.fill(); }
    }
    const map = new THREE.CanvasTexture(col); map.colorSpace = THREE.SRGBColorSpace; const bump = new THREE.CanvasTexture(hgt);
    for (const t of [map, bump]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / mm, 1 / mm); t.anisotropy = 8; }
    return { map, bump, mm };
  };

  // ══════════════════════════════════════════════════════════════ world: the molar in its bone
  const R0 = 1.7, SIZES = [10, 20, 25, 30, 35, 40, 45, 50, 60], OUT = -40, TAPER = 0.05, TI = 1;
  const lesR = healed => R0 * Math.sqrt(1 - healed);          // area left = share not healed
  const Mw = lazy(() => {
    const rig = st.rig('molar');
    const tooth = teeth.mandMolar(rig, { view: 'cut', canals: 'shaped', restoration: false, pulp: false, shaped: { size: 0.16, taper: 0.035, short: 0.5 }, capRes: 96 });
    // second premolar in front, second molar behind (stand-ins, cropped by the block's ends)
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: 21, pad: 1.2, pxmm: 88, teeth: tissue.row([{ kind: 'premolar' }, { ext: tooth }, { kind: 'molar' }], { center: TI }) });
    polish(jaw, [tooth]);
    const fm = jaw.face.material, g = tooth.group, home = g.position.clone();
    const c = tooth.canals.find(k => k.name === 'M') || tooth.canals[0], END = c.uEnd, WL = c.uWL;
    // the empty sockets (seen when the molar is lifted out): a shaded wall behind the roots, below the pulp chamber
    { const cv = new OffscreenCanvas(260, 370), x = cv.getContext('2d'); let gr = x.createLinearGradient(0, 0, 0, 370); gr.addColorStop(0, '#4E211F'); gr.addColorStop(0.3, '#35151A'); gr.addColorStop(1, '#14070A'); x.fillStyle = gr; x.fillRect(0, 0, 260, 370);
      for (const rx of [76, 184]) { gr = x.createLinearGradient(rx - 50, 0, rx + 50, 0); gr.addColorStop(0, 'rgba(120,60,50,0.4)'); gr.addColorStop(0.5, 'rgba(6,1,3,0.7)'); gr.addColorStop(1, 'rgba(120,60,50,0.4)'); x.fillStyle = gr; x.fillRect(rx - 50, 40, 100, 330); }
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(13, 18.5), new THREE.MeshPhysicalMaterial({ map: tx, roughness: 0.6, clearcoat: 0.25, envMapIntensity: 0.3 })); m.position.set(home.x, -1.35 - 9.25, -0.7); jaw.group.add(m); }
    const lumen = mkTube(c, g, lumenMat(), { squash: 0.05, z: c.z + 0.13 });
    const gp = mkTube(c, g, tools.mat.gp(), { squash: 0.7, z: c.z + 0.17 });
    const files = {}; for (const s of SIZES) files[s] = soften(tools.kFile(null, { parent: g, path: c, uTip: OUT, size: s, len: 25, taper: 0.02, stop: 21, pos: [0, 0, c.z + 0.3], env: 2.1 }));
    // the +4 file of the last beat: it waits tilted toward the viewer over the access opening, then goes down the mesial canal.
    // Above the orifice its path bends into the middle of the access opening (a file flexes), so it never crosses a cusp.
    const O = c.at(0), AX = [-0.75, 6.5], L1 = Math.hypot(AX[0] - O.x, AX[1] - O.y), D1 = (() => { const l = Math.hypot(0.1, 1); return [0.1 / l, 1 / l]; })();
    const p9 = { at(u) { if (u >= 0) return c.at(u); const s = -u; let x, y, dx, dy;
      if (s >= L1) { x = AX[0] + D1[0] * (s - L1); y = AX[1] + D1[1] * (s - L1); dx = D1[0]; dy = D1[1]; }
      else { const q = s / L1, h00 = 2 * q ** 3 - 3 * q * q + 1, h10 = q ** 3 - 2 * q * q + q, h01 = -2 * q ** 3 + 3 * q * q, h11 = q ** 3 - q * q, d00 = 6 * q * q - 6 * q, d10 = 3 * q * q - 4 * q + 1, d01 = -d00, d11 = 3 * q * q - 2 * q, T0 = [-O.tx * L1, -O.ty * L1], T1 = [D1[0] * L1, D1[1] * L1];
        x = h00 * O.x + h10 * T0[0] + h01 * AX[0] + h11 * T1[0]; y = h00 * O.y + h10 * T0[1] + h01 * AX[1] + h11 * T1[1]; dx = d00 * O.x + d10 * T0[0] + d01 * AX[0] + d11 * T1[0]; dy = d00 * O.y + d10 * T0[1] + d01 * AX[1] + d11 * T1[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; }
      return { x, y, tx: -dx, ty: -dy, nx: dy, ny: -dx, k: 0 }; } };
    const piv = new THREE.Group(), pin = new THREE.Group(); piv.position.set(AX[0], AX[1], c.z + 0.3); pin.position.set(-AX[0], -AX[1], 0); piv.add(pin); g.add(piv);
    const f9 = soften(tools.kFile(null, { parent: pin, path: p9, uTip: -L1, size: 40, len: 21, taper: 0.02, stop: 19.6, stopColor: '#8E98A8', env: 2.1 }));
    const f9b = mkTube(c, g, (() => { const m = tools.mat.steel(2.1, 0.3).clone(); if (m.emissive) { m.emissive.set('#93A0B4'); m.emissiveIntensity = 0.3; } return m; })(), { squash: 1, z: c.z + 0.3, nS: 50, nC: 12 });
    // lesions: soft tissue (dark red, lumpy, wet) with a thin lit rim, lying in the bone
    const mkLes = root => { const rim = tissue.lesion(rig, jaw, { tooth: TI, root, size: 0, style: 'void', color: '#D8535A', soft: 0.12 }), core = tissue.lesion(rig, jaw, { tooth: TI, root, size: 0, style: 'tissue', color: '#6A2025', soft: 0.07 });
      const hm = rim.heal.material, tb = trab({ px: 512, mm: 1, cell: 0.14, strut: 0.045, seed: 31 + root, bone: '#EEE2C2', m0: '#BE7C68', m1: '#D9A38C', keep: 0.8 }); tb.map.repeat.set(1, 1); tb.bump.repeat.set(1, 1); hm.map = tb.map; hm.bumpMap = tb.bump; hm.bumpScale = 1.2; hm.roughness = 0.5; hm.clearcoat = 0.5; hm.clearcoatRoughness = 0.25; if (hm.userData.u) hm.userData.u.uSoft.value = 0.16; hm.needsUpdate = true;
      { const cm = core.mesh.material; cm.clearcoat = 0.85; cm.clearcoatRoughness = 0.22; cm.roughness = 0.38; cm.bumpScale = 3.2; cm.envMapIntensity = 0.9; }
      return { rim, core, set(L, was = 0) { rim.update({ size: L > 0.05 ? L + 0.11 : 0, was }); core.update({ size: L > 0.05 ? L : 0 }); } }; };
    const lesM = mkLes(0), lesD = mkLes(1);
    let curLift = 0; const lp = (x, y, z = 0) => { g.position.set(home.x, home.y + curLift, home.z); g.updateWorldMatrix(true, true); return tooth.pt([x, y, z]); }, cu = (u, dx = 0, z = 0.3) => { const p = c.at(u); return lp(p.x + dx * p.nx, p.y + dx * p.ny, c.z + z); };
    // distance from the canal centre to the root surface, in the cut plane (measured on the model)
    const surf = (u, sgn, dflt) => { curLift = 0; const o = cu(u, 0, 0), q = cu(u, sgn, 0), dir = new THREE.Vector3().subVectors(q, o).normalize();
      try { const body = tooth.parts.body, tmp = new THREE.Mesh(body.geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); body.updateWorldMatrix(true, false); tmp.matrixWorld.copy(body.matrixWorld); tmp.matrixAutoUpdate = false;
        const rc = new THREE.Raycaster(o.clone().addScaledVector(dir, 0.2), dir, 0, 4), hits = []; tmp.raycast(rc, hits); hits.sort((a, b) => a.distance - b.distance); if (hits.length) return hits[0].distance + 0.2; } catch (e) { /* keep the default */ }
      return dflt; };
    // resorption bays scooped into the outline of the root end: lesion tissue lying in the bay, the dentin edge lit
    const bays = new THREE.Group(); g.add(bays);
    { const tm = new THREE.MeshPhysicalMaterial({ color: '#742428', roughness: 0.45, clearcoat: 0.5, clearcoatRoughness: 0.3 }), em = new THREE.MeshPhysicalMaterial({ color: '#F2E2B8', roughness: 0.35, clearcoat: 0.6, emissive: '#5A4A2A', emissiveIntensity: 0.25 });
      for (const [hh, s, r] of [[0.42, -1, 0.21], [0.8, 1, 0.25], [1.42, -1, 0.2], [1.75, 1, 0.17]]) { const u = END - hh, p = c.at(u), w = surf(u, s, 0.14 + 0.3 * Math.sqrt(hh)) - r * 0.25, px = p.x + s * p.nx * w, py = p.y + s * p.ny * w, B = new THREE.Group(); B.position.set(px, py, c.z + 0.15); bays.add(B);
        const d = new THREE.Mesh(new THREE.CircleGeometry(r, 32), tm); d.scale.set(1, 1.25, 1); B.add(d); const e = new THREE.Mesh(new THREE.TorusGeometry(r, 0.02, 8, 30, PI), em); e.scale.set(1, 1.25, 1); e.position.z = 0.01; B.add(e); B.rotation.z = Math.atan2(-s * p.ny, -s * p.nx) - PI / 2; } }
    const apex = () => cu(END, 0, 0);
    // s: { d (mm, canal diameter at working length; 0 = untouched), file: { size, u, rot } | null, f9: { u, tilt, rot } | null, gp: { d, tip } | null,
    //      les (radius mm), was, lesD, bays: bool, flare (mm, foramen blown wide), lift (mm), blue 0..1 (cohort bone) }
    const set = (s = {}) => {
      g.position.set(home.x, home.y + (s.lift || 0), home.z);
      const b = s.blue || 0; fm.color.setRGB(lerp(0.8, 0.5, b), lerp(0.8, 0.66, b), lerp(0.8, 1.0, b));
      const d = s.d || 0, fl = s.flare || 0, uB = fl ? END : WL, base = u => Math.max(d, 0.16) / 2 + TAPER * Math.max(0, WL - u) / 2;
      lumen.mesh.visible = d > 0.17 || fl > 0;
      if (lumen.mesh.visible) lumen.set(-0.4, uB + (fl ? 0.03 : 0.12), (u, f) => (base(u) + fl * Math.exp(-Math.max(0, END - u) / 0.8)) * (fl ? 1 : Math.sqrt(clamp((1 - f) * 22))));
      gp.mesh.visible = !!s.gp; if (s.gp) { const tip = s.gp.tip ?? WL, L = WL + 0.3, dd = s.gp.d; gp.set(tip - L, tip, (u, f) => (dd / 2 + TAPER * (tip - u) / 2) * 0.93 * Math.sqrt(clamp((1 - f) * 30)) * Math.sqrt(clamp(f * 60))); }
      for (const z of SIZES) { const on = s.file && s.file.size === z && s.file.u > OUT + 1; files[z].group.visible = !!on; if (on) files[z].update({ uTip: s.file.u, rot: s.file.rot || 0 }); }
      f9.group.visible = !!s.f9; f9b.mesh.visible = !!s.f9 && s.f9.u > 0.05;
      if (s.f9) { const uu = s.f9.u, P = p9.at(Math.min(uu, 0)); piv.position.set(P.x, P.y, c.z + 0.3); pin.position.set(-P.x, -P.y, 0); piv.rotation.x = s.f9.tilt || 0; f9.update({ uTip: uu, rot: s.f9.rot || 0 });
        if (uu > 0.05) f9b.set(0, uu, (u, f) => ((0.4 + 0.02 * (uu - u)) / 2) * Math.sqrt(clamp((1 - f) * 18))); }
      lesM.set(s.les || 0, s.was || 0); lesD.set(s.lesD || 0);
      bays.visible = !!s.bays;
    };
    return { rig, tooth, jaw, c, END, WL, L1, f9, set, lp, cu, apex, lift: v => { curLift = v; }, tipU: q => lerp(OUT, WL, q) };
  });
  const aimA = (sx, sy, ppm, o = {}, du = 0) => { const M = Mw(), p = M.cu(M.END - du, 0, 0); st.aim(p.x, p.y, sx, sy, ppm, { az: 0, el: 0.04, ...o }); };
  const drawM = (ctx, t, state, o = {}) => { const M = Mw(); st.draw(ctx, M.rig, t, tt => M.set(state(tt)), { ...JL(t), bloom: 0.2, ...o }); };
  // one root tip in a rounded window (cards), rendered at the card's own scale
  const cell = (ctx, t, x, y, w, h, state, { ppm = 60, dy = 0.3, az = 0, key = 0, stroke = rgba('#FFFFFF', 0.14), du = 0, bg = '#070B16', exposure = 0.8 } = {}) => {
    rrect(ctx, x, y, w, h, 18, { fill: bg });
    clipTo(ctx, x + 2, y + 2, w - 4, h - 4, () => { aimA(x + w / 2, y + h * dy, ppm, { az: az + 0.05 * Math.sin(t * 0.6 + x) }, du); const M = Mw(); st.draw(ctx, M.rig, t + key * 0.001, () => M.set(state), { ...JL(t), exposure, bloom: 0.1 }); }, 16);
    rrect(ctx, x, y, w, h, 18, { stroke, width: 2 });
  };
  // canal diameter drawn for a file size (the steps above 30 are drawn a little wider than life so they can be told apart)
  const dOf = size => (size <= 30 ? size / 100 + 0.04 : 0.34 + (size - 30) * 0.014);
  // file trip: goes to working length between a and b, turning a little; returns the file state
  const fileTrip = (t, size, a, b, o = {}) => { const M = Mw(), q = trip(t, a, b); return q > 0 ? { size, u: lerp(o.from ?? -9, M.WL - (o.short || 0), q) + (o.rattle ? 0.25 * Math.sin(t * 31) * q : 0), rot: (o.rattle ? 1.2 * Math.sin(t * 23) : (t - a) * 3) } : null; };

  // ══════════════════════════════════════════════════════════════ world: five hand files standing side by side
  const RACK = [20, 25, 30, 35, 40], PITCH = 4.6;
  const Rw = lazy(() => {
    const rig = st.rig('rack');
    const fs = RACK.map((s, i) => soften(tools.kFile(rig, { size: s, len: 25, taper: 0.02, stop: 21, pos: [i * PITCH, 0, 0], env: 1.7 })));
    // n: how many are shown; up: i => mm lifted
    return { rig, set(n, up = () => 0, rot = 0) { fs.forEach((f, i) => { f.group.visible = i < n; f.set({ pos: [i * PITCH, up(i), 0] }); f.update({ rot: rot + i }); }); } };
  });
  const rackAim = () => st.aim(2 * PITCH, 18, 776, 950, 17, { az: 0, el: 0.05 });

  // ══════════════════════════════════════════════════════════════ roots cut across (tray of six, and the oval one alone)
  const ell = (rx, ry, n = 56, cx = 0, cy = 0) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
  const prof = (y0, y1, w, n = 40) => { const a = []; for (let i = 0; i <= n; i++) { const y = lerp(y0, y1, i / n); a.push([w(y), y]); } for (let i = n; i >= 0; i--) { const y = lerp(y0, y1, i / n); a.push([-w(y), y]); } return a; };
  const band = (R, hw, a0, a1, n = 36, cx = 0, cy = 0) => { const a = []; for (let i = 0; i <= n; i++) { const q = lerp(a0, a1, i / n); a.push([cx + (R + hw) * Math.cos(q), cy + (R + hw) * Math.sin(q)]); } for (let i = 7; i >= 1; i--) { const b = (i / 8) * PI; a.push([cx + R * Math.cos(a1) + hw * Math.cos(a1 + PI - b), cy + R * Math.sin(a1) + hw * Math.sin(a1 + PI - b)]); } for (let i = n; i >= 0; i--) { const q = lerp(a0, a1, i / n); a.push([cx + (R - hw) * Math.cos(q), cy + (R - hw) * Math.sin(q)]); } for (let i = 1; i <= 7; i++) { const b = (i / 8) * PI; a.push([cx + R * Math.cos(a0) + hw * Math.cos(a0 + PI + b), cy + R * Math.sin(a0) + hw * Math.sin(a0 + PI + b)]); } return a; };
  const kidneyPts = (rx, ry, dent, n = 64) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, cs = Math.cos(a), sn = Math.sin(a); return [rx * cs - (cs > 0 ? dent * rx * Math.exp(-Math.pow(sn / 0.5, 2)) * cs : 0), ry * sn]; });
  const circ = r => y => Math.sqrt(Math.max(0, r * r - y * y));
  const onArc = (R, q, cx = 0) => [cx + R * Math.cos(q), R * Math.sin(q)];
  // gp: [x, y, r] gutta-percha cones seen end-on: the first is the round master cone, the others accessory cones
  const SLICES = {
    round: { name: 'ROUND', root: ell(2.35, 2.35), canals: [prof(-0.33, 0.33, circ(0.33))], gp: [[0, 0, 0.3]] },
    oval: { name: 'OVAL', root: ell(2.05, 3.05), canals: [prof(-1.5, 1.5, y => 0.62 * Math.sqrt(Math.max(0, 1 - (y / 1.5) ** 2)))], gp: [[0, -0.42, 0.52], [0, 0.62, 0.36], [0, -1.12, 0.22]] },
    isthmus: { name: 'TWO + ISTHMUS', root: ell(2.05, 3.25), canals: [prof(-1.95, 1.95, y => Math.max(0.13 * (Math.abs(y) < 1.94 ? 1 : 0), circ(0.56)(Math.abs(y) - 1.38)))], gp: [[0, 1.38, 0.48], [0, -1.38, 0.48]] },
    cshape: { name: 'C-SHAPED', root: kidneyPts(2.8, 2.8, 0.5), canals: [band(1.4, 0.36, PI * 0.42, PI * 1.58, 40, 0.25, 0)], gp: [[...onArc(1.4, PI, 0.25), 0.33], [...onArc(1.4, PI * 0.5, 0.25), 0.31], [...onArc(1.4, PI * 1.5, 0.25), 0.31], [...onArc(1.4, PI * 0.75, 0.25), 0.29], [...onArc(1.4, PI * 1.25, 0.25), 0.29]] },
    kidney: { name: 'KIDNEY', root: kidneyPts(2.2, 3.05, 0.42), canals: [band(1.5, 0.42, PI * 0.76, PI * 1.24, 24, 1.1, 0)], gp: [[...onArc(1.5, PI, 1.1), 0.38], [...onArc(1.5, PI * 0.82, 1.1), 0.3], [...onArc(1.5, PI * 1.18, 1.1), 0.3]] },
    ribbon: { name: 'RIBBON', root: ell(1.7, 3.25), canals: [prof(-2.2, 2.2, y => (0.24 + 0.26 * Math.exp(-((y / 0.6) ** 2))) * Math.sqrt(Math.max(0, 1 - (y / 2.2) ** 4)))], gp: [[0, 0, 0.44], [0, 0.95, 0.25], [0, -0.95, 0.25], [0, 1.6, 0.21], [0, -1.6, 0.21]] },
  };
  const sliceMats = lazy(() => {
    const tb = trab({ px: 1024, mm: 8, cell: 1.0, strut: 0.3, seed: 12, hi: 0.25 });
    const P = o => new THREE.MeshPhysicalMaterial({ roughness: 0.42, clearcoat: 0.65, clearcoatRoughness: 0.18, envMapIntensity: 0.45, ...o });
    const boneFace = i => { const m = tb.map.clone(), b = tb.bump.clone(); for (const x of [m, b]) { x.offset.set((i * 0.37) % 1, (i * 0.61) % 1); x.needsUpdate = true; } return P({ map: m, bumpMap: b, bumpScale: 1.6, color: '#B4AEA2' }); };
    return { boneFace, boneSide: P({ color: '#C2A878', roughness: 0.7, clearcoat: 0.15 }), lamina: P({ color: '#F0E4C4' }), dentin: [P({ color: '#E0C690' }), P({ color: '#C9AC74', roughness: 0.6, clearcoat: 0.2 })], cem: P({ color: '#C2A066' }), pdl: P({ color: '#D8707A', roughness: 0.5 }), dark: P({ color: '#140C0A', roughness: 0.4 }),
      sealer: P({ color: '#F6F0DC', roughness: 0.4 }), gp: (() => { const m = tools.mat.gp().clone(); m.envMapIntensity = 0.5; return m; })(), liquid: new THREE.MeshPhysicalMaterial({ color: '#7CCBFF', roughness: 0.08, clearcoat: 1, emissive: '#2C7CD0', emissiveIntensity: 0.6, transparent: true, opacity: 0.9, envMapIntensity: 1.2 }) };
  });
  const V2 = p => new THREE.Vector2(p[0], p[1]), scl = (pts, k) => pts.map(p => [p[0] * k, p[1] * k]);
  const ext = (outer, holes, depth, mat, zTop = 0) => { const sh = new THREE.Shape(outer.map(V2)); for (const h of holes) sh.holes.push(new THREE.Path(h.map(V2))); const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: 1 }); g.translate(0, 0, zTop - depth); return new THREE.Mesh(g, mat); };
  // one slice: socket bone, lamina dura, ligament band, cementum, dentin, canal; plus what can go into the canal. Top face in the plane z = 0, facing +z.
  const SH = 2.7;
  const mkSlice = (parent, kind, x, y, o = {}) => {
    const S = SLICES[kind], Mt = sliceMats(), g = new THREE.Group(); g.position.set(x, y, 0); parent.add(g); const H = SH;
    if (o.bone !== false) { const sq = prof(-3.9, 3.9, yy => 3.9 - 0.45 * Math.pow(Math.abs(yy) / 3.9, 8), 30); g.add(ext(sq, [scl(S.root, 1.17)], H, [Mt.boneFace(o.i || 0), Mt.boneSide], -0.1)); g.add(ext(scl(S.root, 1.17), [scl(S.root, 1.1)], H, Mt.lamina, -0.06)); g.add(ext(scl(S.root, 1.1), [scl(S.root, 0.999)], H, Mt.pdl, -0.2)); }
    g.add(ext(S.root, [scl(S.root, 0.93)], H, Mt.cem, 0)); g.add(ext(scl(S.root, 0.93), S.canals, H, Mt.dentin, 0.004));
    S.canals.forEach(cp => g.add(ext(cp, [], 0.2, Mt.dark, -1.5)));
    const liq = S.canals.map(cp => { const m = ext(scl(cp, 0.98), [], 1.3, Mt.liquid, -0.06); g.add(m); return m; });
    const seal = S.canals.map(cp => { const m = ext(scl(cp, 0.985), [], 1.4, Mt.sealer, 0.02); g.add(m); return m; });
    const gps = S.gp.map(([px, py, r]) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1.5, 28), Mt.gp); m.rotation.x = PI / 2; m.position.set(px, py, -0.62); g.add(m); return m; });
    // s: { wet 0..1, fill 0..1 }
    return { group: g, kind, spec: S, set(s = {}) { const w = (s.wet || 0) > 0.02 && !((s.fill || 0) > 0.5), f = (s.fill || 0) > 0.02; liq.forEach(m => { m.visible = w; m.position.z = -0.5 * (1 - (s.wet || 0)); }); seal.forEach(m => { m.visible = f; m.position.z = -0.6 * (1 - (s.fill || 0)); }); gps.forEach((m, i) => { m.visible = f; m.position.z = -0.7 + 0.07 + 3 * (1 - ease.out3(clamp((s.fill || 0) * 1.5 - i * 0.12))); }); } };
  };
  // a side-vented irrigation needle (closed end at the local origin, running up +z), thin steel on a blue Luer hub, a drop at the vent
  const mkNeedle = (parent, { r = 0.2, len = 9, hub = 3.6 } = {}) => {
    const nd = new THREE.Group(); parent.add(nd); const stl = tools.mat.steel(1.9, 0.18);
    const a = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 28), stl); a.rotation.x = PI / 2; a.position.z = len / 2 + r * 0.6;
    const tip = new THREE.Mesh(new THREE.SphereGeometry(r, 22, 14), stl); tip.position.z = r * 0.6;
    const v = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), new THREE.MeshStandardMaterial({ color: '#05070B', roughness: 0.6 })); v.scale.set(r * 0.55, r * 0.3, r * 2.4); v.position.set(0, -r * 0.86, r * 4.4);
    const hm = new THREE.MeshPhysicalMaterial({ color: '#3F8FE8', roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.1, transparent: true, opacity: 0.82, emissive: '#123E8A', emissiveIntensity: 0.5, envMapIntensity: 1.3 });
    const h1 = new THREE.Mesh(new THREE.CylinderGeometry(r * 5.2, r * 2.4, hub, 32), hm); h1.rotation.x = PI / 2; h1.position.z = len + hub / 2;
    const h2 = new THREE.Mesh(new THREE.CylinderGeometry(r * 6.6, r * 6.6, hub * 0.16, 32), hm); h2.rotation.x = PI / 2; h2.position.z = len + hub;
    const drop = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshPhysicalMaterial({ color: '#6CC4FF', roughness: 0.05, clearcoat: 1, emissive: '#2A8CE8', emissiveIntensity: 0.9, transparent: true, opacity: 0.92 }));
    nd.add(a, tip, v, h1, h2, drop);
    // f: 0..1 one drop leaving the vent (toward local -y)
    return { group: nd, r, drop(f, k = 1) { drop.visible = f >= 0; const s = r * 1.9 * k * Math.min(1, (1 - f) * 4) * Math.min(1, 0.4 + f * 4); drop.scale.set(s, s * 1.25, s); drop.position.set(0, -r * 1.6 - r * 9 * k * f * f, r * 4.4); } };
  };
  const ORDER = ['isthmus', 'cshape', 'kidney', 'round', 'oval', 'ribbon'], SP = [9.0, 8.8], TILT = -0.74;
  const sxy = i => [(i % 3 - 1) * SP[0], (i < 3 ? 0.5 : -0.5) * SP[1]];
  const Tw = lazy(() => {
    const rig = st.rig('tray'), G = new THREE.Group(); G.rotation.x = TILT; rig.add(G);
    const navy = new THREE.MeshPhysicalMaterial({ color: '#040814', roughness: 0.85, clearcoat: 0.12, clearcoatRoughness: 0.5, envMapIntensity: 0.08 }), gold = new THREE.MeshStandardMaterial({ color: '#D9A93A', metalness: 1, roughness: 0.22, envMapIntensity: 2 });
    const tray = new THREE.Mesh(new THREE.BoxGeometry(28.2, 19.2, 1.2), navy); tray.position.z = -SH - 0.75; G.add(tray);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(28.8, 19.8, 0.3), gold); trim.position.z = -SH - 1.2; G.add(trim);
    const sl = ORDER.map((k, i) => { const [x, y] = sxy(i); return mkSlice(G, k, x, y, { i }); });
    const fileG = new THREE.Group(); G.add(fileG); const file = soften(tools.kFile(null, { parent: fileG, size: 30, len: 12, taper: 0.02, stop: null, rot: [PI / 2, 0, 0], env: 1.9 })); fileG.scale.setScalar(1.5);
    const nd = mkNeedle(G, { r: 0.2, len: 8.5, hub: 3.4 });
    const P = (x, y, z = 0) => G.localToWorld(new THREE.Vector3(x, y, z));
    // s: { n (slices shown, with drop-in), file: { x, y, z, rot } | null, needle: { x, y, z, f } | null, wet: i => 0..1, fill: i => 0..1 }
    const set = (s = {}) => { sl.forEach((h, i) => { const q = ease.out3(clamp((s.n ?? 6) - i)); h.group.visible = q > 0.01; h.group.position.z = (1 - q) * 9; h.set({ wet: s.wet ? s.wet(i) : 0, fill: s.fill ? s.fill(i) : 0 }); });
      fileG.visible = !!s.file; if (s.file) { fileG.position.set(s.file.x, s.file.y, s.file.z); file.update({ rot: s.file.rot || 0 }); }
      nd.group.visible = !!s.needle; if (s.needle) { nd.group.position.set(s.needle.x, s.needle.y, s.needle.z); nd.drop(s.needle.f ?? -1, 1.2); } G.updateWorldMatrix(true, true); };
    return { rig, set, P };
  });
  // ══════════════════════════════════════════════════════════════ world: the three reasons (b9)
  const Yw = lazy(() => {
    const rig = st.rig('why'), G = new THREE.Group(); G.rotation.x = -0.45; rig.add(G);
    const s = mkSlice(G, 'oval', 0, 0, { bone: false }); s.set({}); s.group.rotation.z = PI / 2; s.group.scale.setScalar(1.12);
    const NG = new THREE.Group(); rig.add(NG); const nd = mkNeedle(NG, { r: 0.3, len: 7.6, hub: 3.4 }); nd.group.rotation.set(0, -PI / 2, 0);      // closed end to the right, hub to the left, vent down
    const cone = tools.gpCone(rig, { size: 40, taper: 0.06, len: 12.4, pos: [-6, -11, 0], rot: -PI / 2 });
    { const l = new THREE.PointLight('#FFE6C0', 30, 0, 2); l.position.set(-1, 4, 7); rig.add(l); }
    // q(i): 0..1 how far row i has come in (from the right)
    return { rig, set(t, q = () => 1) { const f = (t * 0.8) % 1, q0 = q(0), q1 = q(1), q2 = q(2); G.visible = q0 > 0.01; G.position.set((1 - q0) * 14, 0, 0); NG.visible = q1 > 0.01; NG.position.set(5.9 + (1 - q1) * 18, -5.5, 0); cone.group.visible = q2 > 0.01; cone.set({ pos: [-6 + (1 - q2) * 20, -11, 0] }); nd.drop(q1 > 0.9 ? f : -1, 0.75); } };
  });
  // ══════════════════════════════════════════════════════════════ world: the mesial root below the furcation, in section (b8, extracted tooth, to scale)
  // mm; the measured level is y = 0 (1.5 mm below the furcation roof at y = 1.5). Root surface facing the furcation: xF(y).
  // Canal: mesial edge mE(y) stays, furcal edge fE(y, k) moves 0.4 mm toward the furcation as k goes 0 -> 1: wall 1.0 -> 0.6 mm, canal 0.7 -> 1.1 mm.
  const WA = { xF: y => 1.0 + 0.05 * y, xM: y => -2.6 + 0.035 * y, xD: y => 4.15 - 0.05 * y, roof: 1.5, mE: y => -0.7 - 0.03 * y, fE: (y, k) => 0.03 * y + 0.4 * k * Math.exp(-((y / 3.4) ** 2)), top: 6, bot: -7 };
  const Ww = lazy(() => {
    const rig = st.rig('wall'), G = new THREE.Group(); rig.add(G);
    const pts = [], fr = 0.55, N = 14;
    pts.push([WA.xM(WA.bot), WA.bot], [WA.xM(WA.top), WA.top], [8, WA.top], [8, WA.bot], [WA.xD(WA.bot), WA.bot]);
    for (let i = 0; i <= 10; i++) { const y = lerp(WA.bot, WA.roof - fr, i / 10); pts.push([WA.xD(y), y]); }
    for (let i = 1; i <= N; i++) { const a = (i / N) * (PI / 2), cx = WA.xD(WA.roof - fr) - fr, cy = WA.roof - fr; pts.push([cx + fr * Math.cos(a), cy + fr * Math.sin(a)]); }
    for (let i = 0; i <= N; i++) { const a = PI / 2 + (i / N) * (PI / 2), cx = WA.xF(WA.roof - fr) + fr, cy = WA.roof - fr; pts.push([cx + fr * Math.cos(a), cy + fr * Math.sin(a)]); }
    for (let i = 1; i <= 10; i++) { const y = lerp(WA.roof - fr, WA.bot, i / 10); pts.push([WA.xF(y), y]); }
    // the cut face, painted in mm: dentin with faint broad tubule grain running from the canal to the surface, cementum along the outside
    const X0 = -3.2, X1 = 8.2, Y0 = -7.2, Y1 = 6.2, k = 150, cv = new OffscreenCanvas(Math.round((X1 - X0) * k), Math.round((Y1 - Y0) * k)), x = cv.getContext('2d'), R = mulberry32(8);
    x.setTransform(k, 0, 0, -k, -X0 * k, Y1 * k); x.fillStyle = '#DFC592'; x.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
    for (let i = 0; i < 70; i++) { const px = lerp(X0, X1, R()), py = lerp(Y0, Y1, R()), r = 0.5 + R() * 1.2, g = x.createRadialGradient(px, py, 0, px, py, r), dk = R() < 0.5; g.addColorStop(0, dk ? 'rgba(170,132,80,0.16)' : 'rgba(250,236,196,0.16)'); g.addColorStop(1, dk ? 'rgba(170,132,80,0)' : 'rgba(250,236,196,0)'); x.fillStyle = g; x.fillRect(px - r, py - r, 2 * r, 2 * r); }
    x.lineCap = 'round';
    for (let i = 0; i < 300; i++) { const y = lerp(Y0, Y1, R()), side = R() < 0.5 ? -1 : 1, x0 = -0.35 + side * (0.3 + R() * 1.2), len = 0.5 + R() * 1.2, rise = 0.1 + R() * 0.15, dk = R() < 0.55; x.strokeStyle = dk ? 'rgba(150,112,62,0.05)' : 'rgba(255,244,210,0.05)'; x.lineWidth = 0.05 + R() * 0.08; x.beginPath(); x.moveTo(x0, y); x.bezierCurveTo(x0 + side * len * 0.35, y + rise * 0.1, x0 + side * len * 0.65, y + rise * 0.9, x0 + side * len, y + rise); x.stroke(); }
    const outl = () => { x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.closePath(); };
    x.lineJoin = 'round'; outl(); x.strokeStyle = '#C39F62'; x.lineWidth = 0.34; x.stroke(); outl(); x.strokeStyle = 'rgba(120,88,44,0.55)'; x.lineWidth = 0.05; x.save(); x.translate(0, 0); x.stroke(); x.restore();
    { const g = x.createLinearGradient(-1.2, 0, 0.9, 0); g.addColorStop(0, 'rgba(246,232,196,0)'); g.addColorStop(0.5, 'rgba(246,232,196,0.3)'); g.addColorStop(1, 'rgba(246,232,196,0)'); x.fillStyle = g; x.fillRect(-1.2, Y0, 2.1, Y1 - Y0); }
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; tx.repeat.set(1 / (X1 - X0), 1 / (Y1 - Y0)); tx.offset.set(-X0 / (X1 - X0), -Y0 / (Y1 - Y0));
    const face = new THREE.MeshPhysicalMaterial({ map: tx, color: '#E4E0DA', roughness: 0.36, clearcoat: 0.7, clearcoatRoughness: 0.14, envMapIntensity: 0.8 }), side = new THREE.MeshPhysicalMaterial({ color: '#B8975C', roughness: 0.55, clearcoat: 0.3, envMapIntensity: 0.6 });
    G.add(ext(pts, [], 2.4, [face, side], 0));
    // the canal: an open groove whose furcal edge moves
    let K8 = 0; const cP = y => { const a = WA.mE(y), b = WA.fE(y, K8); return { x: (a + b) / 2, y, nx: 1, ny: 0, tx: 0, ty: -1, r: (b - a) / 2 }; };
    const pathW = { at: u => cP(WA.top - u) };
    const lum = mkTube(pathW, G, lumenMat(), { squash: 0.06, z: 0.02, nS: 60 });
    const file = soften(tools.kFile(null, { parent: G, path: pathW, uTip: -30, size: 40, len: 25, taper: 0.02, stop: null, pos: [0, 0, 0.12], env: 2.1 }));
    // s: { k 0..1 (how far the wall has been thinned), file: { u, rot } | null }
    return { rig, set(s = {}) { K8 = s.k || 0; lum.set(-0.3, WA.top - WA.bot + 0.3, u => cP(WA.top - u).r); file.group.visible = !!s.file; if (s.file) file.update({ uTip: s.file.u, rot: s.file.rot || 0 }); } };
  });

  // ══════════════════════════════════════════════════════════════ scenes
  const T = Object.fromEntries(beats.map(b => [b.id, b.t0]));
  const CX = 300, CY = 860, CP = 112;
  const bigPct = (ctx, v, x, y, q, o = {}) => { const size = o.size ?? 190, col = o.color ?? GOLD, wv = measure(ctx, v, { size, weight: 800, fam: F.display, track: -size * 0.035 }); hud.numeral(ctx, v, x, y, q, { size, color: col }); text(ctx, '%', x + wv + size * 0.06, y, { size: size * 0.48, weight: 800, fam: F.display, color: col, alpha: clamp(q * 5) }); return wv + size * 0.4; };
  // draw a 3D layer and let it fade out toward a vertical edge (instead of a hard cut)
  const offA = new OffscreenCanvas(OW, 1920);
  const sideFade = (ctx, xEdge, w, fn) => { const xa = offA.getContext('2d'); xa.setTransform(1, 0, 0, 1, 0, 0); xa.globalCompositeOperation = 'source-over'; xa.clearRect(0, 0, OW, 1920); fn(xa); if (xEdge < OW) { xa.globalCompositeOperation = 'destination-out'; const g = xa.createLinearGradient(xEdge - w, 0, xEdge, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); xa.fillStyle = g; xa.fillRect(xEdge - w, 0, OW - xEdge + w, 1920); xa.globalCompositeOperation = 'source-over'; } ctx.drawImage(offA, 0, 0); };
  // the whole molar with its neighbours: CEJ at screen y `cy`
  const wideAim = (z, t, cy, ppm, sx, sy, sp) => { const M = Mw(), a = M.cu(M.END - 0.5, 0, 0), w = M.lp(0, -5.5); st.aim(lerp(w.x, a.x, z), lerp(w.y, a.y, z), lerp(540, sx, z), lerp(cy + 5.5 * ppm, sy, z), lerp(ppm, sp, z), { az: lerp(0.12, -0.08, z) + 0.03 * Math.sin(t * 0.8), el: 0.04 }); };

  // ---- b1a: the root tip, its lesion, a thin file. "Bigger": a thick file, the canal widens, gutta-percha follows.
  const tBig = at('b1', 'Bigger'), tSplit = at('b1', 'A') - 0.16;
  const st1 = t => {
    const thin = t < tBig + 0.25 ? { size: 10, u: Mw().WL - 0.3 + 0.3 * Math.sin(t * 29), rot: Math.sin(t * 21) } : fileTrip(t, 10, tBig - 1, tBig + 0.5);
    const thick = fileTrip(t, 50, tBig + 0.3, tBig + 1.2), w = ease.io2(inv(tBig + 0.58, tBig + 0.85, t)), gq = ease.out3(inv(tBig + 0.92, tBig + 1.55, t));
    return { d: w * dOf(50), file: thick || thin, gp: gq > 0 ? { d: dOf(50) - 0.04, tip: lerp(-6, Mw().WL, gq) } : null, les: R0, lesD: 0.85 };
  };
  const s1a = {
    id: 'hook', t0: 0, t1: tSplit + 0.3, accent: '#2A5FD0', fadeIn: 0,
    draw(ctx, t) {
      const z = ease.io2(inv(0, tSplit, t));
      aimA(540, lerp(870, 850, z), lerp(120, 108, z), { az: lerp(-0.14, 0.06, z) }, 0.6);
      drawM(ctx, t, st1); clearHead(ctx); eraseBelow(ctx, 1290, 1340);
      if (kit.pass.cover) return;
      const M = Mw(), a = pv(M.cu(M.WL - 1.8, 0.2));
      tagIn(ctx, a[0], a[1], 150, -40, 'NARROW CANAL', sw(t, -1, tBig + 0.45, 0.2), C.ink, 30);
      tagIn(ctx, a[0], a[1], 150, -40, 'WIDER', sw(t, tBig + 0.75, tSplit, 0.25), GOLD, 30);
      const l = pv(M.cu(M.END + 1.0, -0.7)); tagIn(ctx, l[0], l[1], -110, 120, 'LESION', sw(t, 0.1, tSplit, 0.3), C.red, 30);
    },
  };
  // ---- b1b: the same wide, filled root twice. Trial: heals to new bone, tick. Cohorts (blue bone): lesion stays, cross.
  const tTr = at('b1', 'trial') - 0.14, tYes = at('b1', 'yes') - 0.1, tCo = at('b1', 'cohorts') - 0.16, tNo = at('b1', 'no') - 0.12;
  const splitDraw = (ctx, t, sL, sR, ppm = 92, ay = 820) => {
    const o = { az: 0.06 * Math.sin(t * 0.7) };
    clipTo(ctx, 0, 0, 536, 1920, () => { aimA(268, ay, ppm, o, 0.4); drawM(ctx, t, sL); });
    clipTo(ctx, 544, 0, 536, 1920, () => { aimA(812, ay, ppm, o, 0.4); drawM(ctx, t + 0.001, sR); });
  };
  const plate2 = (ctx, t, x, label, col, t0, ok, tm, y = 1160, okCol) => enter(ctx, t, t0, () => {
    panel(ctx, x, y, 400, 150, { accent: col }); disp(ctx, label, x + 28, y + 98, { size: 60, color: col, glow: 10 });
    mark(ctx, x + 338, y + 75, 42, ok, (t - tm) / 0.35, okCol);
  });
  const WIDE = { d: dOf(50), gp: { d: dOf(50) - 0.04 } };
  const s1b = {
    id: 'split', t0: tSplit - 0.2, t1: T.b2 + 0.25, accent: '#2A5FD0',
    draw(ctx, t) {
      const heal = ease.io2(inv(tTr + 0.2, tYes + 0.25, t)), bq = ease.io2(inv(tCo - 0.2, tCo + 0.4, t));
      splitDraw(ctx, t, () => ({ ...WIDE, les: lerp(R0, 0, heal), was: heal > 0 ? R0 : 0 }), tt => ({ ...WIDE, les: R0 + 0.04 * Math.sin(tt * 3), blue: bq }));
      clearHead(ctx); eraseBelow(ctx, 1290, 1340);
      plate2(ctx, t, 68, 'Trial', GOLD, tTr, true, tYes); plate2(ctx, t, 612, 'Cohorts', BLUE, tCo, false, tNo);
      const M = Mw(); aimA(268, 820, 92, {}, 0.4); const p = pv(M.cu(M.END + 1.2, 0.6)); tagIn(ctx, p[0], p[1], -40, -190, 'NEW BONE', sw(t, tYes + 0.2, T.b2, 0.3), GOLD, 30);
    },
  };

  // ---- b2: the infected molar between its neighbours, then its mesial root tip. Thin file rattles, the next one binds, +1, +2, gutta-percha, 48%.
  const t2z = at('b2', 'randomized') - 0.1, t2c = at('b2', 'counted') - 0.02, t2f = at('b2', 'first') - 0.06, t2b = at('b2', 'binds'), t2two = at('b2', 'Two') - 0.12, t2s = at('b2', 'sizes') - 0.05, t2p = at('b2', 'past', 0) + 0.12, t48 = at('b2', '48%') - 0.12;
  const st2 = t => {
    const M = Mw(), f = fileTrip(t, 10, t2z + 0.25, t2f + 0.15, { rattle: 1 }) || fileTrip(t, 20, t2f, t2two + 0.05) || fileTrip(t, 25, t2two - 0.05, t2s + 0.12) || fileTrip(t, 30, t2s + 0.02, t2p + 0.15);
    const d = Math.max(dOf(20) * inv(t2f + 0.3, t2f + 0.5, t), dOf(25) * inv(t2two + 0.15, t2two + 0.3, t), dOf(30) * inv(t2s + 0.2, t2s + 0.35, t));
    const gq = ease.out3(inv(t2p + 0.05, t2p + 0.6, t)), h = ease.io2(inv(t2p + 0.5, t48 + 0.9, t));
    return { d, file: f, gp: gq > 0 ? { d: 0.3, tip: lerp(-7, M.WL, gq) } : null, les: lerp(R0, lesR(0.48), h), was: h > 0 ? R0 : 0, lesD: lerp(0.85, 0.6, h) };
  };
  const contacts = (ctx, q, du = 0.25, hw = 0.13) => { const M = Mw(); if (q > 0) for (const s of [-1, 1]) { const p = pv(M.cu(M.WL - du, s * hw)); glow(ctx, p[0], p[1], 46, GOLD, 0.75 * q); kit.circle(ctx, p[0], p[1], 9, { fill: GOLD, alpha: q, glow: 18 }); } };
  const s2 = {
    id: 'count', t0: T.b2 - 0.25, t1: T.b3 + 0.25, accent: '#B8862A',
    draw(ctx, t) {
      const M = Mw(), z = ease.io3(inv(t2z, t2c - 0.1, t));
      wideAim(z, t, 828, 30, CX, CY, CP); drawM(ctx, t, st2); fadeTop(ctx, 540, lerp(620, 690, z)); eraseBelow(ctx, 1290, 1340);
      const wl = pv(M.cu(M.WL, 0));
      if (z < 0.5) { const m = pv(M.cu(M.END + 0.9, -0.5)), c = pv(M.lp(4.3, 5.2)); tagIn(ctx, m[0], m[1], -90, -90, 'LESION', sw(t, T.b2 + 0.2, t2z + 0.1, 0.3), C.red, 30); tagIn(ctx, c[0], c[1], 60, 250, 'LOWER FIRST MOLAR', sw(t, T.b2, t2z + 0.1, 0.3), C.ink, 30); }
      contacts(ctx, sw(t, t2b - 0.1, t2two - 0.1, 0.2), 0.25, 0.12);
      tagIn(ctx, wl[0] + 14, wl[1] - 30, 120, -170, 'FIRST FILE THAT BINDS', sw(t, t2b - 0.12, t2two + 0.1, 0.25), GOLD, 30);
      tagIn(ctx, wl[0] - 10, wl[1] - 100, 130, -110, 'LOOSE', sw(t, t2c + 0.1, t2f, 0.2), C.mute, 30);
      enter(ctx, t, t2two - 0.25, () => {
        panel(ctx, 540, 700, 390, 220, { accent: GOLD }); mono(ctx, 'SIZES PAST IT', 568, 750, { size: 30, color: C.ink });
        const two = t >= t2s + 0.12; hud.numeral(ctx, two ? '+2' : '+1', 566, 884, t - (two ? t2s + 0.12 : t2two + 0.1), { size: 140, color: GOLD });
      });
      enter(ctx, t, t48 - 0.3, () => {
        panel(ctx, 540, 944, 390, 350, { accent: GOLD }); mono(ctx, 'HEALED · 1 YEAR', 568, 994, { size: 30, color: C.ink });
        const q = t - t48; if (q >= 0) { bigPct(ctx, '48', 562, 1160, q, { size: 170 });
          text(ctx, 'of mandibular', 568, 1220, { size: 36, weight: 700, fam: F.text, color: C.ink, alpha: clamp(q * 4) }); text(ctx, 'first molars', 568, 1264, { size: 36, weight: 700, fam: F.text, color: C.ink, alpha: clamp(q * 4) }); }
      });
    },
  };

  // ---- b3a: same root. +3: wider, lesion smaller, 71%. +6: wider still, 92%. The last figure stays, dimmed, until the next one lands.
  const t3 = at('b3', 'three') - 0.04, t71 = at('b3', '71%') - 0.12, t6 = at('b3', 'six') - 0.3, t92 = at('b3', '92%') - 0.1, tTh = at('b3', 'though') - 0.14, tSt = at('b3', 'statistically') - 0.1;
  const st3 = t => {
    const k3 = ease.io2(inv(t3, t3 + 0.5, t)), k6 = ease.io2(inv(t6, t6 + 0.6, t)), d = lerp(lerp(dOf(30), dOf(35), k3), dOf(50), k6);
    return { d, gp: { d: d - 0.04 }, les: lerp(lerp(lesR(0.48), lesR(0.71), ease.io2(inv(t3 + 0.2, t71 + 0.3, t))), lesR(0.92), ease.io2(inv(t6 + 0.2, t92 + 0.3, t))), was: R0, lesD: 0.5 };
  };
  const s3a = {
    id: 'more', t0: T.b3 - 0.25, t1: tTh + 0.3, accent: '#B8862A',
    draw(ctx, t) {
      wideAim(1, t, 828, 30, CX, CY, CP); drawM(ctx, t, st3); fadeTop(ctx, 540, 690); eraseBelow(ctx, 1290, 1340);
      panel(ctx, 540, 700, 390, 220, { accent: GOLD }); mono(ctx, 'SIZES PAST IT', 568, 750, { size: 30, color: C.ink });
      const six = t >= t6 + 0.15, three = t >= t3 + 0.1; hud.numeral(ctx, six ? '+6' : three ? '+3' : '+2', 566, 884, six ? t - t6 - 0.15 : three ? t - t3 - 0.1 : 9, { size: 140, color: GOLD });
      panel(ctx, 540, 944, 390, 350, { accent: GOLD }); mono(ctx, 'HEALED · 1 YEAR', 568, 994, { size: 30, color: C.ink });
      const v = t >= t92 ? '92' : t >= t71 ? '71' : '48', old = (six && t < t92) || (three && !six && t < t71);
      ctx.save(); if (old) ctx.globalAlpha *= 0.3; bigPct(ctx, v, 562, 1160, t >= t92 ? t - t92 : t >= t71 ? t - t71 : 9, { size: 170, color: old ? C.mute : GOLD }); ctx.restore();
      text(ctx, 'of mandibular', 568, 1220, { size: 36, weight: 700, fam: F.text, color: C.ink }); text(ctx, 'first molars', 568, 1264, { size: 36, weight: 700, fam: F.text, color: C.ink });
      const M = Mw(), p = pv(M.cu(M.END + 0.5, 1.3)); tagIn(ctx, p[0], p[1], -60, 230, 'NEW BONE', sw(t, t71 + 0.2, tTh, 0.3), GOLD, 30);
    },
  };
  // ---- b3b: five large cards, +2 to +6, filling wider and lesion smaller from card to card; bracket over +3 to +6: no significant difference.
  const G5 = [[2, 30, 0.48, '48%'], [3, 35, 0.71, '71%'], [4, 40, 0.80, '80%'], [5, 45, 0.85, '85%'], [6, 50, 0.92, '92%']];
  const s3b = {
    id: 'five', t0: tTh - 0.2, t1: T.b4 + 0.25, accent: '#B8862A',
    draw(ctx, t) {
      mono(ctx, 'HEALED AT 1 YEAR', 64, 640, { size: 30, color: C.ink, alpha: prog(t, tTh, 0.3) });
      G5.forEach(([k, size, p, lab], i) => enter(ctx, t, tTh + i * 0.14, () => {
        const x = 60 + i * 194, cx = x + 92;
        cell(ctx, t, x, 664, 184, 440, { d: dOf(size) + 0.03 * (i - 1), gp: { d: dOf(size) + 0.03 * (i - 1) - 0.04 }, les: lesR(p), was: R0 }, { ppm: 70, dy: 0.42, key: i, du: 0.3, exposure: 0.86 });
        rrect(ctx, x + 10, 676, 84, 60, 12, { fill: rgba('#070A11', 0.86) }); disp(ctx, '+' + k, x + 52, 722, { size: 48, color: GOLD, align: 'center' });
        disp(ctx, lab, cx, 1186, { size: 76, align: 'center', track: -3 });
      }));
      const q = prog(t, tSt, 0.45, ease.out3);
      if (q > 0) { const x0 = 60 + 194 + 6, x1 = 60 + 4 * 194 + 178, y = 1218; ctx.save(); ctx.globalAlpha *= q; line(ctx, x0, y, lerp(x0, x1, q), y, { color: C.ink, width: 4, glow: 8 }); line(ctx, x0, y - 14, x0, y, { color: C.ink, width: 4 }); line(ctx, x1, y - 14, x1, y, { color: C.ink, width: 4, alpha: q > 0.95 ? 1 : 0 });
        const s = 'no significant difference', w = measure(ctx, s, { size: 44, weight: 800, fam: F.display, track: -1 }) + 48, bx = (x0 + x1) / 2 - w / 2; rrect(ctx, bx, 1236, w, 72, 14, { fill: rgba('#070A11', 0.92), stroke: rgba('#FFFFFF', 0.5), width: 2 }); disp(ctx, s, bx + 24, 1288, { size: 44, track: -1 }); ctx.restore(); }
    },
  };

  // ---- b4: cohorts, blue bone. London: 30 or smaller 86%, over 30 76%. Hiroshima: 50 or smaller better, 55 or larger worse.
  const t4L = at('b4', 'London') - 0.12, t4H = at('b4', 'Hiroshima') - 0.12, t4lg = at('b4', 'larger') - 0.08, t4w = at('b4', 'worse') - 0.1;
  const ROWS4 = [{ name: 'LONDON', sub: 'UNADJUSTED', y: 640, c: [{ lab: ['SIZE 30', 'OR SMALLER'], val: '86%', gp: 0.3, les: lesR(0.86) }, { lab: ['OVER', 'SIZE 30'], val: '76%', gp: 0.5, les: lesR(0.76), big: 1 }] },
    { name: 'HIROSHIMA', sub: 'FILLING SIZE', y: 978, c: [{ lab: ['SIZE 50', 'OR SMALLER'], val: 'better', gp: 0.52, les: 0.5 }, { lab: ['SIZE 55', 'OR LARGER'], val: 'worse', gp: 0.68, les: 1.45, big: 1 }] }];
  const s4 = {
    id: 'cohorts', t0: T.b4 - 0.25, t1: T.b5 + 0.25, accent: '#2A5FD0',
    draw(ctx, t) {
      const lg = prog(t, t4lg, 0.35, ease.out3), wq = ease.io2(inv(t4w - 0.1, t4w + 0.6, t));
      ROWS4.forEach((r, ri) => enter(ctx, t, ri ? t4H : T.b4 - 0.25, () => {
        const tw = measure(ctx, r.name, { size: 30, weight: 800, fam: F.mono, track: 3 }); mono(ctx, r.name, 64, r.y, { size: 30, weight: 800, color: BLUE }); mono(ctx, '· ' + r.sub, 64 + tw + 16, r.y, { size: 30 });
        r.c.forEach((c, i) => { const x = 60 + i * 490, y = r.y + 20, big = c.big ? lg : 0, gr = big * 8;
          ctx.save(); ctx.globalAlpha *= c.big ? 1 : 1 - 0.3 * lg;
          cell(ctx, t, x - gr, y - gr, 226 + 2 * gr, 268 + 2 * gr, { d: c.gp + 0.04, gp: { d: c.gp }, les: ri ? lerp(1.0, c.les, wq) + (c.big ? 0.03 * Math.sin(t * 3) : 0) : c.les, blue: 1 }, { ppm: 62, dy: 0.36, key: ri * 2 + i, du: 0.3, bg: '#0B1838', exposure: 0.95, stroke: c.big && lg > 0 ? rgba(GOLD, 0.9 * lg) : rgba('#9DBEFF', 0.3) });
          mono(ctx, c.lab[0], x + 246, y + 60, { size: 30, color: C.ink, track: 2 }); mono(ctx, c.lab[1], x + 246, y + 98, { size: 30, color: C.ink, track: 2 });
          const isNum = /%/.test(c.val), tv = isNum ? (ri ? t4H : Math.max(t4L, T.b4)) + 0.3 + i * 0.15 : t4w + (i ? 0 : 0.2);
          if (t >= tv) { if (isNum) bigPct(ctx, c.val.replace('%', ''), x + 244, y + 220, t - tv, { size: 112, color: c.big ? C.orange : C.ink }); else hud.numeral(ctx, c.val, x + 244, y + 204, t - tv, { size: 66, color: c.big ? C.orange : C.ink }); }
          ctx.restore(); });
      }));
    },
  };

  // ---- b5a: trials assign the size: the same narrow canal twice, +2 and +6, the files drop in.
  const t5a = at('b5', 'assign') - 0.06, t5s = at('b5', 'size') - 0.02, t5c = at('b5', 'cohorts') - 0.24, t5w = at('b5', 'wide') - 0.08, t5d = at('b5', 'damaged') - 0.04, t5b = at('b5', 'bigger') - 0.1, t5f = at('b5', 'file') - 0.06, t5wh = at('b5', 'which') - 0.06, t5p = at('b5', 'part') - 0.1;
  const drop5 = (t, size, a) => { const M = Mw(), q = ease.io2(inv(a, a + 0.5, t)); return { d: dOf(size) * inv(0.75, 0.95, q), file: q > 0 ? { size, u: lerp(-10, M.WL, q), rot: (t - a) * 2.5 } : null, les: R0 }; };
  const s5a = {
    id: 'assign', t0: T.b5 - 0.25, t1: t5c + 0.3, accent: '#B8862A',
    draw(ctx, t) {
      splitDraw(ctx, t, tt => drop5(tt, 30, t5s), tt => drop5(tt, 50, t5s + 0.14));
      clearHead(ctx); eraseBelow(ctx, 1290, 1340);
      [[68, '+2'], [612, '+6']].forEach(([x, v], i) => enter(ctx, t, t5a + i * 0.12, () => { panel(ctx, x, 1150, 400, 160, { accent: GOLD }); mono(ctx, 'TRIAL', x + 28, 1214, { size: 30, color: GOLD }); mono(ctx, 'ASSIGNED', x + 28, 1256, { size: 30, color: C.ink, track: 2 }); hud.numeral(ctx, v, x + 222, 1278, t - t5a - 0.12 - i * 0.12, { size: 124, color: GOLD }); }));
    },
  };
  // ---- b5b: cohorts: a canal that is already wide, a root end already resorbed (bays, foramen blown wide). The thin file rattles; a bigger one binds.
  const DMG = { d: 0.5, flare: 0.36, bays: true, blue: 1 };
  const st5 = t => { const f = fileTrip(t, 20, t5w + 0.1, t5b + 0.15, { rattle: 1 }), q = ease.io2(inv(t5b + 0.05, t5f + 0.2, t)), M = Mw(); return { ...DMG, les: R0 * 0.82, file: f || (q > 0 ? { size: 60, u: lerp(-10, M.WL - 0.55, q), rot: (t - t5b) * 2 } : null) }; };
  const s5b = {
    id: 'damaged', t0: t5c - 0.2, t1: t5wh + 0.3, accent: '#2A5FD0',
    draw(ctx, t) {
      const M = Mw(), z = inv(this.t0, this.t1, t);
      aimA(470, 900, lerp(150, 162, z), { az: lerp(0.1, -0.08, z) }, 0.9); drawM(ctx, t, st5, { exposure: 0.8 });
      clearHead(ctx); eraseBelow(ctx, 1290, 1340);
      const a = pv(M.cu(M.END - 2.3, 0.3)), b = pv(M.cu(M.END - 0.8, 0.62)), e = pv(M.cu(M.END + 0.1, 0));
      tagIn(ctx, a[0], a[1], 170, -70, 'ALREADY WIDE', sw(t, t5w, t5b, 0.25), C.ink, 30);
      tagIn(ctx, b[0], b[1], 150, 40, 'RESORPTION BAYS', sw(t, t5d, this.t1, 0.25), C.red, 30);
      tagIn(ctx, e[0], e[1], -130, 150, 'FORAMEN WIDE OPEN', sw(t, t5d + 0.25, this.t1, 0.25), C.red, 30);
      contacts(ctx, sw(t, t5f + 0.15, this.t1, 0.2), 1.0, 0.36);
      tagIn(ctx, a[0], a[1] - 20, 150, -150, 'BIGGER FILE', sw(t, t5b + 0.1, this.t1, 0.25), GOLD, 30);
    },
  };
  // ---- b5c: pull back: this is the "over 30" root beside an intact one. 86% and 76%. Part of the gap?
  const s5c = {
    id: 'gap', t0: t5wh - 0.2, t1: T.b6 + 0.25, accent: '#2A5FD0',
    draw(ctx, t) {
      [[60, 'SIZE 30 OR SMALLER', '86', { d: 0.34, gp: { d: 0.3 }, les: lesR(0.86), blue: 1 }, C.ink], [550, 'OVER 30', '76', { ...DMG, gp: { d: 0.46 }, les: lesR(0.76) }, C.orange]].forEach(([x, lab, v, s, col], i) => enter(ctx, t, t5wh + i * 0.15, () => {
        cell(ctx, t, x, 640, 470, 360, s, { ppm: 118, dy: 0.42, key: i, du: 0.5, bg: '#0B1838', exposure: 0.9, stroke: rgba('#9DBEFF', 0.3) });
        mono(ctx, lab, x + 6, 1046, { size: 30, color: C.ink }); bigPct(ctx, v, x + 2, 1168, t - t5wh - 0.25 - i * 0.15, { size: 124, color: col });
      }));
      enter(ctx, t, t5p, () => { const s = 'Part of the gap?', w = measure(ctx, s, { size: 62, weight: 800, fam: F.display, track: -1.5 }) + 64; panel(ctx, 540 - w / 2, 1204, w, 104, { accent: GOLD }); disp(ctx, s, 540 - w / 2 + 32, 1277, { size: 62, color: GOLD, glow: 12 }); });
    },
  };

  // ---- b6: six roots cut across. One size 30 file fits the round canal and is loose in the oval one. Rinse. Fill.
  const t6no = at('b6', 'sets') - 0.1, t6st = at('b6', 'standard') - 0.08, t6sz = at('b6', 'size') - 0.1, t6dp = at('b6', 'depends') - 0.12, t6ca = at('b6', 'canal') - 0.1, t6ir = at('b6', 'irrigation') - 0.12, t6ob = at('b6', 'obturation') - 0.12;
  const st6 = t => {
    const n = 6 * inv(T.b6 - 0.2, t6no - 0.5, t) + 0.6, RD = sxy(3), OV = sxy(4);
    const inq = ease.io2(inv(t6no, t6no + 0.5, t)), mv = ease.io2(inv(t6st, t6st + 0.45, t)), out = ease.io2(inv(t6dp, t6dp + 0.5, t)), hop = Math.sin(mv * PI) * 3.4, rat = mv > 0.98 ? 1 - out : 0;
    const file = t > t6no && out < 1 ? { x: lerp(RD[0], OV[0], mv) + 0.16 * rat * Math.sin(t * 9), y: lerp(RD[1], OV[1] - 0.3, mv) + 0.85 * rat * Math.sin(t * 6.3), z: lerp(9, -1.2, inq) + hop + out * 14, rot: t * 2 } : null;
    const nq = inv(t6ir, t6ob - 0.2, t), ni = clamp(Math.floor(nq * 6), 0, 5), fr = nq * 6 - ni, at6 = i => { const [x, y] = sxy(i), g = SLICES[ORDER[i]].gp[0]; return [x + g[0], y + g[1]]; }, A = at6(ni), Bn = at6(Math.min(5, ni + 1)), mq = ease.io2(inv(0.72, 1, fr));
    return { n, file, needle: nq > 0 && nq < 1 ? { x: lerp(A[0], Bn[0], mq), y: lerp(A[1], Bn[1], mq), z: -0.9 + 2.8 * (fr < 0.72 ? Math.pow(Math.cos((fr / 0.72) * PI), 2) : 1), f: fr > 0.2 && fr < 0.62 ? (fr - 0.2) / 0.42 : -1 } : null, wet: i => clamp((nq * 6 - i - 0.3) / 0.25), fill: i => clamp((t - t6ob - i * 0.07) / 0.4) };
  };
  const s6 = {
    id: 'tray', t0: T.b6 - 0.25, t1: T.b7 + 0.25, accent: '#1FA89C',
    draw(ctx, t) {
      const W = Tw(), z = inv(this.t0, this.t1, t), s = st6(t);
      st.aim(0, 0, 540, 800, lerp(32.5, 33.5, z), { az: lerp(0.08, -0.07, z), el: 0.02 });
      st.draw(ctx, W.rig, t, tt => W.set(st6(tt)), { ...JL(t), exposure: 0.7, bloom: 0.16 });
      fadeTop(ctx, 440, 530);
      W.set(s); const RD = sxy(3), OV = sxy(4), a = pv(W.P(RD[0] + 0.6, RD[1] - 1.2, 0)), b = pv(W.P(OV[0] + 0.9, OV[1] - 1.6, 0));
      tagIn(ctx, a[0], a[1], 60, 150, 'SIZE 30 · FITS', sw(t, t6no + 0.45, t6st + 0.1, 0.2), GREEN, 30);
      tagIn(ctx, b[0], b[1], 60, 150, 'SIZE 30 · LOOSE', sw(t, t6st + 0.45, t6dp + 0.2, 0.2), C.red, 30);
      // what it depends on
      mono(ctx, 'IT DEPENDS ON', 64, 1166, { size: 30, color: C.ink, alpha: prog(t, t6dp, 0.3) });
      [['Canal', t6ca], ['Irrigation', t6ir], ['Obturation', t6ob]].forEach(([s2, tv], i) => enter(ctx, t, t6dp + 0.1 + i * 0.1, () => { const x = 60 + i * 294, on = prog(t, tv, 0.3); rrect(ctx, x, 1188, 280, 106, 16, { fill: rgba('#0A1020', 0.92), stroke: rgba(on > 0 ? C.teal : '#FFFFFF', on > 0 ? 0.9 : 0.16), width: on > 0 ? 3 : 2 }); if (on > 0) glow(ctx, x + 140, 1241, 150, C.teal, 0.12 * on); disp(ctx, s2, x + 140, 1258, { size: 48, align: 'center', color: on > 0 ? C.teal : C.mute, track: -1, glow: on > 0 ? 10 : 0 }); }));
    },
  };

  // ---- b7 + first half of b8: the molar, its root tip; files 20 (binds), 25, 30, 35 = +1, +2, +3. Then 40 = +4: unproven, lesion unchanged.
  const t7z = at('b7', 'small') - 0.2, t7k = [at('b7', 'trials') - 0.05, at('b7', 'point') - 0.02, at('b7', 'about') - 0.04, at('b7', 'sizes') - 0.2], t7s = at('b7', 'sizes') + 0.06, t7f = at('b7', 'first') - 0.1, t7b = at('b7', 'binds') - 0.05;
  const t8p = at('b8', 'Past') + 0.1, t8e = at('b8', 'extra') - 0.08, t8u = at('b8', 'healing') - 0.1, t8x = at('b8', 'in') - 0.02;
  const TR7 = [...t7k.map((a, i) => [a, (t7k[i + 1] ?? t7b + 0.45) + 0.05]), [t8e, t8u + 0.9]];
  const st7 = t => { let f = null, d = 0; TR7.forEach(([a, b], i) => { f = f || fileTrip(t, RACK[i], a, b); d = Math.max(d, dOf(RACK[i]) * inv(a + (b - a) * 0.38, a + (b - a) * 0.5, t)); }); return { d, file: f, les: R0, lesD: 0.85 }; };
  const s7 = {
    id: 'three', t0: T.b7 - 0.25, t1: t8x + 0.3, accent: '#1FA89C',
    draw(ctx, t) {
      const M = Mw(), R = Rw(), z = ease.io3(inv(t7z - 0.5, t7z + 0.35, t)), n = t > t8p ? 5 : 4, inUse = i => trip(t, TR7[i][0], TR7[i][1]);
      const aim7 = () => wideAim(z, t, 800, 31, 250, 850, 104);
      sideFade(ctx, lerp(1300, 545, z), 90, c => { aim7(); drawM(c, t, st7); }); fadeTop(ctx, 470, 600); eraseBelow(ctx, 1290, 1340);
      aim7(); const les = pv(M.cu(M.END + 1.0, 0.4));
      if (z < 0.5) { const c = pv(M.lp(3.6, 6.6)); tagIn(ctx, c[0], c[1], 40, -60, 'INFECTED LOWER MOLAR', sw(t, at('b7', 'infected') - 0.1, t7z - 0.3, 0.25), C.ink, 30); tagIn(ctx, les[0], les[1], -110, -70, 'LESION', sw(t, T.b7 + 0.2, t7z - 0.3, 0.3), C.red, 30); }
      contacts(ctx, sw(t, t7k[0] + 0.3, t7k[1], 0.15) + sw(t, t7f, t7b + 0.6, 0.2), 0.25, 0.12);
      // the rack
      const rq = prog(t, t7z + 0.1, 0.5, ease.out3), up = (i, tt) => 1.6 * trip(tt, TR7[i][0], TR7[i][1]) + (i === 4 ? 16 * (1 - ease.out3(inv(t8p, t8p + 0.5, tt))) : 0);
      if (rq > 0) { ctx.save(); ctx.globalAlpha *= rq;
        rackAim(); const col = i => st.project(i * PITCH, 0, 0)[0], gq = prog(t, t7s, 0.4, ease.out3);
        if (gq > 0) { const x = col(3); rrect(ctx, x - 44, 576, 88, 736, 16, { fill: rgba(GREEN, 0.1 * gq), stroke: rgba(GREEN, 0.95 * gq), width: 4 }); glow(ctx, x, 950, 260, GREEN, 0.12 * gq); }
        { const fq = sw(t, t7f, T.b8, 0.25); if (fq > 0) rrect(ctx, col(0) - 42, 580, 84, 728, 16, { stroke: rgba(GOLD, 0.9 * fq), width: 3 }); }
        for (let i = 0; i < n; i++) { const u = inUse(i); if (u > 0) glow(ctx, col(i), 900, 190, GOLD, 0.16 * u); }
        st.draw(ctx, R.rig, t, tt => R.set(n, i => up(i, tt), tt * 0.4), { ...TL, bloom: 0.22 });
        const labs = ['binds', '+1', '+2', '+3', '+4'];
        for (let i = 0; i < n; i++) { const x = col(i), a = prog(t, i < 4 ? TR7[i][0] + 0.25 : t8p + 0.3, 0.3), ly = 626 - Math.min(up(i, t), 2) * 17; mono(ctx, String(RACK[i]), x, 1300, { size: 30, align: 'center', color: C.ink, alpha: i < 4 ? 1 : prog(t, t8p + 0.2, 0.3) });
          if (i === 0) text(ctx, 'binds', x + 2, ly, { size: 30, weight: 800, fam: F.display, align: 'center', color: GOLD, alpha: a, track: -0.5 }); else disp(ctx, labs[i], x, ly, { size: 46, align: 'center', color: i === 3 ? GREEN : i === 4 ? C.orange : C.ink, alpha: a, track: -1.5 }); }
        ctx.restore(); }
      // the number that matters
      if (t < t8p + 0.3) enter(ctx, t, t7s - 0.15, () => { ctx.globalAlpha *= 1 - prog(t, t8p - 0.1, 0.35); panel(ctx, 60, 1090, 440, 200, { accent: GREEN }); hud.numeral(ctx, '+3', 84, 1250, t - t7s, { size: 150, color: GREEN }); text(ctx, 'sizes past', 290, 1188, { size: 34, weight: 700, fam: F.text, color: C.ink }); text(ctx, 'the first file', 290, 1228, { size: 34, weight: 700, fam: F.text, color: C.ink }); text(ctx, 'that binds', 290, 1268, { size: 34, weight: 700, fam: F.text, color: C.ink }); });
      // +4: unproven, the lesion does not change
      { const q = prog(t, t8u, 0.3, ease.outBack); if (q > 0) { ctx.save(); ctx.globalAlpha *= clamp(q * 2); const s = 'UNPROVEN', wd = measure(ctx, s, { size: 34, weight: 800, fam: F.mono, track: 3 }) + 40; rrect(ctx, 1012 - wd, 1104, wd, 66, 10, { fill: rgba('#170A0C', 0.95), stroke: C.orange, width: 3 }); mono(ctx, s, 1012 - wd + 20, 1149, { size: 34, weight: 800, color: C.orange }); ctx.restore(); } }
      tagIn(ctx, les[0], les[1], 30, 150, 'NO CHANGE', sw(t, t8u + 0.2, this.t1, 0.25), C.red, 30);
    },
  };

  // ---- b8b: extracted molars (lab). The molar leaves its bone: two dark sockets, the septum between them.
  const t8l = at('b8', 'extracted') - 0.12, t8cut = t8l + 1.0, t8bg = at('b8', 'bigger') - 0.06, t8th = at('b8', 'thinned') - 0.02, t8d = at('b8', 'dentin') - 0.06;
  const s8a = {
    id: 'lift', t0: t8x - 0.2, t1: t8cut + 0.25, accent: '#1FA89C',
    draw(ctx, t) {
      const M = Mw(), lift = 13.5 * ease.io2(inv(t8l - 0.15, t8l + 0.55, t)), k = lift / 13.5, w = M.lp(0, 0);
      st.aim(w.x, w.y, 540, lerp(800, 940, k), lerp(31, 29, k), { az: lerp(0.1, -0.04, k), el: 0.04 });
      drawM(ctx, t, () => ({ lift, d: dOf(35), les: R0, lesD: 0.85 })); fadeTop(ctx, 500, 610); eraseBelow(ctx, 1290, 1340);
      hud.badge(ctx, 64, 620, 'lab', { t, t0: t8l });
      const sp = pv(M.jaw.pt(2.5, -7.5, 0.2)); tagIn(ctx, sp[0], sp[1], 120, 150, 'EMPTY SOCKETS', sw(t, t8l + 0.4, this.t1, 0.2), C.ink, 30);
    },
  };
  // ---- b8c: the mesial root below the furcation, in section and to scale: the wall facing the furcation is 1 mm, then 0.6 mm.
  const stW = t => ({ k: ease.io2(inv(t8th, t8d + 0.1, t)), file: t > t8bg + 0.1 && t < t8d + 0.5 ? { u: lerp(-5, 24, trip(t, t8bg + 0.1, t8d + 0.5)), rot: (t - t8bg) * 5 } : null });
  const s8b = {
    id: 'dentin', cut: true, t0: t8cut - 0.25, t1: T.b9 + 0.25, accent: '#1FA89C',
    draw(ctx, t) {
      const W = Ww(), M = Mw(), z = inv(this.t0, this.t1, t), ppm = lerp(128, 138, z), k = stW(t).k;
      const aimW = () => st.aim(0.5, 0, 540, 930, ppm, { az: lerp(0.09, -0.06, z), el: 0.04 });
      aimW(); st.draw(ctx, W.rig, t, tt => W.set(stW(tt)), { ...JL(t), bloom: 0.2 }); clearHead(ctx); eraseBelow(ctx, 1290, 1340);
      hud.badge(ctx, 64, 620, 'lab', { t, t0: t8l });
      // locator: the extracted molar, the spot marked
      enter(ctx, t, this.t0 + 0.15, () => { const X = 800, Y = 596, Wd = 220, Hd = 240; rrect(ctx, X, Y, Wd, Hd, 16, { fill: '#070B16' });
        clipTo(ctx, X + 2, Y + 2, Wd - 4, Hd - 4, () => { M.lift(26); const c = M.lp(0, -3.3); st.aim(c.x, c.y, X + Wd / 2, Y + Hd / 2, 10.4, { az: 0, el: 0.03 }); st.draw(ctx, M.rig, t + 0.002, () => M.set({ lift: 26, d: dOf(35) }), { ...JL(t), exposure: 0.86, bloom: 0.08 });
          const m = pv(M.lp(-1.15, -5.2, 1.6)); rrect(ctx, m[0] - 19, m[1] - 17, 38, 34, 6, { stroke: GOLD, width: 4 }); glow(ctx, m[0], m[1], 40, GOLD, 0.3); M.lift(0); }, 14);
        rrect(ctx, X, Y, Wd, Hd, 16, { stroke: rgba('#FFFFFF', 0.3), width: 2 }); });
      aimW();
      // the wall, to scale: from the canal's edge to the root surface facing the furcation
      const a = st.project(WA.fE(0, k), 0, 0.3), b = st.project(WA.xF(0), 0, 0.3), q = prog(t, t8bg - 0.05, 0.35, ease.out3);
      if (q > 0) { ctx.save(); ctx.globalAlpha *= q; const ex = lerp(a[0], b[0], q), ey = lerp(a[1], b[1], q);
        line(ctx, a[0], a[1], ex, ey, { color: GOLD, width: 7, glow: 16 }); line(ctx, a[0], a[1] - 36, a[0], a[1] + 36, { color: GOLD, width: 5, glow: 8 }); line(ctx, ex, ey - 36, ex, ey + 36, { color: GOLD, width: 5, glow: 8 }); ctx.restore(); }
      const f = st.project(1.9, WA.roof - 0.04, 0.2); tagIn(ctx, f[0], f[1], 40, 120, 'FURCATION', sw(t, this.t0 + 0.3, this.t1, 0.3), C.ink, 30);
      const cn = st.project((WA.mE(1.6) + WA.fE(1.6, k)) / 2, 1.6, 0.2); tagIn(ctx, cn[0], cn[1], -120, 90, 'CANAL', sw(t, this.t0 + 0.3, t8th, 0.3), C.ink, 30);
      // scale bar
      { const al = prog(t, this.t0 + 0.4, 0.3), x0 = 800, x1 = 800 + ppm, y = 1268; if (al > 0) { ctx.save(); ctx.globalAlpha *= al; line(ctx, x0, y, x1, y, { color: C.ink, width: 4 }); line(ctx, x0, y - 12, x0, y + 12, { color: C.ink, width: 4 }); line(ctx, x1, y - 12, x1, y + 12, { color: C.ink, width: 4 }); mono(ctx, 'SCALE 1 mm', x0 - 2, y - 26, { size: 30, color: C.ink, track: 0 }); ctx.restore(); } }
      enter(ctx, t, t8bg - 0.15, () => {
        panel(ctx, 60, 1080, 700, 220, { accent: GOLD }); mono(ctx, 'THINNEST WALL · LAB', 88, 1130, { size: 30, color: C.ink });
        const thin = t >= t8d; hud.numeral(ctx, '1', 86, 1264, t - t8bg, { size: 132, color: thin ? C.mute : GOLD }); text(ctx, 'mm', 152, 1264, { size: 54, weight: 800, fam: F.display, color: thin ? C.mute : GOLD, alpha: clamp((t - t8bg) * 5) });
        if (thin) { kit.arrow(ctx, 268, 1222, 336, 1222, { color: C.ink, width: 5, head: 16, p: prog(t, t8d - 0.1, 0.25) }); hud.numeral(ctx, '0.6', 372, 1264, t - t8d, { size: 132, color: C.orange }); text(ctx, 'mm', 372 + measure(ctx, '0.6', { size: 132, weight: 800, fam: F.display, track: -4.6 }) + 12, 1264, { size: 54, weight: 800, fam: F.display, color: C.orange, alpha: clamp((t - t8d) * 5) }); }
      });
    },
  };

  // ---- b9: the +4 file (black handle, 40) is held over the access opening. Reason? Canal, irrigation, obturation. Only on "name" does it go down.
  const t9g = at('b9', 'go') - 0.06, t9o = at('b9', 'only') - 0.08, t9f = at('b9', 'for') - 0.05, t9r = at('b9', 'reason') - 0.16, t9n = at('b9', 'name') - 0.06;
  const q9 = t => ease.io2(inv(t9n, t9n + 1.05, t));
  const st9 = t => { const M = Mw(), q = q9(t); return { d: Math.max(dOf(35), dOf(40) * inv(0.85, 1, q)), les: R0, lesD: 0.85, f9: (() => { const u = lerp(-M.L1 - 0.5 + 0.22 * Math.sin(t * 2.4) * (1 - q), M.WL, q), tilt = u <= 0 ? lerp(0.94, 1.15, clamp(-u / M.L1)) + 0.03 * Math.sin(t * 1.7) * (1 - q) : Math.acos(Math.min(1, 19 / (32 - u))); return { u, tilt, rot: t * 0.8 + q * 7 }; })() }; };
  const s9 = {
    id: 'reason', t0: T.b9 - 0.25, t1: K.duration, accent: '#B8862A',
    draw(ctx, t) {
      const M = Mw(), Y = Yw(), z = inv(this.t0, this.t1, t), p = M.lp(0, 0), q = q9(t);
      const aim9 = () => st.aim(p.x, p.y, 250, lerp(1215, 1040, q), 30, { az: 0.06 * Math.sin(t * 0.5) + 0.04, el: 0.03 });
      sideFade(ctx, 500, 70, c => { aim9(); drawM(c, t, st9); });
      fadeTop(ctx, 452, 540); eraseBelow(ctx, 1240, 1330);
      aim9(); M.set(st9(t)); const hd = pv(M.f9.at('handle')); tagIn(ctx, hd[0] + 30, hd[1] + 10, 50, 70, '40 · +4', sw(t, T.b9 + 0.1, t9n + 0.2, 0.25), C.orange, 30);
      enter(ctx, t, T.b9 - 0.1, () => {
        panel(ctx, 500, 600, 430, 700, { accent: GOLD }); disp(ctx, 'Reason?', 532, 690, { size: 84, color: GOLD, track: -2.5, glow: 10 + 14 * sw(t, t9r, t9r + 0.6, 0.2) });
        const rows = [['Canal', t9g, 768], ['Irrigation', t9o, 975], ['Obturation', t9f, 1122]];
        ctx.save(); ctx.beginPath(); ctx.rect(504, 700, 422, 596); ctx.clip();
        st.aim(0, 0, 715, 872, 30, { az: -0.06, el: 0.04 }); st.draw(ctx, Y.rig, t, tt => Y.set(tt, i => ease.out3(inv(rows[i][1], rows[i][1] + 0.4, tt))), { ...JL(t), exposure: 0.8, bloom: 0.2 });
        ctx.restore();
        rows.forEach(([s, tv, y]) => disp(ctx, s, 536, y, { size: 46, track: -1, alpha: prog(t, tv, 0.3) }));
      });
    },
  };

  // ══════════════════════════════════════════════════════════════ cover: two root tips, same wide filling. Trial healed, cohorts not.
  const cover = {
    t: 1.0, clean: true, text: { plate: false, pillColor: C.teal, y: 1270, size: 136, lines: ['Bigger apex,', 'better healing?'], subY: 1560 },
    draw(ctx) {
      { const g = ctx.createRadialGradient(540, 640, 60, 540, 640, 1200); g.addColorStop(0, '#12224A'); g.addColorStop(0.55, '#0A1226'); g.addColorStop(1, '#05070B'); ctx.fillStyle = g; ctx.fillRect(0, 0, OW, 1920); }
      const off = new OffscreenCanvas(OW, 1920), c = off.getContext('2d');
      splitDraw(c, 1, () => ({ ...WIDE, les: 0, was: R0 }), () => ({ ...WIDE, les: R0, blue: 1 }), 100, 520);
      fadeTop(c, 250, 380); eraseBelow(c, 960, 1060); ctx.drawImage(off, 0, 0);
      plate2(ctx, 9, 68, 'Trial', '#FFD23F', 0, true, 0, 850, '#4ADE80'); plate2(ctx, 9, 612, 'Cohorts', BLUE, 0, false, 0, 850);
    },
  };

  return {
    scenes: [s1a, s1b, s2, s3a, s3b, s4, s5a, s5b, s5c, s6, s7, s8a, s8b, s9], cover,
    chrome: { chapters: { b2: 'RANDOMIZED TRIAL', b3: 'RANDOMIZED TRIAL', b4: 'COHORT STUDIES' } },
  };
}
