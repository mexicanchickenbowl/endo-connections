// Failed root canal or fractured root?  kit3 version (dark stage, lit 3D objects, instrument panels).
// Hero: one loose dark line. On the scan it is a "fracture"; it lifts off like a sticker and the root under it is whole.
// Gold = a real fracture / what to trust (bone, pocket, seeing it). Steel blue = the scan and its line.
// Worlds (each built on first use):
//   card   the CBCT slice as a lit plate, the loose line as a ribbon that peels (b1, b7, b10, cover)
//   hero   ONE root-filled premolar in its bone, cut facio-lingually, at high resolution (b4, b5, b6 twice, b7, b8 tiles, b9, b10)
//   trays  two felt trays, 65 small teeth each (b2)
//   slices ten axial root slices, five fractured and five whole (b3)
//   proof  a whole fractured premolar in a bone block with a gum flap, retractor, forceps (b9)
export function build({ K, at, beats, kit }) {
  const { C, F, TAU, OW, clamp, lerp, inv, ease, prog, rgba, THREE, mulberry32 } = kit;
  const { text, panel, rrect, line, glow, tag, sw, fadeTop, measure, polyline, circle } = kit;
  const [teeth, tissue, tools, hud] = kit.need('teeth', 'tissue', 'tools', 'hud');
  const st = kit.stage(), B = K.B, PI = Math.PI, GOLD = C.yellow, SCAN = '#5FA8FF', STEEL = '#8FB4E8';
  const TL = { ...tissue.LIGHTS }, ML = { ...kit.LIGHT.metal };
  const JL = (t, o = {}) => ({ ...TL, exposure: 0.74, envIntensity: 0.62, key: 0.62, rim: 1.5, envAngle: 0.9 + 0.55 * Math.sin(t * 0.7) + 0.05 * t, ...o });
  const CRSIDE = 1;   // which side of the canal the fracture runs on: the facial (defect) side
  const eraseRight = (ctx, x0, x1) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'destination-out'; const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); ctx.fillStyle = g; ctx.fillRect(x0, 0, OW - x0, 1920); ctx.restore(); };
  const lazy = f => { let v; return () => (v ??= f()); };
  const mono = (ctx, s, x, y, o = {}) => text(ctx, s, x, y, { size: 30, weight: 700, fam: F.mono, color: C.mute, track: 3, ...o });
  const eraseBelow = (ctx, y0, y1) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'destination-out'; const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); ctx.fillStyle = g; ctx.fillRect(0, y0, OW, 1920 - y0); ctx.restore(); };
  const pv = v => st.project(v.x, v.y, v.z);
  const tagIn = (ctx, x, y, dx, dy, str, p, color, size = 30) => { if (p <= 0) return; const w = measure(ctx, str, { size, weight: 800, fam: F.mono, track: 3 }) + size * 1.2; let bx = x + dx; if (dx < 0) bx = clamp(bx, 60 + w, 1020); else bx = clamp(bx, 60, 1020 - w); tag(ctx, x, y, bx - x, dy, str, p, color, size); };
  const enter = (ctx, t, t0, fn) => { const p = prog(t, t0, 0.5, ease.out3); if (p <= 0) return; ctx.save(); ctx.globalAlpha *= p; ctx.translate(0, (1 - p) * 26); fn(p); ctx.restore(); };
  const half = (ctx, side, fn, sp = 540) => { ctx.save(); ctx.beginPath(); if (side < 0) ctx.rect(0, 0, sp - 4, 1920); else ctx.rect(sp + 4, 0, 1080 - sp - 4, 1920); ctx.clip(); fn(); ctx.restore(); };
  const clearHead = ctx => fadeTop(ctx, 450, 620);
  const disp = (ctx, s, x, y, o = {}) => text(ctx, s, x, y, { size: 44, weight: 800, fam: F.display, color: C.ink, track: -1, ...o });
  // "56" + "of 65" on one baseline; the number pops at its sourced value
  const nOf = (ctx, n, of, x, y, q, o = {}) => { if (q < 0) return; const size = o.size || 120, col = o.color || C.ink; hud.numeral(ctx, n, x, y, q, { size, color: col }); const w = measure(ctx, n, { size, weight: 800, fam: F.display, track: -size * 0.035 }); disp(ctx, 'of ' + of, x + w + size * 0.16, y, { size: o.small || size * 0.4, color: C.ink, alpha: clamp(q * 5) }); };
  const polish = (jaw, list) => {
    const fm = jaw.face.material; fm.clearcoat = 0.6; fm.clearcoatRoughness = 0.2; fm.envMapIntensity = 0.85; fm.color.setScalar(0.8);
    for (const h of list) { const cm = h.parts.cap.material; cm.clearcoat = 0.65; cm.clearcoatRoughness = 0.14; cm.envMapIntensity = 0.85; cm.color.setScalar(0.9); }
  };
  const T = {}; for (const b of beats) T[b.id] = b.t0;

  // ══════════════════════════════════════════════════════════════ world: the hero tooth in its bone
  // A bone defect is a painted map laid on the cut face, hidden over the root by the block's own mask, shown up to `level`
  // along y (yFrom appears first). Dark hollow with a red-brown rim.
  const mkDefect = (jaw, rg, yFrom, yTo, paint) => {
    const k = 44, w = Math.round((rg[2] - rg[0]) * k), h = Math.round((rg[3] - rg[1]) * k), cv = new OffscreenCanvas(w, h), c = cv.getContext('2d');
    c.setTransform(k, 0, 0, -k, -rg[0] * k, rg[3] * k); c.lineJoin = c.lineCap = 'round'; paint(c);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
    const g = new THREE.PlaneGeometry(rg[2] - rg[0], rg[3] - rg[1]); g.translate((rg[0] + rg[2]) / 2, (rg[1] + rg[3]) / 2, 0);
    const b = jaw.box, m = new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false });
    const u = { uMask: { value: jaw.maskTex }, uOrg: { value: new THREE.Vector2(b.X0, b.Y0) }, uSize: { value: new THREE.Vector2(b.X1 - b.X0, b.Y1 - b.Y0) }, uLevel: { value: 0 }, uY: { value: new THREE.Vector2(yFrom, yTo) } };
    m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vLoc;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLoc = position.xy;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vLoc; uniform sampler2D uMask; uniform vec2 uOrg, uSize, uY; uniform float uLevel;')
        .replace('#include <map_fragment>', '#include <map_fragment>\nfloat oo = clamp((vLoc.y - uY.x) / (uY.y - uY.x), 0.0, 1.0); diffuseColor.a *= (1.0 - smoothstep(uLevel - 0.1, uLevel, oo)) * (1.0 - smoothstep(0.35, 0.65, texture2D(uMask, (vLoc - uOrg) / uSize).g));'); };
    const mesh = new THREE.Mesh(g, m); mesh.position.z = 0.02; mesh.renderOrder = 4; jaw.group.add(mesh);
    return { mesh, set(l) { mesh.visible = l > 0.001; u.uLevel.value = l * 1.1; } };
  };
  const strokeDefect = (c, pts, w) => { const P = () => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); };
    c.filter = 'blur(5px)'; c.strokeStyle = '#8E3A36'; c.lineWidth = w + 0.5; P(); c.stroke(); c.filter = 'blur(7px)'; c.strokeStyle = '#12070A'; c.lineWidth = w - 0.25; P(); c.stroke(); c.filter = 'none'; };
  const Hw = lazy(() => {
    const rig = st.rig('hero');
    const tooth = teeth.premolar(rig, { view: 'cut', cut: 'fl', canals: 'filled', restoration: 'composite', pulp: false, shaped: { size: 0.5, taper: 0.08 }, fill: { short: 0.7 }, capRes: 96 });
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: 19.2, pad: 3.4, pxmm: 104, teeth: tissue.row([{ ext: tooth, crownW: 7.25 }], { center: 0 }) });
    polish(jaw, [tooth]);
    const c = tooth.canals[0], g = tooth.group, R0 = jaw.tooth[0].spec.roots[0], LEN = R0.len, sideX = (s, k) => R0.side(s, k)[0], AP = R0.apex;
    // paths in block millimetres (y = 0 at the CEJ). The facial side is on the right.
    const sidePts = (k, s0, s1, off, n = 30) => { const a = []; for (let i = 0; i <= n; i++) { const s = lerp(s0, s1, i / n); a.push([sideX(s, k) + k * off, -LEN * s]); } return a; };
    const jPath = off => { const a = sidePts(1, 0.15, 0.95, off), r = off + 0.55; for (let i = 1; i < 12; i++) { const q = (i / 12) * PI; a.push([AP[0] + Math.cos(-q) * r, AP[1] + 0.35 + Math.sin(-q) * r]); } return a.concat(sidePts(-1, 0.95, 0.74, off, 8)); };
    const rg = [-7.4, -18.6, 7.4, 0.5];
    const dSlit = mkDefect(jaw, rg, -2.0, -LEN * 0.9, c2 => strokeDefect(c2, sidePts(1, 0.15, 0.88, 0.42), 0.95));          // b4: tall, narrow, facial
    const dTip = mkDefect(jaw, rg, -LEN * 0.8, -LEN * 0.8 - 0.01, c2 => strokeDefect(c2, jPath(0.7).slice(26), 1.7));      // b5: round the tip and just past it
    const dSide = mkDefect(jaw, rg, -LEN, -1.9, c2 => strokeDefect(c2, sidePts(1, 0.15, 0.97, 0.7), 1.7));                 // b5: widens up the facial side
    const dWide = mkDefect(jaw, rg, -1.6, -6.6, c2 => { c2.filter = 'blur(6px)'; for (const [col, e] of [['#9A4640', 0.3], ['#4E211D', 0]]) { c2.fillStyle = col; c2.beginPath(); c2.moveTo(sideX(0.13, 1) - 1, -1.75); c2.lineTo(sideX(0.13, 1) + 4.3 + e, -1.75); c2.quadraticCurveTo(sideX(0.3, 1) + 2.6 + e, -5.4 - e, sideX(0.36, 1) - 0.5, -5.2 - e); c2.closePath(); c2.fill(); } c2.filter = 'none'; });   // b6: wide, shallow saucer
    // the fracture: a jagged dark slit in the dentine beside the filling, gold light behind it; shown from the apex upward
    const R = mulberry32(5), cp = [], CS = CRSIDE; for (let u = c.uEnd - 0.5; u > 3.2; u -= 0.3) { const p = c.at(u), o = c.radius(u) + 0.3 + 0.17 * (R() - 0.5) + 0.09 * Math.sin(u * 2.2); cp.push([p.x + CS * o * p.nx, p.y + CS * o * p.ny]); }
    const ribbon = (w, z, mat) => { const v = [], ix = []; cp.forEach((p, i) => { const a = cp[Math.max(0, i - 1)], b = cp[Math.min(cp.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ww = w * (0.55 + 0.45 * Math.sin((i / (cp.length - 1)) * PI) + 0.25 * ((i * 7) % 3 === 0)); v.push(p[0] - (dy / l) * ww, p[1] + (dx / l) * ww, z, p[0] + (dy / l) * ww, p[1] - (dx / l) * ww, z); if (i) { const k = i * 2; ix.push(k - 2, k - 1, k, k - 1, k + 1, k); } });
      const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); ge.setIndex(ix); const m = new THREE.Mesh(ge, mat); m.renderOrder = 6; g.add(m); return m; };
    const glowM = new THREE.MeshBasicMaterial({ color: '#FFC83C', transparent: true, depthWrite: false, side: THREE.DoubleSide }), darkM = new THREE.MeshBasicMaterial({ color: '#170C06', side: THREE.DoubleSide, transparent: true, depthWrite: false });
    const crG = ribbon(0.2, c.z + 0.05, glowM), crD = ribbon(0.085, c.z + 0.06, darkM), NI = (cp.length - 1) * 6;
    const probe = tools.probe(rig, { type: 'unc15', env: 1.8 }); probe.group.traverse(o => { if (o.isMesh && o.material && o.material.metalness > 0.5) { const m = o.material = o.material.clone(); m.metalness = 0.55; m.roughness = 0.3; m.color.set('#EEF2F8'); m.envMapIntensity = 2.6; m.emissive = new THREE.Color('#59616E'); if (m.map) m.emissiveMap = m.map; } }); probe.group.scale.set(1.35, 1, 1.35);
    const lp = (x, y, z = 0.1) => jaw.pt(x, y, z), wallM = tooth.parts.wallC ? tooth.parts.wallC.material : null, wall0 = wallM ? wallM.color.clone() : null;
    // s: { crack 0..1 (from the apex up), glow 0..1, slit, tip, side, wide (levels 0..1), gp 0..1, open (no restoration), probe: { x, y, rot } | null (tip, block mm) }
    const set = (s = {}) => {
      const cr = s.crack || 0; crG.visible = crD.visible = cr > 0.01; crG.geometry.setDrawRange(0, Math.round((NI * cr) / 6) * 6); crD.geometry.setDrawRange(0, Math.round((NI * cr) / 6) * 6); glowM.opacity = s.glow ?? 0.9;
      dSlit.set(s.slit || 0); dTip.set(s.tip || 0); dSide.set(s.side || 0); dWide.set(s.wide || 0);
      tooth.set({ gp: s.gp ?? 1 }); if (wallM) { if ((s.gp ?? 1) < 0.98) wallM.color.set('#3E2F1E'); else wallM.color.copy(wall0); }
      probe.group.visible = !!s.probe; if (s.probe) { const w = lp(s.probe.x, s.probe.y, 0.55); probe.set({ pos: [w.x, w.y, w.z], rot: [0, s.probe.turn ?? 0, s.probe.rot || 0] }); }
    };
    return { rig, tooth, jaw, c, LEN, AP, set, lp, sideX, jPath, cp, crackPt: f => { const p = cp[Math.round(clamp(f) * (cp.length - 1))]; return tooth.pt([p[0], p[1], c.z + 0.1]); } };
  });
  const aimH = (lx, ly, sx, sy, ppm, o) => { const H = Hw(), p = H.lp(lx, ly, 0); st.aim(p.x, p.y, sx, sy, ppm, o); };
  const drawH = (ctx, t, state, o = {}) => { const H = Hw(); st.draw(ctx, H.rig, t, tt => H.set(state(tt)), { ...JL(t), bloom: 0.22, ...o }); };
  const goldPath = (ctx, pts, p, o = {}) => { if (p <= 0) return; const H = Hw(); polyline(ctx, pts.map(q => pv(H.lp(q[0], q[1]))), { color: GOLD, width: o.width || 6, glow: 18, p, alpha: o.alpha ?? 1 }); };

  // ══════════════════════════════════════════════════════════════ world: the CBCT slice as a plate, the loose line as a ribbon
  const CW = 14.2, CH = 16.4, CY = -8.0, SL = 8.4, SY0 = -11.6 - CY;
  const Sw = lazy(() => {
    const rigX = st.rig('xray'), rig = st.rig('card');
    const jaw = tissue.jaw(rigX, { arch: 'mandible', teeth: tissue.row(['premolar', { kind: 'premolar', pulp: 'none', fill: true }, 'premolar'], { center: 1 }), depth: 19, pad: 2, cell: 0.56, strut: 0.3 });
    const scan = tissue.scan(jaw, { mode: 'cbct', region: [-CW / 2, CY - CH / 2, CW / 2, CY + CH / 2], pxmm: 120 });
    const W = Math.round(CW * 120), Hh = Math.round(CH * 120), cv = new OffscreenCanvas(W, Hh), c = cv.getContext('2d'); scan.draw(c, 0, 0, W, Hh, { lesions: [{ tooth: 1, root: 0, size: 1.15 }], r: 0, frame: false });
    // grade the blue slice to a believable grey scan with only a faint blue tint
    { const im = c.getImageData(0, 0, W, Hh), d = im.data; for (let i = 0; i < d.length; i += 4) { let v = (0.25 * d[i] + 0.6 * d[i + 1] + 0.15 * d[i + 2]) / 255; v = Math.pow(v, 0.82); v = clamp((v - 0.03) * 1.08); d[i] = 255 * v * 0.9; d[i + 1] = 255 * v * 0.95; d[i + 2] = 255 * Math.min(1, v * 1.04 + 0.012); } c.putImageData(im, 0, 0); }
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    const door = new THREE.Group(), inner = new THREE.Group(); door.position.x = -CW / 2; inner.position.x = CW / 2; door.add(inner); rig.add(door);
    const body = new THREE.Mesh(new THREE.BoxGeometry(CW + 0.7, CH + 0.7, 0.5), new THREE.MeshStandardMaterial({ color: '#0B1226', metalness: 0.85, roughness: 0.3, envMapIntensity: 1.5 })); body.position.z = -0.27; inner.add(body);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(CW, CH), new THREE.MeshStandardMaterial({ color: '#05070B', emissive: '#FFFFFF', emissiveMap: tx, emissiveIntensity: 0.62, roughness: 0.42, metalness: 0, envMapIntensity: 0.22 })); inner.add(face);
    const gold = new THREE.MeshStandardMaterial({ color: '#D9A93A', metalness: 0.6, roughness: 0.42, envMapIntensity: 1.2, emissive: '#6A4A0C' });
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 0.62), gold); m.position.set(sx * (CW / 2 + 0.05), sy * (CH / 2 + 0.05), -0.24); inner.add(m); }
    // the line: a jagged ribbon. Rows from its lower end (s = 0) to its top (s = 1)
    const N = 56, R = mulberry32(3), jag = []; for (let i = 0; i <= N; i++) jag.push(0.2 * ((i % 8 < 4 ? i % 8 : 8 - (i % 8)) / 4 - 0.5) * (0.6 + R()) + 0.1 * (R() - 0.5));
    const mkStrip = mat => { const g = new THREE.BufferGeometry(), ix = []; g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array((N + 1) * 6), 3)); for (let i = 0; i < N; i++) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } g.setIndex(ix); const m = new THREE.Mesh(g, mat); m.frustumCulled = false; inner.add(m); return m; };
    const shadow = mkStrip(new THREE.MeshBasicMaterial({ color: '#000104', transparent: true, opacity: 0.72, depthWrite: false })); shadow.renderOrder = 2;
    const strip = mkStrip(new THREE.MeshStandardMaterial({ color: '#060B22', roughness: 0.32, metalness: 0.25, envMapIntensity: 1.6, side: THREE.FrontSide })); strip.renderOrder = 3;
    const back = new THREE.Mesh(strip.geometry, new THREE.MeshStandardMaterial({ color: '#AEB9CE', roughness: 0.6, metalness: 0, envMapIntensity: 0.6, side: THREE.BackSide })); back.frustumCulled = false; back.renderOrder = 3; inner.add(back);
    const HW = 0.3, Rc = 0.85, AMAX = 2.55;
    const rowAt = (i, s) => { const u = i / N; let x = jag[i]; const p = clamp(s.peel || 0), f = 1 - p; let y = SY0 + u * SL, z = 0.05;
      if (u > f) { const d = (u - f) * SL, a = Math.min(d / Rc, AMAX), q = Math.max(0, d - Rc * AMAX); y = SY0 + f * SL + Rc * Math.sin(a) + q * Math.cos(a); z = 0.05 + Rc * (1 - Math.cos(a)) + q * Math.sin(a); x += (s.lean ?? 0.55) * (z - 0.05); }
      const fr = s.free || 0; if (fr > 0) { const dr = s.drift || [0, 0, 0], cy = SY0 + SL / 2, yy = (u - 0.5) * SL, zz = 1.3 + 0.4 * Math.sin(u * 4 + (s.ph || 0)), co = Math.cos(dr[2]), si = Math.sin(dr[2]); const X = x * co - yy * si + dr[0], Y = x * si + yy * co + cy + dr[1]; return [lerp(x, X, fr), lerp(y, Y, fr), lerp(z, zz, fr), co, si]; }
      return [x, y, z, 1, 0]; };
    // s: { open (rad, the plate swings on its left edge), line: bool, peel 0..1 (from the top), free 0..1, drift: [dx, dy, rot], ph }
    const set = (s = {}) => {
      door.rotation.y = -(s.open || 0); strip.visible = back.visible = shadow.visible = s.line !== false; if (!strip.visible) return;
      const P = strip.geometry.attributes.position, S = shadow.geometry.attributes.position;
      for (let i = 0; i <= N; i++) { const [x, y, z, co, si] = rowAt(i, s), k = i * 2; P.setXYZ(k, x - HW * co, y - HW * si, z); P.setXYZ(k + 1, x + HW * co, y + HW * si, z); const o = Math.max(0, z - 0.05); S.setXYZ(k, x - HW * co * 1.2 + 0.1 + o * 0.5, y - HW * si - 0.08 - o * 0.36, 0.02); S.setXYZ(k + 1, x + HW * co * 1.2 + 0.1 + o * 0.5, y + HW * si - 0.08 - o * 0.36, 0.02); }
      P.needsUpdate = S.needsUpdate = true; strip.geometry.computeVertexNormals(); shadow.material.opacity = 0.72 * (1 - 0.45 * (s.free || 0));
    };
    return { rig, set, cv, mid: s => { const r = rowAt(Math.round(N / 2), s); return [r[0], r[1], r[2]]; } };
  });
  const CL = t => ({ ...ML, exposure: 0.9, envAngle: 0.6 + 0.5 * Math.sin(t * 0.8) });

  // ══════════════════════════════════════════════════════════════ world: two felt trays of 65 small teeth (b2)
  const TC = 13, TR = 5, PX = 24, PY = 26, TY = 70, PLAIN = [4, 11, 19, 27, 30, 38, 45, 52, 60], LINED = [...Array(65).keys()].filter(i => !PLAIN.includes(i));
  const Yw = lazy(() => {
    const rig = st.rig('trays'), G = new THREE.Group(); G.scale.setScalar(0.2); rig.add(G);
    const prof = [[0, -14], [1.3, -13.5], [2.8, -10], [4.0, -5], [4.7, -1], [5.0, 0], [6.0, 2], [6.5, 4.2], [5.9, 6.4], [3.9, 7.6], [0, 8]].map(p => new THREE.Vector2(p[0], p[1]));
    const sp = new THREE.SplineCurve(prof).getPoints(40), tg = new THREE.LatheGeometry(sp, 28); tg.scale(1, 1, 0.6);
    { const P = tg.attributes.position, col = new Float32Array(P.count * 3), a = new THREE.Color('#D9BE86'), b = new THREE.Color('#F6F4EC'), q = new THREE.Color(); for (let i = 0; i < P.count; i++) { q.copy(a).lerp(b, clamp((P.getY(i) + 0.1) / 0.8)); col.set([q.r, q.g, q.b], i * 3); } tg.setAttribute('color', new THREE.BufferAttribute(col, 3)); tg.computeVertexNormals(); }
    const felt = new THREE.MeshStandardMaterial({ color: '#0E1A4C', roughness: 0.9, metalness: 0 }), gold = new THREE.MeshStandardMaterial({ color: '#D9A93A', metalness: 1, roughness: 0.25, envMapIntensity: 2.6 });
    const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3();
    const pos = i => [((i % TC) - (TC - 1) / 2) * PX, (2 - Math.floor(i / TC)) * PY + 3];
    // the scan line: a thin jagged strip that lies ON the root
    const zig = (() => { const v = [], ix = [], n = 7; for (let i = 0; i <= n; i++) { const y = lerp(-6.4, 6.4, i / n), x = (i % 2 ? 0.75 : -0.75) * (i === 0 || i === n ? 0.3 : 1); v.push(x - 1.05, y, 0, x + 1.05, y, 0); if (i) { const q = i * 2; ix.push(q - 2, q - 1, q, q - 1, q + 1, q); } } const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); ge.setIndex(ix); ge.computeVertexNormals(); return ge; })();
    const trays = [1, -1].map((sg, k) => { const g = new THREE.Group(); g.position.y = sg * TY; G.add(g);
      const base = new THREE.Mesh(new THREE.BoxGeometry(TC * PX + 8, TR * PY + 8, 5), felt); base.position.z = -6; g.add(base);
      const rim = new THREE.Mesh(new THREE.BoxGeometry(TC * PX + 13, TR * PY + 13, 3.4), gold); rim.position.z = -7.2; g.add(rim);
      const tm = new THREE.InstancedMesh(tg, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.4, clearcoat: 0.4, clearcoatRoughness: 0.3, envMapIntensity: 1.1 }), 65); tm.frustumCulled = false; g.add(tm);
      for (let i = 0; i < 65; i++) { const [x, y] = pos(i); E.set(0, 0, 0.05 * Math.sin(i * 12.9)); Q.setFromEuler(E); M4.compose(P3.set(x, y, 0), Q, S3.set(1, 1, 1)); tm.setMatrixAt(i, M4); }
      if (k === 0) { const cm = new THREE.InstancedMesh(new THREE.BoxGeometry(1.7, 12.6, 0.3), new THREE.MeshBasicMaterial({ color: '#FFB81F' }), 65); cm.frustumCulled = false; g.add(cm);
        for (let i = 0; i < 65; i++) { const [x, y] = pos(i); E.set(0, 0, 0.07 * Math.sin(i * 7.3)); Q.setFromEuler(E); M4.compose(P3.set(x + 1.1 + 0.3 * Math.sin(i * 3.1), y - 7.0, 3.4), Q, S3.set(1, 1, 1)); cm.setMatrixAt(i, M4); } }
      const lm = new THREE.InstancedMesh(zig, new THREE.MeshBasicMaterial({ color: '#0B1440', side: THREE.DoubleSide }), 56); lm.frustumCulled = false; g.add(lm);
      const sm = new THREE.InstancedMesh(zig, new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide }), 56); sm.frustumCulled = false; g.add(sm);
      return { g, lm, sm }; });
    // s: { n: [lines laid in the top tray, in the bottom tray] (0..56), dx: [slide-in offsets] }
    const set = (s = {}) => trays.forEach((T2, k) => { T2.g.position.x = (s.dx && s.dx[k]) || 0; const n = (s.n && s.n[k]) || 0;
      LINED.forEach((i, j) => { const [x, y] = pos(i), q = ease.out3(clamp(n - j)); E.set(0, 0, -0.1 + 0.06 * Math.sin(i * 5.7)); Q.setFromEuler(E); M4.compose(P3.set(x - 1.5, y - 6.6, 4.2 + 6 * (1 - q)), Q, S3.setScalar(q > 0 ? 0.3 + 0.7 * q : 0)); T2.lm.setMatrixAt(j, M4); M4.compose(P3.set(x - 0.5 + 1.5 * (1 - q), y - 7.5 - 1.5 * (1 - q), 3.9), Q, S3.setScalar(q > 0 ? 0.3 + 0.7 * q : 0)); T2.sm.setMatrixAt(j, M4); }); T2.lm.instanceMatrix.needsUpdate = T2.sm.instanceMatrix.needsUpdate = true; });
    return { rig, set, at: (k, i) => { const [x, y] = pos(i); return [x * 0.2, (y + (k ? -TY : TY)) * 0.2]; } };
  });

  // ══════════════════════════════════════════════════════════════ world: ten root slices (b3)
  const SXS = [-2, -1, 0, 1, 2].map(i => i * 7.0), ROWY = [10.9, -5.5];
  const Xw = lazy(() => {
    const rig = st.rig('slices'), B3 = 3.4;
    const sl = ROWY.map((y, k) => SXS.map(x => teeth.rootSlice(rig, { shape: 'oval', canals: 'filled', vrf: false, h: 1.3, pos: [x, y, 0], capRes: 80 })));
    const flat = (pts, y, mat, ro) => { const v = [], ix = []; pts.forEach((p, i) => { v.push(p[0], y, p[1], p[2], y, p[3]); if (i) { const q = i * 2; ix.push(q - 2, q, q - 1, q - 1, q, q + 1); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.renderOrder = ro || 0; return m; };
    // a ribbon along a polyline in the face plane: [[x, z, halfWidth], ...]
    const ribbon = (line, y, mat, ro) => flat(line.map((p, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [p[0] - (dz / l) * p[2], p[1] + (dx / l) * p[2], p[0] + (dz / l) * p[2], p[1] - (dx / l) * p[2]]; }), y, mat, ro);
    const pdlM = new THREE.MeshStandardMaterial({ color: '#B96468', roughness: 0.6, side: THREE.DoubleSide }), lamM = new THREE.MeshStandardMaterial({ color: '#D9CDA6', roughness: 0.7, side: THREE.DoubleSide }), boneM = new THREE.MeshPhysicalMaterial({ color: '#BFA873', roughness: 0.75, clearcoat: 0.2, clearcoatRoughness: 0.5, side: THREE.DoubleSide }), wallM = new THREE.MeshStandardMaterial({ color: '#A8946A', roughness: 0.85, side: THREE.DoubleSide }), marM = new THREE.MeshStandardMaterial({ color: '#8A3F38', roughness: 0.6 });
    const darkM = new THREE.MeshBasicMaterial({ color: '#1B0E07', side: THREE.DoubleSide }), goldM = new THREE.MeshBasicMaterial({ color: '#FFC636', side: THREE.DoubleSide }), lineM = new THREE.MeshStandardMaterial({ color: '#081038', roughness: 0.35, metalness: 0.2, envMapIntensity: 1.5, side: THREE.DoubleSide }), shM = new THREE.MeshBasicMaterial({ color: '#000208', transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide });
    let drop = null, dropSh = null;
    sl.forEach((row, k) => row.forEach((h, i) => { const m = h.parts.face.material; m.clearcoat = 0.5; m.clearcoatRoughness = 0.25; m.color.setScalar(0.7); m.envMapIntensity = 0.5;
      // the socket round the root: ONE smooth ligament band, lamina dura, a collar of bone with marrow spaces
      const P = h.parts.side.geometry.attributes.position, rim = []; for (let q = 0; q < P.count; q += 2) rim.push([P.getX(q), P.getZ(q)]); rim.push(rim[0]);
      const off = d => rim.map(p => { const r = Math.hypot(p[0], p[1]), f = (r + d) / r; return [p[0] * f, p[1] * f]; }), ring = (d0, d1, y, mat) => { const a = off(d0), b = off(d1); return flat(a.map((p, j) => [p[0], p[1], b[j][0], b[j][1]]), y, mat); };
      h.tilt.add(ring(-0.02, 0.27, 0.002, pdlM), ring(0.27, 0.45, 0.004, lamM), ring(0.45, 1.05, 0.003, boneM));
      { const o = off(1.05), v = [], ix = []; o.forEach((p, j) => { v.push(p[0], 0.003, p[1], p[0] * 0.97, -1.5, p[1] * 0.97); if (j) { const q = j * 2; ix.push(q - 2, q - 1, q, q - 1, q + 1, q); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); h.tilt.add(new THREE.Mesh(g, wallM)); }
      { const R = mulberry32(31 + k * 5 + i), n = 11; for (let j = 0; j < n; j++) { const o = off(0.62 + 0.28 * R()), p = o[Math.floor(((j + 0.9 * R()) / n) * (o.length - 1))], d = new THREE.Mesh(new THREE.CircleGeometry(0.07 + 0.1 * R(), 14), marM); d.rotation.x = -PI / 2; d.scale.set(1 + 0.5 * R(), 1, 1); d.rotation.z = R() * 3; d.position.set(p[0], 0.006, p[1]); h.tilt.add(d); } }
      // the real fracture (top row): one clean, slightly kinked slit from the filling to both root surfaces, gold light in it
      if (k === 0) { const R = mulberry32(11 + i * 7); for (const sd of [1, -1]) { const k1 = 0.13 * (R() - 0.5) * 2, k2 = 0.12 * (R() - 0.5) * 2, k3 = 0.06 * (R() - 0.5) * 2, z = f => sd * lerp(0.66, B3 + 0.02, f);
          const L = w => [[0, z(0), w * 1.15], [k1, z(0.3), w], [k2, z(0.62), w * 0.9], [k3, z(1), w * 0.7]];
          h.tilt.add(ribbon(L(0.15), 0.012, darkM, 2), ribbon(L(0.05), 0.018, goldM, 3)); } }
      // the loose scan line, dropped on ONE whole root (bottom row): it lies on top and casts a shadow
      if (k === 1 && i === 1) { const L = w => [[0.06, -2.7, w], [-0.14, -1.6, w], [0.12, -0.5, w], [-0.1, 0.6, w], [0.13, 1.7, w], [-0.03, 2.7, w]]; dropSh = ribbon(L(0.3), 0.02, shM, 2); drop = ribbon(L(0.24), 0, lineM, 3); h.tilt.add(dropSh, drop); } }));
    // s: { inn: i => 0..1 slices rise into place, drop 0..1 the loose line lands on the one whole root }
    const set = (s = {}) => { sl.forEach((row, k) => row.forEach((h, i) => { const q = s.inn ? s.inn(k * 5 + i) : 1; h.group.visible = q > 0.01; h.group.position.set(SXS[i], ROWY[k] - (1 - q) * 3, 0); h.group.scale.setScalar(0.6 + 0.4 * q); }));
      const d = s.drop || 0; drop.visible = dropSh.visible = d > 0.01; drop.position.set(0, 0.12 + 3.2 * (1 - d), 0); dropSh.position.set(0.25 * (1.4 - d), 0, 0.15 * (1.4 - d)); shM.opacity = 0.55 * d; };
    return { rig, set, sl };
  });

  // ══════════════════════════════════════════════════════════════ world: seeing it. A whole fractured premolar in bone: gum flap + retractor, or forceps (b9)
  const Pw = lazy(() => {
    const rig = st.rig('proof'), V = [0, 0, 0];
    const steel = new THREE.MeshStandardMaterial({ color: '#E9EDF3', metalness: 0.6, roughness: 0.26, envMapIntensity: 2.6, emissive: '#2C323B', side: THREE.DoubleSide });
    const tg = new THREE.Group(); rig.add(tg);
    const tooth = teeth.premolar(rig, { view: 'whole', canals: 'filled', vrf: { side: 'facial', w: 0.2, to: -1.6 } }); tg.add(tooth.group); tooth.set({ reveal: 1 });
    const flapG = new THREE.Group(), extG = new THREE.Group(); rig.add(flapG); rig.add(extG);
    const gumO = new THREE.MeshPhysicalMaterial({ color: '#E38B84', roughness: 0.45, clearcoat: 0.55, clearcoatRoughness: 0.3, envMapIntensity: 0.7 }), gumI = new THREE.MeshPhysicalMaterial({ color: '#B5484A', roughness: 0.5, clearcoat: 0.5, clearcoatRoughness: 0.35, envMapIntensity: 0.6 }), mucM = new THREE.MeshPhysicalMaterial({ color: '#C9605E', roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.25, envMapIntensity: 0.7 });
    const ext = (shape, depth, mat, bev = 0.22) => new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 4, curveSegments: 24 }), mat);
    // ---- under a flap: the convex facial plate with a narrow rounded dehiscence over the root
    { const X0 = -11, X1 = 11, Y0 = -25, Y1 = 2, k = 40, cv = new OffscreenCanvas((X1 - X0) * k, (Y1 - Y0) * k), c = cv.getContext('2d'), R = mulberry32(8);
      c.setTransform(k, 0, 0, -k, -X0 * k, Y1 * k); c.fillStyle = '#E4D5AE'; c.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
      for (let i = 0; i < 700; i++) { c.fillStyle = R() < 0.5 ? `rgba(150,112,74,${0.03 + R() * 0.06})` : `rgba(255,250,232,${0.04 + R() * 0.07})`; c.beginPath(); c.arc(lerp(X0, X1, R()), lerp(Y0, Y1, R()), 0.15 + R() * 0.7, 0, 7); c.fill(); }
      const hole = g => { c.beginPath(); c.moveTo(-1.7 - g, 2); c.lineTo(-1.5 - g, -2.2); c.bezierCurveTo(-1.2 - g, -6.4, -0.95 - g, -8.3 - g, 0.05, -8.3 - g); c.bezierCurveTo(1.05 + g, -8.3 - g, 1.3 + g, -6.4, 1.6 + g, -2.2); c.lineTo(1.8 + g, 2); c.closePath(); };
      const crest = g => { c.beginPath(); c.moveTo(X0, 3); c.lineTo(X0, 0.2 - g); c.bezierCurveTo(-5.5, 0.4 - g, -4.2, -1.9 - g, 0, -2.1 - g); c.bezierCurveTo(4.2, -1.9 - g, 5.5, 0.4 - g, X1, 0.2 - g); c.lineTo(X1, 3); c.closePath(); };
      c.filter = 'blur(10px)'; c.fillStyle = 'rgba(120,84,52,0.55)'; hole(0.25); c.fill(); crest(0.3); c.fill(); c.filter = 'blur(2px)'; c.strokeStyle = 'rgba(96,62,36,0.85)'; c.lineWidth = 0.3; hole(0); c.stroke(); crest(0); c.stroke(); c.filter = 'none';
      c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; hole(0); c.fill(); crest(0); c.fill(); c.globalCompositeOperation = 'source-over';
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
      const g = new THREE.PlaneGeometry(X1 - X0, Y1 - Y0, 66, 54); g.translate((X0 + X1) / 2, (Y0 + Y1) / 2, 0); const P = g.attributes.position;
      for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), tp = Math.pow(clamp(1 + y / 15.5, 0.05, 1), 0.7); P.setZ(i, 2.3 + (0.5 + 2.0 * tp) * Math.exp(-(x / 3.6) * (x / 3.6))); } g.computeVertexNormals();
      flapG.add(new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ map: tx, alphaTest: 0.5, transparent: false, roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.4, envMapIntensity: 0.6, side: THREE.DoubleSide })));
      const back = new THREE.Mesh(new THREE.PlaneGeometry(30, 34), new THREE.MeshBasicMaterial({ color: '#1C0A0B' })); back.position.set(0, -12, -1.5); flapG.add(back); }
    // gingiva that stays: left of the vertical releasing cut, and the mucosa below the hinge
    const HY = -9.3, RX = -3.5;
    { const a = new THREE.Shape(); a.moveTo(-13, -26); a.lineTo(RX - 0.12, -26); a.lineTo(RX - 0.12, 3.0); a.quadraticCurveTo(-5.2, 2.6, -7, 1.3); a.quadraticCurveTo(-9, 2.8, -13, 3.0); a.closePath(); const m = ext(a, 0.9, gumO); m.position.z = 4.5; flapG.add(m);
      const b2 = new THREE.Shape(); b2.moveTo(RX + 0.1, -26); b2.lineTo(13, -26); b2.lineTo(13, HY - 0.1); b2.lineTo(RX + 0.1, HY - 0.1); b2.closePath(); const n = ext(b2, 0.9, mucM); n.position.z = 4.5; flapG.add(n); }
    // the flap: full thickness, scalloped margin, hinged at its base. Outer face coral, inner face red.
    const hinge = new THREE.Group(); hinge.position.set(0, HY, 4.5); flapG.add(hinge);
    { const f = new THREE.Shape(), T = -HY; f.moveTo(RX + 0.1, 0); f.lineTo(13, 0); f.lineTo(13, T + 3.0); f.quadraticCurveTo(9, T + 2.8, 7, T + 1.3); f.quadraticCurveTo(5.2, T + 2.6, 3.5, T + 3.0); f.quadraticCurveTo(2.4, T + 1.0, 0, T + 0.9); f.quadraticCurveTo(-2.4, T + 1.0, RX + 0.1, T + 3.0); f.closePath();
      const o = ext(f, 0.42, gumO, 0.16); o.position.z = 0.5; const i2 = ext(f, 0.42, gumI, 0.16); i2.position.z = 0; hinge.add(o, i2); }
    // retractor: a curved steel blade with a lip, holding the flap down
    const ret = new THREE.Group(); flapG.add(ret);
    { const g = new THREE.PlaneGeometry(5.8, 16, 10, 40); g.translate(0, -8, 0); const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), lip = clamp((y + 1.6) / 1.6); P.setZ(i, 0.5 * (x / 2.6) * (x / 2.6) - 1.4 * lip * lip + 0.02 * y * y * 0.3); } g.computeVertexNormals(); ret.add(new THREE.Mesh(g, steel)); }
    // ---- extracted: a rounded ridge of gingiva with the socket opening, a dark clot in it, forceps on the crown
    { const r = new THREE.Shape(); r.moveTo(-6.6, -16); r.lineTo(-6.6, -2.4); r.bezierCurveTo(-6.6, 0.3, -5.2, 1.0, -3.6, 1.0); r.lineTo(3.6, 1.0); r.bezierCurveTo(5.2, 1.0, 6.6, 0.3, 6.6, -2.4); r.lineTo(6.6, -16); r.closePath();
      const g = new THREE.ExtrudeGeometry(r, { depth: 30, bevelEnabled: false, curveSegments: 24 }); g.translate(0, 0, -15); g.rotateY(PI / 2); extG.add(new THREE.Mesh(g, gumO));
      const hole = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ color: '#16060A' })); hole.rotation.x = -PI / 2; hole.scale.set(2.75, 3.75, 1); hole.position.y = 1.02; extG.add(hole);
      const cuff = new THREE.Mesh(new THREE.TorusGeometry(1, 0.17, 14, 64), gumO); cuff.rotation.x = -PI / 2; cuff.scale.set(2.95, 3.95, 2.2); cuff.position.y = 0.92; extG.add(cuff);
      const clot = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20), new THREE.MeshStandardMaterial({ color: '#4A1013', roughness: 0.92, metalness: 0, envMapIntensity: 0.15 })); clot.scale.set(2.45, 0.5, 3.4); clot.position.y = 0.55; extG.add(clot); }
    const fg = new THREE.Group(); tg.add(fg);
    { const prof = [[3.75, 0.5], [4.35, 2.2], [4.75, 4.8], [4.5, 7.6], [3.5, 10.5], [2.6, 14], [2.3, 24]].map(q => new THREE.Vector2(q[0], q[1])), pts = new THREE.SplineCurve(prof).getPoints(50);
      for (const ph of [0, PI]) { const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 26, ph - 0.4, 0.8), steel); m.scale.x = 0.8; fg.add(m); } }
    // s: { mode: 'flap' | 'ext', flap 0..1, lift mm }
    const set = (s = {}) => { const fl = s.mode !== 'ext', f = s.flap || 0; flapG.visible = fl; extG.visible = fg.visible = !fl; tg.position.y = fl ? 0 : s.lift || 0;
      hinge.rotation.x = 2.5 * f; const r = clamp((f - 0.55) / 0.45); ret.visible = fl && r > 0; ret.position.set(1.4, HY - 0.9 - 5 * (1 - r), 8.4); ret.rotation.set(-0.45, 0, 0.12); };
    return { rig, set, tooth };
  });

  // ══════════════════════════════════════════════════════════════ scenes
  // ---- b4: read the bone. The fractured root in its bone; a tall narrow defect opens down the facial side. 9 of 27 line, 25 of 27 bone loss.
  const t4b = at('b4', 'bone') - 0.12, t4l = at('b4', 'line') - 0.3, t4t = at('b4', 'third') - 0.08, t4v = at('b4', 'vertical') - 0.3, t4n = at('b4', 'nearly') - 0.08;
  const slats = (ctx, x, y, w, n, of, col, q) => { const g = w / of; for (let i = 0; i < of; i++) { const on = i < n && q > i * 0.012; rrect(ctx, x + i * g, y, g - 4, 64, 3, { fill: on ? col : rgba('#FFFFFF', 0.1), shadow: on ? 0 : 0 }); } if (q > 0) glow(ctx, x + (n * g) / 2, y + 32, 120, col, 0.16 * clamp(1.4 - q)); };
  const s4 = {
    id: 'bone', t0: T.b4 - 0.25, t1: T.b5 + 0.25, accent: '#B8862A',
    state(t) { return { crack: 1, glow: 0.75 + 0.2 * Math.sin(t * 5), slit: ease.io2(inv(t4b, t4b + 1.3, t)) }; },
    draw(ctx, t) {
      const H = Hw(), z = ease.io2(inv(this.t0, this.t1, t));
      aimH(0, -7.2, lerp(338, 352, z), 975, lerp(45, 47.5, z), { az: lerp(-0.12, 0.08, z), el: 0.04 });
      drawH(ctx, t, tt => this.state(tt)); clearHead(ctx); eraseBelow(ctx, 1300, 1345); eraseRight(ctx, 566, 628);
      const f = pv(H.crackPt(0.62)), d = pv(H.lp(H.sideX(0.42, 1) + 0.6, -H.LEN * 0.42));
      tagIn(ctx, f[0], f[1], -150, -120, 'FRACTURE', sw(t, this.t0 + 0.35, this.t1 - 0.2, 0.35), GOLD);
      tagIn(ctx, d[0], d[1] + 150, -40, 150, 'BONE LOSS', sw(t, t4b + 0.5, this.t1 - 0.2, 0.35), C.red);
      const gq = sw(t, t4n, t4n + 0.9, 0.3); if (gq > 0) glow(ctx, d[0], d[1], 210, GOLD, 0.3 * gq);
      const card = (y, title, n, col, tIn, tVal) => enter(ctx, t, tIn, () => { panel(ctx, 612, y, 412, 318, { accent: col }); disp(ctx, title, 634, y + 58, { size: 36, color: C.ink }); nOf(ctx, n, '27', 626, y + 196, t - tVal, { size: 158, color: col, small: 54 }); slats(ctx, 630, y + 222, 366, +n, 27, col, t - tVal); });
      card(600, 'Line seen', '9', STEEL, t4t - 0.3, t4t); card(940, 'Vertical bone loss', '25', GOLD, t4n - 0.3, t4n);
    },
  };

  // ---- b5: follow the J. A gold thread draws the J; the gap spreads under the tip, then widens up the facial side and fills it.
  const t5j = at('b5', 'J') - 0.1, t5t = at('b5', 'tip') - 0.1, t5s = at('b5', 'up') - 0.1, t5p = at('b5', 'around') - 0.2;
  const s5 = {
    id: 'jay', t0: T.b5 - 0.25, t1: T.b6 + 0.25, accent: '#B8862A',
    state(t) { return { crack: 1, glow: 0.7, slit: 1, tip: ease.io2(inv(t5t, t5t + 0.45, t)), side: ease.io2(inv(t5s, t5s + 0.7, t)) }; },
    draw(ctx, t) {
      const H = Hw(), z = ease.io2(inv(this.t0, this.t1, t));
      aimH(0, -7.6, lerp(655, 640, z), 965, lerp(46, 49, z), { az: lerp(0.08, -0.1, z), el: 0.04 });
      drawH(ctx, t, tt => this.state(tt)); clearHead(ctx); eraseBelow(ctx, 1300, 1345);
      goldPath(ctx, H.jPath(0.75), ease.io2(inv(t5j, t5j + 0.7, t)), { alpha: 0.95 });
      const a = pv(H.lp(H.AP[0], H.AP[1] - 1.5)), f = pv(H.lp(H.sideX(0.3, 1) + 1.5, -H.LEN * 0.3));
      tagIn(ctx, a[0] - 60, a[1] - 40, -150, -120, 'ROOT TIP', sw(t, t5t, this.t1 - 0.2, 0.3), GOLD);
      tagIn(ctx, f[0], f[1], 40, -150, 'FACIAL', sw(t, t5s, this.t1 - 0.2, 0.3), GOLD);
      enter(ctx, t, t5p, () => { const x = 56, y = 596, tv = t5p + 0.3;
        panel(ctx, x, y, 400, 524, { accent: GOLD }); mono(ctx, 'J-SHAPED DEFECT', x + 28, y + 54, { size: 30, color: C.ink });
        nOf(ctx, '34', '65', x + 24, y + 196, t - tv, { size: 156, color: GOLD, small: 50 }); hud.meter(ctx, x + 28, y + 216, 344 * (34 / 65) * prog(t, tv, 0.5, ease.out3), 16, 1, GOLD); disp(ctx, 'fractured', x + 28, y + 272, { size: 36, weight: 700 });
        nOf(ctx, '12', '65', x + 24, y + 420, t - tv - 0.25, { size: 156, color: STEEL, small: 50 }); hud.meter(ctx, x + 28, y + 440, 344 * (12 / 65) * prog(t, tv + 0.25, 0.5, ease.out3), 16, 1, STEEL); disp(ctx, 'not fractured', x + 28, y + 496, { size: 36, weight: 700 }); });
    },
  };

  // ---- b1: the scan. A dark line lies on the root, its top already curling. On "line" it presses flat; from "root" to "intact" it peels off and drifts away. The root under it is whole.
  const t1l = at('b1', 'line') - 0.2, t1r = at('b1', 'root') - 0.05, t1i = at('b1', 'intact');
  const s1 = {
    id: 'scan', t0: 0, t1: T.b2 + 0.25, accent: '#2A5FD0', fadeIn: 0,
    state(t) {
      const flat = ease.io2(inv(t1l, t1l + 0.3, t)), pe = ease.io2(inv(t1r - 0.12, t1r + 0.5, t)), fr = ease.io2(inv(t1r + 0.42, t1i + 0.12, t));
      return { peel: Math.max((0.2 + 0.035 * Math.sin(t * 5.2)) * (1 - flat), pe), lean: 0.5, free: fr, drift: [4.3 * fr + 0.12 * Math.sin(t * 2.1), -1.2 * fr, -0.42 * fr + 0.04 * Math.sin(t * 3)], ph: t * 2.4 };
    },
    draw(ctx, t) {
      const S = Sw(), z = ease.io2(inv(0, this.t1, t));
      st.aim(0, 0, lerp(492, 470, z), 990, lerp(42, 43.2, z), { az: lerp(-0.2, 0.12, z), el: 0.03 });
      st.draw(ctx, S.rig, t, tt => S.set(this.state(tt)), { ...CL(t), bloom: 0.2 }); fadeTop(ctx, 540, 640);
      if (kit.pass.cover) return;
      const s = this.state(t), m = st.project(...S.mid(s)), r = st.project(0, -1.4, 0), k = st.project(-0.1, 5.2, 0);
      tagIn(ctx, k[0], k[1], 250, -40, 'CBCT', sw(t, 0.1, this.t1 - 0.2, 0.3), SCAN);
      tagIn(ctx, m[0], m[1], 130, 150, 'FRACTURE LINE?', sw(t, 0.5, t1r + 0.1, 0.25), C.ink);
      tagIn(ctx, r[0] - 26, r[1] + 40, -34, 96, 'ROOT INTACT', sw(t, t1i - 0.05, this.t1 - 0.2, 0.25), GOLD);
    },
  };

  // ---- b7: the mirror image. The scan is clean; a ring searches the root and finds no line. On "clear" the plate swings open: the real root behind it is fractured. 70 of 112.
  const t7m = at('b7', 'missing') - 0.1, t7c = at('b7', 'doesn\'t') - 0.1, t7p = t7c + 0.12, swing7 = t => 1.68 * ease.io2(inv(t7c, t7c + 0.62, t));
  const state7 = t => ({ crack: 1, glow: 0.8 + 0.2 * Math.sin(t * 6), slit: 1 });
  const s7 = {
    id: 'door', t0: T.b7 - 0.25, t1: T.b8 + 0.5, accent: '#B8862A',
    draw(ctx, t) {
      const S = Sw(), H = Hw(), op = inv(t7c, t7c + 0.62, t), X = 420, PPM = 43;
      if (op > 0) { aimH(0, CY, X, 950, PPM, { az: 0.05, el: 0.03 }); drawH(ctx, t, state7); eraseRight(ctx, 610, 680); const f = pv(H.crackPt(0.55)); glow(ctx, f[0], f[1], 190, GOLD, 0.22 * op); }
      st.aim(0, 0, X, 950, PPM, { az: 0.05, el: 0.03 });
      st.draw(ctx, S.rig, t, tt => S.set({ line: false, open: swing7(tt) }), { ...CL(t), bloom: 0.2 });
      clearHead(ctx); eraseBelow(ctx, 1310, 1350);
      const q = inv(t7m, t7c, t), rp = st.project(0.05, lerp(4.6, -2.6, ease.io2(q)), 0), ra = sw(t, t7m, t7c + 0.1, 0.2);
      if (ra > 0) { circle(ctx, rp[0], rp[1], 74, { stroke: GOLD, width: 5, glow: 16, alpha: ra }); tagIn(ctx, rp[0] - 74, rp[1], -40, -110, 'NO LINE', ra, GOLD); }
      if (op > 0.6) { aimH(0, CY, X, 950, PPM, { az: 0.05, el: 0.03 }); const f = pv(H.crackPt(0.5)); tagIn(ctx, f[0], f[1], -150, -170, 'FRACTURE', prog(t, t7c + 0.5, 0.3), GOLD); }
      enter(ctx, t, t7p, () => { const x = 640, y = 596, tv = t7p + 0.2, lit = t > t7c + 0.5;
        panel(ctx, x, y, 384, 640, { accent: GOLD }); mono(ctx, 'NO LINE ON CBCT', x + 26, y + 54, { size: 30, color: C.ink });
        nOf(ctx, '70', '112', x + 20, y + 196, t - tv, { size: 156, color: GOLD, small: 44 }); disp(ctx, 'deep pocket', x + 26, y + 246, { size: 38, weight: 700, alpha: prog(t, tv, 0.3) });
        const pa = prog(t, t7c + 0.55, 0.3, ease.outBack); if (pa > 0) { rrect(ctx, x + 26, y + 268, 226, 56, 28, { fill: GOLD, alpha: clamp(pa) }); text(ctx, 'FRACTURED', x + 139, y + 307, { size: 30, weight: 800, fam: F.mono, color: '#141006', align: 'center', track: 2, alpha: clamp(pa) }); }
        for (let i = 0; i < 112; i++) { const cx = x + 30 + (i % 14) * 23.6, cy = y + 350 + Math.floor(i / 14) * 34, on = i < 70 && t > tv + i * 0.004; ctx.save(); ctx.globalAlpha *= on ? 1 : 0.16; ctx.fillStyle = on ? '#E9D9B0' : '#FFFFFF'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 16, cy); ctx.lineTo(cx + 11, cy + 26); ctx.lineTo(cx + 5, cy + 26); ctx.closePath(); ctx.fill(); if (on && lit) { ctx.strokeStyle = '#C98A10'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx + 8, cy + 3); ctx.lineTo(cx + 6.5, cy + 12); ctx.lineTo(cx + 9, cy + 17); ctx.lineTo(cx + 8, cy + 25); ctx.stroke(); } ctx.restore(); } });
    },
  };

  // ---- b6: then probe. Left: the probe walks the sulcus, then drops far down a slit barely wider than itself. Right: a broad shallow saucer. 77% vs about 10%.
  const t6p = at('b6', 'probe') - 0.15, t6d = at('b6', 'deep') - 0.08, t6n = at('b6', 'narrow') - 0.1, t6f = at('b6', 'facial') - 0.1, t6s = at('b6', 'suspicious') - 0.08, t6w = at('b6', 'wide') - 0.08, t6r = at('b6', 'facial') + 0.2;
  const V6 = { ppm: 46, cej: 692, xL: 190, xR: 690, sp: 440 };
  const probeAt = (H, y, dx = 0.42) => ({ x: H.sideX(clamp(-y / H.LEN, 0, 1), 1) + dx, y });
  const floor6 = d => lerp(-5.5, -2.3, Math.pow(clamp(d / 4.3), 1.6));   // the saucer's floor under a probe d mm from the root
  const s6 = {
    id: 'probe', t0: T.b6 - 0.25, t1: T.b7 + 0.25, accent: '#2A5FD0',
    left(t) { const H = Hw(), inn = ease.out3(inv(t6p, t6p + 0.3, t)), dip = c => sw(t, c - 0.15, c + 0.15, 0.13), deep = ease.io3(inv(t6d, t6d + 0.5, t));
      const y = lerp(lerp(9, 3.1, inn) - 2.7 * Math.max(dip(t6p + 0.5), dip(t6p + 0.84)), -7.3, deep); return { crack: 1, glow: 0.5, slit: 0.64, probe: { ...probeAt(H, y), rot: -0.1 - 0.03 * deep } }; },
    right(t) { const H = Hw(), inn = ease.out3(inv(t6r, t6r + 0.45, t)), swing = Math.sin((t - t6r) * 4.4) * inv(t6r + 0.35, t6r + 0.7, t), d = 1.45 + 1.15 * swing;
      return { wide: 1, probe: inn > 0 ? { ...probeAt(H, lerp(9, floor6(d), inn), d), rot: -0.1 - 0.17 * swing } : null }; },
    draw(ctx, t) {
      const H = Hw(), z = inv(this.t0, this.t1, t), ppm = V6.ppm + 1.2 * z, o = dx => ({ az: 0.08 * Math.sin(t * 0.5) + dx, el: 0.03 });
      half(ctx, -1, () => { aimH(0, 0, V6.xL, V6.cej, ppm, o(0.03)); drawH(ctx, t, tt => this.left(tt)); }, V6.sp);
      const a = pv(H.lp(H.sideX(0.3, 1) + 0.5, -4.2)), tipL = pv(H.lp(H.sideX(0.5, 1) + 0.5, -7.3));
      half(ctx, 1, () => { aimH(0, 0, V6.xR, V6.cej, ppm, o(-0.03)); drawH(ctx, t + 0.001, tt => this.right(tt)); }, V6.sp);
      const b = pv(H.lp(H.sideX(0.2, 1) + 2.2, -3.4));
      fadeTop(ctx, 470, 566); { const e = ease.io2(inv(t6s - 0.55, t6s - 0.15, t)); eraseBelow(ctx, lerp(1300, 1078, e), lerp(1345, 1128, e)); }
      const dq = sw(t, t6d + 0.45, t6d + 1.4, 0.25); if (dq > 0) glow(ctx, tipL[0], tipL[1], 120, GOLD, 0.35 * dq);
      tagIn(ctx, a[0], a[1] + 40, -140, 150, 'NARROW', sw(t, t6n, this.t1 - 0.2, 0.3), GOLD);
      tagIn(ctx, a[0] + 40, a[1] - 60, 20, -130, 'FACIAL', sw(t, t6f, t6s - 0.4, 0.3), C.ink);
      tagIn(ctx, b[0] + 10, b[1] + 20, 20, 150, 'WIDE', sw(t, t6w, this.t1 - 0.2, 0.3), STEEL);
      enter(ctx, t, t6s - 0.3, () => { const x = 56, y = 1136, bx = 440, L = 540;
        panel(ctx, x, y, 968, 192, { accent: GOLD }); mono(ctx, 'FRACTURED', bx, y + 46, { size: 30, color: C.ink });
        line(ctx, bx - 2, y + 58, bx - 2, y + 150, { color: rgba('#FFFFFF', 0.35), width: 2 });
        const q = t - t6s; if (q >= 0) { hud.numeral(ctx, '77%', x + 26, y + 152, q, { size: 152, color: GOLD }); hud.meter(ctx, bx, y + 62, L * 0.77 * prog(t, t6s, 0.5, ease.out3), 22, 1, GOLD, { track: false }); disp(ctx, 'narrow', bx + L * 0.77 + 14, y + 86, { size: 36, weight: 700, alpha: clamp(q * 4 - 1.6) }); }
        const r = t - t6w; if (r >= 0) { hud.meter(ctx, bx, y + 124, L * 0.1 * prog(t, t6w, 0.4, ease.out3), 22, 1, STEEL, { track: false }); disp(ctx, 'about', bx + 68, y + 150, { size: 36, weight: 700, alpha: clamp(r * 4) }); hud.numeral(ctx, '10%', bx + 184, y + 166, r, { size: 104, color: STEEL }); disp(ctx, 'wide', bx + 408, y + 150, { size: 36, weight: 700, alpha: clamp(r * 4) }); } });
    },
  };

  // ---- b8: a wall of niches. In the studies, only the suspicious teeth (dark J in the bone) are lit; in everyday practice, every tooth is in the light. No numbers.
  const NW = 4, NH = 3, SUS = [1, 6, 8];
  const Tw = lazy(() => { const H = Hw(), mk = st8 => { const big = new OffscreenCanvas(1080, 1920), bc = big.getContext('2d'); aimH(0, -6.6, 540, 960, 22, { az: 0.06, el: 0.03 }); st.draw(bc, H.rig, 0.5 + (st8.tip ? 1 : 0), () => H.set(st8), { ...JL(2), bloom: 0 });
      const o = new OffscreenCanvas(480, 424); o.getContext('2d').drawImage(big, 300, 748, 480, 424, 0, 0, 480, 424); return o; };
    return { sus: mk({ crack: 1, glow: 0.8, slit: 1, tip: 1, side: 1 }), ok: mk({}) }; });
  const t8s = at('b8', 'suspicious') - 0.1, t8e = at('b8', 'everyday') - 0.1, t8st = at('b8', 'studies') - 0.1;
  const s8 = {
    id: 'wall', t0: T.b8 + 0.02, t1: T.b9 + 0.25, accent: '#3A4FD8',
    draw(ctx, t) {
      const W = Tw(), zin = lerp(1.22, 1, ease.out3(inv(this.t0, this.t0 + 1.1, t))) + 0.02 * inv(this.t0, this.t1, t), pick = ease.io2(inv(t8s, t8s + 0.4, t)), all = ease.io2(inv(t8e, t8e + 0.5, t));
      ctx.save(); ctx.translate(540, 1000); ctx.scale(zin, zin); ctx.translate(-540, -1000);
      for (let i = 0; i < NW * NH; i++) { const cx = 48 + (i % NW) * 248, cy = 676 + Math.floor(i / NW) * 220, sus = SUS.includes(i), lit = sus ? 1 : lerp(lerp(0.85, 0.36, pick), 1, all);
        rrect(ctx, cx, cy, 240, 208, 14, { fill: '#070B18', stroke: rgba(sus && pick > 0 ? GOLD : '#C9A24A', sus ? 0.35 + 0.65 * pick : 0.3), width: sus && pick > 0 ? 4 : 2, shadow: 18 });
        ctx.save(); ctx.beginPath(); ctx.roundRect(cx + 4, cy + 4, 232, 200, 11); ctx.clip(); ctx.globalAlpha *= lit; ctx.drawImage(sus ? W.sus : W.ok, cx, cy - 2, 240, 212); ctx.restore();
        if (lit < 1) rrect(ctx, cx + 4, cy + 4, 232, 200, 11, { fill: rgba('#050A1C', 0.35 * (1 - lit)) });
        const sweep = sw(t, t8e + 0.05 + (i % NW) * 0.06, t8e + 0.5 + (i % NW) * 0.06, 0.2); if (sweep > 0) glow(ctx, cx + 120, cy + 104, 150, '#FFFFFF', 0.12 * sweep);
        if (sus) { const q = prog(t, t8s + 0.15 + SUS.indexOf(i) * 0.12, 0.3, ease.outBack); if (q > 0) { ctx.save(); ctx.globalAlpha *= clamp(q); circle(ctx, cx + 204, cy + 38, 26 * q, { fill: C.red }); text(ctx, '?', cx + 204, cy + 52, { size: 40, weight: 800, fam: F.display, color: '#FFFFFF', align: 'center' }); ctx.restore(); } } }
      ctx.restore(); fadeTop(ctx, 470, 560);
      const flip = ease.io2(inv(t8e - 0.05, t8e + 0.35, t)), sy = Math.abs(1 - 2 * flip), word = flip < 0.5 ? 'STUDIES' : 'EVERYDAY', sa = prog(t, t8st, 0.35, ease.out3);
      if (sa > 0) { ctx.save(); ctx.globalAlpha *= sa; ctx.translate(540, 612); ctx.scale(1, Math.max(0.04, sy)); rrect(ctx, -210, -44, 420, 88, 14, { fill: '#0B1430', stroke: GOLD, width: 3, shadow: 20 }); text(ctx, word, 0, 17, { size: 46, weight: 800, fam: F.mono, color: GOLD, align: 'center', track: 6, glow: 10 }); ctx.restore(); }
    },
  };

  // ---- b10: suspect it from the bone (gold J) and the pocket (probe). Call it once seen: the lens over the root shows the fracture. The scan line lies discarded.
  const t10b = at('b10', 'bone') - 0.1, t10p = at('b10', 'pocket') - 0.15, t10s = at('b10', 'seen') - 0.12, t10c = at('b10', 'Call') - 0.1;
  const s10 = {
    id: 'final', t0: T.b10 - 0.25, t1: K.duration + 0.5, accent: '#B8862A', fadeOut: 0,
    state(t) { const H = Hw(), d = ease.io3(inv(t10p, t10p + 0.6, t)); return { crack: 1, glow: 0.55 + 0.3 * inv(t10s, t10s + 0.3, t), slit: 1, tip: 1, side: 1, probe: d > 0 ? { ...probeAt(H, lerp(8, -8.2, d), 0.7), rot: -0.1 } : null }; },
    draw(ctx, t) {
      const H = Hw(), z = ease.io2(inv(this.t0, this.t0 + 5, t)) + 0.5 * inv(this.t0 + 4, this.t1, t), aim0 = () => aimH(0, -7.2, lerp(338, 346, z), 975, lerp(45, 46.5, z), { az: lerp(0.1, -0.06, z), el: 0.04 });
      aim0(); drawH(ctx, t, tt => this.state(tt)); clearHead(ctx); eraseBelow(ctx, 1300, 1345); eraseRight(ctx, 574, 636);
      goldPath(ctx, H.jPath(0.75), ease.io2(inv(t10b, t10b + 0.7, t)), { alpha: 0.9, width: 5 });
      const lq = prog(t, t10s, 0.45, ease.outBack), pulse = 0.5 + 0.5 * Math.sin((t - t10s) * 4.2);
      if (lq > 0 && !kit.pass.cover) { const w = H.crackPt(0.5), c0 = pv(w), cx = c0[0] - 30, cy = c0[1] - 60, Rr = 152 * lq, gap = (15 + 5 * pulse) * ease.io2(inv(t10s + 0.3, t10s + 0.9, t)), lp = 124 + 5 * inv(t10s, this.t1, t);
        // inside the lens: the same root, magnified, and its two halves part along the fracture with gold light between them
        ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, Rr, 0, TAU); ctx.clip(); ctx.fillStyle = '#05070B'; ctx.fillRect(cx - 170, cy - 170, 340, 340);
        const g = ctx.createLinearGradient(cx - gap, 0, cx + gap, 0); g.addColorStop(0, '#7A4A00'); g.addColorStop(0.5, '#FFE9A0'); g.addColorStop(1, '#7A4A00'); ctx.fillStyle = g; ctx.fillRect(cx - gap, cy - 170, 2 * gap, 340);
        for (const sd of [-1, 1]) { ctx.save(); ctx.beginPath(); if (sd < 0) ctx.rect(cx - 170, cy - 170, 170 - gap / 2, 340); else ctx.rect(cx + gap / 2, cy - 170, 170, 340); ctx.clip(); st.aim(w.x, w.y, cx + sd * gap / 2, cy, lp, { az: 0, el: 0.04 }); drawH(ctx, t + 0.002 + 0.001 * sd, tt => ({ ...this.state(tt), glow: 1, probe: null })); ctx.restore(); }
        glow(ctx, cx, cy, 130, GOLD, 0.14 + 0.12 * pulse);
        const vg = ctx.createRadialGradient(cx, cy, Rr * 0.62, cx, cy, Rr); vg.addColorStop(0, 'rgba(4,8,18,0)'); vg.addColorStop(1, 'rgba(4,8,18,0.6)'); ctx.fillStyle = vg; ctx.fillRect(cx - 170, cy - 170, 340, 340);
        ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy, Rr - 20, PI * 1.12, PI * 1.42); ctx.stroke(); ctx.restore();
        // steel handle and rim
        { const hx0 = cx - Rr * 0.74, hy0 = cy + Rr * 0.74, hx1 = cx - Rr * 1.45, hy1 = cy + Rr * 1.45; line(ctx, hx0, hy0, hx1, hy1, { color: '#0A0D14', width: 34, cap: 'round' }); line(ctx, hx0, hy0, hx1, hy1, { color: '#8792A4', width: 26, cap: 'round' }); line(ctx, hx0 - 5, hy0 - 5, hx1 - 5, hy1 - 5, { color: '#E8EEF6', width: 7, cap: 'round' }); line(ctx, hx0 + 7, hy0 + 7, hx1 + 7, hy1 + 7, { color: '#3C4554', width: 6, cap: 'round' }); }
        ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 26; ctx.lineWidth = 18; ctx.strokeStyle = '#0A0D14'; ctx.beginPath(); ctx.arc(cx, cy, Rr, 0, TAU); ctx.stroke(); ctx.shadowBlur = 0;
        const rg = ctx.createLinearGradient(cx - Rr, cy - Rr, cx + Rr, cy + Rr); rg.addColorStop(0, '#FFFFFF'); rg.addColorStop(0.28, '#9AA5B6'); rg.addColorStop(0.55, '#4A5364'); rg.addColorStop(0.78, '#C5CEDB'); rg.addColorStop(1, '#5A6474'); ctx.lineWidth = 13; ctx.strokeStyle = rg; ctx.beginPath(); ctx.arc(cx, cy, Rr, 0, TAU); ctx.stroke();
        ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.arc(cx, cy, Rr + 5, PI * 1.05, PI * 1.5); ctx.stroke(); ctx.restore(); aim0(); }
      const plaque = (y, word, chip, col, tIn, fill) => enter(ctx, t, tIn, () => { panel(ctx, 600, y, 424, 128, { accent: col }); disp(ctx, word, 628, y + 82, { size: 50 }); const w = measure(ctx, chip, { size: 30, weight: 800, fam: F.mono, track: 2 }) + 40, q = prog(t, tIn + 0.25, 0.3, ease.outBack); if (q > 0) { rrect(ctx, 1000 - w, y + 38, w, 54, 10, { fill: fill ? col : rgba(col, 0.12), stroke: col, width: 2, alpha: clamp(q) }); text(ctx, chip, 1000 - w / 2, y + 76, { size: 30, weight: 800, fam: F.mono, color: fill ? '#141006' : col, align: 'center', track: 2, alpha: clamp(q) }); } });
      plaque(600, 'Bone', 'SUSPECT', STEEL, t10b, false); plaque(744, 'Pocket', 'SUSPECT', STEEL, t10p, false); plaque(888, 'Seen', 'FRACTURE', GOLD, t10s, true); { const q = prog(t, t10s + 0.5, 0.4); if (q > 0) glow(ctx, 916, 953, 120, GOLD, q * (0.1 + 0.14 * pulse)); }
      enter(ctx, t, t10c - 0.5, () => { const S = Sw(), x = 600, y = 1040; panel(ctx, x, y, 424, 268, { accent: SCAN });
        ctx.save(); ctx.beginPath(); ctx.roundRect(x + 22, y + 24, 170, 220, 10); ctx.clip(); ctx.drawImage(S.cv, 120, 60, S.cv.width - 240, (S.cv.width - 240) * (220 / 170), x + 22, y + 24, 170, 220); ctx.restore();
        mono(ctx, 'SCAN LINE', x + 214, y + 70, { size: 30, color: SCAN }); disp(ctx, 'peeled off', x + 214, y + 118, { size: 34, weight: 700, color: C.mute });
        const pts = []; for (let i = 0; i <= 9; i++) pts.push([x + 226 + i * 17 + 3 * Math.sin(t * 2 + i), y + 196 + (i % 2 ? -9 : 7) + 0.25 * i]); polyline(ctx, pts.map(p => [p[0] + 5, p[1] + 9]), { color: rgba('#000000', 0.6), width: 12 }); polyline(ctx, pts, { color: '#1B2C66', width: 12 }); polyline(ctx, pts, { color: rgba('#6F8FE0', 0.5), width: 2 }); });
    },
  };

  // ---- b2: two trays, 65 fractured teeth and 65 with no fracture. The same dark line is laid on 56 of each.
  const t2a = at('b2', '56', 0) - 0.08, t2b = at('b2', '56', 1) - 0.08, t2s = at('b2', 'surgical') - 0.1, t2l = at('b2', 'line') - 0.1;
  const s2 = {
    id: 'trays', t0: T.b2 - 0.25, t1: T.b3 + 0.25, accent: '#2A5FD0',
    state(t) { return { n: [56.5 * inv(t2a - 0.55, t2a, t), 56.5 * inv(t2b - 0.55, t2b, t)], dx: [0, 1].map(k => 90 * (1 - ease.out3(inv(this.t0 + k * 0.25, this.t0 + 0.8 + k * 0.25, t)))) }; },
    draw(ctx, t) {
      const Y = Yw(), z = inv(this.t0, this.t1, t), ppm = 10.9;
      st.aim(0, 0, 662, 962, ppm, { az: lerp(-0.07, 0.07, z), el: 0.1 });
      st.draw(ctx, Y.rig, t, tt => Y.set(this.state(tt)), { ...TL, exposure: 1.0, key: 0.9, envIntensity: 0.8, bloom: 0.24 }); clearHead(ctx);
      [[0, t2a], [1, t2b]].forEach(([k, tv]) => { const q = prog(t, tv + 0.15, 0.4); if (q > 0) for (const i of PLAIN) { const w = Y.at(k, i), p = st.project(w[0], w[1] - 0.4, 0.6); circle(ctx, p[0], p[1], 30, { stroke: GOLD, width: 3, alpha: 0.75 * q, glow: 8 }); } });
      const plate = (y, title, col, tIn, tv) => enter(ctx, t, tIn, () => { panel(ctx, 50, y, 246, 300, { accent: col }); disp(ctx, title, 72, y + 58, { size: 36, color: col });
        const q = t - tv; if (q >= 0) { hud.numeral(ctx, '56', 62, y + 184, q, { size: 152, color: C.ink }); disp(ctx, 'of 65', 72, y + 232, { size: 44, alpha: clamp(q * 5) }); disp(ctx, 'show the line', 72, y + 276, { size: 30, weight: 600, color: C.mute, alpha: clamp(q * 4) }); } });
      plate(662, 'Fractured', GOLD, T.b2 + 0.5, t2a); plate(978, 'No fracture', STEEL, at('b2', 'and') - 0.2, t2b);
      const f = Y.at(0, 7), fp = st.project(f[0], f[1] - 1.6, 0.6); tagIn(ctx, fp[0], fp[1], 60, -75, 'REAL CRACK', sw(t, T.b2 + 0.9, t2l + 0.5, 0.3), GOLD);
      const l = Y.at(1, 20), lp2 = st.project(l[0], l[1] - 1.2, 0.8); tagIn(ctx, lp2[0], lp2[1], 60, 80, 'SAME LINE', sw(t, at('b2', 'no') - 0.1, this.t1 - 0.2, 0.3), SCAN);
    },
  };

  // ---- b3: five fractured roots, five whole ones, each read on CBCT. One fracture is missed, one whole root gets a line: about 1 in 5.
  const t3m = at('b3', 'misses') - 0.15, t3i = at('b3', 'invents') - 0.15, t3o = at('b3', 'one') - 0.08, t3f = at('b3', 'five'), t3k = at('b3', 'kinder') - 0.1, MISS = 3, INV = 1;
  const scanTile = (ctx, x, y, w, h, o) => { ctx.save(); ctx.globalAlpha *= o.a; rrect(ctx, x, y, w, h, 12, { fill: '#04102C', stroke: o.hot ? GOLD : rgba(SCAN, 0.55), width: o.hot ? 4 : 2, shadow: o.hot ? 16 : 0 });
    const cx = x + w / 2, cy = y + 39; ctx.fillStyle = '#16233A'; ctx.beginPath(); ctx.ellipse(cx, cy, 36, 33, 0, 0, TAU); ctx.fill(); ctx.shadowColor = '#AFC4E0'; ctx.shadowBlur = 10; ctx.fillStyle = '#B9C6D8'; ctx.beginPath(); ctx.ellipse(cx, cy, 24, 29, 0, 0, TAU); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(cx, cy, 7, 0, TAU); ctx.fill();
    if (o.line) { ctx.strokeStyle = '#04102C'; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(cx + 1, cy - 31); ctx.lineTo(cx - 3, cy - 16); ctx.lineTo(cx + 3, cy - 4); ctx.lineTo(cx - 2, cy + 9); ctx.lineTo(cx + 3, cy + 19); ctx.lineTo(cx, cy + 31); ctx.stroke(); }
    if (o.flag) text(ctx, o.flag, cx, y + h - 13, { size: 30, weight: 800, fam: F.text, color: o.col || C.ink, align: 'center' }); ctx.restore(); };
  const s3 = {
    id: 'slices', t0: T.b3 - 0.25, t1: T.b4 + 0.25, accent: '#3A4FD8',
    draw(ctx, t) {
      const X = Xw(), z = inv(this.t0, this.t1, t);
      st.aim(0, 0, 540, 960, 27, { az: lerp(-0.06, 0.06, z), el: 0.02 });
      st.draw(ctx, X.rig, t, tt => X.set({ inn: i => ease.out3(inv(this.t0 + 0.1 + i * 0.07, this.t0 + 0.6 + i * 0.07, tt)), drop: ease.out3(inv(t3i + 0.1, t3i + 0.5, tt)) }), { ...JL(t), exposure: 0.66, bloom: 0.14 }); clearHead(ctx);
      // gold light breathing in the real fractures
      X.sl[0].forEach((h, i) => { const c = pv(h.pt('centre')), q = prog(t, this.t0 + 0.7 + i * 0.07, 0.4); if (q > 0) glow(ctx, c[0], c[1], 78, GOLD, q * (0.13 + 0.07 * Math.sin(t * 4 + i))); });
      const r0 = pv(X.sl[0][0].pt('centre')), r1 = pv(X.sl[1][0].pt('centre')), odd = t > t3f - 0.1;
      tagIn(ctx, r0[0] + 40, r0[1] + 86, 30, 70, 'FRACTURED', sw(t, t3k, t3m, 0.3), GOLD); tagIn(ctx, r1[0] + 40, r1[1] + 86, 30, 70, 'NOT FRACTURED', sw(t, t3k + 0.35, t3i, 0.3), C.ink);
      [[0, t3m, 744], [1, t3i, 1182]].forEach(([k, ts, y]) => { const bx = lerp(20, 1060, inv(ts, ts + 0.85, t)), ba = sw(t, ts - 0.1, ts + 0.95, 0.12);
        X.sl[k].forEach((h, i) => { const c = pv(h.pt('centre')), a = prog(t, ts + 0.85 * ((c[0] - 20) / 1040), 0.2); if (a <= 0) return; const called = k === 0 ? i !== MISS : i === INV, isOdd = k === 0 ? i === MISS : i === INV, lift = isOdd && odd ? -8 * ease.outBack(inv(t3f - 0.1, t3f + 0.25, t)) : 0;
          scanTile(ctx, c[0] - 86, y + lift, 172, 114, { a, line: called, hot: isOdd && odd, flag: isOdd && odd ? (k ? 'invented' : 'missed') : called ? 'fracture' : 'clear', col: isOdd && odd ? GOLD : called ? C.ink : C.mute }); });
        if (ba > 0) { const top = y - 176, g = ctx.createLinearGradient(bx - 70, 0, bx + 10, 0); g.addColorStop(0, rgba(SCAN, 0)); g.addColorStop(1, rgba('#BFE0FF', 0.5 * ba)); ctx.fillStyle = g; ctx.fillRect(bx - 70, top, 80, 296); line(ctx, bx + 10, top, bx + 10, top + 296, { color: '#DDF0FF', width: 4, glow: 16, alpha: ba });
          const w = measure(ctx, 'CBCT READING', { size: 30, weight: 700, fam: F.mono, track: 3 }); mono(ctx, 'CBCT READING', clamp(bx + 10, 70 + w / 2, 1010 - w / 2), top - 14, { size: 30, color: '#BFE0FF', align: 'center', alpha: ba }); } });
      const q = t - t3o; if (q >= 0) { disp(ctx, 'about', 196, 978, { size: 54, color: C.ink, alpha: clamp(q * 5) }); hud.numeral(ctx, '1', 378, 986, q, { size: 158, color: GOLD }); disp(ctx, 'in', 486, 978, { size: 66, color: GOLD, alpha: clamp(q * 5) }); hud.numeral(ctx, '5', 578, 986, q, { size: 158, color: GOLD }); disp(ctx, 'wrong', 700, 978, { size: 54, color: C.ink, alpha: clamp(q * 5) }); }
    },
  };

  // ---- b9: three ways to see it. Inside the root (filling out, crack on the wall), under a flap, after extraction.
  const t9e = at('b9', 'eye') - 0.3, t9i = at('b9', 'inside') - 0.1, t9f = at('b9', 'flap') - 0.3, t9x = at('b9', 'extraction') - 0.25;
  const WX = [190, 540, 890], WY0 = 596, WY1 = 1236, WR = 156;
  const arch = (ctx, cx) => { ctx.beginPath(); ctx.moveTo(cx - WR, WY1); ctx.lineTo(cx - WR, WY0 + WR); ctx.arc(cx, WY0 + WR, WR, PI, TAU); ctx.lineTo(cx + WR, WY1); ctx.closePath(); };
  const s9 = {
    id: 'proof', t0: T.b9 - 0.25, t1: T.b10 + 0.25, accent: '#B8862A',
    draw(ctx, t) {
      const H = Hw(), P = Pw(), tin = [t9i, t9f, t9x], names = ['Inside', 'Under a flap', 'Extracted'];
      const win = (i, fn) => { ctx.save(); arch(ctx, WX[i]); ctx.fillStyle = '#060A16'; ctx.fill(); ctx.clip(); fn(); const lit = ease.io2(inv(tin[i] - 0.15, tin[i] + 0.3, t)), pass = sw(t, t9e + i * 0.12, t9e + 0.5 + i * 0.12, 0.2); ctx.fillStyle = rgba('#04060C', 0.62 * (1 - lit) * (1 - 0.5 * pass)); ctx.fillRect(WX[i] - WR, WY0, 2 * WR, WY1 - WY0); ctx.restore();
        ctx.save(); arch(ctx, WX[i]); ctx.strokeStyle = rgba(GOLD, 0.35 + 0.65 * lit); ctx.lineWidth = 4; ctx.shadowColor = GOLD; ctx.shadowBlur = 14 * lit; ctx.stroke(); ctx.restore();
        disp(ctx, names[i], WX[i], 1296, { size: 40, align: 'center', color: lit > 0.5 ? C.ink : C.mute, alpha: 0.45 + 0.55 * lit }); };
      win(0, () => { const g = ease.io2(inv(t9i, t9i + 0.9, t)); aimH(0, -2.2, WX[0] - 4, 930, 40 + 2 * g, { az: -0.05, el: 0.03 }); drawH(ctx, t, tt => ({ gp: lerp(1, 0.3, ease.io2(inv(t9i, t9i + 0.9, tt))), crack: 1, glow: 0.5 + 0.5 * g }));
        const c = pv(H.crackPt(0.86)); if (g > 0) { const sx = c[0] + 6, sy = c[1], v = ctx.createRadialGradient(sx, sy, 84, sx, sy, 150); v.addColorStop(0, 'rgba(3,5,10,0)'); v.addColorStop(1, `rgba(3,5,10,${0.62 * g})`); ctx.fillStyle = v; ctx.fillRect(WX[0] - WR, WY0, 2 * WR, WY1 - WY0); glow(ctx, sx, sy, 118, '#FFF6DC', (0.3 + 0.03 * Math.sin(t * 6)) * g); } });
      win(1, () => { st.aim(0, -5.3, WX[1] + 2, 932, 35 + 1.5 * inv(t9f, this.t1, t), { az: 0.1, el: 0.08 }); st.draw(ctx, P.rig, t, tt => P.set({ mode: 'flap', flap: ease.io3(inv(t9f, t9f + 0.8, tt)) }), { ...TL, envAngle: 0.9 + 0.5 * Math.sin(t * 0.7), bloom: 0.16 }); });
      win(2, () => { st.aim(0, 8.0, WX[2], 916, 30, { az: 0.36, el: 0.3 }); st.draw(ctx, P.rig, t + 0.003, tt => P.set({ mode: 'ext', lift: 15 * ease.io2(inv(t9x, t9x + 0.9, tt)) + 0.25 * Math.sin(tt * 2.2) * inv(t9x + 0.9, t9x + 1.2, tt) }), { ...TL, envAngle: 0.9 + 0.5 * Math.sin(t * 0.7), bloom: 0.16 }); });
      clearHead(ctx);
    },
  };

  // ══════════════════════════════════════════════════════════════ cover: the plate, the line half peeled away, headline below
  const cover = {
    t: 1.0, clean: true, text: { pillColor: GOLD, y: 1290, size: 132, subY: 1560 },
    draw(ctx) {
      const S = Sw(); { const g = ctx.createRadialGradient(540, 700, 60, 540, 700, 1200); g.addColorStop(0, '#12224A'); g.addColorStop(0.55, '#0A1226'); g.addColorStop(1, '#05070B'); ctx.fillStyle = g; ctx.fillRect(0, 0, OW, 1920); }
      st.aim(0, 0, 540, 672, 49.5, { az: -0.2, el: 0.04 });
      st.draw(ctx, S.rig, 1, () => S.set({ peel: 0.6, lean: 0.9 }), { ...CL(1), bloom: 0.22 });
    },
  };

  return { scenes: [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10], cover, bloom: 0.24,
    chrome: { chapters: { b2: 'ONE SURGICAL STUDY', b3: 'META-ANALYSIS', b4: 'ONE SMALL STUDY' } } };
}
