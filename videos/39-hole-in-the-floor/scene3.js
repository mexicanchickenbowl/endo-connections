// Hole in the floor: is the tooth lost?  kit3 version (dark stage, lit 3D objects, instrument panels).
// Red is contamination and disease, the pale plug is the repair, pale young bone is healing, gold is the reading.
// Worlds (each built on first use):
//   F     the molar with an open access in its bone block: bur, hole, blood, forceps, cleaning, pellet, MTA (b1, b7, cover)
//   R     the same molar restored (core, filled canals) with the plug: furcation disease, healing, relapse, probe (b3 sprite, b4, b5, b6b, b8 sprite, b9)
//   tray  55 whole molars on a navy board, 12 leave for the heap (b2, heap again in b3)
//   top   the chamber floor seen through the access, rubber dam, caliper (b6a)
//   film  the recall radiographs (b9), 2D
export function build({ K, at, beats, kit }) {
  const { C, F, TAU, OW, clamp, lerp, inv, ease, prog, rgba, THREE, mulberry32 } = kit;
  const { text, panel, rrect, line, glow, tag, sw, fadeTop, measure } = kit;
  const [teeth, tissue, tools, hud] = kit.need('teeth', 'tissue', 'tools', 'hud');
  const st = kit.stage(), B = K.B, PI = Math.PI, GOLD = C.yellow, RED = '#E5484D';
  const TL = { ...tissue.LIGHTS };
  const JL = (t, o = {}) => ({ ...TL, exposure: 0.74, envIntensity: 0.62, key: 0.62, rim: 1.5, envAngle: 1.65 + 0.3 * Math.sin(t * 0.7), ...o });
  const lazy = f => { let v; return () => (v ??= f()); };
  const mono = (ctx, s, x, y, o = {}) => text(ctx, s, x, y, { size: 30, weight: 700, fam: F.mono, color: C.mute, track: 3, ...o });
  const eraseBelow = (ctx, y0, y1) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'destination-out'; const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); ctx.fillStyle = g; ctx.fillRect(0, y0, OW, 1920 - y0); ctx.restore(); };
  const pv = v => st.project(v.x, v.y, v.z);
  const tagIn = (ctx, x, y, dx, dy, str, p, color, size = 30) => { if (p <= 0.01) return; const w = measure(ctx, str, { size, weight: 800, fam: F.mono, track: 3 }) + size * 1.2; let bx = x + dx; if (dx < 0) bx = clamp(bx, 60 + w, 1020); else bx = clamp(bx, 60, 1020 - w); ctx.save(); ctx.globalAlpha *= clamp(p); tag(ctx, x, y, bx - x, dy, str, 1, color, size); ctx.restore(); };
  const enter = (ctx, t, t0, fn) => { const p = prog(t, t0, 0.5, ease.out3); if (p <= 0) return; ctx.save(); ctx.globalAlpha *= p; ctx.translate(0, (1 - p) * 26); fn(p); ctx.restore(); };
  const clearHead = (ctx, two) => fadeTop(ctx, two ? 520 : 450, two ? 660 : 620);
  const polish = (jaw, list) => {
    const fm = jaw.face.material; fm.clearcoat = 0.6; fm.clearcoatRoughness = 0.2; fm.envMapIntensity = 0.85; fm.color.setScalar(0.8);
    for (const h of list) {
      const cm = h.parts.cap.material; cm.clearcoat = 0.65; cm.clearcoatRoughness = 0.14; cm.envMapIntensity = 0.85; cm.color.setScalar(0.9);
      const u = h.parts.body.material.userData.u; if (u && u.uDen) { u.uDen.value.set('#5E4A30'); u.uEnCut.value.set('#8D8672'); }
      for (const k of Object.keys(h.parts)) if (/^wall/.test(k)) { const m = h.parts[k].material; m.color.set('#5E4A30'); m.roughness = 0.5; m.clearcoat = 0.5; m.clearcoatRoughness = 0.3; m.envMapIntensity = 1.0; }
    }
  };
  // tapered tube along a list of points
  const tubeGeo = (pts, rad, N = 60, Cn = 20) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2] || 0))), pos = [], idx = [], fr = curve.computeFrenetFrames(N, false);
    for (let i = 0; i <= N; i++) { const p = curve.getPointAt(i / N), r = rad(i / N); for (let k = 0; k <= Cn; k++) { const a = (k / Cn) * TAU, n = fr.normals[i], b = fr.binormals[i]; pos.push(p.x + r * (Math.cos(a) * n.x + Math.sin(a) * b.x), p.y + r * (Math.cos(a) * n.y + Math.sin(a) * b.y), p.z + r * (Math.cos(a) * n.z + Math.sin(a) * b.z)); } }
    for (let i = 0; i < N; i++) for (let k = 0; k < Cn; k++) { const a = i * (Cn + 1) + k, b = a + Cn + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  };
  // bright instrument steel that stays silver under the tissue light
  const steelM = (rough = 0.26) => new THREE.MeshStandardMaterial({ color: '#E4E8EE', metalness: 0.9, roughness: rough, envMapIntensity: 2.3, emissive: '#39414E', emissiveIntensity: 0.5, side: THREE.DoubleSide });
  const nz1 = seed => { const R = mulberry32(seed), v = Array.from({ length: 64 }, () => R()); return x => { const i = Math.floor(x), f = x - i, a = v[((i % 64) + 64) % 64], b = v[(((i + 1) % 64) + 64) % 64]; return a + (b - a) * f * f * (3 - 2 * f) - 0.5; }; };
  const lump = (r, seg, amp, seed) => { const g = new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)), p = g.attributes.position, n = nz1(seed); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + amp * (n(x * 3.1 / r + 7) + n(y * 2.7 / r + 19) + n(z * 2.9 / r + 31)); p.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals(); return g; };
  // a plane whose picture is repainted for each state (mm, y up)
  const dyn = (parent, x0, y0, x1, y1, ppm, z, mat = {}) => {
    const w = Math.round((x1 - x0) * ppm), h = Math.round((y1 - y0) * ppm), cv = new OffscreenCanvas(w, h), x = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), new THREE.MeshPhysicalMaterial({ map: tex, transparent: true, depthWrite: false, roughness: 0.5, clearcoat: 0.45, clearcoatRoughness: 0.25, envMapIntensity: 0.8, ...mat }));
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2, z); m.renderOrder = 3; parent.add(m); let key = null;
    const tc = new OffscreenCanvas(w, h), tx = tc.getContext('2d');
    return { mesh: m, cv, w, h, ppm, tc, tx, X: v => (v - x0) * ppm, Y: v => (y1 - v) * ppm,
      paint(k, fn) { if (k === key) return; key = k; x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; x.clearRect(0, 0, w, h); fn(x); tex.needsUpdate = true; },
      // one soft layer, kept inside a mask
      layer(x2, mask, blurPx, alpha, fn) { tx.globalCompositeOperation = 'source-over'; tx.clearRect(0, 0, w, h); tx.filter = blurPx > 0 ? `blur(${blurPx.toFixed(1)}px)` : 'none'; fn(tx); tx.filter = 'none'; if (mask) { tx.globalCompositeOperation = 'destination-in'; tx.drawImage(mask, 0, 0); tx.globalCompositeOperation = 'source-over'; } x2.globalAlpha = alpha; x2.drawImage(tc, 0, 0); x2.globalAlpha = 1; } };
  };
  const FLOOR = -0.95, ROOF = -4.8, HLEN = FLOOR - ROOF, CREST = -5.05, HR = 0.56;

  // ══════════════════════════════════════════════════════════════ the molar in its jaw, with neighbours (two builds: open / restored)
  const mkHero = (name, opts) => lazy(() => {
    const rig = st.rig(name);
    const tooth = teeth.mandMolar(rig, { view: 'cut', pulp: false, capRes: 84, ...opts });
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: 17, pad: 3, pxmm: 84, teeth: tissue.row(['premolar', { ext: tooth }, { kind: 'molar' }], { center: 1 }) });
    polish(jaw, [tooth]);
    const g = tooth.group, zF = -jaw.group.worldToLocal(tooth.pt([0, 0, 0])).z, lp = (x, y, z = 0.1) => tooth.pt([x, y, zF + z]);
    const o0 = jaw.group.worldToLocal(tooth.pt([0, 0, zF]));
    // the composite core: tooth-coloured, speckled with filler, instead of the flat blue-grey
    if (opts.restoration) { const im = tooth.parts.cap.material.map.image, d = im.data, R = mulberry32(12), nc = nz1(44); for (let i = 0; i < d.length; i += 4) { const r = d[i], gg = d[i + 1], b = d[i + 2]; if (b > r + 3 && b >= gg && r > 110) { const px = (i / 4) % im.width, py = (i / 4 / im.width) | 0, k = (r / 200) * (0.9 + 0.08 * R() + 0.1 * nc(px / 46 + 3) + 0.1 * nc(py / 38 + 9) + 0.035 * Math.sin(py / im.height * 60)); d[i] = Math.min(255, 228 * k); d[i + 1] = Math.min(255, 219 * k); d[i + 2] = Math.min(255, 196 * k); } } tooth.parts.cap.material.map.needsUpdate = true;
      if (tooth.parts.restoration) { const m = tooth.parts.restoration.material; m.color.set('#DCD3BC'); m.roughness = 0.45; } }
    // ---- the hole through the floor on the cut face: shaded dentin walls, ragged when fresh, blood as a liquid with a meniscus
    const HD = dyn(g, -1.2, ROOF - 0.04, 1.2, FLOOR + 0.06, 110, zF + 0.03), nL = nz1(5), nR = nz1(9);
    const paintHole = (h, sm, b) => HD.paint(`${h.toFixed(3)}|${sm.toFixed(2)}|${b.toFixed(3)}`, x => {
      if (h < 0.02) return; const P = HD.ppm, cx = HD.X(0), thru = h >= HLEN - 0.01, A = (1 - sm) * 0.15, N = 56, L = [], Rr = [];
      const wl = y => HR + 0.1 * Math.exp(-(FLOOR - y) / 0.22) + (thru ? 0.1 * Math.exp(-(y - ROOF) / 0.28) : 0);
      for (let i = 0; i <= N; i++) { const y = FLOOR - h * i / N; L.push([HD.X(-wl(y) - A * (nL(y * 2.1) + 0.45 * nL(y * 5.3 + 3))), HD.Y(y)]); Rr.push([HD.X(wl(y) + A * (nR(y * 2.3) + 0.45 * nR(y * 4.9 + 5))), HD.Y(y)]); }
      const path = () => { x.beginPath(); L.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); const l = L[N], r = Rr[N]; if (thru) x.lineTo(r[0], r[1]); else x.bezierCurveTo(l[0], l[1] + 0.6 * P, r[0], r[1] + 0.6 * P, r[0], r[1]); for (let i = N - 1; i >= 0; i--) x.lineTo(Rr[i][0], Rr[i][1]); x.closePath(); };
      path(); const g1 = x.createLinearGradient(cx - 0.72 * P, 0, cx + 0.72 * P, 0); g1.addColorStop(0, '#D0B080'); g1.addColorStop(0.16, '#A08052'); g1.addColorStop(0.42, '#7A5E3C'); g1.addColorStop(0.6, '#6A5032'); g1.addColorStop(0.84, '#987848'); g1.addColorStop(1, '#D4B484'); x.fillStyle = g1; x.fill();
      x.save(); path(); x.clip(); const y0 = HD.Y(FLOOR), y1 = HD.Y(FLOOR - h) + (thru ? 0 : 0.5 * P), g2 = x.createLinearGradient(0, y0, 0, y1); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,0.22)'); x.fillStyle = g2; x.fillRect(0, 0, HD.w, HD.h);
      if (thru) { const g3 = x.createLinearGradient(0, y1 - 0.45 * P, 0, y1); g3.addColorStop(0, 'rgba(226,138,132,0)'); g3.addColorStop(1, 'rgba(226,138,132,0.75)'); x.fillStyle = g3; x.fillRect(0, y1 - 0.45 * P, HD.w, 0.5 * P); }
      if (b > 0.01) { const yb = HD.Y(FLOOR - h + b * h), dip = 0.2 * P; x.beginPath(); x.moveTo(0, yb - dip * 0.9); x.quadraticCurveTo(cx - 0.1 * P, yb + dip * 1.3, HD.w, yb - dip * 0.5); x.lineTo(HD.w, HD.h); x.lineTo(0, HD.h); x.closePath();
        const g4 = x.createLinearGradient(cx - 0.7 * P, 0, cx + 0.7 * P, 0); g4.addColorStop(0, '#4A060C'); g4.addColorStop(0.3, '#B4141F'); g4.addColorStop(0.62, '#8A0E17'); g4.addColorStop(1, '#40050A'); x.fillStyle = g4; x.fill();
        x.save(); x.clip(); const g5 = x.createLinearGradient(0, yb, 0, HD.h); g5.addColorStop(0, 'rgba(0,0,0,0)'); g5.addColorStop(1, 'rgba(20,0,2,0.5)'); x.fillStyle = g5; x.fillRect(0, 0, HD.w, HD.h);
        x.filter = 'blur(3px)'; x.fillStyle = 'rgba(255,178,170,0.5)'; x.fillRect(cx - 0.3 * P, yb + 0.25 * P, 0.07 * P, HD.h); x.filter = 'none';
        const Rn = mulberry32(31); x.fillStyle = 'rgba(226,204,160,0.85)'; if (sm < 0.5) for (let i = 0; i < 9; i++) { const px = cx + (Rn() - 0.5) * 0.9 * P, py = yb + (0.15 + Rn() * 0.8) * (HD.h - yb), r = (0.03 + 0.04 * Rn()) * P; x.globalAlpha = 1 - sm * 2; x.beginPath(); x.ellipse(px, py, r, r * 0.7, Rn() * 3, 0, 7); x.fill(); } x.globalAlpha = 1; x.restore();
        x.beginPath(); x.moveTo(0, yb - dip * 0.9); x.quadraticCurveTo(cx - 0.1 * P, yb + dip * 1.3, HD.w, yb - dip * 0.5); x.lineWidth = 2.5; x.strokeStyle = 'rgba(255,160,150,0.75)'; x.stroke(); }
      x.restore(); path(); x.lineWidth = 2.2; x.strokeStyle = 'rgba(244,228,190,0.5)'; x.stroke();
    });
    // ---- red in the bone between the roots: fresh blood (a stain) or disease (a dark defect with an inflamed rim); kept inside the bone
    const BX = [-4.4, -13.4, 4.4, -4.3], BP = 60, BO = dyn(jaw.group, o0.x + BX[0], o0.y + BX[1], o0.x + BX[2], o0.y + BX[3], BP, 0.014), bX = v => (v - BX[0]) * BP, bY = v => (BX[3] - v) * BP, nB = nz1(13);
    const masks = (() => { const b = jaw.box, src = jaw.maskTex.image, mk = src.width / (b.X1 - b.X0), w = BO.w, h = BO.h;
      const grab = bl => { const c = new OffscreenCanvas(w, h), x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, w, h); if (bl) x.filter = `blur(${(bl * BP).toFixed(1)}px)`; x.drawImage(src, (o0.x + BX[0] - b.X0) * mk, (b.Y1 - (o0.y + BX[3])) * mk, (BX[2] - BX[0]) * mk, (BX[3] - BX[1]) * mk, 0, 0, w, h); return x.getImageData(0, 0, w, h).data; };
      const d0 = grab(0), d1 = grab(0.2), d2 = grab(0.42), inter = new Uint8Array(w * h), stack = [Math.round(bY(CREST - 0.45)) * w + Math.round(bX(0))], yMax = Math.round(bY(-11.6));
      while (stack.length) { const i = stack.pop(); if (inter[i] || d0[i * 4 + 1] > 127) continue; const yy = (i / w) | 0, xx = i - yy * w; if (yy >= yMax || yy < 1 || xx < 1 || xx >= w - 1) continue; inter[i] = 1; stack.push(i - 1, i + 1, i - w, i + w); }
      const ss = (a, b2, v) => clamp((v - a) / (b2 - a));
      const mkc = fn => { const c = new OffscreenCanvas(w, h), x = c.getContext('2d'), im = x.createImageData(w, h); for (let i = 0; i < w * h; i++) { im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = 255; im.data[i * 4 + 3] = inter[i] ? 255 * fn(i) : 0; } x.putImageData(im, 0, 0); const c2 = new OffscreenCanvas(w, h), x2 = c2.getContext('2d'); x2.filter = 'blur(1.1px)'; x2.drawImage(c, 0, 0); return c2; };
      return { A: mkc(() => 1), B: mkc(i => 1 - ss(0.03, 0.12, d1[i * 4 + 1] / 255)), C: mkc(i => 1 - ss(0.03, 0.12, d2[i * 4 + 1] / 255)) }; })();
    const paintLes = L => BO.paint(L ? [L.kind, L.d0, L.d1, L.hw, L.a].map(v => (typeof v === 'number' ? v.toFixed(3) : v)).join('|') : '-', x => {
      if (!L || (L.a ?? 1) <= 0.01) return; const hw = Math.min(L.hw ?? 9, 4.3), a = L.a ?? 1;
      const poly = (c, ins) => { const w2 = hw - ins; c.beginPath(); if (w2 <= 0.02) return; c.moveTo(bX(-w2), bY(-4.4)); for (let i = 0; i <= 48; i++) { const u = -w2 + 2 * w2 * i / 48, s = clamp(Math.abs(u) / 2.1), d = L.d0 + (L.d1 - L.d0) * s * s + 0.16 * (L.rough ?? 1) * (nB(u * 1.9 + 11) + 0.5 * nB(u * 4.3)) - ins; c.lineTo(bX(u), bY(CREST - Math.max(d, 0))); } c.lineTo(bX(w2), bY(-4.4)); c.closePath(); };
      if (L.kind === 'blood') { BO.layer(x, masks.A, 0.22 * BP, 0.5 * a, c => { poly(c, 0); c.fillStyle = '#A40F1A'; c.fill(); }); BO.layer(x, masks.A, 0.16 * BP, 0.4 * a, c => { poly(c, 0.45); c.fillStyle = '#8E0B15'; c.fill(); }); return; }
      BO.layer(x, masks.B, 0.11 * BP, a, c => { poly(c, 0); c.fillStyle = '#C22C36'; c.fill(); });
      BO.layer(x, masks.C, 0.24 * BP, 0.94 * a, c => { poly(c, 0.38); c.fillStyle = '#3E1217'; c.fill(); });
      BO.layer(x, masks.C, 1.6, 0.6 * a, c => { c.save(); poly(c, 0.6); c.clip(); const Rn = mulberry32(77); for (let i = 0; i < 260; i++) { c.fillStyle = Rn() < 0.6 ? '#7C2229' : '#1C0709'; c.beginPath(); c.arc(Rn() * BO.w, Rn() * BO.h, 1.5 + Rn() * 3.5, 0, 7); c.fill(); } c.restore(); });
    });
    // ---- a gum pocket beside the distal root (restored build only): bone lost in a wedge, soft tissue in it, a dark slit along the root
    const PKX = 4.72, PKB = -3.3;
    const PO = opts.probe ? (() => { const R4 = [3.3, -5.4, 7.2, 2.3], PP = 64, D = dyn(jaw.group, o0.x + R4[0], o0.y + R4[1], o0.x + R4[2], o0.y + R4[3], PP, 0.016), X = v => (v - R4[0]) * PP, Y = v => (R4[3] - v) * PP;
      const b = jaw.box, src = jaw.maskTex.image, mk = src.width / (b.X1 - b.X0), w = D.w, h = D.h;
      const grab = bl => { const c = new OffscreenCanvas(w, h), x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, w, h); if (bl) x.filter = `blur(${(bl * PP).toFixed(1)}px)`; x.drawImage(src, (o0.x + R4[0] - b.X0) * mk, (b.Y1 - (o0.y + R4[3])) * mk, (R4[2] - R4[0]) * mk, (R4[3] - R4[1]) * mk, 0, 0, w, h); return x.getImageData(0, 0, w, h).data; };
      const d0 = grab(0), d1 = grab(0.13), ss = (a, b2, v) => clamp((v - a) / (b2 - a));
      const mkc = fn => { const c = new OffscreenCanvas(w, h), x = c.getContext('2d'), im = x.createImageData(w, h); for (let i = 0; i < w * h; i++) { im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = 255; im.data[i * 4 + 3] = 255 * fn(i, (i % w) / PP + R4[0], R4[3] - ((i / w) | 0) / PP); } x.putImageData(im, 0, 0); const c2 = new OffscreenCanvas(w, h), x2 = c2.getContext('2d'); x2.filter = 'blur(0.9px)'; x2.drawImage(c, 0, 0); return c2; };
      const soft = mkc(i => 1 - d0[i * 4] / 255), slit = mkc((i, mx, my) => (1 - d0[i * 4] / 255) * ss(0.04, 0.16, d1[i * 4] / 255) * (mx < PKX + 0.75 && my < 1.15 ? 1 : 0) * ss(PKB - 0.15, PKB + 0.25, my));
      D.paint('pocket', x => {
        D.layer(x, soft, 2.2, 1, c => { c.beginPath(); c.moveTo(X(3.4), Y(-1.2)); c.lineTo(X(PKX + 1.25), Y(-1.2)); c.lineTo(X(PKX + 1.2), Y(-1.9)); c.quadraticCurveTo(X(PKX + 0.7), Y(PKB + 0.6), X(PKX + 0.1), Y(PKB - 0.45)); c.lineTo(X(3.4), Y(PKB - 0.45)); c.closePath(); const g1 = c.createLinearGradient(0, Y(-1.2), 0, Y(PKB - 0.4)); g1.addColorStop(0, '#C4585A'); g1.addColorStop(1, '#8C2A33'); c.fillStyle = g1; c.fill(); });
        D.layer(x, soft, 1.5, 0.55, c => { c.beginPath(); c.moveTo(X(PKX + 1.2), Y(-1.9)); c.quadraticCurveTo(X(PKX + 0.7), Y(PKB + 0.6), X(PKX + 0.1), Y(PKB - 0.45)); c.lineWidth = 0.16 * PP; c.strokeStyle = '#3C1210'; c.stroke(); });
        D.layer(x, slit, 0, 0.95, c => { c.fillStyle = '#1C080A'; c.fillRect(0, 0, w, h); });
      }); return D; })() : null;
    // ---- MTA
    const cyl = (r, mat) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 32), mat); m.scale.z = 0.6; m.renderOrder = 4; g.add(m); return m; };
    const mtaTex = (() => { const cv = new OffscreenCanvas(128, 256), x = cv.getContext('2d'), R = mulberry32(3); x.fillStyle = '#DAD6CA'; x.fillRect(0, 0, 128, 256); for (let i = 0; i < 900; i++) { x.fillStyle = R() < 0.5 ? `rgba(120,116,104,${0.12 + R() * 0.2})` : `rgba(255,255,250,${0.2 + R() * 0.3})`; x.beginPath(); x.arc(R() * 128, R() * 256, 0.8 + R() * 2, 0, 7); x.fill(); } for (const y of [85, 170]) { x.fillStyle = 'rgba(90,86,76,0.35)'; x.fillRect(0, y, 128, 3); } const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    const plug = cyl(0.68, new THREE.MeshPhysicalMaterial({ map: mtaTex, roughness: 0.8, clearcoat: 0.15, envMapIntensity: 0.7 }));
    // ---- bur, chips
    const bur = tools.bur(null, { parent: g, type: 'lnRound', size: 1.25, env: 1.9 });
    const chipM = new THREE.MeshPhysicalMaterial({ color: '#E6D4A6', roughness: 0.55, clearcoat: 0.2 });
    const chips = Array.from({ length: 9 }, (_, i) => { const m = new THREE.Mesh(lump(0.1 + 0.022 * ((i * 7) % 4), 9, 0.22, 40 + i), chipM); m.scale.set(1.25, 0.8, 0.9); g.add(m); return m; });
    // ---- extraction forceps: two beaks with flat blades that grip the neck
    const fG = new THREE.Group(); g.add(fG); const fm = steelM(0.3); fm.envMapIntensity = 2.4;
    const beaks = [1, -1].map(s => { const pvt = new THREE.Group(); pvt.position.set(0, 24, zF + 1.5); fG.add(pvt);
      const m = new THREE.Mesh(tubeGeo([[4.95, 1.5], [5.5, 3.2], [6.7, 5.8], [7.1, 9.5], [5.6, 14.5], [3.4, 19.5], [1.6, 24], [0.6, 30], [0.5, 40]].map(p => [s * p[0], p[1] - 24, 0]), u => lerp(0.36, 1.9, Math.pow(u, 0.55))), fm); m.scale.z = 1.9; pvt.add(m);
      const bl = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), fm); bl.scale.set(0.3, 1.25, 1.75); bl.rotation.z = s * 0.14; bl.position.set(s * 4.9, 1.05 - 24, 0); pvt.add(bl); return { pvt, s }; });
    // ---- hand instruments for the repair (working end at the group origin, handle up)
    const inst = fn => { const G = new THREE.Group(); fn(G); g.add(G); return G; };
    const exc = inst(G => { const m = steelM(0.24); const sp = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 14), m); sp.scale.set(0.36, 1, 0.85); sp.rotation.z = -0.35; sp.position.set(0.02, 0.2, 0); G.add(sp);
      G.add(new THREE.Mesh(tubeGeo([[0.08, 0.42], [0.42, 1.25], [0.5, 2.0], [0.12, 3.1], [0, 4.6]], u => lerp(0.075, 0.2, u), 40, 14), m)); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.2, 26, 24), m); sh.position.y = 17.6; G.add(sh); });
    const plugger = inst(G => { const m = steelM(0.24), s = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.2, 28), m); s.position.y = 0.6; G.add(s); const n = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 5, 20), m); n.position.y = 3.7; G.add(n); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.26, 24, 24), m); sh.position.y = 18.2; G.add(sh); });
    // cotton pellet: a lumpy white ball that takes up red from below
    const pelCv = new OffscreenCanvas(8, 128), pelX = pelCv.getContext('2d'), pelT = new THREE.CanvasTexture(pelCv); pelT.colorSpace = THREE.SRGBColorSpace; let pelK = -1;
    const pellet = new THREE.Mesh(lump(0.6, 36, 0.085, 3), new THREE.MeshPhysicalMaterial({ map: pelT, roughness: 1, envMapIntensity: 0.5 })); pellet.scale.set(1.02, 0.86, 0.95); g.add(pellet);
    const paintPel = s => { const k = Math.round(s * 60); if (k === pelK) return; pelK = k; const gr = pelX.createLinearGradient(0, 128, 0, 0), e = clamp(s, 0, 0.8); gr.addColorStop(0, s > 0.02 ? '#B9303A' : '#F2EFE8'); gr.addColorStop(Math.max(0.001, e * 0.6), s > 0.02 ? '#D9767A' : '#F2EFE8'); gr.addColorStop(Math.min(0.99, e + 0.02), '#F1EDE6'); gr.addColorStop(1, '#F6F3EC'); pelX.fillStyle = gr; pelX.fillRect(0, 0, 8, 128); pelT.needsUpdate = true; };
    const probe = opts.probe ? tools.probe(null, { parent: g, type: 'unc15', env: 2.4 }) : null;
    // s: { hole (mm drilled, 0..HLEN), smooth 0..1, blood 0..1 (level in the hole), plug 0..1, les { kind: 'blood' | 'dis', d0, d1 (mm below the crest: middle, sides), hw (half width), a },
    //      pocket, bur { y, rot }, chips { q, x, y, fall }, forceps { open, lift }, exc { x, y, flip }, pellet { y, soak }, plugger { y }, probe { x, y, rot } }
    const set = (s = {}) => {
      paintHole(s.hole || 0, s.smooth || 0, s.blood || 0); HD.mesh.visible = (s.hole || 0) > 0.02;
      const p = s.plug || 0; plug.visible = p > 0.01; plug.scale.y = Math.max(0.01, p * HLEN); plug.position.set(0, ROOF + plug.scale.y / 2, zF + 0.04); plug.material.map.repeat.set(1, Math.max(p, 0.05));
      paintLes(s.les || null); BO.mesh.visible = !!s.les; if (PO) PO.mesh.visible = !!s.pocket;
      bur.group.visible = !!s.bur; if (s.bur) { bur.group.position.set(0.02, s.bur.y, zF + 0.72); bur.update({ rot: s.bur.rot }); }
      chips.forEach((m, i) => { const c = s.chips, q = c ? c.q - i * 0.03 : -1; m.visible = q > 0 && q < 0.7; if (m.visible) { const a = (i * 2.4) % TAU, sp = c.fall ? 1 : 1.5; m.position.set(c.x + Math.cos(a) * sp * q * (0.6 + 0.2 * (i % 3)) * (c.fall ? 1.6 : 1), c.y + (c.fall ? -0.3 - 1.0 * q : Math.sin(a) * 0.5 * q + 1.6 * q) - (c.fall ? 5 : 7) * q * q, zF + 0.45 + 0.1 * (i % 3)); m.rotation.set(q * 9 + i, q * 7, i); } });
      fG.visible = !!s.forceps; if (s.forceps) { fG.position.y = s.forceps.lift || 0; beaks.forEach(bk => { bk.pvt.rotation.z = bk.s * (s.forceps.open || 0); }); }
      exc.visible = !!s.exc; if (s.exc) { exc.position.set(s.exc.x, s.exc.y, zF + 0.5); exc.scale.x = s.exc.flip || 1; }
      plugger.visible = !!s.plugger; if (s.plugger) plugger.position.set(0, s.plugger.y, zF + 0.6);
      pellet.visible = !!s.pellet; if (s.pellet) { pellet.position.set(0, s.pellet.y, zF + 0.3); paintPel(s.pellet.soak || 0); }
      if (probe) { probe.group.visible = !!s.probe; if (s.probe) { probe.group.position.set(s.probe.x, s.probe.y, zF + 0.6); probe.group.rotation.set(0, 0, s.probe.rot || 0); } }
    };
    // show the tooth alone (for the small pictures)
    let saved = null; const only = on => { if (on) { saved = jaw.group.children.map(c => c.visible); jaw.group.children.forEach(c => { c.visible = c === g; }); } else if (saved) { jaw.group.children.forEach((c, i) => { c.visible = saved[i]; }); saved = null; } };
    set({});
    return { rig, tooth, jaw, set, lp, only, zF };
  });
  const Fw = mkHero('fresh', { canals: 'shaped', restoration: false, shaped: { size: 0.4, taper: 0.06 }, res: 0.16 });
  const Rw = mkHero('repaired', { canals: 'filled', restoration: 'composite', probe: true });
  const aimW = (W, lx, ly, sx, sy, ppm, o) => { const p = W.lp(lx, ly, 0); st.aim(p.x, p.y, sx, sy, ppm, o); };
  // the repaired molar alone, lit and turning: drawn once per frame, shown wherever a small tooth is needed
  const liveCv = lazy(() => new OffscreenCanvas(1080, 1920)); let liveKey = null; const LP = 30;
  const live = t => { const R = Rw(), cv = liveCv(), x = cv.getContext('2d'); if (liveKey !== t) { liveKey = t; x.clearRect(0, 0, 1080, 1920); aimW(R, 0, -3, 540, 960, LP, { az: 0.3 * Math.sin(t * 0.9), el: 0.04 }); st.draw(x, R.rig, t, () => { R.only(false); R.set({ plug: 1 }); R.only(true); }, { ...JL(t), envAngle: 1.6 + 0.45 * Math.sin(t * 1.6), bloom: 0 }); R.only(false); } return cv; };
  const drawLive = (ctx, t, cx, top, w, a = 1) => { const cv = live(t), k = 22 / 12.8; ctx.save(); ctx.globalAlpha *= a; ctx.drawImage(cv, 540 - 6.4 * LP, 960 - 11 * LP, 12.8 * LP, 22 * LP, cx - w / 2, top, w, w * k); ctx.restore(); };
  // three small still pictures for the guide rows: sealed, open, open and bleeding
  const still = st8 => lazy(() => { const R = Rw(), cv = new OffscreenCanvas(1080, 1920), x = cv.getContext('2d'); aimW(R, 0, -3, 540, 960, LP, { az: 0.05, el: 0.04 }); st.draw(x, R.rig, 0, () => { R.only(false); R.set(st8); R.only(true); }, { ...JL(0), bloom: 0 }); R.only(false); return cv; });
  const STILLS = [still({ plug: 1 }), still({ hole: HLEN, smooth: 1 }), still({ hole: HLEN, blood: 0.95 })];
  const drawStill = (ctx, i, cx, top, w) => ctx.drawImage(STILLS[i](), 540 - 6.4 * LP, 960 - 10.6 * LP, 12.8 * LP, 15 * LP, cx - w / 2, top, w, w * 15 / 12.8);   // crown to furcation

  // ══════════════════════════════════════════════════════════════ world: the 1989 series, 55 teeth on a board
  const NX = 11, NY = 5, PX = 16.1, PY = 21.6, TP = 5.4, TCX = 540, TCY = 868;
  const order = (() => { const R = mulberry32(55), a = Array.from({ length: 55 }, (_, i) => i); for (let i = 54; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; })();
  const PICK = [1, 9, 13, 15, 20, 23, 27, 35, 39, 41, 47, 50]; void order;   // twelve, spread over the board
  const Tw = lazy(() => {
    const rig0 = st.rig('tray'), rig = new THREE.Group(), R = mulberry32(7), SC = 0.25; rig.scale.setScalar(SC); rig0.add(rig);
    const base = teeth.mandMolar(rig0, { view: 'whole', res: 0.42 }); base.group.visible = false;
    const board = new THREE.Group(); rig.add(board);
    const navy = new THREE.MeshPhysicalMaterial({ color: '#0E1730', roughness: 0.34, clearcoat: 0.9, clearcoatRoughness: 0.2, envMapIntensity: 1.2 }), gold = new THREE.MeshStandardMaterial({ color: '#D9A93A', metalness: 1, roughness: 0.25, envMapIntensity: 1.8 }), dark = new THREE.MeshStandardMaterial({ color: '#04060C', roughness: 0.9 });
    const bd = new THREE.Mesh(new THREE.BoxGeometry(NX * PX + 5, NY * PY + 4, 2), navy); bd.position.set(0, 0, -6.2); board.add(bd);
    const notchM = new THREE.MeshStandardMaterial({ color: '#7A0E16', roughness: 0.4, emissive: '#B01822', emissiveIntensity: 0.55 });
    const cells = [];
    for (let r = 0; r < NY; r++) { const yc = (NY - 1) / 2 * PY - r * PY;
      const sh = new THREE.Mesh(new THREE.BoxGeometry(NX * PX + 2, 0.35, 5.5), gold); sh.position.set(0, yc - PY / 2 + 0.5, -2.6); board.add(sh);
      for (let c = 0; c < NX; c++) { const i = r * NX + c, x = (c - (NX - 1) / 2) * PX;
        const so = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 18.5), dark); so.position.set(x, yc + 0.6, -5.15); board.add(so);
        const G = new THREE.Group(), cl = base.group.clone(true); cl.visible = true; cl.position.set(0, 0, 0); cl.scale.setScalar(0.86); G.add(cl);
        const side = R() < 0.5 ? -1 : 1, ny = -3.5 - R() * 7.5, n = new THREE.Mesh(new THREE.SphereGeometry(1.0, 16, 12), notchM); n.position.set(side * (4.25 - 0.2 * Math.abs(ny + 3.5)) * 0.86, ny * 0.86, 1.4); n.scale.set(0.62, 1, 0.8); G.add(n);
        rig.add(G); cells.push({ G, x, y: yc + 2.6, i, c, r, n, k: PICK.indexOf(i), j: R() }); } }
    // heap positions (world) for the 12 that leave: a loose pile at the bottom left
    const hp = k => { const R2 = mulberry32(100 + k), px = 92 + (k % 6) * 50 + R2() * 20, py = 1228 + Math.floor(k / 6) * 44 + R2() * 16; return { x: (px - TCX) / TP, y: (TCY - py) / TP - 3, rot: (R2() < 0.5 ? -1 : 1) * (PI / 2 + (R2() - 0.5) * 0.9), z: 6 + k * 0.7 }; };
    // s: { lift(k) 0..1, fall(k) 0..1, heapOnly, heapAt [dx, dy, scale] }
    const set = (s = {}) => {
      board.visible = !s.heapOnly;
      for (const c of cells) {
        { const q = s.pulse == null ? 9 : s.pulse - c.c * 0.07 - c.r * 0.03, b = q > 0 && q < 0.5 ? Math.sin((q / 0.5) * PI) : 0; c.n.scale.set(0.62 + 0.7 * b, 1 + 0.7 * b, 0.8 + 0.4 * b); }
        if (c.k < 0) { c.G.visible = !s.heapOnly; c.G.position.set(c.x, c.y, 0); c.G.rotation.set(0, 0, 0); continue; }
        const l = s.lift ? s.lift(c.k) : 0, f = s.fall ? s.fall(c.k) : 0, h = hp(c.k); c.G.visible = true;
        const x0 = c.x, y0 = c.y + 3 * l, z0 = 16 * l;
        c.G.position.set(lerp(x0, h.x, f), lerp(y0, h.y, f) + 9 * Math.sin(f * PI) * (1 - f), lerp(z0, h.z, f)); c.G.rotation.set(0, 0, h.rot * ease.io2(f));
      }
    };
    return { rig: rig0, set };
  });
  const aimT = (t, z = 1, o = {}) => st.aim(0, 0, TCX, TCY, TP * z * 4, { az: 0.07 * Math.sin(t * 0.8), el: 0.04, ...o });

  // ══════════════════════════════════════════════════════════════ world: the chamber floor from above (through the access)
  const Ow = lazy(() => {
    const rig = st.rig('top'), G = new THREE.Group(); rig.add(G);
    const tooth = teeth.mandMolar(rig, { view: 'whole', access: { size: 1.25 }, canals: 'shaped', restoration: false, pulp: false, res: 0.16 }); G.add(tooth.group); tooth.group.rotation.x = PI / 2;
    { const u = tooth.parts.body.material.userData.u; if (u && u.uEn) { u.uEn.value.set('#CFC8B6'); u.uEnC.value.set('#C4B48E'); u.uDen.value.set('#8A6C44'); } }
    // rubber dam: a lit blue sheet with stretch folds, the crown comes up through it
    { const sh = new THREE.Shape(); sh.moveTo(-34, -34); sh.lineTo(34, -34); sh.lineTo(34, 34); sh.lineTo(-34, 34); sh.closePath(); const ho = new THREE.Path(); ho.absellipse(0, 0, 5.2, 4.7, 0, TAU, true); sh.holes.push(ho);
      const cv = new OffscreenCanvas(1024, 1024), x = cv.getContext('2d'), R = mulberry32(4); x.fillStyle = '#808080'; x.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU + R() * 0.2, r0 = 80 + R() * 20, r1 = 260 + R() * 240; const g2 = x.createLinearGradient(512 + r0 * Math.cos(a), 512 + r0 * Math.sin(a), 512 + r1 * Math.cos(a), 512 + r1 * Math.sin(a)); g2.addColorStop(0, i % 2 ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)'); g2.addColorStop(1, 'rgba(128,128,128,0)'); x.strokeStyle = g2; x.lineWidth = 10 + R() * 14; x.lineCap = 'round'; x.beginPath(); x.moveTo(512 + r0 * Math.cos(a), 512 + r0 * Math.sin(a)); x.lineTo(512 + r1 * Math.cos(a), 512 + r1 * Math.sin(a)); x.stroke(); }
      x.filter = 'blur(5px)'; x.drawImage(cv, 0, 0); x.filter = 'none'; for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${R() < 0.5 ? 255 : 0},${R() < 0.5 ? 255 : 0},${R() < 0.5 ? 255 : 0},0.05)`; x.fillRect(R() * 1024, R() * 1024, 2, 2); }
      const bt = new THREE.CanvasTexture(cv); bt.repeat.set(1 / 68, 1 / 68); bt.offset.set(0.5, 0.5);
      const cc = new OffscreenCanvas(1024, 1024), cx2 = cc.getContext('2d'); cx2.fillStyle = '#3C7FE2'; cx2.fillRect(0, 0, 1024, 1024); cx2.globalCompositeOperation = 'overlay'; cx2.drawImage(cv, 0, 0); cx2.drawImage(cv, 0, 0); cx2.globalCompositeOperation = 'source-over'; const rg = cx2.createRadialGradient(512, 512, 70, 512, 512, 330); rg.addColorStop(0, 'rgba(10,30,90,0.55)'); rg.addColorStop(1, 'rgba(10,30,90,0)'); cx2.fillStyle = rg; cx2.fillRect(0, 0, 1024, 1024);
      const ct = new THREE.CanvasTexture(cc); ct.colorSpace = THREE.SRGBColorSpace; ct.repeat.set(1 / 68, 1 / 68); ct.offset.set(0.5, 0.5);
      const dam = new THREE.Mesh(new THREE.ShapeGeometry(sh, 48), new THREE.MeshPhysicalMaterial({ map: ct, roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.3, bumpMap: bt, bumpScale: 2.2, emissive: '#123F96', emissiveMap: ct, emissiveIntensity: 0.55, envMapIntensity: 1.1, side: THREE.DoubleSide })); dam.position.z = 1.5; G.add(dam);
      const cuff = new THREE.Mesh(new THREE.TorusGeometry(1, 0.07, 12, 64), new THREE.MeshPhysicalMaterial({ color: '#1F56B4', roughness: 0.4, clearcoat: 0.5, emissive: '#0E3074', emissiveIntensity: 0.4 })); cuff.scale.set(5.2, 4.7, 4); cuff.position.z = 1.55; G.add(cuff); }
    // the clamp: bow to the distal, one wing shows at the corner
    { const cG = new THREE.Group(); cG.position.z = 2.3; cG.rotation.z = -0.22; G.add(cG); const cm = new THREE.MeshStandardMaterial({ color: '#DDE2E9', metalness: 0.85, roughness: 0.34, envMapIntensity: 2.2, emissive: '#55606E', emissiveIntensity: 0.7 });
      const bow = new THREE.Mesh(new THREE.TorusGeometry(6.7, 0.4, 14, 56, 1.56), cm); bow.rotation.z = -0.78; bow.scale.z = 0.7; bow.position.x = 0.5; cG.add(bow);
      for (const sg of [1, -1]) { const ws = new THREE.Shape(); ws.absellipse(0, 0, 1.9, 1.15, 0, TAU, false); const wh = new THREE.Path(); wh.absarc(0.2, 0, 0.42, 0, TAU, true); ws.holes.push(wh); const w = new THREE.Mesh(new THREE.ExtrudeGeometry(ws, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 2, curveSegments: 24 }), cm); w.position.set(6.1 * Math.cos(0.92), sg * 6.1 * Math.sin(0.92), -0.1); w.rotation.z = sg * (0.92 - PI / 2); cG.add(w); } }
    // floor: dentin with the dark developmental grooves and three canal openings as funnels
    const ORI = [[-2.25, 1.15], [-2.25, -1.15], [2.35, 0]], FZ = -0.8, FS = 7.2;
    { const cv = new OffscreenCanvas(1024, 1024), x = cv.getContext('2d'), R = mulberry32(2), k = 1024 / FS, P = p => [512 + p[0] * k, 512 - p[1] * k]; const g = x.createRadialGradient(512, 512, 40, 512, 512, 560); g.addColorStop(0, '#B79A68'); g.addColorStop(1, '#7A6038'); x.fillStyle = g; x.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${R() < 0.5 ? '255,240,205' : '70,50,26'},${0.03 + R() * 0.05})`; x.beginPath(); x.arc(R() * 1024, R() * 1024, 1 + R() * 7, 0, 7); x.fill(); }
      x.strokeStyle = 'rgba(58,40,22,0.6)'; x.lineWidth = 11; x.lineCap = 'round'; x.filter = 'blur(2px)'; x.beginPath(); x.moveTo(...P(ORI[0])); x.quadraticCurveTo(...P([-1.9, 0]), ...P(ORI[1])); x.moveTo(...P([-2.0, 0])); x.lineTo(...P(ORI[2])); x.stroke(); x.filter = 'none';
      for (const o of ORI) { const p = P(o), rr = 0.62 * k, gg = x.createRadialGradient(p[0] + 4, p[1] + 5, 3, p[0], p[1], rr); gg.addColorStop(0, '#030202'); gg.addColorStop(0.42, '#120B06'); gg.addColorStop(0.75, 'rgba(70,50,28,0.85)'); gg.addColorStop(1, 'rgba(122,96,56,0)'); x.fillStyle = gg; x.beginPath(); x.arc(p[0], p[1], rr, 0, 7); x.fill(); }
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(FS, FS), new THREE.MeshPhysicalMaterial({ map: tx, roughness: 0.55, clearcoat: 0.3, clearcoatRoughness: 0.3, envMapIntensity: 0.7 })); fl.position.z = FZ; G.add(fl); }
    // the hole with its pale plug: ragged rim, recessed speckled MTA, cracks round the rim when it is large
    const HP = 130, HS = 5.4, HDy = dyn(G, -HS / 2, -HS / 2, HS / 2, HS / 2, HP, FZ + 0.04, { roughness: 0.6, clearcoat: 0.25 }), nH = nz1(21);
    const spk = (() => { const c = new OffscreenCanvas(256, 256), x = c.getContext('2d'), R = mulberry32(6); x.fillStyle = '#D6D2C6'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 2200; i++) { x.fillStyle = R() < 0.5 ? `rgba(112,108,98,${0.15 + R() * 0.25})` : `rgba(255,255,250,${0.25 + R() * 0.35})`; x.beginPath(); x.arc(R() * 256, R() * 256, 0.8 + R() * 2.4, 0, 7); x.fill(); } return c; })();
    const paintTop = (d, ck) => HDy.paint(`${d.toFixed(3)}|${ck.toFixed(2)}`, x => { const c0 = HDy.w / 2, R0 = d / 2 * HP, rim = (a, k = 1) => R0 * k * (1 + 0.05 * Math.sin(3 * a + 1) + 0.035 * Math.sin(7 * a) + 0.05 * nH(a * 2.2 + 8)), ring = k => { x.beginPath(); for (let i = 0; i <= 72; i++) { const a = (i / 72) * TAU, r = rim(a, k); i ? x.lineTo(c0 + r * Math.cos(a), c0 + r * Math.sin(a)) : x.moveTo(c0 + r * Math.cos(a), c0 + r * Math.sin(a)); } x.closePath(); };
      if (ck > 0.01) { const R = mulberry32(8); x.lineCap = 'round'; x.lineJoin = 'round'; for (let i = 0; i < 7; i++) { let a = (i / 7) * TAU + R() * 0.5, r = rim(a) * 0.98; const pts = [[c0 + r * Math.cos(a), c0 + r * Math.sin(a)]]; for (let j = 0; j < 4; j++) { r += (0.16 + R() * 0.1) * HP * ck; a += (R() - 0.5) * 0.45; pts.push([c0 + r * Math.cos(a), c0 + r * Math.sin(a)]); }
          for (const [dx, col, lw] of [[1.6, 'rgba(250,236,200,0.5)', 1.6], [0, 'rgba(26,12,8,0.95)', 3]]) { x.beginPath(); pts.forEach((p2, j) => (j ? x.lineTo(p2[0] + dx, p2[1] + dx) : x.moveTo(p2[0] + dx, p2[1] + dx))); x.strokeStyle = col; x.lineWidth = lw; x.stroke(); } } }
      x.filter = 'blur(5px)'; ring(1.06); x.fillStyle = 'rgba(40,22,10,0.7)'; x.fill(); x.filter = 'none';
      ring(1); x.fillStyle = '#1A0E08'; x.fill(); ring(1.0); x.lineWidth = 3; x.strokeStyle = 'rgba(246,230,194,0.55)'; x.stroke();
      x.save(); ring(0.93); x.clip(); x.fillStyle = x.createPattern(spk, 'repeat'); x.fillRect(0, 0, HDy.w, HDy.h); const g2 = x.createRadialGradient(c0 - 0.12 * R0, c0 - 0.15 * R0, R0 * 0.3, c0, c0, R0 * 1.02); g2.addColorStop(0, 'rgba(255,255,255,0.12)'); g2.addColorStop(0.7, 'rgba(0,0,0,0.05)'); g2.addColorStop(1, 'rgba(30,14,8,0.6)'); x.fillStyle = g2; x.fillRect(0, 0, HDy.w, HDy.h); x.restore();
      x.filter = 'blur(2px)'; ring(0.945); x.lineWidth = 4; x.strokeStyle = 'rgba(150,40,44,0.5)'; x.stroke(); x.filter = 'none'; });
    // caliper: a brass beam with an engraved millimetre scale above the access, two steel jaws down to the rim of the hole
    const BY = 3.5, BZ = 7.4;
    { const cv = new OffscreenCanvas(1024, 96), x = cv.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 96); g.addColorStop(0, '#F0CE72'); g.addColorStop(0.5, '#D6AC48'); g.addColorStop(1, '#A87E28'); x.fillStyle = g; x.fillRect(0, 0, 1024, 96); x.fillStyle = '#3A2A08'; for (let i = 0; i <= 16; i++) { const px = 512 + (i - 8) * (1024 / 7.6) / 2; x.fillRect(px - 1.5, 96 - (i % 2 ? 26 : 44), 3, i % 2 ? 26 : 44); }
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
      const beam = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.72, 0.4), new THREE.MeshStandardMaterial({ map: tx, emissiveMap: tx, metalness: 0.6, roughness: 0.3, envMapIntensity: 1.6, emissive: '#FFFFFF', emissiveIntensity: 0.42 })); beam.position.set(0, BY, BZ); G.add(beam); }
    const brass = new THREE.MeshStandardMaterial({ color: '#E8C25E', metalness: 0.6, roughness: 0.28, envMapIntensity: 1.8, emissive: '#8A6818', emissiveIntensity: 0.6 });
    const jaws = [-1, 1].map(s => { const J = new THREE.Group(); const m = new THREE.Mesh(tubeGeo([[0, 0, FZ + 0.08], [0, 0.35, 2.6], [0, 1.9, 6.6], [0, BY - 0.3, BZ]], u => lerp(0.06, 0.36, Math.pow(u, 0.8)), 40, 16), steelM(0.22)); m.scale.x = 0.5; J.add(m); const sl = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.05, 0.6), brass); sl.position.set(0, BY, BZ + 0.1); J.add(sl); G.add(J); return { J, s }; });
    // s: { d: hole diameter mm, cracks 0..1 }
    const set = (s = {}) => { const d = s.d || 3; paintTop(d, s.cracks || 0); jaws.forEach(j => { j.J.position.x = j.s * d / 2; }); };
    return { rig, set, FZ };
  });

  // ══════════════════════════════════════════════════════════════ the recall films (b9): 2D radiograph of a root-filled molar
  const Xw = lazy(() => {
    const rig = st.rig('xray');
    const jaw = tissue.jaw(rig, { arch: 'mandible', teeth: tissue.row(['premolar', { kind: 'molar', pulp: 'none', fill: true }, 'premolar'], { center: 1 }), depth: 17, pad: 2 });
    const scan = tissue.scan(jaw, { mode: 'pa', region: [-9.2, -12.4, 9.2, 2.6], pxmm: 44 });
    const grain = new OffscreenCanvas(256, 256), gx = grain.getContext('2d'), im = gx.createImageData(256, 256), R = mulberry32(19); for (let i = 0; i < 65536; i++) { const v = 128 + (R() + R() - 1) * 110; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } gx.putImageData(im, 0, 0);
    return { jaw, scan, grain };
  });

  // ══════════════════════════════════════════════════════════════ scenes
  const T = { b2: B.b2.t0, b3: B.b3.t0, b4: B.b4.t0, b5: B.b5.t0, b6: B.b6.t0, b6b: at('b6', 'So') - 0.12, b7: B.b7.t0, b8: B.b8.t0, b9: B.b9.t0 };
  const plate = (ctx, x, y, w, h, col, a = 1) => rrect(ctx, x, y, w, h, 14, { fill: rgba('#070A11', 0.9), stroke: rgba(col, 0.7), width: 2, alpha: a });

  // ---- b1: the bur goes through the chamber floor on "through"; chips fall between the roots; blood runs along the ligament and soaks the bone; the forceps close in.
  const tThru = at('b1', 'through'), tFloor = at('b1', 'floor'), tLost = at('b1', 'lost');
  const s1 = {
    id: 'hook', t0: 0, t1: T.b2 + 0.25, accent: '#B23A3A', fadeIn: 0,
    state(t) {
      const down = ease.io2(inv(tThru - 0.3, tThru + 0.14, t)), up = ease.io2(inv(tFloor + 0.05, tFloor + 0.7, t));
      const by = lerp(lerp(-0.3 + 0.1 * Math.sin(t * 9), ROOF - 0.5, down), 16, up), hole = t > tThru + 0.1 ? HLEN : clamp(FLOOR - by, 0, HLEN), br = t - (tThru + 0.06);
      const sg = ease.out3(inv(tThru + 0.15, tFloor + 1.7, t)), fin = ease.out3(inv(tLost - 0.75, tLost - 0.2, t)), cl = ease.io2(inv(tLost - 0.15, tLost + 0.3, t));
      return { hole, bur: by < 15.5 ? { y: by, rot: t * 70 } : null, chips: br > 0 ? { q: br * 0.8, x: 0, y: ROOF - 0.1, fall: true } : null, blood: 0.42 * ease.out3(inv(tThru + 0.12, tFloor + 0.5, t)) + 0.03 * Math.sin(t * 5),
        les: sg > 0 ? { kind: 'blood', d0: 0.3 + 1.5 * sg, d1: 0.3 + 2.6 * sg, hw: 0.5 + 3.4 * sg, a: Math.min(1, sg * 4) } : null, forceps: fin > 0 ? { lift: 16 * (1 - fin), open: 0.16 * (1 - cl) } : null };
    },
    draw(ctx, t) {
      const W = Fw(), z = ease.io2(inv(0, tThru + 0.2, t)) * (1 - ease.io2(inv(tLost - 0.85, tLost - 0.15, t)));
      aimW(W, 0, -3, 540, lerp(1085, 1000, z), lerp(46, 66, z), { az: lerp(-0.14, 0.1, inv(0, this.t1, t)), el: 0.05, sh: 0.05 * sw(t, tThru - 0.25, tThru + 0.2, 0.1), frame: Math.round(t * 30) });
      st.draw(ctx, W.rig, t, tt => W.set(this.state(tt)), { ...JL(t), bloom: 0.2 });
      clearHead(ctx, true); eraseBelow(ctx, 1295, 1345);
      if (kit.pass.cover) return;
      const a = pv(W.lp(1.2, FLOOR, 0.3)); tagIn(ctx, a[0], a[1], 150, -70, 'CHAMBER FLOOR', sw(t, 0.1, tThru + 0.2, 0.15), C.ink);
      const b = pv(W.lp(0.5, -3, 0.3)); tagIn(ctx, b[0], b[1], 170, -40, 'PERFORATION', sw(t, tFloor + 0.2, tLost - 0.6, 0.15), RED);
      const c = pv(W.lp(-1.2, -6.3, 0.3)); tagIn(ctx, c[0], c[1], -150, 110, 'BLOOD IN THE BONE', sw(t, tFloor + 0.7, tLost - 0.6, 0.15), RED);
    },
  };

  // ---- b2: 55 teeth of the 1989 series on a board. Twelve lift out on "one in five" and drop to a heap on "pulled".
  const tOne = at('b2', 'one') - 0.1, tPull = at('b2', 'pulled') - 0.05, t12 = at('b2', 'five') - 0.1;
  const s2 = {
    id: 'series', t0: T.b2 - 0.25, t1: T.b3 + 0.25, accent: '#2A5FD0',
    state(t) { return { pulse: t - (at('b2', 'root') - 0.1), lift: k => ease.outBack(inv(tOne + k * 0.045, tOne + 0.4 + k * 0.045, t)), fall: k => ease.io2(inv(tPull + k * 0.02, tPull + 0.45 + k * 0.02, t)) }; },
    draw(ctx, t) {
      const W = Tw(), zi = 1 + 1.1 * (1 - ease.io2(inv(this.t0 + 0.2, this.t0 + 2.0, t))) - 0.03 * (1 - inv(this.t0 + 2.0, tOne, t));
      aimT(t, zi, { }); st.draw(ctx, W.rig, t, tt => W.set(this.state(tt)), { ...TL, exposure: 0.8, envAngle: 0.6 + 0.2 * t, bloom: 0.2 });
      clearHead(ctx); eraseBelow(ctx, 1296, 1340);
      mono(ctx, '55 TEETH WITH A ROOT PERFORATION', 64, 566, { color: C.ink, alpha: prog(t, at('b2', 'series') + 0.9, 0.4) });
      enter(ctx, t, t12 - 0.3, () => {
        panel(ctx, 486, 1150, 534, 186, { accent: RED });
        const q = t - t12; if (q >= 0) { hud.numeral(ctx, '12', 510, 1270, q, { size: 118, color: RED }); text(ctx, 'of 55', 668, 1268, { size: 66, weight: 800, fam: F.display, color: C.ink, track: -1.5, alpha: clamp(q * 5) });
          text(ctx, 'judged hopeless, extracted', 512, 1316, { size: 32, weight: 700, fam: F.text, color: C.ink, alpha: prog(t, tPull, 0.3) }); }
      });
    },
  };

  // ---- b3: ten repaired teeth in a case (one lit, turning tooth shown in every niche), nine light up at "90%"; then the heap of pulled teeth: not counted.
  const t90 = at('b3', '90%') - 0.08, tBut = at('b3', 'But') - 0.1, tCnt = at('b3', 'counts') - 0.1;
  const s3 = {
    id: 'pooled', t0: T.b3 - 0.25, t1: T.b4 + 0.25, accent: '#B8862A',
    draw(ctx, t) {
      const W = Tw(), out = ease.io2(inv(tBut, tBut + 0.6, t)), inn = prog(t, this.t0, 0.5, ease.out3);
      // the case
      if (out < 0.99) { live(t); ctx.save(); ctx.globalAlpha *= inn * (1 - out); ctx.translate(0, -70 * out);
        rrect(ctx, 52, 572, 976, 566, 26, { fill: '#0A1124', stroke: rgba('#FFFFFF', 0.14), shadow: 40 });
        const sweep = 52 + 1100 * inv(this.t0 + 0.6, t90 - 0.1, t) - 60;
        for (let i = 0; i < 10; i++) { const r = Math.floor(i / 5), c = i % 5, x = 70 + c * 190, y = 590 + r * 270, bad = i === 7, on = bad ? 0 : ease.out3(inv(t90 + i * 0.05, t90 + 0.35 + i * 0.05, t)), pin = prog(t, this.t0 + 0.15 + i * 0.07, 0.4, ease.out3), bq = bad ? inv(t90, t90 + 0.5, t) : 0, pass = Math.exp(-Math.pow((x + 90 - sweep) / 150, 2)) * (t < t90 ? 1 : 0);
          rrect(ctx, x, y, 180, 256, 16, { fill: '#060A16', stroke: rgba(bad && bq > 0 ? RED : GOLD, bad ? 0.2 + 0.4 * bq : 0.25 + 0.5 * on + 0.25 * pass), width: 2 });
          if (on > 0) glow(ctx, x + 90, y + 120, 150, '#FFC860', 0.3 * on);
          if (bq > 0) glow(ctx, x + 90, y + 160, 110, RED, 0.3 * bq * (0.8 + 0.2 * Math.sin(t * 5)));
          drawLive(ctx, t, x + 90, y + 8 + (1 - pin) * 14, 140, pin * (bad ? 0.62 - 0.2 * bq : 0.62 + 0.38 * on + 0.2 * pass));
          if (bq > 0) { ctx.save(); ctx.globalAlpha *= bq; const cy = y + 8 + 240 * 0.56, rr = 26 + 3 * Math.sin(t * 4), gg = ctx.createRadialGradient(x + 90, cy, 2, x + 90, cy, rr); gg.addColorStop(0, 'rgba(214,40,48,0.95)'); gg.addColorStop(0.55, 'rgba(170,22,32,0.7)'); gg.addColorStop(1, 'rgba(170,22,32,0)'); ctx.fillStyle = gg; ctx.beginPath(); ctx.ellipse(x + 90, cy, 18, rr, 0, 0, TAU); ctx.fill(); ctx.restore(); }
        }
        ctx.restore(); }
      // the heap of the last beat
      if (out > 0) { st.aim(-57 / 4, -75 / 4, 540, 905, lerp(7, 9.6, out) * 4, { az: 0.07 * Math.sin(t * 0.8), el: 0.04 }); st.draw(ctx, W.rig, t, () => W.set({ heapOnly: true, lift: () => 1, fall: () => 1 }), { ...TL, exposure: 0.8, envAngle: 0.6 + 0.2 * t, bloom: 0.2, alpha: out });
        const p = prog(t, tCnt, 0.35, ease.outBack); if (p > 0) { ctx.save(); ctx.globalAlpha *= clamp(p * 2); rrect(ctx, 250, 1040, 580, 96, 18, { fill: rgba('#070A11', 0.9), stroke: rgba(RED, 0.7), width: 2 }); text(ctx, 'Not counted', 540, 1108, { size: 68, weight: 800, fam: F.display, color: RED, align: 'center', track: -1.5, glow: 14 }); ctx.restore(); }
        mono(ctx, 'PULLED AS HOPELESS · 1989', 540, 680, { align: 'center', color: C.ink, alpha: prog(t, tBut + 0.4, 0.4) }); }
      enter(ctx, t, t90 - 0.3, () => {
        panel(ctx, 56, 1160, 968, 176, { accent: GOLD });
        const q = t - t90; if (q >= 0) { hud.numeral(ctx, '90', 84, 1300, q, { size: 140, color: GOLD }); text(ctx, '%', 262, 1300, { size: 72, weight: 800, fam: F.display, color: GOLD, alpha: clamp(q * 5) });
          text(ctx, 'favorable at 12+ months,', 350, 1232, { size: 40, weight: 700, fam: F.display, color: C.ink, alpha: clamp(q * 4), track: -0.5 }); text(ctx, 'any site', 350, 1290, { size: 40, weight: 700, fam: F.display, color: C.ink, alpha: clamp(q * 4), track: -0.5 }); mono(ctx, '7 STUDIES POOLED', 548, 1288, { alpha: clamp(q * 3) }); }
      });
    },
  };

  // ---- b4: between the roots of the repaired molar. A dark, red-rimmed defect under the plug; on "healed" sound bone closes in from both sides; on "rarely" all is still.
  const tHeal = at('b4', 'healed') - 0.1, DIS = h => ({ kind: 'dis', d0: 1.7 * (1 - h), d1: 4.6 * Math.pow(1 - h, 0.8), hw: 3.6 * (1 - 0.8 * h), a: h < 1 ? 1 : 0 });
  const s4 = {
    id: 'healed', t0: T.b4 - 0.25, t1: T.b5 + 0.25, accent: '#1FA89C',
    state(t) { const h = ease.io2(inv(tHeal, tHeal + 1.1, t)); return { plug: 1, les: h < 1 ? DIS(h) : null }; },
    draw(ctx, t) {
      const W = Rw(), z = ease.io2(inv(this.t0, tHeal + 1, t)), dr = inv(this.t0, this.t1, t);
      aimW(W, 0, -5.6, 540, 965, lerp(72, 82, z) * (1 + 0.025 * dr), { az: lerp(-0.12, 0.06, z) + 0.03 * dr, el: 0.05 });
      st.draw(ctx, W.rig, t, tt => W.set(this.state(tt)), { ...JL(t), bloom: 0.2 });
      clearHead(ctx); eraseBelow(ctx, 1290, 1340);
      hud.badge(ctx, 64, 596, 'cohort', { t, t0: at('b4', 'cohort') - 0.1 });
      const a = pv(W.lp(0.6, -2.6, 0.5)); tagIn(ctx, a[0], a[1], 190, -70, 'MTA PLUG', sw(t, this.t0 + 0.4, this.t1 - 0.3, 0.15), C.ink);
      const b = pv(W.lp(-0.5, -6.6, 0.2)); tagIn(ctx, b[0], b[1], -190, 240, 'DISEASED BONE', sw(t, this.t0 + 0.8, tHeal + 0.1, 0.15), RED);
      tagIn(ctx, b[0], b[1], -190, 240, 'HEALED BONE', sw(t, tHeal + 0.9, this.t1 - 0.3, 0.15), C.teal);
    },
  };

  // ---- b5: same place, fourteen years. Red comes back in three steps: years 5, 10, 14 at depths 6 : 30 : 62.
  const tKept = at('b5', 'kept'), tBy = at('b5', 'By') - 0.05, tYrs = at('b5', 'years') - 0.05, tDis = at('b5', 'disease') - 0.05, t62 = at('b5', '62%') - 0.08;
  const FULL = 8.0, LV = [[5, 6, tBy], [10, 30, tYrs], [14, 62, t62]];
  const yearAt = t => (t < tBy ? 5 * inv(tKept, tBy, t) : t < tYrs ? 5 + 5 * inv(tBy + 0.1, tYrs, t) : 10 + 4 * inv(tDis, t62, t));
  const s5 = {
    id: 'relapse', t0: T.b5 - 0.25, t1: T.b6 + 0.25, accent: '#B23A3A',
    state(t) { let h = 0; LV.forEach(l => { h = lerp(h, (FULL * l[1]) / 100, ease.out3(inv(l[2], l[2] + 0.3, t))); }); return { plug: 1, les: h > 0.02 ? { kind: 'dis', d0: h, d1: h, hw: 9, rough: 0.5, a: 1 } : null }; },
    draw(ctx, t) {
      const W = Rw(), z = inv(this.t0, this.t1, t), P5 = lerp(57, 59, z);
      aimW(W, 0, -7, 540, 932, P5, { az: lerp(0.06, -0.08, z), el: 0.05 });
      st.draw(ctx, W.rig, t, tt => W.set(this.state(tt)), { ...JL(t), bloom: 0.2 });
      clearHead(ctx, true); eraseBelow(ctx, 1110, 1150);
      // the plug cracks: a dark hairline with red seeping through it
      const ck = prog(t, tBy - 0.25, 0.6); if (ck > 0) { const pts = [[-0.2, -1.5], [0.05, -2.2], [-0.12, -2.9], [0.14, -3.5], [-0.05, -4.1], [0.1, -4.75]].map(p => pv(W.lp(p[0], p[1], 0.75)));
        kit.polyline(ctx, pts, { color: rgba('#C2202C', 0.55 * prog(t, tBy + 0.2, 0.6)), width: 7, p: ck }); kit.polyline(ctx, pts.map(p => [p[0] + 1.5, p[1] + 1]), { color: rgba('#FFFFFF', 0.55), width: 1.5, p: ck }); kit.polyline(ctx, pts, { color: '#1A0507', width: 3, p: ck }); }
      // year strip on its own plate, above the picture
      const yr = yearAt(t), sx = 196, sw14 = 56, ap = prog(t, tKept - 0.25, 0.3);
      if (ap > 0) { plate(ctx, 56, 578, 968, 118, GOLD, ap * 0.95); mono(ctx, 'YEAR', 78, 644, { color: C.ink, alpha: ap });
        for (let i = 0; i < 14; i++) { const on = clamp(yr - i), key = i === 4 || i === 9 || i === 13, a = prog(t, tKept - 0.2 + i * 0.02, 0.3); rrect(ctx, sx + i * sw14, key ? 594 : 602, sw14 - 8, key ? 34 : 18, 5, { fill: rgba('#FFFFFF', 0.12), alpha: a }); if (on > 0) rrect(ctx, sx + i * sw14, key ? 594 : 602, (sw14 - 8) * on, key ? 34 : 18, 5, { fill: GOLD, alpha: a, shadow: 10, shadowColor: GOLD }); if (key) text(ctx, String(i + 1), sx + i * sw14 + 24, 676, { size: 34, weight: 800, fam: F.mono, color: on >= 1 ? GOLD : C.mute, align: 'center', alpha: a }); } }
      // level marks at years 5 and 10
      LV.slice(0, 2).forEach(l => { const a = prog(t, l[2] + 0.05, 0.3); if (a <= 0) return; const p = pv(W.lp(0, CREST - (FULL * l[1]) / 100, 0.3)), x1 = 926;
        line(ctx, p[0] - 150, p[1], x1, p[1], { color: '#D9A93A', width: 3, dash: [10, 8], alpha: a, glow: 8 });
        plate(ctx, x1 - 336, p[1] + 10, 336, 56, '#D9A93A', a); text(ctx, l[1] + '%', x1 - 320, p[1] + 52, { size: 42, weight: 800, fam: F.display, color: GOLD, alpha: a }); mono(ctx, 'AT ' + l[0] + ' YR', x1 - 16, p[1] + 50, { align: 'right', color: C.ink, alpha: a }); });
      { const a = prog(t, t62 + 0.05, 0.3); if (a > 0) { const p = pv(W.lp(0, CREST - (FULL * 62) / 100, 0.3)); line(ctx, p[0] - 200, p[1], 926, p[1], { color: RED, width: 4, alpha: a, glow: 12 }); } }
      enter(ctx, t, t62 - 0.3, () => {
        panel(ctx, 56, 1146, 968, 190, { accent: RED });
        const q = t - t62; if (q >= 0) { hud.numeral(ctx, '62', 84, 1300, q, { size: 150, color: RED }); text(ctx, '%', 268, 1300, { size: 76, weight: 800, fam: F.display, color: RED, alpha: clamp(q * 5) });
          text(ctx, 'disease again by 14 years,', 362, 1232, { size: 40, weight: 700, fam: F.display, color: C.ink, alpha: clamp(q * 4), track: -0.5 }); text(ctx, 'not tooth loss', 362, 1288, { size: 44, weight: 800, fam: F.display, color: GOLD, alpha: clamp(q * 4), track: -0.5 }); }
      });
    },
  };

  // ---- b6a: the floor through the access, dam and clamp round the crown, caliper on the hole: 3 mm, then wider on "holes".
  const tHoles = at('b6', 'holes') - 0.05, tRel = at('b6', 'relapsed') - 0.08;
  const s6 = {
    id: 'size', t0: T.b6 - 0.25, t1: T.b6b + 0.25, accent: '#B8862A',
    state(t) { const g = ease.io2(inv(tHoles, tHoles + 0.5, t)); return { d: lerp(3.0, 3.75, g), cracks: inv(tHoles + 0.2, tHoles + 0.7, t) }; },
    draw(ctx, t) {
      const W = Ow(), z = inv(this.t0, this.t1, t);
      st.aim(0, 0.3, 540, 935, lerp(68, 72, z), { az: lerp(-0.07, 0.07, z), el: 0.2 });
      st.draw(ctx, W.rig, t, tt => W.set(this.state(tt)), { ...JL(t), exposure: 0.66, envIntensity: 0.5, key: 0.5, bloom: 0.16 });
      clearHead(ctx); eraseBelow(ctx, 1200, 1250);
      // two fixed marks 3 mm apart
      const a = st.project(-1.5, 0, W.FZ), b = st.project(1.5, 0, W.FZ), big = t > tHoles + 0.3, my = (a[1] + b[1]) / 2;
      for (const p of [a, b]) line(ctx, p[0], my - 150, p[0], my + 160, { color: GOLD, width: 3, dash: [9, 8], glow: 8 });
      line(ctx, a[0], my + 160, b[0], my + 160, { color: GOLD, width: 3 }); { const cx = (a[0] + b[0]) / 2; plate(ctx, cx - 78, my + 170, 156, 52, GOLD); mono(ctx, '3 MM', cx, my + 208, { size: 34, color: GOLD, align: 'center', weight: 800 }); }
      enter(ctx, t, this.t0 + 0.05, () => {
        panel(ctx, 56, 1168, 968, 168, { accent: big ? RED : GOLD });
        if (!big) text(ctx, '3 mm', 84, 1296, { size: 124, weight: 800, fam: F.display, color: GOLD, track: -4, alpha: 1 - prog(t, tHoles + 0.15, 0.15) });
        else { hud.numeral(ctx, '>', 84, 1296, t - tHoles - 0.3, { size: 124, color: RED }); hud.numeral(ctx, '3 mm', 176, 1296, t - tHoles - 0.3, { size: 124, color: RED }); text(ctx, 'relapsed', 600, 1240, { size: 46, weight: 800, fam: F.display, color: C.ink, alpha: prog(t, tRel, 0.25) }); text(ctx, 'more often', 600, 1294, { size: 46, weight: 800, fam: F.display, color: C.ink, alpha: prog(t, tRel, 0.25) }); }
      });
    },
  };

  // ---- b6b: the same molar from the side: bone lost in a wedge beside the distal root, the probe slides to the base of the pocket.
  const tGum = at('b6', 'gum') - 0.1, PK = { x: 4.72, top: 1.3, base: -3.3 };
  const s6b = {
    id: 'pocket', t0: T.b6b - 0.25, t1: T.b7 + 0.25, accent: '#2A5FD0',
    state(t) { const d = ease.io2(inv(this.t0 + 0.15, tGum + 0.25, t)); return { plug: 1, pocket: 1, probe: { x: lerp(6.0, PK.x + 0.16, Math.min(1, d * 2.5)), y: lerp(4.6, PK.base, d), rot: -0.05 } }; },
    draw(ctx, t) {
      const W = Rw(), z = inv(this.t0, this.t1, t);
      aimW(W, 1.0, -1.4, 520, 965, lerp(54, 59, z), { az: lerp(0.08, -0.02, z), el: 0.05 });
      st.draw(ctx, W.rig, t, tt => W.set(this.state(tt)), { ...JL(t), bloom: 0.2 });
      clearHead(ctx); eraseBelow(ctx, 1290, 1340);
      const a = pv(W.lp(PK.x + 1.0, PK.top, 0.8)), b = pv(W.lp(PK.x + 1.0, PK.base, 0.8)), p = prog(t, tGum + 0.1, 0.35);
      if (p > 0) { const x = a[0] + 44; line(ctx, x, a[1], x, lerp(a[1], b[1], p), { color: GOLD, width: 4, glow: 10 }); line(ctx, x - 44, a[1], x + 16, a[1], { color: GOLD, width: 4 }); if (p >= 1) line(ctx, x - 44, b[1], x + 16, b[1], { color: GOLD, width: 4 });
        enter(ctx, t, tGum + 0.2, () => { panel(ctx, 56, 1146, 540, 190, { accent: GOLD }); hud.numeral(ctx, '≥', 82, 1262, t - tGum - 0.3, { size: 104, color: GOLD }); hud.numeral(ctx, '4 mm', 166, 1262, t - tGum - 0.3, { size: 104, color: GOLD }); text(ctx, 'gum pocket at the start', 84, 1314, { size: 34, weight: 700, fam: F.text, color: C.ink }); }); }
    },
  };

  // ---- b7: the fresh hole, close. Scrape the edges clean, press a pellet in to stop the bleeding, pack MTA flush with the floor.
  const tCl = at('b7', 'clean') - 0.1, tSt = at('b7', 'stop') - 0.05, tBl = at('b7', 'bleeding'), tSe = at('b7', 'seal') - 0.08, tM = K.end('b7', 'MTA');
  const s7 = {
    id: 'repair', t0: T.b7 - 0.25, t1: T.b8 + 0.25, accent: '#1FA89C',
    state(t) {
      const sm = ease.io2(inv(tCl + 0.15, tSt - 0.1, t)), ph = inv(tCl - 0.15, tSt - 0.05, t), ein = ease.io2(inv(tCl - 0.45, tCl - 0.1, t)) * (1 - ease.io2(inv(tSt - 0.1, tSt + 0.2, t)));
      const sx = lerp(-1, 1, ease.io2(inv(0.44, 0.56, ph))), yy = lerp(-1.5, -4.3, 0.5 - 0.5 * Math.cos(ph * TAU * 3));
      const pd = ease.io2(inv(tSt - 0.02, tSt + 0.3, t)), dry = ease.io2(inv(tSt + 0.25, tBl + 0.35, t)), pu = ease.in2(inv(tBl + 0.4, tSe - 0.04, t)), py0 = lerp(9, FLOOR - 0.12, pd) + 14 * pu;
      const n = 3, dt = (tM - tSe - 0.1) / n, k = clamp(Math.floor((t - tSe) / dt), 0, n - 1), f = inv(tSe + k * dt, tSe + (k + 1) * dt, t), lvl = t < tSe ? 0 : (k + ease.out3(inv(0.35, 0.6, f))) / n;
      const pin = t > tSe - 0.1 && t < tM + 0.35, py = ROOF + (lvl * HLEN) + 0.02 + 5 * (1 - ease.io2(inv(0, 0.5, f))) * (t < tM ? 1 : 0) + 14 * ease.in2(inv(tM, tM + 0.35, t));
      const stroke = ph > 0 && ph < 1 ? ((ph * 3) % 1) : -1;
      return { hole: HLEN, smooth: sm, blood: 0.9 * (1 - dry), les: dry < 1 ? { kind: 'blood', d0: 1.1, d1: 1.9, hw: 3.4, a: 1 - dry } : null, plug: lvl,
        exc: ein > 0.01 ? { x: 0.36 * sx, y: lerp(7, yy, ein), flip: sx < 0 ? 1 : -1 } : null, chips: stroke > 0.05 && stroke < 0.75 ? { q: (stroke - 0.05) * 0.9, x: 0.5 * sx, y: yy + 0.6 } : null,
        pellet: pd > 0 && pu < 1 ? { y: py0, soak: 0.62 * dry } : null, plugger: pd > 0 && pu < 1 ? { y: py0 + 0.42 } : pin ? { y: py } : null };
    },
    draw(ctx, t) {
      const W = Fw(), z = ease.io2(inv(this.t0, tSe, t));
      aimW(W, 0, -3.1, 540, 930, lerp(92, 112, z), { az: lerp(0.14, -0.1, inv(this.t0, this.t1, t)), el: 0.16 });
      st.draw(ctx, W.rig, t, tt => W.set(this.state(tt)), { ...JL(t), exposure: 0.95, bloom: 0.2 });
      clearHead(ctx); eraseBelow(ctx, 1190, 1240);
      const steps = [['1', 'Clean', tCl], ['2', 'Dry', tSt], ['3', 'Seal', tSe]];
      steps.forEach((s, i) => { const x = 64 + i * 322, on = prog(t, s[2], 0.3), cur = on > 0 && (i === 2 || t < steps[i + 1][2]), a = prog(t, this.t0 + 0.3 + i * 0.1, 0.4);
        rrect(ctx, x, 1236, 306, 96, 18, { fill: rgba('#070A11', 0.9), stroke: on > 0 ? rgba(cur ? GOLD : C.teal, 0.85) : rgba('#FFFFFF', 0.14), width: 2, alpha: a, shadow: cur ? 22 : 0, shadowColor: GOLD });
        mono(ctx, s[0], x + 26, 1298, { size: 34, color: on > 0 ? (cur ? GOLD : C.teal) : C.mute, alpha: a, weight: 800 }); text(ctx, s[1], x + 74, 1302, { size: 54, weight: 800, fam: F.display, color: on > 0 ? C.ink : C.mute, alpha: a * (on > 0 ? 1 : 0.5), track: -1 }); });
      const m = pv(W.lp(0.6, -3, 0.6)); tagIn(ctx, m[0], m[1], 200, -40, 'MTA', sw(t, tM - 0.25, this.t1 - 0.2, 0.15), C.ink, 32);
    },
  };

  // ---- b8: the guide's row on time of repair, a small molar for each row; then what the case for speed rests on.
  const tFav = at('b8', 'favorable') - 0.08, tBut8 = at('b8', 'but') - 0.1, tDog = at('b8', 'dog') - 0.08, tNot = at('b8', 'not') - 0.08;
  const s8 = {
    id: 'guide', t0: T.b8 - 0.25, t1: T.b9 + 0.25, accent: '#B8862A',
    draw(ctx, t) {
      const W = Rw(), up = ease.io3(inv(tBut8, tBut8 + 0.7, t)), a3 = 1 - up;
      // the sealed hole, turning slowly, above the page
      if (a3 > 0.01) { const z = inv(this.t0, tBut8, t); aimW(W, 0, -2.9, 540, 760, lerp(74, 86, z), { az: lerp(-0.2, 0.2, z), el: 0.12 });
        const g = pv(W.lp(0, -2.9, 0.5)); glow(ctx, g[0], g[1], 190, GOLD, 0.16 * a3 * (0.7 + 0.3 * Math.sin(t * 2.6)));
        st.draw(ctx, W.rig, t, () => W.set({ plug: 1 }), { ...JL(t), bloom: 0.2, alpha: a3 }); clearHead(ctx); eraseBelow(ctx, 900, 950);
        tagIn(ctx, g[0] + 40, g[1], 190, -60, 'SEALED THE SAME DAY', sw(t, at('b8', 'immediate') - 0.1, tBut8, 0.15), GOLD); }
      const y0 = lerp(940, 580, up), rows = [137, 231, 325];
      hud.checklist(ctx, 176, y0, 848, 392, [
        { label: 'Immediate repair', state: 'favourable', chip: 'FAVORABLE', at: tFav },
        { label: 'Delayed repair', state: 'questionable', at: tFav + 0.35 },
        { label: 'No repair or gross overfill', state: 'unfavourable', chip: 'UNFAVORABLE', at: tFav + 0.6 },
      ], { t, t0: this.t0 + 0.1, title: 'AAE · PERFORATION: PROGNOSIS', tag: 'TIME', numbered: false });
      // one small cut molar per row: sealed / open, waiting / open and bleeding
      { const a = prog(t, this.t0 + 0.3, 0.4); if (a > 0) { ctx.save(); ctx.globalAlpha *= a; rows.forEach((ry, i) => { let cy = y0 + ry; rrect(ctx, 56, cy - 43, 108, 86, 14, { fill: '#060A16', stroke: rgba('#FFFFFF', 0.14) });
          drawStill(ctx, i, 100, cy - 40, 68); if (i === 2) glow(ctx, 100, cy + 34, 26, RED, 0.8);
          if (i === 1) { const cx = 146, r = 11; cy -= 26; ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fillStyle = '#060A16'; ctx.fill(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - 7); ctx.moveTo(cx, cy); ctx.lineTo(cx + 5 * Math.cos(t * 2), cy + 5 * Math.sin(t * 2)); ctx.stroke(); ctx.restore(); } });
          ctx.restore(); } }
      { const tt = [this.t0 + 0.9, this.t0 + 1.6, this.t0 + 2.3, at('b8', 'immediate') - 0.1], k = t < tt[1] ? 0 : t < tt[2] ? 1 : t < tt[3] ? 2 : 0, a = sw(t, tt[0], tFav + 0.2, 0.2), tk = tt[t < tt[1] ? 0 : t < tt[2] ? 1 : t < tt[3] ? 2 : 3], pop = 1 + 0.5 * Math.exp(-(t - tk) * 7);
        if (a > 0) rrect(ctx, 50, y0 + rows[k] - 47, 966, 94, 16, { stroke: rgba(GOLD, 0.9), width: 3 * pop, alpha: a, shadow: 16 * pop, shadowColor: GOLD }); }
      // two plates: what the evidence is
      const pl = (x, col, tv, fn) => enter(ctx, t, tBut8 + 0.45, () => { const on = prog(t, tv, 0.3); panel(ctx, x, 1000, 476, 336, { accent: on > 0 ? col : C.mute }); ctx.save(); ctx.globalAlpha *= 0.3 + 0.7 * on; fn(x, on); ctx.restore(); });
      if (t > tBut8 + 0.4) live(t);
      pl(56, C.teal, tDog, (x, on) => { glow(ctx, x + 112, 1170, 130, C.teal, 0.22 * on); drawLive(ctx, t, x + 112, 1022, 168, 1); hud.badge(ctx, x + 226, 1070, 'animal', { text: 'ANIMAL' });
        text(ctx, 'Dog', x + 224, 1200, { size: 66, weight: 800, fam: F.display, color: C.ink, track: -1.5 }); text(ctx, 'studies', x + 224, 1264, { size: 54, weight: 800, fam: F.display, color: C.ink, track: -1.5 }); });
      pl(548, GOLD, tNot, (x, on) => { ctx.save(); ctx.setLineDash([12, 9]); ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.lineDashOffset = -t * 14; const cx = x + 112, y = 1056;
        ctx.beginPath(); ctx.moveTo(cx - 58, y + 6); ctx.quadraticCurveTo(cx - 70, y + 60, cx - 52, y + 96); ctx.lineTo(cx - 44, y + 212); ctx.quadraticCurveTo(cx - 28, y + 226, cx - 20, y + 208); ctx.lineTo(cx - 8, y + 128); ctx.quadraticCurveTo(cx, y + 112, cx + 8, y + 128); ctx.lineTo(cx + 20, y + 208); ctx.quadraticCurveTo(cx + 28, y + 226, cx + 44, y + 212); ctx.lineTo(cx + 52, y + 96); ctx.quadraticCurveTo(cx + 70, y + 60, cx + 58, y + 6); ctx.quadraticCurveTo(cx + 30, y - 12, cx, y + 6); ctx.quadraticCurveTo(cx - 30, y - 12, cx - 58, y + 6); ctx.stroke(); ctx.restore();
        text(ctx, 'No human', x + 206, 1200, { size: 54, weight: 800, fam: F.display, color: GOLD, track: -1.5, glow: 10 * on }); text(ctx, 'trials', x + 206, 1264, { size: 54, weight: 800, fam: F.display, color: GOLD, track: -1.5 }); });
    },
  };

  // ---- b9: the repaired molar in its jaw. Forceps open and leave; sound bone closes the defect; three recall films stand under it.
  const tIsnt = at('b9', "isn't") - 0.08, tExt = at('b9', 'extraction') - 0.1, tH9 = at('b9', 'healed') - 0.1, tStill = at('b9', 'still') - 0.1, tChk = at('b9', 'checking') - 0.1, tYr9 = at('b9', 'years') - 0.05;
  const FT = [tStill + 0.35, tChk + 0.2, tYr9 + 0.1];
  const s9 = {
    id: 'final', t0: T.b9 - 0.25, t1: K.duration, accent: '#2A5FD0',
    state(t) { const op = ease.io2(inv(tIsnt, tIsnt + 0.4, t)), lv = ease.in2(inv(tExt, tExt + 0.7, t)), h = ease.io2(inv(tH9, tH9 + 0.9, t));
      return { plug: 1, les: h < 1 ? DIS(h) : null, forceps: lv < 1 ? { open: 0.17 * op, lift: 30 * lv } : null }; },
    draw(ctx, t) {
      const W = Rw(), X = Xw(), up = ease.io3(inv(tStill - 0.15, tStill + 0.55, t)), dr = inv(tYr9, this.t1, t);
      aimW(W, 0, -3, 540, lerp(1020, 800, up), lerp(47, 46, up) * (1 + 0.02 * dr), { az: 0.1 * Math.sin(t * 0.55), el: 0.05 });
      const g = pv(W.lp(0, -3, 0.5)); glow(ctx, g[0], g[1], 260, GOLD, 0.14 * prog(t, tH9 + 0.5, 0.6));
      st.draw(ctx, W.rig, t, tt => W.set(this.state(tt)), { ...JL(t), bloom: 0.2 });
      clearHead(ctx, true); eraseBelow(ctx, lerp(1290, 1010, up), lerp(1340, 1070, up));
      // three recall films on a ledge
      const fw = 280, fh = fw / X.scan.aspect, fy = 1076;
      if (up > 0) rrect(ctx, 52, fy + fh + 12, 896, 8, 4, { fill: '#C89A2E', alpha: up });
      [5, 10, 14].forEach((yr, i) => enter(ctx, t, FT[i], () => { const x = 60 + i * 300;
        ctx.save(); ctx.translate(x + fw / 2, fy + fh / 2); ctx.rotate([-0.012, 0.008, -0.006][i]); ctx.translate(-(x + fw / 2), -(fy + fh / 2));
        rrect(ctx, x - 6, fy - 6, fw + 12, fh + 12, 16, { fill: '#0A1124', stroke: rgba('#FFFFFF', 0.2), shadow: 24 }); X.scan.draw(ctx, x, fy, fw, fh, { r: 12, frame: false });
        const k = fw / 18.4, P = (lx, ly) => X.scan.at(lx, ly, x, fy, fw, fh); ctx.save(); ctx.beginPath(); ctx.roundRect(x, fy, fw, fh, 12); ctx.clip(); ctx.filter = 'blur(2px)'; ctx.fillStyle = 'rgba(244,246,250,0.92)';
        const c0 = P(0, 2.4), c1 = P(0, -1.0); ctx.beginPath(); ctx.roundRect(c0[0] - 2.5 * k, c0[1], 5.0 * k, c1[1] - c0[1], [1.2 * k, 1.2 * k, 0.3 * k, 0.3 * k]); ctx.fill(); const p0 = P(0, -1.0), p1 = P(0, -4.5); ctx.fillStyle = 'rgba(236,238,244,0.88)'; ctx.fillRect(p0[0] - 0.6 * k, p0[1] - 2, 1.2 * k, p1[1] - p0[1] + 2); ctx.filter = 'none';
        ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.3; ctx.fillStyle = ctx.createPattern(X.grain, 'repeat'); ctx.translate(i * 37, i * 53); ctx.fillRect(x - 200, fy - 200, fw + 400, fh + 400); ctx.translate(-i * 37, -i * 53); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = [0.0, 0.08, 0.14][i]; ctx.fillStyle = '#000'; ctx.fillRect(x, fy, fw, fh); ctx.globalAlpha = 1;
        const vg = ctx.createRadialGradient(x + fw / 2, fy + fh / 2, fw * 0.3, x + fw / 2, fy + fh / 2, fw * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.55)'); ctx.fillStyle = vg; ctx.fillRect(x, fy, fw, fh); ctx.restore();
        plate(ctx, x + 10, fy + fh - 60, 136, 50, GOLD); mono(ctx, yr + ' YR', x + 78, fy + fh - 24, { size: 32, color: GOLD, align: 'center', weight: 800 }); ctx.restore(); }));
      // verdict labels
      const tg = (x, y, w, lines, col, tv) => enter(ctx, t, tv, () => { rrect(ctx, x, y, w, 26 + lines.length * 42, 16, { fill: rgba('#070A11', 0.92), stroke: rgba(col, 0.75), width: 2 }); lines.forEach((s, i) => text(ctx, s, x + 16, y + 48 + i * 42, { size: 34, weight: 800, fam: F.display, color: i === 0 ? col : C.ink, track: -0.8 })); });
      tg(60, 690, 226, ['Seal it', 'right away'], GOLD, tYr9 + 0.7);
      tg(784, 690, 236, ['> 3 mm or', 'gum pocket:', 'more relapse'], RED, tYr9 + 1.3);
      const q = sw(t, tIsnt + 0.2, tH9, 0.3); if (q > 0) { ctx.save(); ctx.globalAlpha *= q; rrect(ctx, 56, 1196, 600, 100, 18, { fill: rgba('#070A11', 0.88), stroke: rgba(GOLD, 0.6), width: 2 }); text(ctx, 'Not automatic', 84, 1264, { size: 64, weight: 800, fam: F.display, color: GOLD, track: -1.5, glow: 12 }); ctx.restore(); }
    },
  };

  // ══════════════════════════════════════════════════════════════ cover
  const cover = {
    t: 2.9, clean: true, text: { pillColor: RED, y: 1250, size: 108, lines: ['Through the floor.', 'Tooth lost?'], subY: 1480 },
    draw(ctx) {
      const W = Fw();
      { const g = ctx.createRadialGradient(540, 660, 60, 540, 660, 1200); g.addColorStop(0, '#12224A'); g.addColorStop(0.55, '#0A1226'); g.addColorStop(1, '#05070B'); ctx.fillStyle = g; ctx.fillRect(0, 0, OW, 1920); }
      aimW(W, 0, -2.4, 540, 660, 46, { az: 0.08, el: 0.05 });
      const g = pv(W.lp(0, -5.5, 0.5)); glow(ctx, g[0], g[1], 300, RED, 0.3);
      st.draw(ctx, W.rig, 1, () => W.set({ hole: HLEN, blood: 0.45, les: { kind: 'blood', d0: 1.9, d1: 3.0, hw: 4, a: 1 }, forceps: { open: 0.05, lift: 0 } }), { ...JL(1), bloom: 0.24 });
      fadeTop(ctx, 180, 300); eraseBelow(ctx, 985, 1090);
    },
  };

  return { scenes: [s1, s2, s3, s4, s5, s6, s6b, s7, s8, s9], cover, chrome: { chapters: { b2: 'CASE SERIES', b3: 'META-ANALYSIS · LOW CERTAINTY', b4: 'COHORT', b5: 'SAME COHORT, LONGER', b8: 'GUIDE + ANIMAL DATA' } } };
}
