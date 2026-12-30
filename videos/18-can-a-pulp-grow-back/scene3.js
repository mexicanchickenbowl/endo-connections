// Can a pulp grow back?  kit3 version (dark stage, lit 3D objects, instrument panels).
// Hero: one immature lower premolar, cut open. What fills its canal after regenerative treatment is a patchwork:
// pale blue = fibrous tissue, tan = bone-like, cream = cementum-like, one gold thread = nerve fibers. Red = pulp / blood.
// Worlds (each built on first use):
//   vital  the same premolar before treatment, with its pulp (b1, first half of b4)
//   hero   the treated premolar in its own bone block; drawn once (b2, b3, b5, b9, b10, cover) or twice side by side (b6, b8)
//   rack   twelve stained slides on a ledge (b4)
//   front  two immature upper incisors in one block (b7)
//   paper  thirty trial reports (b8)
export function build({ K, at, beats, kit }) {
  const { C, F, TAU, OW, clamp, lerp, inv, ease, prog, rgba, THREE, mulberry32 } = kit;
  const { text, panel, rrect, line, glow, tag, sw, fadeTop, measure, polyline, circle } = kit;
  const [teeth, tissue, tools, hud] = kit.need('teeth', 'tissue', 'tools', 'hud');
  const st = kit.stage(), B = K.B, PI = Math.PI, GOLD = C.yellow;
  const FIB = '#9CC2EA', BONE = '#D2A968', CEM = '#F1E6C6', RED = '#E2485A', STEEL = '#66758C';
  const TL = { ...tissue.LIGHTS };
  const JL = (t, o = {}) => ({ ...TL, exposure: 0.74, envIntensity: 0.62, key: 0.62, rim: 1.5, envAngle: 0.9 + 0.4 * Math.sin(t * 0.7), ...o });
  const lazy = f => { let v; return () => (v ??= f()); };
  const mono = (ctx, s, x, y, o = {}) => text(ctx, s, x, y, { size: 30, weight: 700, fam: F.mono, color: C.mute, track: 3, ...o });
  const disp = (ctx, s, x, y, o = {}) => text(ctx, s, x, y, { size: 56, weight: 800, fam: F.display, color: C.ink, track: -1.2, ...o });
  const eraseBelow = (ctx, y0, y1) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'destination-out'; const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); ctx.fillStyle = g; ctx.fillRect(0, y0, OW, 1920 - y0); ctx.restore(); };
  const pv = v => st.project(v.x, v.y, v.z);
  const tagIn = (ctx, x, y, dx, dy, str, p, color, size = 30) => { size = Math.max(30, size); if (p <= 0) return; y = clamp(y, 600, 1280); dy = clamp(y + dy, 620, 1262) - y; const w = measure(ctx, str, { size, weight: 800, fam: F.mono, track: 3 }) + size * 1.2; let bx = x + dx; if (dx < 0) bx = clamp(bx, 60 + w, 1020); else bx = clamp(bx, 60, 1020 - w); tag(ctx, x, y, bx - x, dy, str, p, color, size); };
  const enter = (ctx, t, t0, fn) => { const p = prog(t, t0, 0.5, ease.out3); if (p <= 0) return; ctx.save(); ctx.globalAlpha *= p; ctx.translate(0, (1 - p) * 26); fn(p); ctx.restore(); };
  const half = (ctx, side, fn) => { ctx.save(); ctx.beginPath(); if (side < 0) ctx.rect(0, 0, 536, 1920); else ctx.rect(544, 0, 536, 1920); ctx.clip(); fn(); ctx.restore(); };
  const clearHead = (ctx, kick) => fadeTop(ctx, kick === 2 ? 560 : kick ? 480 : 450, kick === 2 ? 700 : kick ? 640 : 620);
  const sealM = new THREE.MeshPhysicalMaterial({ color: '#E9DDBC', roughness: 0.42, clearcoat: 0.45, clearcoatRoughness: 0.25, envMapIntensity: 0.55, emissive: '#5A5038', emissiveIntensity: 0.35 });
  const polish = (jaw, list) => {
    const fm = jaw.face.material; fm.clearcoat = 0.6; fm.clearcoatRoughness = 0.2; fm.envMapIntensity = 0.75; fm.color.setScalar(0.8);
    for (const h of list) {
      const cm = h.parts.cap.material; cm.clearcoat = 0.65; cm.clearcoatRoughness = 0.14; cm.envMapIntensity = 0.7; cm.color.setScalar(0.9);
      const u = h.parts.body.material.userData.u; if (u && u.uDen) { u.uDen.value.set('#5E4A30'); u.uEnCut.value.set('#C4BFAE'); }
      for (const k of Object.keys(h.parts)) if (/^wall/.test(k)) { const m = h.parts[k].material; m.color.set('#3A2C1E'); m.roughness = 0.5; m.clearcoat = 0.5; m.clearcoatRoughness = 0.3; m.envMapIntensity = 1.0; }
    }
  };
  const tex = (w, h, fn, rep) => { const cv = new OffscreenCanvas(w, h); fn(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };

  // ══════════════════════════════════════════════════════════════ local builders (not in the kit)
  const pwl = pts => y => { if (y <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (y <= pts[i][0]) { const a = pts[i - 1], b = pts[i]; return lerp(a[1], b[1], (y - a[0]) / (b[0] - a[0] || 1)); } return pts[pts.length - 1][1]; };
  const sm = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  // A soft body from a half-width profile [[y, halfWidth], ...] (local mm, long axis +y, oval in depth). One smooth skin, no seams.
  // shape({ fold: rad (bends the part above `hinge` toward -x), hinge: y, soft: mm, zback: mm the folded part sits back, lvl: 0..1 grown from the
  //         bottom, thin: 0..1 shrunk from the walls, org: y that sits at the mesh origin })
  const softBody = (pts, mat, o = {}) => {
    const y0 = pts[0][0], y1 = pts[pts.length - 1][0], Wf = pwl(pts), NR = Math.ceil((y1 - y0) / 0.09) + 1, NS = 36, zk = o.zk ?? 0.72, zmax = o.zmax ?? 0.9, cxf = o.cx || (() => 0);
    const pos = new Float32Array(NR * (NS + 1) * 3), uv = new Float32Array(NR * (NS + 1) * 2), idx = [];
    for (let i = 0; i < NR; i++) for (let j = 0; j <= NS; j++) { const k = i * (NS + 1) + j; uv[k * 2] = j / NS; uv[k * 2 + 1] = i / (NR - 1); if (i < NR - 1 && j < NS) idx.push(k, k + 1, k + NS + 1, k + 1, k + NS + 2, k + NS + 1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
    const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; let key = '';
    const shape = (s = {}) => {
      const fold = s.fold || 0, hy = s.hinge ?? (y0 + y1) / 2, hw = s.soft ?? 1.3, top = lerp(y0, y1, s.lvl ?? 1), kk = 1 - (s.thin || 0), zb = s.zback || 0, org = s.org ?? y0, k2 = [fold, hy, hw, top, kk, zb, org].map(v => v.toFixed(4)).join();
      if (k2 === key) return; key = k2;
      const sp = []; let x = 0, y = 0, pa = 0, py = y0, ox = 0, oy = 0;
      for (let i = 0; i < NR; i++) { const yy = Math.min(y0 + ((y1 - y0) * i) / (NR - 1), top), f = sm(inv(hy - hw, hy + hw, yy)), ang = fold * f, dy = yy - py, am = (ang + pa) / 2; x -= Math.sin(am) * dy; y += Math.cos(am) * dy; pa = ang; py = yy; if (yy <= org) { ox = x; oy = y; } sp.push([x, y, ang, f, yy]); }
      for (let i = 0; i < NR; i++) { const [sx, sy, ang, f, yy] = sp[i]; let r = Wf(yy) * kk; if ((s.lvl ?? 1) < 1) { const e = clamp((top - yy) / 0.6); r *= Math.sqrt(1 - (1 - e) * (1 - e)); if (y0 + ((y1 - y0) * i) / (NR - 1) > top) r = 0.001; }
        const rz = Math.min(r * zk, zmax * kk), cx = cxf(yy), ca = Math.cos(ang), sa = Math.sin(ang);
        for (let j = 0; j <= NS; j++) { const a = -PI / 2 + (j / NS) * TAU, lx = Math.cos(a) * r + cx, k = (i * (NS + 1) + j) * 3; pos[k] = sx - ox + lx * ca; pos[k + 1] = sy - oy + lx * sa; pos[k + 2] = zb * f + Math.sin(a) * rz; } }
      geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
    };
    shape({}); return { mesh, shape, y0, y1 };
  };
  // pulp: the hue is on the material (so it can die); the map carries only soft broad vessels, on the side that faces the viewer
  const pulpMat = () => new THREE.MeshPhysicalMaterial({ color: '#DC6072', roughness: 0.5, clearcoat: 0.22, clearcoatRoughness: 0.45, sheen: 0.5, sheenColor: new THREE.Color('#FFB3A8'), envMapIntensity: 0.6, emissive: '#3A0A12', emissiveIntensity: 0.4,
    map: tex(512, 1024, (c, w, h) => { c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, w, h); const R = mulberry32(12); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(190,150,150,${0.1 + R() * 0.12})`; c.beginPath(); c.ellipse(R() * w, R() * h, 30 + R() * 50, 60 + R() * 120, 0, 0, TAU); c.fill(); }
      c.filter = 'blur(3px)'; for (let i = 0; i < 5; i++) { const x0 = w * (0.3 + 0.1 * i), ph = R() * 6, am = 9 + R() * 9; c.strokeStyle = i % 2 ? 'rgba(120,70,120,0.5)' : 'rgba(150,50,60,0.62)'; c.lineWidth = 9 + R() * 7; c.lineCap = 'round'; c.beginPath(); for (let y = -10; y <= h * 0.93; y += 10) { const x = x0 + am * Math.sin((y / h) * TAU * 2.2 + ph) + (x0 - w / 2) * 0.25 * (y / h); if (y === -10) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke(); } c.filter = 'none'; }) });
  // the chamber of the immature premolar as the section shows it (half-width by height above the CEJ, mm; one horn in this plane)
  const CHAMBER = [[-1.5, 1.3], [0, 1.38], [1.1, 1.46], [1.6, 1.44], [1.9, 0.8], [2.5, 0.48], [3.3, 0.25], [3.95, 0.03]];
  const pulpProfile = (c, k = 0.97) => { const pts = [], END = c.uEnd, yb = c.at(END).y; pts.push([yb - 0.02, 0.03]); for (let u = END; u > 0.01; u -= 0.3) pts.push([c.at(u).y, c.radius(u) * k]); const yo = c.at(0).y; pts.push([yo, c.radius(0) * k]); for (const q of CHAMBER) if (q[0] > yo + 0.3) pts.push([q[0], q[1]]); return pts; };
  // K-file: a square blank twisted into fine flutes, 0.02 taper, then a round shank and a handle. Tip at the origin, body up +y.
  const mkFile = parent => { const g = new THREE.Group(), NR = 520, NS = 16, L = 24, pos = [], idx = [];
    for (let i = 0; i < NR; i++) { const s = (L * i) / (NR - 1), d = 0.3 + 0.02 * Math.min(s, 16), r = (d / 2) * Math.pow(Math.min(1, s / 0.5), 0.6) + 0.004, tw = (Math.min(s, 16.6) * TAU) / 1.5, sq = 1 - sm(inv(15.6, 16.9, s));
      for (let j = 0; j < NS; j++) { const a = (j / NS) * TAU, rr = lerp(r, (r * 0.92) / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))), sq); pos.push(Math.cos(a + tw) * rr, s, Math.sin(a + tw) * rr); if (i < NR - 1) { const k = i * NS + j, k1 = i * NS + ((j + 1) % NS); idx.push(k, k + NS, k1, k1, k + NS, k1 + NS); } } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); g.add(new THREE.Mesh(geo, tools.mat.steel(1.9, 0.22)));
    const hd = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.5, 10, 40), tools.mat.plastic('#2B59C3', 0.42)); hd.position.y = L + 4.6; g.add(hd); const st2 = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 1.1, 40), tools.mat.plastic('#1F3F8F', 0.5)); st2.position.y = 19; g.add(st2);
    parent.add(g); g.visible = false; return g; };

  // ══════════════════════════════════════════════════════════════ materials of the patchwork (local)
  // fibrous tissue: pale blue, broad soft wavy bands running along the canal
  const fibM = new THREE.MeshPhysicalMaterial({ roughness: 0.5, clearcoat: 0.45, clearcoatRoughness: 0.3, envMapIntensity: 0.7, emissive: '#1B2C44', emissiveIntensity: 0.5,
    map: tex(512, 512, (c, w, h) => { c.fillStyle = '#8FB4DE'; c.fillRect(0, 0, w, h); const R = mulberry32(4);
      for (let i = 0; i < 16; i++) { const x0 = (i + 0.5) * (w / 16), ph = R() * 6, am = 10 + R() * 12, wd = 16 + R() * 14; c.strokeStyle = i % 2 ? 'rgba(210,230,250,0.6)' : 'rgba(84,124,176,0.5)'; c.lineWidth = wd; c.lineCap = 'round'; c.beginPath(); for (let y = -20; y <= h + 20; y += 8) { const x = x0 + am * Math.sin((y / h) * TAU * 2 + ph); if (y === -20) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke(); } }, [2, 1]) });
  // cementum-like: cream, layered along the wall
  const cemM = new THREE.MeshPhysicalMaterial({ roughness: 0.45, clearcoat: 0.5, clearcoatRoughness: 0.25, envMapIntensity: 0.6,
    map: tex(256, 64, (c, w, h) => { for (let i = 0; i < 32; i++) { c.fillStyle = ['#F4EACB', '#E4D3A6', '#F0E3C0', '#D9C596'][i % 4]; c.fillRect(i * 8, 0, 8, h); } }, [1, 1]) });
  // bone-like: tan, with lens-shaped lacunae
  const boneTex = tex(256, 256, (c, w, h) => { c.fillStyle = '#C9A064'; c.fillRect(0, 0, w, h); const R = mulberry32(8); for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(232,204,150,${0.2 + R() * 0.2})`; c.beginPath(); c.ellipse(R() * w, R() * h, 20 + R() * 30, 10 + R() * 14, R() * 3, 0, TAU); c.fill(); }
    for (let i = 0; i < 9; i++) { const x = ((i % 3) + 0.25 + R() * 0.5) * (w / 3), y = (Math.floor(i / 3) + 0.25 + R() * 0.5) * (h / 3); c.fillStyle = '#5A3C1E'; c.beginPath(); c.ellipse(x, y, 15, 6.5, R() * 3, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,236,190,0.5)'; c.beginPath(); c.ellipse(x - 2, y - 7, 13, 2.5, 0, 0, TAU); c.fill(); } }, [0.9, 0.9]);
  const boneM = [new THREE.MeshPhysicalMaterial({ map: boneTex, roughness: 0.5, clearcoat: 0.7, clearcoatRoughness: 0.22, envMapIntensity: 0.8 }), new THREE.MeshPhysicalMaterial({ color: '#A8824C', roughness: 0.6 })];
  const barrierM = new THREE.MeshPhysicalMaterial({ color: '#F3E8C6', roughness: 0.7, clearcoat: 0.12, envMapIntensity: 0.4, emissive: '#5A5038', emissiveIntensity: 0.3 });
  const tipM = new THREE.MeshPhysicalMaterial({ color: '#FBF1D2', roughness: 0.5, clearcoat: 0.4, clearcoatRoughness: 0.3, envMapIntensity: 0.5, emissive: '#8A7A4A', emissiveIntensity: 0.5 });
  const goldM = new THREE.MeshStandardMaterial({ color: '#D9A93A', metalness: 1, roughness: 0.24, envMapIntensity: 2 });
  const navyM = new THREE.MeshPhysicalMaterial({ color: '#12204A', roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.15, envMapIntensity: 1.5 });
  const boneGeos = [0, 1, 2].map(k => { const R = mulberry32(21 + k), n = 5 + k, sh = new THREE.Shape(); for (let i = 0; i < n; i++) { const a = (i / n) * TAU + R() * 0.5, r = 0.72 + R() * 0.5, x = Math.cos(a) * r * 1.15, y = Math.sin(a) * r; if (i) sh.lineTo(x, y); else sh.moveTo(x, y); } sh.closePath(); return new THREE.ExtrudeGeometry(sh, { depth: 0.34, bevelEnabled: true, bevelThickness: 0.3, bevelSize: 0.26, bevelSegments: 5 }); });

  // The patchwork inside a canal. All parts hang on the tooth's group and follow the canal path.
  // set({ cem, fib: u of the top (null = none), bone: 0..1, nerve: 0..1 })
  const mkPatch = tooth => {
    const c = tooth.canals[0], g = tooth.group, END = c.uEnd, rad = u => c.radius(clamp(u, 0, END));
    const cem = tools.fill(null, { parent: g, path: c, radius: u => rad(u) * 0.99, uA: END - 1, uB: END - 0.05, material: cemM, endA: 'rough', endB: 'flat', pos: [0, 0, c.z], shrink: 1 }); cem.group.scale.z = 0.42;
    const fib = tools.fill(null, { parent: g, path: c, radius: u => rad(u) * 0.62, uA: END - 1, uB: END - 0.1, material: fibM, endA: 'dome', endB: 'dome', pos: [0, 0, c.z] }); fib.group.scale.z = 0.95;
    const us = [0.9, 0.76, 0.62, 0.48, 0.34, 0.2].map(f => f * END);
    const bones = us.map((u, i) => { const p = c.at(u), r = rad(u), s = r * (0.27 + 0.06 * (i % 3)), m = new THREE.Mesh(boneGeos[i % 3], boneM); m.position.set(p.x + (i % 2 ? 0.3 : -0.3) * r, p.y, c.z + r * 0.68); m.rotation.set(0.3 * Math.sin(i * 2.1), 0.34 * Math.cos(i * 1.7), i * 1.3); m.userData.s = s; g.add(m); return m; });
    const zf = c.z + Math.max(...us.map(rad)) * 0.7 + 0.22;
    const pts = []; for (let u = END - 0.15; u >= 0.9; u -= 0.25) { const p = c.at(u), r = rad(u); pts.push(new THREE.Vector3(p.x + 0.2 * r * Math.sin(u * 1.5 + 1), p.y, zf)); }
    const NS = 240, ng = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), NS, 0.03, 8), nerve = new THREE.Mesh(ng, new THREE.MeshBasicMaterial({ color: '#FFD76A' })); g.add(nerve);
    const set = (s = {}) => {
      cem.group.visible = s.cem != null && s.cem < END - 0.3; if (cem.group.visible) cem.update({ uA: s.cem });
      fib.group.visible = s.fib != null && s.fib < END - 0.4; if (fib.group.visible) fib.update({ uA: s.fib });
      const top = s.fib ?? END;
      bones.forEach((m, i) => { const q = ease.outBack(clamp((s.bone || 0) * bones.length - i)) * (us[i] > top + 0.3 || s.boneFree ? 1 : 0); m.visible = q > 0.01; m.scale.set(m.userData.s * q, m.userData.s * q, m.userData.s * 1.25 * q); });
      const n = clamp(s.nerve || 0); nerve.visible = n > 0.005; ng.setDrawRange(0, Math.round(n * NS) * 8 * 6);
    };
    // points of the thread in world space (for the 2D glow), from the root end up
    const thread = n => { const k = Math.max(2, Math.round(clamp(n) * (pts.length - 1)) + 1); return pts.slice(0, k).map(p => tooth.pt([p.x, p.y, p.z])); };
    return { set, thread, END, c, rad };
  };
  const threadGlow = (ctx, P, n, a = 1, w = 4) => { if (n <= 0.02 || a <= 0) return; const q = P.thread(n).map(pv); ctx.save(); ctx.beginPath(); ctx.rect(0, 560, OW, 728); ctx.clip(); polyline(ctx, q, { color: '#FFD76A', width: w, glow: 20, alpha: 0.6 * a }); ctx.restore(); };
  // pulp test probe: steel tip, gold collar, navy handle. Tip at the origin, body along +y.
  const mkProbe = rig => { const g = new THREE.Group(), steel = tools.mat.steel(1.8, 0.2), put = (geo, m, y) => { const k = new THREE.Mesh(geo, m); k.position.y = y; g.add(k); };
    put(new THREE.SphereGeometry(0.24, 24, 16), steel, 0.24); put(new THREE.CylinderGeometry(0.42, 0.24, 2.4, 32), steel, 1.44); put(new THREE.CylinderGeometry(0.8, 0.46, 1.0, 40), goldM, 3.1);
    put(new THREE.CylinderGeometry(0.92, 0.86, 24, 48), navyM, 15.6); put(new THREE.CylinderGeometry(0.98, 0.98, 0.7, 48), goldM, 6.2); put(new THREE.CylinderGeometry(0.98, 0.98, 0.7, 48), goldM, 27); g.scale.setScalar(1.5); rig.add(g); g.visible = false; return g; };
  const poseProbe = (g, p, q, tap = 0, a = -1.22) => { g.visible = q > 0.01; if (!g.visible) return; const d = (1 - q) * 26 + tap; g.rotation.set(0, 0, a); g.position.set(p.x - Math.sin(a) * d, p.y + Math.cos(a) * d, p.z); };

  // ══════════════════════════════════════════════════════════════ world: the tooth before treatment (pulp inside)
  const Vw = lazy(() => {
    const rig = st.rig('vital');
    const tooth = teeth.premolar(rig, { view: 'cut', openApex: 0.7, pulp: false, capRes: 80 });
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: 15.5, pad: 3.5, pxmm: 90, teeth: tissue.row([{ ext: tooth, crownW: 7.25 }], { center: 0 }) });
    polish(jaw, [tooth]);
    const c = tooth.canals[0], pm = pulpMat(), red = pm.color.clone(), dead = new THREE.Color('#6B574B'), em = pm.emissive.clone();
    const pulp = softBody(pulpProfile(c, 1.0), pm, { cx: pwl(Array.from({ length: 12 }, (_, i) => { const q = c.at(c.uEnd * (1 - i / 11)); return [q.y, q.x]; })) }); pulp.mesh.position.set(0, pulp.y0, c.z + 0.4); tooth.group.add(pulp.mesh);
    const P = mkPatch(tooth), probe = mkProbe(rig), H = tooth.dims.H;
    const lp = (x, y, z = 0) => tooth.pt([x, y, z]);
    // s: { dead 0..1, level 0..1 (pulp fill from the apex), nerve 0..1, probe 0..1, tap }
    const set = (s = {}) => {
      const d = s.dead || 0; pm.color.copy(red).lerp(dead, d); pm.emissive.copy(em).multiplyScalar(1 - d); pm.roughness = lerp(0.5, 0.85, d); pm.clearcoat = lerp(0.22, 0.05, d);
      pulp.mesh.visible = (s.level ?? 1) > 0.01; pulp.shape({ lvl: s.level ?? 1, thin: 0.2 * d }); pulp.mesh.scale.z = 1 - 0.25 * d;
      P.set({ nerve: s.nerve || 0 });
      poseProbe(probe, lp(2.9, H * 0.42, 2.6), s.probe || 0, s.tap || 0, -1.46);
    };
    return { rig, tooth, jaw, P, set, lp, H, apexY: tooth.dims.apexY };
  });

  // ══════════════════════════════════════════════════════════════ world: the treated tooth
  const TIP_A = 0.6, TIP_R = 98 / 60;             // root added: 36 px and 98 px at 60 px per mm (Lin 2017), drawn to scale
  const Hw = lazy(() => {
    const rig = st.rig('hero');
    const tooth = teeth.premolar(rig, { view: 'cut', openApex: 0.7, canals: 'shaped', restoration: false, pulp: false, capRes: 128, tubules: 2.2 });
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: 15.5, pad: 3.5, pxmm: 130, teeth: tissue.row([{ ext: tooth, crownW: 7.25 }], { center: 0 }) });
    polish(jaw, [tooth]);
    const c = tooth.canals[0], g = tooth.group, END = c.uEnd, rad = u => c.radius(clamp(u, 0, END)), H = tooth.dims.H, apexY = tooth.dims.apexY;
    const P = mkPatch(tooth);
    const clot = tools.fill(null, { parent: g, path: c, radius: rad, uA: END - 1, uB: END - 0.05, material: 'clot', endA: 'meniscus', endB: 'flat', pos: [0, 0, c.z] }); clot.group.scale.z = 0.36;
    const cap = tools.plug(null, { parent: g, path: c, radius: rad, uA: 0.5, uB: 2.9, pos: [0, 0, c.z] }); cap.group.scale.z = 0.9;
    // access restoration: fills the chamber and the access, flush with the occlusal outline, on the grey cap
    const ys = c.at(0.5).y, sealPts = [[ys - 0.02, 0.03], [ys, 0.92], [ys + 0.45, 0.92], [-1.5, 1.32], [0, 1.4], [1.1, 1.48], [1.6, 1.46], [1.85, 1.02], [6.3, 1.02], [6.6, 0.97], [6.84, 0.68], [6.95, 0.03]];
    const seal = softBody(sealPts, sealM, { zk: 0.8, zmax: 0.8 }); seal.mesh.position.set(c.at(0).x, sealPts[0][0], c.z - 0.55); g.add(seal.mesh);
    const gp = tools.fill(null, { parent: g, path: c, radius: u => rad(u) * 0.95, uA: 0.6, uB: END - 0.55, material: 'gp', endA: 'flat', endB: 'flat', pos: [0, 0, c.z] }); gp.group.scale.z = 0.9;
    const bar = tools.fill(null, { parent: g, path: c, radius: u => rad(u) * 0.985, uA: END - 0.55, uB: END - 0.03, material: barrierM, endA: 'flat', endB: 'flat', pos: [0, 0, c.z] }); bar.group.scale.z = 0.8;
    const file = mkFile(g), fileAt = u => { const q = c.at(clamp(u, 0, END)); return [q.x, q.y - (u < 0 ? u : u > END ? u - END : 0)]; };
    const ap = c.at(END), rc = rad(END), WALL = 0.62, CONV = 0.3;
    // the apical papilla under the open end
    const pap = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), new THREE.MeshPhysicalMaterial({ color: '#EFA0A2', roughness: 0.45, clearcoat: 0.5, clearcoatRoughness: 0.3, envMapIntensity: 0.75, emissive: '#3A1418', emissiveIntensity: 0.4 })); pap.scale.set(rc + 0.75, 0.62, 0.42); pap.position.set(ap.x, ap.y - 0.42, c.z - 0.25); g.add(pap);
    // new root: both walls grow on from the open end, converging
    const tips = [-1, 1].map(s => { const sh = new THREE.Shape(); sh.moveTo(s * rc, 0.06); sh.lineTo(s * (rc + WALL), 0.06); sh.lineTo(s * (rc + WALL), -0.8); sh.quadraticCurveTo(s * (rc + WALL - 0.04), -1, s * (rc + WALL * 0.5), -1); sh.quadraticCurveTo(s * (rc + 0.02), -1, s * rc, -0.84); sh.closePath();
      const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.04, bevelSegments: 2 }), tipM); m.matrixAutoUpdate = false; m.userData.s = s; g.add(m); return m; });
    const rimL = tissue.lesion(rig, jaw, { tooth: 0, root: 0, size: 0, style: 'void', color: '#C23A44', soft: 0.5 });
    const coreL = tissue.lesion(rig, jaw, { tooth: 0, root: 0, size: 0, style: 'void', color: '#2A0C12', soft: 0.35 });
    const probe = mkProbe(rig);
    // a whole pulp, loose (b10, cover): the canal's own outline as a soft red body
    const pulpB = softBody(pulpProfile(c, 0.95), pulpMat()), PH = (pulpB.y0 + pulpB.y1) / 2 + 0.6, pulp = new THREE.Group(); pulp.add(pulpB.mesh); rig.add(pulp);
    { const th = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 30, 8), new THREE.MeshBasicMaterial({ color: '#FFD76A' })); th.position.y = pulpB.y1 - PH + 15; th.name = 'thread'; pulp.add(th); }
    const lp = (x, y, z = 0) => tooth.pt([x, y, z]), cu = (u, dx = 0, z = 0.3) => { const p = c.at(u); return lp(p.x + dx, p.y, c.z + z); };
    // s: { clot: u of its top, cap, seal: bool, cem, fib, bone, nerve (patch), gp: u of the top of the gutta-percha, bar: bool, file: u of the tip,
    //      tip: mm of new root, pap: bool, lesion mm, was mm, halo 0..1, probe 0..1, tap, pulp: [x, y, rot, z] | null, hang: bool }
    const set = (s = {}) => {
      P.set(s);
      clot.group.visible = s.clot != null && s.clot < END - 0.25; if (clot.group.visible) clot.update({ uA: s.clot });
      cap.group.visible = !!s.cap;
      gp.group.visible = s.gp != null; if (gp.group.visible) gp.update({ uA: s.gp, uB: s.gp + (END - 1.15) });
      bar.group.visible = !!s.bar;
      file.visible = s.file != null && s.file > -30; if (file.visible) { const q = fileAt(s.file); file.position.set(q[0], q[1], c.z + 0.12); file.rotation.y = s.file * 2.2; }
      const L = s.tip || 0; tips.forEach(m => { m.visible = L > 0.02; const Ly = Math.max(0.02, L), k = m.userData.s * CONV * Ly; m.matrix.set(1, k, 0, ap.x, 0, Ly, 0, ap.y, 0, 0, 1, c.z - 0.3, 0, 0, 0, 1); m.matrixWorldNeedsUpdate = true; });
      const Ls = s.lesion || 0; rimL.update({ size: Ls > 0.05 ? Ls + 0.5 * (s.halo ?? 1) : 0 }); coreL.update({ size: Ls, was: s.was || 0 });
      pap.visible = s.pap !== false && Ls < 0.05 && !(s.was > 0); pap.position.y = ap.y - 0.42 - L; pap.scale.x = rc + 0.75 - CONV * L * 0.6;
      poseProbe(probe, lp(3.0, H * 0.6, 2.7), s.probe || 0, s.tap || 0, s.pa ?? -1.22);
      seal.mesh.visible = !!s.seal; pulp.visible = !!s.pulp; if (s.pulp) { const o = lp(0, 0, 0), q = s.pulp; pulp.position.set(o.x + q.x, o.y + q.y, q.z ?? 1.5); pulp.rotation.set(0, 0, q.rot || 0); pulp.scale.setScalar(q.k || 1); pulpB.shape({ fold: q.fold || 0, hinge: PH, soft: 2.3, zback: q.zback || 0, org: PH }); pulp.getObjectByName('thread').visible = !!s.hang; }
    };
    return { rig, tooth, jaw, c, END, H, apexY, P, set, lp, cu, rc, WALL, ap, rad, coreL };
  });
  const aimH = (W, lx, ly, sx, sy, ppm, o) => { const p = W.lp(lx, ly); st.aim(p.x, p.y, sx, sy, ppm, o); };
  // the tooth after regenerative treatment (patchwork in place), and after apexification
  const REGEN = H => ({ seal: true, cap: true, clot: 2.8, cem: 3.0, fib: 3.1, bone: 1, nerve: 1 });
  const APEXI = H => ({ seal: true, gp: 0.6, bar: true });

  // ══════════════════════════════════════════════════════════════ world: twelve stained slides on a ledge
  const Rw = lazy(() => {
    const rig = st.rig('rack'), N = 12, PX = 7.4;
    const glassM = tools.glassMaterial({ tint: '#CFE2FF', body: 0.1, rim: 0.55, spec: 2.2 });
    const slides = Array.from({ length: N }, (_, i) => {
      const g = new THREE.Group(), R = mulberry32(40 + i);
      const stain = tex(128, 384, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#F4F1E8'; c.fillRect(0, 0, w, 84); c.fillStyle = '#12306E'; c.fillRect(0, 70, w, 14); c.fillStyle = '#5A6478'; c.font = '800 40px Inter, Arial, sans-serif'; c.textAlign = 'center'; c.fillText(String(i + 1).padStart(2, '0'), w / 2, 52);
        const cx = w / 2 + (R() - 0.5) * 14, cy = 232 + (R() - 0.5) * 30; for (let k = 0; k < 16; k++) { c.fillStyle = k % 3 === 0 ? `rgba(126,84,170,${0.4 + R() * 0.3})` : `rgba(232,120,160,${0.4 + R() * 0.3})`; c.beginPath(); c.ellipse(cx + (R() - 0.5) * 44, cy + (R() - 0.5) * 120, 12 + R() * 20, 16 + R() * 34, R() * 3, 0, TAU); c.fill(); } });
      const face = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 17.4), new THREE.MeshBasicMaterial({ map: stain, transparent: true })); face.position.z = 0.02; face.renderOrder = 4; g.add(face);
      const gl = new THREE.Mesh(new THREE.BoxGeometry(6, 18, 0.35), glassM); gl.renderOrder = 3; g.add(gl);
      g.position.set((i - (N - 1) / 2) * PX, 9.4, 0); g.rotation.x = -0.16; rig.add(g); return g; });
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(N * PX + 3, 2.2, 6), navyM); ledge.position.set(0, -0.8, 0); rig.add(ledge);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(N * PX + 3.3, 0.3, 6.3), goldM); trim.position.set(0, 0.35, 0); rig.add(trim);
    const set = n => slides.forEach((g, i) => { const q = ease.out3(clamp(n * N - i)); g.visible = q > 0.01; g.position.y = 9.4 + (1 - q) * 7; });
    return { rig, set, W: N * PX };
  });

  // ══════════════════════════════════════════════════════════════ world: two immature upper incisors
  const Iw = lazy(() => {
    const rig = st.rig('front');
    const tR = teeth.incisor(rig, { view: 'cut', openApex: 0.7, canals: 'shaped', restoration: 'composite', pulp: false, capRes: 72 });
    const tA = teeth.incisor(rig, { view: 'cut', openApex: 0.7, canals: 'shaped', restoration: 'composite', pulp: false, capRes: 72 });
    const jaw = tissue.jaw(rig, { arch: 'mandible', depth: 15, pad: 1.5, pxmm: 70, teeth: tissue.row([{ kind: 'incisor' }, { ext: tR }, { ext: tA }, { kind: 'incisor' }]) });
    polish(jaw, [tR, tA]);
    const home = tR.group.position.clone(), P = mkPatch(tR);
    const mk = (h, o) => { const c = h.canals[0]; return tools.fill(null, { parent: h.group, path: c, pos: [0, 0, c.z], ...o(c, u => c.radius(clamp(u, 0, c.uEnd))) }); };
    for (const h of [tR, tA]) { const Hh = h.dims.H, sl = mk(h, (c, rad) => ({ radius: u => lerp(rad(0) * 1.05, 2.0, clamp(-u / (Hh - 2.4))), uA: -(Hh - 1.7), uB: 0.5, material: sealM, endA: 'dome', endB: 'flat' })); sl.group.scale.z = 0.16; }
    const cap = mk(tR, (c, rad) => ({ radius: rad, uA: 0.4, uB: 2.6, material: 'mta', endA: 'rough', endB: 'rough' })); cap.group.scale.z = 0.9;
    const gp = mk(tA, (c, rad) => ({ radius: u => rad(u) * 0.95, uA: 0.5, uB: c.uEnd - 0.55, material: 'gp', endA: 'flat', endB: 'flat' })); gp.group.scale.z = 0.9;
    const bar = mk(tA, (c, rad) => ({ radius: u => rad(u) * 0.985, uA: c.uEnd - 0.55, uB: c.uEnd - 0.03, material: barrierM, endA: 'flat', endB: 'flat' })); bar.group.scale.z = 0.8;
    // the socket behind the regeneration tooth: a dark shaded hollow that shows when the tooth loosens
    const sock = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 13), new THREE.MeshPhysicalMaterial({ color: '#2A1014', roughness: 0.5, clearcoat: 0.5 })); sock.position.set(home.x, home.y - 6.2, -0.7); jaw.group.add(sock);
    P.set({ cem: 2.7, fib: 2.8, bone: 1, nerve: 1 });
    // loose: 0..1
    const set = loose => { tR.group.position.set(home.x + 0.2 * loose, home.y + 1.1 * loose, home.z); tR.group.rotation.z = 0.085 * loose; };
    return { rig, jaw, tR, tA, P, set };
  });

  // ══════════════════════════════════════════════════════════════ world: thirty trial reports
  const NP = 30;
  const Pw = lazy(() => {
    const rig = st.rig('paper');
    const paper = new THREE.MeshStandardMaterial({ color: '#F4F1E6', roughness: 0.85, envMapIntensity: 0.5, emissive: '#8A8676', emissiveIntensity: 0.3 }), paper2 = new THREE.MeshStandardMaterial({ color: '#BDB8A8', roughness: 0.85, envMapIntensity: 0.5, emissive: '#55524A', emissiveIntensity: 0.3 }), edge = new THREE.MeshStandardMaterial({ color: '#FFFDF2', roughness: 0.6, emissive: '#B8B4A2', emissiveIntensity: 0.55 });
    const top = new THREE.MeshStandardMaterial({ roughness: 0.8, envMapIntensity: 0.5, map: tex(512, 288, (c, w, h) => { c.fillStyle = '#E2DED0'; c.fillRect(0, 0, w, h); c.fillStyle = '#12306E'; c.fillRect(0, 0, w, 86); c.fillStyle = '#E2B13C'; c.fillRect(0, 86, w, 9);
      c.fillStyle = '#F4F1E8'; c.font = '800 44px Inter, Arial, sans-serif'; c.fillText('TRIAL REPORT', 26, 58); c.fillStyle = '#9A968A'; for (let i = 0; i < 4; i++) c.fillRect(26, 132 + i * 38, i === 3 ? 220 : 450 - (i % 3) * 40, 14); }) });
    const sheets = Array.from({ length: NP }, (_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(16, 9, 0.08), i === NP - 1 ? [edge, edge, edge, edge, top, paper] : [edge, edge, edge, edge, i % 2 ? paper2 : paper, paper]); rig.add(m); return m; });
    // n: how many have landed (fractional = one on its way)
    const set = n => sheets.forEach((m, i) => { const q = ease.out3(clamp(n - i)); m.visible = q > 0.01; m.position.set(0.55 * Math.sin(i * 2.4), -i * 0.3 + (1 - q) * 5, i * 0.1 + (1 - q) * 2); m.rotation.z = 0.05 * Math.sin(i * 1.7) + (1 - q) * 0.2; });
    return { rig, set };
  });

  // ══════════════════════════════════════════════════════════════ 2D: microscope fields (built once)
  const fields = lazy(() => {
    const mk = mixed => { const S = 440, K2 = 1.5, cv = new OffscreenCanvas(S * K2, S * K2), c = cv.getContext('2d'), R = mulberry32(mixed ? 77 : 33); c.scale(K2, K2);
      c.fillStyle = '#86A9D6'; c.fillRect(0, 0, S, S);
      for (let i = 0; i < 13; i++) { const y0 = (i + 0.5) * (S / 13), ph = R() * 6, am = 9 + R() * 10; c.strokeStyle = i % 2 ? 'rgba(206,226,248,0.6)' : 'rgba(72,110,164,0.5)'; c.lineWidth = 16 + R() * 12; c.lineCap = 'round'; c.beginPath(); for (let x = -20; x <= S + 20; x += 8) { const y = y0 + am * Math.sin((x / S) * TAU * 1.5 + ph) + (x - S / 2) * 0.12; if (x === -20) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke(); }
      // soft stain shading, and the small dark nuclei of the fibrous tissue (dots, never strokes)
      for (let i = 0; i < 16; i++) { const x = R() * S, y = R() * S, r = 50 + R() * 70, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, i % 2 ? 'rgba(150,120,200,0.2)' : 'rgba(235,245,255,0.16)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
      for (let i = 0; i < 90; i++) { c.fillStyle = 'rgba(40,60,120,0.55)'; c.beginPath(); c.ellipse(R() * S, R() * S, 3.6, 2, 0.2, 0, TAU); c.fill(); }
      // cementum-like: layered cream band along one side
      for (let k = 0; k < 4; k++) { c.strokeStyle = ['#F4EACB', '#DCC896', '#F0E3C0', '#CDB884'][k]; c.lineWidth = 15; c.beginPath(); c.arc(S * 0.5, S * 1.42, S * 1.02 + k * 14, 0, TAU); c.stroke(); }
      // bone-like islands with lacunae
      const isl = mixed ? [[120, 120, 60], [318, 236, 54], [226, 60, 40]] : [[120, 130, 62], [310, 170, 58], [210, 285, 50], [330, 60, 38]];
      for (const [x, y, r] of isl) { const n = 7; c.beginPath(); for (let i = 0; i < n; i++) { const a = (i / n) * TAU + R(), rr = r * (0.75 + R() * 0.45); const px = x + Math.cos(a) * rr * 1.2, py = y + Math.sin(a) * rr; if (i) c.lineTo(px, py); else c.moveTo(px, py); } c.closePath(); const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, 4, x, y, r * 1.4); g.addColorStop(0, '#E2BE82'); g.addColorStop(1, '#B98F52'); c.fillStyle = g; c.fill(); c.strokeStyle = '#8A6A3C'; c.lineWidth = 4; c.lineJoin = 'round'; c.stroke();
        for (let i = 0; i < 6; i++) { c.fillStyle = '#5A3C1E'; c.beginPath(); c.ellipse(x + (R() - 0.5) * r * 1.1, y + (R() - 0.5) * r * 0.8, 8, 3.5, R() * 3, 0, TAU); c.fill(); } }
      // pulp-like tissue: a loose pink cellular area, stippled with nuclei, with a few small vessels cut across
      if (mixed) { const x = 158, y = 268; for (const [dx, dy, rx, ry] of [[0, 0, 92, 70], [-46, 26, 58, 48], [52, -20, 60, 46], [20, 40, 66, 40]]) { const g = c.createRadialGradient(x + dx, y + dy, 6, x + dx, y + dy, rx); g.addColorStop(0, 'rgba(250,190,204,0.95)'); g.addColorStop(0.7, 'rgba(244,168,188,0.85)'); g.addColorStop(1, 'rgba(244,168,188,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(x + dx, y + dy, rx, ry, 0.3, 0, TAU); c.fill(); }
        for (let i = 0; i < 120; i++) { const a = R() * TAU, rr = Math.sqrt(R()), px = x + Math.cos(a) * rr * 92 + 6, py = y + Math.sin(a) * rr * 64 + 6; c.fillStyle = i % 3 ? 'rgba(122,70,150,0.85)' : 'rgba(170,80,130,0.8)'; c.beginPath(); c.arc(px, py, 2.6 + R() * 1.6, 0, TAU); c.fill(); }
        for (const [dx, dy, r] of [[-30, -10, 11], [34, 18, 9], [6, -34, 8]]) { c.fillStyle = '#FFE1E6'; c.strokeStyle = '#D2405A'; c.lineWidth = 4.5; c.beginPath(); c.arc(x + dx, y + dy, r, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#E2485A'; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(x + dx + (k - 1) * r * 0.42, y + dy + ((k % 2) - 0.5) * r * 0.4, r * 0.24, 0, TAU); c.fill(); } } }
      return cv; };
    return [mk(false), mk(true)];
  });
  const field = (ctx, cv, cx, cy, r, t, t0) => { const q = prog(t, t0, 0.45, ease.outBack); if (q <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(q * 2); ctx.translate(cx, cy); ctx.scale(0.8 + 0.2 * q, 0.8 + 0.2 * q);
    glow(ctx, 0, 0, r * 1.5, '#7FB0FF', 0.12);
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip(); const d = 8 * Math.sin(t * 0.8 + cx); ctx.drawImage(cv, -r - 14 + d, -r - 14, 2 * r + 28, 2 * r + 28);
    const g = ctx.createRadialGradient(0, 0, r * 0.55, 0, 0, r); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,10,0.6)'); ctx.fillStyle = g; ctx.fillRect(-r, -r, 2 * r, 2 * r);
    const hg = ctx.createLinearGradient(-r, -r, r * 0.3, r * 0.3); hg.addColorStop(0, 'rgba(255,255,255,0.22)'); hg.addColorStop(0.5, 'rgba(255,255,255,0)'); ctx.fillStyle = hg; ctx.fillRect(-r, -r, 2 * r, 2 * r); ctx.restore();
    ctx.lineWidth = 18; ctx.strokeStyle = '#0B1020'; ctx.beginPath(); ctx.arc(0, 0, r + 7, 0, TAU); ctx.stroke(); { const rg = ctx.createLinearGradient(-r, -r, r, r); rg.addColorStop(0, '#5C6C8E'); rg.addColorStop(0.5, '#141B2E'); rg.addColorStop(1, '#3A4868'); ctx.lineWidth = 8; ctx.strokeStyle = rg; ctx.beginPath(); ctx.arc(0, 0, r + 9, 0, TAU); ctx.stroke(); } ctx.lineWidth = 3; ctx.strokeStyle = rgba('#9FB6E0', 0.6); ctx.beginPath(); ctx.arc(0, 0, r + 14, 0, TAU); ctx.stroke(); ctx.strokeStyle = rgba('#FFFFFF', 0.18); ctx.beginPath(); ctx.arc(0, 0, r - 1, 0, TAU); ctx.stroke();
    ctx.restore(); };

  // small 2D helpers
  const tickIcon = (ctx, x, y, r, col) => { circle(ctx, x, y, r, { fill: col }); ctx.save(); ctx.strokeStyle = '#0A0E18'; ctx.lineWidth = r * 0.26; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x - r * 0.42, y + r * 0.02); ctx.lineTo(x - r * 0.1, y + r * 0.34); ctx.lineTo(x + r * 0.46, y - r * 0.32); ctx.stroke(); ctx.restore(); };
  const crossIcon = (ctx, x, y, r, col) => { circle(ctx, x, y, r, { fill: col }); ctx.save(); ctx.strokeStyle = '#0A0E18'; ctx.lineWidth = r * 0.26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - r * 0.36, y - r * 0.36); ctx.lineTo(x + r * 0.36, y + r * 0.36); ctx.moveTo(x + r * 0.36, y - r * 0.36); ctx.lineTo(x - r * 0.36, y + r * 0.36); ctx.stroke(); ctx.restore(); };
  // a plate with a kicker and a big word, a leader to a point of the picture
  const goal = (ctx, t, t0, x, y, w, kick, word, col, icon, pt, o = {}) => enter(ctx, t, t0, p => {
    if (pt) { const ex = pt[0] > x + w / 2 ? x + w : x, ey = y + 60; line(ctx, ex, ey, pt[0], pt[1], { color: col, width: 3, glow: 10, alpha: 0.9 }); circle(ctx, pt[0], pt[1], 9, { fill: col }); }
    rrect(ctx, x, y, w, 120, 18, { fill: rgba('#070A11', 0.9), stroke: rgba(col, o.outline ? 0.9 : 0.6), width: o.outline ? 3 : 2, dash: o.outline ? [10, 8] : null, shadow: 30 });
    if (icon === 'tick') tickIcon(ctx, x + 56, y + 60, 30, col); else if (icon === 'cross') crossIcon(ctx, x + 56, y + 60, 30, col); else { circle(ctx, x + 56, y + 60, 28, { stroke: col, width: 4 }); circle(ctx, x + 56, y + 60, 8, { fill: col }); }
    mono(ctx, kick, x + 104, y + 44, { size: 30, color: col, weight: 800 }); disp(ctx, word, x + 102, y + 98, { size: 50, color: C.ink });
  });
  const nameTag = (ctx, s, x, y, col, a, al = 'left') => { if (a <= 0) return; const w = measure(ctx, s, { size: 30, weight: 800, fam: F.mono, track: 3 }) + 40, x0 = al === 'right' ? x - w : al === 'center' ? x - w / 2 : x; rrect(ctx, x0, y - 40, w, 58, 10, { fill: rgba('#070A11', 0.88), stroke: rgba(col, 0.7), width: 2, alpha: a }); mono(ctx, s, x0 + 20, y, { size: 30, weight: 800, color: col, alpha: a }); };

  // ══════════════════════════════════════════════════════════════ scenes
  const T = { b2: B.b2.t0, b3: B.b3.t0, b4: B.b4.t0, b5: B.b5.t0, b6: B.b6.t0, b7: B.b7.t0, b8: B.b8.t0, b9: B.b9.t0, b10: B.b10.t0 };

  // ---- b1: the immature premolar with its pulp. "died": the pulp turns grey-brown and shrinks from the walls. "Then": the probe
  //          comes in; "passed": it touches the crown, gold glow; second "pulp": a gold thread flickers up the canal, camera dives.
  const tDied = at('b1', 'died') - 0.05, tThen = at('b1', 'then'), tPass = at('b1', 'passed'), tPulp2 = at('b1', 'pulp', 1);
  const CROWN = [[2.5, 0], [3.3, 2.2], [3.6, 3.8], [3.3, 5.1], [2.3, 5.85], [1.0, 6.25], [0, 6.6], [-1.0, 6.25], [-2.3, 5.85], [-3.3, 5.1], [-3.6, 3.8], [-3.3, 2.2], [-2.5, 0]];
  const s1 = {
    id: 'hook', t0: 0, t1: T.b2 + 0.25, accent: '#B23A3A', fadeIn: 0,
    state(t) { const fl = inv(tPulp2, tPulp2 + 0.5, t); return { dead: ease.io2(inv(tDied, tDied + 0.55, t)), probe: ease.out3(inv(tThen - 0.05, tPass, t)), tap: 0.5 * Math.exp(-Math.max(0, t - tPass) * 6) * (t > tPass ? Math.abs(Math.sin((t - tPass) * 14)) : 0), nerve: fl }; },
    draw(ctx, t) {
      const W = Vw(), s = this.state(t), z = ease.io2(inv(tPulp2 + 0.05, T.b2 + 0.3, t)), pre = ease.out3(inv(-1.2, 1.4, t));
      aimH(W, 0, lerp(0, W.apexY * 0.55, z), lerp(470, 540, z), lerp(800, 900, z), lerp(lerp(37, 40, pre), 120, z), { az: lerp(-0.2, 0.05, pre) + 0.1 * z, el: 0.04 });
      const pk = prog(t, tPass, 0.3), cr = pv(W.lp(0, W.H * 0.55, 1));
      if (pk > 0 && !kit.pass.cover) glow(ctx, cr[0], cr[1], 300 * (1 + 0.6 * z), GOLD, (0.32 + 0.1 * Math.sin((t - tPass) * 9)) * pk * (1 - z));
      st.draw(ctx, W.rig, t, tt => W.set(this.state(tt)), { ...JL(t), bloom: 0.22 });
      fadeTop(ctx, 440, 520); eraseBelow(ctx, 1295, 1345);
      if (kit.pass.cover) return;
      threadGlow(ctx, W.P, s.nerve, (0.6 + 0.4 * Math.sin(t * 31)) * s.nerve);
      const pm = pv(W.lp(-0.2, W.apexY * 0.45, 1));
      tagIn(ctx, pm[0], pm[1], -150, -40, 'PULP', sw(t, 0.05, tDied + 0.1, 0.25), RED);
      const ap = pv(W.lp(0, W.apexY, 1));
      tagIn(ctx, ap[0] + 60, ap[1], 130, -70, 'OPEN ROOT END', sw(t, 0.3, tThen + 0.2, 0.3), C.ink);
      tagIn(ctx, cr[0] + 60, cr[1] + 60, 150, 150, 'PULP TEST: PASSED', sw(t, tPass + 0.05, tPulp2 + 0.45, 0.2), GOLD, 30);
      // the gold glow runs round the crown outline, from where the probe touches
      if (pk > 0 && z < 1) { const o = CROWN.map(q => pv(W.lp(q[0], q[1], 1))); polyline(ctx, o, { color: '#FFE08A', width: 6, glow: 26, alpha: (0.75 + 0.2 * Math.sin((t - tPass) * 9)) * (1 - z) * (1 - 0.5 * inv(tPass + 0.5, tPulp2 + 0.3, t)), p: ease.out3(inv(tPass, tPass + 0.4, t)) }); }
    },
  };

  // ---- b2: inside the canal, between its two dentin walls. One tissue per word.
  const tCanal = at('b2', 'canal') - 0.06, tNerve = at('b2', 'nerve') - 0.08, tFib = at('b2', 'fibrous') - 0.08, tBone = at('b2', 'bone-like') - 0.08, tCem = at('b2', 'cementum-like') - 0.08, tCase = at('b2', 'case');
  const s2 = {
    id: 'patch', t0: T.b2 - 0.25, t1: T.b3 + 0.25, accent: '#2A5FD0',
    state(t) { const H = Hw(), E = H.END, back = ease.io2(inv(T.b3 - 0.25, T.b3 + 0.45, t)), g = (t0, d) => ease.io2(inv(t0, t0 + d, t));
      return { pap: true, nerve: ease.out2(inv(tCanal - 0.12, tCanal + 0.95, t)) * (1 - back), fib: lerp(lerp(E, 1.2, g(tFib, 0.8)), E, back), bone: g(tBone, 0.5) * (1 - back), cem: lerp(lerp(E, 0.9, g(tCem, 0.7)), E, back) }; },
    draw(ctx, t) {
      const H = Hw(), s = this.state(t), z = inv(this.t0, this.t1, t), p = H.c.at(H.END * 0.56), push = ease.io2(inv(this.t0, tCanal + 0.35, t));
      aimH(H, p.x, p.y, 540, lerp(900, 950, push), lerp(120, 186, push) + 14 * z, { az: lerp(-0.16, 0.14, z), el: 0.04 });
      st.draw(ctx, H.rig, t, tt => H.set(this.state(tt)), { ...JL(t), bloom: 0.22 });
      clearHead(ctx, 1); eraseBelow(ctx, 1290, 1345);
      threadGlow(ctx, H.P, s.nerve, 0.6 + 0.25 * Math.sin(t * 5), 2.5);
      hud.badge(ctx, 930, 1236, 'case', { t, t0: tCase - 0.3, text: 'ONE TOOTH', size: 30, align: 'right' });
      const out = T.b3 - 0.2, A = (u, dx) => pv(H.cu(u, dx, 0.8));
      const wl = pv(H.cu(H.END * 0.42, -H.rad(H.END * 0.42) - 0.6, 0.2));
      tagIn(ctx, wl[0], wl[1], -40, 150, 'DENTIN WALL', sw(t, T.b2 + 0.25, tFib, 0.3), C.mute);
      let q = A(H.END * 0.3, 0.1); tagIn(ctx, q[0], q[1], 190, -90, 'NERVE FIBERS', sw(t, tNerve + 0.1, out, 0.3), GOLD, 30);
      q = A(H.END * 0.5, -0.25); tagIn(ctx, q[0], q[1], -200, 40, 'FIBROUS', sw(t, tFib + 0.1, out, 0.3), FIB, 30);
      q = A(H.END * 0.48, 0.3 * H.rad(H.END * 0.48)); tagIn(ctx, q[0], q[1], 190, 90, 'BONE-LIKE', sw(t, tBone + 0.1, out, 0.3), BONE, 30);
      q = A(H.END * 0.8, -H.rad(H.END * 0.8) * 0.88); tagIn(ctx, q[0], q[1], -150, 70, 'CEMENTUM-LIKE', sw(t, tCem + 0.1, out, 0.3), CEM, 30);
    },
  };

  // ---- b3: rewind. Empty canal, a file to just past the open end and out; blood rises from the root end; a cap seals it; tissue starts to climb in.
  const tDraws = at('b3', 'draws'), tBlood = at('b3', 'blood') - 0.08, tImm = at('b3', 'immature'), tRoot = at('b3', 'root'), tGrow = at('b3', 'grow') - 0.1, tEndo = at('b3', 'endodontics');
  const s3 = {
    id: 'blood', t0: T.b3 - 0.25, t1: T.b4 + 0.25, accent: '#B23A3A',
    state(t) { const H = Hw(), E = H.END, dn = ease.io2(inv(tEndo - 0.25, tDraws - 0.02, t)), up = ease.io2(inv(tDraws + 0.12, tBlood + 0.3, t)), gr = ease.io2(inv(tGrow, tGrow + 0.9, t));
      return { pap: true, file: up < 1 ? lerp(-27, E + 0.7, dn) - up * (E + 27) : null, clot: t > tBlood ? lerp(E, 2.9, ease.io2(inv(tBlood, tBlood + 1.0, t))) : null, cap: t > tImm + 0.2, seal: t > tRoot + 0.15,
        cem: gr > 0 ? lerp(E, E - 2.4, gr) : null, fib: gr > 0 ? lerp(E, E - 2.0, gr) : null, bone: 0.18 * inv(0.5, 1, gr), boneFree: false }; },
    draw(ctx, t) {
      const H = Hw(), s = this.state(t), z = ease.io2(inv(this.t0, this.t0 + 1.4, t)), z2 = inv(this.t0, this.t1, t);
      aimH(H, 0, lerp(H.apexY * 0.56, H.apexY * 0.5, z), 540, lerp(950, 940, z), lerp(200, 62, z) + 3 * z2, { az: lerp(0.12, -0.1, z2), el: 0.04 });
      st.draw(ctx, H.rig, t, tt => H.set(this.state(tt)), { ...JL(t), bloom: 0.2 });
      fadeTop(ctx, 520, 650); eraseBelow(ctx, 1290, 1345);
      const ap = pv(H.cu(H.END, H.rc + 0.4, 0.3)), ft = pv(H.cu(H.END + 0.7, 0, 0.3));
      tagIn(ctx, ap[0], ap[1], 110, 90, 'OPEN ROOT END', sw(t, T.b3 + 0.2, tDraws - 0.1, 0.3), C.ink);
      tagIn(ctx, ft[0], ft[1], -120, 70, 'FILE JUST PAST THE END', sw(t, tDraws - 0.1, tBlood + 0.15, 0.2), C.steel || '#C9D2DE');
      const cl = pv(H.cu(lerp(H.END, 5.2, inv(tBlood, tBlood + 1, t)), 0.3, 0.6));
      tagIn(ctx, cl[0], cl[1], 190, -30, 'BLOOD CLOT', sw(t, tBlood + 0.25, tGrow + 0.1, 0.3), RED, 30);
      const cp = pv(H.cu(1.6, 0.6, 0.9));
      tagIn(ctx, cp[0], cp[1], 190, 40, 'SEALED', sw(t, tImm + 0.35, tGrow - 0.1, 0.3), C.ink);
      const tg = pv(H.cu(H.END - 1.2, -0.4, 0.8));
      tagIn(ctx, tg[0], tg[1], -170, -90, 'NEW TISSUE GROWS IN', sw(t, tGrow + 0.3, this.t1 - 0.2, 0.3), CEM, 30);
    },
  };

  // ---- b4a: the name promises pulp: a whole red pulp rises in the canal
  const tProm = at('b4', 'promises') - 0.1, tPulp4 = at('b4', 'pulp') - 0.05, tFew = at('b4', 'few') - 0.1, tHum = at('b4', 'human'), tRep = at('b4', 'repair') - 0.08, tMix = at('b4', 'mixed') - 0.08, tStud = at('b4', 'studies');
  const s4a = {
    id: 'promise', t0: T.b4 - 0.25, t1: tFew + 0.3, accent: '#B23A3A',
    state(t) { return { dead: 0, level: ease.io2(inv(tProm, tPulp4 + 0.25, t)) }; },
    draw(ctx, t) {
      const W = Vw(), z = inv(this.t0, this.t1, t);
      aimH(W, 0, 0, 330, 830, lerp(38, 41, z), { az: lerp(0.16, 0.02, z), el: 0.04 });
      const g0 = pv(W.lp(0, W.apexY * 0.4, 0)); glow(ctx, g0[0], g0[1], 280, RED, 0.2 * inv(tProm, tPulp4 + 0.3, t));
      st.draw(ctx, W.rig, t, tt => W.set(this.state(tt)), { ...JL(t), bloom: 0.24 });
      clearHead(ctx, 1); eraseBelow(ctx, 1290, 1345);
      enter(ctx, t, at('b4', 'name') - 0.1, () => { panel(ctx, 600, 640, 420, 190, { accent: RED }); mono(ctx, 'THE NAME', 630, 692, { size: 30 }); disp(ctx, 'Regenerative', 630, 752, { size: 54 }); disp(ctx, 'endodontics', 630, 808, { size: 54 }); });
      const pm = pv(W.lp(0.5, W.apexY * 0.45, 1));
      enter(ctx, t, tPulp4, () => { line(ctx, pm[0], pm[1], 640, 960, { color: RED, width: 3, glow: 10 }); circle(ctx, pm[0], pm[1], 9, { fill: RED }); rrect(ctx, 640, 900, 300, 130, 18, { fill: rgba('#070A11', 0.9), stroke: rgba(RED, 0.7), width: 2 }); hud.numeral(ctx, 'Pulp', 668, 1000, t - tPulp4, { size: 96, color: RED }); });
    },
  };
  // ---- b4b: twelve slides; two microscope fields: repair, mixed
  const s4b = {
    id: 'slides', t0: tFew - 0.2, t1: T.b5 + 0.25, accent: '#6A4FD8',
    draw(ctx, t) {
      const R = Rw(), z = inv(this.t0, this.t1, t);
      st.aim(0, 9, 540, 706, 10.6 + 0.3 * z, { az: lerp(0.22, -0.16, z), el: 0.24 });
      st.draw(ctx, R.rig, t, tt => R.set(inv(tFew, tStud, tt)), { ...TL, exposure: 0.8, bloom: 0.24 });
      clearHead(ctx, 1);
      enter(ctx, t, tHum - 0.25, () => { panel(ctx, 60, 842, 960, 122, { accent: GOLD }); hud.numeral(ctx, '12', 92, 946, t - tHum, { size: 116, color: GOLD }); disp(ctx, 'human histology studies', 256, 928, { size: 54, alpha: prog(t, tHum + 0.1, 0.3) }); });
      const F2 = fields(), FR = 138, FY = 1182;
      field(ctx, F2[0], 290, FY, FR, t, tRep); field(ctx, F2[1], 760, FY, FR, t, tMix);
      if (t > tRep) disp(ctx, 'Repair', 290, 1016, { size: 54, color: FIB, align: 'center', alpha: prog(t, tRep + 0.1, 0.25), glow: 10 });
      if (t > tMix) { disp(ctx, 'Mixed', 760, 1016, { size: 54, color: '#F58BA0', align: 'center', alpha: prog(t, tMix + 0.1, 0.25), glow: 10 });
        const a = prog(t, tMix + 0.35, 0.3), d = 8 * Math.sin(t * 0.8 + 760); if (a > 0) { line(ctx, 716 + d, 1222, 740, 1262, { color: '#F58BA0', width: 3, alpha: a }); circle(ctx, 716 + d, 1222, 7, { fill: '#F58BA0', alpha: a }); nameTag(ctx, 'SOME PULP-LIKE', 760, 1304, '#F58BA0', a, 'center'); } }
    },
  };

  // ---- b5a: the treated root in its socket. A gold rule: five parts over the root, a sixth below. The tip that grows is well short of it.
  const tLen = at('b5', 'lengthen') - 0.1, tBut = at('b5', 'but') - 0.1, t16 = at('b5', '16%') - 0.08, tMeta = at('b5', '2020'), tFifth = at('b5', 'fifth') - 0.05;
  const s5a = {
    id: 'fifth', t0: T.b5 - 0.3, t1: tBut + 0.6, accent: '#B8862A',
    state(t) { const H = Hw(); return { ...REGEN(H), tip: 0.62 * ease.out3(inv(tLen, tLen + 0.7, t)) }; },
    draw(ctx, t) {
      const H = Hw(), z = inv(this.t0, this.t1, t), ppm = lerp(50, 53, z);
      aimH(H, 0, 0, 380, 612, ppm, { az: lerp(0.14, 0, z), el: 0.03 });
      st.draw(ctx, H.rig, t, tt => H.set(this.state(tt)), { ...JL(t), bloom: 0.2 });
      clearHead(ctx, 1); eraseBelow(ctx, 1300, 1345);
      threadGlow(ctx, H.P, 1, 0.6);
      // the rule: from the CEJ to the root end in five parts, and one more part below
      const a = pv(H.lp(0, 0, 1)), b = pv(H.cu(H.END, 0, 0.3)), L = b[1] - a[1], x = 690, p = prog(t, T.b5 - 0.3, 0.5, ease.out3), sixth = L / 5;
      line(ctx, x, a[1], x, a[1] + L * p, { color: GOLD, width: 5, glow: 12 });
      for (let i = 0; i <= 5; i++) if (p > i / 5) line(ctx, x - 16, a[1] + (L * i) / 5, x + 16, a[1] + (L * i) / 5, { color: GOLD, width: 4, glow: 8 });
      const p6 = prog(t, T.b5 + 0.05, 0.4, ease.out3);
      if (p6 > 0) { line(ctx, x, b[1], x, b[1] + sixth * p6, { color: '#FFF1B8', width: 9, glow: 24 }); line(ctx, x - 16, b[1] + sixth, x + 16, b[1] + sixth, { color: '#FFF1B8', width: 4, alpha: p6 });
        // dashed outline: where a fifth more root would reach
        const wl = pv(H.cu(H.END, -(H.rc + H.WALL), 0.3)), wr = pv(H.cu(H.END, H.rc + H.WALL, 0.3)); ctx.save(); ctx.globalAlpha *= p6; ctx.strokeStyle = '#FFF1B8'; ctx.lineWidth = 4; ctx.setLineDash([14, 10]); ctx.shadowColor = GOLD; ctx.shadowBlur = 12; ctx.beginPath(); ctx.moveTo(wl[0], wl[1]); ctx.lineTo(wl[0] + 26, wl[1] + sixth); ctx.lineTo(wr[0] - 26, wr[1] + sixth); ctx.lineTo(wr[0], wr[1]); ctx.stroke(); ctx.restore();
        hud.numeral(ctx, '1/5', x + 44, b[1] + sixth * 0.5 + 44, t - (T.b5 + 0.15), { size: 120, color: GOLD });
        mono(ctx, 'A FIFTH MORE', x + 46, b[1] - 26, { color: '#FFF1B8', weight: 800, alpha: prog(t, T.b5 + 0.3, 0.3) }); }
      mono(ctx, 'ROOT LENGTH', x + 70, a[1] + L * 0.5, { size: 30, alpha: p });
      const tp = pv(H.cu(H.END + 0.3, -(H.rc + 0.3), 0.3));
      tagIn(ctx, tp[0], tp[1], -120, -70, 'NEW ROOT', sw(t, tLen + 0.25, this.t1, 0.25), CEM, 30);
    },
  };
  // ---- b5b: per 100 roots: 23 no gain, 77 lengthened, of which 16 by a fifth or more (pooled rates)
  const s5b = {
    id: 'grid', t0: tBut + 0.1, t1: T.b6 + 0.25, accent: '#B8862A',
    draw(ctx, t) {
      enter(ctx, t, tBut + 0.2, () => {
        panel(ctx, 50, 610, 980, 715, { accent: GOLD });
        mono(ctx, 'PER 100 TREATED ROOTS · POOLED RATES', 84, 666, { size: 30 });
        const sweep = inv(tMeta, tMeta + 1.1, t), s16 = inv(t16 - 0.35, t16 + 0.1, t);
        // legend
        const lg = (x, col, s, a) => { if (a <= 0) return; rrect(ctx, x, 842, 26, 26, 6, { fill: col, alpha: a }); mono(ctx, s, x + 38, 865, { size: 30, color: C.ink, alpha: a }); };
        lg(84, STEEL, 'NO GAIN', prog(t, tBut + 0.5, 0.3)); lg(300, '#EBDDB6', 'LENGTHENED', prog(t, tMeta + 0.3, 0.3)); lg(592, GOLD, 'BY A FIFTH OR MORE', prog(t, t16, 0.3));
        if (t >= t16) { const w = hud.numeral(ctx, '16%', 84, 800, t - t16, { size: 138, color: GOLD }); const a = prog(t, t16 + 0.12, 0.3); disp(ctx, 'of roots gained', 400, 748, { size: 50, alpha: a }); disp(ctx, 'a fifth or more', 400, 806, { size: 50, alpha: a, color: GOLD }); }
        else { const a = prog(t, tBut + 0.35, 0.3) * (1 - prog(t, t16 - 0.25, 0.2)); disp(ctx, 'Most lengthen', 84, 760, { size: 64, alpha: a }); disp(ctx, 'a little', 84, 818, { size: 50, alpha: a * prog(t, tMeta + 0.5, 0.3), color: '#EBDDB6' }); }
        // 5 rows of 20 immature roots
        for (let i = 0; i < 100; i++) { const r = Math.floor(i / 20), k = i % 20, cx = 104 + k * 45.4 + (k >= 10 ? 12 : 0), y = 900 + r * 83, grew = i < 77 && sweep * 80 > i, gold = i < 16 && s16 * 17 > i;
          const col = gold ? GOLD : grew ? '#EBDDB6' : STEEL, tip = gold ? 9.2 : grew ? 4 : 0, q = gold ? ease.outBack(clamp(s16 * 17 - i)) : grew ? ease.out3(clamp(sweep * 80 - i)) : 0;
          ctx.save(); ctx.fillStyle = col; if (gold) { ctx.shadowColor = GOLD; ctx.shadowBlur = 12; }
          ctx.beginPath(); ctx.moveTo(cx - 15, y); ctx.lineTo(cx + 15, y); ctx.lineTo(cx + 12, y + 46); ctx.lineTo(cx + 5.5, y + 46); ctx.lineTo(cx + 3.5, y + 12); ctx.lineTo(cx - 3.5, y + 12); ctx.lineTo(cx - 5.5, y + 46); ctx.lineTo(cx - 12, y + 46); ctx.closePath(); ctx.fill();
          if (tip > 0) { ctx.fillStyle = gold ? '#FFF1B8' : '#FFFFFF'; const h = tip * q; ctx.fillRect(cx - 12, y + 47, 6.5, h); ctx.fillRect(cx + 5.5, y + 47, 6.5, h); }
          ctx.restore(); }
      });
    },
  };

  // ---- b6: the trial. Left: gutta-percha onto a calcified barrier. Right: tissue grows up through the clot. 100%; then the root ends.
  const tRand = at('b6', 'randomized') - 0.1, tTrial = at('b6', 'trial') - 0.1, tEvery = at('b6', 'every') - 0.1, tYear = at('b6', 'year') - 0.05, tSurv = at('b6', 'survived') - 0.08, tReg6 = at('b6', 'regeneration') - 0.1, tAdd = at('b6', 'added') - 0.05;
  const V6 = { ppm: 50, cej: 606, xL: 188, xR: 892 };
  const s6 = {
    id: 'trial', t0: T.b6 - 0.25, t1: T.b7 + 0.25, accent: '#2A5FD0',
    left(t) { const H = Hw(), q = ease.io2(inv(tRand, tRand + 0.9, t)); return { seal: t > tRand + 0.85, bar: true, gp: lerp(-14, 0.6, q), tip: TIP_A * ease.out3(inv(tAdd, tAdd + 0.8, t)) }; },
    right(t) { const H = Hw(), E = H.END, q = ease.io2(inv(tTrial, tTrial + 2.4, t)); return { seal: true, cap: true, clot: 2.8, cem: lerp(E, 3.0, q), fib: lerp(E, 3.1, q), bone: inv(0.25, 1, q), nerve: inv(0.5, 1, q), tip: TIP_R * ease.out3(inv(tAdd, tAdd + 0.8, t)) }; },
    draw(ctx, t) {
      const H = Hw(), z = ease.io2(inv(tReg6, tReg6 + 0.8, t)), ppm = lerp(V6.ppm, 84, z) + inv(this.t0, this.t1, t), o = dx => ({ az: 0.08 * Math.sin(t * 0.5) + dx, el: 0.03 }), ly = lerp(0, H.apexY - 0.6, z), sy = lerp(V6.cej, 900, z);
      let dl, dr, lpn, rpn;
      half(ctx, -1, () => { aimH(H, 0, ly, V6.xL + 80 * z, sy, ppm, o(0.03)); st.draw(ctx, H.rig, t, tt => H.set(this.left(tt)), { ...JL(t), bloom: 0.2 }); dl = pv(H.cu(H.END, 0, 0.3)); lpn = [pv(H.cu(H.END, H.rc + H.WALL + 0.25, 0.3)), pv(H.cu(H.END + TIP_A, H.rc + H.WALL + 0.25, 0.3))]; });
      half(ctx, 1, () => { aimH(H, 0, ly, V6.xR - 80 * z, sy, ppm, o(-0.03)); st.draw(ctx, H.rig, t + 0.001, tt => H.set(this.right(tt)), { ...JL(t), bloom: 0.2 }); threadGlow(ctx, H.P, this.right(t).nerve, 0.6); dr = pv(H.cu(H.END, 0, 0.3)); rpn = [pv(H.cu(H.END, -(H.rc + H.WALL + 0.25), 0.3)), pv(H.cu(H.END + TIP_R, -(H.rc + H.WALL + 0.25), 0.3))]; });
      clearHead(ctx, 2); eraseBelow(ctx, 1300, 1345);
      nameTag(ctx, 'APEXIFICATION', 60, 760, C.orange, prog(t, tRand, 0.35)); nameTag(ctx, 'REGENERATION', 1020, 760, FIB, prog(t, tTrial, 0.35), 'right');
      // old root-end level, and a bracket for what each root added
      const a = z * prog(t, tReg6 + 0.3, 0.4);
      if (a > 0) { line(ctx, 40, dl[1], 1040, dr[1], { color: GOLD, width: 3, glow: 10, dash: [14, 10], alpha: a }); mono(ctx, 'OLD ROOT END', 540, dl[1] - 34, { size: 30, color: GOLD, align: 'center', alpha: a });
        const br = (P, s, q) => { if (q <= 0) return; const y1 = lerp(P[0][1], P[1][1], q); line(ctx, P[0][0], P[0][1], P[0][0], y1, { color: GOLD, width: 6, glow: 14 }); line(ctx, P[0][0], P[0][1], P[0][0] - s * 18, P[0][1], { color: GOLD, width: 4 }); line(ctx, P[0][0], y1, P[0][0] - s * 18, y1, { color: GOLD, width: 4 }); };
        const q = ease.out3(inv(tAdd, tAdd + 0.8, t)); br(lpn, 1, q); br(rpn, -1, q);
        if (q > 0.5) { mono(ctx, 'ADDED', lpn[0][0] + 20, lpn[0][1] + 60, { size: 30, color: GOLD, alpha: inv(0.5, 1, q) }); disp(ctx, 'More root', 1010, rpn[1][1] + 96, { size: 60, color: GOLD, align: 'right', alpha: inv(0.5, 1, q), glow: 12 }); } }
      // the middle plate: 12 months, 100%
      const X = 372, Wd = 336, out = 1 - prog(t, tReg6 - 0.1, 0.3);
      if (out > 0) { ctx.save(); ctx.globalAlpha *= out; enter(ctx, t, tEvery, () => {
        const g = ease.io2(inv(tYear - 0.1, tYear + 0.25, t)), g2 = ease.io2(inv(tSurv - 0.2, tSurv + 0.1, t));
        panel(ctx, X, 800, Wd, 104 + 56 * g + 200 * g2, { accent: GOLD }); mono(ctx, 'TEETH FOLLOWED', X + 24, 846, { size: 30, color: C.ink });
        const p = inv(tEvery + 0.15, tYear, t); line(ctx, X + 26, 874, X + Wd - 26, 874, { color: rgba('#FFFFFF', 0.14), width: 10 }); if (p > 0) line(ctx, X + 26, 874, X + 26 + (Wd - 52) * p, 874, { color: GOLD, width: 10, glow: 12 });
        if (t >= tYear) disp(ctx, '12 months', X + 26, 940, { size: 50, alpha: prog(t, tYear, 0.2) });
        if (t >= tSurv) { hud.numeral(ctx, '100%', X + Wd / 2, 1066, t - tSurv, { size: 128, color: GOLD, align: 'center' }); mono(ctx, 'SURVIVED', X + Wd / 2, 1104, { size: 30, color: C.ink, align: 'center', alpha: prog(t, tSurv + 0.1, 0.3) }); mono(ctx, 'BOTH GROUPS', X + Wd / 2, 1138, { size: 30, color: GOLD, align: 'center', alpha: prog(t, tSurv + 0.25, 0.3) }); }
      }); ctx.restore(); }
    },
  };

  // ---- b7: two injured upper incisors. 7.3 years; the regeneration tooth loosens; not randomized.
  const tLong = at('b7', 'longer') - 0.1, t73 = at('b7', '2023') - 0.1, tFewer = at('b7', 'fewer') - 0.1, tLost = at('b7', 'lost'), tNR = at('b7', 'randomized') - 0.1, tApx7 = at('b7', 'apexification'), tInj = at('b7', 'injured');
  const s7 = {
    id: 'cohort', t0: T.b7 - 0.25, t1: T.b8 + 0.25, accent: '#B23A3A',
    loose(t) { const q = ease.io2(inv(tFewer, tLost + 0.5, t)); return q + 0.06 * Math.sin((t - tFewer) * 9) * q * (1 - inv(tLost + 0.5, tLost + 1.6, t)); },
    draw(ctx, t) {
      const I = Iw(), z = inv(this.t0, this.t1, t), m = I.jaw.pt((I.jaw.tooth[1].x + I.jaw.tooth[2].x) / 2, I.tR.dims.apexY, 0);
      st.aim(m.x, m.y, 372, 694, lerp(32.6, 34, z), { roll: PI, az: lerp(-0.12, 0.1, z), el: -0.04 });
      st.draw(ctx, I.rig, t, tt => I.set(this.loose(tt)), { ...JL(t), bloom: 0.2 });
      const a = pv(I.tA.pt('midC')), r = pv(I.tR.pt('midC')), lit = sw(t, tApx7 - 0.1, tLost + 0.2, 0.25), lo = prog(t, tLost, 0.3);
      if (lit > 0) glow(ctx, a[0], a[1] + 40, 250, GOLD, 0.2 * lit); if (lo > 0) glow(ctx, r[0], r[1] + 60, 250, C.red, 0.2 * lo);
      clearHead(ctx, 2); eraseBelow(ctx, 1318, 1368);
      threadGlow(ctx, I.P, 1, 0.6);
      // names and verdicts sit on the crowns, each under its own tooth
      nameTag(ctx, 'APEXIFICATION', a[0] - 14, 1120, C.orange, prog(t, tInj, 0.35), 'center'); nameTag(ctx, 'REGENERATION', r[0] + 14, 1120, FIB, prog(t, tInj + 0.25, 0.35), 'center');
      nameTag(ctx, 'FEWER LOST', a[0] - 14, 1196, GOLD, prog(t, tApx7, 0.3), 'center'); nameTag(ctx, 'MORE LOST', r[0] + 14, 1196, C.red, lo, 'center');
      enter(ctx, t, t73 - 0.3, () => { const X = 690; panel(ctx, X, 716, 330, 300, { accent: GOLD }); mono(ctx, 'MEDIAN', X + 26, 772); mono(ctx, 'FOLLOW-UP', X + 26, 810);
        // 7 . 3 set apart, so the point cannot be missed
        const o = { size: 128, weight: 800, fam: F.display }, w7 = measure(ctx, '7', o), q = t - t73; hud.numeral(ctx, '7', X + 24, 936, q, { size: 128, color: GOLD }); if (q > 0) circle(ctx, X + 24 + w7 + 22, 936 - 13, 12, { fill: GOLD, alpha: clamp(q * 8) }); hud.numeral(ctx, '3', X + 24 + w7 + 46, 936, q, { size: 128, color: GOLD });
        line(ctx, X + 26, 828, X + 304, 828, { color: rgba('#FFFFFF', 0.14), width: 6 }); { const g = inv(t73 + 0.15, tApx7 - 0.1, t); if (g > 0) line(ctx, X + 26, 828, X + 26 + 278 * g, 828, { color: GOLD, width: 6, glow: 10 }); }
        if (t > t73) disp(ctx, 'years', X + 26, 996, { size: 56, color: GOLD, alpha: prog(t, t73 + 0.05, 0.2) }); });
      enter(ctx, t, tNR, () => { ctx.save(); ctx.translate(810, 1104); ctx.rotate(-0.05); rrect(ctx, -120, -58, 240, 116, 14, { fill: rgba('#12060A', 0.92), stroke: C.red, width: 4 }); disp(ctx, 'Not', 0, -8, { size: 40, color: C.red, align: 'center' }); disp(ctx, 'randomized', 0, 36, { size: 40, color: C.red, align: 'center', glow: 10 }); ctx.restore(); });
    },
  };

  // ---- b8: thirty trial reports between the two treated teeth. No clear winner: the light tries one, then the other, and stays on neither.
  const tCoch = at('b8', 'cochrane') - 0.1, tRev = at('b8', 'review'), tCould = at('b8', "couldn't") - 0.08, tBest = at('b8', 'best');
  const V8 = { ppm: 43, cej: 640, xL: 164, xR: 916 };
  const s8 = {
    id: 'cochrane', t0: T.b8 - 0.25, t1: T.b9 + 0.25, accent: '#2A5FD0',
    draw(ctx, t) {
      const H = Hw(), Pp = Pw(), o = dx => ({ az: 0.07 * Math.sin(t * 0.6) + dx, el: 0.03 }), R0 = REGEN(H), A0 = APEXI(H);
      const tryL = sw(t, tCould - 0.1, at('b8', 'name') + 0.15, 0.2), tryR = sw(t, at('b8', 'name') + 0.1, tBest + 0.25, 0.2);
            half(ctx, -1, () => { aimH(H, 0, 0, V8.xL, V8.cej, V8.ppm, o(0.03)); st.draw(ctx, H.rig, t, () => H.set(A0), { ...JL(t, { exposure: 0.7 + 0.2 * tryL }), bloom: 0.18 + 0.1 * tryL }); });
      half(ctx, 1, () => { aimH(H, 0, 0, V8.xR, V8.cej, V8.ppm, o(-0.03)); st.draw(ctx, H.rig, t + 0.001, () => H.set(R0), { ...JL(t, { exposure: 0.7 + 0.2 * tryR }), bloom: 0.18 + 0.1 * tryR }); threadGlow(ctx, H.P, 1, 0.6); });
      glow(ctx, V8.xL, 900, 330, GOLD, 0.26 * tryL); glow(ctx, V8.xR, 900, 330, GOLD, 0.26 * tryR);
      clearHead(ctx, 1); eraseBelow(ctx, 1300, 1345);
      nameTag(ctx, 'APEXIFICATION', 60, 700, tryL > 0.5 ? GOLD : C.orange, 1); nameTag(ctx, 'REGENERATION', 1020, 700, tryR > 0.5 ? GOLD : FIB, 1, 'right');
      // the stack
      enter(ctx, t, T.b8 - 0.1, () => panel(ctx, 336, 730, 408, 452, { accent: GOLD }));
      ctx.save(); ctx.beginPath(); ctx.rect(340, 734, 400, 444); ctx.clip();
      st.aim(0, -4.35, 540, 1030, 18, { az: -0.08, el: 0.06 });
      st.draw(ctx, Pp.rig, t + 0.002, tt => Pp.set(NP * inv(T.b8 + 0.05, tRev + 0.15, tt) + 0.0001), { ...TL, exposure: 0.85, bloom: 0.1 });
      ctx.restore();
      enter(ctx, t, tCoch - 0.2, () => { const w = hud.numeral(ctx, '30', 362, 856, t - tCoch, { size: 124, color: GOLD }); if (t > tCoch) { disp(ctx, 'randomized', 532, 814, { size: 36, alpha: prog(t, tCoch + 0.1, 0.25) }); disp(ctx, 'trials', 532, 856, { size: 36, alpha: prog(t, tCoch + 0.1, 0.25) }); } });
      enter(ctx, t, tCould, () => { rrect(ctx, 250, 1196, 580, 118, 20, { fill: rgba('#070A11', 0.94), stroke: rgba(C.ink, 0.5), width: 2, shadow: 40 }); const q = t - tCould; hud.numeral(ctx, 'No clear winner', 540, 1280, q, { size: 68, color: C.ink, align: 'center' }); });
    },
  };

  // ---- b9: the AAE's order. 1 Healing (the lesion fills in with bone), 2 More root, 3 Pulp test (probe on the crown).
  const tAAE = at('b9', 'aae'), tHeal = at('b9', 'healing') - 0.08, tSym = at('b9', 'no') - 0.05, tBn = at('b9', 'bone') - 0.08, tBack = at('b9', 'back'), tTest = at('b9', 'pulp') - 0.1, tThird = at('b9', 'third') - 0.08;
  const s9 = {
    id: 'order', t0: T.b9 - 0.25, t1: T.b10 + 0.25, accent: '#1FA89C',
    state(t) { const H = Hw(), k = [tBn, at('b9', 'coming'), tBack + 0.1].reduce((n, tt) => n + ease.io2(inv(tt, tt + 0.3, t)), 0), L0 = 2.3;
      return { ...REGEN(H), pap: false, heal: k / 3, lesion: L0 * (1 - k / 3), halo: 1 - ease.io2(inv(tSym, tSym + 0.7, t)) + 0.12 * Math.sin(t * 5) * (t < tSym ? 1 : 0), pa: -0.55, probe: ease.out3(inv(tTest, tTest + 0.45, t)), tap: 0.5 * Math.exp(-Math.max(0, t - tTest - 0.45) * 6) * Math.abs(Math.sin(Math.max(0, t - tTest - 0.45) * 14)) }; },
    draw(ctx, t) {
      const H = Hw(), s = this.state(t), a = ease.io2(inv(tSym - 0.1, tSym + 0.9, t)), b = ease.io2(inv(tTest - 0.2, tTest + 0.6, t));
      const ly = lerp(lerp(H.apexY * 0.5, H.apexY - 0.8, a), H.H * 0.3, b), ppm = lerp(lerp(40, 64, a), 44, b) + inv(this.t0, this.t1, t);
      aimH(H, 0, ly, lerp(300, 290, a), lerp(lerp(880, 960, a), 900, b), ppm, { az: 0.1 * Math.sin(t * 0.45), el: 0.03 });
      const tapA = prog(t, tTest + 0.45, 0.2) * (1 - prog(t, tTest + 1.3, 0.6)), cr = pv(H.lp(0, H.H * 0.55, 1)); if (tapA > 0) glow(ctx, cr[0], cr[1], 260, GOLD, 0.22 * tapA);
      st.draw(ctx, H.rig, t, tt => H.set(this.state(tt)), { ...JL(t), bloom: 0.2 });
      clearHead(ctx, 1); eraseBelow(ctx, 1300, 1345);
      threadGlow(ctx, H.P, 1, 0.6);
      // what is left of the lesion: a faint paler outline
      if (s.heal > 0 && b < 1) { ctx.save(); ctx.beginPath(); ctx.rect(0, 600, OW, 690); ctx.clip(); ctx.globalAlpha *= 1 - b; const c0 = pv(H.coreL.center(2.3)), e0 = pv(H.coreL.edge(2.3, 0)); ctx.save(); ctx.globalAlpha *= 0.4 * s.heal; ctx.strokeStyle = '#FFF6DC'; ctx.lineWidth = 3; ctx.setLineDash([10, 12]); ctx.beginPath(); ctx.arc(c0[0], c0[1], Math.hypot(e0[0] - c0[0], e0[1] - c0[1]), 0, TAU); ctx.stroke(); ctx.restore(); ctx.restore(); }
      const le = pv(H.cu(H.END + 1.6, -1.2, 0.3));
      tagIn(ctx, le[0], le[1], -40, 170, 'LESION', sw(t, T.b9 + 0.3, tBn, 0.3), C.red, 30);
      tagIn(ctx, le[0], le[1], -40, 170, 'BONE BACK', sw(t, tBack + 0.2, tTest, 0.3), CEM, 30);
      // three numbered tabs
      const X = 590, Wd = 430, tab = (i, y, label, tOn, state) => enter(ctx, t, tAAE + 0.25 + i * 0.3, () => {
        const on = state === 'on' && t >= tOn, col = on ? GOLD : C.mute, q = t - tOn;
        rrect(ctx, X, y, Wd, 108, 18, { fill: rgba(on ? '#1A1406' : '#070A11', 0.92), stroke: rgba(col, on ? 0.9 : 0.35), width: on ? 3 : 2, shadow: 30 });
        circle(ctx, X + 56, y + 54, 30, on ? { fill: GOLD } : { stroke: rgba(C.mute, 0.8), width: 3 }); text(ctx, String(i + 1), X + 56, y + 70, { size: 44, weight: 800, fam: F.display, color: on ? '#0A0E18' : C.mute, align: 'center' });
        if (on) hud.numeral(ctx, label, X + 106, y + 74, q, { size: 56, color: GOLD }); else disp(ctx, label, X + 106, y + 74, { size: 52, color: C.mute, alpha: 0.75 });
      });
      enter(ctx, t, tAAE, () => mono(ctx, 'AAE GOALS, IN ORDER', X + 4, 664, { size: 30, color: C.ink }));
      tab(0, 690, 'Healing', tHeal, 'on'); tab(1, 816, 'More root', at('b9', 'first') + 0.1, 'muted'); tab(2, 942, 'Pulp test', tThird, 'on');
    },
  };

  // ---- b10: aim for healing, hope for more root, don't promise a new pulp (the red pulp arrives and has no place to go)
  const tAim = at('b10', 'healing') - 0.1, tHope = at('b10', 'hope') - 0.05, tRoot10 = at('b10', 'root') - 0.08, tProm10 = at('b10', 'promise') - 0.25, tPulp10 = at('b10', 'pulp') - 0.08;
  const s10 = {
    id: 'final', t0: T.b10 - 0.25, t1: K.duration, accent: '#2A5FD0',
    state(t) { const H = Hw(), q = ease.io2(inv(tProm10 - 0.6, tPulp10 + 0.02, t)), t1 = tPulp10 + 0.1, f = ease.outBack(inv(t1, t1 + 0.9, t)), d = Math.max(0, t - t1 - 0.9);
      // the pulp glides in chamber first, its front half slips behind the crown; then the rest sags and it hangs there, folded
      const fold = lerp(0.18, 1.45, f) + 0.07 * Math.sin(d * 6) * Math.exp(-d * 1.6) + 0.04 * Math.sin(t * 2.6) * q;
      return { ...REGEN(H), pap: false, tip: 0.62 * ease.out3(inv(tRoot10 - 0.25, tRoot10 + 0.6, t)), pulp: q > 0 ? { x: lerp(25, 4.7, q), y: lerp(2.2, 3.9, q) + 0.2 * Math.sin(t * 3) * (1 - q), rot: 1.75 - fold, fold, zback: -10, z: 2 } : null }; },
    draw(ctx, t) {
      const H = Hw(), z = inv(this.t0, this.t1, t), s = this.state(t);
      aimH(H, 0, 0, 250, 742, lerp(40, 43.5, z), { az: 0.1 * Math.sin(t * 0.9) + 0.04, el: 0.03 });
      const g0 = pv(H.lp(0, H.apexY * 0.4, 0)); glow(ctx, g0[0], g0[1], 420, '#3A62C8', 0.2);
      st.draw(ctx, H.rig, t, tt => H.set(this.state(tt)), { ...JL(t), bloom: 0.22 });
      fadeTop(ctx, 440, 520); eraseBelow(ctx, 1300, 1345);
      threadGlow(ctx, H.P, 1, 0.7 + 0.3 * Math.sin(t * 4.5), 4 + 1.5 * Math.sin(t * 4.5));
      const bone = pv(H.cu(H.END + 1.7, 0.9, 0.3)), tipP = pv(H.cu(H.END + 0.35, H.rc + 0.3, 0.3)), can = pv(H.cu(H.END * 0.42, 0.2, 0.9)), old = pv(H.cu(H.END, 0, 0.3));
      const dl = prog(t, tHope, 0.4); if (dl > 0) line(ctx, old[0] - 190 * dl, old[1], old[0] + 190 * dl, old[1], { color: GOLD, width: 3, dash: [12, 9], glow: 8, alpha: dl });
      goal(ctx, t, tPulp10, 620, 800, 400, "DON'T PROMISE", 'New pulp', C.red, 'cross', can);
      goal(ctx, t, tHope, 520, 960, 400, 'HOPE', 'More root', CEM, 'ring', tipP, { outline: true });
      goal(ctx, t, tAim, 520, 1170, 400, 'AIM', 'Healing', GOLD, 'tick', bone);
    },
  };

  // ══════════════════════════════════════════════════════════════ cover: the patched tooth, and the pulp that does not match it
  const cover = {
    t: 1.0, clean: true, text: { pillColor: C.red, y: 1290, size: 150, subY: 1560 },
    draw(ctx) {
      const H = Hw();
      { const g = ctx.createRadialGradient(540, 660, 60, 540, 660, 1200); g.addColorStop(0, '#12224A'); g.addColorStop(0.55, '#0A1226'); g.addColorStop(1, '#05070B'); ctx.fillStyle = g; ctx.fillRect(0, 0, OW, 1920); }
      aimH(H, 0, 0, 370, 566, 38, { az: 0.1, el: 0.03 });
      const g0 = pv(H.lp(0, H.apexY * 0.4, 0)); glow(ctx, g0[0], g0[1], 420, '#3A62C8', 0.25);
      const g1 = pv(H.lp(9.6, H.apexY * 0.3, 0)); glow(ctx, g1[0], g1[1], 330, RED, 0.3);
      st.draw(ctx, H.rig, 1, () => H.set({ ...REGEN(H), pap: false, pulp: { x: 9.6, y: -2.6, rot: 0, fold: 0, z: 1.5 }, hang: true }), { ...JL(1), envAngle: 0.52, exposure: 0.92, key: 0.72, bloom: 0.18 });
      eraseBelow(ctx, 1010, 1085);
      threadGlow(ctx, H.P, 1, 0.9);
    },
  };

  return {
    scenes: [s1, s2, s3, s4a, s4b, s5a, s5b, s6, s7, s8, s9, s10], cover,
    chrome: { chapters: { b2: 'CASE REPORT', b4: 'SYSTEMATIC REVIEW', b5: 'META-ANALYSIS', b6: 'RANDOMIZED TRIAL', b7: 'COHORT STUDY', b8: 'COCHRANE REVIEW', b9: 'AAE GUIDANCE' } },
  };
}
