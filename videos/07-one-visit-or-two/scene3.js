// Necrotic tooth: one visit or two?  kit3 version (dark stage, lit 3D objects, instrument panels).
// Gold always means one visit, blue two or more. Gutta-percha salmon, calcium hydroxide white, temporary mauve.
// Worlds (each built on first use):
//   pair   two necrotic lower molars cut open in one block of bone, a lesion at every root tip (b1, b2, b6, b9, cover)
//   canal  one canal in section, magnified: dentin walls with tubules and side tunnels, purple bacteria, paste (b3, b5)
//   tubes  a rack with two culture tubes of amber broth (b3)
//   dam    a clamped lower molar from above under rubber dam: needle, gutta-percha, filling (b7)
//   film   the periapical film of the asymptomatic lesion (b7), 2D
export function build({ K, at, beats, kit }) {
  const { C, F, TAU, OW, clamp, lerp, inv, ease, prog, rgba, THREE, mulberry32 } = kit;
  const { text, panel, rrect, line, glow, tag, sw, fadeTop, measure, circle } = kit;
  const [teeth, tissue, tools, hud] = kit.need('teeth', 'tissue', 'tools', 'hud');
  const st = kit.stage(), B = K.B, PI = Math.PI, GOLD = C.yellow, BLUE = '#4C9BFF', PURPLE = '#A56BF0', CAOH = '#F4F1E8', MAUVE = '#B79AC8', CORE = '#F3EEDF';
  if (st.renderer) st.renderer.localClippingEnabled = true;
  const TL = { ...tissue.LIGHTS }, ML = { ...kit.LIGHT.metal };
  const JL = (t, o = {}) => ({ ...TL, exposure: 0.74, envIntensity: 0.62, key: 0.62, rim: 1.5, envAngle: 0.9 + 0.55 * Math.sin(t * 0.7) + 0.05 * t, ...o });
  const lazy = f => { let v; return () => (v ??= f()); };
  const mono = (ctx, s, x, y, o = {}) => text(ctx, s, x, y, { size: 30, weight: 700, fam: F.mono, color: C.mute, track: 3, ...o });
  const eraseBelow = (ctx, y0, y1) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'destination-out'; const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); ctx.fillStyle = g; ctx.fillRect(0, y0, OW, 1920 - y0); ctx.restore(); };
  const trip = (t, a, b) => { const d = b - a; return Math.min(ease.io2(inv(a, a + d * 0.4, t)), 1 - ease.io2(inv(b - d * 0.4, b, t))); };
  const pv = v => st.project(v.x, v.y, v.z);
  const tagIn = (ctx, x, y, dx, dy, str, p, color, size = 30) => { const w = measure(ctx, str, { size, weight: 800, fam: F.mono, track: 3 }) + size * 1.2; let bx = x + dx; if (dx < 0) bx = clamp(bx, 60 + w, 1020); else bx = clamp(bx, 60, 1020 - w); tag(ctx, x, y, bx - x, dy, str, p, color, size); };
  const enter = (ctx, t, t0, fn, dur = 0.5) => { const p = prog(t, t0, dur, ease.out3); if (p <= 0) return; ctx.save(); ctx.globalAlpha *= p; ctx.translate(0, (1 - p) * 26); fn(p); ctx.restore(); };
  const half = (ctx, side, fn) => { ctx.save(); ctx.beginPath(); if (side < 0) ctx.rect(0, 0, 536, 1920); else ctx.rect(544, 0, 536, 1920); ctx.clip(); fn(); ctx.restore(); };
  const clearHead = (ctx, two) => fadeTop(ctx, two === 3 ? 590 : two ? 556 : 456, two === 3 ? 700 : two ? 670 : 590);   // 1 line | 2 lines | 2 lines under a kicker
  const boxTag = (ctx, x, y, str, p, col, px, py) => { if (p <= 0) return; const w = measure(ctx, str, { size: 30, weight: 700, fam: F.mono, track: 3 }) + 36; ctx.save(); ctx.globalAlpha *= clamp(p); line(ctx, px, py, x + w / 2, y, { color: rgba(col, 0.8), width: 2 }); circle(ctx, px, py, 7, { fill: col }); rrect(ctx, x, y, w, 52, 8, { fill: rgba('#070A11', 0.92), stroke: col, width: 2 }); mono(ctx, str, x + 18, y + 37, { color: col }); ctx.restore(); };
  const OUT = -40;
  // a filled label plate: bold words on a dark box with a coloured edge (the "1 visit" / "2 visits" marks)
  const plate = (ctx, str, cx, y, col, p = 1, size = 44) => { if (p <= 0) return; const w = measure(ctx, str, { size, weight: 800, fam: F.display, track: -1 }) + size * 1.1, h = size * 1.6, k = ease.outBack(clamp(p)); ctx.save(); ctx.globalAlpha *= clamp(p * 3); ctx.translate(cx, y); ctx.scale(k, k); rrect(ctx, -w / 2, -h / 2, w, h, 14, { fill: rgba('#070A11', 0.92), stroke: col, width: 3, shadow: 22, shadowColor: rgba(col, 0.45) }); text(ctx, str, 0, size * 0.35, { size, weight: 800, fam: F.display, color: col, align: 'center', track: -1 }); ctx.restore(); };
  const check = (ctx, x, y, r, p, col = GOLD) => { if (p <= 0) return; const k = ease.outBack(clamp(p)); ctx.save(); ctx.globalAlpha *= clamp(p * 3); ctx.translate(x, y); ctx.scale(k, k); circle(ctx, 0, 0, r, { fill: rgba('#070A11', 0.92), stroke: col, width: 5, glow: 22, glowColor: col }); ctx.strokeStyle = col; ctx.lineWidth = r * 0.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-r * 0.42, 0.02 * r); ctx.lineTo(-r * 0.1, r * 0.34); ctx.lineTo(r * 0.46, -r * 0.32); ctx.stroke(); ctx.restore(); };
  const polish = (jaw, list) => {
    const fm = jaw.face.material; fm.clearcoat = 0.6; fm.clearcoatRoughness = 0.2; fm.envMapIntensity = 0.85; fm.color.setScalar(0.8);
    for (const h of list) {
      const cm = h.parts.cap.material; cm.clearcoat = 0.65; cm.clearcoatRoughness = 0.14; cm.envMapIntensity = 0.85; cm.color.setScalar(0.9);
      const u = h.parts.body.material.userData.u; if (u && u.uDen) { u.uDen.value.set('#5E4A30'); u.uEnCut.value.set('#8D8672'); }
      for (const k of Object.keys(h.parts)) if (/^wall/.test(k)) { const m = h.parts[k].material; m.color.set('#4A3824'); m.roughness = 0.5; m.clearcoat = 0.5; m.clearcoatRoughness = 0.3; m.envMapIntensity = 1.0; }
    }
  };

  // ══════════════════════════════════════════════════════════════ world: the pair of necrotic molars
  // Each tooth exists twice in the same place: "open" (empty shaped canals, open access: filled by tools) and "done"
  // (root filling and access restoration in the section). A state shows one of the two.
  const Aw = lazy(() => {
    const rig = st.rig('pair'), SH = { size: 0.45, taper: 0.07 };
    const mkOpen = () => teeth.mandMolar(rig, { view: 'cut', canals: 'shaped', access: { size: 0.72 }, restoration: false, pulp: false, shaped: SH, capRes: 64 });
    const mkDone = rest => teeth.mandMolar(rig, { view: 'cut', canals: 'filled', access: { size: 0.72 }, restoration: rest, pulp: false, shaped: SH, fill: { short: 0.7 }, capRes: 64 });
    const open = [mkOpen(), mkOpen()];
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: 22, pad: 6.5, pxmm: 60, teeth: tissue.row([{ ext: open[0] }, { ext: open[1] }]) });
    const done = [mkDone('composite'), mkDone('temp')];
    polish(jaw, [...open, ...done]);
    done.forEach((d, i) => { const o = open[i].group; o.parent.add(d.group); d.group.position.copy(o.position); d.group.quaternion.copy(o.quaternion); d.group.scale.copy(o.scale); d.set({ gp: 1 }); });
    // the access restorations: a warm white core (left) and a mauve temporary (right): recolour the painted section and the solid
    const hx = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const recolour = (d, from, to) => { const tex = d.parts.cap.material.map, px = tex.image.data, src = hx(from), dst = hx(to);
      for (let k = 0; k < px.length; k += 4) if (Math.abs(px[k] - src[0]) + Math.abs(px[k + 1] - src[1]) + Math.abs(px[k + 2] - src[2]) < 16) { px[k] = dst[0]; px[k + 1] = dst[1]; px[k + 2] = dst[2]; }
      tex.needsUpdate = true; if (d.parts.restoration) { const m = d.parts.restoration.material = d.parts.restoration.material.clone(); m.color.set(to); m.envMapIntensity = 0.3; m.roughness = 0.55; m.clearcoat = 0.25; if ('transmission' in m) m.transmission = 0; m.transparent = false; m.opacity = 1; } };
    recolour(done[0], teeth.colors.composite, CORE); recolour(done[1], teeth.colors.temp, MAUVE);
    const gpMat = done.map(d => Object.keys(d.parts).filter(k => /^gp/.test(k)).map(k => d.parts[k].material));
    const gpCol = new THREE.Color(gpMat[0][0].color), caCol = new THREE.Color('#F2EEE2');
    // the paper point's path: the canal, then out of the orifice it straightens and leaves through the access
    const ppPath = c => { const p0 = c.at(0), sg = p0.nx * -p0.ty + p0.ny * p0.tx > 0 ? 1 : -1, xa = p0.x * 0.22, sm = v => v * v * (3 - 2 * v);
      const P = s => { const k = sm(clamp(s / 5)); return [lerp(p0.x, xa, k), p0.y + s * 0.97]; };
      return { at(u) { if (u >= 0) return c.at(u); const a = P(-u), b = P(-u + 0.05), l = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = -(b[0] - a[0]) / l, ty = -(b[1] - a[1]) / l; return { x: a[0], y: a[1], tx, ty, nx: -ty * sg, ny: tx * sg }; } }; };
    const kit1 = h => h.canals.map(c => {
      const g = h.group, rad = u => c.radius(Math.max(0, u)), END = c.uEnd, pos = [0, 0, c.z];
      return { c, END, WL: c.uWL,
        gp: tools.fill(null, { parent: g, path: c, radius: rad, uA: END - 1.2, uB: END - 0.7, material: 'gp', endA: 'flat', endB: 'dome', pos }),
        ca: tools.fill(null, { parent: g, path: c, radius: rad, uA: END - 1.2, uB: END - 0.7, material: 'caoh', endA: 'rough', endB: 'dome', pos }),
        water: tools.canalLiquid(null, { parent: g, path: c, radius: rad, uApex: END - 0.1, level: 2, liquid: 'water', pos }),
        pp: tools.paperPoint(null, { parent: g, path: ppPath(c), uTip: OUT, size: 42, taper: 0.062, len: 34, pos: [0, 0, c.z + 0.05] }) };
    });
    const T = open.map(kit1);
    // a lesion = a dark soft void with a red rim (and a hot red halo when it flares)
    const les = [0, 1].map(i => [0, 1].map(r => { const o = { tooth: i, root: r, size: 0, style: 'void', seed: 3 + i * 2 + r };
      const hot = tissue.lesion(rig, jaw, { ...o, color: '#FF3B28', soft: 0.9 }); hot.mesh.material.emissive = new THREE.Color('#FF2A18'); hot.mesh.material.emissiveIntensity = 1.2;
      return { hot, rim: tissue.lesion(rig, jaw, { ...o, color: '#C23A44', soft: 0.5 }), core: tissue.lesion(rig, jaw, { ...o, color: '#1A080C', soft: 0.35 }) }; }));
    // rubber dam: one opaque blue sheet at the necks, just above the gingiva, rising toward the frame behind; the crowns come through it.
    // a steel clamp on each tooth: jaws on the facial (at the cut) and lingual side of the neck, the bow round the outer side.
    const damG = new THREE.Group(); rig.add(damG);
    { const zc = jaw.pt(0, 0, 0).z, bx = jaw.box, DZ = 18;
      const sheet = new THREE.Mesh(new THREE.BoxGeometry(bx.x1 - bx.x0 + 40, 0.42, DZ, 60, 1, 14), new THREE.MeshPhysicalMaterial({ color: '#1C58CC', roughness: 0.62, clearcoat: 0.15, clearcoatRoughness: 0.5, envMapIntensity: 0.22 }));
      const P = sheet.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), back = (DZ / 2 - z); P.setY(i, P.getY(i) + 0.13 * back + 0.22 * Math.sin(x * 0.36 + z * 0.3) * Math.min(1, back / 6)); } sheet.geometry.computeVertexNormals();
      const c0 = jaw.pt(0, 1.95, 0); sheet.position.set(c0.x, c0.y, zc - DZ / 2 - 0.12); damG.add(sheet);
      open.forEach((h, i) => { const p = h.pt([0, 1.75, 0]); tools.clamp3(null, { parent: damG, pos: [p.x, p.y, zc - 2.3], rot: [0, i ? 0 : PI, 0], width: 5.4, env: 1.9 }); });
    }
    // per tooth s: { gp, ca: 0..1 canal fill from the apex (tools), done: true (section with root filling and restoration), white: true (the done filling is
    //   calcium hydroxide), water: u of the meniscus | null, tip: u of the paper point's tip (distal canal), wet: mm, les: [mm, mm], fl: 0..1 flare }
    const set1 = (i, s = {}) => {
      const dn = !!s.done; open[i].group.visible = !dn; done[i].group.visible = dn;
      if (dn) for (const m of gpMat[i]) m.color.copy(s.white ? caCol : gpCol);
      T[i].forEach((k, j) => {
        const a = clamp(s.gp || 0), b = clamp(s.ca || 0), top = 0.5;
        k.gp.group.visible = a > 0.01; if (a > 0.01) k.gp.update({ uA: lerp(k.END - 1.0, top, a) });
        k.ca.group.visible = b > 0.01 && a < 0.97; if (k.ca.group.visible) k.ca.update({ uA: lerp(k.END - 1.0, top, b), uB: a > 0.01 ? lerp(k.END - 1.0, top, a) + 0.05 : k.END - 0.7 });
        k.water.group.visible = s.water != null && s.water < k.END - 0.25; if (k.water.group.visible) k.water.update({ level: s.water });
        k.pp.group.visible = j === 1 && s.tip != null && s.tip > OUT + 1; if (k.pp.group.visible) { k.pp.update({ uTip: s.tip, wet: s.wet || 0 }); }
      });
      [0, 1].forEach(r => { const L = s.les ? s.les[r] : 0, f = s.fl || 0, q = les[i][r]; q.hot.update({ size: L > 0 && f > 0.01 ? L + 0.5 + 1.25 * f : 0 }); q.rim.update({ size: L > 0 ? L + 0.45 + 0.15 * f : 0 }); q.core.update({ size: L }); });
    };
    const set = (s = {}) => { damG.visible = !!s.dam; set1(0, s.L); set1(1, s.R); };
    const lp = (i, x, y, z = 0) => open[i].pt([x, y, z]);
    const apex = (i, r) => { const c = open[i].canals[r], p = c.at(c.uEnd); return lp(i, p.x, p.y, 0); };
    return { rig, jaw, open, done, T, les, set, lp, apex, tipU: (i, d) => lerp(OUT, T[i][1].WL, d), X: open.map(h => h.pt([0, 0, 0]).x) };
  });
  const aimW = (v, sx, sy, ppm, o) => st.aim(v.x, v.y, sx, sy, ppm, o);

  // ══════════════════════════════════════════════════════════════ world: one canal in section, magnified (schematic scale)
  const CR = 1.4, CHh = 22, BWd = 11, SLOPE = 0.1;
  // dentinal tubules on the cut face, drawn about 3-4 bacteria wide: { sg: side, y: at the canal wall, w: width at the wall, col: colonised, ph }
  const TUBS = []; { const COL = { '1': [3.1, 1.6, 0.1, -1.4], '-1': [-0.65, -2.15] };
    for (const sg of [-1, 1]) for (let k = 0; k < 15; k++) { const y = (sg > 0 ? -10.4 : -11.15) + k * 1.5, col = COL[sg].some(v => Math.abs(v - y) < 0.05), wide = sg < 0 && Math.abs(y + 2.15) < 0.05; TUBS.push({ sg, y, w: wide ? 0.95 : 0.5 + 0.1 * ((k * 37) % 5) / 4, col, wide, ph: k * 1.7 + (sg > 0 ? 0 : 2) }); } }
  const tubY = (q, d) => q.y - SLOPE * d + 0.1 * Math.sin(d * 0.85 + q.ph) * Math.min(1, d / 1.5), tubW = (q, d) => q.w * (1 - 0.3 * Math.min(1, d / BWd));
  const Ww = lazy(() => {
    const rig = st.rig('canal'), PX = 100, W = BWd * PX, H = CHh * PX;
    const paint = (sgn, relief) => {
      const cv = new OffscreenCanvas(W, H), c = cv.getContext('2d'), R = mulberry32(sgn > 0 ? 5 : 9);
      if (relief) { c.fillStyle = '#808080'; c.fillRect(0, 0, W, H); for (let i = 0; i < 5000; i++) { c.fillStyle = `rgba(${R() < 0.5 ? '160,160,160' : '96,96,96'},${0.12 + R() * 0.16})`; c.beginPath(); c.arc(R() * W, R() * H, 1 + R() * 2.5, 0, 7); c.fill(); } }
      else { const g = c.createLinearGradient(sgn > 0 ? 0 : W, 0, sgn > 0 ? W : 0, 0); g.addColorStop(0, '#B48E56'); g.addColorStop(0.1, '#CDAA6C'); g.addColorStop(1, '#A8834C'); c.fillStyle = g; c.fillRect(0, 0, W, H);
        for (let i = 0; i < 5200; i++) { c.fillStyle = `rgba(${R() < 0.5 ? '255,244,214' : '96,70,36'},${0.03 + R() * 0.05})`; c.beginPath(); c.ellipse(R() * W, R() * H, 3 + R() * 16, 2 + R() * 6, R() * 3, 0, 7); c.fill(); }
        for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(${R() < 0.5 ? '255,248,226' : '80,58,30'},${0.05 + R() * 0.09})`; c.fillRect(R() * W, R() * H, 1 + R() * 2.2, 1 + R() * 2.2); } }
      const X = d => (sgn > 0 ? d : BWd - d) * PX, Y = y => (CHh / 2 - y) * PX;
      const stroke = (q, wk, col, off = 0) => { c.strokeStyle = col; c.lineCap = 'butt'; c.lineJoin = 'round'; const N = 44; for (let i = 0; i < N; i++) { const d0 = -0.1 + (BWd + 0.2) * i / N, d1 = -0.1 + (BWd + 0.2) * (i + 1.08) / N, w = tubW(q, Math.max(0, d0)); c.lineWidth = w * wk * PX; c.beginPath(); c.moveTo(X(d0), Y(tubY(q, Math.max(0, d0)) + off * w)); c.lineTo(X(d1), Y(tubY(q, Math.max(0, d1)) + off * w)); c.stroke(); } };
      for (const q of TUBS) if (q.sg === sgn) { if (relief) { stroke(q, 1.5, '#909090'); stroke(q, 1.0, '#141414'); }
        else { stroke(q, 1.55, 'rgba(255,246,222,0.5)', 0.1); stroke(q, 1.16, 'rgba(112,80,44,0.95)'); stroke(q, 0.92, 'rgba(26,17,12,0.98)'); stroke(q, 0.22, 'rgba(120,88,54,0.55)', -0.27); } }
      const t = new THREE.CanvasTexture(cv); if (!relief) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
    };
    const side = new THREE.MeshPhysicalMaterial({ color: '#8A6A3C', roughness: 0.7 });
    for (const sgn of [-1, 1]) { const fm = new THREE.MeshPhysicalMaterial({ map: paint(sgn, false), bumpMap: paint(sgn, true), bumpScale: 3.2, roughness: 0.5, clearcoat: 0.6, clearcoatRoughness: 0.2, envMapIntensity: 0.85 }); fm.color.setScalar(0.86);
      const m = new THREE.Mesh(new THREE.BoxGeometry(BWd, CHh, 3), [side, side, side, side, fm, side]); m.position.set(sgn * (CR + BWd / 2), 0, -1.5); rig.add(m); }
    // the far wall of the canal: a dark trough with the tubule mouths (each several bacteria wide)
    { const cv = new OffscreenCanvas(512, 2048), c = cv.getContext('2d'), R = mulberry32(21), kx = 512 / (PI * CR), ky = 2048 / CHh; const g = c.createLinearGradient(0, 0, 512, 0); g.addColorStop(0, '#765834'); g.addColorStop(0.5, '#463220'); g.addColorStop(1, '#765834'); c.fillStyle = g; c.fillRect(0, 0, 512, 2048);
      for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(${R() < 0.5 ? '255,236,200' : '30,20,10'},${0.03 + R() * 0.05})`; c.beginPath(); c.ellipse(R() * 512, R() * 2048, 2 + R() * 9, 2 + R() * 5, R() * 3, 0, 7); c.fill(); }
      for (let row = 0; row < 19; row++) for (let k = 0; k < 4; k++) { const x = (0.45 + k * 1.12 + (row % 2) * 0.56 + (R() - 0.5) * 0.2) * kx, y = (0.7 + row * 1.12 + (R() - 0.5) * 0.25) * ky, r = (0.24 + R() * 0.06) * ky; if (x > 500) continue; c.save(); c.translate(x, y); c.scale(kx / ky * 0.9, 1); const gg = c.createRadialGradient(0, -r * 0.12, 1, 0, 0, r * 1.25); gg.addColorStop(0, 'rgba(8,5,4,0.98)'); gg.addColorStop(0.62, 'rgba(26,17,10,0.95)'); gg.addColorStop(0.8, 'rgba(236,210,164,0.45)'); gg.addColorStop(1, 'rgba(236,210,164,0)'); c.fillStyle = gg; c.beginPath(); c.arc(0, 0, r * 1.25, 0, 7); c.fill(); c.restore(); }
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
      const m = new THREE.Mesh(new THREE.CylinderGeometry(CR, CR, CHh, 48, 1, true, PI / 2, PI), new THREE.MeshPhysicalMaterial({ map: tx, side: THREE.BackSide, roughness: 0.5, clearcoat: 0.4, clearcoatRoughness: 0.3, envMapIntensity: 0.8 })); rig.add(m); }
    // bacteria: cocci and short rods, matte purple, about a third of a tubule wide. zone 0 = in the canal, 1 = at a tubule mouth, 2 = deep in a tubule
    const items = []; { const R = mulberry32(77), cen = []; for (let i = 0; i < 26; i++) cen.push([(R() - 0.5) * 2.3, -10 + R() * 20]);
      for (let i = 0; i < 620; i++) { const cc = cen[Math.floor(R() * cen.length)], th = clamp(cc[0] + (R() + R() - 1) * 0.42, -1.3, 1.3), cy = cc[1] + (R() + R() - 1) * 0.75, rr = CR * 0.95; items.push({ x: rr * Math.sin(th), y: cy, z: -rr * Math.cos(th) + 0.02, r: 0.068 + R() * 0.022, rod: R() < 0.3, rot: R() * 3, zone: 0, ph: R() * 6 }); }
      for (let i = 0; i < 170; i++) { const sg = R() < 0.5 ? -1 : 1; items.push({ x: sg * (CR - 0.07 - R() * 0.16), y: (R() - 0.5) * 20, z: -0.03 - R() * 0.2, r: 0.068 + R() * 0.022, rod: R() < 0.3, rot: R() * 3, zone: 0, ph: R() * 6 }); }
      for (const q of TUBS) if (q.col) { const n = q.wide ? 150 : 84; for (let i = 0; i < n; i++) { const d = 0.04 + (i / n) * 7.6 + R() * 0.2, w = tubW(q, d); items.push({ x: q.sg * (CR + d), y: tubY(q, d) + (R() - 0.5) * w * 0.66, z: 0.02 + R() * 0.05, r: 0.066 + R() * 0.02, rod: R() < 0.35, rot: (R() - 0.5) * 0.8 + PI / 2, zone: d < 1.1 ? 1 : 2, ph: R() * 6, d }); } } }
    const bugM = new THREE.MeshPhysicalMaterial({ color: '#9A62EA', roughness: 0.9, clearcoat: 0, emissive: '#5A2AB0', emissiveIntensity: 0.4, envMapIntensity: 0.35 });
    const bugs = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 9, 7), bugM, items.length + 1); bugs.frustumCulled = false; rig.add(bugs);
    const qb = TUBS.find(q => q.sg > 0 && Math.abs(q.y - 0.1) < 0.05), back = { x: CR + 0.2, y: tubY(qb, 0.2) + 0.05, z: 0.06, r: 0.1, rod: true, rot: PI / 2 - 0.2 };
    // calcium hydroxide: opaque chalk-white paste, cut flush with the section, wall to wall, with a lumpy advancing front
    const pasteTex = rel => { const cv = new OffscreenCanvas(256, 2048), c = cv.getContext('2d'), R = mulberry32(31); c.fillStyle = rel ? '#808080' : '#F6F2E8'; c.fillRect(0, 0, 256, 2048);
      for (let i = 0; i < 900; i++) { const x = R() * 256, y = R() * 2048, r = 5 + R() * 22, lt = R() < 0.5, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rel ? (lt ? 'rgba(210,210,210,0.6)' : 'rgba(50,50,50,0.5)') : (lt ? 'rgba(255,255,255,0.5)' : 'rgba(176,166,144,0.2)')); g.addColorStop(1, rel ? 'rgba(128,128,128,0)' : (lt ? 'rgba(255,255,255,0)' : 'rgba(176,166,144,0)')); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
      const t = new THREE.CanvasTexture(cv); if (!rel) t.colorSpace = THREE.SRGBColorSpace; return t; };
    const clipP = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const pm = new THREE.MeshPhysicalMaterial({ map: pasteTex(false), bumpMap: pasteTex(true), bumpScale: 2.2, roughness: 0.8, clearcoat: 0.12, clearcoatRoughness: 0.6, envMapIntensity: 0.4, emissive: '#5A564C', emissiveIntensity: 0.3 }), pm2 = pm.clone(); pm2.clippingPlanes = [clipP];
    const paste = new THREE.Group(); rig.add(paste);
    const col = new THREE.Mesh(new THREE.PlaneGeometry(2 * CR, CHh + 2), pm2); col.position.set(0, 0, 0.012);
    const fg = new THREE.CircleGeometry(CR, 56); { const P = fg.attributes.position; for (let i = 1; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), a = Math.atan2(y, x), k = y < 0 ? 1 + 0.16 * Math.sin(a * 5 + 1) * Math.sin(a) ** 2 + 0.1 * Math.sin(a * 9) * Math.sin(a) ** 2 : 1; P.setXY(i, x, y * k); } }
    const front = new THREE.Mesh(fg, pm); front.scale.y = 0.62; front.position.z = 0.012; paste.add(col, front);
    const pp = tools.paperPoint(rig, { size: 40, taper: 0.06, len: 28 }); pp.group.scale.setScalar(1.45);
    const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3();
    // s: { t, front: y of the paste front (null = no paste), wick: { x, y, k } bacteria near this point are taken up, back: 0..1 the rod that returns, pp: { x, y, rot, wet } | null }
    const set = (s = {}) => {
      const tt = s.t || 0, fr = s.front; let n = 0;
      const put = (b, k) => { if (k <= 0.02) return; P3.set(b.x + 0.03 * Math.sin(tt * 3.1 + b.ph) * (b.zone ? 1 : 0.6), b.y + 0.03 * Math.cos(tt * 2.6 + b.ph * 1.7), b.z); E.set(0, 0, (b.rot || 0) + 0.25 * Math.sin(tt * 2 + (b.ph || 0))); Q.setFromEuler(E); S3.set(b.r * k, b.r * k * (b.rod ? 1.9 : 1), b.r * k); M4.compose(P3, Q, S3); bugs.setMatrixAt(n++, M4); };
      for (const b of items) { let k = 1;
        if (fr != null && b.zone < 2) k *= clamp((fr - b.y) / 0.9 + (b.zone ? 0.2 : 0));
        if (s.wick) { const d = Math.hypot(b.x - s.wick.x, b.y - s.wick.y); k *= clamp((d - 1.9 * s.wick.k) / 0.5 + 1 - s.wick.k * 1.2); }
        put(b, k); }
      if (s.back > 0) put({ ...back, ph: 1, zone: 1 }, ease.outBack(clamp(s.back)));
      bugs.count = n; bugs.instanceMatrix.needsUpdate = true;
      paste.visible = fr != null && fr < CHh / 2 + 1; if (paste.visible) { clipP.constant = -fr; front.position.y = fr; }
      pp.group.visible = !!s.pp; if (s.pp) { pp.group.position.set(s.pp.x, s.pp.y, 0.75); pp.group.rotation.set(0, 0, s.pp.rot); pp.update({ wet: s.pp.wet || 0, wetColor: '#7B45D0' }); }
    };
    return { rig, set, back };
  });
  // ══════════════════════════════════════════════════════════════ world: the rack with two culture tubes
  const TXs = [-14.6, 14.6], TR = 4.4, TH = 27;
  const Tw = lazy(() => {
    const rig = st.rig('tubes'), dark = new THREE.MeshStandardMaterial({ color: '#161C2A', metalness: 1, roughness: 0.36, envMapIntensity: 1.3 }), steel = tools.mat.steel(1.6, 0.22);
    const box = (w, h, d, x, y, z, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); rig.add(b); return b; };
    box(46, 1.6, 13, 0, -1.4, 0, dark); box(46, 0.5, 13.3, 0, -0.45, 0, new THREE.MeshStandardMaterial({ color: '#D9A93A', metalness: 1, roughness: 0.25, envMapIntensity: 1.6 }));
    for (const x of [-21.5, 21.5]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 19, 32), steel); p.position.set(x, 8.6, -4.5); rig.add(p); }
    box(46, 1.0, 3.2, 0, 17.6, -5.6, dark);
    const tubes = TXs.map((x, i) => {
      const g = new THREE.Group(); g.position.x = x; rig.add(g);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(TR + 0.5, 0.42, 16, 64), steel); ring.rotation.x = PI / 2; ring.position.y = 17.6; g.add(ring);
      const prof = []; for (let k = 0; k <= 14; k++) { const a = (k / 14) * (PI / 2); prof.push(new THREE.Vector2(TR * Math.sin(a), TR - TR * Math.cos(a))); } prof.push(new THREE.Vector2(TR, TH - 0.6), new THREE.Vector2(TR + 0.35, TH - 0.2), new THREE.Vector2(TR + 0.35, TH));
      const gl = new THREE.Mesh(new THREE.LatheGeometry(prof, 64), tools.glassMaterial({ tint: '#CFE2FF', body: 0.05, rim: 0.65, spec: 2.4 })); gl.renderOrder = 5; g.add(gl);
      const lp = []; const LR = TR - 0.28, LT = 16.5; for (let k = 0; k <= 14; k++) { const a = (k / 14) * (PI / 2); lp.push(new THREE.Vector2(LR * Math.sin(a), 0.28 + LR - LR * Math.cos(a))); } lp.push(new THREE.Vector2(LR, LT), new THREE.Vector2(0, LT));
      const up = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), bm = tools.liquidMaterial('#E7A32C', { body: 0.62, rim: 0.5 }); if (i) bm.clippingPlanes = [up]; const broth = new THREE.Mesh(new THREE.LatheGeometry(lp, 48), bm); broth.renderOrder = 3; g.add(broth);
      const amber = new THREE.Mesh(new THREE.LatheGeometry(lp.map(v => new THREE.Vector2(v.x * 0.96, v.y)), 48), new THREE.MeshPhysicalMaterial({ color: '#C98A1E', roughness: 0.25, transparent: true, opacity: 0.55, emissive: '#7A4A08', emissiveIntensity: 0.5, clippingPlanes: i ? [up] : [] })); amber.renderOrder = 1; g.add(amber);
      const milk = new THREE.Mesh(new THREE.LatheGeometry(lp, 48), new THREE.MeshPhysicalMaterial({ color: '#D2B06A', roughness: 0.75, emissive: '#7A5C22', emissiveIntensity: 0.45, envMapIntensity: 0.5, clippingPlanes: [new THREE.Plane(new THREE.Vector3(0, -1, 0), 0)] })); milk.renderOrder = 2; g.add(milk);
      const point = tools.paperPoint(null, { parent: g, size: 30, taper: 0.04, len: 23 }); point.group.scale.set(1.25, 1, 1.25);
      return { g, milk, point, up };
    });
    // s: { drop: 0..1 (points fall in), milk: 0..1 (right tube turns cloudy from the bottom up) }
    const set = (s = {}) => {
      tubes.forEach((T, i) => { const d = clamp(s.drop ?? 1), y = lerp(40, 1.1, ease.in2(d)); T.point.group.position.set(i ? -1.0 : 0.9, y, 0.6); T.point.group.rotation.set(0, 0, (i ? -1 : 1) * -0.105 * d);
        const m = i === 1 ? clamp(s.milk || 0) : 0; T.milk.visible = m > 0.005; const lv = lerp(0.2, 16.8, m); T.milk.material.clippingPlanes[0].constant = lv; T.up.constant = -(m > 0.005 ? lv : 0); });
    };
    return { rig, set };
  });

  // ══════════════════════════════════════════════════════════════ world: the clamped molar from above, under rubber dam
  const DAMTILT = 1.46, GROOVES = [[-1.5, 2.3, -1.75, 4.5, 0.3], [2.3, 2.25, 2.7, 4.3, -0.3], [0.1, -2.3, 0.15, -4.3, 0.2], [-2.8, 0, -4.5, 0.1, 0.2], [2.8, 0, 4.6, -0.1, 0.2]];   // [x0, z0, x1, z1, bend] from the access centre (mm)
  const Dw = lazy(() => {
    const rig = st.rig('dam'), G = new THREE.Group(); rig.add(G);
    const mk = (o) => teeth.mandMolar(rig, { view: 'whole', access: true, anatomic: true, pulp: false, shaped: { size: 0.6, taper: 0.08 }, ...o });
    const tooth = mk({ canals: 'shaped', restoration: false }), fin = mk({ canals: 'filled', restoration: 'composite' });
    G.add(tooth.group, fin.group);
    for (const h of [tooth, fin]) { for (const k of Object.keys(h.parts)) if (/^wall/.test(k)) h.parts[k].material.color.set('#3A2A1A');
      const bm = h.parts.body.material; if (bm) { bm.roughness = 0.6; bm.envMapIntensity = 0.3; if ('clearcoat' in bm) { bm.clearcoat = 0.3; bm.clearcoatRoughness = 0.35; } } }
    if (fin.parts.restoration) { const m = fin.parts.restoration.material = fin.parts.restoration.material.clone(); m.color.set('#EDE3C8'); m.roughness = 0.3; m.clearcoat = 0.7; m.clearcoatRoughness = 0.15; m.envMapIntensity = 0.6; }
    const A = tooth.anchors, H = tooth.dims.H, ac = A.access, ORI = Object.keys(A).filter(k => /^orifice/.test(k));
    // occlusal fissures: dark fine grooves laid on the enamel between the cusps (found by casting rays down onto the crown)
    { rig.solid ? rig.solid.updateMatrixWorld(true) : G.updateMatrixWorld(true); G.updateMatrixWorld(true); const rc = new THREE.Raycaster(), dn = new THREE.Vector3(0, -1, 0), o = new THREE.Vector3(), inv4 = new THREE.Matrix4().copy(G.matrixWorld).invert();
      const top = (x, z) => { o.set(x, H + 6, z).applyMatrix4(G.matrixWorld); rc.set(o, dn); const hit = rc.intersectObject(tooth.parts.body, false)[0]; return hit ? hit.point.clone().applyMatrix4(inv4) : null; };
      const fm = new THREE.MeshPhysicalMaterial({ color: '#8C7654', roughness: 0.8 });
      const groove = pts => { const P = pts.map(p => top(p[0], p[1])).filter(Boolean).map(p => p.setY(p.y - 0.03)); if (P.length < 3) return; for (const g of [G]) { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 40, 0.06, 6), fm); g.add(m); } };
      const seg = (x0, z0, x1, z1, bend = 0) => { const a = []; for (let i = 0; i <= 10; i++) { const f = i / 10; a.push([lerp(x0, x1, f) + bend * Math.sin(f * PI) * (z1 - z0) / 6, lerp(z0, z1, f) - bend * Math.sin(f * PI) * (x1 - x0) / 6]); } return a; };
      for (const s of GROOVES) groove(seg(ac.x + s[0], ac.z + s[1], ac.x + s[2], ac.z + s[3], s[4] || 0)); }
    tools.damSheet(null, { parent: G, pos: [0, 1.7, 0], hole: [5.0, 4.7], size: 60, color: '#2F78D6' });
    tools.clamp3(null, { parent: G, pos: [0, 1.9, 0], width: 9.7, env: 1.9 });
    const gpM = tools.mat.gp(), gps = ORI.map(k => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.3, 28), gpM); m.position.copy(A[k]); m.position.y += 0.25; G.add(m); return m; });
    const lm = tools.liquidMaterial('naocl', { body: 0.24, rim: 0.8 }), liq = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.12, 40), lm); liq.position.set(ac.x, H - 4.2, ac.z); liq.scale.set(2.4, 1, 2.0); liq.renderOrder = 3; G.add(liq);
    const syr = tools.syringe(rig, { liquid: 'naocl', needleLen: 24, level: 0.7, env: 1.6 });
    G.rotation.x = DAMTILT;
    // s: { needle: 0..1 (in the access), irrigant: 0..1, gp: 0..1, fill: true (restored) }
    const set = (s = {}) => {
      G.updateWorldMatrix(true, true); const p = tooth.pt([ac.x, H - 4.0, ac.z]), n = clamp(s.needle || 0);
      tooth.group.visible = !s.fill; fin.group.visible = !!s.fill;
      syr.group.visible = n > 0.01; syr.set({ pos: [p.x + (1 - n) * 14, p.y + (1 - n) * 10, p.z + 1.5 + (1 - n) * 5], rot: [0.5, 0, -0.95] });
      liq.visible = (s.irrigant || 0) > 0.02; liq.position.y = A[ORI[0]].y + 0.3 + 1.6 * clamp(s.irrigant || 0);
      gps.forEach((m, i) => { const q = ease.outBack(clamp((s.gp || 0) * 2.2 - i * 0.45)); m.visible = q > 0.02 && !s.fill; m.scale.set(q, q, q); });
    };
    return { rig, set, tooth, centre: () => tooth.pt([ac.x, H - 1, ac.z]) };
  });
  // ══════════════════════════════════════════════════════════════ the periapical film (b7): its own jaw, never drawn in 3D
  const Xw = lazy(() => {
    const rig = st.rig('xray');
    const jaw = tissue.jaw(rig, { arch: 'mandible', teeth: tissue.row(['premolar', { kind: 'molar', pulp: 'necrotic' }, 'molar'], { center: 1 }), depth: 19, pad: 3 });
    const scan = tissue.scan(jaw, { mode: 'pa', region: [-13, -18.6, 13, 6.2], pxmm: 40 });
    return { jaw, scan };
  });

  // ══════════════════════════════════════════════════════════════ 2D parts
  // a trial board: number, one tooth from each group (gold = one visit, blue = two or more)
  const BX = i => 66 + (i % 5) * 192, BY = (i, y0) => y0 + Math.floor(i / 5) * 164;
  const board = (ctx, i, x, y, o = {}) => {   // (icon is defined below)
    const a = o.alpha ?? 1; if (a <= 0.003) return; ctx.save(); ctx.globalAlpha *= a;
    panel(ctx, x, y, 180, 152, { accent: o.risk ? '#8A8266' : C.blue });
    mono(ctx, String(i + 1), x + 14, y + 44, { size: 32, color: C.ink, track: 0 });
    for (const [dx, col, lb] of [[84, GOLD, '1'], [140, BLUE, '2+']]) { icon(ctx, x + dx, y + 16, 36, { gp: 1, crown: col }); mono(ctx, lb, x + dx, y + 134, { size: 30, color: col, align: 'center', track: 0 }); }
    if (o.risk > 0) { const q = clamp(o.risk); rrect(ctx, x, y, 180, 152, 14, { fill: rgba('#05070B', 0.55 * q) });
      ctx.save(); ctx.translate(x + 90, y + 96); ctx.rotate(-0.08); ctx.scale(lerp(1.5, 1, ease.out3(q)), lerp(1.5, 1, ease.out3(q))); ctx.globalAlpha *= clamp(q * 3); rrect(ctx, -86, -25, 172, 50, 6, { fill: '#EFE6C8', shadow: 14 }); text(ctx, 'High risk', 0, 11, { size: 31, weight: 800, fam: F.display, color: '#3A2E12', align: 'center', track: -0.5 }); ctx.restore(); }
    ctx.restore();
  };
  // a single-rooted tooth icon: white crown, cream root; gp = the narrow orange root filling; dashed = an empty place
  const icon = (ctx, x, y, s, o = {}) => {
    const a = o.alpha ?? 1; if (a <= 0.003) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y);
    const crown = () => { ctx.beginPath(); ctx.moveTo(-0.5 * s, 0.3 * s); ctx.quadraticCurveTo(-0.52 * s, 0, -0.18 * s, 0.03 * s); ctx.quadraticCurveTo(0, 0.12 * s, 0.18 * s, 0.03 * s); ctx.quadraticCurveTo(0.52 * s, 0, 0.5 * s, 0.3 * s); ctx.quadraticCurveTo(0.48 * s, 0.56 * s, 0.34 * s, 0.66 * s); ctx.lineTo(-0.34 * s, 0.66 * s); ctx.quadraticCurveTo(-0.48 * s, 0.56 * s, -0.5 * s, 0.3 * s); ctx.closePath(); };
    const root = () => { ctx.beginPath(); ctx.moveTo(-0.34 * s, 0.64 * s); ctx.lineTo(0.34 * s, 0.64 * s); ctx.quadraticCurveTo(0.26 * s, 1.3 * s, 0.07 * s, 1.72 * s); ctx.quadraticCurveTo(0, 1.8 * s, -0.07 * s, 1.72 * s); ctx.quadraticCurveTo(-0.26 * s, 1.3 * s, -0.34 * s, 0.64 * s); ctx.closePath(); };
    if (o.dashed) { ctx.setLineDash([5, 4]); ctx.lineWidth = 2; ctx.strokeStyle = rgba(BLUE, 0.6); crown(); ctx.stroke(); root(); ctx.stroke(); }
    else { root(); ctx.fillStyle = '#DCC08A'; ctx.fill(); crown(); if (o.crown) ctx.fillStyle = o.crown; else { const g = ctx.createLinearGradient(0, 0, 0, 0.66 * s); g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#D9D5C8'); ctx.fillStyle = g; } ctx.fill();
      const q = clamp(o.gp || 0); if (q > 0) { ctx.strokeStyle = '#E8703A'; ctx.lineWidth = 0.15 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 1.6 * s); ctx.lineTo(0, lerp(1.6, 0.42, q) * s); ctx.stroke(); } }
    ctx.restore();
  };
  // a small culture tube glyph (one per study, not coloured by result)
  const tubeGlyph = (ctx, x, y, w, h, a = 1) => { ctx.save(); ctx.globalAlpha *= a; rrect(ctx, x - w / 2, y + h * 0.42, w, h * 0.58, w / 2, { fill: rgba('#C9D4E8', 0.35) }); ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x - w / 2, y + h - w / 2); ctx.arc(x, y + h - w / 2, w / 2, PI, 0, true); ctx.lineTo(x + w / 2, y); ctx.strokeStyle = rgba('#E8EEF8', 0.9); ctx.lineWidth = 3; ctx.stroke(); line(ctx, x - w / 2 - 4, y, x + w / 2 + 4, y, { color: rgba('#E8EEF8', 0.9), width: 3 }); ctx.restore(); };

  // ══════════════════════════════════════════════════════════════ scenes
  const T = { b2: B.b2.t0, b3: B.b3.t0, tubes: at('b3', 'In') - 0.12, b4: B.b4.t0, b5: B.b5.t0, b6: B.b6.t0, b7: B.b7.t0, dam: at('b7', 'recommends') - 0.3, b8: B.b8.t0, b9: B.b9.t0 };
  const LES0 = [[1.5, 1.38], [1.42, 1.55]];
  const tooth2 = (ctx, t, A, sides, ppm, cej, stateL, stateR, o = {}) => {       // the pair drawn as two halves, one tooth each
    const cam = dx => ({ az: 0.07 * Math.sin(t * 0.55) + dx, el: 0.04 });
    if (sides[0]) half(ctx, -1, () => { aimW(o.pL ? o.pL(A) : A.lp(0, 0, 0), o.xL ?? 268, cej, ppm, cam(0.03)); st.draw(ctx, A.rig, t, tt => A.set({ L: stateL(tt), R: {} }), { ...JL(t), bloom: 0.2, alpha: sides[0] }); if (o.after) o.after(0); });
    if (sides[1]) half(ctx, 1, () => { aimW(o.pR ? o.pR(A) : A.lp(1, 0, 0), o.xR ?? 812, cej, ppm, cam(-0.03)); st.draw(ctx, A.rig, t + 0.001, tt => A.set({ L: {}, R: stateR(tt) }), { ...JL(t), bloom: 0.2, alpha: sides[1] }); if (o.after) o.after(1); });
  };

  // ---- b1: the two molars under one dam. Left: gutta-percha and a white core on "may". Right: calcium hydroxide on "need", a mauve temporary on "second".
  const tMay = at('b1', 'may') - 0.1, tNeed = at('b1', 'need') - 0.1, tSec = at('b1', 'second') - 0.05;
  const st1 = t => ({ dam: true,
    L: { gp: inv(tMay - 0.75, tMay + 0.05, t), done: t > tMay + 0.1, les: LES0[0] },
    R: { ca: inv(tNeed - 0.2, tSec - 0.05, t), done: t > tSec, white: true, les: LES0[1] } });
  const s1 = {
    id: 'hook', t0: 0, t1: T.b2 + 0.25, accent: '#2A5FD0', fadeIn: 0,
    draw(ctx, t) {
      const A = Aw(), z = ease.io2(inv(0, T.b2, t));
      aimW(A.jaw.pt(0, 0, 0), 540, 772, lerp(38, 39.2, z), { az: lerp(-0.09, 0.07, z), el: 0.13 });
      st.draw(ctx, A.rig, t, tt => A.set(st1(tt)), { ...JL(t, { exposure: 0.8 }), bloom: 0.2 });
      fadeTop(ctx, 446, 500); eraseBelow(ctx, 1388, 1432);
      const a = pv(A.lp(0, 0, -6.4)), b = pv(A.lp(1, 0, -6.4));
      for (const [k, tk] of [[0, tMay + 0.1], [1, tSec]]) { const f = Math.exp(-Math.max(0, t - tk) * 6) * (t > tk ? 1 : 0), q = pv(A.lp(k, 0, 5.4)); glow(ctx, q[0], q[1], 150, k ? MAUVE : '#FFFFFF', 0.5 * f); }
      plate(ctx, '1 visit', a[0], a[1], GOLD, prog(t, tMay - 0.05, 0.35));
      plate(ctx, '2 visits', b[0], b[1], BLUE, prog(t, tSec - 0.1, 0.35));
    },
  };

  // ---- b2: ten trial boards, then two root tips: one filled at once, one dressed then filled. Both lesions shrink to similar sizes.
  const tTen = at('b2', 'ten') - 0.1, tPart = at('b2', 'necrotic') - 0.15, tCo = at('b2', 'cochrane'), tRev = at('b2', 'review');
  const tH = [at('b2', 'no') - 0.05, at('b2', 'clear') - 0.05, at('b2', 'difference') - 0.05, at('b2', 'healing') - 0.05];
  const HL0 = [1.8, 1.72];
  const shrink = (t, a, b) => { let v = a; tH.forEach((tk, i) => { v = lerp(v, lerp(a, b, (i + 1) / 4), ease.out3(inv(tk, tk + 0.28, t))); }); return v; };
  const s2 = {
    id: 'heal', t0: T.b2 - 0.25, t1: T.b3 + 0.25, accent: '#2A5FD0',
    L(t) { return { gp: inv(tPart + 0.5, tPart + 1.3, t), les: [shrink(t, HL0[0], 1.0), 1.1] }; },
    R(t) { return { ca: inv(tPart + 0.5, tPart + 1.3, t), gp: inv(tCo + 0.1, tRev + 0.25, t), les: [1.1, shrink(t, HL0[1], 1.2)] }; },
    draw(ctx, t) {
      const A = Aw(), z = inv(this.t0, this.t1, t), ppm = lerp(60, 64, z), hs = inv(tH[0], tH[3] + 0.3, t);
      tooth2(ctx, t, A, [1, 1], ppm, 930, tt => this.L(tt), tt => this.R(tt), { pL: A => A.apex(0, 0), pR: A => A.apex(1, 1), xL: 210, xR: 880,
        after: k => { if (hs <= 0) return; const L0 = HL0[k] + 0.45, c = pv(A.les[k][k].core.center(HL0[k])), r = L0 * st.pxPerUnit();   // where the lesion was: bone shows there now
          ctx.save(); ctx.setLineDash([10, 12]); ctx.lineDashOffset = -t * 14; ctx.strokeStyle = rgba('#FFF2CC', 0.85 * hs); ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(c[0], c[1], r, 0, TAU); ctx.stroke(); ctx.restore(); } });
      clearHead(ctx, 3); eraseBelow(ctx, 1300, 1345);
      const bo = 1 - prog(t, tPart, 0.45, ease.io2);
      if (bo > 0.003) { kit.dim(ctx, 0.82 * bo); for (let i = 0; i < 10; i++) { const q = prog(t, tTen + i * 0.045, 0.4, ease.out3), sp = (1 - bo) * (i % 5 < 2 ? -1 : i % 5 > 2 ? 1 : 0) * 260; if (q > 0) board(ctx, i, BX(i) + (1 - q) * 240 + sp, BY(i, 660), { alpha: q * bo }); }
        const q = t - tTen - 0.05; if (q >= 0) { ctx.save(); ctx.globalAlpha *= bo; hud.numeral(ctx, '10', 66, 1150, q, { size: 170, color: C.ink }); text(ctx, 'trials', 300, 1146, { size: 84, weight: 800, fam: F.display, color: C.ink, track: -2, alpha: clamp(q * 5) }); text(ctx, 'one visit vs two or more', 70, 1220, { size: 40, weight: 600, fam: F.text, color: C.mute, alpha: clamp(q * 3 - 0.6) }); ctx.restore(); } }
      const hp = prog(t, tPart + 0.1, 0.4);
      plate(ctx, '1 visit', 190, 744, GOLD, hp, 40); plate(ctx, '2+ visits', 880, 744, BLUE, hp, 40);
      const pOut = 1 - prog(t, tH[0] - 0.35, 0.3);
      if (pOut > 0) enter(ctx, t, tPart + 0.15, () => { ctx.globalAlpha *= pOut; const X = 372, Y = 716, Wd = 336; panel(ctx, X, Y, Wd, 330, { accent: C.blue });
        const q = t - tPart - 0.3; if (q >= 0) { hud.numeral(ctx, '10', X + 26, Y + 128, q, { size: 132 }); text(ctx, 'trials', X + 190, Y + 124, { size: 46, weight: 800, fam: F.display, color: C.ink, alpha: clamp(q * 5) }); }
        const q2 = q - 0.35; if (q2 >= 0) { hud.numeral(ctx, '924', X + 26, Y + 246, q2, { size: 104, color: C.blue }); text(ctx, 'necrotic teeth', X + 28, Y + 298, { size: 38, weight: 700, fam: F.text, color: C.ink, alpha: clamp(q2 * 4) }); } });
      plate(ctx, 'filled', 150, 814, '#F08A5A', sw(t, tPart + 0.9, this.t1, 0.3), 32);
      plate(ctx, 'dressed', 912, 814, CAOH, sw(t, tPart + 0.9, tCo + 0.1, 0.25), 32); plate(ctx, 'then filled', 892, 814, '#F08A5A', sw(t, tRev + 0.2, this.t1, 0.25), 32);
      enter(ctx, t, tH[0], () => { rrect(ctx, 330, 1140, 420, 150, 20, { fill: rgba('#070A11', 0.92), stroke: rgba(GOLD, 0.6), width: 2.5, shadow: 30 });
        for (const [k, w, x] of [[0, 'No', 362], [1, 'clear', 468], [2, 'difference', 362]]) { const q = prog(t, tH[k], 0.22, ease.outBack); if (q > 0) text(ctx, w, x, k < 2 ? 1202 : 1266, { size: 62, weight: 800, fam: F.display, color: k === 2 ? GOLD : C.ink, track: -1.5, alpha: clamp(q * 2), glow: k === 2 ? 14 : 0 }); } });
    },
  };
  // ---- b3a: the canal wall. Purple biofilm on the wall and down the tunnels; a paper point touches it and takes some up.
  const tBac = at('b3', 'bacteria') - 0.1;
  const s3a = {
    id: 'wall', t0: T.b3 - 0.25, t1: T.tubes + 0.25, accent: '#6A3FC0',
    state(t) { const k = ease.io2(inv(T.b3 + 0.1, tBac + 0.05, t)), w = ease.io2(inv(tBac + 0.05, tBac + 0.9, t)); return { t, wick: { x: CR - 0.2, y: 2.4, k: w * 0.75 }, pp: { x: CR - 0.32 + (1 - k) * 1.2, y: 2.0 + (1 - k) * 9, rot: -0.16, wet: w * 3.2 } }; },
    draw(ctx, t) {
      const W = Ww(), z = inv(this.t0, this.t1, t);
      st.aim(CR, 1.6, lerp(400, 430, z), 940, lerp(104, 114, z), { az: lerp(-0.16, -0.06, z), el: 0.04 });
      st.draw(ctx, W.rig, t, tt => W.set(this.state(tt)), { ...TL, exposure: 0.72, key: 0.7, bloom: 0.26 });
      clearHead(ctx); eraseBelow(ctx, 1290, 1340);
      const a = st.project(CR + 3.6, 0.1 - SLOPE * 3.6, 0.2), b = st.project(-0.2, 3.9, -CR);
      boxTag(ctx, 590, 1024, 'BACTERIA IN TUBULES', sw(t, tBac, this.t1 - 0.2, 0.3), PURPLE, a[0], a[1]);
      boxTag(ctx, 120, 606, 'CANAL', sw(t, T.b3 + 0.15, this.t1 - 0.2, 0.3), C.ink, b[0], b[1]);
    },
  };

  // ---- b3b: two culture tubes. No growth: 94% healed. Growth: 68% healed. Bars on one 0-100 scale.
  const tStudy = at('b3', 'study') - 0.1, t94 = at('b3', '94%') - 0.08, tNone = at('b3', 'none') - 0.08, t68 = at('b3', '68%') - 0.08, tSome = at('b3', 'some') - 0.08;
  const s3b = {
    id: 'culture', t0: T.tubes - 0.25, t1: T.b4 + 0.25, accent: '#B8862A',
    state(t) { return { drop: inv(tStudy - 0.35, tStudy + 0.2, t), milk: ease.io2(inv(t68 - 0.15, tSome + 0.4, t)) }; },
    draw(ctx, t) {
      const W = Tw(), z = inv(this.t0, this.t1, t);
      st.aim(0, 13.5, 495, 800, lerp(14.6, 15.4, z), { az: lerp(0.1, -0.08, z), el: 0.1 });
      st.draw(ctx, W.rig, t, tt => W.set(this.state(tt)), { ...TL, exposure: 0.85, key: 0.8, envIntensity: 0.9, bloom: 0.26 });
      clearHead(ctx);
      const card = (x, title, val, col, tIn, tVal, tTag, frac) => enter(ctx, t, tIn, () => {
        panel(ctx, x, 1040, 425, 290, { accent: col });
        mono(ctx, title, x + 26, 1090, { size: 30, color: t > tTag ? col : C.mute, alpha: 0.4 + 0.6 * prog(t, tTag, 0.25) });
        const q = t - tVal; if (q >= 0) { hud.numeral(ctx, val, x + 24, 1226, q, { size: 140, color: col }); text(ctx, '%', x + 24 + measure(ctx, val, { size: 140, weight: 800, fam: F.display, track: -4.9 }) + 12, 1226, { size: 70, weight: 800, fam: F.display, color: col, alpha: clamp(q * 5) }); text(ctx, 'healed', x + 290, 1224, { size: 36, weight: 700, fam: F.text, color: C.ink, alpha: clamp(q * 4) });
          rrect(ctx, x + 26, 1262, 373, 18, 9, { fill: rgba('#FFFFFF', 0.1) }); rrect(ctx, x + 26, 1262, 373 * frac * ease.out3(inv(0, 0.6, q)), 18, 9, { fill: col, shadow: 14, shadowColor: col }); mono(ctx, '0', x + 26, 1318, { size: 30 }); mono(ctx, '100', x + 399, 1318, { size: 30, align: 'right' }); }
      }, 0.35);
      card(60, 'NO GROWTH', '94', C.teal, t94 - 0.3, t94, tNone, 0.94); card(505, 'GROWTH', '68', C.orange, t68 - 0.3, t68, tSome, 0.68);
    },
  };

  // ---- b4: 55 teeth, every one filled in one visit. The two-visit board: the same 55 places, empty. Count 0.
  const tEvery = at('b4', 'every') - 0.08, tNever = at('b4', 'never') - 0.08, tOne4 = at('b4', 'one') - 0.05, tSec4 = at('b4', 'second') - 0.05;
  const s4 = {
    id: 'boards', t0: T.b4 - 0.25, t1: T.b5 + 0.25, accent: '#B8862A',
    draw(ctx, t) {
      const grid = (y0, fn) => { for (let i = 0; i < 55; i++) fn(i, 122 + (i % 11) * 54, y0 + Math.floor(i / 11) * 57); };
      const fl = Math.exp(-Math.max(0, t - tOne4) * 3) * (t > tOne4 ? 1 : 0);
      panel(ctx, 60, 566, 870, 374, { accent: GOLD }); if (fl > 0.01) rrect(ctx, 60, 566, 870, 374, 16, { stroke: rgba(GOLD, fl), width: 4 });
      mono(ctx, '1 VISIT', 92, 616, { size: 30, color: GOLD });
      grid(640, (i, x, y) => { const a = prog(t, T.b4 - 0.2 + i * 0.012, 0.25), g = inv(tEvery + i * 0.011, tEvery + 0.25 + i * 0.011, t); hud.toothGlyph(ctx, x, y, 36, { kind: 'single', color: 'natural', alpha: a }); if (g > 0) line(ctx, x, y + 48, x, y + lerp(48, 18, g), { color: '#F07E3C', width: 5, glow: 6 }); });
      { const q = t - tEvery; if (q >= 0) { hud.numeral(ctx, '55', 722, 800, q, { size: 150, color: GOLD }); text(ctx, 'teeth', 726, 852, { size: 44, weight: 800, fam: F.display, color: C.ink, alpha: clamp(q * 4) }); text(ctx, 'all filled', 726, 896, { size: 32, weight: 600, fam: F.text, color: C.mute, alpha: clamp(q * 4 - 0.8) }); } }
      const f2 = Math.exp(-Math.max(0, t - tSec4) * 3) * (t > tSec4 ? 1 : 0);
      panel(ctx, 60, 954, 870, 374, { accent: BLUE }); if (f2 > 0.01) rrect(ctx, 60, 954, 870, 374, 16, { stroke: rgba(BLUE, f2), width: 4 });
      mono(ctx, '2 VISITS', 92, 1004, { size: 30, color: BLUE });
      grid(1028, (i, x, y) => { hud.toothGlyph(ctx, x, y, 36, { kind: 'single', lit: false, alpha: 0.75 + 0.25 * Math.sin(t * 2.2 + i * 0.35) }); });
      { const q = t - tNever; if (q >= 0) { hud.numeral(ctx, '0', 740, 1190, q, { size: 170, color: BLUE }); text(ctx, 'teeth', 726, 1242, { size: 44, weight: 800, fam: F.display, color: C.ink, alpha: clamp(q * 4) }); text(ctx, 'never tested', 726, 1286, { size: 30, weight: 600, fam: F.text, color: C.mute, alpha: clamp(q * 4 - 0.8) }); } }
    },
  };

  // ---- b5: inside one canal. Paste fills it; bacteria in the canal and at the tunnel mouths go, those deeper stay; one comes back.
  const tMeta = at('b5', 'meta-analysis') - 0.1, tCa = at('b5', 'calcium') - 0.1, tRel = at('b5', 'reliably') - 0.08, tBk = at('b5', 'bacteria') - 0.05;
  const s5 = {
    id: 'paste', t0: T.b5 - 0.25, t1: T.b6 + 0.25, accent: '#6A3FC0',
    state(t) { const f = ease.io2(inv(tCa, at('b5', 'visits') + 0.1, t)); return { t, front: f > 0 ? lerp(11.5, -12, f) : null, back: inv(tBk, tBk + 0.3, t) }; },
    draw(ctx, t) {
      const W = Ww(), z = inv(this.t0, this.t1, t);
      st.aim(0, 0.6, 600, 950, lerp(86, 92, z), { az: lerp(0.08, -0.05, z), el: 0.04 });
      st.draw(ctx, W.rig, t, tt => W.set(this.state(tt)), { ...TL, exposure: 0.72, key: 0.7, bloom: 0.26 });
      clearHead(ctx); eraseBelow(ctx, 1290, 1340);
      enter(ctx, t, tMeta - 0.25, () => { const X = 60, Y = 600; panel(ctx, X, Y, 384, 420, { accent: PURPLE });
        const q = t - tMeta; if (q >= 0) { hud.numeral(ctx, '8', X + 28, Y + 132, q, { size: 140 }); text(ctx, 'studies', X + 124, Y + 128, { size: 56, weight: 800, fam: F.display, color: C.ink, track: -1, alpha: clamp(q * 5) });
          for (let i = 0; i < 8; i++) tubeGlyph(ctx, X + 42 + i * 43, Y + 160, 26, 70, prog(t, tMeta + 0.15 + i * 0.05, 0.2)); }
        const q2 = q - 0.6; if (q2 >= 0) { hud.numeral(ctx, '257', X + 28, Y + 346, q2, { size: 110, color: PURPLE }); text(ctx, 'cases, cultured', X + 30, Y + 392, { size: 34, weight: 700, fam: F.text, color: C.ink, alpha: clamp(q2 * 4) }); } });
      const p = st.project(0.2, 2.6, 0.1); boxTag(ctx, 622, 606, 'CALCIUM HYDROXIDE', sw(t, tCa + 0.5, tRel - 0.1, 0.3), CAOH, p[0], p[1]);
            enter(ctx, t, tRel, () => { rrect(ctx, 590, 1166, 340, 126, 18, { fill: rgba('#070A11', 0.94), stroke: rgba(PURPLE, 0.8), width: 2.5, shadow: 26 }); text(ctx, 'not reliably', 612, 1220, { size: 50, weight: 800, fam: F.display, color: C.ink, track: -1.2 }); text(ctx, 'cleared', 612, 1272, { size: 50, weight: 800, fam: F.display, color: PURPLE, track: -1.2, glow: 14 }); }, 0.3);
      const bk = st.project(W.back.x, W.back.y, W.back.z), qb = t - tBk; if (qb > 0) { circle(ctx, bk[0], bk[1], 26 + 60 * ease.out3(clamp(qb / 0.6)), { stroke: rgba(PURPLE, 1 - clamp(qb / 0.6)), width: 4 }); circle(ctx, bk[0], bk[1], 30 + 3 * Math.sin(t * 6), { stroke: rgba(PURPLE, 0.9 * clamp(qb * 3)), width: 3, glow: 12, glowColor: PURPLE }); }
    },
  };

  // ---- b6: flare-ups. The same two teeth, finished one way or the other; the root tips flare. Two reviews, opposite directions, both weak.
  const tRv = at('b6', 'reviews') - 0.08, tOpp = at('b6', 'opposite') - 0.08, tWeak = at('b6', 'weak') - 0.08;
  const tSet = at('b6', 'settle') - 0.08;
  const flare = (t, tk) => { const q = t - tk; return q < 0 ? 0 : ease.outBack(clamp(q / 0.35)) * (0.74 + 0.26 * Math.sin(q * 8)); };
  const s6 = {
    id: 'flare', t0: T.b6 - 0.25, t1: T.b7 + 0.25, accent: '#B23A3A',
    draw(ctx, t) {
      const A = Aw(), fL = flare(t, tRv), fR = flare(t, tOpp), z = inv(this.t0, this.t1, t), F2 = [fL, fR];
      const cal = 0.1 * Math.sin(t * 3.2), ppm = lerp(46, 48.5, z), YA = 826;
      tooth2(ctx, t, A, [1, 1], ppm, YA, () => ({ done: true, les: [1.2 + cal + 0.4 * fL, 1.1 - cal * 0.6 + 0.35 * fL], fl: fL }), () => ({ done: true, white: true, les: [1.15 + cal * 0.6 + 0.35 * fR, 1.25 - cal + 0.4 * fR], fl: fR }), { pL: A => A.lp(0, 0, -12.4), pR: A => A.lp(1, 0, -12.4),
        after: k => { const f = F2[k]; if (f <= 0) return; for (const r of [0, 1]) { const p = pv(A.les[k][r].core.center(1.4)); glow(ctx, p[0], p[1], 230, '#FF3B30', 0.36 * f); glow(ctx, p[0], p[1], 110, '#FF6A50', 0.3 * f); } } });
      clearHead(ctx, true); eraseBelow(ctx, 1300, 1345);
      plate(ctx, '1 visit', 268, 730, GOLD, prog(t, T.b6 - 0.05, 0.35), 40); plate(ctx, '2+ visits', 800, 730, BLUE, prog(t, tSet, 0.35), 40);
      const card = (x, w, tk, yr, bd) => enter(ctx, t, tk, () => { panel(ctx, x, 1118, w, 204, { accent: C.red }); text(ctx, 'More', x + 24, 1196, { size: 58, weight: 800, fam: F.display, color: C.red, track: -1.5, glow: 12 }); text(ctx, 'flare-ups', x + 24, 1252, { size: 58, weight: 800, fam: F.display, color: C.red, track: -1.5, glow: 12 }); mono(ctx, yr + ' REVIEW', x + 24, 1300, { size: 30, color: C.ink });
        hud.badge(ctx, x + 20, 1116, 'x', { text: bd, color: '#D8D2BC', t, t0: tWeak, size: 30 }); }, 0.3);
      card(60, 440, tRv, '2017', 'VERY WEAK EVIDENCE'); card(520, 410, tOpp, '2026', 'LOW CERTAINTY');
    },
  };
  // ---- b7a: the film of an asymptomatic lesion on a viewer. A gold ring on the lesion; the guideline.
  const tAsy = at('b7', 'asymptomatic') - 0.05, tLes = at('b7', 'lesions') - 0.08, t23 = at('b7', '2023') - 0.08;
  const s7a = {
    id: 'film', t0: T.b7 - 0.25, t1: T.dam + 0.25, accent: '#3A4FD8',
    draw(ctx, t) {
      const X = Xw(), scan = X.scan, inn = prog(t, this.t0, 0.5, ease.out3), zz = 1 + 0.04 * inv(this.t0, this.t1, t), w = 600 * zz, h = w / scan.aspect, x = 84 - 5 * Math.sin(t * 0.6), y = 676;
      ctx.save(); ctx.globalAlpha *= inn; ctx.translate(0, (1 - inn) * 30);
      glow(ctx, x + w / 2, y + h / 2, 560, '#9FC0FF', 0.16);
      rrect(ctx, x - 24, y - 24, w + 48, h + 48, 28, { fill: '#0A1124', stroke: rgba('#FFFFFF', 0.16), shadow: 46 });
      scan.draw(ctx, x, y, w, h, { r: 16, frame: false, lesions: [{ tooth: 1, root: 0, size: 3.5, dark: 1 }] });
      for (const [cx, cy] of [[x - 24, y - 24], [x + w + 24, y - 24], [x - 24, y + h + 24], [x + w + 24, y + h + 24]]) { rrect(ctx, cx - 19, cy - 19, 38, 38, 7, { fill: '#C89A2E' }); rrect(ctx, cx - 19, cy - 19, 38, 14, 5, { fill: '#F0CB62' }); }
      const ap = X.jaw.tooth[1].anchor.apex[0], lp = X.jaw.group.worldToLocal(ap.clone()), p = scan.at(lp.x, lp.y - 1.6, x, y, w, h), R = 4.3 * (w / 26), q = prog(t, tLes, 0.4, ease.outBack);
      if (q > 0) { const pu = 0.5 + 0.5 * Math.sin((t - tLes) * 5); ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 6; ctx.shadowColor = GOLD; ctx.shadowBlur = 12 + 14 * pu; ctx.globalAlpha *= clamp(q * 2); ctx.beginPath(); ctx.arc(p[0], p[1], R * lerp(1.8, 1, q) + 3 * pu, 0, TAU); ctx.stroke(); ctx.restore(); }
      ctx.restore();
      hud.badge(ctx, 726, 700, 'x', { text: 'NO SYMPTOMS', color: C.teal, t, t0: tAsy, size: 30 });
      tagIn(ctx, x + 0.42 * w, y + 0.83 * h, 250, -40, 'LESION', sw(t, tLes + 0.1, this.t1, 0.3), GOLD, 30);
      enter(ctx, t, t23, () => { panel(ctx, 722, 780, 298, 300, { accent: GOLD }); text(ctx, 'ESE', 748, 870, { size: 70, weight: 800, fam: F.display, color: C.ink, track: -2 }); hud.numeral(ctx, '2023', 746, 968, t - t23 - 0.1, { size: 92, color: GOLD }); text(ctx, 'guideline', 748, 1040, { size: 50, weight: 800, fam: F.display, color: C.ink, track: -1.5 }); }, 0.3);
    },
  };

  // ---- b7b: under the dam. Irrigate, fill, restore: one visit, if it is done properly.
  const tOne7 = at('b7', 'one') - 0.08, tTr = at('b7', 'treatment') - 0.08, tDone = at('b7', 'done') - 0.08, tProp = at('b7', 'properly') - 0.05;
  const s7b = {
    id: 'dam', t0: T.dam - 0.25, t1: T.b8 + 0.25, accent: '#2A5FD0',
    state(t) { const n = ease.io2(inv(T.dam, T.dam + 0.45, t)) * (1 - ease.io2(inv(tTr - 0.8, tTr - 0.42, t))); return { needle: n, irrigant: inv(T.dam + 0.4, tOne7 + 0.2, t) * (1 - inv(tTr - 0.6, tTr - 0.32, t)), gp: inv(tTr - 0.3, tTr + 0.15, t), fill: t > tDone }; },
    draw(ctx, t) {
      const D = Dw(), z = inv(this.t0, this.t1, t), drop = 1 - prog(t, this.t0, 0.55, ease.out3);
      D.set({}); const c = D.centre();
      st.aim(c.x, c.y, 540, 860 - drop * 120, lerp(47, 52, z), { az: lerp(-0.12, 0.08, z), el: 0.02 });
      st.draw(ctx, D.rig, t, tt => D.set(this.state(tt)), { ...JL(t, { exposure: 0.8 }), bloom: 0.22 });
      { const q = pv(D.centre()), f = Math.exp(-Math.max(0, t - tDone) * 5) * (t > tDone ? 1 : 0); glow(ctx, q[0], q[1], 190, '#FFF6DC', 0.55 * f); }
      clearHead(ctx, 3); eraseBelow(ctx, 1290, 1340);
      enter(ctx, t, tOne7 - 0.3, () => { panel(ctx, 60, 1130, 700, 196, { accent: GOLD }); mono(ctx, 'ESE 2023', 90, 1182, { size: 30, color: C.ink });
        const q = t - tOne7; if (q >= 0) { hud.numeral(ctx, '1', 88, 1298, q, { size: 124, color: GOLD }); text(ctx, 'visit', 172, 1294, { size: 96, weight: 800, fam: F.display, color: GOLD, track: -3, alpha: clamp(q * 5), glow: 14 }); }
        mono(ctx, 'IF DONE PROPERLY', 420, 1182, { size: 30, color: t > tProp ? GOLD : C.mute, alpha: prog(t, tDone, 0.3) }); }, 0.3);
      check(ctx, 660, 1250, 56, prog(t, tProp, 0.35));
    },
  };

  // ---- b8: the ten trials again. Seven at high risk of bias. Then the pooled result for failure, to scale: wide interval.
  const tMost = at('b8', 'most') - 0.08, tRisk = at('b8', 'risk') - 0.08, tSo = at('b8', 'so') - 0.1, tIsnt = at('b8', 'isn') - 0.08, RISKY = [0, 2, 3, 5, 6, 8, 9];
  const s8 = {
    id: 'bias', t0: T.b8 - 0.25, t1: T.b9 + 0.25, accent: '#8A7A3A',
    draw(ctx, t) {
      // behind the boards: the two finished molars the trials compared (dim)
      { const A = Aw(), z = inv(this.t0, this.t1, t); aimW(A.jaw.pt(0, 0, 0), 540, 1120, lerp(29, 31, z), { az: lerp(-0.1, 0.08, z), el: 0.1 });
        st.draw(ctx, A.rig, t, () => A.set({ L: { done: true, les: [0.9, 0.8] }, R: { done: true, les: [0.85, 0.95] } }), { ...JL(t), bloom: 0.2, alpha: 0.62 });
        fadeTop(ctx, 880, 960); eraseBelow(ctx, 1296, 1340); }
      for (let i = 0; i < 10; i++) { const q = prog(t, T.b8 - 0.2 + i * 0.04, 0.4, ease.out3), k = RISKY.indexOf(i); board(ctx, i, BX(i), BY(i, 562) + (1 - q) * 30, { alpha: q, risk: k < 0 ? 0 : inv(tMost + k * 0.2, tMost + k * 0.2 + 0.25, t) }); }
      const X = 60, Y = 982, Wd = 870, Hh = 346, CREAM = '#EFE6C8', t7 = tMost + 6 * 0.2 + 0.1;
      const out = 1 - prog(t, tSo - 0.15, 0.3);
      if (out > 0) enter(ctx, t, t7 - 0.15, () => { ctx.globalAlpha *= out; panel(ctx, X, Y, Wd, Hh, { accent: CREAM });
        const q = t - t7; if (q >= 0) { hud.numeral(ctx, '7', X + 40, Y + 226, q, { size: 230, color: CREAM }); text(ctx, 'of 10', X + 190, Y + 222, { size: 110, weight: 800, fam: F.display, color: C.ink, track: -3, alpha: clamp(q * 5) }); text(ctx, 'trials at high risk of bias', X + 44, Y + 304, { size: 44, weight: 700, fam: F.text, color: C.ink, alpha: clamp(q * 4 - 0.6) }); } }, 0.3);
      enter(ctx, t, tSo, () => {
        const x0 = X + 410, x1 = X + Wd - 52, ax = Y + 240, fx = v => lerp(x0, x1, (v - 0.5) / 1.0), s = t - tSo - 0.15;
        panel(ctx, X, Y, Wd, Hh, { accent: GOLD }); mono(ctx, 'FAILURE · RISK RATIO', X + 30, Y + 50, { size: 30, color: C.ink, track: 1 });
        { const str = '7 OF 10 HIGH RISK', w = measure(ctx, str, { size: 30, weight: 700, fam: F.mono, track: 3 }) + 28; rrect(ctx, X + Wd - 24 - w, Y + 16, w, 46, 8, { fill: rgba(CREAM, 0.12), stroke: rgba(CREAM, 0.7), width: 2 }); mono(ctx, str, X + Wd - 24 - w + 14, Y + 50, { size: 30, color: CREAM }); }
        line(ctx, x0, ax, x1, ax, { color: rgba('#FFFFFF', 0.4), width: 2 });
        for (const v of [0.5, 0.75, 1, 1.25, 1.5]) { line(ctx, fx(v), ax, fx(v), ax + 12, { color: rgba('#FFFFFF', 0.5), width: 2 }); mono(ctx, String(v), fx(v), ax + 46, { size: 30, align: 'center', track: 0, color: v === 1 ? C.ink : C.mute }); }
        line(ctx, fx(1), ax, fx(1), Y + 84, { color: rgba('#FFFFFF', 0.8), width: 2.5, dash: [4, 9] }); mono(ctx, 'NO', fx(1) + 14, Y + 112, { size: 30, color: C.ink, track: 1 }); mono(ctx, 'DIFFERENCE', fx(1) + 14, Y + 146, { size: 30, color: C.ink, track: 1 });
        const p = ease.out3(inv(0, 0.55, s)); if (s > 0) { const xe = fx(0.83), xl = lerp(xe, fx(0.61), p), xh = lerp(xe, fx(1.14), p), cy = ax - 46; line(ctx, xl, cy, xh, cy, { color: GOLD, width: 14, glow: 16 }); circle(ctx, xe, cy, 17, { fill: '#FFFFFF', stroke: GOLD, width: 5, glow: 18, glowColor: GOLD });
          hud.numeral(ctx, '0.83', X + 28, Y + 190, s, { size: 122, color: GOLD }); text(ctx, '(0.61 to 1.14)', X + 32, Y + 244, { size: 40, weight: 700, fam: F.text, color: C.ink, alpha: clamp(s * 3 - 1) }); }
        text(ctx, '← 1 visit, fewer failures', X + 30, Y + Hh - 20, { size: 30, weight: 700, fam: F.text, color: GOLD }); text(ctx, '2+ visits, fewer failures →', X + Wd - 30, Y + Hh - 20, { size: 30, weight: 700, fam: F.text, color: BLUE, align: 'right' });
      }, 0.3);
      enter(ctx, t, tIsnt, () => { rrect(ctx, 190, 898, 700, 62, 14, { fill: rgba('#070A11', 0.95), stroke: GOLD, width: 3, shadow: 24, shadowColor: rgba(GOLD, 0.4) }); text(ctx, 'Wide interval: not proven equal', 540, 943, { size: 40, weight: 800, fam: F.display, color: GOLD, align: 'center', track: -1 }); }, 0.3);
    },
  };
  // ---- b9: the decision. Left: clean, dry (the point comes up dry), no acute symptoms: fill and restore today. Right: the canal will not dry: dress, temporary, visit 2.
  const tClean = at('b9', 'clean') - 0.05, tDry = at('b9', 'dry') - 0.05, tNo9 = at('b9', 'no') - 0.05, tFin = at('b9', 'finishing') - 0.1, tTod = at('b9', 'today') - 0.05, tReas = at('b9', 'reasonable') - 0.05;
  const tIf = at('b9', 'if') - 0.15, tWont = at('b9', 'won') - 0.05, tDress = at('b9', 'dress') - 0.1, tReb = at('b9', 'rebook') - 0.08;
  const s9 = {
    id: 'decide', t0: T.b9 - 0.25, t1: K.duration, accent: '#2A5FD0',
    L(t) { const A = Aw(), END = A.T[0][1].END, d = Math.min(ease.io2(inv(T.b9 - 0.2, tClean + 0.3, t)), 1 - ease.io2(inv(tDry - 0.05, tDry + 1.1, t))); return { water: lerp(3, END + 1, ease.io2(inv(T.b9 - 0.1, tClean + 0.25, t))), tip: A.tipU(0, d), wet: 0, gp: inv(tFin, tTod, t), done: t > tTod + 0.05, les: [1.2, 1.1] }; },
    R(t) { const A = Aw(), d = trip(t, tIf, tDress + 0.1); return { water: t > tDress + 0.05 ? null : 2.6 + 0.2 * Math.sin(t * 5), tip: A.tipU(1, d), wet: 7, ca: inv(tDress, tDress + 0.4, t), done: t > tDress + 0.45, white: true, les: [1.15, 1.25] }; },
    draw(ctx, t) {
      const A = Aw(), z = inv(this.t0, this.t1, t), rIn = prog(t, tIf, 0.4);
      tooth2(ctx, t, A, [1, rIn], lerp(38, 39.5, z), 700, tt => this.L(tt), tt => this.R(tt));
      for (const [k, tk, col, x] of [[0, tTod + 0.05, '#FFFFFF', 268], [1, tDress + 0.45, MAUVE, 812]]) { const f = Math.exp(-Math.max(0, t - tk) * 6) * (t > tk ? 1 : 0); glow(ctx, x, 640, 150, col, 0.5 * f); }
      clearHead(ctx, true); eraseBelow(ctx, 1322, 1366);
      mono(ctx, 'DRY', 80, 646, { size: 36, color: GOLD, alpha: prog(t, tDry + 0.3, 0.3) }); mono(ctx, 'WET', 600, 646, { size: 36, color: BLUE, alpha: prog(t, tWont + 0.25, 0.3) });
      // the three conditions, ticked as they are said (they give way to the wet tooth)
      const cOut = 1 - prog(t, tIf - 0.1, 0.3);
      if (cOut > 0) { ctx.save(); ctx.globalAlpha *= cOut; const X = 560, Y = 670; const rows = [['Clean', tClean], ['Dry canals', tDry + 0.35], ['No acute', tNo9]];
        enter(ctx, t, T.b9 - 0.1, () => { panel(ctx, X, Y, 370, 372, { accent: GOLD }); rows.forEach(([w, tk], i) => { const y = Y + 82 + i * 112, q = prog(t, tk, 0.3); text(ctx, w, X + 108, y + 14, { size: 44, weight: 800, fam: F.display, color: q > 0 ? C.ink : C.mute, track: -1 }); if (i === 2) text(ctx, 'symptoms', X + 108, y + 56, { size: 44, weight: 800, fam: F.display, color: q > 0 ? C.ink : C.mute, track: -1 }); circle(ctx, X + 56, y, 28, { stroke: rgba('#FFFFFF', 0.25), width: 3 }); check(ctx, X + 56, y, 28, q); }); }, 0.3);
        ctx.restore(); }
      plate(ctx, 'Finish today', 250, 1010, GOLD, prog(t, tTod, 0.35), 46); check(ctx, 440, 950, 38, prog(t, tReas, 0.35));
      { const q = t - tReb; if (q > 0) glow(ctx, 800, 1010, 200, BLUE, 0.16 + 0.08 * Math.sin(q * 4)); } plate(ctx, 'Visit 2', 800, 1010, BLUE, prog(t, tReb, 0.35), 54);
      boxTag(ctx, 588, 772, 'DRESS + TEMPORARY', sw(t, tDress + 0.4, this.t1 + 1, 0.3), CAOH, 812, 690);
    },
  };
  // ══════════════════════════════════════════════════════════════ cover: the two molars, finished both ways, headline below
  const cover = {
    t: 2.9, clean: true, text: { y: 1290, size: 150, subY: 1560 },
    draw(ctx) {
      const A = Aw();
      { const g = ctx.createRadialGradient(540, 660, 60, 540, 660, 1200); g.addColorStop(0, '#12224A'); g.addColorStop(0.55, '#0A1226'); g.addColorStop(1, '#05070B'); ctx.fillStyle = g; ctx.fillRect(0, 0, OW, 1920); }
      aimW(A.jaw.pt(0, 0, 0), 540, 486, 34.5, { az: 0.04, el: 0.13 });
      st.draw(ctx, A.rig, 2.9, () => A.set({ dam: true, L: { done: true, les: LES0[0] }, R: { done: true, white: true, les: LES0[1] } }), { ...JL(2.9, { exposure: 1.15, envIntensity: 0.75, key: 0.8 }), bloom: 0.22 });
      fadeTop(ctx, 150, 290);
      { const g = ctx.createLinearGradient(0, 1040, 0, 1130); g.addColorStop(0, 'rgba(9,16,34,0)'); g.addColorStop(1, 'rgba(9,16,34,1)'); ctx.fillStyle = g; ctx.fillRect(0, 1040, OW, 900); }
      const a = pv(A.lp(0, 0, -6.4)), b = pv(A.lp(1, 0, -6.4)); plate(ctx, '1 visit', a[0], a[1], GOLD, 1, 46); plate(ctx, '2 visits', b[0], b[1], BLUE, 1, 46);
    },
  };

  return { scenes: [s1, s2, s3a, s3b, s4, s5, s6, s7a, s7b, s8, s9], cover, chrome: { chapters: { b2: 'COCHRANE REVIEW', b5: 'META-ANALYSIS', b7: 'GUIDELINE' } } };
}
