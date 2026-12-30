// Apical surgery: old way or microsurgery?  kit3 version (dark stage, lit 3D objects, instrument panels).
// Hero: the operated root end of an upper incisor, root up, cut lengthwise (facial on the left), in real bone.
// Old way = wide blood-red bone window, steep bevel, grey amalgam in a shallow pit. Microsurgery = small window,
// level cut, slim cream filling in line with the canal. Old way is orange, microsurgery teal, "cannot tell" gold.
// Worlds (each built on first use):
//   root   ONE root end in a bone block, built here with three.js (the library teeth cannot be resected): drawn once
//          (b4, b9) or twice side by side with two states (b1, b6, b7, cover) or five times as crops (b5)
//   slice  the cut root face end-on, as seen in the micromirror (b4, b5)
//   paper  two fanned piles of journal offprints (b3)
//   film   the recall radiograph (b8, b9), painted in 2D
// People are counts: root-end tiles, small films and beads in data panels (b2, b6, b7, b8).
export function build({ K, at, beats, kit }) {
  const { C, F, TAU, OW, clamp, lerp, inv, ease, prog, rgba, THREE, mulberry32 } = kit;
  const { text, panel, rrect, line, glow, tag, sw, fadeTop, measure } = kit;
  const [teeth, tissue, tools, hud] = kit.need('teeth', 'tissue', 'tools', 'hud');
  const st = kit.stage(), B = K.B, PI = Math.PI, GOLD = C.yellow, OLD = C.orange, NEW = C.teal;
  const TL = { ...tissue.LIGHTS };
  const JL = (t, o = {}) => ({ ...TL, exposure: 0.74, envIntensity: 0.62, key: 0.62, rim: 1.5, envAngle: 0.95 + 0.3 * Math.sin(t * 0.8), ...o });   // bounded: the highlight travels, the level never drifts
  const lazy = f => { let v; return () => (v ??= f()); };
  const mono = (ctx, s, x, y, o = {}) => text(ctx, s, x, y, { size: 30, weight: 700, fam: F.mono, color: C.mute, track: 3, ...o });
  const eraseBelow = (ctx, y0, y1) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'destination-out'; const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); ctx.fillStyle = g; ctx.fillRect(0, y0, OW, 1920 - y0); ctx.restore(); };
  const tagIn = (ctx, x, y, dx, dy, str, p, color, size = 30) => { const w = measure(ctx, str, { size, weight: 800, fam: F.mono, track: 3 }) + size * 1.2; let bx = x + dx; if (dx < 0) bx = clamp(bx, 60 + w, 1020); else bx = clamp(bx, 60, 1020 - w); tag(ctx, x, y, bx - x, dy, str, p, color, size); };
  const enter = (ctx, t, t0, fn) => { const p = prog(t, t0, 0.5, ease.out3); if (p <= 0) return; ctx.save(); ctx.globalAlpha *= p; ctx.translate(0, (1 - p) * 26); fn(p); ctx.restore(); };
  // draw into the left (-1) or right (1) part of the frame only; gap = px of clear seam between the two
  const half = (ctx, side, fn, gap = 8, x0 = 0, x1 = OW) => { ctx.save(); ctx.beginPath(); if (side < 0) ctx.rect(x0, 0, 540 - gap / 2 - x0, 1920); else ctx.rect(540 + gap / 2, 0, x1 - 540 - gap / 2, 1920); ctx.clip(); fn(); ctx.restore(); };
  const clearHead = (ctx, two) => fadeTop(ctx, two ? 566 : 450, two ? 690 : 620);
  // a boxed label (no leader): the name plate under a specimen
  const plate = (ctx, str, cx, y, color, a = 1, size = 30) => { if (a <= 0) return; const w = measure(ctx, str, { size, weight: 800, fam: F.mono, track: 3 }) + size * 1.3; rrect(ctx, cx - w / 2, y - size * 1.05, w, size * 1.6, 9, { fill: rgba('#070A11', 0.9), stroke: rgba(color, 0.8), width: 2, alpha: a }); text(ctx, str, cx, y, { size, weight: 800, fam: F.mono, color, track: 3, align: 'center', alpha: a }); };

  // ══════════════════════════════════════════════════════════════ world: the root end in bone (sagittal section)
  // mm; root long axis = y, apex up; facial = -x (left); section plane z = 0 facing the viewer.
  const X0 = -4.6, YB = -4.5, TW = 12.1, TH = 20, XL = X0 + TW, YT = YB + TH, YC = 5.5;      // YC: the level (microsurgery) cut
  const XF = y => -4.0 + 0.02 * y;                                                           // facial bone surface
  const wR = y => (y <= 8.6 ? 2.42 - 0.11 * y : 1.474 * Math.sqrt(Math.max(0, 1 - ((y - 8.6) / 1.8) ** 2)));   // root half-width
  const cR = y => Math.max(0.14, 0.42 - 0.02 * (y + 4));                                     // canal half-width
  const CR_OLD = { y0: 2.5, y1: 12.0, xd: 3.5 }, CR_MID = { y0: 3.3, y1: 9.5, xd: 2.9 }, CR_NEW = { y0: 3.8, y1: 8.2, xd: 2.6 };
  const mixCr = (a, b, k) => ({ y0: lerp(a.y0, b.y0, k), y1: lerp(a.y1, b.y1, k), xd: lerp(a.xd, b.xd, k) });
  const closeCr = (a, k) => { const m = (a.y0 + a.y1) / 2; return k >= 0.985 ? null : { y0: lerp(a.y0, m, k), y1: lerp(a.y1, m, k), xd: lerp(a.xd, XF(m), k), k: 1 - k }; };
  const crPts = (n, N = 40) => Array.from({ length: N + 1 }, (_, i) => { const s = i / N, y = lerp(n.y1, n.y0, s); return [XF(y) + (n.xd - XF(y)) * Math.pow(Math.sin(PI * s), 0.5), y]; });
  const SITE = { A: { p: [0, 7.4], th: PI / 4, W: 1.7, D: 1.1 }, B: { p: [0, YC], th: 0, W: 0.95, D: 3.0 } };
  // the bur pit of the 2007 trial: the bur comes in through the window from the facial side, so the pit is wide and leans off the canal
  const PIT = { th: 1.1, p: [0.1, YC], c: 0.5, r: 0.95 }, PAX = [Math.sin(PIT.th), -Math.cos(PIT.th)];
  const Rw = lazy(() => {
    const rig = st.rig('root'), PX = 110, cw = Math.round(TW * PX), ch = Math.round(TH * PX);
    const cx = x => (x - X0) * PX, cy = y => (YT - y) * PX;
    const mapTex = cv => { const t = new THREE.CanvasTexture(cv); t.anisotropy = 8; t.repeat.set(1 / TW, 1 / TH); t.offset.set(-X0 / TW, -YB / TH); return t; };
    // ---- marrow spaces: cells of a jittered Voronoi pattern, each pulled back from its neighbours by half a trabecula (uneven sizes)
    const clipHalf = (P, mx, my, nx, ny, off) => { const out = [], d = p => (p[0] - mx) * nx + (p[1] - my) * ny + off; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], da = d(a), db = d(b); if (da <= 0) out.push(a); if (da * db < 0) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return out; };
    const cells = [];
    { const cs = 0.92, csy = 1.08, th = 0.36, R = mulberry32(33), nx = Math.ceil(TW / cs) + 5, ny = Math.ceil(TH / csy) + 5, pts = [];
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) pts.push([X0 + (i - 2 + (j % 2) * 0.5 + (R() - 0.5) * 0.9) * cs, YB + (j - 2 + (R() - 0.5) * 0.9) * csy, 0.55 + R() * R() * 1.9, R()]);
      for (let j = 2; j < ny - 2; j++) for (let i = 2; i < nx - 2; i++) { const p = pts[j * nx + i]; if (p[3] > 0.9) continue;
        let P = [[p[0] - 1.6 * cs, p[1] - 1.6 * csy], [p[0] + 1.6 * cs, p[1] - 1.6 * csy], [p[0] + 1.6 * cs, p[1] + 1.6 * csy], [p[0] - 1.6 * cs, p[1] + 1.6 * csy]];
        for (let b = -2; b <= 2 && P.length > 2; b++) for (let a = -2; a <= 2 && P.length > 2; a++) { if (!a && !b) continue; const q = pts[(j + b) * nx + i + a], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy); P = clipHalf(P, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, dx / l, dy / l, (th * (p[2] + q[2])) / 4); }
        if (P.length < 3) continue; let mx = 0, my = 0, rr = 0; for (const v of P) { mx += v[0]; my += v[1]; } mx /= P.length; my /= P.length; for (const v of P) rr = Math.max(rr, Math.hypot(v[0] - mx, v[1] - my));
        if (rr < th * 0.7) continue; cells.push({ P: P.map(v => [cx(v[0]), cy(v[1])]), x: cx(mx), y: cy(my), r: rr * PX }); } }
    const sm = (c, q) => { const P = q.P, n = P.length; c.beginPath(); for (let i = 0; i < n; i++) { const p0 = P[i], p1 = P[(i + 1) % n], m = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2]; if (!i) { const pl = P[n - 1]; c.moveTo((pl[0] + p0[0]) / 2, (pl[1] + p0[1]) / 2); } c.quadraticCurveTo(p0[0], p0[1], m[0], m[1]); } c.closePath(); };
    // ---- bone face: trabecular bone, recessed marrow spaces, facial cortex, lamina dura and ONE smooth ligament band round the root
    const cvB = new OffscreenCanvas(cw, ch), cvH = new OffscreenCanvas(cw, ch), b = cvB.getContext('2d'), hgt = cvH.getContext('2d'), R = mulberry32(34);
    { const g = b.createLinearGradient(0, 0, cw, 0); g.addColorStop(0, '#E4D5AC'); g.addColorStop(1, '#D8C598'); b.fillStyle = g; b.fillRect(0, 0, cw, ch); hgt.fillStyle = '#a4a4a4'; hgt.fillRect(0, 0, cw, ch);
      for (let i = 0; i < 2600; i++) { b.fillStyle = `rgba(${R() < 0.5 ? '255,246,222' : '150,120,80'},${0.03 + R() * 0.05})`; b.beginPath(); b.ellipse(R() * cw, R() * ch, 3 + R() * 14, 2 + R() * 7, R() * 3, 0, 7); b.fill(); }
      for (const q of cells) { b.save(); b.translate(2.5, 3.5); sm(b, q); b.fillStyle = 'rgba(255,248,226,0.7)'; b.fill(); b.restore(); }
      for (const q of cells) { sm(b, q); const g2 = b.createRadialGradient(q.x + 5, q.y + 7, 1, q.x, q.y, q.r * 1.05); g2.addColorStop(0, '#5E0F0C'); g2.addColorStop(0.55, '#8A1F18'); g2.addColorStop(1, '#B4452C'); b.fillStyle = g2; b.fill();
        b.save(); b.clip(); b.translate(5, 7); sm(b, q); b.strokeStyle = 'rgba(22,4,5,0.62)'; b.lineWidth = 15; b.stroke(); b.restore(); sm(b, q); b.strokeStyle = 'rgba(96,48,36,0.55)'; b.lineWidth = 2; b.stroke(); }
      hgt.filter = 'blur(4px)'; hgt.fillStyle = '#0c0c0c'; for (const q of cells) { sm(hgt, q); hgt.fill(); } hgt.filter = 'none';
      // facial cortex: dense, no marrow
      for (const [c, col] of [[b, '#E6DAB8'], [hgt, '#a4a4a4']]) { c.beginPath(); c.moveTo(cx(XF(YB)) - 6, cy(YB)); for (let y = YB; y <= YT; y += 0.5) c.lineTo(cx(XF(y)) - 6, cy(y)); for (let y = YT; y >= YB; y -= 0.5) c.lineTo(cx(XF(y) + 0.7 + 0.08 * Math.sin(y * 2.1)), cy(y)); c.closePath(); c.fillStyle = col; c.fill(); }
      // socket: lamina dura, then the ligament as one smooth band (the root covers its inner half)
      const sock = c => { c.beginPath(); c.moveTo(cx(-wR(YB)), cy(YB - 0.2)); c.lineTo(cx(-wR(YC)), cy(YC)); c.lineTo(cx(wR(YC)), cy(YC)); c.lineTo(cx(wR(YB)), cy(YB - 0.2)); };
      b.lineJoin = 'round'; sock(b); b.strokeStyle = '#E2D4AE'; b.lineWidth = 2 * 0.37 * PX; b.stroke(); sock(b); b.strokeStyle = '#C8707A'; b.lineWidth = 2 * 0.25 * PX; b.stroke();
      hgt.lineJoin = 'round'; sock(hgt); hgt.strokeStyle = '#a8a8a8'; hgt.lineWidth = 2 * 0.37 * PX; hgt.stroke(); sock(hgt); hgt.strokeStyle = '#787878'; hgt.lineWidth = 2 * 0.25 * PX; hgt.stroke(); }
    const nrm = (hc, k) => { const w = hc.width, h = hc.height, s = hc.getContext('2d').getImageData(0, 0, w, h).data, out = new OffscreenCanvas(w, h), oc = out.getContext('2d'), img = oc.createImageData(w, h), d = img.data;
      for (let y = 0; y < h; y++) { const ym = Math.max(0, y - 2) * w, yp = Math.min(h - 1, y + 2) * w, yy = y * w; for (let x = 0; x < w; x++) { const dx = (s[(yy + Math.min(w - 1, x + 2)) * 4] - s[(yy + Math.max(0, x - 2)) * 4]) * k, dy = (s[(ym + x) * 4] - s[(yp + x) * 4]) * k, l = 1 / Math.sqrt(dx * dx + dy * dy + 1), i = (yy + x) * 4; d[i] = (-dx * l * 0.5 + 0.5) * 255; d[i + 1] = (-dy * l * 0.5 + 0.5) * 255; d[i + 2] = (l * 0.5 + 0.5) * 255; d[i + 3] = 255; } }
      oc.putImageData(img, 0, 0); return out; };
    const tB = mapTex(cvB), tN = mapTex(nrm(cvH, 0.085)); tB.colorSpace = THREE.SRGBColorSpace;
    const faceM = new THREE.MeshPhysicalMaterial({ map: tB, normalMap: tN, normalScale: new THREE.Vector2(1.1, 1.1), roughness: 0.5, clearcoat: 0.32, clearcoatRoughness: 0.22, envMapIntensity: 0.6, emissive: '#FFFFFF', emissiveMap: tB, emissiveIntensity: 0.17 }); faceM.color.setRGB(0.74, 0.7, 0.62);
    const sideM = new THREE.MeshPhysicalMaterial({ color: '#A8806A', roughness: 0.7, clearcoat: 0.2, clearcoatRoughness: 0.5, envMapIntensity: 0.4 });
    const block = new THREE.Mesh(new THREE.BufferGeometry(), [faceM, sideM]); block.position.z = -3; rig.add(block);
    // the floor of the bone window: wet, blood red
    { const cv = new OffscreenCanvas(256, 512), x = cv.getContext('2d'), g = x.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, '#8E1C20'); g.addColorStop(0.5, '#5C1014'); g.addColorStop(1, '#2C080B'); x.fillStyle = g; x.fillRect(0, 0, 256, 512); const R2 = mulberry32(5); for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(${R2() < 0.5 ? '190,60,50' : '30,6,8'},${0.08 + R2() * 0.12})`; x.beginPath(); x.ellipse(R2() * 256, R2() * 512, 10 + R2() * 30, 8 + R2() * 20, R2() * 3, 0, 7); x.fill(); }
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(TW - 1.2, TH - 0.3), new THREE.MeshPhysicalMaterial({ map: tx, roughness: 0.8, envMapIntensity: 0.4, emissive: '#3A0508', emissiveIntensity: 0.5 })); fl.position.set(X0 + TW / 2 + 0.5, YB + TH / 2, -2.6); rig.add(fl); }
    const red = new THREE.PointLight('#FF4A3A', 0, 9, 1.6); red.position.set(-1.2, 7, -1.0); rig.add(red);
    let key = '';
    const setCrypt = n => {
      const k = n ? [n.y0, n.y1, n.xd].map(v => v.toFixed(2)).join() : '-'; red.intensity = n ? 5 * (n.k ?? 1) : 0; if (n) red.position.y = (n.y0 + n.y1) / 2;
      if (k === key) return; key = k;
      const pts = [[XF(YB), YB], [XL, YB], [XL, YT], [XF(YT), YT]];
      for (let y = YT - 0.5; y > (n ? n.y1 : YB) + 0.05; y -= 0.5) pts.push([XF(y), y]);
      if (n) { for (const p of crPts(n, 44)) pts.push(p); for (let y = Math.floor((n.y0 - 0.05) * 2) / 2; y > YB + 0.05; y -= 0.5) pts.push([XF(y), y]); }
      const sh = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
      block.geometry.dispose(); block.geometry = new THREE.ExtrudeGeometry(sh, { depth: 3, bevelEnabled: false, curveSegments: 1 });
    };
    // ---- the root: dentin, cementum rim, canal groove; painted once, shared by both pieces
    const cvR = new OffscreenCanvas(cw, ch), r = cvR.getContext('2d');
    { const g = r.createLinearGradient(cx(-2.9), 0, cx(2.9), 0); g.addColorStop(0, '#E6D5A8'); g.addColorStop(0.4, '#DEC892'); g.addColorStop(0.5, '#D2B67C'); g.addColorStop(0.6, '#DEC892'); g.addColorStop(1, '#E6D5A8'); r.fillStyle = g; r.fillRect(0, 0, cw, ch);
      const R3 = mulberry32(8); for (let i = 0; i < 1400; i++) { r.fillStyle = `rgba(${R3() < 0.5 ? '255,246,220' : '140,108,66'},${0.025 + R3() * 0.04})`; r.beginPath(); r.ellipse(R3() * cw, R3() * ch, 4 + R3() * 16, 3 + R3() * 8, R3() * 3, 0, 7); r.fill(); }
      r.beginPath(); for (let y = YB - 0.2; y <= 10.4; y += 0.1) r.lineTo(cx(-wR(y)), cy(y)); for (let y = 10.4; y >= YB - 0.2; y -= 0.1) r.lineTo(cx(wR(y)), cy(y)); r.closePath(); r.strokeStyle = 'rgba(236,226,196,0.7)'; r.lineWidth = 0.34 * PX; r.stroke();
      r.beginPath(); for (let y = YB - 0.2; y <= 9.7; y += 0.2) r.lineTo(cx(-cR(y) - 0.05), cy(y)); for (let y = 9.7; y >= YB - 0.2; y -= 0.2) r.lineTo(cx(cR(y) + 0.05), cy(y)); r.closePath(); r.fillStyle = '#5A3E28'; r.fill(); }
    const tR = mapTex(cvR); tR.colorSpace = THREE.SRGBColorSpace;
    const rootM = new THREE.MeshPhysicalMaterial({ map: tR, roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.18, envMapIntensity: 0.6, emissive: '#FFFFFF', emissiveMap: tR, emissiveIntensity: 0.1 }); rootM.color.setScalar(0.9);
    const rootS = new THREE.MeshStandardMaterial({ color: '#B29C6C', roughness: 0.85, envMapIntensity: 0.25 });      // the cut and outer walls: matte, or the soft box blows them out
    const piece = (pts, parent) => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))), { depth: 1.9, bevelEnabled: false }), [rootM, rootS]); m.position.z = -1.9 + 0.04; parent.add(m); return m; };
    const base = new THREE.Group(), wedge = new THREE.Group(); rig.add(base); rig.add(wedge);
    { const p = []; for (let y = YB; y <= YC; y += 0.5) p.push([-wR(y), y]); for (let y = YC; y >= YB; y -= 0.5) p.push([wR(y), y]); piece(p, base); }
    { const p = [[-wR(YC), YC + 0.01], [wR(YC), YC + 0.01]]; for (let y = YC + 0.4; y < 8.85; y += 0.4) p.push([wR(y), y]); p.push([1.45, 8.85], [-wR(5.6), 5.62]); piece(p, wedge).position.z += 0.03; }
    const gpM = teeth.material('gp');
    const gp = (y0, y1, parent) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(cR(y1) * 0.92, cR(y0) * 0.92, y1 - y0, 24), gpM); m.position.set(0, (y0 + y1) / 2, 0.04); m.scale.z = 0.55; parent.add(m); return m; };
    gp(YB, 2.5, base); const gpMid = gp(2.5, YC, base); gp(YC, 7.25, wedge);
    // ---- root-end cavities and fillings. Amalgam: neutral grey, matte sheen. Cream cement (IRM and the like): warm ivory, the same everywhere
    const amal = new THREE.MeshStandardMaterial({ color: '#A9A7A0', metalness: 0.3, roughness: 0.55, envMapIntensity: 0.55, emissive: '#403F3C', emissiveIntensity: 0.55 });
    const cream = new THREE.MeshPhysicalMaterial({ color: '#F3E7C6', roughness: 0.4, clearcoat: 0.5, clearcoatRoughness: 0.25, envMapIntensity: 0.5, emissive: '#F3E7C6', emissiveIntensity: 0.14 });
    const dark = new THREE.MeshStandardMaterial({ color: '#1E120C', roughness: 0.55 });
    const site = (S, parent) => {
      const g = new THREE.Group(); g.position.set(S.p[0], S.p[1], 0); g.rotation.z = S.th; parent.add(g);
      const mk = k => { const w = (S.W / 2) * k, d = S.D * (k < 1 ? 0.97 : 1), sh = new THREE.Shape(); sh.moveTo(-w, 0); sh.lineTo(-w, -d + w * 0.8); sh.absellipse(0, -d + w * 0.8, w, w * 0.8, PI, TAU, false); sh.lineTo(w, 0); sh.closePath(); return sh; };
      const cav = new THREE.Mesh(new THREE.ShapeGeometry(mk(1), 24), dark); cav.position.z = 0.2; g.add(cav);
      const fg = new THREE.Group(); g.add(fg);
      const fill = new THREE.Mesh(new THREE.ExtrudeGeometry(mk(0.9), { depth: 0.16, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.045, bevelSegments: 3, curveSegments: 24 }), cream); fill.position.z = 0.24; fg.add(fill);
      return { g, cav, fg, fill, S, set(c, f, mat) { cav.visible = c > 0.01; cav.scale.y = Math.max(0.01, c); fg.visible = f > 0.01; fg.scale.y = Math.max(0.01, f); fg.position.y = -S.D * (1 - f); if (mat) fill.material = mat; } };
    };
    const sA = site(SITE.A, wedge), sB = site(SITE.B, base);
    // the round pit a bur leaves: a circle on the bur's axis, clipped by the cut face
    const pit = new THREE.Group(); pit.position.set(PIT.p[0], PIT.p[1], 0.2); base.add(pit);
    { const sh = new THREE.Shape(), c = [PAX[0] * PIT.c, PAX[1] * PIT.c]; for (let i = 0; i <= 56; i++) { const a = (i / 56) * TAU, x = c[0] + PIT.r * Math.cos(a), y = Math.min(0, c[1] + PIT.r * Math.sin(a)); i ? sh.lineTo(x, y) : sh.moveTo(x, y); } pit.add(new THREE.Mesh(new THREE.ShapeGeometry(sh), dark)); }
    // ---- instruments (steel, boosted for the tissue light)
    const burG = new THREE.Group(); rig.add(burG); const bur = tools.bur(null, { parent: burG, type: 'round', size: 1.5, len: 24, env: 1.8 });
    const usG = new THREE.Group(); usG.rotation.z = PI / 2; rig.add(usG); const us = tools.ultrasonicTip(null, { parent: usG, type: 'retro', handpiece: false, env: 1.8 });
    // dust (ivory) and spray (pale blue): small instanced beads
    const NP = 22, bead = col => { const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshStandardMaterial({ color: col, roughness: 0.4, emissive: col, emissiveIntensity: 0.35 }), NP); m.frustumCulled = false; rig.add(m); return m; };
    const dust = bead('#EADFC0'), spray = bead('#9CCBFF'), M4 = new THREE.Matrix4();
    const puff = (m, ph, o, dir, speed) => { m.visible = ph != null; if (ph == null) return; for (let i = 0; i < NP; i++) { const f = (ph * speed + i / NP + kit.hash(i) * 0.3) % 1, a = (kit.hash(i + 40) - 0.5) * 1.5, c = Math.cos(a), s = Math.sin(a), dx = dir[0] * c - dir[1] * s, dy = dir[0] * s + dir[1] * c, d = 0.3 + 2.6 * f, rr = 0.11 * (1 - f) + 0.03; M4.makeScale(rr, rr, rr); M4.setPosition(o[0] + dx * d, o[1] + dy * d - 0.9 * f * f, 0.5 + kit.hash(i + 9) * 0.6); m.setMatrixAt(i, M4); } m.instanceMatrix.needsUpdate = true; };
    // ---- the flap, lifted off the bone and held up (toward the apex) by a retractor whose toe rests on bone above the window:
    //      mucosa, periosteum and the steel blade as three layers. Everything that works in the window passes below them.
    const flap = new THREE.Group(); rig.add(flap);
    { const slab = (pts, mat, depth, z, bev) => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))), { depth, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 3 }), mat); m.position.z = z; flap.add(m); };
      const soft = col => new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.45, clearcoat: 0.7, clearcoatRoughness: 0.25, envMapIntensity: 0.6, emissive: col, emissiveIntensity: 0.08 });
      slab([[-17, 13.5], [-4.9, 12.8], [-4.3, 12.45], [-3.86, 12.3], [-3.8, 12.55], [-4.5, 13.2], [-17, 13.95]], tools.mat.steel(1.8, 0.22), 5.2, -4.9, 0.06);
      slab([[-17, 14.1], [-4.6, 13.38], [-3.83, 13.05], [-3.8, 13.6], [-4.6, 13.9], [-17, 14.62]], soft('#EDC4B4'), 4.6, -4.6, 0.1);
      slab([[-17, 14.75], [-4.6, 14.03], [-3.82, 13.72], [-3.6, 17.5], [-5.5, 17.5], [-5.6, 15.5], [-17, 16.6]], soft('#D8707A'), 4.6, -4.6, 0.14); }
    // s: { crypt: {y0, y1, xd} | null, wedge: false | true | { dx, dy, rot }, A: [cavity 0..1, filling 0..1, 'amalgam' | 'cream'], B: [cav, fill], C: [pit 0..1],
    //      bur: { site: 'A' | 'C', out (mm drawn back), spin } | null, us: { out, lift, vib, t } | null, dust: phase | null, spray: phase | null, flap: bool }
    const set = (s = {}) => {
      setCrypt(s.crypt || null);
      const w = s.wedge; wedge.visible = !!w; wedge.position.set(w && w.dx || 0, w && w.dy || 0, w && w.dx ? 0.3 : 0); wedge.rotation.z = w && w.rot || 0;
      const A = s.A || [0, 0], Bs = s.B || [0, 0], Cs = s.C || [0];
      sA.set(A[0], A[1], A[2] === 'cream' ? cream : amal); sB.set(w === true ? 0 : Bs[0], w === true ? 0 : Bs[1], cream);
      pit.visible = Cs[0] > 0.01; pit.scale.set(Math.max(0.01, Cs[0]), Math.max(0.01, Cs[0]), 1);
      gpMid.visible = !(Bs[0] > 0.02 || Bs[1] > 0.02) || w === true; if (gpMid.visible && Bs[0] > 0) gpMid.visible = false;
      burG.visible = !!s.bur;
      if (s.bur && s.bur.site === 'C') { const d = (PIT.c + PIT.r - 0.08) * Cs[0] - (s.bur.out || 0); burG.rotation.z = PIT.th; burG.position.set(PIT.p[0] + PAX[0] * d, PIT.p[1] + PAX[1] * d, 0.6); bur.update({ rot: s.bur.spin || 0 }); }
      else if (s.bur) { const S = SITE.A, c = A[0]; burG.rotation.z = S.th; const d = -S.D * c + 0.02 + (s.bur.out || 0), sn = Math.sin(S.th), cs = Math.cos(S.th); burG.position.set(S.p[0] - sn * d, S.p[1] + cs * d, 0.55); bur.update({ rot: s.bur.spin || 0 }); }
      usG.visible = !!s.us; if (s.us) { usG.position.set(-(s.us.out || 0), YC + 3 - 3 * Bs[0] + (s.us.lift || 0), 0.5); us.update({ t: s.us.t || 0, vib: s.us.vib || 0 }); }
      puff(dust, s.dust, s.bur && s.bur.site === 'C' ? [0.1, YC + 0.25] : [-0.3, 7.7], s.bur && s.bur.site === 'C' ? [-0.25, 0.97] : [-0.707, 0.707], 1.5);
      puff(spray, s.spray, [-0.1, YC + 0.3], [-0.45, 0.9], 2.1);
      flap.visible = !!s.flap;
    };
    return { rig, set };
  });
  // the two finished root ends
  const S_OLD = { crypt: CR_OLD, wedge: true, A: [1, 1, 'amalgam'] }, S_NEW = { crypt: CR_NEW, B: [1, 1] };

  // ══════════════════════════════════════════════════════════════ scenes
  const T = Object.fromEntries(beats.map(b => [b.id, b.t0]));

  // ---- b1: the two operated root ends. The bur leaves the left one and amalgam seats; the ultrasonic tip leaves the right one and the
  //          cream filling seats on "94%". On "never" the halves slide apart; on "head-to-head" a pill across the gap: different studies.
  const t94 = at('b1', '94%'), tNev = at('b1', 'never') - 0.1, tHead = at('b1', 'head') - 0.08;
  const V1 = { ppm: 45, y: 6.6, sy: 955, xL: 262, xR: 840, wx: -0.55 }, JOIN = 114;   // JOIN: px the right block travels to touch the left one
  const s1 = {
    id: 'hook', t0: 0, t1: T.b2 + 0.25, accent: '#2A5FD0', fadeIn: 0,
    left(t) { const out = ease.in2(inv(0.15, 1.1, t)) * 16, f = ease.out3(inv(0.75, 1.45, t)); return { crypt: CR_OLD, wedge: true, A: [1, f, 'amalgam'], bur: out < 15.5 ? { site: 'A', out, spin: t * 30 } : null, dust: t < 0.35 ? t : null }; },
    right(t) { const out = ease.in2(inv(0.5, 1.5, t)), f = ease.out3(inv(t94 - 0.1, t94 + 0.6, t)); return { crypt: CR_NEW, B: [1, f], us: out < 0.99 ? { lift: 3.4 * ease.io2(inv(0.5, 1.0, t)), out: 13 * ease.in2(inv(0.9, 1.5, t)), vib: t < 0.5 ? 1 : 0, t } : null, spray: t < 0.5 ? t : null }; },
    draw(ctx, t) {
      // the tips leave; the two blocks come together into one (1.5 to 2.3 s); on "never" a navy gap with gold edges opens between them
      const Rr = Rw(), ap = ease.io3(inv(tNev, tNev + 0.7, t)), jn = ease.io2(inv(1.5, 2.3, t)) * (1 - ap), gap = 8 + 56 * ap, sh = 22 * ap, xR = V1.xR - JOIN * jn, o = d => ({ az: 0.08 * Math.sin(t * 0.55) + d, el: 0.04 }), z = inv(0, this.t1, t), ppm = V1.ppm + 2 * z;
      half(ctx, -1, () => { st.aim(V1.wx, V1.y, V1.xL - sh, V1.sy, ppm, o(0.05)); st.draw(ctx, Rr.rig, t, tt => Rr.set(this.left(tt)), { ...JL(t), bloom: 0.2 }); }, gap, 60);
      half(ctx, 1, () => { st.aim(V1.wx, V1.y, xR, V1.sy, ppm, o(-0.05)); st.draw(ctx, Rr.rig, t + 0.001, tt => Rr.set(this.right(tt)), { ...JL(t), bloom: 0.2 }); }, gap, 0, 1020);
      clearHead(ctx); eraseBelow(ctx, 1290, 1340);
      if (kit.pass.cover) return;
      seam(ctx, ap, 560, 1330);
      plate(ctx, 'OLD WAY', 262 - sh, 1268, OLD, prog(t, 0.2, 0.4)); plate(ctx, 'MICROSURGERY', xR - 44, 1268, NEW, prog(t, 0.5, 0.4));
      const q = prog(t, tHead, 0.35, ease.outBack); if (q > 0) { ctx.save(); ctx.globalAlpha *= clamp(q * 2); ctx.translate(540, 742); ctx.scale(0.8 + 0.2 * q, 0.8 + 0.2 * q); const w = 520; rrect(ctx, -w / 2, -46, w, 92, 46, { fill: GOLD, shadow: 30 }); text(ctx, 'different studies', 0, 17, { size: 54, weight: 800, fam: F.display, color: '#0A0D14', align: 'center', track: -1 }); ctx.restore(); }
    },
  };
  // the navy gap with gold edges between the two halves
  const seam = (ctx, ap, y0, y1) => { if (ap <= 0.01) return; const w = 56 * ap; ctx.save(); const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, rgba('#0B1430', 0)); g.addColorStop(0.12, '#0B1430'); g.addColorStop(0.9, '#0B1430'); g.addColorStop(1, rgba('#0B1430', 0)); ctx.fillStyle = g; ctx.fillRect(540 - w / 2, y0, w, y1 - y0); ctx.restore();
    for (const s of [-1, 1]) line(ctx, 540 + s * w / 2, y0 + 70, 540 + s * w / 2, y1 - 50, { color: GOLD, width: 3, glow: 12, alpha: ap }); };


  // ══════════════════════════════════════════════════════════════ 2D: a band of counted cases (root ends, films, beads, teeth)
  const GLY = {
    // an operated root end: a square of bone over a flat-cut root stub. Dark red crypt over the cut = failure; filled with bone = success
    root(ctx, x, y, w, h, lit, pop, col) { const s = Math.min(w, h) - 4, bx = x + (w - s) / 2, by = y + (h - s) / 2, rw = s * 0.34, ry = by + s * 0.56;
      if (lit && pop > 0.02) glow(ctx, bx + s / 2, by + s / 2, s, col, 0.5 * pop);
      rrect(ctx, bx, by, s, s, 5, { fill: lit ? '#E4D4A8' : '#857C62' });
      if (!lit) { ctx.beginPath(); ctx.ellipse(bx + s / 2, ry, s * 0.37, s * 0.42, 0, PI, TAU); ctx.closePath(); ctx.fillStyle = '#4A0A10'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = '#B0303A'; ctx.stroke(); }
      else { ctx.fillStyle = 'rgba(150,84,64,0.55)'; for (const [dx, dy] of [[0.2, 0.2], [0.5, 0.14], [0.8, 0.24], [0.34, 0.38], [0.68, 0.4]]) { ctx.beginPath(); ctx.arc(bx + s * dx, by + s * dy, 1.7, 0, TAU); ctx.fill(); } }
      ctx.fillStyle = lit ? '#F6EDD0' : '#B9AE8C'; ctx.fillRect(bx + (s - rw) / 2, ry, rw, by + s - ry); ctx.fillStyle = '#D98A5E'; ctx.fillRect(bx + s / 2 - 1.5, ry + 5, 3, by + s - ry - 5);
      if (lit) rrect(ctx, bx, by, s, s, 5, { stroke: col, width: 2.5 }); },
    // a small recall film: pale root, bright root-end filling, and the bone over it: dark lesion or healed
    film(ctx, x, y, w, h, lit, pop, col) { const fw = w - 7, fh = h - 8, fx = x + 3.5, fy = y + 4; rrect(ctx, fx, fy, fw, fh, 5, { fill: lit ? '#39414E' : '#232934', stroke: lit ? col : rgba('#FFFFFF', 0.22), width: lit ? 2.5 : 1.5 });
      if (lit && pop > 0.02) glow(ctx, fx + fw / 2, fy + fh / 2, fw, col, 0.5 * pop);
      rrect(ctx, fx + fw / 2 - 5, fy + fh * 0.46, 10, fh * 0.54 - 2, 2, { fill: lit ? '#C9CED6' : '#9097A2' }); rrect(ctx, fx + fw / 2 - 2.5, fy + fh * 0.46, 5, 7, 1, { fill: '#FFFFFF' });
      ctx.beginPath(); ctx.arc(fx + fw / 2, fy + fh * 0.29, fw * 0.3, 0, TAU); ctx.fillStyle = lit ? '#6E7786' : '#06080C'; ctx.fill(); },
    bead(ctx, x, y, w, h, lit, pop, col) { const r = Math.min(w, h) * 0.36; ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, r, 0, TAU); if (lit) { ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 4 + 14 * pop; ctx.fill(); ctx.shadowBlur = 0; } else { ctx.fillStyle = '#3E0E13'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = '#8A2A30'; ctx.stroke(); } },
    tooth(ctx, x, y, w, h, lit, pop, col) { const s = Math.min(w * 0.78, h / 1.6); if (lit && pop > 0.02) glow(ctx, x + w / 2, y + h / 2, s * 1.2, col, 0.5 * pop); hud.toothGlyph(ctx, x + w / 2, y + (h - s * 1.5) / 2, s, { kind: 'single', color: lit ? col : 'natural', lit }); },
  };
  // o: { t, t0 (enters), ts..tv (tiles turn, in reading order; the number lands at tv), n, of, cols, kind, color, title, big, val, sub, legend }
  // Until the number lands its place holds the group's name in large type (no empty read-out waiting for a value).
  const band = (ctx, x, y, w, h, o) => enter(ctx, o.t, o.t0, () => {
    const { t, tv, n, of, cols, color } = o, ts = o.ts ?? tv - 0.5, rows = Math.ceil(of / cols), q = t - tv, top = o.top ?? 154, ny = y + 142;
    panel(ctx, x, y, w, h, { accent: color }); mono(ctx, o.title, x + 30, y + 48, { color: C.ink });
    if (q >= 0) { hud.numeral(ctx, o.val, x + 28, ny, q, { size: 110, color }); const nw = measure(ctx, o.val, { size: 110, weight: 800, fam: F.display, track: -110 * 0.035 }); let sx = x + 28 + nw + 22;
      if (o.legend) { ctx.save(); ctx.globalAlpha *= clamp(q * 4); GLY[o.kind](ctx, sx, ny - 40, 40, 40, true, 0, color); ctx.restore(); sx += 48; }
      text(ctx, o.sub, sx, ny, { size: 40, weight: 700, fam: F.display, color: C.ink, alpha: clamp(q * 4), track: -0.5 }); }
    else if (o.big) text(ctx, o.big, x + 28, ny - 6, { size: o.bigSize ?? 82, weight: 800, fam: F.display, color: C.ink, alpha: 0.9 * clamp(-q / 0.12), track: -2 });
    if (o.legend) { const lw = measure(ctx, o.legend, { size: 36, weight: 700, fam: F.display }); text(ctx, o.legend, x + w - 28 - lw, ny, { size: 36, weight: 700, fam: F.display, color: C.mute }); GLY[o.kind](ctx, x + w - 28 - lw - 48, ny - 38, 40, 40, false, 0, color); }
    const gx = x + 30, gy = y + top, cw = (w - 60) / cols, ch = (h - top - 12) / rows, front = n * inv(ts, tv, t);
    for (let i = 0; i < of; i++) { const c = i % cols, r = Math.floor(i / cols), a = clamp((t - o.t0 - 0.2 - r * 0.1 - c * 0.012) * 6); if (a <= 0) continue; const lit = i < Math.floor(front + 1e-6) || (t >= tv && i < n), tl = lerp(ts, tv, (i + 1) / n);
      ctx.save(); ctx.globalAlpha *= a; GLY[o.kind](ctx, gx + c * cw, gy + r * ch, cw, ch, lit, lit ? Math.exp(-Math.max(0, t - tl) * 5) : 0, color); ctx.restore(); }
    if (t > ts && t < tv) { const i = Math.min(n - 1, Math.floor(front)); glow(ctx, gx + (i % cols + 0.5) * cw, gy + (Math.floor(i / cols) + 0.5) * ch, 90, color, 0.45); }
  });
  const pillTag = (ctx, str, cx, cy, a, o = {}) => { if (a <= 0) return; const size = o.size ?? 32, w = measure(ctx, str, { size, weight: 800, fam: F.mono, track: 3 }) + size * 1.8; ctx.save(); ctx.globalAlpha *= clamp(a); rrect(ctx, cx - w / 2, cy - size * 0.86, w, size * 1.72, size * 0.86, { fill: o.fill ?? GOLD, shadow: 18 }); text(ctx, str, cx, cy + size * 0.36, { size, weight: 800, fam: F.mono, color: o.ink ?? '#0A0D14', track: 3, align: 'center' }); ctx.restore(); };
  const BY = [552, 962], BH = 372, PY = 943;

  // ---- b2: per 100 teeth, old way above, microsurgery below. All bone windows open; 59 close, then 94.
  const s2 = {
    id: 'gap', t0: T.b2 - 0.25, t1: T.b3 + 0.25, accent: '#2A5FD0',
    draw(ctx, t) {
      band(ctx, 60, BY[0], 870, BH, { t, t0: T.b2 - 0.15, ts: at('b2', 'traditional'), tv: at('b2', '59%') - 0.06, n: 59, of: 100, cols: 20, kind: 'root', color: OLD, title: 'OLD WAY · PER 100 TEETH', big: 'Old way', val: '59%', sub: 'success', legend: 'failure' });
      band(ctx, 60, BY[1], 870, BH, { t, t0: T.b2 + 0.2, ts: at('b2', 'and'), tv: at('b2', '94%') - 0.06, n: 94, of: 100, cols: 20, kind: 'root', color: NEW, title: 'MICROSURGERY · PER 100 TEETH', big: 'Microsurgery', val: '94%', sub: 'success', legend: 'failure' });
      pillTag(ctx, 'DIFFERENT STUDIES', 495, PY, prog(t, at('b2', 'meta-analysis'), 0.3), { size: 30 });
    },
  };

  // ══════════════════════════════════════════════════════════════ world: two fanned piles of journal offprints
  const Pw = lazy(() => {
    const rig = st.rig('paper'), SW = 8.2, SH = 11.4;
    const cover = micro => { const cv = new OffscreenCanvas(512, 712), x = cv.getContext('2d'); x.fillStyle = '#EFEADB'; x.fillRect(0, 0, 512, 712); x.fillStyle = micro ? '#1D8F86' : '#C96A2A'; x.fillRect(0, 0, 512, 46);
      x.fillStyle = '#2A3140'; x.fillRect(44, 86, 330, 20); x.fillRect(44, 122, 250, 20); x.fillStyle = '#9AA0AA'; x.fillRect(44, 164, 190, 10);
      // the root end this study used
      x.save(); x.translate(256, 420); x.fillStyle = '#E2D0A2'; x.fillRect(-150, -170, 300, 400); x.fillStyle = '#7A1C20'; x.beginPath(); if (micro) x.ellipse(-70, -40, 120, 62, 0, 0, 7); else x.ellipse(-70, -50, 150, 120, 0, 0, 7); x.fill(); x.fillStyle = '#E2D0A2'; x.fillRect(-150, -170, 300, 14);
      x.fillStyle = '#D9C48E'; x.strokeStyle = '#B79A62'; x.lineWidth = 4; x.beginPath(); if (micro) { x.moveTo(-52, 230); x.lineTo(-44, -34); x.lineTo(44, -34); x.lineTo(52, 230); } else { x.moveTo(-52, 230); x.lineTo(-44, -30); x.lineTo(38, -112); x.lineTo(52, 230); } x.closePath(); x.fill(); x.stroke();
      x.fillStyle = '#D98A5E'; x.fillRect(-7, micro ? 40 : -40, 14, 200);
      if (micro) { x.fillStyle = '#F6F0DC'; x.fillRect(-11, -34, 22, 78); } else { x.save(); x.translate(-3, -71); x.rotate(-PI / 4); x.fillStyle = '#8E949C'; x.beginPath(); x.ellipse(0, 12, 26, 20, 0, 0, 7); x.fill(); x.restore(); }
      x.restore(); x.fillStyle = '#9AA0AA'; for (let i = 0; i < 3; i++) x.fillRect(44, 664 + i * 14 - 28, 424 - i * 60, 6);
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return tx; };
    const edge = new THREE.MeshStandardMaterial({ color: '#D8D2C2', roughness: 0.9 });
    const pile = (n, micro, px) => { const g = new THREE.Group(); g.position.set(px, -6.2, 0); rig.add(g); const front = new THREE.MeshPhysicalMaterial({ map: cover(micro), roughness: 0.6, clearcoat: 0.25, clearcoatRoughness: 0.5, envMapIntensity: 0.5 }); front.color.setScalar(0.86);
      return Array.from({ length: n }, (_, i) => { const piv = new THREE.Group(); g.add(piv); const m = new THREE.Mesh(new THREE.BoxGeometry(SW, SH, 0.1), [edge, edge, edge, edge, front, edge]); m.position.set(0, 6.2 + SH / 2 - 5, 0); piv.add(m); return { piv, i, n }; }); };
    const L = pile(12, false, -13.0), Rp = pile(9, true, 13.0);
    // fan 0..1: how far each pile is spread; deal: number of sheets already on the pile
    const set = (fan, dealL, dealR) => { for (const [P, d, sg] of [[L, dealL, 1], [Rp, dealR, 1]]) P.forEach(q => { const a = clamp(d - q.i), u = q.i - (q.n - 1) / 2; q.piv.visible = a > 0; q.piv.rotation.z = -u * 0.03 * fan * sg + (1 - ease.out3(a)) * 0.5; q.piv.position.set(u * 0.46 * fan, (1 - ease.out3(a)) * -9, q.i * 0.16); }); };
    return { rig, set };
  });
  // ---- b3: twelve offprints carry the old-way root end, nine the microsurgery one. In the gap: an empty outline, 0 tested both.
  const tSep = at('b3', 'separate') - 0.1, tSta = at('b3', 'stacks') - 0.05, tNone = at('b3', 'none') - 0.1, tBoth = at('b3', 'both') - 0.05;
  const s3 = {
    id: 'stacks', t0: T.b3 - 0.25, t1: T.b4 + 0.25, accent: '#B8862A',
    draw(ctx, t) {
      const P = Pw(), z = inv(this.t0, this.t1, t);
      st.aim(0, 0.6, 540, 850, lerp(21.6, 22.4, z), { az: 0.05 * Math.sin(t * 0.6), el: 0.08 });
      st.draw(ctx, P.rig, t, tt => P.set(0.35 + 0.65 * ease.io2(inv(tSep - 0.2, tSta + 0.4, tt)), 3 + 9 * inv(T.b3 - 0.2, tSep + 0.5, tt), 3 + 6 * inv(T.b3 - 0.1, tSep + 0.4, tt)), { ...TL, exposure: 0.74, bloom: 0.16 });
      clearHead(ctx);
      const num = (val, lab, cx, col, tv) => { const q = t - tv; if (q < 0) return; const nw = measure(ctx, val, { size: 150, weight: 800, fam: F.display, track: -150 * 0.035 }); hud.numeral(ctx, val, cx - nw / 2, 1196, q, { size: 150, color: col }); text(ctx, lab, cx, 1254, { size: 36, weight: 700, fam: F.display, color: C.ink, align: 'center', alpha: clamp(q * 4) }); };
      num('12', 'old-way studies', 250, OLD, tSta); num('9', 'microsurgery studies', 830, NEW, tSta + 0.3);
      // the study that is not there: an empty dashed offprint outline in the gap
      const q = prog(t, tNone, 0.35, ease.out3); if (q > 0) { ctx.save(); ctx.globalAlpha *= q; const w = 158, h = 220, x = 540 - w / 2, y = 720; rrect(ctx, x, y, w, h, 10, { fill: rgba('#070A11', 0.5) }); ctx.save(); ctx.setLineDash([16, 11]); ctx.strokeStyle = GOLD; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.stroke(); ctx.restore(); glow(ctx, 540, y + h / 2, 150, GOLD, 0.1 + 0.05 * Math.sin(t * 5));
        hud.numeral(ctx, '0', 540 - measure(ctx, '0', { size: 132, weight: 800, fam: F.display, track: -132 * 0.035 }) / 2, y + 156, t - tNone - 0.1, { size: 132, color: GOLD }); ctx.restore();
        const a = prog(t, tBoth - 0.3, 0.3); if (a > 0) { rrect(ctx, 404, 962, 272, 66, 12, { fill: '#070A11', stroke: rgba(GOLD, 0.8), width: 2, alpha: a }); text(ctx, 'tested both', 540, 1009, { size: 42, weight: 800, fam: F.display, color: GOLD, align: 'center', alpha: a }); } }
    },
  };

  // ---- b4a: one large root end from the side, flap lifted, retractor at the left. Gold lines trace what will change; then the window
  //           shrinks, the root end is cut again level (the amalgam goes with the slice) and an ultrasonic tip prepares the canal in line.
  const tTrace = at('b4', 'several') - 0.1, tSm = at('b4', 'smaller') - 0.1, tSh = at('b4', 'shallower') - 0.1, tUs = at('b4', 'ultrasonic') - 0.15, tHi = at('b4', 'high') - 0.12, tNo = at('b4', 'no') - 0.08;
  const V4 = { ppm: 57, wx: -0.9, wy: 7.5, sx: 540, sy: 1010 };
  const s4 = {
    id: 'changes', t0: T.b4 - 0.25, t1: tHi + 0.3, accent: '#B8862A',
    state(t) {
      const a = ease.io2(inv(tSm, tSm + 0.9, t)), b = ease.io2(inv(tSh + 0.55, tSh + 1.1, t)), cut = ease.in2(inv(tSh + 0.1, tSh + 0.95, t)), inU = ease.out3(inv(tUs, tUs + 0.55, t)), prep = ease.io2(inv(tUs + 0.55, tUs + 1.25, t));
      return { flap: true, crypt: mixCr(mixCr(CR_OLD, CR_MID, a), CR_NEW, b), wedge: cut >= 1 ? false : cut > 0 ? { dx: -12 * cut, dy: 0.5 * cut, rot: 0.8 * cut } : true, A: [1, 1, 'amalgam'], B: [prep, 0],
        us: inU > 0 ? { out: 13 * (1 - inU), lift: 0.6 * (1 - inU), vib: prep > 0 && prep < 1 ? 1 : 0, t } : null, spray: prep > 0.02 && prep < 0.98 ? t : null };
    },
    draw(ctx, t) {
      const Rr = Rw(), z = inv(this.t0, this.t1, t), ppm = V4.ppm + 5 * z;
      st.aim(V4.wx, V4.wy, V4.sx, V4.sy, ppm, { az: lerp(-0.1, 0.1, z) + 0.03 * Math.sin(t * 0.9), el: 0.05 });
      st.draw(ctx, Rr.rig, t, tt => Rr.set(this.state(tt)), { ...JL(t), bloom: 0.2 });
      clearHead(ctx, true); eraseBelow(ctx, 1290, 1340);
      const P = (x, y) => st.project(x, y, 0.3), gl = (pts, p, o = {}) => { if (p > 0) kit.polyline(ctx, pts.map(q => P(q[0], q[1])), { color: GOLD, width: 4, glow: 14, dash: [12, 9], p, ...o }); };
      // gold traces: the smaller window, the level cut, the preparation in line with the canal
      const fa = 1 - prog(t, tSm - 0.1, 0.4), fb = 1 - prog(t, tSh + 0.1, 0.4), fc = 1 - prog(t, tUs + 0.5, 0.4);
      gl(crPts(CR_MID), prog(t, tTrace, 0.5), { alpha: fa });
      gl([[-2.6, YC], [2.6, YC]], prog(t, tTrace + 0.3, 0.4), { alpha: fb });
      gl([[-0.5, YC], [-0.5, YC - 3], [0.5, YC - 3], [0.5, YC]], prog(t, tTrace + 0.6, 0.4), { alpha: fc });
      const w = P(-3.4, 9.4), bv = P(1.3, 8.2), u = P(-3.2, YC + 0.6);
      tagIn(ctx, w[0], w[1], 200, -130, 'SMALLER WINDOW', sw(t, tSm, tSh - 0.1, 0.3), GOLD);
      tagIn(ctx, bv[0], bv[1], 130, -150, 'SHALLOWER BEVEL', sw(t, tSh, tUs - 0.1, 0.3), GOLD);
      tagIn(ctx, u[0], u[1], 60, -230, 'ULTRASONIC TIP', sw(t, tUs, this.t1, 0.3), GOLD);
      plate(ctx, 'OLD WAY', 800, 1262, OLD, sw(t, T.b4, tSm, 0.3));
    },
  };
  // ---- b4b: high magnification: the cut root face end-on in the micromirror, round preparation with gutta-percha at its floor.
  //           A lump of amalgam beside the mirror is crossed out; a cream filling closes the hole flush.
  // The mirror is a steel disc with rim and stem; in it: the root face, its ligament ring and the red wall of the bone crypt.
  const RM = 3.3;
  const Sw = lazy(() => {
    const rig = st.rig('slice'), A = 2.0, Bz = 2.5;
    const sl = teeth.rootSlice(rig, { shape: 'oval', a: A, b: Bz, h: 1.2, canals: 'filled', capRes: 120, tilt: 1.12, tubules: 0.5 });
    sl.parts.face.material.color.setScalar(1.22); sl.parts.face.material.clearcoat = 0.5; sl.parts.face.material.clearcoatRoughness = 0.2;
    // what the mirror shows round the root: crypt wall (wet, red), a rim of bone, the ligament as one thin ring
    { const N = 768, cv = new OffscreenCanvas(N, N), x = cv.getContext('2d'), k = N / (2 * RM), R = mulberry32(12), g = x.createRadialGradient(N / 2, N / 2, 1.6 * k, N / 2, N / 2, RM * k); g.addColorStop(0, '#A4282A'); g.addColorStop(0.5, '#7A1418'); g.addColorStop(1, '#2E070B'); x.fillStyle = g; x.fillRect(0, 0, N, N);
      for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(${R() < 0.5 ? '214,96,80' : '34,6,8'},${0.06 + R() * 0.12})`; x.beginPath(); x.ellipse(R() * N, R() * N, 8 + R() * 34, 6 + R() * 20, R() * 3, 0, 7); x.fill(); }
      const sup = (a, b) => { x.beginPath(); for (let i = 0; i <= 96; i++) { const t = (i / 96) * TAU, c = Math.cos(t), s2 = Math.sin(t), rho = Math.pow(Math.pow(Math.abs(c) / a, 2.3) + Math.pow(Math.abs(s2) / b, 2.3), 1 / 2.3); x.lineTo(N / 2 + (c / rho) * k, N / 2 + (s2 / rho) * k); } x.closePath(); };
      x.save(); x.filter = 'blur(5px)'; sup(A + 0.5, Bz + 0.5); x.fillStyle = 'rgba(214,170,130,0.7)'; x.fill(); x.restore(); sup(A + 0.15, Bz + 0.15); x.fillStyle = '#CF7C84'; x.fill();
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
      const bed = new THREE.Mesh(new THREE.CircleGeometry(RM - 0.05, 72), new THREE.MeshPhysicalMaterial({ map: tx, roughness: 0.5, clearcoat: 0.6, clearcoatRoughness: 0.25, envMapIntensity: 0.6, emissive: '#FFFFFF', emissiveMap: tx, emissiveIntensity: 0.16 })); bed.rotation.x = -PI / 2; bed.position.y = -0.03; sl.tilt.add(bed); }
    // steel: rim, back plate and the stem that leaves to the lower left
    { const steel = tools.mat.steel(1.8, 0.2), rim = new THREE.Mesh(new THREE.TorusGeometry(RM + 0.1, 0.24, 20, 96), steel); rim.rotation.x = PI / 2; rim.position.y = 0.05; sl.tilt.add(rim);
      const back = new THREE.Mesh(new THREE.CylinderGeometry(RM + 0.2, RM - 0.3, 0.7, 72), steel); back.position.y = -0.45; sl.tilt.add(back);
      const cu = new THREE.CatmullRomCurve3([[-RM * 0.74, -0.3, RM * 0.74], [-RM * 1.3, -0.5, RM * 1.25], [-RM * 2.6, 0.2, RM * 1.75], [-RM * 5, 1.4, RM * 2.0], [-RM * 8, 2.4, RM * 2.1]].map(p => new THREE.Vector3(...p)));
      sl.tilt.add(new THREE.Mesh(new THREE.TubeGeometry(cu, 60, 0.34, 16), steel)); }
    const cv = new OffscreenCanvas(256, 256), x = cv.getContext('2d'), g = x.createRadialGradient(128, 128, 10, 128, 128, 128); g.addColorStop(0, '#D98A5E'); g.addColorStop(0.3, '#C77A50'); g.addColorStop(0.36, '#2A1810'); g.addColorStop(0.8, '#140B08'); g.addColorStop(0.96, '#3A281A'); g.addColorStop(1, '#6B5236'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.78, 48), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.6 })); hole.rotation.x = -PI / 2; hole.position.y = 0.012; sl.tilt.add(hole);
    const fill = new THREE.Mesh(new THREE.SphereGeometry(0.76, 48, 16, 0, TAU, 0, PI / 2), new THREE.MeshPhysicalMaterial({ color: '#F3E7C6', roughness: 0.4, clearcoat: 0.5, clearcoatRoughness: 0.25, envMapIntensity: 0.5, emissive: '#F3E7C6', emissiveIntensity: 0.14 })); fill.position.y = 0.014; sl.tilt.add(fill);
    const AM = [5.5, -2.7, 0.5], am = tools.blob(rig, { material: new THREE.MeshStandardMaterial({ color: '#A2A5AA', metalness: 1, roughness: 0.5, envMapIntensity: 1.3, emissive: '#3C3D40', emissiveIntensity: 0.7 }), r: 0.8, lumps: 0.3, squash: 0.8, seed: 4, pos: AM });
    const rimPt = a => sl.tilt.localToWorld(new THREE.Vector3((RM + 0.1) * Math.cos(a), 0.05, (RM + 0.1) * Math.sin(a)));
    return { rig, sl, AM, rimPt, set(s = {}) { hole.visible = (s.hole ?? 1) > 0; const f = s.fill || 0; fill.visible = f > 0.01; fill.scale.set(Math.max(0.01, f), 0.07 * f, Math.max(0.01, f)); am.group.visible = !!s.amalgam; if (s.amalgam) am.group.scale.setScalar(s.amalgam); } };
  });
  // R = radius of the mirror on screen, px
  const drawMirror = (ctx, t, cx, cy, R, state, o = {}) => { const S = Sw(), c = S.sl.pt('centre');
    st.aim(c.x, c.y, cx, cy, R / (RM + 0.3), { az: o.az ?? 0.06 * Math.sin(t * 0.8), el: 0.05 });
    st.draw(ctx, S.rig, t, () => S.set(state), { ...JL(t), bloom: 0.18 }); };
  const s4b = {
    id: 'mirror', t0: tHi - 0.2, t1: T.b5 + 0.25, accent: '#2A5FD0',
    draw(ctx, t) {
      const z = inv(this.t0, this.t1, t), R = lerp(286, 300, z), cx = 392, cy = 950, tF = at('b4', 'amalgam') + 0.25;
      drawMirror(ctx, t, cx, cy, R, { fill: ease.io2(inv(tF, tF + 0.5, t)), amalgam: prog(t, tNo - 0.15, 0.35, ease.outBack) });
      clearHead(ctx, true); eraseBelow(ctx, 1300, 1345);
      const S = Sw(), c = S.sl.pt('centre'), p = st.project(c.x, c.y, c.z), am = st.project(...S.AM), k = prog(t, tNo + 0.1, 0.25, ease.out3), rp = S.rimPt(-0.95), rq = st.project(rp.x, rp.y, rp.z);
      if (k > 0) { for (const s of [-1, 1]) line(ctx, am[0] - 58 * k, am[1] - 58 * s * k, am[0] + 58 * k, am[1] + 58 * s * k, { color: C.red, width: 12, glow: 16 }); plate(ctx, 'NO AMALGAM', clamp(am[0], 0, 790), am[1] + 112, C.red, k); }
      tagIn(ctx, rq[0], rq[1], 120, -90, 'MICROMIRROR', sw(t, tHi + 0.15, this.t1, 0.3), C.blue);
      const filled = t >= tF + 0.2; tagIn(ctx, p[0] + 14, p[1] - 8, 330, -150, filled ? 'FILLING, FLUSH' : 'PREPARATION', sw(t, tHi + 0.6, this.t1, 0.3) * (1 - sw(t, tF, tF + 0.4, 0.2)), filled ? C.ink : GOLD);
    },
  };

  // ---- b5: five crops of the same root end, each close on the part that changed, that part edged in gold.
  //          A light passes over each and stops on none; then all five lit the same, and "?".
  const PREP = [[-0.5, YC + 0.05], [-0.5, YC - 3.05], [0.5, YC - 3.05], [0.5, YC + 0.05]];
  const CROP = [['WINDOW', -1.5, 6.0, 31, { ...S_NEW }, crPts(CR_NEW)], ['BEVEL', 0, 5.0, 40, { crypt: CR_NEW }, [[-1.86, YC + 0.03], [1.86, YC + 0.03]]], ['TIP', -0.75, 5.3, 36, { crypt: CR_NEW, B: [1, 0], us: {} }, PREP], ['MIRROR'], ['FILLING', 0, 4.3, 46, { ...S_NEW }, [...PREP, PREP[0]]]];
  const tWhich = at('b5', 'gap') - 0.1, tWork = at('b5', 'work') - 0.05;
  const s5 = {
    id: 'which', t0: T.b5 - 0.25, t1: T.b6 + 0.25, accent: '#B8862A',
    draw(ctx, t) {
      const Rr = Rw(), W = 164, H = 540, Y = 600, hi = (t - tWhich) / ((tWork - tWhich) / 5), all = prog(t, tWork, 0.3);
      CROP.forEach((c, i) => {
        const x = 60 + i * 176, a = prog(t, T.b5 - 0.2 + i * 0.07, 0.4, ease.out3); if (a <= 0) return;
        const on = all > 0 ? 1 : clamp(1 - Math.abs(hi - i - 0.5) * 1.6);
        ctx.save(); ctx.globalAlpha *= a; ctx.translate(0, (1 - a) * 30);
        rrect(ctx, x, Y, W, H, 16, { fill: '#070A11' });
        ctx.save(); ctx.beginPath(); ctx.roundRect(x, Y, W, H, 16); ctx.clip();
        let pts;
        if (i === 3) { const g = ctx.createLinearGradient(0, Y, 0, Y + H); g.addColorStop(0, '#16264E'); g.addColorStop(1, '#0A1226'); ctx.fillStyle = g; ctx.fillRect(x, Y, W, H); drawMirror(ctx, t, x + W / 2 + 6, Y + H / 2 - 10, 84, { fill: 0 }, { az: 0 }); const S = Sw(); pts = Array.from({ length: 41 }, (_, j) => { const v = S.rimPt((j / 40) * TAU); return st.project(v.x, v.y, v.z); }); }
        else { st.aim(c[1], c[2], x + W / 2, Y + H / 2, c[3], { az: 0.05 * Math.sin(t * 0.8 + i), el: 0.04 }); st.draw(ctx, Rr.rig, t + i * 0.001, () => Rr.set(c[4]), { ...JL(t, { exposure: 0.84 }), bloom: 0.16 }); pts = c[5].map(q => st.project(q[0], q[1], 0.35)); }
        kit.polyline(ctx, pts, { color: GOLD, width: 4, glow: i === 4 ? 0 : 4 + 5 * on, alpha: 0.75 + 0.25 * on });
        ctx.fillStyle = rgba('#05070B', 0.3 * (1 - on)); ctx.fillRect(x, Y, W, H); ctx.restore();
        rrect(ctx, x, Y, W, H, 16, { stroke: GOLD, width: 3 + 2 * on, alpha: 0.45 + 0.55 * on }); if (on > 0.05) glow(ctx, x + W / 2, Y + H / 2, 260, GOLD, 0.1 * on);
        text(ctx, c[0], x + W / 2, Y + H + 52, { size: 30, weight: 800, fam: F.mono, color: on > 0.5 ? GOLD : C.ink, align: 'center', track: 1 });
        ctx.restore();
      });
      const q = t - tWork; if (q >= 0) hud.numeral(ctx, '?', 494 - measure(ctx, '?', { size: 120, weight: 800, fam: F.display }) / 2, 1322, q, { size: 120, color: GOLD });
    },
  };

  // ---- b6: one clinic's 88 teeth as small films: 43 old way, 45 microsurgery. Close-up: the same cream cement in both. Then 19 and 41 heal.
  const tClin = at('b6', 'One') - 0.25, tFil = at('b6', 'filling') - 0.1, tBack = at('b6', 'and') + 0.1, tHeal = at('b6', 'healed') - 0.06, tMic = at('b6', 'microsurgery') - 0.06;
  const bands6 = (ctx, t) => {
    band(ctx, 60, BY[0], 870, BH, { t, t0: T.b6 - 0.15, ts: tHeal - 0.5, tv: tHeal, n: 19, of: 43, cols: 23, kind: 'film', color: OLD, title: 'OLD WAY · 43 TEETH', big: 'Old way', val: '44%', sub: 'healed · 19 of 43', top: 196 });
    band(ctx, 60, BY[1], 870, BH, { t, t0: T.b6 + 0.15, ts: tMic - 0.5, tv: tMic, n: 41, of: 45, cols: 23, kind: 'film', color: NEW, title: 'MICROSURGERY · 45 TEETH', big: 'Microsurgery', val: '91%', sub: 'healed · 41 of 45', top: 196 });
    pillTag(ctx, 'ONE CLINIC · NOT RANDOMIZED', 495, PY, prog(t, at('b6', 'chart'), 0.3), { size: 30 });
  };
  const s6a = { id: 'films', t0: T.b6 - 0.25, t1: tClin + 0.3, accent: '#2A5FD0', draw(ctx, t) { bands6(ctx, t); } };
  const V6 = { ppm: 58, y: 6.3, sy: 965, xL: 268, xR: 812 };
  const s6b = {
    id: 'same', t0: tClin - 0.2, t1: tBack + 0.3, accent: '#1FA89C',
    draw(ctx, t) {
      const Rr = Rw(), f = ease.out3(inv(tFil, tFil + 0.55, t)), o = d => ({ az: 0.07 * Math.sin(t * 0.7) + d, el: 0.04 }), z = inv(this.t0, this.t1, t), ppm = V6.ppm + 3 * z;
      half(ctx, -1, () => { st.aim(0.1, V6.y + 0.6, V6.xL, V6.sy, ppm, o(0.04)); st.draw(ctx, Rr.rig, t, () => Rr.set({ crypt: CR_OLD, wedge: true, A: [1, f, 'cream'] }), { ...JL(t), bloom: 0.2 }); });
      half(ctx, 1, () => { st.aim(0, V6.y - 0.9, V6.xR, V6.sy, ppm, o(-0.04)); st.draw(ctx, Rr.rig, t + 0.001, () => Rr.set({ crypt: CR_NEW, B: [1, f] }), { ...JL(t), bloom: 0.2 }); });
      clearHead(ctx, true); eraseBelow(ctx, 1290, 1340);
      plate(ctx, 'OLD WAY', V6.xL, 1268, OLD, prog(t, this.t0 + 0.2, 0.3)); plate(ctx, 'MICROSURGERY', 770, 1268, NEW, prog(t, this.t0 + 0.3, 0.3));
      const q = prog(t, tFil + 0.15, 0.35, ease.outBack); if (q > 0) { ctx.save(); ctx.globalAlpha *= clamp(q * 2); ctx.translate(540, 720); ctx.scale(0.8 + 0.2 * q, 0.8 + 0.2 * q); rrect(ctx, -200, -46, 400, 92, 46, { fill: '#F1E8CE', shadow: 30 }); text(ctx, 'IRM in both', 0, 18, { size: 56, weight: 800, fam: F.display, color: '#0A0D14', align: 'center', track: -1 }); ctx.restore(); }
    },
  };
  const s6c = { id: 'healed', t0: tBack - 0.2, t1: T.b7 + 0.25, accent: '#2A5FD0', draw(ctx, t) { bands6(ctx, t); } };

  // ---- b7: 290 patients followed: 141 bur, 149 ultrasonic. Close-up: same window, same level cut; only the tip differs. Then 100 and 120.
  const tCh = at('b7', 'changed') - 0.25, tBur = at('b7', 'bur') - 0.35, tUlt = at('b7', 'ultrasonic') - 0.1, tGap = at('b7', 'gap') - 0.06, tSml = at('b7', 'smaller') - 0.06, tJust = at('b7', 'just') - 0.1, tBk7 = at('b7', 'gap') - 0.45;
  const bands7 = (ctx, t) => {
    band(ctx, 60, BY[0], 870, BH, { t, t0: T.b7 - 0.15, ts: tGap - 0.45, tv: tGap, n: 100, of: 141, cols: 38, kind: 'bead', color: OLD, title: 'BUR · 141 PATIENTS', big: 'Round bur', val: '70.9%', sub: 'success · 100', top: 200 });
    band(ctx, 60, BY[1], 870, BH, { t, t0: T.b7 + 0.15, ts: tSml - 0.45, tv: tSml, n: 120, of: 149, cols: 38, kind: 'bead', color: NEW, title: 'ULTRASONIC · 149 PATIENTS', big: 'Ultrasonic tip', val: '80.5%', sub: 'success · 120', top: 200 });
    const q = prog(t, tJust, 0.3); pillTag(ctx, q > 0 ? 'P = .056 · NOT SIGNIFICANT' : '1 YEAR · ONLY THE TIP DIFFERS', 495, PY, Math.max(q, prog(t, at('b7', 'randomized'), 0.3) * (1 - prog(t, tJust - 0.3, 0.25))), { size: 30 });
  };
  const s7a = { id: 'trial', t0: T.b7 - 0.25, t1: tCh + 0.3, accent: '#2A5FD0', draw(ctx, t) { bands7(ctx, t); } };
  const s7b = {
    id: 'tip', t0: tCh - 0.2, t1: tBk7 + 0.3, accent: '#1FA89C',
    left(t) { const inn = ease.out3(inv(tCh + 0.2, tBur, t)), c = ease.io2(inv(tBur + 0.1, tBur + 1.0, t)); return { crypt: CR_NEW, C: [c], bur: { site: 'C', out: 14 * (1 - inn) + 0.25 * (1 - inv(tBur, tBur + 0.1, t)) + 4.5 * ease.io2(inv(tBur + 1.2, tBur + 1.6, t)), spin: t * 40 }, dust: c > 0.02 && t < tBk7 ? t : null }; },
    right(t) { const inn = ease.out3(inv(tCh + 0.5, tUlt, t)), c = ease.io2(inv(tUlt + 0.05, tUlt + 1.0, t)); return { crypt: CR_NEW, B: [c, 0], us: { out: 13 * (1 - inn), lift: 0.5 * (1 - inn), vib: c > 0 && c < 1 ? 1 : 0, t }, spray: c > 0.02 && c < 0.98 ? t : null }; },
    draw(ctx, t) {
      const Rr = Rw(), o = d => ({ az: 0.07 * Math.sin(t * 0.7) + d, el: 0.04 }), z = inv(this.t0, this.t1, t), ppm = 60 + 4 * z;
      half(ctx, -1, () => { st.aim(-0.9, 6.3, 268, 965, ppm, o(0.04)); st.draw(ctx, Rr.rig, t, tt => Rr.set(this.left(tt)), { ...JL(t), bloom: 0.2 }); });
      half(ctx, 1, () => { st.aim(-0.9, 6.3, 812, 965, ppm, o(-0.04)); st.draw(ctx, Rr.rig, t + 0.001, tt => Rr.set(this.right(tt)), { ...JL(t), bloom: 0.2 }); });
      clearHead(ctx, true); eraseBelow(ctx, 1290, 1340);
      plate(ctx, 'ROUND BUR', 268, 1268, OLD, prog(t, tBur - 0.2, 0.3)); plate(ctx, 'ULTRASONIC TIP', 756, 1268, NEW, prog(t, tUlt - 0.2, 0.3));
      pillTag(ctx, 'SAME WINDOW · SAME CUT', 540, 712, sw(t, tCh + 0.1, this.t1, 0.3), { size: 30 });
    },
  };
  const s7c = { id: 'result', t0: tBk7 - 0.2, t1: T.b8 + 0.25, accent: '#2A5FD0', draw(ctx, t) { bands7(ctx, t); } };

  // ---- b8: one recall film of a healed microsurgery incisor; five year tabs light one by one. Then ten teeth per group: 90% and 80%.
  // The film is painted here (the library stand-in cannot be resected): upper incisor between its neighbours, crowns down. The centre root
  // is cut flat and shorter, gutta-percha white, the root-end filling a short bright plug in the canal at the cut, bone over the cut end.
  const Fw = lazy(() => {
    const N = 640, cv = new OffscreenCanvas(N, N), x = cv.getContext('2d'), R = mulberry32(21), CEJ = 512, XS = [128, 320, 512];
    x.fillStyle = '#4C525B'; x.fillRect(0, 0, N, N);
    for (let i = 0; i < 1700; i++) { x.fillStyle = R() < 0.5 ? `rgba(150,157,168,${0.08 + R() * 0.12})` : `rgba(26,30,36,${0.1 + R() * 0.14})`; x.beginPath(); x.ellipse(R() * N, R() * N, 3 + R() * 9, 2 + R() * 6, R() * 3, 0, 7); x.fill(); }
    // below the scalloped crest: soft tissue and air
    x.beginPath(); x.moveTo(0, N); for (let px = 0; px <= N; px += 4) x.lineTo(px, CEJ - 26 + 30 * Math.pow(Math.abs(Math.sin((PI * (px - XS[0])) / 192)), 0.8)); x.lineTo(N, N); x.closePath(); x.fillStyle = '#15181D'; x.fill();
    const hw = (y, top) => { const s = clamp((CEJ - y) / (CEJ - top)); return y > CEJ ? 60 + 14 * Math.sin(clamp((y - CEJ) / 110) * PI * 0.5) : 60 * (1 - 0.6 * s) * (s > 0.86 ? Math.sqrt(Math.max(0, 1 - ((s - 0.86) / 0.14) ** 2)) : 1); };
    const outline = (xc, top, cutY) => { x.beginPath(); const y0 = cutY ?? top; x.moveTo(xc - hw(N, top), N); for (let y = N; y >= y0; y -= 3) x.lineTo(xc - hw(y, top), y); x.lineTo(xc - hw(y0, top), y0); x.lineTo(xc + hw(y0, top), y0); for (let y = y0; y <= N; y += 3) x.lineTo(xc + hw(y, top), y); x.lineTo(xc + hw(N, top), N); };
    XS.forEach((xc, i) => { const top = 96 + (i === 1 ? 0 : 14), cutY = i === 1 ? 224 : null; x.lineJoin = 'round';
      x.save(); x.beginPath(); x.rect(0, 0, N, CEJ - 12); x.clip(); outline(xc, top, cutY); x.strokeStyle = '#8D949E'; x.lineWidth = 15; x.stroke(); outline(xc, top, cutY); x.strokeStyle = '#1C2026'; x.lineWidth = 7; x.stroke(); x.restore();
      outline(xc, top, cutY); x.fillStyle = '#AEB4BD'; x.fill();
      x.save(); x.beginPath(); x.rect(0, CEJ + 6, N, N); x.clip(); outline(xc, top, cutY); x.fillStyle = '#C6CBD3'; x.fill(); x.restore();            // enamel
      if (i === 1) { x.fillStyle = '#F2F4F8'; x.beginPath(); x.moveTo(xc - 4, 250); x.lineTo(xc + 4, 250); x.lineTo(xc + 9, N); x.lineTo(xc - 9, N); x.closePath(); x.fill(); x.fillStyle = '#FFFFFF'; x.fillRect(xc - 10, 225, 20, 34); }
      else { x.fillStyle = '#7F8690'; x.beginPath(); x.moveTo(xc - 1.5, top + 26); x.lineTo(xc + 1.5, top + 26); x.lineTo(xc + 7, CEJ + 40); x.lineTo(xc - 7, CEJ + 40); x.closePath(); x.fill(); } });
    const out = new OffscreenCanvas(N, N), o = out.getContext('2d'); o.filter = 'blur(1.7px)'; o.drawImage(cv, 0, 0); o.filter = 'none';
    for (let i = 0; i < 5000; i++) { o.fillStyle = `rgba(${R() < 0.5 ? '255,255,255' : '0,0,0'},${0.03 + R() * 0.04})`; o.fillRect(R() * N, R() * N, 2, 2); }
    const g = o.createRadialGradient(N / 2, N / 2, N * 0.3, N / 2, N / 2, N * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.4)'); o.fillStyle = g; o.fillRect(0, 0, N, N);
    return { draw(ctx, fx, fy, w, r = 14) { ctx.save(); ctx.beginPath(); ctx.roundRect(fx, fy, w, w, r); ctx.clip(); ctx.drawImage(out, fx, fy, w, w); ctx.restore(); } };
  });
  const mount = (ctx, x, y, w, pad = 22, clip = 16) => { rrect(ctx, x - pad, y - pad, w + 2 * pad, w + 2 * pad, pad + 4, { fill: '#0A1124', stroke: rgba('#FFFFFF', 0.16), shadow: 40 }); Fw().draw(ctx, x, y, w); for (const [cx, cy] of [[x - pad, y - pad], [x + w + pad, y - pad], [x - pad, y + w + pad], [x + w + pad, y + w + pad]]) { rrect(ctx, cx - clip, cy - clip, 2 * clip, 2 * clip, 6, { fill: '#C89A2E' }); rrect(ctx, cx - clip, cy - clip, 2 * clip, clip * 0.75, 4, { fill: '#F0CB62' }); } };
  const tMeta = at('b8', 'meta-analysis') - 0.3, tFound = at('b8', 'lower') - 0.4, t80 = at('b8', '80%') - 0.06, tFive = at('b8', 'five') - 0.1, tF90 = at('b8', 'found') - 0.06;
  const s8 = {
    id: 'time', t0: T.b8 - 0.25, t1: T.b9 + 0.25, accent: '#3A4FD8',
    draw(ctx, t) {
      const k = ease.io3(inv(tMeta, tMeta + 0.8, t)), w = lerp(610, 330, k) * (1 + 0.02 * inv(this.t0, tMeta, t)), x = lerp(286, 290, k), y = lerp(620, 584, k), inn = prog(t, this.t0, 0.5, ease.out3);
      ctx.save(); ctx.globalAlpha *= inn; mount(ctx, x, y, w); ctx.restore();
      // year tabs at the left of the mount (they stay while the film shrinks)
      const tabs = ['YEAR 1', 'YEAR 2', 'YEAR 3', 'YEAR 4', 'YEAR 5+'], ta = 1 - k;
      if (ta > 0.01) tabs.forEach((s, i) => { const tv = T.b8 + 0.15 + i * 0.36, on = prog(t, tv, 0.2), ty = 650 + i * 112; ctx.save(); ctx.globalAlpha *= ta * inn; rrect(ctx, 64, ty, 176, 84, 14, { fill: on > 0 ? rgba(GOLD, 0.16 + 0.1 * Math.exp(-(t - tv) * 4)) : rgba('#0A1124', 0.9), stroke: on > 0 ? GOLD : rgba('#FFFFFF', 0.2), width: 2.5 }); text(ctx, s, 152, ty + 53, { size: 30, weight: 800, fam: F.mono, color: on > 0 ? GOLD : C.mute, align: 'center', track: 1 }); ctx.restore(); });
      tagIn(ctx, x + w * 0.5, y + w * 0.27, 130, -70, 'HEALED', sw(t, T.b8 + 0.5, tMeta, 0.3), NEW);
      if (k > 0.3) {
        band(ctx, 60, 960, 430, 370, { t, t0: tMeta + 0.3, ts: tF90 - 0.5, tv: tF90, n: 9, of: 10, cols: 10, kind: 'tooth', color: NEW, title: 'UNDER 5 YEARS', big: 'under 5 years', bigSize: 54, val: '90%', sub: '', top: 212 });
        band(ctx, 500, 960, 430, 370, { t, t0: tFound + 0.2, ts: t80 - 0.45, tv: t80, n: 8, of: 10, cols: 10, kind: 'tooth', color: GOLD, title: '5 YEARS OR MORE', big: '5 years or more', bigSize: 50, val: '80%', sub: '', top: 212 });
        pillTag(ctx, 'DIFFERENT STUDIES', 850, 850, prog(t, tFive, 0.3), { size: 30 });
        text(ctx, 'microsurgery', 690, 700, { size: 46, weight: 800, fam: F.display, color: C.ink, alpha: prog(t, tMeta + 0.5, 0.3) }); text(ctx, 'success', 690, 754, { size: 46, weight: 800, fam: F.display, color: C.ink, alpha: prog(t, tMeta + 0.6, 0.3) });
      }
    },
  };

  // ---- b9: microsurgery beside the old way; the old way slides out on "still"; on "better bet" new bone grows in from the window walls.
  //          Then 94% and three labels on their words: early result, selected cases, not for life; last, the recall film under them.
  const tStill = at('b9', 'still') - 0.1, tBet = at('b9', 'better') - 0.05, t94b = at('b9', '94%') - 0.08, tEarly = at('b9', 'early') - 0.08, tSel = at('b9', 'selected') - 0.08, tNot = at('b9', 'not') - 0.08, tFilm = at('b9', 'promise') + 0.45;
  const s9 = {
    id: 'bet', t0: T.b9 - 0.25, t1: K.duration, accent: '#1FA89C',
    draw(ctx, t) {
      const Rr = Rw(), out = ease.in2(inv(tStill, tStill + 0.7, t)), cl = ease.io2(inv(tBet, tBet + 1.2, t)), o = d => ({ az: 0.07 * Math.sin(t * 0.6) + d, el: 0.04 }), ppm = (56 + 3 * inv(this.t0, tNot, t)) * (1 + 0.09 * ease.io2(inv(tNot + 0.3, K.duration, t)));
      half(ctx, -1, () => { st.aim(-0.3, 6.0, 262, 975, ppm, o(0.04)); st.draw(ctx, Rr.rig, t, () => Rr.set({ crypt: closeCr(CR_NEW, cl), B: [1, 1] }), { ...JL(t), bloom: 0.2 }); });
      if (out < 1) half(ctx, 1, () => { st.aim(0.1, 6.8, 818 + 620 * out, 975, ppm, o(-0.04)); st.draw(ctx, Rr.rig, t + 0.001, () => Rr.set(S_OLD), { ...JL(t), bloom: 0.2, alpha: 1 - out }); });
      clearHead(ctx, true); eraseBelow(ctx, 1290, 1340);
      plate(ctx, 'MICROSURGERY', 262, 1268, NEW, prog(t, this.t0 + 0.2, 0.3)); plate(ctx, 'OLD WAY', 818 + 620 * out, 1268, OLD, prog(t, this.t0 + 0.3, 0.3) * (1 - out));
      half(ctx, -1, () => { st.aim(-0.3, 6.0, 262, 975, ppm, o(0.04)); const p = st.project(-1.6, 7.3, 0.2); tagIn(ctx, p[0], p[1], 60, -150, 'BONE CLOSES', sw(t, tBet + 0.5, t94b + 0.2, 0.3), NEW); });
      enter(ctx, t, t94b - 0.3, () => {
        const ph = 216 + 96 * (prog(t, tEarly - 0.1, 0.3, ease.out3) + prog(t, tSel - 0.1, 0.3, ease.out3) + prog(t, tNot - 0.1, 0.3, ease.out3)) + 226 * prog(t, tFilm - 0.1, 0.35, ease.out3); panel(ctx, 548, 600, 384, ph, { accent: GOLD }); mono(ctx, 'TELL PATIENTS', 574, 652, { color: C.ink });
        hud.numeral(ctx, '94%', 570, 790, t - t94b, { size: 150, color: NEW });
        [['early result', tEarly], ['selected cases', tSel], ['not for life', tNot]].forEach(([s, tv], i) => { const q = prog(t, tv, 0.3, ease.outBack); if (q <= 0) return; const y = 822 + i * 96, swp = Math.exp(-(((t - tNot - 0.75 - i * 0.22) / 0.16) ** 2));
          ctx.save(); ctx.globalAlpha *= clamp(q * 2); ctx.translate((1 - q) * 30, 0); rrect(ctx, 570, y, 340, 84, 14, { fill: rgba(GOLD, 0.12 + 0.12 * Math.exp(-(t - tv) * 4) + 0.3 * swp), stroke: rgba(GOLD, 0.8), width: 2.5 + 2 * swp }); if (swp > 0.03) glow(ctx, 740, y + 42, 200, GOLD, 0.16 * swp); text(ctx, s, 592, y + 57, { size: 42, weight: 800, fam: F.display, color: i === 2 ? GOLD : C.ink, track: -1 }); ctx.restore(); });
        // the recall film this number comes from: an early one
        const f = prog(t, tFilm, 0.4, ease.outBack); if (f > 0) { ctx.save(); ctx.globalAlpha *= clamp(f * 2); ctx.translate(0, (1 - f) * 24); mount(ctx, 588, 1138, 160, 12, 10); text(ctx, 'RECALL', 772, 1206, { size: 30, weight: 800, fam: F.mono, color: C.ink, track: 2 }); text(ctx, 'FILM', 772, 1246, { size: 30, weight: 800, fam: F.mono, color: C.ink, track: 2 }); ctx.restore(); }
      });
    },
  };

  // ══════════════════════════════════════════════════════════════ cover: the two root ends split by a navy gap with gold edges
  const cover = {
    t: 3.0, clean: true, text: { pillColor: GOLD, y: 1250, size: 150, subY: 1560, lines: ['59% vs 94%.', 'Fair fight?'], plate: false },
    draw(ctx) {
      const Rr = Rw(), t = 3;
      { const g = ctx.createRadialGradient(540, 660, 60, 540, 660, 1200); g.addColorStop(0, '#12224A'); g.addColorStop(0.55, '#0A1226'); g.addColorStop(1, '#05070B'); ctx.fillStyle = g; ctx.fillRect(0, 0, OW, 1920); }
      ctx.save(); ctx.beginPath(); ctx.rect(0, 250, OW, 770); ctx.clip();
      half(ctx, -1, () => { st.aim(-0.55, 6.9, 262, 640, 50, { az: 0.06, el: 0.04 }); st.draw(ctx, Rr.rig, t, () => Rr.set(S_OLD), { ...JL(t), bloom: 0.24 }); }, 64, 60);
      half(ctx, 1, () => { st.aim(-0.55, 6.0, 802, 640, 50, { az: -0.06, el: 0.04 }); st.draw(ctx, Rr.rig, t + 0.001, () => Rr.set(S_NEW), { ...JL(t), bloom: 0.24 }); }, 64, 0, 1020);
      ctx.restore();
      seam(ctx, 1, 250, 1020);
      plate(ctx, 'OLD WAY', 262, 965, OLD, 1, 34); plate(ctx, 'MICROSURGERY', 800, 965, NEW, 1, 34);
      ctx.save(); ctx.translate(540, 352); rrect(ctx, -270, -48, 540, 96, 48, { fill: GOLD, shadow: 30 }); text(ctx, 'different studies', 0, 18, { size: 56, weight: 800, fam: F.display, color: '#0A0D14', align: 'center', track: -1 }); ctx.restore();
    },
  };

  return {
    scenes: [s1, s2, s3, s4, s4b, s5, s6a, s6b, s6c, s7a, s7b, s7c, s8, s9], cover,
    chrome: { chapters: { b2: 'META-ANALYSIS', b6: 'CHART REVIEW', b7: 'RANDOMIZED TRIAL', b8: 'META-ANALYSIS' } },
  };
}
