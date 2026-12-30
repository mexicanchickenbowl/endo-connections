// Ibuprofen or opioid?  kit3 version (dark stage, lit 3D objects, instrument panels).
// The drugs keep one look: ibuprofen = round gold tablet, acetaminophen = cream caplet, opioid = blue capsule, placebo = plain white tablet.
// People are counts (beads), never figures. Worlds (each built on first use):
//   hero    root-filled lower molar in its bone block, a small red lesion at both root tips (b1, b2, b4, b9, cover)
//   pills   every tablet / capsule / caplet / bottle, pooled, placed by frame pixel (all beats)
//   wisdom  second molar + impacted third molar lying against it (b3)
//   jaw3    one jaw, three sites: socket with clot, carious molar, root-filled molar (b6)
//   emerg   the emergency tooth: opened, canals empty, cotton pellet (b7)
//   body    organs built here: stomach cut open, airways, heart, kidneys, vessel, womb (b8)
export function build({ K, at, beats, kit }) {
  const { C, F, TAU, OW, clamp, lerp, inv, ease, prog, rgba, THREE, mulberry32 } = kit;
  const { text, panel, rrect, line, glow, tag, sw, fadeTop, measure } = kit;
  const [teeth, tissue, tools, hud] = kit.need('teeth', 'tissue', 'tools', 'hud');
  const st = kit.stage(); st.camera.far = 3000; const B = K.B, PI = Math.PI, GOLD = C.yellow, BLUE = '#3F86F2';
  const TL = { ...tissue.LIGHTS };
  const JL = (t, o = {}) => ({ ...TL, exposure: 0.7, envIntensity: 0.62, key: 0.62, rim: 1.5, envAngle: 0.98 + 0.3 * Math.sin(t * 0.7), ...o });
  const lazy = f => { let v; return () => (v ??= f()); };
  const mono = (ctx, s, x, y, o = {}) => text(ctx, s, x, y, { size: 30, weight: 700, fam: F.mono, color: C.mute, track: 3, ...o });
  const disp = (ctx, s, x, y, o = {}) => text(ctx, s, x, y, { size: 44, weight: 700, fam: F.display, color: C.ink, track: -0.8, ...o });
  const eraseBelow = (ctx, y0, y1) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'destination-out'; const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); ctx.fillStyle = g; ctx.fillRect(0, y0, OW, 1920 - y0); ctx.restore(); };
  // erase everything left of x0 and right of x1 with a soft edge (bone blocks never end in a hard vertical line)
  const feather = (ctx, x0, x1, w = 60) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'destination-out';
    if (x0 > -w) { const g = ctx.createLinearGradient(x0, 0, x0 + w, 0); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, x0 + w, 1920); }
    if (x1 < OW + w) { const g = ctx.createLinearGradient(x1 - w, 0, x1, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); ctx.fillStyle = g; ctx.fillRect(x1 - w, 0, OW - x1 + w, 1920); } ctx.restore(); };
  const layer = (ctx, fn, a = 1) => { const cv = new OffscreenCanvas(OW, 1920), c2 = cv.getContext('2d'); fn(c2); ctx.save(); ctx.globalAlpha *= a; ctx.drawImage(cv, 0, 0); ctx.restore(); };
  // the restoration on the cut face: composite colour instead of the kit's pale blue, inner corners and notches closed, a fine margin line
  const REST = [156, 160, 168];
  const restore = h => { const cap = h.parts.cap; if (!cap || !h.parts.restoration) return; const map = cap.material.map, d = map.image.data, W = map.image.width, H = map.image.height, n = W * H, M = new Uint8Array(n), A = new Float32Array(n), mm = W / 10.5;
    let x0 = W, x1 = 0, y0 = H, y1 = 0; const rw = new Int32Array(H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const q = j * W + i; if (d[q * 4 + 2] >= d[q * 4] + 8 && d[q * 4 + 3] > 0) { M[q] = 1; rw[j]++; if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; } }
    if (x1 <= x0) return; const bw = x1 - x0; let yt = y1; while (yt > y0 && rw[yt] < 0.6 * bw) yt--; let yb = y0; while (yb < yt && rw[yb] < 0.5 * bw) yb++;
    const cx = (x0 + x1) / 2, wb = bw / 2 + 0.04 * mm, wt = wb + 0.32 * mm, rc = 0.45 * mm;
    for (let j = yb; j <= yt; j++) { const u = (j - yb) / Math.max(1, yt - yb); let hw = wb + (wt - wb) * u; for (const dj of [j - yb, yt - j]) if (dj < rc) { const e = rc - dj; hw -= rc - Math.sqrt(Math.max(0, rc * rc - e * e)); } for (let i = Math.max(0, Math.floor(cx - hw)); i <= Math.min(W - 1, Math.ceil(cx + hw)); i++) A[j * W + i] = 1; }
    const blur = (S, r) => { const T = new Float32Array(n), O = new Float32Array(n), k = 1 / (2 * r + 1); for (let y = 0; y < H; y++) { let a = 0; const o = y * W; for (let x = -r; x < W; x++) { if (x + r < W) a += S[o + x + r]; if (x - r - 1 >= 0) a -= S[o + x - r - 1]; if (x >= 0) T[o + x] = a * k; } } for (let x = 0; x < W; x++) { let a = 0; for (let y = -r; y < H; y++) { if (y + r < H) a += T[(y + r) * W + x]; if (y - r - 1 >= 0) a -= T[(y - r - 1) * W + x]; if (y >= 0) O[y * W + x] = a * k; } } return O; };
    const E = blur(A, 2), ym = (yb + yt) / 2;
    for (let q = 0; q < n; q++) { const k = q * 4, e = 1 - 0.3 * 4 * E[q] * (1 - E[q]), j = (q / W) | 0;
      if (A[q]) { const g = 0.96 + 0.05 * ((j - yb) / Math.max(1, yt - yb)); d[k] = REST[0] * g * e; d[k + 1] = REST[1] * g * e; d[k + 2] = REST[2] * g * e; }
      else if (M[q]) { const c = j > ym ? [232, 224, 203] : [222, 195, 142]; d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; }
      else if (e < 0.999) { d[k] *= e; d[k + 1] *= e; d[k + 2] *= e; } }
    map.needsUpdate = true; const rm = h.parts.restoration.material; rm.color.setRGB(REST[0] / 255, REST[1] / 255, REST[2] / 255, THREE.SRGBColorSpace); rm.clearcoat = 0.4; rm.roughness = 0.4; cap.position.z += 0.02; };
  // a flat copy of a tooth's cut face in one colour (its outline, scaled): crypt wall, follicle space, soft-tissue hood
  const outline = (h, hex, k, z, o = {}) => { const cap = h.parts.cap, src = cap.material.map.image, n = src.width * src.height, d = new Uint8Array(n * 4), c = new THREE.Color(hex).convertLinearToSRGB(); for (let i = 0; i < n; i++) { d[i * 4] = c.r * 255; d[i * 4 + 1] = c.g * 255; d[i * 4 + 2] = c.b * 255; d[i * 4 + 3] = src.data[i * 4 + 3]; }
    const tx = new THREE.DataTexture(d, src.width, src.height, THREE.RGBAFormat); tx.colorSpace = THREE.SRGBColorSpace; tx.magFilter = tx.minFilter = THREE.LinearFilter; tx.needsUpdate = true;
    const m = new THREE.Mesh(cap.geometry, new THREE.MeshPhysicalMaterial({ map: tx, alphaTest: 0.5, roughness: 0.5, clearcoat: 0.4, clearcoatRoughness: 0.3, envMapIntensity: 0.7, ...o })); cap.geometry.computeBoundingBox(); const bb = cap.geometry.boundingBox, cx = (bb.min.x + bb.max.x) / 2, cy = (bb.min.y + bb.max.y) / 2 + 1.5;
    m.scale.set(k, k, 1); m.position.set(cx * (1 - k), cy * (1 - k), z); h.group.add(m); return m; };
  // open spaces of a cut tooth (access, chamber, empty canals) read as dark and matte: a shaded plane just behind the cut face
  const darkBack = (h, yTop) => { const cv = new OffscreenCanvas(8, 256), x = cv.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#6A4E36'); g.addColorStop(0.3, '#3E2B1D'); g.addColorStop(0.7, '#21160F'); g.addColorStop(1, '#150E09'); x.fillStyle = g; x.fillRect(0, 0, 8, 256); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const z = (h.dims.cutZ || 0) - 0.75, m = new THREE.Mesh(new THREE.PlaneGeometry(4.5, yTop - 1.3 + 2), new THREE.MeshBasicMaterial({ map: tx })); m.position.set(0, (yTop - 1.3 - 2) / 2, z); const lo = new THREE.Mesh(new THREE.PlaneGeometry(12, 15), new THREE.MeshBasicMaterial({ color: '#1A110C' })); lo.position.set(0, -8.2, z - 0.01); h.group.add(m, lo); return m; };
  const pv = v => st.project(v.x, v.y, v.z);
  const tagIn = (ctx, x, y, dx, dy, str, p, color, size = 26) => { if (p <= 0 || kit.pass.cover) return; const w = measure(ctx, str, { size, weight: 800, fam: F.mono, track: 3 }) + size * 1.2; let bx = x + dx; if (dx < 0) bx = clamp(bx, 60 + w, 1020); else bx = clamp(bx, 60, 1020 - w); tag(ctx, x, y, bx - x, dy, str, p, color); };
  const enter = (ctx, t, t0, fn) => { const p = prog(t, t0, 0.45, ease.out3); if (p <= 0) return; ctx.save(); ctx.globalAlpha *= p; ctx.translate(0, (1 - p) * 24); fn(p); ctx.restore(); };
  const num = (ctx, s, x, y, t, t0, o = {}) => { const q = t - t0; if (q < 0) return; hud.numeral(ctx, s, x, y, q, { size: 120, color: C.ink, ...o }); };
  const clearHead = (ctx, two) => fadeTop(ctx, two ? 520 : 450, two ? 660 : 620);
  const clip = (ctx, x, y, w, h, fn) => { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); fn(); ctx.restore(); };
  const dot = (ctx, x, y, r, col, a = 1) => { ctx.globalAlpha = a; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
  // a boxed label (plate) with a coloured edge: text sits inside, sized to it
  const chip = (ctx, s, cx, y, col, o = {}) => { const size = o.size || 34, w = measure(ctx, s, { size, weight: 800, fam: F.display, track: -0.5 }) + size * 1.1, h = size * 1.65, x = clamp(cx - w / 2, 60, 1020 - w); rrect(ctx, x, y, w, h, 10, { fill: rgba('#0A1020', 0.92), stroke: rgba(col, 0.9), lw: 2.5 }); text(ctx, s, x + w / 2, y + h * 0.69, { size, weight: 800, fam: F.display, color: o.ink || col, align: 'center', track: -0.5, glow: o.glow ?? 8 }); return w; };
  const polish = (jaw, list) => {
    const fm = jaw.face.material; fm.clearcoat = 0.6; fm.clearcoatRoughness = 0.2; fm.envMapIntensity = 0.85; fm.color.setScalar(0.8);
    for (const h of list) {
      const cm = h.parts.cap.material; cm.clearcoat = 0.65; cm.clearcoatRoughness = 0.14; cm.envMapIntensity = 0.85; cm.color.setScalar(0.9);
      for (const k of Object.keys(h.parts)) if (/^wall/.test(k) && h.parts[k]?.material && h.empty) { const m = h.parts[k].material; m.color.set('#2E2118'); m.roughness = 0.95; m.clearcoat = 0; m.envMapIntensity = 0.2; }
      restore(h);
    }
  };
  // patients as beads: n beads in rows inside a box, reading order; lit(i) -> colour or null
  const beads = (ctx, x, y, cols, pitch, n, r, colFn, a = 1) => { ctx.save(); for (let i = 0; i < n; i++) { const c = colFn(i); if (!c) continue; dot(ctx, x + (i % cols + 0.5) * pitch, y + (Math.floor(i / cols) + 0.5) * pitch, r, c[0], a * c[1]); } ctx.restore(); };

  // ══════════════════════════════════════════════════════════════ world: the root-filled lower molar
  const mkMolar = (name, topt, jopt = {}) => lazy(() => {
    const rig = st.rig(name);
    const tooth = teeth.mandMolar(rig, { view: 'cut', capRes: 80, ...topt });
    tooth.empty = topt.canals === 'shaped';
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: 17.5, pad: 13, pxmm: 56, teeth: tissue.row([{ ext: tooth }], { center: 0 }), ...jopt });
    if (tooth.empty) darkBack(tooth, tooth.pt('top').y);
    polish(jaw, [tooth]);
    const L = [0, 1].map(r => [tissue.lesion(rig, jaw, { tooth: 0, root: r, size: 0, style: 'void', color: '#D03A40', soft: 0.5 }), tissue.lesion(rig, jaw, { tooth: 0, root: r, size: 0, style: 'void', color: '#3A0C12', soft: 0.4 })]);
    const set = (s = {}) => { const z = s.lesion ?? 1.0; L.forEach(([a, b]) => { a.update({ size: z > 0 ? z + 0.4 : 0 }); b.update({ size: z * 0.8 }); }); };
    const top = tooth.pt('top'), apM = tooth.pt('apexM'), apD = tooth.pt('apexD'), cej = tooth.pt('cej');
    return { rig, tooth, jaw, set, top, apM, apD, cej, H: top.y - Math.min(apM.y, apD.y) };
  });
  const Mw = mkMolar('hero', { canals: 'filled', fill: { short: 0.7 } });
  // aim so the molar's crown top lands on pixel (sx, yTop) and it is hpx tall
  const aimT = (W, sx, yTop, hpx, o) => { const ppm = hpx / W.H; st.aim(W.top.x, W.top.y, sx, yTop, ppm, o); return ppm; };
  const tipGlow = (ctx, W, a, r = 150) => { if (a <= 0) return; for (const v of [W.apM, W.apD]) { const p = pv(v); glow(ctx, p[0], p[1] + 4, r, '#FF3B3B', a); glow(ctx, p[0], p[1] + 4, r * 0.4, '#FF8A6A', a * 0.8); } };
  const iconMolar = (ctx, W, t, cx, yTop, hpx, s, ga, hw, o = {}) => layer(ctx, c2 => { aimT(W, cx, yTop, hpx, { az: 0.12 * Math.sin(t * 0.8) + (o.az || 0), el: 0.03 }); drawMolar(c2, W, t, s); feather(c2, cx - hw, cx + hw, o.soft || 70); eraseBelow(c2, yTop + hpx * 1.02, yTop + hpx * 1.12); if (o.top) fadeTop(c2, o.top[0], o.top[1]); tipGlow(c2, W, ga, hpx * 0.2); }, o.a ?? 1);
  const drawMolar = (ctx, W, t, s, o = {}) => st.draw(ctx, W.rig, t, () => W.set(s), { ...JL(t), bloom: 0.18, ...o });

  // ══════════════════════════════════════════════════════════════ world: the medicines (pooled, placed by frame pixel)
  const PP = 20;
  const Pw = lazy(() => {
    const rig = st.rig('pills'), pool = {}, live = [];
    const make = {
      tab: () => tools.tablet(null, { parent: new THREE.Group(), d: 9, h: 3.8, color: '#E3A02A', coated: true, score: false }),
      plc: () => tools.tablet(null, { parent: new THREE.Group(), d: 9, h: 3.6, color: '#F2F0EA', score: false }),
      cap: () => tools.capsule(null, { parent: new THREE.Group(), len: 17, d: 6.2, colorA: '#2463D8', colorB: '#7FB2F5' }),
      cplt: () => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.CapsuleGeometry(3.3, 9.4, 16, 40), new THREE.MeshPhysicalMaterial({ color: '#EFE2BD', roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.5 })); m.scale.z = 0.62; g.add(m);
        const sc = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.28, 0.5), new THREE.MeshStandardMaterial({ color: '#B9A77C', roughness: 0.9 })); sc.position.z = 1.86; g.add(sc); const p = new THREE.Group(); p.add(g); return { group: g }; },
      bottle: () => { const g = new THREE.Group(), in_ = new THREE.Group(), r = 14, h = 30; g.add(in_); in_.position.y = -19.5;
        const amber = new THREE.MeshPhysicalMaterial({ color: '#E08A1E', transparent: true, opacity: 0.34, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.08, depthWrite: false, envMapIntensity: 1.3 });
        const back = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 64, 1, true), new THREE.MeshPhysicalMaterial({ color: '#7A3E08', transparent: true, opacity: 0.55, roughness: 0.4, side: THREE.BackSide, depthWrite: false })); back.position.y = h / 2; back.renderOrder = 1;
        const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 64, 1, false), amber); body.position.y = h / 2; body.renderOrder = 3;
        const floor = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.96, 1.2, 64), new THREE.MeshPhysicalMaterial({ color: '#8A4A0C', roughness: 0.3, clearcoat: 0.8 })); floor.position.y = 0.4;
        const neck = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.86, r, 1.6, 64), new THREE.MeshPhysicalMaterial({ color: '#B8680F', roughness: 0.25, clearcoat: 0.8 })); neck.position.y = h + 0.8;
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.05, r * 1.05, 8.5, 64), new THREE.MeshPhysicalMaterial({ color: '#F2F2EF', roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.4 })); cap.position.y = h + 5.4;
        const top = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.98, r * 1.05, 0.8, 64), cap.material); top.position.y = h + 10;
        in_.add(back, floor, body, neck, cap, top);
        const c = tools.capsule(null, { parent: in_, len: 19, d: 7.4, colorA: '#2463D8', colorB: '#7FB2F5', pos: [0.5, 6.6, 1.5], rot: [0.25, 0.5, 1.2] }); c.group.traverse(o => { if (o.material) { o.material = o.material.clone(); o.material.emissive = new THREE.Color('#12348A'); o.material.emissiveIntensity = 0.95; } });
        return { group: g }; },
    };
    const get = (k, i) => { const a = (pool[k] ??= []); while (a.length <= i) { let g; if (a.length === 0) g = make[k]().group; else g = a[0].children[0].clone(); const hold = new THREE.Group(); if (g.parent) g.parent.remove(g); hold.add(g); rig.add(hold); a.push(hold); live.push(hold); } return a[i]; };
    const set = items => { for (const h of live) h.visible = false; const n = {};
      for (const it of items) { if (!it || (it.a ?? 1) <= 0.01) continue; const i = (n[it.k] = (n[it.k] ?? -1) + 1), h = get(it.k, i), s = (it.s / PP) * (0.4 + 0.6 * (it.a ?? 1)); h.visible = true; h.position.set((it.x - 540) / PP, (960 - it.y) / PP, it.z || 0); h.scale.setScalar(s); const r = it.rot || FACE[it.k]; h.rotation.set(r[0], r[1], r[2]); } };
    return { rig, set };
  });
  const FACE = { tab: [1.2, 0, 0.25], plc: [1.2, 0, -0.2], cap: [0.15, 0.3, 1.2], cplt: [0.25, 0.2, 0.5], bottle: [0.1, -0.3, 0] };
  const pills = (ctx, t, items, o = {}) => { const P = Pw(); st.aim(0, 0, 540, 960, PP, { az: 0, el: 0 }); st.draw(ctx, P.rig, t, () => P.set(items), { ...TL, exposure: 0.82, envIntensity: 0.8, key: 0.7, rim: 1.4, envAngle: 0.6 + 0.5 * Math.sin(t * 0.8), bloom: 0.22, ...o }); };
  // a little life: slow rock about the picture axis
  const rock = (k, t, ph = 0, amp = 0.12) => { const r = FACE[k]; return [r[0] + 0.06 * Math.sin(t * 1.3 + ph), r[1] + amp * Math.sin(t * 0.9 + ph * 2), r[2] + amp * 0.6 * Math.sin(t * 1.1 + ph)]; };

  const T = Object.fromEntries(beats.map(b => [b.id, b.t0]));
  const scenes = [];

  // ---- b1: the molar fills the stage, root tips glowing; gold tablet left, blue capsule right; on "match" both settle on one gold line
  {
    const tM = at('b1', 'match') - 0.1, tR = at('b1', 'root') - 0.06, tO = at('b1', 'opioid') - 0.08;
    scenes.push({
      id: 'hook', t0: 0, t1: T.b2 + 0.25, accent: '#2A5FD0', fadeIn: 0,
      draw(ctx, t) {
        const W = Mw(), z = inv(0, this.t1, t), cov = kit.pass.cover;
        aimT(W, 540, lerp(600, 585, z), lerp(690, 712, z), { az: 0.1 * Math.sin(t * 0.7), el: 0.03 });
        drawMolar(ctx, W, t, { lesion: 1.0 });
        clearHead(ctx); eraseBelow(ctx, 1290, 1340);
        const fl = 0.5 + 0.12 * Math.sin(t * 5) + 0.5 * Math.exp(-Math.max(0, t - tR) * 1.6) * (t > tR ? 1 : 0);
        tipGlow(ctx, W, fl * 0.5, 150 + 60 * (t > tR ? Math.exp(-(t - tR) * 1.6) : 0));
        const s = ease.outBack(inv(tM, tM + 0.5, t), 1.4), LY = 840;
        const yA = lerp(770, LY - 92, s) + (1 - s) * 14 * Math.sin(t * 2.6), yB = lerp(905, LY - 70, s) + (1 - s) * 14 * Math.sin(t * 2.2 + 2);
        const lp = prog(t, tM, 0.4, ease.out3);
        if (lp > 0) { line(ctx, 540 - 470 * lp, LY, 540 + 470 * lp, LY, { color: GOLD, width: 5, glow: 16, alpha: 0.95 }); }
        pills(ctx, t, [{ k: 'tab', x: 176, y: yA, s: 21, rot: rock('tab', t, 0) }, { k: 'cap', x: 880, y: yB, s: 16, rot: rock('cap', t, 1) }]);
        if (!cov) { chip(ctx, 'Ibuprofen', 176, LY + 26, GOLD, { size: 38 }); ctx.save(); ctx.globalAlpha = prog(t, tO - 0.05, 0.3); chip(ctx, 'Opioid', 870, LY + 26, BLUE, { size: 38 }); ctx.restore(); }
      },
    });
  }

  // ---- b2: 100 root canal patients, ten rows of ten; exactly 15 light up, each with a blue capsule
  {
    const P15 = [3, 8, 14, 21, 27, 30, 46, 49, 52, 58, 64, 71, 77, 83, 96], is15 = new Set(P15);
    const t17 = at('b2', '2017') - 0.08, p15 = at('b2', '15%') - 0.12, rx = at('b2', 'prescribed') - 0.1, rc = at('b2', 'root') - 0.1;
    const X0 = 62, Y0 = 652, PT = 64, RX = 736;
    scenes.push({
      id: 'habit', t0: T.b2 - 0.25, t1: T.b3 + 0.25, accent: '#2A5FD0',
      draw(ctx, t) {
        const W = Mw();
        // the tooth, at the right, its bone fading out at both sides
        iconMolar(ctx, W, t, 880, 985, 285, { lesion: 0.9 }, 0.32 + 0.08 * Math.sin(t * 5), 150, { az: -0.1 });
        panel(ctx, X0 - 12, Y0 - 12, PT * 10 + 24, PT * 10 + 24, { accent: BLUE });
        const k = prog(t, p15, 0.5);
        beads(ctx, X0, Y0, 10, PT, 100, 19, i => { const on = is15.has(i), q = on ? clamp((t - p15) / 0.45 * 15 - P15.indexOf(i) + 1) : 0; return on ? [q > 0 ? '#1B2F5E' : '#8E98AC', 1] : ['#8E98AC', lerp(0.85, 0.22, k)]; });
        // a slow shimmer walks through the rows before the count lands (the 100 are being counted)
        if (t < p15) { const r = Math.floor(((t - this.t0) * 4) % 10); ctx.save(); rrect(ctx, X0, Y0 + r * PT + 2, PT * 10, PT - 4, 12, { fill: rgba('#FFFFFF', 0.07) }); ctx.restore(); }
        const items = P15.map((i, n) => { const q = ease.outBack(clamp((t - p15) / 0.45 * 15 - n)); return { k: 'cap', x: X0 + (i % 10 + 0.5) * PT, y: Y0 + (Math.floor(i / 10) + 0.5) * PT, s: 3.7, a: q, rot: [0.15, 0.3 + 0.5 * Math.sin(t * 1.2 + n), 0.9 + 0.15 * Math.sin(t * 1.5 + n * 2)] }; });
        if (t > p15) { for (const it of items) glow(ctx, it.x, it.y, 52, BLUE, 0.32 * it.a); pills(ctx, t, items, { bloom: 0.3 }); }
        mono(ctx, '100 ROOT CANAL PATIENTS', X0, Y0 - 30, { size: 30, color: C.mute, alpha: prog(t, this.t0 + 0.2, 0.4) });
        // right column
        enter(ctx, t, t17, () => { rrect(ctx, RX, 600, 150, 56, 10, { fill: rgba(GOLD, 0.14), stroke: rgba(GOLD, 0.8), lw: 2 }); text(ctx, '2017', RX + 75, 641, { size: 38, weight: 800, fam: F.mono, color: GOLD, align: 'center', track: 2 }); mono(ctx, 'US DATA', RX + 2, 702, { size: 30, track: 2 }); });
        num(ctx, '15%', RX - 6, 836, t, p15, { size: 138, color: BLUE });
        enter(ctx, t, rx, () => { disp(ctx, 'prescribed', RX, 898, { size: 46 }); disp(ctx, 'an opioid', RX, 950, { size: 46, color: BLUE }); });
      },
    });
  }

  const WIS = [12.9, -6.6, 0.98];
  // ══════════════════════════════════════════════════════════════ world: impacted wisdom tooth against the second molar (b3)
  const Ww = lazy(() => {
    const rig = st.rig('wisdom');
    const m2 = teeth.mandMolar(rig, { view: 'cut', capRes: 64 });
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: 21, pad: 9, x1: 34, pxmm: 46, teeth: tissue.row([{ ext: m2 }], { center: 0 }) });
    polish(jaw, [m2]);
    const m3 = teeth.mandMolar(rig, { view: 'cut', capRes: 64, scale: 0.94 });
    { const cm = m3.parts.cap.material; cm.clearcoat = 0.65; cm.clearcoatRoughness = 0.14; cm.envMapIntensity = 0.85; cm.color.setScalar(0.9); if (m3.parts.body) m3.parts.body.visible = false; }
    const hold = new THREE.Group(); jaw.group.add(hold); hold.add(m3.group); const cz = m3.dims.cutZ || 0; m3.group.position.set(0, 0, -cz * 0.94 + 0.2);
    hold.position.set(WIS[0], WIS[1], 0); hold.rotation.z = WIS[2];
    // buried in the jaw: soft tissue passing over the crown, a thin cortical crypt wall and the dark follicle space round the tooth
    const clipY = new THREE.Plane(new THREE.Vector3(0, 1, 0), 1.75);
    const hood = outline(m3, C.gingiva, 1.22, -0.15, { roughness: 0.45, clearcoat: 0.5, clippingPlanes: [clipY, new THREE.Plane(new THREE.Vector3(1, 0, 0), -5.0)] });
    outline(m3, '#EFE3C6', 1.085, -0.11, { clippingPlanes: [new THREE.Plane(new THREE.Vector3(0, -1, 0), -1.75)] }); outline(m3, '#6A3230', 1.04, -0.06, { roughness: 0.9, clearcoat: 0 });
    const P = (lx, ly) => { hold.updateWorldMatrix(true, false); return new THREE.Vector3(lx, ly, 0.5).applyMatrix4(hold.matrixWorld); };
    return { rig, jaw, m2, m3, crown: () => P(0, 4.5), root: () => P(0, -7) };
  });
  // whole lower molar, as an icon for "wisdom tooth"
  const Xw = lazy(() => { const rig = st.rig('wis1'); const h = teeth.mandMolar(rig, { view: 'whole' }); return { rig, h, top: h.pt('top'), cej: h.pt('cej') }; });
  const wisIcon = (ctx, t, sx, sy, ppm) => { const X = Xw(); st.aim(X.cej.x, X.cej.y - 3, sx, sy, ppm, { az: 0.5 * Math.sin(t * 0.9), el: 0.12 }); st.draw(ctx, X.rig, t, null, { ...TL, exposure: 0.74, key: 0.6, rim: 1.5, bloom: 0.2 }); };

  // ---- b3a: the impacted third molar
  const g18 = at('b3', '1,800') - 0.5;
  {
    const a3 = at('b3', '2025') - 0.1, rz = at('b3', 'randomized') - 0.1;
    scenes.push({
      id: 'wisdom', t0: T.b3 - 0.25, t1: g18 + 0.3, accent: '#2A5FD0',
      draw(ctx, t) {
        const W = Ww(), z = inv(this.t0, this.t1, t);
        st.aim(lerp(8.2, 9.4, z), -5.6, 540, 965, lerp(31, 36, z), { az: 0.08 * Math.sin(t * 0.9), el: 0.03 });
        st.draw(ctx, W.rig, t, null, { ...JL(t, { exposure: 0.76 }), bloom: 0.18 });
        clearHead(ctx); eraseBelow(ctx, 1285, 1335);
        const c = pv(W.crown());
        enter(ctx, t, rz + 0.3, () => { line(ctx, c[0] + 80, c[1] + 120, c[0] + 80, 1196, { color: GOLD, width: 3 }); ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(c[0] + 80, c[1] + 120, 8, 0, TAU); ctx.fill(); chip(ctx, 'Impacted wisdom tooth', c[0] + 80, 1196, GOLD, { size: 38, ink: C.ink }); });
        enter(ctx, t, a3, () => chip(ctx, '2025 randomized trial', 330, 600, GOLD, { size: 40, ink: C.ink }));
      },
    });
  }
  // ---- b3b: 1,815 patients, two halves, the drugs on their words, "No better for pain"
  const DOTP = 9, DCOL = 44;
  const crowd = (ctx, x, y, n, t, t0, dur, col, a = 1, pitch = DOTP, cols = DCOL) => { const k = clamp((t - t0) / dur); beads(ctx, x, y, cols, pitch, Math.round(n * k), pitch * 0.36, () => [col, 1], a); };
  {
    const n18 = at('b3', '1,800') - 0.1, w3 = at('b3', 'wisdom') - 0.08, a3 = at('b3', 'acetaminophen') - 0.1, e3 = at('b3', 'either') - 0.05, i3 = at('b3', 'ibuprofen') - 0.1, h3 = at('b3', 'hydrocodone') - 0.1, o3 = at('b3', 'opioid') - 0.1, n3 = at('b3', 'no') - 0.1;
    const LX = 60, RX = 502, PW = 428, PY = 936, PH = 282;
    scenes.push({
      id: 'trial', t0: g18, t1: T.b4 + 0.25, accent: '#2A5FD0',
      draw(ctx, t) {
        clip(ctx, 40, 560, 230, 190, () => wisIcon(ctx, t, 150, 650, 7.6));
        num(ctx, '1,815', 268, 708, t, n18, { size: 140 });
        enter(ctx, t, w3, () => { disp(ctx, 'wisdom tooth', 700, 652, { size: 44, color: GOLD }); disp(ctx, 'patients', 700, 704, { size: 44 }); });
        for (const [X, n, col, k] of [[LX, 909, GOLD, 0], [RX, 906, BLUE, 1]]) {
          const pa = prog(t, n18 + 0.15 + k * 0.1, 0.4); if (pa <= 0) continue;
          ctx.save(); ctx.globalAlpha = pa; panel(ctx, X, PY, PW, PH, { accent: col });
          crowd(ctx, X + 16, PY + 84, n, t, n18 + 0.3, 1.5, rgba(col, 0.9), pa);
          ctx.restore();
          num(ctx, String(n), X + 20, PY + 66, t, e3 + k * 0.25, { size: 64, color: col });
          if (t > e3 + k * 0.25) mono(ctx, 'PATIENTS', X + 150, PY + 62, { size: 30 });
        }
        // the drugs above each half, each pair centred over its own panel
        const pop = (t0) => ease.outBack(inv(t0, t0 + 0.35, t), 1.5), CL = LX + PW / 2, CR = RX + PW / 2, DY = 790;
        const it = [
          { k: 'cplt', x: CL - 96, y: DY, s: 7.2, a: pop(a3), rot: rock('cplt', t, 0) }, { k: 'cplt', x: CR - 96, y: DY, s: 7.2, a: pop(a3 + 0.15), rot: rock('cplt', t, 2) },
          { k: 'tab', x: CL + 96, y: DY, s: 9.8, a: pop(i3), rot: rock('tab', t, 1) }, { k: 'cap', x: CR + 96, y: DY, s: 7.4, a: pop(h3), rot: rock('cap', t, 3) },
        ];
        if (t > a3) pills(ctx, t, it);
        for (const [X, tp] of [[CL, i3], [CR, h3]]) if (t > tp) text(ctx, '+', X, DY + 20, { size: 60, weight: 700, fam: F.display, color: C.mute, align: 'center', alpha: prog(t, tp, 0.3) });
        enter(ctx, t, a3, () => { for (const X of [CL, CR]) disp(ctx, 'acetaminophen', X, 874, { size: 34, color: C.ink, align: 'center' }); });
        enter(ctx, t, i3, () => disp(ctx, '+ ibuprofen', CL, 916, { size: 34, color: GOLD, align: 'center', weight: 800 }));
        enter(ctx, t, h3, () => disp(ctx, '+ hydrocodone', CR, 916, { size: 34, color: BLUE, align: 'center', weight: 800 }));
        if (t > o3) { ctx.save(); ctx.globalAlpha = 0.9 * Math.exp(-(t - o3) * 1.5); rrect(ctx, RX - 4, PY - 4, PW + 8, PH + 8, 18, { stroke: BLUE, lw: 5 }); ctx.restore(); }
        enter(ctx, t, n3, () => { line(ctx, CL, PY + PH, CL, PY + PH + 40, { color: C.ink, width: 3 }); line(ctx, CR, PY + PH, CR, PY + PH + 40, { color: C.ink, width: 3 }); line(ctx, CL, PY + PH + 40, CR, PY + PH + 40, { color: C.ink, width: 3 });
          const w = 470; rrect(ctx, 495 - w / 2, PY + PH + 8, w, 76, 12, { fill: '#0A1020', stroke: C.ink, lw: 3 }); text(ctx, 'No better for pain', 495, PY + PH + 62, { size: 46, weight: 800, fam: F.display, color: C.ink, align: 'center', track: -1, glow: 10 }); });
      },
    });
  }

  // ---- b4a: the same patients at one scale: 1,815 beside 347, and the 2020 review's 11 trials as an empty outline
  const w4 = at('b4', 'two') - 0.34;
  {
    const rc = at('b4', 'root') - 0.05, e4 = at('b4', 'evidence') - 0.1, n4 = at('b4', 'thinner') - 0.12, PT = 11;
    scenes.push({
      id: 'thin', t0: T.b4 - 0.25, t1: w4 + 0.3, accent: '#2A5FD0', cut: true,
      draw(ctx, t) {
        clip(ctx, 40, 560, 230, 190, () => wisIcon(ctx, t, 150, 650, 7.6));
        hud.numeral(ctx, '1,815', 268, 708, 9, { size: 140, color: C.ink });
        const LY = 740;
        panel(ctx, 60, LY, 500, 566, { accent: GOLD });
        mono(ctx, 'WISDOM TOOTH TRIAL', 84, LY + 56, { size: 30, color: GOLD, track: 2 });
        beads(ctx, 84, LY + 76, 42, PT, 1815, 4, () => [rgba(GOLD, 0.85), 1]);
        enter(ctx, t, rc, () => {
          panel(ctx, 580, LY, 350, 352, { accent: BLUE });
          hud.numeral(ctx, '347', 600, LY + 118, t - rc, { size: 112, color: C.ink });
          mono(ctx, 'ROOT CANAL', 604, LY + 162, { size: 30, color: BLUE, track: 2 }); mono(ctx, '5 TRIALS · 2026', 604, LY + 200, { size: 30, color: C.mute, track: 1 });
          crowd(ctx, 604, LY + 216, 347, t, rc + 0.1, 0.6, rgba(BLUE, 0.95), 1, PT, 28);
        });
        enter(ctx, t, e4, () => { ctx.save(); ctx.setLineDash([12, 10]); rrect(ctx, 580, 1108, 350, 198, 16, { stroke: rgba(C.ink, 0.6), lw: 3 }); ctx.restore(); mono(ctx, '2020 REVIEW', 604, 1150, { size: 30, color: C.ink, track: 2 }); text(ctx, '11', 604, 1250, { size: 110, weight: 800, fam: F.display, color: C.ink, track: -3 }); disp(ctx, 'trials', 730, 1250, { size: 44 }); mono(ctx, 'NO TOTAL SHOWN', 604, 1290, { size: 30, color: C.mute, track: 1 }); });
        if (t > n4) { ctx.save(); ctx.globalAlpha = Math.exp(-(t - n4) * 1.3); rrect(ctx, 576, LY - 4, 358, 360, 18, { stroke: BLUE, lw: 5 }); ctx.restore(); }
      },
    });
  }

  // ---- b4b + b5: the two reviews side by side. Under each drug a root-filled molar: red at the root tips = pain, glow out = less pain
  const Tw = lazy(() => { const rig = st.rig('tooth1'); const h = teeth.mandMolar(rig, { view: 'cut', capRes: 44, canals: 'filled', fill: { short: 0.7 } }); const cm = h.parts.cap.material; cm.clearcoat = 0.65; cm.clearcoatRoughness = 0.14; cm.envMapIntensity = 0.85; cm.color.setScalar(0.92); restore(h);
    const top = h.pt('top'), apM = h.pt('apexM'), apD = h.pt('apexD'); return { rig, h, top, apM, apD, H: top.y - Math.min(apM.y, apD.y) }; });
  {
    const f4 = at('b4', 'favor') - 0.1, p4 = at('b4', 'placebo') - 0.12, v4 = at('b4', 'over') - 0.1, o5 = at('b5', 'opioids') - 0.12, u5 = at('b5', 'one') - 0.1, c5 = at('b5', 'no') - 0.1, h5 = at('b5', 'other') - 0.16, r5 = at('b5', 'tramadol') - 0.1, g5 = at('b5', 'helped') - 0.1;
    const PW = 428, PY = 590, PH = 734, REV = [{ x: 60, yr: '2020', n: 11 }, { x: 502, yr: '2026', n: 5 }], TEAL = C.teal, TH = 178, TY = PY + 428;
    const state = (ctx, s, cx, y, col, pulse) => { if (pulse) glow(ctx, cx, y + 24, 66, col, 0.25 * pulse); chip(ctx, s, cx, y, col, { size: 30 }); };
    scenes.push({
      id: 'reviews', t0: w4, t1: T.b6 + 0.25, accent: '#1FA89C',
      draw(ctx, t) {
        const op = prog(t, o5, 0.35), items = [], pulse = 0.6 + 0.4 * Math.sin(t * 6), T0 = this.t0, Wt = Tw();
        // one render of the molar per frame, used under all four drugs
        const tcv = new OffscreenCanvas(OW, 1920), tc = tcv.getContext('2d'), ppm = TH / Wt.H; st.aim(Wt.top.x, Wt.top.y, 540, 800, ppm, { az: 0.16 * Math.sin(t * 0.9), el: 0.03 }); st.draw(tc, Wt.rig, t, null, { ...JL(t, { exposure: 0.78 }), bloom: 0.2 });
        const aps = [pv(Wt.apM), pv(Wt.apD)];
        const toothAt = (cx, a, hurt) => { ctx.save(); ctx.globalAlpha = a; ctx.drawImage(tcv, 540 - 80, 790, 160, TH + 26, cx - 80, TY - 10, 160, TH + 26); ctx.restore(); if (hurt > 0.01) for (const p of aps) { glow(ctx, cx + p[0] - 540, TY + p[1] - 800 + 2, 46, '#FF3B3B', 0.75 * hurt * a); glow(ctx, cx + p[0] - 540, TY + p[1] - 800 + 2, 18, '#FF9A7A', 0.7 * hurt * a); } };
        REV.forEach((R, k) => {
          const X = R.x, tin = T0 + k * 0.22, act = k === 0 ? sw(t, u5, h5, 0.3) : sw(t, h5, T.b6 + 1, 0.3), dimA = k === 0 ? 1 - 0.68 * sw(t, h5, T.b6 + 1, 0.35) : 1 - 0.68 * sw(t, u5, h5, 0.35), col = k ? TEAL : GOLD;
          ctx.save(); ctx.globalAlpha = prog(t, tin, 0.35) * dimA;
          panel(ctx, X, PY, PW, PH, { accent: col });
          if (act > 0) { ctx.save(); ctx.globalAlpha *= act; rrect(ctx, X - 3, PY - 3, PW + 6, PH + 6, 18, { stroke: col, lw: 4 }); glow(ctx, X + PW / 2, PY + 20, 300, col, 0.16); ctx.restore(); }
          mono(ctx, R.yr + ' REVIEW', X + 24, PY + 54, { size: 30, color: col, track: 2 });
          if (t > tin + 0.1) { hud.numeral(ctx, String(R.n), X + 22, PY + 170, t - tin - 0.1, { size: 114 }); disp(ctx, 'trials', X + 26, PY + 214, { size: 38, color: C.mute }); }
          // each trial: a tile of four patients, two and two, split by a gold line
          for (let i = 0; i < R.n; i++) { const q = prog(t, tin + 0.16 + i * 0.03, 0.25, ease.outBack); if (q <= 0) continue; const tx = X + 196 + (i % 4) * 54, ty = PY + 76 + Math.floor(i / 4) * 54; ctx.save(); ctx.globalAlpha *= clamp(q);
            rrect(ctx, tx, ty, 48, 48, 8, { fill: rgba('#1A2440', 0.95), stroke: rgba(C.ink, 0.25), lw: 1.5 }); for (const [dx, dy] of [[13, 14], [13, 34], [35, 14], [35, 34]]) dot(ctx, tx + dx, ty + dy, 6, dx < 24 ? (op > 0.5 ? BLUE : GOLD) : '#C9CCD4', ctx.globalAlpha); line(ctx, tx + 24, ty + 5, tx + 24, ty + 43, { color: GOLD, width: 2.5 }); ctx.restore(); }
          line(ctx, X + 24, PY + 252, X + PW - 24, PY + 252, { color: rgba(C.ink, 0.14), width: 2 });
          ctx.restore();
          // the two arms: drug left, placebo right; under each, its patient's tooth
          const dx = X + 112, px = X + 316, py = PY + 322;
          const tab = ease.outBack(inv(f4 + k * 0.06, f4 + 0.35 + k * 0.06, t), 1.5) * (1 - op), cap = ease.outBack(inv(o5 + k * 0.06, o5 + 0.4 + k * 0.06, t), 1.5), pl = ease.outBack(inv(v4, v4 + 0.35, t), 1.5);
          items.push({ k: 'tab', x: dx, y: py, s: 14.5, a: tab * (dimA < 0.9 ? 0.8 : 1), rot: rock('tab', t, k) }, { k: 'cap', x: dx, y: py, s: 9.6, a: cap * (dimA < 0.9 ? 0.8 : 1), rot: rock('cap', t, k + 2) }, { k: 'plc', x: px, y: py, s: 14.5, a: pl * (dimA < 0.9 ? 0.8 : 1), rot: rock('plc', t, k + 4) });
          // pain per arm: 1 = root tips glow, 0 = eased
          const tA = prog(t, tin + 0.4, 0.4) * dimA;
          let hd = 1, hp = 1, eased = false, tEase = 0;
          if (t >= p4 && t < o5) { eased = true; tEase = p4; hd = 1 - prog(t, p4, 0.5) + prog(t, o5 - 0.25, 0.25); }
          if (k === 1 && t >= g5) { eased = true; tEase = g5; hd = 1 - prog(t, g5, 0.5); }
          if (tA > 0) { toothAt(dx, tA, hd * (0.8 + 0.2 * pulse)); toothAt(px, tA, hp * (0.8 + 0.2 * pulse)); }
          ctx.save(); ctx.globalAlpha = dimA;
          const dn = k === 1 && t > r5 ? 'TRAMADOL' : op > 0.5 ? 'OPIOID' : 'NSAID';
          if (t > f4 + 0.15) mono(ctx, dn, dx, py + 92, { size: 30, align: 'center', color: op > 0.5 ? BLUE : GOLD, track: 2 });
          if (t > v4 + 0.15) mono(ctx, 'PLACEBO', px, py + 92, { size: 30, align: 'center', color: C.ink, track: 2 });
          if (t > f4) text(ctx, 'vs', X + PW / 2, py + 12, { size: 34, weight: 700, fam: F.display, color: C.mute, align: 'center', alpha: prog(t, f4, 0.3) });
          // what each arm reports
          const sy = PY + 614;
          if (t > p4) { state(ctx, 'pain', px, sy, C.red, pulse); if (eased) state(ctx, 'less pain', dx, sy, TEAL, Math.exp(-(t - tEase) * 2) * 2); else state(ctx, 'pain', dx, sy, C.red, pulse); }
          if (k === 0) enter(ctx, t, c5, () => { rrect(ctx, X + 20, sy + 58, PW - 40, 56, 10, { fill: rgba(C.ink, 0.1), stroke: rgba(C.ink, 0.85), lw: 2.5 }); text(ctx, 'no clear benefit', X + PW / 2, sy + 98, { size: 36, weight: 800, fam: F.display, color: C.ink, align: 'center', track: -0.5 }); });
          else enter(ctx, t, g5 + 0.15, () => { rrect(ctx, X + 20, sy + 58, PW - 40, 56, 10, { fill: rgba(TEAL, 0.12), stroke: rgba(TEAL, 0.9), lw: 2.5 }); text(ctx, 'at 12 hours', X + PW / 2, sy + 98, { size: 36, weight: 800, fam: F.display, color: TEAL, align: 'center', track: -0.5 }); });
          ctx.restore();
        });
        pills(ctx, t, items);
      },
    });
  }

  // ══════════════════════════════════════════════════════════════ world: one jaw, three sites (b6)
  const J3 = lazy(() => {
    const rig = st.rig('jaw3');
    const tc = teeth.mandMolar(rig, { view: 'cut', caries: { at: 'occlusal', size: 3.4, cavity: true }, pulp: 'inflamed' });
    const tf = teeth.mandMolar(rig, { view: 'cut', canals: 'filled', fill: { short: 0.7 } });
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: 17.5, pad: 8, teeth: tissue.row([{ kind: 'molar', standin: false }, { ext: tc }, { ext: tf }], { center: 1 }) });
    polish(jaw, [tc, tf]);
    // the pulp under the caries: inflamed, but not glossy candy red
    for (const k of Object.keys(tc.parts)) if (/^pulp/.test(k) && tc.parts[k]?.material) { const m = tc.parts[k].material; m.color.set('#B4404C'); m.roughness = 0.62; m.clearcoat = 0.12; m.envMapIntensity = 0.5; }
    // the open cavity: brown-black softened dentin from the occlusal opening down to the pulp horn (covers the kit's pale plug)
    { const c = tc.pt('caries'), ch = tc.pt('chamber'), cv = new OffscreenCanvas(256, 256), x = cv.getContext('2d'), g = x.createRadialGradient(128, 110, 8, 128, 128, 126); g.addColorStop(0, 'rgba(18,9,5,1)'); g.addColorStop(0.5, 'rgba(38,20,10,0.98)'); g.addColorStop(0.8, 'rgba(92,52,22,0.75)'); g.addColorStop(1, 'rgba(120,74,30,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const R = mulberry32(11), sh = new THREE.Shape(), N = 40, yT = c.y + 0.55, yB = ch.y + 1.25, pts = [];
      for (let i = 0; i <= N; i++) { const a = (i / N) * TAU, cs = Math.cos(a), sn = Math.sin(a), up = sn > 0 ? 1 : 0; const rx = (up ? 1.35 : 2.25) * (0.9 + 0.2 * R()), ry = up ? (yT - (yT + yB) / 2) + 0.35 : ((yT + yB) / 2 - yB); pts.push([c.x + cs * rx * (1 - 0.25 * up * sn), (yT + yB) / 2 - 0.35 + sn * ry * (0.92 + 0.14 * R())]); }
      sh.moveTo(pts[0][0], pts[0][1]); for (const q of pts) sh.lineTo(q[0], q[1]); const geo = new THREE.ShapeGeometry(sh); geo.computeBoundingBox(); const bb = geo.boundingBox, P = geo.attributes.position, uv = []; for (let i = 0; i < P.count; i++) uv.push((P.getX(i) - bb.min.x) / (bb.max.x - bb.min.x), (P.getY(i) - bb.min.y) / (bb.max.y - bb.min.y)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false })); m.position.z = (tc.dims.cutZ || 0) + 0.05; m.renderOrder = 6; tc.group.add(m); }
    const sx = jaw.tooth[0].x ?? -10.6;
    // the empty socket: dark and matte to its apices
    const cv = new OffscreenCanvas(64, 512), x = cv.getContext('2d'); let gr = x.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#3A1518'); gr.addColorStop(0.5, '#1E0A0D'); gr.addColorStop(1, '#100507'); x.fillStyle = gr; x.fillRect(0, 0, 64, 512);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const back = new THREE.Mesh(new THREE.PlaneGeometry(12.5, 17), new THREE.MeshBasicMaterial({ map: tx })); back.position.set(sx, -8.1, -1.6); jaw.group.add(back);
    // ONE clot filling the coronal two thirds: matte, dark red, slightly concave on top (the bone face in front shapes it to the socket)
    { const sh = new THREE.Shape(); sh.moveTo(-5.6, -0.9); sh.quadraticCurveTo(0, -3.4, 5.6, -0.9); sh.lineTo(5.6, -7.2); sh.quadraticCurveTo(2.9, -10.0, 0.5, -7.0); sh.lineTo(-0.5, -7.0); sh.quadraticCurveTo(-2.9, -10.0, -5.6, -7.2); sh.closePath();
      const bm = (() => { const c = new OffscreenCanvas(256, 256), q = c.getContext('2d'), r = mulberry32(8); q.fillStyle = '#808080'; q.fillRect(0, 0, 256, 256); for (let i = 0; i < 300; i++) { q.fillStyle = r() > 0.5 ? '#a0a0a0' : '#606060'; q.globalAlpha = 0.25; q.beginPath(); q.arc(r() * 256, r() * 256, 5 + r() * 16, 0, TAU); q.fill(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.12, 0.12); return t; })();
      const clot = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.9, bevelEnabled: true, bevelThickness: 0.45, bevelSize: 0.45, bevelSegments: 5, curveSegments: 24 }), new THREE.MeshPhysicalMaterial({ color: '#74131B', roughness: 0.66, clearcoat: 0, bumpMap: bm, bumpScale: 1.2, envMapIntensity: 0.5 })); clot.position.set(sx, 0, -1.5); jaw.group.add(clot); }
    const L = [0, 1].map(r => [tissue.lesion(rig, jaw, { tooth: 2, root: r, size: 0, style: 'void', color: '#D03A40', soft: 0.5 }), tissue.lesion(rig, jaw, { tooth: 2, root: r, size: 0, style: 'void', color: '#3A0C12', soft: 0.4 })]);
    const set = z => L.forEach(([a, b]) => { a.update({ size: z > 0 ? z + 0.4 : 0 }); b.update({ size: z * 0.8 }); });
    return { rig, jaw, tc, tf, set, sx, apM: tf.pt('apexM'), apD: tf.pt('apexD') };
  });
  {
    const g4 = at('b6', '2024') - 0.06, d4 = at('b6', 'ADA') - 0.06, a4 = at('b6', 'guideline') - 0.1, n6 = at('b6', 'nonopioids') - 0.12, f6 = at('b6', 'first') - 0.1, tD = at('b6', "doesn't") - 0.08, tRc = at('b6', 'root') - 0.14;
    scenes.push({
      id: 'guide', t0: T.b6 - 0.25, t1: T.b7 + 0.25, accent: '#B8862A',
      draw(ctx, t) {
        const W = J3(), z = inv(this.t0, this.t1, t), cx = W.tc.pt('cej').x, zo = ease.io2(inv(this.t0, a4 + 0.6, t));
        // a slow pan from the socket across the three sites while the plate is named, then a gentle push
        st.aim(cx + lerp(-2.2, 0, zo), 0, 540, 938, lerp(26.2, 24.2, zo) + 0.5 * z, { az: 0.05 * Math.sin(t * 0.8), el: 0.03 });
        st.draw(ctx, W.rig, t, () => W.set(1.0), { ...JL(t), bloom: 0.18 });
        fadeTop(ctx, 640, 730); eraseBelow(ctx, 1296, 1340);
        const fl = t > tRc ? 0.45 + 0.5 * Math.exp(-(t - tRc) * 1.3) + 0.1 * Math.sin(t * 5) : 0.3;
        for (const v of [W.apM, W.apD]) { const p = pv(v); glow(ctx, p[0], p[1] + 2, 90 + 50 * (fl - 0.3), '#FF3B3B', fl * 0.6); }
        const X = [pv({ x: W.sx, y: 0, z: 0 })[0], pv(W.tc.pt('top'))[0], clamp(pv(W.tf.pt('top'))[0], 0, 905)], TY = 698, PB = 684;
        // the guideline plate, wired to the two conditions it covers
        enter(ctx, t, g4, () => { panel(ctx, 60, 538, 640, 146, { accent: GOLD }); text(ctx, '2024 ADA guideline', 86, 600, { size: 46, weight: 800, fam: F.display, color: C.ink, track: -1.2 }); });
        const wire = (x, t0) => { const p = prog(t, t0, 0.35, ease.out3); if (p > 0) line(ctx, x, PB, x, lerp(PB, TY, p), { color: GOLD, width: 4, glow: 10 }); };
        wire(X[0], a4 + 0.25); wire(X[1], a4 + 0.4);
        const cov = prog(t, a4 + 0.25, 0.3);
        enter(ctx, t, g4 + 0.1, () => chip(ctx, 'Extraction', X[0], TY, cov > 0.5 ? GOLD : C.mute, { size: 34, ink: C.ink, glow: cov > 0.5 ? 8 : 0 }));
        enter(ctx, t, d4, () => chip(ctx, 'Toothache', X[1], TY, cov > 0.5 ? GOLD : C.mute, { size: 34, ink: C.ink, glow: cov > 0.5 ? 8 : 0 }));
        enter(ctx, t, a4, () => chip(ctx, 'Root canal', X[2], TY, t > tD ? C.red : C.mute, { size: 34, ink: C.ink, glow: 0 }));
        enter(ctx, t, n6, () => mono(ctx, 'NONOPIOIDS FIRST', 88, 656, { size: 30, color: GOLD, track: 2 }));
        const pop = t0 => ease.outBack(inv(t0, t0 + 0.35, t), 1.5);
        if (t > n6) { if (t > f6) glow(ctx, 612, 612, 130, GOLD, 0.5 * Math.exp(-(t - f6) * 2)); pills(ctx, t, [{ k: 'tab', x: 572, y: 612, s: 10.2, a: pop(n6), rot: rock('tab', t, 0) }, { k: 'cplt', x: 656, y: 612, s: 6.2, a: pop(n6 + 0.15), rot: rock('cplt', t, 1) }]); }
        // not covered
        const q = prog(t, tD, 0.3, ease.outBack);
        if (q > 0) { ctx.save(); ctx.globalAlpha = clamp(q * 2); ctx.translate(868, 611); ctx.scale(lerp(1.3, 1, q), lerp(1.3, 1, q)); rrect(ctx, -148, -73, 296, 146, 14, { fill: rgba('#2A0A0E', 0.95), stroke: C.red, lw: 4 }); text(ctx, 'Not', 0, -10, { size: 50, weight: 800, fam: F.display, color: C.red, align: 'center', glow: 12 }); text(ctx, 'covered', 0, 44, { size: 50, weight: 800, fam: F.display, color: C.red, align: 'center', glow: 12 }); ctx.restore();
          ctx.save(); ctx.setLineDash([10, 9]); line(ctx, X[2], PB, X[2], TY, { color: C.red, width: 4, alpha: clamp(q) }); ctx.restore(); }
      },
    });
  }

  // ══════════════════════════════════════════════════════════════ world: the emergency tooth (b7)
  const Ew = mkMolar('emerg', { canals: 'shaped', restoration: false, pulp: false, shaped: { size: 0.45, taper: 0.07 } });
  const Ecot = lazy(() => { const W = Ew(), c = W.tooth.pt('chamber'), oM = W.tooth.pt('orificeM'), r = 1.2;
    // cotton pellet: matte, off-white, soft and round, seated on the chamber floor
    const geo = new THREE.SphereGeometry(r, 48, 36), P = geo.attributes.position, R = mulberry32(3), ph = [R() * 6, R() * 6, R() * 6]; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 1 + 0.045 * Math.sin(x * 3.1 + ph[0]) * Math.sin(y * 2.7 + ph[1]) + 0.035 * Math.sin(z * 3.6 + ph[2] + x * 1.7); P.setXYZ(i, x * k * 1.12, y * k * 0.92, z * k); } geo.computeVertexNormals();
    const bm = (() => { const cv = new OffscreenCanvas(256, 256), q = cv.getContext('2d'), rr = mulberry32(4); q.fillStyle = '#808080'; q.fillRect(0, 0, 256, 256); for (let i = 0; i < 500; i++) { q.fillStyle = rr() > 0.5 ? '#9a9a9a' : '#666666'; q.globalAlpha = 0.22; q.beginPath(); q.arc(rr() * 256, rr() * 256, 4 + rr() * 12, 0, TAU); q.fill(); } const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); return t; })();
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#E9E3D4', roughness: 1, metalness: 0, bumpMap: bm, bumpScale: 0.9, envMapIntensity: 0.45 })); m.position.set(c.x, oM.y + r * 0.86, c.z + 0.25); m.scale.z = 0.7; W.rig.add(m); W.cot = m.position; return W; });
  const T7 = at('b7', 'in') - 0.2;
  {
    const e7 = at('b7', 'enough') - 0.12, a7 = at('b7', 'always') - 0.1;
    scenes.push({
      id: 'emerg', t0: T.b7 - 0.25, t1: T7 + 0.3, accent: '#B23A3A',
      draw(ctx, t) {
        const W = Ecot(), z = inv(this.t0, this.t1, t);
        aimT(W, 610, lerp(606, 592, z), lerp(672, 694, z), { az: 0.09 * Math.sin(t * 0.8) + 0.05, el: 0.03 });
        drawMolar(ctx, W, t, { lesion: 1.2 });
        clearHead(ctx); eraseBelow(ctx, 1285, 1335);
        const k = t > e7 ? Math.exp(-(t - e7) * 1.2) : 0;
        tipGlow(ctx, W, 0.42 + 0.1 * Math.sin(t * 6) + 0.5 * k, 150 + 80 * k);
        if (t > e7) for (const v of [W.apM, W.apD]) { const p = pv(v), u = clamp((t - e7) / 0.9), r = 26 + 110 * ease.out3(u); ctx.save(); ctx.beginPath(); ctx.rect(0, 560, OW, 1322 - 560); ctx.clip(); ctx.globalAlpha = 1 - u; ctx.strokeStyle = '#FF5A4A'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(p[0], Math.min(p[1], 1270), Math.min(r, 1318 - Math.min(p[1], 1270)), 0, TAU); ctx.stroke(); ctx.restore(); }
        const c = pv(W.cot);
        tagIn(ctx, c[0] + 16, c[1] - 14, 150, -90, 'COTTON PELLET', sw(t, this.t0 + 0.5, this.t1, 0.3), C.ink, 26);
        pills(ctx, t, [{ k: 'tab', x: 160, y: 800 + 10 * Math.sin(t * 2.2), s: 19, rot: rock('tab', t, 0) }]);
        chip(ctx, 'Ibuprofen', 160, 910, GOLD, { size: 36 });
        enter(ctx, t, e7, () => chip(ctx, 'still hurts', 200, 1010, C.red, { size: 40 }));
      },
    });
  }
  // ---- b7b: all 49 on ibuprofen alone, seven by seven; exactly 20 switch to the blue capsule
  {
    const ab = at('b7', 'four') - 0.1, em = at('b7', 'emergency') - 0.1, k7 = at('b7', 'took') - 0.1, BX = 392, BY = 596, PT = 76;
    const R = mulberry32(77), order = Array.from({ length: 49 }, (_, i) => [R(), i]).sort((a, b) => a[0] - b[0]).map(a => a[1]), PICK = order.slice(0, 20), rank = new Map(PICK.map((i, n) => [i, n]));
    scenes.push({
      id: 'backup', t0: T7, t1: T.b8 + 0.25, accent: '#2A5FD0',
      draw(ctx, t) {
        panel(ctx, BX - 12, BY - 12, PT * 7 + 24, PT * 7 + 24, { accent: GOLD });
        const items = [];
        for (let i = 0; i < 49; i++) {
          const x = BX + (i % 7 + 0.5) * PT, y = BY + (Math.floor(i / 7) + 0.5) * PT, n = rank.get(i), sw1 = n == null ? 0 : clamp((t - ab - 0.05 - n * 0.085) / 0.3), inn = ease.outBack(clamp((t - this.t0 - 0.1 - i * 0.012) / 0.3));
          rrect(ctx, x - PT / 2 + 4, y - PT / 2 + 4, PT - 8, PT - 8, 10, { fill: sw1 > 0.5 ? rgba(BLUE, 0.22) : rgba('#1A2440', 0.9), stroke: sw1 > 0.5 ? rgba(BLUE, 0.9) : rgba(C.ink, 0.12), lw: sw1 > 0.5 ? 2.5 : 1.5 });
          if (sw1 < 0.5) items.push({ k: 'tab', x, y, s: 5.2, a: inn * (1 - sw1 * 2), rot: [1.2, 0, 0.25 + 0.12 * Math.sin(t * 1.3 + i)] });
          else items.push({ k: 'cap', x, y, s: 3.4, a: ease.outBack(sw1 * 2 - 1), rot: [0.15, 0.3 + 0.3 * Math.sin(t * 1.2 + i), 0.9 + 0.12 * Math.sin(t * 1.5 + i * 2)] });
        }
        // lower left: the tablet they all started on, and from "took" the backup capsule beside it
        const bk = ease.outBack(inv(k7, k7 + 0.4, t), 1.5);
        items.push({ k: 'tab', x: lerp(206, 122, clamp(bk)), y: 1200, s: 15.5, a: ease.outBack(inv(this.t0 + 0.05, this.t0 + 0.45, t), 1.4), rot: rock('tab', t, 0) }, { k: 'cap', x: 296, y: 1204, s: 9.4, a: bk, rot: rock('cap', t, 1) });
        if (bk > 0) { glow(ctx, 290, 1204, 120, BLUE, 0.3 * clamp(bk)); }
        pills(ctx, t, items, { bloom: 0.24 });
        enter(ctx, t, this.t0 + 0.05, () => { text(ctx, '49', 64, 660, { size: 84, weight: 800, fam: F.display, color: C.ink, track: -2 }); mono(ctx, 'ON IBUPROFEN', 64, 706, { size: 30, color: GOLD, track: 1.5 }); });
        enter(ctx, t, em, () => { mono(ctx, 'EMERGENCY', 64, 746, { size: 30, track: 1.5 }); mono(ctx, 'PATIENTS', 64, 782, { size: 30, track: 1.5 }); });
        num(ctx, '41%', 58, 920, t, ab, { size: 132, color: BLUE });
        enter(ctx, t, k7, () => { disp(ctx, '20 of 49', 64, 978, { size: 50, color: C.ink }); mono(ctx, 'TOOK THE', 64, 1020, { size: 30, color: BLUE, track: 1 }); mono(ctx, 'BACKUP OPIOID', 64, 1058, { size: 30, color: BLUE, track: 1 }); });
      },
    });
  }

  // ══════════════════════════════════════════════════════════════ world: the organs (built here; placed by frame pixel like the pills)
  const Bw = lazy(() => {
    const rig = st.rig('body'), V = (x, y, z = 0) => new THREE.Vector3(x, y, z), R = mulberry32(5);
    const wet = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.25, envMapIntensity: 0.7, side: THREE.DoubleSide, ...o });
    const stripes = (n, a, b, soft = 0.5) => { const cv = new OffscreenCanvas(512, 64), x = cv.getContext('2d'); x.fillStyle = a; x.fillRect(0, 0, 512, 64); for (let i = 0; i < n; i++) { const g = x.createLinearGradient((i / n) * 512, 0, ((i + 1) / n) * 512, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, b); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect((i / n) * 512, 0, 512 / n, 64); } const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
    const mottle = (seed, a, b) => { const cv = new OffscreenCanvas(256, 256), x = cv.getContext('2d'), r = mulberry32(seed); x.fillStyle = a; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 260; i++) { x.fillStyle = b; x.globalAlpha = 0.05 + r() * 0.1; x.beginPath(); x.arc(r() * 256, r() * 256, 6 + r() * 22, 0, TAU); x.fill(); } const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; };
    const tube = (pts, r, mat, seg = 40) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p))), seg, r, 16, false), mat);
    // an open trough: the back half of a tube of varying radius, plus the cut wall as a flat rim (the organ is opened toward the viewer)
    const trough = (pts, rFn, wall, inMat, rimMat, N = 90, M = 20, sq = 0.8) => {
      const cu = new THREE.CatmullRomCurve3(pts.map(p => V(...p))), pos = [], uv = [], idx = [], rp = [], ri = [], g = new THREE.Group(), fr = [];
      for (let i = 0; i <= N; i++) { const u = i / N, p = cu.getPoint(u), tg = cu.getTangent(u), nx = -tg.y, ny = tg.x, r = rFn(u); fr.push({ p, nx, ny, r });
        for (let j = 0; j <= M; j++) { const a = (j / M) * PI; pos.push(p.x + nx * r * Math.cos(a), p.y + ny * r * Math.cos(a), -r * Math.sin(a) * sq); uv.push(u * 6, j / M); }
        for (const s of [1, -1]) rp.push(p.x + nx * r * s, p.y + ny * r * s, 0, p.x + nx * (r + wall) * s, p.y + ny * (r + wall) * s, 0); }
      for (let i = 0; i < N; i++) { for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } for (const k of [0, 2]) { const a = i * 4 + k, b = a + 4; ri.push(a, a + 1, b, a + 1, b + 1, b); } }
      const g1 = new THREE.BufferGeometry(); g1.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g1.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g1.setIndex(idx); g1.computeVertexNormals();
      const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(rp, 3)); g2.setIndex(ri); g2.computeVertexNormals();
      g.add(new THREE.Mesh(g1, inMat), new THREE.Mesh(g2, rimMat)); return { g, fr, cu };
    };
    const O = {};
    // stomach: oesophagus in at the top, fundus and body, pylorus out at the lower left (seen from the front)
    { const g = new THREE.Group(); const rF = u => { const b = Math.exp(-(((u - 0.52) / 0.24) ** 2)); return 0.55 + 2.35 * b * (u < 0.52 ? 1 : 1) + (u > 0.9 ? 0.05 : 0); };
      const rug = stripes(7, '#808080', '#d8d8d8'); rug.repeat.set(1, 1);
      const T = trough([[-1.6, 8.4], [-1.5, 6.2], [-1.0, 4.4], [0.6, 2.9], [1.3, 0.6], [0.5, -1.9], [-1.9, -3.2], [-4.2, -2.7], [-5.6, -3.6]], rF, 0.34, wet('#C4534F', { bumpMap: rug, bumpScale: 2.2, map: mottle(3, '#C9605A', '#8E2F33') }), wet('#E6A79A', { roughness: 0.5 }));
      g.add(T.g);
      // gastric juice lying in the lowest part, the tablet half sunk in it
      const lvl = -0.9, sh = new THREE.Shape(), L = [], Rr = []; for (const f of T.fr) { if (f.p.y - Math.abs(f.ny) * f.r > lvl + 0.4) continue; L.push([f.p.x + f.nx * f.r * 0.97, Math.min(lvl, f.p.y + f.ny * f.r * 0.97)]); Rr.push([f.p.x - f.nx * f.r * 0.97, Math.min(lvl, f.p.y - f.ny * f.r * 0.97)]); }
      const poly = [...L, ...Rr.reverse()]; sh.moveTo(poly[0][0], poly[0][1]); for (const p of poly) sh.lineTo(p[0], p[1]);
      const juice = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshPhysicalMaterial({ color: '#D9C46A', transparent: true, opacity: 0.55, roughness: 0.1, clearcoat: 1, depthWrite: false })); juice.position.z = 0.5; juice.renderOrder = 5; g.add(juice);
      const tab = tools.tablet(null, { parent: g, d: 0.78, h: 0.34, color: '#E3A02A', coated: true, score: false });
      const ulc = new THREE.Group(); ulc.position.set(2.75, 1.5, -1.3); ulc.rotation.set(0, -0.3, 0); g.add(ulc);
      { const base = new THREE.Mesh(new THREE.CircleGeometry(0.78, 40), new THREE.MeshStandardMaterial({ color: '#1E0507', roughness: 1 })); base.position.z = 0.02;
        const pit = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.8, 40), new THREE.MeshStandardMaterial({ color: '#4A0E12', roughness: 0.9 })); pit.position.z = 0.04;
        const rimG = new THREE.TorusGeometry(0.88, 0.2, 14, 40), rim = new THREE.Mesh(rimG, wet('#E9A99C', { roughness: 0.5 })); rim.scale.z = 0.9; rim.position.z = 0.1;
        const slough = new THREE.Mesh(new THREE.CircleGeometry(0.3, 24), new THREE.MeshStandardMaterial({ color: '#8E7A52', roughness: 1 })); slough.position.set(0.1, 0.12, 0.05); ulc.add(base, pit, rim); }
      const ring = new THREE.Group(); g.add(ring);
      const blood = tube([[2.7, 0.85, -1.2], [2.6, -0.1, -1.55], [2.2, -1.0, -1.6], [1.7, -1.5, -1.3]], 0.1, new THREE.MeshPhysicalMaterial({ color: '#7A0A12', roughness: 0.2, clearcoat: 1 }), 30); g.add(blood);
      rig.add(g); O.stomach = { g, tab, ulc, ring, blood, lvl }; }
    // airways: trachea, main bronchi and first branches over two lungs
    { const g = new THREE.Group(), rings = stripes(30, '#707070', '#e0e0e0'), cart = wet('#DDA898', { bumpMap: rings, bumpScale: 1.6, roughness: 0.55, clearcoat: 0.3 }), lung = new THREE.MeshPhysicalMaterial({ map: mottle(9, '#C28389', '#93525E'), roughness: 0.7, clearcoat: 0.25, transparent: true, opacity: 0.72, depthWrite: false });
      for (const s of [-1, 1]) { const geo = new THREE.SphereGeometry(1, 40, 28), P = geo.attributes.position; for (let i = 0; i < P.count; i++) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i); const k = 1 - 0.35 * Math.max(0, y); x = x * k * 2.5 + (x * s < 0 ? 0.5 * s * Math.abs(x) : 0); P.setXYZ(i, x, y * 4.3 + 0.4 * Math.sin(x * 3), z * 1.3); } geo.computeVertexNormals(); const m = new THREE.Mesh(geo, lung); m.position.set(s * 3.4, -1.6, -0.1); m.renderOrder = 4; g.add(m); }
      g.add(tube([[0, 6.4], [0, 3.5], [0, 1.2]], 0.72, cart), tube([[0, 1.4], [-1.3, 0.2], [-2.9, -1.2], [-3.7, -2.6]], 0.5, cart), tube([[0, 1.4], [1.2, 0.3], [2.7, -0.8], [3.8, -2.4]], 0.5, cart));
      for (const [a, b, c] of [[[-2.4, -0.7], [-3.6, -0.2], [-4.5, 0.6]], [[-3.3, -1.9], [-4.4, -2.6], [-4.9, -3.8]], [[-3.6, -2.5], [-3.2, -3.8], [-3.3, -4.9]], [[2.2, -0.4], [3.5, 0.2], [4.5, 1.0]], [[3.3, -1.6], [4.5, -2.3], [5.0, -3.6]], [[3.7, -2.3], [3.3, -3.6], [3.4, -4.8]]]) g.add(tube([a, b, c], 0.3, cart, 20));
      rig.add(g); O.airways = { g }; }
    // heart with the great vessels
    { const g = new THREE.Group(), geo = new THREE.SphereGeometry(3, 56, 40), P = geo.attributes.position;
      for (let i = 0; i < P.count; i++) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i); const s = y < 0 ? 1 - 0.62 * Math.pow(-y / 3, 1.35) : 1 - 0.12 * (y / 3) ** 2; x *= s * 1.05; z *= s * 0.8; if (y < 0) y *= 1.45; x += -0.28 * Math.min(0, y); const gr = Math.exp(-(((x - 0.5 - 0.25 * y) / 0.28) ** 2)) * (z > 0 ? 0.16 : 0); z -= gr; P.setXYZ(i, x, y, z); }
      geo.computeVertexNormals(); g.add(new THREE.Mesh(geo, wet('#FFFFFF', { map: mottle(12, '#C8413A', '#9A2A2A'), roughness: 0.36, envMapIntensity: 1.0 })));
      const red = wet('#C2362E'), blu = wet('#4E63B0');
      g.add(tube([[0.1, 2.2, 0.2], [0.2, 4.6, 0.1], [1.5, 6.0, -0.2], [2.9, 5.4, -0.6], [3.1, 3.4, -1.0]], 0.78, red), tube([[1.1, 2.0, 1.0], [0.4, 3.9, 1.1], [-1.2, 4.7, 0.6], [-2.6, 4.6, 0]], 0.7, blu), tube([[-2.0, 1.6, 0], [-2.1, 3.8, 0], [-2.1, 6.0, 0]], 0.62, blu));
      for (const [x, dx] of [[0.9, 0.5], [1.7, 0.7], [2.4, 0.9]]) g.add(tube([[x, 5.9, -0.3], [x + dx * 0.4, 7.0, -0.3], [x + dx, 7.9, -0.3]], 0.26, red, 12));
      rig.add(g); O.heart = { g }; }
    // kidneys with artery, vein and ureters
    { const g = new THREE.Group(), km = wet('#FFFFFF', { map: mottle(21, '#B4574C', '#8A3A36'), roughness: 0.38, envMapIntensity: 1.0 }), red = wet('#C2362E'), blu = wet('#4E63B0'), ur = wet('#E6CFA8');
      for (const s of [-1, 1]) { const geo = new THREE.SphereGeometry(1, 44, 32), P = geo.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); const hil = Math.exp(-((y / 0.42) ** 2)) * Math.max(0, -x * s) * 0.75; P.setXYZ(i, (x * 1.55 + hil * s) - s * 0.9 * y * y, y * 2.7, z * 1.05); } geo.computeVertexNormals(); const m = new THREE.Mesh(geo, km); m.position.set(s * 3.9, 0.4, 0); m.rotation.z = s * 0.14; g.add(m);
        g.add(tube([[s * 0.5, 0.9, 0.2], [s * 1.6, 0.8, 0.3], [s * 2.9, 0.6, 0.2]], 0.26, red, 12), tube([[-0.9 + s * 0.4, 0.3, -0.1], [s * 1.7, 0.2, 0], [s * 2.9, 0.2, 0]], 0.3, blu, 12), tube([[s * 2.9, -0.2, 0.1], [s * 2.2, -1.6, 0.1], [s * 1.7, -4.2, 0.1]], 0.2, ur, 20)); }
      g.add(tube([[0.45, 4.2, 0], [0.45, 0, 0], [0.45, -4.2, 0]], 0.5, red, 8), tube([[-0.6, 4.2, -0.2], [-0.6, 0, -0.2], [-0.6, -4.2, -0.2]], 0.56, blu, 8));
      rig.add(g); O.kidneys = { g }; }
    // a blood vessel opened along its length, red cells inside
    { const g = new THREE.Group(), T = trough([[-6.4, -0.5], [-3, 0.35], [0, 0], [3, -0.4], [6.4, 0.3]], () => 1.55, 0.42, wet('#B33A3A', { map: mottle(31, '#B84040', '#8A2228') }), wet('#E9A79C'), 60, 18, 0.75); g.add(T.g);
      const cg = new THREE.TorusGeometry(0.34, 0.2, 14, 28), cm = new THREE.MeshPhysicalMaterial({ color: '#C41E24', roughness: 0.3, clearcoat: 0.7 }), cells = [];
      for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(cg, cm); m.scale.z = 0.7; g.add(m); cells.push({ m, o: i / 12 + R() * 0.03, y: (R() - 0.5) * 1.5, s: 0.9 + R() * 0.3, ph: R() * 6 }); }
      const upd = t => cells.forEach(c => { const u = (c.o + t * 0.09) % 1, p = T.cu.getPoint(u); c.m.position.set(p.x, p.y + c.y, -0.35); c.m.rotation.set(0.5 * Math.sin(t * 0.8 + c.ph), 0.6 * Math.sin(t * 0.6 + c.ph * 2), 0); c.m.visible = u > 0.04 && u < 0.96; });
      rig.add(g); O.vessel = { g, upd }; }
    // womb in frontal section: thick wall, small empty cavity, tubes and ovaries; a sac only on "pregnancy"
    { const g = new THREE.Group(), prof = [[0.95, -4.3], [1.0, -2.4], [1.35, -1.1], [2.5, 0.8], [3.0, 2.0], [2.6, 3.0], [1.3, 3.6], [0.01, 3.75]], mus = wet('#D78F88', { map: mottle(41, '#DB948C', '#B96A6C'), roughness: 0.5 });
      const lat = new THREE.Mesh(new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[0], p[1])), 40, PI / 2, PI), mus); lat.scale.z = 0.7; g.add(lat);
      const sh = new THREE.Shape(); sh.moveTo(prof[0][0], prof[0][1]); for (const p of prof) sh.lineTo(p[0], p[1]); for (const p of [...prof].reverse()) sh.lineTo(-p[0], p[1]); sh.closePath();
      const cav = [[-1.55, 2.35], [1.55, 2.35], [0.2, -0.7], [0.2, -4.3], [-0.2, -4.3], [-0.2, -0.7]], hole = new THREE.Path(); hole.moveTo(cav[0][0], cav[0][1]); for (const p of cav.slice(1)) hole.lineTo(p[0], p[1]); hole.closePath(); sh.holes.push(hole);
      g.add(new THREE.Mesh(new THREE.ShapeGeometry(sh, 24), mus));
      const cs = new THREE.Shape(); cs.moveTo(cav[0][0] * 1.1, cav[0][1] + 0.1); for (const p of cav.slice(1)) cs.lineTo(p[0] * 1.1, p[1] + (p[1] > 0 ? 0.1 : 0)); const cm = new THREE.Mesh(new THREE.ShapeGeometry(cs), new THREE.MeshPhysicalMaterial({ color: '#5E1620', roughness: 0.4, clearcoat: 0.6 })); cm.position.z = -0.35; g.add(cm);
      const tm = wet('#E2A39A'), ov = wet('#E2ADA4', { roughness: 0.6 });
      for (const s of [-1, 1]) { g.add(tube([[s * 2.5, 2.6, -0.2], [s * 3.9, 3.3, -0.2], [s * 5.2, 2.9, -0.2], [s * 5.7, 1.7, -0.1]], 0.27, tm, 24)); const o = new THREE.Mesh(new THREE.SphereGeometry(0.6, 24, 18), ov); o.scale.set(1.2, 0.8, 0.8); o.position.set(s * 4.7, 1.0, 0); g.add(o); }
      const sac = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), new THREE.MeshPhysicalMaterial({ color: '#D8B4B2', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.1, transparent: true, opacity: 0.6, depthWrite: false })); sac.position.set(0, 1.2, 0.1); sac.renderOrder = 5; g.add(sac); const emb = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), new THREE.MeshPhysicalMaterial({ color: '#B8767A', roughness: 0.5 })); emb.scale.set(1, 0.8, 0.6); emb.position.set(0.2, -0.15, 0); sac.add(emb);
      rig.add(g); O.womb = { g, sac }; }
    // s: { t, items: { name: [x px, y px, px per unit, alpha?] }, tab: [x, y] in stomach units | null, ulcer 0..1, blood 0..1, sac 0..1 }
    const set = s => {
      for (const k in O) { const it = s.items[k]; O[k].g.visible = !!it; if (it) { O[k].g.position.set((it[0] - 540) / PP, (960 - it[1]) / PP, 0); O[k].g.scale.setScalar(it[2] / PP); } }
      const S = O.stomach; S.tab.group.visible = !!s.tab; if (s.tab) { S.tab.group.position.set(s.tab[0], s.tab[1], 0); S.tab.group.rotation.set(1.15 + (s.tab[2] || 0), 0, 0.3 + (s.tab[2] || 0) * 2); }
      S.ulc.visible = S.ring.visible = (s.ulcer || 0) > 0.02; S.ulc.scale.setScalar(Math.max(0.01, (s.ulcer || 0) * (s.ulcerK || 1)));
      S.blood.visible = (s.blood || 0) > 0.02; if (S.blood.visible) S.blood.geometry.setDrawRange(0, Math.floor(S.blood.geometry.index.count * s.blood / 96) * 96);
      O.vessel.upd(s.t); O.womb.sac.visible = (s.sac || 0) > 0.02; O.womb.sac.scale.setScalar(Math.max(0.01, 0.92 * (s.sac || 0)));
    };
    return { rig, set, lvl: O.stomach.lvl };
  });
  const body = (ctx, t, sFn, o = {}) => { const W = Bw(); st.aim(0, 0, 540, 960, PP, { az: 0, el: 0 }); st.draw(ctx, W.rig, t, tt => W.set(sFn(tt)), { solidKey: undefined, ...TL, exposure: 0.78, envIntensity: 0.75, key: 0.7, rim: 1.5, envAngle: 0.7 + 0.5 * Math.sin(t * 0.7), bloom: 0.2, ...o }); };

  // ---- b8a: the tablet is swallowed and lies half sunk in the opened stomach
  const tAsk = at('b8', 'ask') - 0.3;
  {
    const f8 = at('b8', 'safe') - 0.32, SX = 610, SY = 960, SS = 52;
    const tabPos = t => { const k = ease.io2(inv(T.b8 - 0.2, f8 + 0.35, t)); const pts = [[-1.6, 8.6], [-1.5, 6.2], [-1.0, 4.4], [0.4, 2.6], [0.9, 0.4], [0.5, -1.0]], f = k * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), u = f - i; const bob = k >= 1 ? 0.07 * Math.sin(t * 3) * Math.exp(-(t - f8 - 0.35) * 0.8) : 0; return [lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u) + bob, (1 - k) * 3 + 0.1 * Math.sin(t * 1.5)]; };
    scenes.push({
      id: 'stomach', t0: T.b8 - 0.25, t1: tAsk + 0.3, accent: '#B23A3A',
      draw(ctx, t) {
        const z = inv(this.t0, this.t1, t), ss = lerp(SS, SS + 9, z);
        body(ctx, t, tt => ({ t: tt, items: { stomach: [SX, SY, ss] }, tab: tabPos(tt) }));
        clearHead(ctx); eraseBelow(ctx, 1290, 1335);
        const p = tabPos(t), px = SX + p[0] * ss, py = SY - p[1] * ss;
        glow(ctx, px, py, 60, GOLD, 0.45 + 0.2 * Math.sin(t * 5)); glow(ctx, px, py, 22, '#FFE9A8', 0.5);
        if (t > f8 + 0.3) for (let n = 0; n < 3; n++) { const u = ((t - f8 - 0.3) / 1.1 + n / 3) % 1, r = 14 + u * 130; ctx.save(); ctx.globalAlpha = 0.7 * (1 - u); ctx.strokeStyle = '#F3E08A'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.ellipse(px, py + 6, r, r * 0.3, 0, 0, TAU); ctx.stroke(); ctx.restore(); }
        tagIn(ctx, px - 14, py - 6, -170, -150, 'IBUPROFEN', sw(t, T.b8 + 0.3, this.t1, 0.3), GOLD, 28);
        tagIn(ctx, SX + 2.9 * ss, SY - 2.6 * ss, 60, -190, 'STOMACH, CUT OPEN', sw(t, T.b8 + 0.1, this.t1, 0.3), C.ink, 26);
      },
    });
  }
  // ---- b8b: six tiles, each risk lit in its true place on its word
  {
    const a8 = at('b8', 'aspirin') - 0.12, u8 = at('b8', 'ulcers') - 0.12, b8 = at('b8', 'bleeding') - 0.1, h8 = at('b8', 'heart') - 0.12, k8 = at('b8', 'kidney') - 0.12, v8 = at('b8', 'blood') - 0.12, p8 = at('b8', 'pregnancy') - 0.16;
    // [organ, time, line 1, line 2, px per unit, x, y, label x, label y, align]
    const ORG = [['airways', a8, 'Aspirin', 'reaction', 19.5, 206, 722, 372, 706, 'left'], ['heart', h8, 'Heart', 'disease', 18.5, 840, 772, 668, 800, 'right'], ['stomach', u8, 'Ulcers', 'Bleeding', 20, 236, 1030, 376, 960, 'left'],
      ['kidneys', k8, 'Kidney', 'disease', 23, 800, 1020, 640, 1104, 'right'], ['vessel', v8, 'Blood thinners', '', 21, 206, 1244, 64, 1178, 'left'], ['womb', p8, 'Pregnancy', '', 24, 796, 1232, 636, 1252, 'right']];
    scenes.push({
      id: 'risks', t0: tAsk, t1: T.b9 + 0.25, accent: '#B23A3A',
      draw(ctx, t) {
        const lit = {}, dimI = {}; let nd = 0, nl = 0;
        ORG.forEach(([k, t0, a, b, s, x, y]) => { const on = prog(t, t0, 0.3), q = ease.outBack(inv(t0, t0 + 0.4, t), 1.6); if (on > 0) { glow(ctx, x, y, 190, '#FF4A3A', 0.16 * on + 0.3 * Math.exp(-Math.max(0, t - t0) * 2.5) * on); lit[k] = [x, y, s * (0.9 + 0.1 * q)]; nl++; } else { dimI[k] = [x, y, s * 0.9]; nd++; } });
        const st8 = tt => ({ t: tt, tab: [0.5, -1.0, 0], ulcer: ease.outBack(inv(u8, u8 + 0.35, tt), 1.5), ulcerK: 1.15, blood: inv(b8, b8 + 0.7, tt), sac: ease.outBack(inv(p8, p8 + 0.5, tt), 1.4) });
        if (nd) layer(ctx, c2 => body(c2, t, tt => ({ ...st8(tt), items: dimI })), 0.3);
        if (nl) body(ctx, t, tt => ({ ...st8(tt), items: lit }));
        clearHead(ctx); eraseBelow(ctx, 1318, 1350);
        ORG.forEach(([k, t0, a, b, s, x, y, lx, ly, al]) => { const on = prog(t, t0, 0.3); if (on <= 0) return; ctx.save(); ctx.globalAlpha = on; ctx.translate((al === 'left' ? 1 : -1) * (1 - on) * 16, 0);
          disp(ctx, a, lx, ly, { size: 46, weight: 800, align: al });
          if (k === 'stomach') { if (t > b8) disp(ctx, b, lx, ly + 52, { size: 46, weight: 800, color: C.red, align: al, alpha: prog(t, b8, 0.25) }); } else if (b) disp(ctx, b, lx, ly + 48, { size: 40, color: C.mute, align: al });
          ctx.restore(); });
        enter(ctx, t, this.t0 + 0.05, () => mono(ctx, 'ASK ABOUT', 64, 572, { size: 30, color: C.red, track: 3 }));
      },
    });
  }

  // ---- b9: the molar calms; three ledges fill on their words
  {
    const i9 = at('b9', 'ibuprofen') - 0.1, s9 = at('b9', 'safe') - 0.1, a9 = at('b9', 'acetaminophen') - 0.12, n9 = at('b9', "isn't") - 0.1, o9 = at('b9', 'opioid') - 0.12, r9 = at('b9', 'reserve') - 0.12;
    const rows = [{ y: 1292, k: 'tab', s: 13.6, dy: -64, tx: 170, t0: i9, t1: s9, a: 'Ibuprofen', b: 'if safe', col: GOLD }, { y: 1118, k: 'cplt', s: 8.2, dy: -62, tx: 170, t0: a9, t1: n9, a: 'Acetaminophen', b: 'if not', col: '#EFE2BD' }, { y: 944, k: 'bottle', s: 6.5, dy: -128, tx: 216, t0: o9, t1: r9, a: 'Opioid', b: 'in reserve', col: BLUE }];
    scenes.push({
      id: 'plan', t0: T.b9 - 0.25, t1: K.duration, accent: '#B8862A', fadeOut: 0,
      draw(ctx, t) {
        const W = Mw(), z = inv(this.t0, this.t1, t), calm = 1 - ease.io2(inv(T.b9 + 0.5, at('b9', 'reserve') + 0.5, t));
        // the molar at the left: the red at its root tips fades right out
        layer(ctx, c2 => { aimT(W, 286, 668, lerp(600, 624, z), { az: 0.1 * Math.sin(t * 0.7) + 0.06, el: 0.03 }); drawMolar(c2, W, t, { lesion: calm > 0.04 ? 1.05 * calm : 0 }, { envAngle: 0.98 + 0.12 * Math.sin(t * 0.7) }); feather(c2, -200, 492, 64); });
        fadeTop(ctx, 520, 660); eraseBelow(ctx, 1288, 1338);
        tipGlow(ctx, W, (0.4 + 0.1 * Math.sin(t * 5)) * calm, 120);
        const items = [], X = 512;
        rows.forEach((r, i) => {
          const q = ease.outBack(inv(r.t0, r.t0 + 0.4, t), 1.5), la = prog(t, r.t0 - 0.12, 0.3);
          // the ledge arrives with its item: a navy shelf with a gold edge; a slow glint runs along it while the picture holds
          if (la > 0) { ctx.save(); ctx.globalAlpha = la; rrect(ctx, X, r.y, 420, 20, 6, { fill: '#101A36', stroke: rgba(GOLD, 0.25), lw: 1 }); line(ctx, X, r.y, X + 420, r.y, { color: GOLD, width: 4, glow: 12 }); const u = ((t * 0.45 + i * 0.33) % 1); glow(ctx, X + 420 * u, r.y, 46, '#FFE9A8', 0.35 * Math.sin(u * PI)); ctx.restore(); }
          if (q > 0) { glow(ctx, X + 92, r.y + r.dy, r.k === 'bottle' ? 170 : 110, r.col, 0.22 * q + 0.35 * Math.exp(-Math.max(0, t - r.t0) * 2.5)); items.push({ k: r.k, x: X + 92, y: r.y + r.dy, s: r.s, a: q, rot: r.k === 'bottle' ? [0.1, -0.3 + 0.3 * Math.sin(t * 0.8), 0] : rock(r.k, t, i) }); }
          const ty = r.k === 'bottle' ? r.y - 150 : r.y - 76;
          enter(ctx, t, r.t0 + 0.05, () => text(ctx, r.a, X + r.tx, ty, { size: r.a.length > 10 ? 36 : 46, weight: 800, fam: F.display, color: r.col, track: -1, glow: 8 }));
          enter(ctx, t, r.t1, () => disp(ctx, r.b, X + r.tx, ty + 48, { size: 38, color: C.ink }));
        });
        if (items.length) pills(ctx, t, items);
      },
    });
  }

  const cover = {
    t: 1.0, clean: true, text: { pillColor: GOLD, y: 1300, size: 150, subY: 1570, plate: false },
    draw(ctx) {
      const W = Mw();
      { const g = ctx.createRadialGradient(540, 660, 60, 540, 660, 1200); g.addColorStop(0, '#14264F'); g.addColorStop(0.5, '#0A1226'); g.addColorStop(1, '#05070B'); ctx.fillStyle = g; ctx.fillRect(0, 0, OW, 1920); }
      layer(ctx, c2 => { aimT(W, 540, 300, 640, { az: 0.06, el: 0.03 }); drawMolar(c2, W, 1, { lesion: 1.1 }); eraseBelow(c2, 975, 1040); });
      tipGlow(ctx, W, 0.7, 150);
      line(ctx, 60, 720, 1020, 720, { color: GOLD, width: 6, glow: 18 });
      glow(ctx, 172, 620, 190, GOLD, 0.25); glow(ctx, 905, 630, 190, BLUE, 0.3);
      pills(ctx, 1, [{ k: 'tab', x: 172, y: 622, s: 20 }, { k: 'cap', x: 905, y: 640, s: 14 }], { bloom: 0.28 });
      chip(ctx, 'Ibuprofen', 172, 750, GOLD, { size: 40 }); chip(ctx, 'Opioid', 905, 750, BLUE, { size: 40 });
    },
  };

  return { scenes, cover, chrome: { chapters: { b3: 'RANDOMIZED TRIAL', b6: 'GUIDELINE', b7: 'RANDOMIZED TRIAL' } } };
}
