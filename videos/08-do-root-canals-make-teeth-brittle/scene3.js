// Do root canals make teeth brittle?  kit3 version (dark stage, lit 3D objects, instrument panels).
// Hero: one premolar seen from its proximal side, built here from implicit solids so that its walls are separate pieces:
// two cusps (lingual left, facial right), a mesial wall in front, a distal wall behind, the core between them.
// Worlds (each built on first use):
//   hero   the premolar in a navy bench block under a gold press (b1, b5, b6, b10, cover); tilted on gum (b7) or rubber dam (b8, b9)
//   twins  a vital and a root-filled premolar, sectioned (b2)
//   punch  the 1992 punch shear bench (b2)
//   gauge  two dentin blocks with water gauges (b3)
//   beam   two dentin beams in a bending rig (b4)
//   trial  a crowned molar and a composite-filled molar (b9)
// Local parts (not in kit3): the hero premolar (surface nets + vertex colours), bench block, press, punch bench, gauges, bending rig.
export function build({ K, at, beats, kit }) {
  const { C, F, TAU, OW, clamp, lerp, inv, ease, prog, rgba, THREE, mulberry32 } = kit;
  const { text, panel, rrect, line, glow, tag, sw, fadeTop, measure, polyline, circle } = kit;
  const [teeth, tissue, tools, hud] = kit.need('teeth', 'tissue', 'tools', 'hud');
  const st = kit.stage(), B = K.B, PI = Math.PI, GOLD = C.yellow;
  const TL = { ...tissue.LIGHTS }, ML = { ...kit.LIGHT.metal };
  const JL = (t, o = {}) => ({ ...TL, exposure: 0.76, envIntensity: 0.62, key: 0.62, rim: 1.5, envAngle: 0.9 + 0.55 * Math.sin(t * 0.7) + 0.05 * t, ...o });
  const lazy = f => { let v; return () => (v ??= f()); };
  const mono = (ctx, s, x, y, o = {}) => text(ctx, s, x, y, { size: 30, weight: 700, fam: F.mono, color: C.mute, track: 3, ...o });
  const eraseBelow = (ctx, y0, y1) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'destination-out'; const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); ctx.fillStyle = g; ctx.fillRect(0, y0, OW, 1920 - y0); ctx.restore(); };
  // boxed mono tag with a leader; the box is kept inside x 60..xr whatever side it was asked for
  const tagIn = (ctx, x, y, dx, dy, str, p, color, size = 30, xr = 1020) => { if (p <= 0) return; const e = ease.out3(clamp(p)), w = measure(ctx, str, { size, weight: 800, fam: F.mono, track: 3 }) + size * 1.2, h = size * 1.9, by = y + dy, x0 = clamp(dx < 0 ? x + dx - w : x + dx, 60, xr - w), ax = clamp(x, x0 + 14, x0 + w - 14);
    ctx.save(); ctx.globalAlpha *= clamp(p * 2.5); circle(ctx, x, y, 5 * e, { fill: color }); circle(ctx, x, y, lerp(5, 14, e), { stroke: color, width: 1.5, alpha: 0.6 }); line(ctx, x, y, ax, by, { color, width: 1.5, p: e, alpha: 0.85 });
    rrect(ctx, x0, by - h / 2, w, h, 8, { fill: rgba('#0A0D14', 0.86), stroke: color, width: 2 }); text(ctx, str, x0 + size * 0.6, by + size * 0.36, { size, weight: 800, fam: F.mono, color, track: 3, alpha: e }); ctx.restore(); };
  const enter = (ctx, t, t0, fn) => { const p = prog(t, t0, 0.5, ease.out3); if (p <= 0) return; ctx.save(); ctx.globalAlpha *= p; ctx.translate(0, (1 - p) * 26); fn(p); ctx.restore(); };
  const half = (ctx, side, fn) => { ctx.save(); ctx.beginPath(); if (side < 0) ctx.rect(0, 0, 538, 1920); else ctx.rect(542, 0, 538, 1920); ctx.clip(); fn(); ctx.restore(); };
  const clearHead = (ctx, two) => fadeTop(ctx, two ? 520 : 450, two ? 660 : 620);
  const ORANGE = '#F08A4B', PINK = '#F0808C';
  const goldM = (e = 2) => new THREE.MeshStandardMaterial({ color: '#E2B34A', metalness: 1, roughness: 0.24, envMapIntensity: e });
  const navyM = (e = 0.5) => new THREE.MeshStandardMaterial({ color: '#16254C', roughness: 0.62, metalness: 0.2, envMapIntensity: e });
  const dashPoly = (ctx, pts, p, o = {}) => { if (p <= 0) return; polyline(ctx, [...pts, pts[0]], { color: o.color || GOLD, width: o.width || 5, dash: o.solid ? null : [16, 12], glow: 16, p, alpha: o.alpha ?? 1 }); };

  // ══════════════════════════════════════════════════════════════ the hero premolar, from implicit solids
  // x lingual (-) to facial (+), y up with the CEJ at 0, z mesial (+, toward the viewer) to distal (-). Millimetres.
  const HW = 1.25, FL = 1.6, ZF = 1.7, TIP = 7.9, CT = FL + 2.3, BLK = -5.2;
  const tab = pts => y => { if (y <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (y <= pts[i][0]) { const a = pts[i - 1], b = pts[i], u = (y - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * (0.4 * u + 0.6 * u * u * (3 - 2 * u)); } return pts[pts.length - 1][1]; };
  const AX = tab([[-14, 0.7], [-10, 1.9], [-5, 2.95], [-1.5, 3.5], [0, 3.7], [1.6, 4.25], [3.3, 4.6], [5, 4.42], [6.5, 3.95], [9, 3.0]]);
  const AZ = tab([[-14, 0.5], [-10, 1.2], [-5, 1.9], [0, 2.45], [2, 3.1], [4, 3.5], [5.6, 3.45], [9, 3.0]]);
  const Gs = (d, s) => Math.exp(-(d * d) / (s * s)), Cs = (d, s) => Math.exp(-Math.pow(Math.abs(d) / s, 1.7));
  // occlusal table: two pointed cusps, marginal ridges, one straight central groove, short supplemental grooves
  const topY = (x, z) => 5.3 + 2.6 * Cs(x - 2.35, 1.5) * Gs(z, 3.0) + 2.3 * Cs(x + 2.3, 1.45) * Gs(z, 2.9) + 1.0 * Gs(Math.abs(z) - 2.7, 0.75) * Gs(x, 2.2) - 0.5 * Gs(x, 0.36) * Gs(z, 2.1) - 0.12 * Gs(Math.abs(z) - 1.3, 0.4) * Gs(Math.abs(x) - 1.2, 1.0);
  const prepTop = (x, z) => 4.1 + 0.55 * (topY(x, z) - 5.3);                                                           // cusps cut down for an onlay
  const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * 0.25; };
  const outer = (x, y, z) => { const a = AX(y), b = AZ(y), n = 2.3, rho = Math.pow(Math.pow(Math.abs(x) / a, n) + Math.pow(Math.abs(z) / b, n), 1 / n); return smax((rho - 1) * Math.min(a, b) * 0.9, y - topY(x, z), 0.9); };
  const slotD = (x, y) => Math.max(Math.abs(x) - HW - 0.03 * (y - FL), FL - y);                      // < 0 inside the MOD box
  const holeD = (x, y, z) => Math.max((Math.hypot(x / 0.8, z / 0.52) - 1) * 0.5, FL - 0.7 - y);      // the canal orifice in the floor of the box
  const accW = (x, y, z) => Math.max((Math.hypot(x / 1.0, z / 1.2) - 1) * 0.9, FL - y);              // access cavity down to the floor
  // pulp of a premolar in facio-lingual section: two horns, a chamber, one tapering canal
  const PW = tab([[-13.6, 0.14], [-8, 0.3], [-3, 0.48], [-0.5, 0.8], [1.6, 1.35], [2.8, 1.45]]);
  const pulpD = (x, y, z) => { const w = PW(y); return Math.max((Math.hypot(x / w, z / Math.min(0.6, w * 0.9 + 0.1)) - 1) * w * 0.8, y - (2.5 + 1.0 * Gs(Math.abs(x) - 1.05, 0.38)), -13.6 - y); };
  const accS = (x, y, z) => Math.max((Math.hypot(x / 0.95, z / 1.15) - 1) * 0.9, 2.3 - y);            // access cavity down to the chamber (section view)
  // fracture: one oblique plane from the lingual corner of the box floor to just below the CEJ, slightly rough
  const FC = [-HW, FL], FX = [-3.72, -0.7], FD = Math.hypot(FX[0] - FC[0], FX[1] - FC[1]), fdx = (FX[0] - FC[0]) / FD, fdy = (FX[1] - FC[1]) / FD;
  const frac = (x, y, z) => { const rx = x - FC[0], ry = y - FC[1], al = rx * fdx + ry * fdy; return fdy * rx - fdx * ry + 0.07 * Math.sin(al * 2.3 + z * 0.8) + 0.03 * Math.sin(al * 5 + z * 2 + 1); };   // > 0 on the cusp side
  const S = {
    full: (x, y, z) => Math.max(outer(x, y, z), -slotD(x, y), -holeD(x, y, z)),
    rest: (x, y, z) => Math.max(outer(x, y, z), -slotD(x, y), -holeD(x, y, z), Math.min(frac(x, y, z), -x - 0.2)),
    frag: (x, y, z) => Math.max(outer(x, y, z), -slotD(x, y), -frac(x, y, z), x + 0.2),
    wallF: (x, y, z) => Math.max(outer(x, y, z), slotD(x, y), ZF - z),
    wallB: (x, y, z) => Math.max(outer(x, y, z), slotD(x, y), z + ZF),
    coreAcc: (x, y, z) => Math.max(outer(x, y, z), slotD(x, y), Math.abs(z) - ZF, 0.9 - Math.hypot(x / 0.95, z / 1.25) * 0.9),
    whole: (x, y, z) => Math.max(outer(x, y, z), -accW(x, y, z), -holeD(x, y, z)),
    sec: (x, y, z) => Math.max(outer(x, y, z), z, -pulpD(x, y, z)),
    secAcc: (x, y, z) => Math.max(outer(x, y, z), z, -pulpD(x, y, z), -accS(x, y, z)),
    pulp: (x, y, z) => Math.max(pulpD(x, y, z) + 0.05, -6.2 - y),
    prep: (x, y, z) => Math.max(outer(x, y, z), y - prepTop(x, z), Math.min(-slotD(x, y), ZF + z), -holeD(x, y, z)),
    coreB: (x, y, z) => Math.max(outer(x, y, z) + 0.02, slotD(x, y) + 0.01, -ZF - z + 0.01, y - CT),
    onlay: (x, y, z) => Math.max(outer(x, y, z) - 0.03, (Math.abs(x) < HW + 0.07 && z > -ZF ? CT : prepTop(x, z)) + 0.02 - y),
    amalMOD: (x, y, z) => Math.max(outer(x, y, z) + 0.12 * Gs(x, 1.0), slotD(x, y) - 0.02),
    amalMO: (x, y, z) => Math.max(outer(x, y, z) + 0.12 * Gs(x, 1.0), slotD(x, y) - 0.02, -ZF - z),
    rootT: (x, y, z) => Math.max(outer(x, y, z), y, -Math.max((Math.hypot(x, z) - 0.42) * 0.9, -1.2 - y)),
  };
  // surface nets (after kit3/teeth.js): implicit solid -> smooth closed mesh
  const nets = (f, box, h) => {
    const [x0, y0, z0, x1, y1, z1] = box, nx = Math.ceil((x1 - x0) / h) + 2, ny = Math.ceil((y1 - y0) / h) + 2, nz = Math.ceil((z1 - z0) / h) + 2;
    const V = new Float32Array(nx * ny * nz); let q = 0;
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) V[q++] = f(x0 + i * h, y0 + j * h, z0 + k * h);
    const cx = nx - 1, cy = ny - 1, cz = nz - 1, id = new Int32Array(cx * cy * cz).fill(-1), pos = [], sx = 1, sy = nx, sz = nx * ny;
    const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], v = new Float32Array(8);
    for (let k = 0; k < cz; k++) for (let j = 0; j < cy; j++) for (let i = 0; i < cx; i++) {
      const b = i + nx * (j + ny * k); let m = 0;
      for (let c = 0; c < 8; c++) { v[c] = V[b + (c & 1) * sx + ((c >> 1) & 1) * sy + ((c >> 2) & 1) * sz]; if (v[c] < 0) m |= 1 << c; }
      if (m === 0 || m === 255) continue;
      let px = 0, py = 0, pz = 0, cnt = 0;
      for (const [a, c] of E) { if ((v[a] < 0) === (v[c] < 0)) continue; const t = v[a] / (v[a] - v[c]); px += lerp(a & 1, c & 1, t); py += lerp((a >> 1) & 1, (c >> 1) & 1, t); pz += lerp((a >> 2) & 1, (c >> 2) & 1, t); cnt++; }
      id[i + cx * (j + cy * k)] = pos.length / 3; pos.push(x0 + (i + px / cnt) * h, y0 + (j + py / cnt) * h, z0 + (k + pz / cnt) * h);
    }
    const idx = [], cell = (i, j, k) => id[i + cx * (j + cy * k)], quad = (a, b, c, d, flip) => { if (flip) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d); };
    for (let k = 1; k < cz; k++) for (let j = 1; j < cy; j++) for (let i = 1; i < cx; i++) {
      const b = i + nx * (j + ny * k), s = V[b] < 0;
      if (s !== V[b + sx] < 0) quad(cell(i, j - 1, k - 1), cell(i, j, k - 1), cell(i, j, k), cell(i, j - 1, k), !s);
      if (s !== V[b + sy] < 0) quad(cell(i - 1, j, k - 1), cell(i - 1, j, k), cell(i, j, k), cell(i, j, k - 1), !s);
      if (s !== V[b + sz] < 0) quad(cell(i - 1, j - 1, k), cell(i, j - 1, k), cell(i, j, k), cell(i - 1, j, k), !s);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  };
  const sst = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
  const COLS = { en: lin('#D6D0C0'), enTip: lin('#C9CCCB'), enC: lin('#CDBB90'), cem: lin('#BFA06C'), enCut: lin('#E4E0D2'), den: lin('#D0A45E'), denD: lin('#B88A48'), dark: lin('#3E2416'), wall: lin('#5A2A20') };
  const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  // natural surface: enamel above the CEJ (greyer at the cusp tips), cementum below; cut and broken faces: a 1.4 mm enamel rim round warm dentin
  const paint = (geo, kind) => {
    const p = geo.attributes.position, n = p.count, col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), o = outer(x, y, z), surf = sst(-0.2, -0.06, o), eT = 1.4 * sst(-0.1, 1.8, y) + 0.001;
      const nat = mix3(COLS.cem, mix3(COLS.enC, mix3(COLS.en, COLS.enTip, sst(5.6, 7.6, y)), sst(0.3, 4, y)), sst(-0.3, 0.3, y)), inEn = y > 0 ? sst(-eT - 0.08, -eT + 0.08, o) : 0;
      let c = mix3(mix3(COLS.den, COLS.denD, clamp(-o / 3.0 - 0.3)), COLS.enCut, inEn);
      if (kind === 'hole' && y < FL + 0.06) c = mix3(c, COLS.dark, (1 - sst(1.0, 1.32, Math.hypot(x / 0.8, z / 0.52))) * sst(FL - 1.0, FL - 0.8, y));
      if (kind === 'sec') c = mix3(c, COLS.wall, 0.85 * (1 - sst(0.02, 0.2, pulpD(x, y, z))));
      c = mix3(c, nat, surf);
      col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2];
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); return geo;
  };
  const stippleTex = lazy(() => { const cv = new OffscreenCanvas(512, 512), c = cv.getContext('2d'), R = mulberry32(21); c.fillStyle = '#808080'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 900; i++) { const x = R() * 512, y = R() * 512, r = 3 + R() * 4, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(40,40,40,0.7)'); g.addColorStop(1, 'rgba(128,128,128,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); } const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 4); return t; });

  const Hw = lazy(() => {
    const rig = st.rig('hero'), g = new THREE.Group(); rig.add(g);
    const toothM = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.46, clearcoat: 0.45, clearcoatRoughness: 0.28, envMapIntensity: 0.45 });
    const amalM = new THREE.MeshStandardMaterial({ color: '#8E949C', metalness: 0.75, roughness: 0.72, envMapIntensity: 0.9 });
    const onM = new THREE.MeshStandardMaterial({ color: '#DDAE48', metalness: 1, roughness: 0.34, envMapIntensity: 1.35, emissive: '#5A3C0A', emissiveIntensity: 0.4 });
    const coreM = new THREE.MeshPhysicalMaterial({ color: '#E6DFCB', roughness: 0.75, clearcoat: 0.1, envMapIntensity: 0.3 });
    const pulpM = new THREE.MeshPhysicalMaterial({ color: '#C8475A', roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.25, envMapIntensity: 0.5, transparent: true });
    const ghostM = new THREE.MeshStandardMaterial({ color: '#FFD66B', emissive: '#C8901A', emissiveIntensity: 0.7, roughness: 0.4, transparent: true, opacity: 0.3, depthWrite: false });
    const R = 0.125, CB = [-5.1, FL - 0.3, -4.0, 5.1, 8.8, 4.0], TB = [-5.1, -6.4, -4.0, 5.1, 8.8, 4.0];
    const mk = (f, box, mat, res = R, kind) => { const geo = nets(f, box, res); if (mat === toothM) paint(geo, kind); const m = new THREE.Mesh(geo, mat); m.userData.base = geo.attributes.position.array.slice(); m.userData.k = 0; g.add(m); return m; };
    const P = {
      full: mk(S.full, TB, toothM, R, 'hole'), rest: mk(S.rest, TB, toothM, R, 'hole'), whole: mk(S.whole, TB, toothM, R, 'hole'), prep: mk(S.prep, TB, toothM, R, 'hole'),
      sec: mk(S.sec, [-5.1, -6.4, -4.0, 5.1, 8.8, 0.25], toothM, 0.11, 'sec'), secAcc: mk(S.secAcc, [-5.1, -6.4, -4.0, 5.1, 8.8, 0.25], toothM, 0.11, 'sec'), pulp: mk(S.pulp, [-2, -6.4, -1, 2, 4, 1], pulpM, 0.09),
      wallF: mk(S.wallF, CB, toothM), wallB: mk(S.wallB, CB, toothM), coreAcc: mk(S.coreAcc, CB, toothM), coreB: mk(S.coreB, CB, coreM),
      amalMOD: mk(S.amalMOD, CB, amalM), amalMO: mk(S.amalMO, CB, amalM), onlay: mk(S.onlay, [-5.3, 3.3, -4.2, 5.3, 8.9, 4.2], onM, 0.1),
    };
    const ghost = new THREE.Mesh(P.wallF.geometry, ghostM); ghost.renderOrder = 5; g.add(ghost);
    // the broken cusp turns about the point where the crack leaves the root
    const fragG = new THREE.Group(); g.add(fragG); const fragI = new THREE.Group(); fragG.add(fragI); fragG.position.set(FX[0], FX[1], 0); fragI.position.set(-FX[0], -FX[1], 0);
    { const geo = paint(nets(S.frag, [-5.1, -1.6, -4.0, -0.9, 8.8, 4.0], R)); fragI.add(new THREE.Mesh(geo, toothM)); }
    const onG = new THREE.Group(); g.add(onG); onG.add(P.onlay);
    // gutta-percha in the canal, seen a little below the floor of the box
    const gp = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.85, 3, 32), tools.mat.gp()); gp.scale.set(0.78, 1, 0.5); gp.position.set(0, FL - 0.14 - 1.5, 0); g.add(gp);
    // bench block with brass trim, and the press
    const block = new THREE.Group(); rig.add(block);
    { const b = new THREE.Mesh(new THREE.BoxGeometry(70, 8, 13), navyM(0.4)); b.position.set(0, BLK - 4, 0); block.add(b);
      const tr = new THREE.Mesh(new THREE.BoxGeometry(70.3, 0.42, 13.3), goldM()); tr.position.set(0, BLK - 0.7, 0); block.add(tr);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.09, 12, 64), goldM()); ring.rotation.x = PI / 2; ring.scale.set(3.55, 2.5, 1); ring.position.set(0, BLK + 0.02, 0); block.add(ring); }
    const press = new THREE.Group(); rig.add(press);
    { const gm = goldM(3.4), stl = tools.mat.steel(1.8, 0.2);
      const nose = new THREE.Mesh(new THREE.SphereGeometry(2.3, 48, 32), gm); press.add(nose);
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 2.6, 48), gm); cyl.position.y = 1.3; press.add(cyl);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(2.75, 2.75, 0.9, 48), gm); col.position.y = 3.0; press.add(col);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 44, 40), stl); rod.position.y = 25.4; press.add(rod); }
    // gingiva (b7): a stippled heightfield with a rolled free margin and two papillae
    const sup = (x, z, a, b) => Math.pow(Math.pow(Math.abs(x) / a, 2.3) + Math.pow(Math.abs(z) / b, 2.3), 1 / 2.3);
    const gum = (() => { const geo = new THREE.PlaneGeometry(22, 17, 132, 102); geo.rotateX(-PI / 2); const a = geo.attributes.position, cc = new Float32Array(a.count * 3);
      for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i), d = Math.max(0, (sup(x, z, 3.75, 2.5) - 1) * 2.5); a.setY(i, 0.5 + 0.45 * Math.exp(-d * d / 0.5) - 0.02 * d * d - 0.45 * Math.max(0, d - 2.2) ** 2 + 1.0 * Gs(x, 2.1) * sst(2.0, 3.0, Math.abs(z)) * Math.exp(-d / 2.2)); const c = mix3(lin('#C9766E'), lin('#8E4A4A'), sst(1.6, 4.2, d)); cc[i * 3] = c[0]; cc[i * 3 + 1] = c[1]; cc[i * 3 + 2] = c[2]; }
      geo.setAttribute('color', new THREE.BufferAttribute(cc, 3)); geo.computeVertexNormals(); const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.45, envMapIntensity: 0.3, bumpMap: stippleTex(), bumpScale: 0.6 })); g.add(m); return m; })();
    // rubber dam (b8): matte latex stretched flat, tented up to a rolled rim that grips the neck of the tooth
    const DAMY = 1.1, dam = new THREE.Group(); g.add(dam);
    { const nR = 44, nA = 128, cols = nA + 1, pos = new Float32Array((nR + 1) * cols * 3), idx = [], A = AX(DAMY) * 0.99, Bz = AZ(DAMY) * 0.99, ring = [];
      for (let i = 0; i <= nR; i++) for (let k = 0; k < cols; k++) { const an = (k % nA) / nA * TAU, ca = Math.cos(an), sa = Math.sin(an), r0 = 1 / sup(ca, sa, A, Bz), d = 60 * Math.pow(i / nR, 2.2), r = r0 + d, j = (i * cols + k) * 3;
        pos[j] = r * ca; pos[j + 1] = DAMY + 0.55 * Math.exp(-d / 1.3) + 0.1 * Math.sin(an * 5 + 1) * (1 - Math.exp(-d / 3)) * Math.exp(-d / 16); pos[j + 2] = r * sa; if (i === 0 && k < nA) ring.push(new THREE.Vector3(r0 * ca * 1.02, DAMY + 0.62, r0 * sa * 1.02)); }
      for (let i = 0; i < nR; i++) for (let k = 0; k < nA; k++) { const a = i * cols + k, b = a + 1, c = a + cols, d2 = c + 1; idx.push(a, c, b, b, c, d2); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
      const latex = new THREE.MeshPhysicalMaterial({ color: '#12386A', roughness: 0.78, envMapIntensity: 0.12, side: THREE.DoubleSide });
      dam.add(new THREE.Mesh(geo, latex)); dam.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ring, true), 160, 0.2, 10, true), latex)); }
    const file = tools.kFile(null, { parent: g, size: 25, len: 21 }), cone = tools.gpCone(null, { parent: g, size: 30, taper: 0.05, len: 15.6 });
    const bendOne = (m, k) => { if (m.userData.k === k) return; m.userData.k = k; const b = m.userData.base, a = m.geometry.attributes.position.array; for (let i = 0; i < a.length; i += 3) { const y = b[i + 1]; a[i] = y > FL ? b[i] + k * Math.pow((y - FL) / (TIP - FL), 1.6) * clamp(b[i] / HW, -1, 1) : b[i]; } m.geometry.attributes.position.needsUpdate = true; };
    const piece = (m, s) => { m.visible = !!s; if (s) { m.position.set(s.dx || 0, s.dy || 0, s.dz || 0); m.rotation.order = 'YXZ'; m.rotation.set(s.rx || 0, s.ry || 0, s.rz || 0); } };
    // s: { tilt, spin, body: 'full' (default) | 'whole' | 'prep' | 'sec' | 'secAcc', frac: null | { a (rad), dx, dy }, wallF / wallB / core: null | { dx, dy, dz, rx },
    //      ghost: null | { dz, dy, a }, pulp: 0..1, coreB, amal: 'mod' | 'mo', onlay: null | { dx, dy, rz }, bend (mm at the cusp tip), block, press (y of the nose centre),
    //      gum, dam, file (y of its tip), cone (y of its tip), gp }
    const set = (s = {}) => {
      g.rotation.set(s.tilt || 0, s.spin || 0, 0);
      const body = s.body || 'full', fr = body === 'full' ? s.frac : null, sec = body === 'sec' || body === 'secAcc';
      P.full.visible = body === 'full' && !fr; P.rest.visible = !!fr; fragG.visible = !!fr; P.whole.visible = body === 'whole'; P.prep.visible = body === 'prep'; P.sec.visible = body === 'sec'; P.secAcc.visible = body === 'secAcc';
      if (fr) { fragG.position.set(FX[0] + (fr.dx || 0), FX[1] + (fr.dy || 0), 0); fragG.rotation.z = fr.a || 0; }
      piece(P.wallF, s.wallF); piece(P.wallB, s.wallB); piece(P.coreAcc, s.core); P.coreB.visible = !!s.coreB;
      ghost.visible = !!s.ghost && s.ghost.a > 0.01; if (ghost.visible) { ghost.position.set(0, s.ghost.dy || 0, s.ghost.dz || 0); ghostM.opacity = 0.34 * s.ghost.a; }
      P.pulp.visible = (s.pulp || 0) > 0.01; pulpM.opacity = clamp(s.pulp || 0);
      P.amalMOD.visible = s.amal === 'mod'; P.amalMO.visible = s.amal === 'mo';
      onG.visible = !!s.onlay; if (s.onlay) { onG.position.set(s.onlay.dx || 0, s.onlay.dy || 0, 0); onG.rotation.set(0, 0, s.onlay.rz || 0); }
      const k = s.bend || 0; for (const m of [P.full, P.whole, P.sec, P.secAcc, P.wallF, P.wallB, P.coreAcc]) if (m.visible) bendOne(m, k);
      block.visible = s.block !== false && !s.tilt; press.visible = s.press != null; if (press.visible) press.position.set(0, s.press, 0);
      gum.visible = !!s.gum; dam.visible = !!s.dam;
      gp.visible = !sec && s.gp !== false;
      file.group.visible = s.file != null; if (s.file != null) { file.set({ pos: [0, s.file, 0.03] }); file.update({ rot: s.fileRot || 0 }); }
      cone.group.visible = s.cone != null; if (s.cone != null) cone.set({ pos: [0, s.cone, 0.03] });
      g.updateMatrixWorld(true);
    };
    const v3 = new THREE.Vector3(), lp = (x, y, z = 0) => { v3.set(x, y, z); g.localToWorld(v3); return st.project(v3.x, v3.y, v3.z); };
    // outline of a proximal wall in the plane z (local points)
    const wallPts = (z, o = {}) => { const a = [[-HW, FL], [HW, FL]], dx = o.dx || 0, dy = o.dy || 0; for (let i = 0; i <= 10; i++) { const x = lerp(HW, -HW, i / 10); a.push([x, topY(x, z) - 0.25]); } return a.map(p => lp(p[0] + dx, p[1] + dy, z + (o.dz || 0))); };
    return { rig, g, set, lp, wallPts };
  });
  const aimH = (sx, sy, ppm, o = {}) => st.aim(0, o.y ?? 0, sx, sy, ppm, { el: 0.16, ...o });
  const PRESS0 = 9.05;
  const UL = (t, o = {}) => JL(t, { key: 1.0, rim: 0.45, envIntensity: 0.8, exposure: 0.8, ...o });   // light for the views from above
  // a small flash at a crack: one warm glow, no full-frame wash
  const crackFX = (ctx, x, y, u, r = 250) => { if (u < 0 || u > 0.8) return; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, OW, 1330); ctx.clip(); glow(ctx, x, y, r * (0.5 + 0.5 * ease.out3(clamp(u / 0.25))), '#FFB060', 0.6 * Math.exp(-u * 5)); glow(ctx, x, y, r * 0.35, '#FFE9B8', 0.8 * Math.exp(-u * 9)); ctx.restore(); };

  // ══════════════════════════════════════════════════════════════ world: the twins (b2)
  const polishT = h => { const cm = h.parts.cap.material; cm.clearcoat = 0.65; cm.clearcoatRoughness = 0.14; cm.envMapIntensity = 0.85; cm.color.setScalar(0.9); };
  const Tw = lazy(() => {
    const rig = st.rig('twins');
    const a = teeth.premolar(rig, { view: 'cut', pulp: true, pos: [-5.4, 0, 0], capRes: 64 });
    const b = teeth.premolar(rig, { view: 'cut', canals: 'filled', restoration: 'composite', pulp: false, pos: [5.4, 0, 0], capRes: 64 });
    polishT(a); polishT(b);
    { const r = b.parts.restoration; if (r) { r.material = new THREE.MeshPhysicalMaterial({ color: '#D8C08C', roughness: 0.8, envMapIntensity: 0.3 }); } }
    return { rig, a, b, set(s) { a.group.position.y = s.ya; b.group.position.y = s.yb; a.set({ rim: s.ra || 0 }); b.set({ rim: s.rb || 0 }); } };
  });

  // ══════════════════════════════════════════════════════════════ world: the punch shear bench (b2)
  const dentinTex = lazy(() => { const cv = new OffscreenCanvas(512, 512), x = cv.getContext('2d'), R = mulberry32(9); const g = x.createRadialGradient(256, 256, 40, 256, 256, 256); g.addColorStop(0, '#B8935A'); g.addColorStop(0.55, '#D2B37A'); g.addColorStop(0.93, '#D8BC86'); g.addColorStop(1, '#BFA06A'); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 9; i++) { x.strokeStyle = `rgba(110,80,40,${0.05 + R() * 0.06})`; x.lineWidth = 3 + R() * 6; x.beginPath(); x.arc(256, 256, 70 + i * 20 + R() * 6, 0, TAU); x.stroke(); }
    for (let i = 0; i < 1500; i++) { x.fillStyle = `rgba(${R() < 0.5 ? '255,240,205' : '100,72,38'},${0.03 + R() * 0.05})`; x.beginPath(); x.arc(R() * 512, R() * 512, 1 + R() * 4, 0, 7); x.fill(); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; });
  const PX = [-5.6, 5.6], DR = 3.7, DH = 1.5, PR = 1.5;
  const Pw = lazy(() => {
    const rig = st.rig('punch'), steel = tools.mat.steel(1, 0.2), dark = new THREE.MeshStandardMaterial({ color: '#161C2A', metalness: 1, roughness: 0.36, envMapIntensity: 1.1 });
    const dM = new THREE.MeshPhysicalMaterial({ color: '#B08A52', roughness: 0.6, clearcoat: 0.4, clearcoatRoughness: 0.35, envMapIntensity: 0.26, side: THREE.DoubleSide });
    const fM = new THREE.MeshPhysicalMaterial({ map: dentinTex(), color: '#C8C0B0', roughness: 0.5, clearcoat: 0.5, clearcoatRoughness: 0.3, envMapIntensity: 0.26 });
    const put = (m, x, y, z, p = rig) => { m.position.set(x, y, z); p.add(m); return m; };
    // die plate on two posts, a tray under it
    put(new THREE.Mesh(new THREE.BoxGeometry(24, 1.2, 9.5), dark), 0, -0.6, 0);
    for (const x of [-11, 11]) put(new THREE.Mesh(new THREE.BoxGeometry(1.6, 4.6, 9.5), dark), x, -3.5, 0);
    put(new THREE.Mesh(new THREE.BoxGeometry(27, 1.4, 11), navyM()), 0, -6.5, 0); put(new THREE.Mesh(new THREE.BoxGeometry(27.3, 0.3, 11.3), goldM()), 0, -6.3, 0);
    const head = new THREE.Group(); rig.add(head);
    put(new THREE.Mesh(new THREE.BoxGeometry(16.5, 2.0, 5), dark), 0, 9.5, 0, head);
    const cells = PX.map((x, i) => {
      const ringG = new THREE.LatheGeometry([[PR + 0.03, 0], [DR, 0], [DR, DH], [PR + 0.03, DH], [PR + 0.03, 0]].map(p => new THREE.Vector2(p[0], p[1])), 72);
      put(new THREE.Mesh(ringG, dM), x, 0, 0);
      const top = new THREE.Mesh(new THREE.RingGeometry(PR + 0.03, DR, 72), fM); top.rotation.x = -PI / 2; put(top, x, DH + 0.006, 0);
      const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 24), i ? tools.mat.gp() : new THREE.MeshPhysicalMaterial({ color: '#C8475A', roughness: 0.4, clearcoat: 0.6 })); put(dot, x - 2.5, DH + 0.03, 0.4);
      const plug = new THREE.Group(); const pc = new THREE.Mesh(new THREE.CylinderGeometry(PR, PR, DH, 48), dM); plug.add(pc); const pt = new THREE.Mesh(new THREE.CircleGeometry(PR, 48), fM); pt.rotation.x = -PI / 2; pt.position.y = DH / 2 + 0.005; plug.add(pt); put(plug, x, DH / 2, 0);
      put(new THREE.Mesh(new THREE.CylinderGeometry(PR - 0.04, PR - 0.04, 8, 48), steel), x, 5.0, 0, head);
      put(new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 0.7, 48), goldM()), x, 8.4, 0, head);
      return { plug };
    });
    // s: { head (mm above contact), drop[i] (mm the plug has fallen), rot[i] }
    const set = (s = {}) => { head.position.y = DH - 1.0 + (s.head ?? 3); cells.forEach((c, i) => { const d = (s.drop && s.drop[i]) || 0; c.plug.position.y = DH / 2 - d; c.plug.rotation.z = (s.rot && s.rot[i]) || 0; }); };
    return { rig, set };
  });

  // ══════════════════════════════════════════════════════════════ world: two dentin blocks with water gauges (b3)
  const GX = [-5.3, 5.3], PCT = 0.5, BWd = 5.4, BHt = 8.2;                 // 1 % of water = 0.5 mm of gauge
  const Gw = lazy(() => {
    const rig = st.rig('gauge');
    const R = mulberry32(5), cf = new OffscreenCanvas(660, 1000), c = cf.getContext('2d'); { const g = c.createLinearGradient(0, 0, 0, 1000); g.addColorStop(0, '#CDAA6C'); g.addColorStop(1, '#A27C44'); c.fillStyle = g; c.fillRect(0, 0, 660, 1000);
      for (let i = 0; i < 1600; i++) { c.fillStyle = `rgba(${R() < 0.5 ? '255,244,214' : '96,70,36'},${0.03 + R() * 0.05})`; c.beginPath(); c.ellipse(R() * 660, R() * 1000, 2 + R() * 5, 3 + R() * 12, 0, 0, 7); c.fill(); }
      for (let i = 0; i < 82; i++) { const px = 6 + i * 8 + R() * 3; c.fillStyle = `rgba(86,58,30,${0.16 + R() * 0.2})`; c.fillRect(px, 0, 1.6 + R() * 1.2, 1000); c.fillStyle = 'rgba(255,244,214,0.12)'; c.fillRect(px + 2.6, 0, 1.2, 1000); } }
    const tf = new THREE.CanvasTexture(cf); tf.colorSpace = THREE.SRGBColorSpace; tf.anisotropy = 8;
    const side = new THREE.MeshPhysicalMaterial({ color: '#A8844C', roughness: 0.7 }), topM = new THREE.MeshPhysicalMaterial({ color: '#C4A366', roughness: 0.5, clearcoat: 0.5 }), faceM = new THREE.MeshPhysicalMaterial({ map: tf, roughness: 0.4, clearcoat: 0.85, clearcoatRoughness: 0.12, envMapIntensity: 0.85 });
    const glass = tools.glassMaterial({ tint: '#CFE2FF', body: 0.06, rim: 0.5 });
    const cols = GX.map(x => {
      const blk = new THREE.Mesh(new THREE.BoxGeometry(BWd, BHt, 3), [side, side, topM, side, faceM, side]); blk.position.set(x, BHt / 2, 0); rig.add(blk);
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 7.6, 40, 1, true), glass); tube.position.set(x, 3.8, 2.4); tube.renderOrder = 3; rig.add(tube);
      for (const y of [0.1, 7.6]) { const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.28, 40), goldM()); cap.position.set(x, y, 2.4); rig.add(cap); }
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 1, 32), new THREE.MeshPhysicalMaterial({ color: '#2F7BE8', roughness: 0.15, clearcoat: 1, emissive: '#1A4FB0', emissiveIntensity: 0.3, transparent: true, opacity: 0.93 })); w.position.set(x, 0, 2.4); rig.add(w);
      return w;
    });
    const base = new THREE.Mesh(new THREE.BoxGeometry(22, 1.2, 8), navyM()); base.position.set(0, -0.6, 0.6); rig.add(base);
    const tr = new THREE.Mesh(new THREE.BoxGeometry(22.3, 0.3, 8.3), goldM()); tr.position.set(0, -0.2, 0.6); rig.add(tr);
    const drops = tools.drops(rig, { n: 3, liquid: 'water' });
    const set = (s = {}) => { cols.forEach((w, i) => { const h = Math.max(0.001, (s.lv ? s.lv[i] : 0) * PCT); w.visible = h > 0.02; w.scale.y = h; w.position.y = 0.24 + h / 2; }); drops.update({ drops: k => (s.drops && s.drops[k]) || null }); };
    return { rig, set };
  });

  // ══════════════════════════════════════════════════════════════ world: two dentin beams, one bending rig (b4)
  const BY = [3.4, -3.4], SPAN = 5, LP = 1.9, RFX = -10.2, RSC = 0.85;
  const Bw = lazy(() => {
    const rig = st.rig('beam'), steel = new THREE.MeshStandardMaterial({ color: '#9AA3AE', metalness: 1, roughness: 0.3, envMapIntensity: 0.5 }), dark = new THREE.MeshStandardMaterial({ color: '#4A4F58', metalness: 0.55, roughness: 0.42, envMapIntensity: 0.7 });
    const bt = (() => { const cv = new OffscreenCanvas(1024, 128), c = cv.getContext('2d'), R = mulberry32(17); const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#D6B57A'); g.addColorStop(1, '#BC9858'); c.fillStyle = g; c.fillRect(0, 0, 1024, 128);
      for (let x = 0; x < 1024; x += 5) { c.fillStyle = `rgba(92,62,30,${0.12 + R() * 0.2})`; c.fillRect(x + R() * 2, 0, 1.4, 128); c.fillStyle = 'rgba(255,244,214,0.1)'; c.fillRect(x + 2.5, 0, 1, 128); } const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })();
    const dM = new THREE.MeshPhysicalMaterial({ map: bt, color: '#D8CDB8', roughness: 0.5, clearcoat: 0.5, clearcoatRoughness: 0.3, envMapIntensity: 0.3 }), oM = new THREE.MeshPhysicalMaterial({ color: '#F0803C', roughness: 0.4, clearcoat: 0.6, emissive: '#B04A12', emissiveIntensity: 0.5, envMapIntensity: 0.5 });
    const put = (m, x, y, z, p = rig) => { m.position.set(x, y, z); p.add(m); return m; };
    const rod = (x, y, r = 0.55, p = rig, m = steel) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 3.3, 64), m); c.rotation.x = PI / 2; return put(c, x, y, 0, p); };
    put(new THREE.Mesh(new THREE.BoxGeometry(1.4, 17, 1.4), dark), -8.6, 0, -2.4); put(new THREE.Mesh(new THREE.BoxGeometry(1.4, 17, 1.4), dark), 8.6, 0, -2.4);
    const load = new THREE.Group(); rig.add(load);
    put(new THREE.Mesh(new THREE.BoxGeometry(1.1, 12.5, 1.1), dark), 0, 6.2, -2.4, load);
    // the two roots the beams are cut from: crowns removed at the CEJ, cut faces toward the rig
    const rootM = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.6, clearcoat: 0.3, clearcoatRoughness: 0.4, envMapIntensity: 0.16 }), rootGeo = paint(nets(S.rootT, [-4.2, -14.3, -3, 4.2, 0.3, 3], 0.14));
    BY.forEach((y, i) => { const G = new THREE.Group(); G.rotation.z = -PI / 2; G.scale.setScalar(RSC); G.add(new THREE.Mesh(rootGeo, rootM));
      const plug = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.1, 24), i === 0 ? tools.mat.gp() : new THREE.MeshPhysicalMaterial({ color: '#C8475A', roughness: 0.4, clearcoat: 0.6 })); plug.position.y = -0.62; G.add(plug); put(G, RFX, y - 1.25, 0); });
    const beams = BY.map((y, i) => {
      put(new THREE.Mesh(new THREE.BoxGeometry(18.6, 1.0, 3.4), dark), 0, y - 2.2, -0.6);
      for (const x of [-SPAN, SPAN]) { rod(x, y - 1.1); put(new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 2.7), dark), x, y - 1.62, 0); }
      put(new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.9, 3.4), dark), 0, y + 2.1, -0.6, load); put(new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.0, 1.4), dark), 0, y + 2.1, -1.9, load);
      for (const x of [-LP, LP]) rod(x, y + 1.1, 0.5, load);
      const mkBeam = (len, mat, h = 1.1, d = 1.5, yo = 0, zo = 0) => { const geo = new THREE.BoxGeometry(len, h, d, 48, 1, 1); geo.translate(0, yo, zo); const m = new THREE.Mesh(geo, mat); m.userData.base = geo.attributes.position.array.slice(); return m; };
      const whole = new THREE.Group(); const wb = mkBeam(13, dM); whole.add(wb); const we = i === 0 ? mkBeam(13, oM, 0.3, 0.2, 0.42, 0.78) : null; if (we) whole.add(we); put(whole, 0, y, 0);
      // the two halves of the broken beam: each turns about its support
      const halves = [-1, 1].map(sg => { const G = new THREE.Group(), geo = new THREE.BoxGeometry(6.5, 1.1, 1.5); geo.translate(sg * -1.75, 0, 0); G.add(new THREE.Mesh(geo, dM)); if (i === 0) { const e = new THREE.BoxGeometry(6.5, 0.3, 0.2); e.translate(sg * -1.75, 0.42, 0.78); G.add(new THREE.Mesh(e, oM)); }
        const fr = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 1.05), new THREE.MeshStandardMaterial({ color: '#B89A66', roughness: 0.9, side: THREE.DoubleSide })); fr.rotation.y = PI / 2; fr.position.set(sg * -5 + sg * 0.004, 0, 0); G.add(fr); return put(G, sg * SPAN, y, 0); });
      const bow = d => { for (const m of [wb, we]) { if (!m) continue; const b = m.userData.base, a = m.geometry.attributes.position.array; for (let k = 0; k < a.length; k += 3) { const x = b[k], u = Math.abs(x) < LP ? 1 - 0.18 * (x / LP) ** 2 : 0.82 * (1 - (Math.abs(x) - LP) / (SPAN - LP)); a[k + 1] = b[k + 1] - d * u; } m.geometry.attributes.position.needsUpdate = true; m.geometry.computeVertexNormals(); } };
      return { whole, halves, bow };
    });
    // s: { out: [0..1, 0..1] how far each beam has slid out of its root, d: [mm, mm] deflection, snap: 0..1 (upper beam broken, halves fallen), load: mm the loader has come down, lift: mm the loader is raised }
    const set = (s = {}) => {
      load.position.y = -(s.load || 0) + (s.lift || 0);
      beams.forEach((b, i) => { const broken = i === 0 && (s.snap || 0) > 0; b.whole.visible = !broken; b.halves.forEach((h, k) => { h.visible = broken; h.rotation.z = (k ? 1 : -1) * 0.34 * (s.snap || 0); });
        if (!broken) { b.bow((s.d && s.d[i]) || 0); const o = s.out ? s.out[i] : 1, right = lerp(RFX + 1.2, 6.5, o), len = Math.min(13, right - RFX + 0.6); b.whole.scale.x = len / 13; b.whole.position.x = right - len / 2; } });
    };
    return { rig, set };
  });

  // ══════════════════════════════════════════════════════════════ world: the two molars of the trial (b9)
  const Mw = lazy(() => {
    const rig = st.rig('trial');
    const a = teeth.mandMolar(rig, { view: 'whole', canals: 'filled', crown: 'gold', pulp: false, pos: [-6.3, 0, 0] });
    const b = teeth.mandMolar(rig, { view: 'whole', canals: 'filled', restoration: 'composite', pulp: false, pos: [6.3, 0, 0] });
    if (a.parts.crown) a.parts.crown.material = new THREE.MeshStandardMaterial({ color: '#DDAE48', metalness: 1, roughness: 0.28, envMapIntensity: 1.7, emissive: '#5A3C0A', emissiveIntensity: 0.5 });
    if (b.parts.restoration) b.parts.restoration.material = new THREE.MeshPhysicalMaterial({ color: '#C8A866', roughness: 0.85, envMapIntensity: 0.25 });
    return { rig, a, b };
  });

  // ══════════════════════════════════════════════════════════════ 2D instruments
  // 100 segments of cusp stiffness, counted from the bottom; `lost` of them (from the top) go out at tLost
  const stack = (ctx, x, y, w, h, t, lost, tLost, col) => {
    const n = 100, sh = h / n;
    for (let i = 0; i < n; i++) { const fromTop = n - 1 - i, gone = fromTop < lost, q = gone ? clamp((t - tLost - fromTop * (0.3 / Math.max(1, lost))) / 0.12) : 0, yy = y + h - (i + 1) * sh;
      if (q < 1) { ctx.fillStyle = rgba(col, (1 - q) * (i % 10 === 9 ? 1 : 0.86)); ctx.fillRect(x, yy + 0.8, w, sh - 1.6); }
      if (q > 0) { ctx.fillStyle = rgba('#FF6B5E', 0.22 * q); ctx.fillRect(x, yy + 0.8, w, sh - 1.6); } }
    for (let k = 0; k <= 10; k++) line(ctx, x - 16, y + h - k * 10 * sh, x - 6, y + h - k * 10 * sh, { color: rgba('#FFFFFF', 0.4), width: 2 });
  };
  const stiffPanel = (ctx, t, tIn, lost, tLost, val, dashFull) => enter(ctx, t, tIn, () => {
    const X = 574, Y = 600, W = 446, Hh = 700, col = lost > 20 ? C.red : GOLD;
    panel(ctx, X, Y, W, Hh, { accent: col }); mono(ctx, 'CUSP STIFFNESS', X + 30, Y + 58, { color: C.ink });
    const sx = X + 44, sy = Y + 110, sw2 = 104, shh = 550;
    stack(ctx, sx, sy, sw2, shh, t, lost, tLost, '#5FD2C4');
    if (dashFull) line(ctx, sx - 22, sy, sx + sw2 + 250, sy, { color: C.ink, width: 3, dash: [10, 8], alpha: 0.8 });
    mono(ctx, '100', sx + sw2 + 16, sy + 34, { color: C.mute }); mono(ctx, '0', sx + sw2 + 16, sy + shh, { color: C.mute });
    const q = t - tLost; if (q >= 0) { hud.numeral(ctx, val, X + 196, Y + 340, q, { size: val.length > 2 ? 112 : 124, color: col }); text(ctx, 'lost', X + 202, Y + 398, { size: 44, weight: 700, fam: F.display, color: C.ink, alpha: clamp(q * 4) }); }
  });
  const numBadge = (ctx, p, n, a, col = GOLD) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); glow(ctx, p[0], p[1], 90, col, 0.35 * a); circle(ctx, p[0], p[1], 30, { fill: rgba('#070A11', 0.92), stroke: col, width: 3 }); text(ctx, String(n), p[0], p[1] + 14, { size: 40, weight: 800, fam: F.display, color: col, align: 'center' }); ctx.restore(); };

  // ══════════════════════════════════════════════════════════════ scenes
  const T = { b2: B.b2.t0, twin: at('b2', '1992') - 0.28, punch: at('b2', 'Strength') - 0.36, b3: B.b3.t0, b4: B.b4.t0, b5: B.b5.t0, b6: B.b6.t0, b7: B.b7.t0, teeth7: at('b7', 'cusps') - 0.3, b8: B.b8.t0, b9: B.b9.t0, trial: at('b9', 'crown') - 0.52, b10: B.b10.t0 };

  // ---- b1: the press splits a premolar whose mesial and distal walls are gone
  const tb = at('b1', 'break') + 0.06, tMiss = at('b1', 'Missing') - 0.1, tWalls = at('b1', 'walls') + 0.12, tBrit = at('b1', 'brittle') - 0.15;
  const st1 = t => {
    const u = t - tb, fall = ease.in2(inv(0.22, 0.6, u)), bnc = u > 0.6 ? 0.25 * Math.exp(-(u - 0.6) * 7) * Math.abs(Math.sin((u - 0.6) * 15)) : 0;
    return { frac: u < 0 ? null : { a: 0.314 * ease.outBack(clamp(u / 0.45)) + 0.2 * fall + bnc * 0.1, dx: -1.5 * ease.out3(clamp(u / 0.5)) - 0.5 * fall, dy: -5.3 * fall + bnc },
      press: u < 0 ? lerp(11.2, PRESS0, ease.in2(inv(-1.6, tb, t))) : PRESS0 - 0.55 * ease.out3(clamp(u / 0.16)) + 5.5 * ease.io2(inv(0.7, 1.6, u)) };
  };
  const s1 = {
    id: 'break', t0: 0, t1: T.twin + 0.25, accent: '#B8862A', fadeIn: 0,
    draw(ctx, t, lt, frame) {
      const H = Hw(), z = ease.io2(inv(0, T.twin, t)), u = t - tb;
      aimH(lerp(560, 585, z), 1022, lerp(51, 54, z), { az: lerp(-0.2, 0.06, z), el: 0.24, y: 0, sh: u > 0 && u < 0.3 ? 0.1 * (1 - u / 0.3) : 0, frame });
      const gl = prog(t, tWalls, 0.5); if (gl > 0) { const p = st.project(0, 4.2, 0); glow(ctx, p[0], p[1], 260, GOLD, 0.26 * gl + 0.04 * Math.sin(t * 4) * gl); }
      st.draw(ctx, H.rig, t, tt => H.set(st1(tt)), { ...JL(t), bloom: 0.22, samples: u > -0.05 && u < 0.5 ? 3 : 1, shutter: 1 / 50 });
      clearHead(ctx); eraseBelow(ctx, 1300, 1345);
      H.set(st1(t));
      { const p = H.lp(-2.4, 0.6, 2); crackFX(ctx, p[0], p[1], u); }
      dashPoly(ctx, H.wallPts(2.9), prog(t, tMiss, 0.5)); dashPoly(ctx, H.wallPts(-2.9), prog(t, tWalls - 0.1, 0.5), { alpha: 0.6, width: 4 });
      if (kit.pass.cover) return;
      const a = H.lp(0.9, 6.3, 2.9); tagIn(ctx, a[0], a[1], 150, -150, 'WALL MISSING', sw(t, tMiss + 0.15, this.t1 - 0.2, 0.35), GOLD);
      const s = st1(t); if (s.frac) { const f = st.project(FX[0] + s.frac.dx + 0.9, 2.2 + s.frac.dy, 1.2); tagIn(ctx, f[0], f[1], -150, -330, 'SOUND DENTIN', sw(t, tBrit, this.t1 - 0.2, 0.3), '#FFFFFF'); }
    },
  };

  // ---- b2a: the twins. Same mouth, one vital, one root-filled.
  const tRF = at('b2', 'root-filled') - 0.08, tVi = at('b2', 'vital') - 0.1, tTw = at('b2', 'their') - 0.1;
  const s2 = {
    id: 'twins', t0: T.twin - 0.25, t1: T.punch + 0.3, accent: '#2A5FD0',
    state(t) { const r = (a) => 1.6 * Math.exp(-Math.max(0, t - a) * 2.2) * (t > a - 0.05 ? 1 : 0); return { ya: lerp(-5, 0, ease.out3(inv(T.twin - 0.3, T.twin + 0.5, t))), yb: lerp(-5, 0, ease.out3(inv(T.twin - 0.1, T.twin + 0.7, t))), ra: r(at('b2', '1992')) + r(tVi), rb: r(at('b2', '1992') + 0.38) + r(tRF) }; },
    draw(ctx, t) {
      const W = Tw(), z = inv(this.t0, this.t1, t);
      st.aim(lerp(-0.6, 1.6, ease.io2(z)), 0, 540, 900, lerp(27, 31, ease.io2(z)), { az: lerp(0.16, -0.12, z), el: 0.04 });
      st.draw(ctx, W.rig, t, tt => W.set(this.state(tt)), { ...JL(t), bloom: 0.2 });
      clearHead(ctx, true); eraseBelow(ctx, 1300, 1345);
      const m = prog(t, tTw, 0.5); if (m > 0) { const a = st.project(0, 8.5, 0); line(ctx, a[0], a[1], a[0], 1190, { color: GOLD, width: 4, dash: [14, 12], glow: 14, p: m }); }
      const pa = st.project(-8.6, 3.5, 0), pb = st.project(8.6, 3.5, 0);
      tagIn(ctx, pb[0], pb[1], 40, 190, 'ROOT-FILLED', sw(t, tRF, this.t1 - 0.25, 0.3), ORANGE);
      tagIn(ctx, pa[0], pa[1], -40, 190, 'VITAL', sw(t, tVi, this.t1 - 0.25, 0.3), PINK);
      enter(ctx, t, tTw + 0.1, () => { rrect(ctx, 330, 1196, 420, 84, 16, { fill: rgba('#070A11', 0.88), stroke: rgba(GOLD, 0.6), width: 2 }); text(ctx, 'Same mouth', 540, 1254, { size: 54, weight: 800, fam: F.display, color: GOLD, align: 'center', track: -1 }); });
    },
  };

  // ---- b2b: the punch test. Two discs, two punches, two equal plugs.
  const tHit = at('b2', 'toughness') + 0.1, tNS = at('b2', "weren't") + 0.05;
  const s2b = {
    id: 'punch', t0: T.punch - 0.25, t1: T.b3 + 0.25, accent: '#1FA89C',
    state(t) {
      const dn = ease.in2(inv(T.punch, tHit - 0.04, t)), thru = ease.out2(inv(tHit - 0.04, tHit + 0.12, t)), up = ease.io2(inv(tNS + 0.2, tNS + 1.0, t));
      const f = Math.max(0, t - tHit), fall = Math.min(4.2, 0.4 + 26 * f * f), land = Math.sqrt(3.8 / 26), bn = f > land ? 0.5 * Math.exp(-(f - land) * 6) * Math.abs(Math.sin((f - land) * 14)) : 0;
      return { head: lerp(4.2, 1.0, dn) - 1.75 * thru + 4.5 * up, drop: PX.map(() => (t < tHit ? 0 : fall - bn)), rot: PX.map((x, i) => (f > land ? 0 : 0)) };
    },
    draw(ctx, t) {
      const P = Pw(), z = inv(this.t0, this.t1, t);
      st.aim(0, 0, 430, 960, lerp(29.5, 31, z), { az: lerp(-0.16, 0.12, z), el: 0.34 });
      st.draw(ctx, P.rig, t, tt => P.set(this.state(tt)), { ...ML, bloom: 0.26, samples: t > tHit - 0.1 && t < tHit + 0.5 ? 3 : 1, shutter: 1 / 60 });
      clearHead(ctx, true); eraseBelow(ctx, 1195, 1230);
      const pa = st.project(PX[0] - 2.6, DH, 2.6), pb = st.project(PX[1] + 2.6, DH, 2.6);
      tagIn(ctx, pa[0], pa[1], -30, 96, 'VITAL', sw(t, this.t0 + 0.35, this.t1 - 0.2, 0.3), PINK); tagIn(ctx, pb[0], pb[1], 30, 96, 'ROOT-FILLED', sw(t, this.t0 + 0.5, this.t1 - 0.2, 0.3), ORANGE);
      enter(ctx, t, this.t0 + 0.3, () => { panel(ctx, 716, 640, 304, 236, { accent: GOLD }); const q = t - (this.t0 + 0.45); if (q >= 0) { hud.numeral(ctx, '23', 738, 762, q, { size: 116, color: GOLD }); text(ctx, 'pairs', 878, 760, { size: 50, weight: 800, fam: F.display, color: GOLD, track: -1.5, alpha: clamp(q * 5) }); mono(ctx, 'OF EXTRACTED', 740, 812, { color: C.ink, track: 2, alpha: clamp(q * 4) }); mono(ctx, 'TEETH', 740, 850, { color: C.ink, track: 2, alpha: clamp(q * 4) }); } });
      enter(ctx, t, tNS, () => { rrect(ctx, 150, 1228, 780, 96, 18, { fill: rgba('#070A11', 0.9), stroke: rgba(C.teal, 0.7), width: 2 }); text(ctx, 'No significant difference', 540, 1294, { size: 56, weight: 800, fam: F.display, color: C.teal, align: 'center', track: -1.2, glow: 10 }); });
    },
  };

  // ---- b3: water in dentin, on one ruler that starts at zero
  const tFound = at('b3', '1994') - 0.05, tSame = at('b3', 'nearly') - 0.08, tDry = at('b3', 'drying');
  const s3 = {
    id: 'water', t0: T.b3 - 0.25, t1: T.b4 + 0.25, accent: '#2A5FD0',
    state(t) { const p = ease.io2(inv(tFound, tSame, t)); return { lv: [12.35 * p, 12.1 * p], drops: [0, 1, 2].map(k => { const f = t - tDry - k * 0.28; const f2 = t - tSame - 0.3 - k * 0.3, ff = f > 0 && f < 0.75 ? f : f2 > 0 && f2 < 0.75 ? f2 : -1; return ff > 0 ? { x: GX[1] + 1.2 + k * 0.5, y: 2.6 - 9 * ff * ff, z: 1.8, r: 0.3, stretch: 1.5 } : null; }) }; },
    draw(ctx, t) {
      const G = Gw(), z = inv(this.t0, this.t1, t);
      const push = ease.io2(inv(tDry - 0.2, tFound + 0.3, t));
      st.aim(0, 4, 540, 1040, lerp(42, 47, push) + 2.5 * z, { az: lerp(-0.16, 0.1, z), el: 0.1 });
      st.draw(ctx, G.rig, t, tt => G.set(this.state(tt)), { ...TL, exposure: 0.7, key: 0.7, bloom: 0.24, envAngle: 0.6 + 1.5 * t });
      clearHead(ctx); eraseBelow(ctx, 1300, 1345);
      // the ruler: zero at the bottom of both gauges
      const s = this.state(t), a = prog(t, this.t0 + 0.2, 0.5);
      ctx.save(); ctx.globalAlpha *= a;
      const p0 = st.project(0, 0.24, 2.4), p14 = st.project(0, 0.24 + 14 * PCT, 2.4); rrect(ctx, 540 - 46, p14[1] - 70, 92, p0[1] - p14[1] + 92, 12, { fill: rgba('#0A0D14', 0.9), stroke: rgba('#FFFFFF', 0.18), width: 1.5 });
      for (let k = 0; k <= 14; k++) { const p = st.project(0, 0.24 + k * PCT, 2.4), M5 = k % 5 === 0; line(ctx, 540 - (M5 ? 40 : 22), p[1], 540 - 10, p[1], { color: M5 ? C.ink : C.mute, width: M5 ? 3 : 2 }); if (M5) text(ctx, String(k), 540 + 20, p[1] + 12, { size: 34, weight: 700, fam: F.mono, color: C.ink, align: 'center' }); }
      text(ctx, '%', 540, p14[1] - 28, { size: 36, weight: 800, fam: F.mono, color: C.ink, align: 'center' });
      ctx.restore();
      const l = prog(t, tSame + 0.2, 0.4); if (l > 0) { const pa = st.project(GX[0], 0.24 + 12.35 * PCT, 2.4), pb = st.project(GX[1], 0.24 + 12.35 * PCT, 2.4); line(ctx, pa[0] - 40, pa[1], pb[0] + 40, pa[1], { color: GOLD, width: 4, glow: 14, p: l }); }
      const q = t - (tSame - 0.12);
      const num = (x, v, col, d) => { const qq = q - d; if (qq < 0) return; const w = measure(ctx, v, { size: 112, weight: 800, fam: F.display, track: -3.9 }); hud.numeral(ctx, v, x - 30, 764, qq, { size: 112, color: col, align: 'center' }); text(ctx, '%', x - 30 + w / 2 + 8, 764, { size: 58, weight: 800, fam: F.display, color: col, alpha: clamp(qq * 5) }); };
      num(268, '12.35', PINK, 0); num(800, '12.10', ORANGE, 0.1);
      const ta = st.project(GX[0], BHt, 0), tb2 = st.project(GX[1], BHt, 0);
      enter(ctx, t, this.t0 + 0.4, () => { mono(ctx, 'VITAL', 268, 640, { color: PINK, align: 'center', weight: 800 }); mono(ctx, 'ROOT-FILLED', 800, 640, { color: ORANGE, align: 'center', weight: 800 }); });
    },
  };

  // ---- b4: two beams of root dentin, one loader. The treated beam breaks first.
  const tOut = at('b4', 'disagrees') - 0.25, tLoad = at('b4', 'tested') - 0.1, tSnap = at('b4', 'weaker') + 0.1, tTr = at('b4', 'treated') - 0.05, tMa = at('b4', 'matched') - 0.05;
  const s4 = {
    id: 'beam', t0: T.b4 - 0.25, t1: T.b5 + 0.25, accent: '#B23A3A',
    state(t) {
      const pre = 0.12 * ease.io2(inv(at('b4', 'In') - 0.05, tLoad, t)), p = pre + 0.5 * ease.in2(inv(tLoad, tSnap, t)), after = ease.out3(inv(tSnap, tSnap + 0.5, t)), u = t - tSnap;
      const o = k => ease.io2(inv(tOut + k * 0.18, tOut + 0.95 + k * 0.18, t));
      return { out: [o(0), o(1)], lift: 3.2 * (1 - ease.io2(inv(tOut + 0.9, tOut + 1.5, t))), d: [p, p + 0.12 * after + 0.03 * Math.sin(t * 5) * after], load: p + 0.12 * after + 0.03 * Math.sin(t * 5) * after, snap: u < 0 ? 0 : ease.outBack(clamp(u / 0.35)) };
    },
    draw(ctx, t, lt, frame) {
      const W = Bw(), z = inv(this.t0, this.t1, t), u = t - tSnap;
      const pan = ease.io2(inv(tOut + 0.1, tOut + 1.5, t));
      st.aim(lerp(-9.5, 0, pan), 0.6, 540, 950, lerp(35, 40, pan) + 3 * z, { az: lerp(0.18, -0.12, z), el: 0.2, sh: u > 0 && u < 0.25 ? 0.1 : 0, frame });
      st.draw(ctx, W.rig, t, tt => W.set(this.state(tt)), { ...ML, rim: 0.8, key: 0.75, bloom: 0.18, samples: u > -0.05 && u < 0.4 ? 3 : 1, shutter: 1 / 60 });
      clearHead(ctx); eraseBelow(ctx, 1300, 1345);
      { const ra = st.project(RFX - 4.5, BY[0] + 1.6, 2), rb = st.project(RFX - 4.5, BY[1] - 3.6, 2), w = sw(t, this.t0 + 0.3, tOut + 1.0, 0.3);
        tagIn(ctx, ra[0], ra[1], 30, -120, 'ROOT-FILLED ROOT', w, ORANGE); tagIn(ctx, rb[0], rb[1], 30, 120, 'MATCHED ROOT', w, C.ink); }
      const a = st.project(-5.9, BY[0] + 0.5, 0.8), b = st.project(5.9, BY[1] + 0.5, 0.8), c = st.project(0, BY[0], 0.8);
      crackFX(ctx, c[0], c[1], u, 220);
      tagIn(ctx, a[0], a[1], -20, -86, 'TREATED ROOT DENTIN', sw(t, tTr, this.t1 - 0.2, 0.3), ORANGE);
      tagIn(ctx, b[0], b[1], 20, 150, 'MATCHED CONTROL', sw(t, tMa, this.t1 - 0.2, 0.3), C.ink);
      enter(ctx, t, tSnap + 0.05, () => { rrect(ctx, 560, 880, 400, 92, 18, { fill: rgba('#070A11', 0.9), stroke: rgba(C.red, 0.7), width: 2 }); text(ctx, 'Broke first', 760, 944, { size: 58, weight: 800, fam: F.display, color: C.red, align: 'center', track: -1.2, glow: 12 }); });
    },
  };

  // ---- b5: the tooth in section with its pulp; the proximal wall; access, file, cone; the press; 5 of 100 go out
  const V5 = { x: 296, cej: 1040, ppm: 50 };
  const tWl = at('b5', 'walls') - 0.05, tAcc = at('b5', 'premolars') + 0.5, tFile = at('b5', 'the', 1) - 0.4, tCone = at('b5', 'itself') - 0.14, tPr5 = at('b5', 'cost') - 0.12, t5 = at('b5', '5%') - 0.04;
  const st5 = t => {
    const lift = 0.5 * Math.sin(PI * inv(tWl, tWl + 0.8, t)), fIn = ease.io2(inv(tFile, tFile + 0.6, t)) * (1 - ease.io2(inv(tFile + 0.62, tFile + 0.92, t))), cIn = ease.out3(inv(tCone, tCone + 0.4, t));
    const pr = ease.io2(inv(tPr5, t5, t)), rel = ease.io2(inv(B.b6.t0 - 0.5, B.b6.t0 + 0.1, t));
    return { body: t < tAcc ? 'sec' : 'secAcc', pulp: 1 - ease.io2(inv(tFile - 0.05, tFile + 0.25, t)), ghost: { a: sw(t, tWl - 0.1, tAcc - 0.15, 0.3), dz: lift, dy: lift * 0.5 },
      file: fIn > 0.005 && t < tFile + 0.92 ? lerp(8.6, -11.8, fIn) : null, fileRot: t * 9, cone: cIn > 0 ? lerp(9, -12.6, cIn) : null,
      press: t > tPr5 - 0.05 ? lerp(15.5, PRESS0, pr) + 4 * rel : null, bend: 0.3 * ease.io2(inv(t5 - 0.25, t5 + 0.05, t)) * (1 - rel) };
  };
  const s5 = {
    id: 'canal', t0: T.b5 - 0.25, t1: T.b6 + 0.25, accent: '#1FA89C',
    draw(ctx, t) {
      const H = Hw(), z = inv(this.t0, this.t1, t);
      aimH(V5.x, V5.cej, V5.ppm, { az: lerp(-0.2, -0.06, z), el: 0.2 });
      st.draw(ctx, H.rig, t, tt => H.set(st5(tt)), { ...JL(t), bloom: 0.2 });
      fadeTop(ctx, 450, 600); eraseBelow(ctx, 1300, 1345);
      const s = st5(t); H.set(s);
      dashPoly(ctx, H.wallPts(3.35, { dz: s.ghost.dz, dy: s.ghost.dy }), s.ghost.a > 0.01 ? 1 : 0, { solid: true, width: 4, alpha: s.ghost.a });
      const a = H.lp(0.6, 6.4, 3.4); tagIn(ctx, a[0], a[1], -40, -150, 'PROXIMAL WALL', sw(t, tWl, tAcc - 0.15, 0.3), GOLD, 30, 556);
      const b = H.lp(0.5, 5.6, 0); tagIn(ctx, b[0], b[1], -60, -110, 'ACCESS', sw(t, tAcc + 0.05, tCone, 0.2), C.ink, 30, 556);
      const c = H.lp(0.3, 2.2, 0); tagIn(ctx, c[0], c[1], -150, 150, 'ROOT FILLING', sw(t, tCone + 0.2, this.t1 - 0.3, 0.25), ORANGE, 30, 556);
      stiffPanel(ctx, t, T.b5 + 0.3, 5, t5, '5%', true);
    },
  };

  // ---- b6: both walls go; the same press; 63 of 100 go out
  const tMOD = at('b6', 'MOD') - 0.05, tRid = at('b6', 'marginal') - 0.02, tPr6 = at('b6', 'gone'), tBend = at('b6', 'cost') - 0.12, t63 = at('b6', '63%') - 0.06;
  const st6 = t => {
    const away = (t0, dir) => { const a = ease.io2(inv(t0, t0 + 0.4, t)), d = ease.in2(inv(t0 + 0.35, t0 + 0.95, t)); return d >= 1 ? null : { dz: dir * 3.2 * a, dy: -13 * d, rx: dir * 0.9 * d }; };
    const pr = ease.io2(inv(tPr6, tBend, t)), P0 = { press: lerp(13.5, PRESS0, pr) - 0.25 * ease.out3(inv(tBend, tBend + 0.4, t)), bend: 0.77 * ease.out3(inv(tBend, tBend + 0.45, t)) * (1 + 0.03 * Math.sin(t * 6)) };
    if (t < tMOD - 0.02) return { body: 'whole', ...P0 };
    const f = away(tMOD, 1), b = away(tRid, -1);
    return { wallF: f, core: f, wallB: b, ...P0 };
  };
  const s6 = {
    id: 'mod', t0: T.b6 - 0.25, t1: T.b7 + 0.25, accent: '#B23A3A',
    draw(ctx, t) {
      const H = Hw(), z = ease.io2(inv(this.t0, this.t0 + 1.2, t)), zz = inv(this.t0, this.t1, t);
      aimH(V5.x, lerp(V5.cej, 1046, z), lerp(V5.ppm, 52, z), { az: lerp(-0.1, 0.08, zz), el: 0.27 });
      st.draw(ctx, H.rig, t, tt => H.set(st6(tt)), { ...JL(t), bloom: 0.2 });
      fadeTop(ctx, 450, 600); eraseBelow(ctx, 1300, 1345);
      H.set(st6(t));
      dashPoly(ctx, H.wallPts(2.9), prog(t, tMOD + 0.6, 0.4), { width: 4 }); dashPoly(ctx, H.wallPts(-2.9), prog(t, tRid + 0.6, 0.4), { width: 3, alpha: 0.55 });
      const a = H.lp(-3.2, 7.9, 0), b = H.lp(3.3, 8.2, 0), q = prog(t, tBend + 0.1, 0.4);
      if (q > 0) { kit.arrow(ctx, a[0] - 4, a[1] - 14, a[0] - 4 - 96 * q, a[1] - 14 - 54 * q, { color: C.red, width: 8, glow: 12, head: 26 }); kit.arrow(ctx, b[0] + 4, b[1] - 14, b[0] + 4 + 96 * q, b[1] - 14 - 54 * q, { color: C.red, width: 8, glow: 12, head: 26 }); }
      stiffPanel(ctx, t, this.t0 - 2, 63, t63, '63%', true);
    },
  };

  // ---- b7a: 1,639 root-filled back teeth
  const GRID = lazy(() => { const cols = 60, cw = 15, ch = 15, N = 1639, rows = Math.ceil(N / cols), mk = lit => { const cv = new OffscreenCanvas(cols * cw, rows * ch), c = cv.getContext('2d'); for (let i = 0; i < N; i++) { const x = (i % cols) * cw, y = Math.floor(i / cols) * ch; c.fillStyle = lit ? (i % 7 === 3 ? '#F6EEDC' : '#E4D6B4') : 'rgba(255,255,255,0.13)'; c.beginPath(); c.roundRect(x + 2.5, y + 2, 10, 7, 3); c.fill(); c.beginPath(); c.moveTo(x + 3.5, y + 8); c.lineTo(x + 11.5, y + 8); c.lineTo(x + 9.5, y + 13.5); c.lineTo(x + 7.5, y + 10); c.lineTo(x + 5.5, y + 13.5); c.closePath(); c.fill(); } return cv; }; return { cols, cw, ch, N, rows, dim: mk(false), lit: mk(true) }; });
  const tSweep0 = at('b7', 'A') + 0.3, t1600 = at('b7', 'about') - 0.04;
  const s7a = {
    id: 'count', t0: T.b7 - 0.25, t1: T.teeth7 + 0.25, accent: '#2A5FD0',
    draw(ctx, t) {
      const g = GRID(), X = 60, Y = 580, W = 960, Hh = 740, gx = X + 30, gy = Y + 264;
      enter(ctx, t, this.t0, () => {
        panel(ctx, X, Y, W, Hh, { accent: GOLD });
        ctx.drawImage(g.dim, gx, gy);
        const p = ease.io2(inv(tSweep0, t1600, t)), n = Math.round(p * g.N), fr = Math.floor(n / g.cols), rem = n % g.cols;
        if (n > 0) { ctx.save(); ctx.beginPath(); ctx.rect(gx, gy, g.cols * g.cw, fr * g.ch); ctx.rect(gx, gy + fr * g.ch, rem * g.cw, g.ch); ctx.clip(); ctx.shadowColor = '#FFE9B0'; ctx.shadowBlur = 6; ctx.drawImage(g.lit, gx, gy); ctx.restore();
          if (p < 1) glow(ctx, gx + rem * g.cw, gy + fr * g.ch + 7, 60, GOLD, 0.5); }
        const q = t - t1600; if (q >= 0) hud.numeral(ctx, '1,639', X + 34, Y + 176, q, { size: 150, color: GOLD });
        text(ctx, 'root-filled back teeth', X + 36, Y + 240, { size: 44, weight: 700, fam: F.display, color: C.ink, alpha: prog(t, at('b7', 'root-filled') - 0.05, 0.3) });
        mono(ctx, 'AMALGAM · NO CUSP COVERAGE', X + 36, Y + Hh - 22, { size: 30, color: C.mute, alpha: prog(t, at('b7', 'teeth,') - 0.05, 0.4) });
      });
      hud.badge(ctx, 1016, 620, 'cohort', { t, t0: at('b7', 'patient') - 0.1, text: 'RETROSPECTIVE', align: 'right' });
    },
  };

  // ---- b7b: MOD amalgam against MO / DO amalgam, seen from above
  const tBrk = at('b7', 'broke') + 0.04, tMO = at('b7', 'MO') - 0.05, tMODw = at('b7', 'MOD') - 0.05;
  const V7 = { ppm: 47, y: 985, xL: 296, xR: 808, tilt: 1.08 };
  const s7b = {
    id: 'amalgam', t0: T.teeth7 - 0.25, t1: T.b8 + 0.25, accent: '#B23A3A',
    left(t) { const u = t - tBrk, f = ease.in2(inv(0.15, 0.6, u)); return { tilt: V7.tilt, spin: 0.2, gum: true, amal: 'mod', frac: u < 0 ? null : { a: 0.3 * ease.out3(clamp(u / 0.35)) + 0.3 * f, dx: -0.7 * ease.out3(clamp(u / 0.4)) - 0.5 * f, dy: -0.35 * f } }; },
    right() { return { tilt: V7.tilt, spin: 0.2, gum: true, amal: 'mo', wallB: {} }; },
    draw(ctx, t, lt, frame) {
      const H = Hw(), o = dx => ({ az: 0.05 * Math.sin(t * 0.6) + dx, el: 0.06, y: 2 }), ppm = V7.ppm + 2 * inv(this.t0, this.t1, t), u = t - tBrk;
      half(ctx, -1, () => { aimH(V7.xL, V7.y, ppm, o(0.02)); st.draw(ctx, H.rig, t, tt => H.set(this.left(tt)), { ...UL(t), bloom: 0.2, samples: u > 0 && u < 0.6 ? 3 : 1, shutter: 1 / 60 }); });
      H.set(this.left(t)); const pc = H.lp(-2.6, 3, 0);
      half(ctx, 1, () => { aimH(V7.xR, V7.y, ppm, o(-0.02)); st.draw(ctx, H.rig, t + 0.001, () => H.set(this.right()), { ...UL(t), bloom: 0.2 }); });
      clearHead(ctx); eraseBelow(ctx, 1180, 1235);
      H.set(this.right());
      // the intact marginal ridge of the MO / DO tooth, edged in gold
      const rp = []; for (let i = 0; i <= 12; i++) { const x = lerp(-HW, HW, i / 12); rp.push(H.lp(x, topY(x, -2.6) + 0.05, -2.2)); } for (let i = 12; i >= 0; i--) { const x = lerp(-HW, HW, i / 12); rp.push(H.lp(x, topY(x, -3.1) - 0.5, -3.25)); }
      dashPoly(ctx, rp, prog(t, at('b7', 'more') - 0.1, 0.5), { solid: true, width: 4 });
      // a hairline that starts at the margin of the filling, follows the lingual incline and stops
      const cr = []; for (let i = 0; i <= 12; i++) { const k = i / 12, x = lerp(-HW - 0.05, -3.3, k), zc = 0.5 + 0.35 * k * k; cr.push(H.lp(x, topY(x, zc) + 0.03, zc)); }
      const cp = prog(t, tMO + 0.15, 0.5); if (cp > 0) { polyline(ctx, cr, { color: '#1E120A', width: 3.5, p: cp }); }
      crackFX(ctx, pc[0], pc[1], u, 200);
      const plate = (x, str, col, t0) => enter(ctx, t, t0, () => { const w = measure(ctx, str, { size: 60, weight: 800, fam: F.display, track: -1.5 }) + 56; rrect(ctx, x - w / 2, 612, w, 92, 18, { fill: rgba('#070A11', 0.9), stroke: rgba(col, 0.7), width: 2 }); text(ctx, str, x, 676, { size: 60, weight: 800, fam: F.display, color: col, align: 'center', track: -1.5 }); });
      plate(V7.xL, 'MOD', C.red, this.t0 + 0.2); plate(V7.xR, 'MO or DO', GOLD, this.t0 + 0.35);
      enter(ctx, t, tBrk + 0.25, () => text(ctx, 'cusp broke more often', V7.xL + 6, 1276, { size: 42, weight: 700, fam: F.display, color: C.red, align: 'center', glow: 8 }));
      enter(ctx, t, tMO + 0.3, () => text(ctx, 'broke too, less often', V7.xR - 6, 1276, { size: 42, weight: 700, fam: F.display, color: C.ink, align: 'center' }));
      const rr = rp[3]; tagIn(ctx, rr[0], rr[1], -70, -60, 'RIDGE INTACT', sw(t, at('b7', 'more'), this.t1 - 0.2, 0.3), GOLD);
    },
  };

  // ---- b8 (+ first words of b9): count the walls on the rubber dam; one falls onto the dam; cusps cut down, core, onlay
  const tCnt = at('b8', 'count') - 0.06, tProx = at('b8', 'proximal') - 0.08, tGone = at('b8', 'gone') - 0.06, tPrep = at('b8', 'advises') - 0.1, tCov = at('b8', 'covering') - 0.1, tSeat = at('b8', 'cusps') + 0.22, tExp = at('b9', 'expert') - 0.14;
  const st8 = (t, prep = t > tPrep + 0.15) => {
    const d = ease.in2(inv(tGone, tGone + 0.5, t)), a = ease.io2(inv(tGone - 0.3, tGone + 0.05, t)), q = ease.io3(inv(tCov, tSeat, t)), f = t - tGone - 0.5, bn = f > 0 ? 0.35 * Math.exp(-f * 7) * Math.abs(Math.sin(f * 14)) : 0;
    const d2 = ease.io2(inv(tGone + 0.1, tGone + 0.7, t)), wall = { dz: 2.3 * a + 1.3 * d2, dx: -3.5 * d2, dy: 4.8 * d + bn, rx: (PI / 2) * d - 0.25 * bn, ry: 1.1 * d2 };
    const base = { tilt: 0.66, spin: lerp(0.3, 0.12, inv(T.b8, T.trial, t)), dam: true, block: false, wallF: wall };
    return prep ? { ...base, body: 'prep', coreB: true, onlay: t > tCov ? { dx: lerp(11, 0, q), dy: lerp(3.5, 0, q), rz: lerp(-0.5, 0, ease.io2(inv(tCov + 0.25, tSeat, t))) } : null } : { ...base, wallB: {} };
  };
  const s8 = {
    id: 'count4', t0: T.b8 - 0.25, t1: T.trial + 0.25, accent: '#B8862A',
    draw(ctx, t) {
      const H = Hw(), z = inv(this.t0, this.t1, t), L = { ...UL(t, { exposure: 0.74 }), bloom: 0.2 };
      aimH(540, 965, lerp(54, 58, z), { az: lerp(-0.12, 0.1, z), el: 0.05, y: 3 });
      const x = inv(tPrep, tPrep + 0.3, t);
      if (x > 0 && x < 1) { st.draw(ctx, H.rig, t, () => H.set(st8(t, false)), L); st.draw(ctx, H.rig, t + 0.001, () => H.set(st8(t, true)), { ...L, alpha: ease.io2(x) }); }
      else st.draw(ctx, H.rig, t, tt => H.set(st8(tt)), L);
      clearHead(ctx); eraseBelow(ctx, 1280, 1340);
      const s = st8(t); H.set(s);
      const fade = 1 - prog(t, tPrep - 0.2, 0.3), on = k => prog(t, tCnt + k * 0.2, 0.25) * fade;
      numBadge(ctx, H.lp(-3.2, 7.9, 0), 1, on(0)); numBadge(ctx, H.lp(0, 6.5, -3.0), 2, on(1)); numBadge(ctx, H.lp(3.3, 8.3, 0), 3, on(2));
      { const p4 = H.lp(0, 6.5, 3.0 + 2.3 * ease.io2(inv(tGone - 0.3, tGone + 0.05, t))); numBadge(ctx, p4, 4, prog(t, tProx, 0.25) * (1 - prog(t, tGone, 0.15)), C.red); }
      dashPoly(ctx, H.wallPts(2.9), prog(t, tGone + 0.3, 0.45) * fade, { width: 5 });
      tagIn(ctx, ...H.lp(0.9, 6.2, 3.0), 120, 150, 'PROXIMAL WALL GONE', sw(t, tGone + 0.4, tPrep, 0.3), GOLD);
      tagIn(ctx, ...H.lp(-1.6, 4.6, 0), -160, -230, 'CUSPS CUT DOWN · CORE', sw(t, tPrep + 0.1, tCov + 0.35, 0.2), C.ink);
      tagIn(ctx, ...H.lp(2.6, 8.4, 1), 110, -90, 'CUSPS COVERED', sw(t, tSeat, this.t1 - 0.2, 0.3), GOLD);
      hud.badge(ctx, 64, 610, 'review', { t, t0: at('b8', 'European') - 0.1, text: 'ESE 2021 · POSITION STATEMENT', alpha: 1 - prog(t, tExp - 0.4, 0.25) });
      if (t > tExp - 0.12) hud.badge(ctx, 64, 610, 'expert', { t, t0: tExp - 0.6, text: 'EXPERT CONSENSUS', alpha: prog(t, tExp - 0.12, 0.15) });
    },
  };

  // ---- b9: the trial. 60 patients, 30 crowns, 30 composites. No winner drawn.
  const t60 = at('b9', 'trials') - 0.1;
  const s9 = {
    id: 'trial', t0: T.trial - 0.25, t1: T.b10 + 0.25, accent: '#2A5FD0',
    draw(ctx, t) {
      const M = Mw(), z = inv(this.t0, this.t1, t);
      st.aim(0, 3.6, 540, 790, lerp(44, 46, z), { az: lerp(0.1, -0.08, z), el: 0.42 });
      st.draw(ctx, M.rig, t, null, { ...JL(t, { key: 0.9, envIntensity: 0.8 }), bloom: 0.2 });
      clearHead(ctx); eraseBelow(ctx, 925, 975);
      enter(ctx, t, t60 - 0.3, () => { panel(ctx, 404, 1000, 272, 300, { accent: GOLD }); const q = t - t60; if (q >= 0) { hud.numeral(ctx, '60', 540, 1150, q, { size: 150, color: GOLD, align: 'center' }); text(ctx, 'patients', 540, 1204, { size: 44, weight: 700, fam: F.display, color: C.ink, align: 'center', alpha: clamp(q * 4) }); mono(ctx, '2025 TRIAL', 540, 1266, { color: C.mute, align: 'center', alpha: clamp(q * 4) }); } });
      const grid = (cx, col, label, t0) => enter(ctx, t, t0, () => { for (let i = 0; i < 30; i++) { const c = i % 6, r = Math.floor(i / 6), a = prog(t, t0 + 0.08 + i * 0.01, 0.12); hud.toothGlyph(ctx, cx - 140 + c * 56, 1026 + r * 56, 34, { color: col, kind: 'molar', alpha: a }); } text(ctx, label, cx, 1006, { size: 40, weight: 800, fam: F.display, color: col === 'natural' ? C.ink : col, align: 'center' }); });
      grid(230, GOLD, '30 crowns', t60 - 0.25); grid(850, 'natural', '30 composites', t60 - 0.1);
      tagIn(ctx, ...st.project(-6.3, 6.5, 4), -60, -150, 'GOLD CROWN', sw(t, this.t0 + 0.3, this.t1 - 0.2, 0.3), GOLD); tagIn(ctx, ...st.project(6.3, 6.5, 4), 60, -150, 'COMPOSITE', sw(t, this.t0 + 0.45, this.t1 - 0.2, 0.3), C.ink);
    },
  };

  // ---- b10: the two lab results open like doors; behind them: walls kept, cusps covered
  const tOpen = at('b10', 'open') + 0.1, tWk = at('b10', 'walls') - 0.06, tCu = at('b10', 'cusps') - 0.32, tCo = at('b10', 'cover') + 0.06;
  const V10 = { ppm: 38, cej: 1046, xL: 262, xR: 818 };
  const door = (ctx, x, y, w, h, kind) => {
    panel(ctx, x, y, w, h, { accent: kind ? C.red : C.teal });
    mono(ctx, kind ? '2019 · BENDING' : '1992 · PUNCH', x + 28, y + 60, { color: C.ink, size: 30 });
    const cx = x + w / 2, cy = y + 250;
    if (!kind) { for (const s of [-1, 1]) { const dx = cx + s * 100; ctx.save(); ctx.fillStyle = '#C9A566'; ctx.beginPath(); ctx.ellipse(dx, cy, 84, 34, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#A27C44'; ctx.beginPath(); ctx.ellipse(dx, cy + 14, 84, 34, 0, 0, PI); ctx.fill(); ctx.fillStyle = '#05070B'; ctx.beginPath(); ctx.ellipse(dx, cy, 30, 12, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#D8BC86'; ctx.beginPath(); ctx.ellipse(dx, cy + 110, 30, 12, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#B8935A'; ctx.fillRect(dx - 30, cy + 110, 60, 22); ctx.beginPath(); ctx.ellipse(dx, cy + 132, 30, 12, 0, 0, PI); ctx.fill(); ctx.restore(); } }
    else { const beam = (yy, broke) => { ctx.save(); ctx.strokeStyle = '#D2B37A'; ctx.lineWidth = 26; ctx.lineCap = 'butt'; ctx.beginPath(); if (broke) { ctx.moveTo(cx - 170, yy - 8); ctx.lineTo(cx - 8, yy + 34); ctx.moveTo(cx + 170, yy - 8); ctx.lineTo(cx + 8, yy + 34); } else { ctx.moveTo(cx - 170, yy - 8); ctx.quadraticCurveTo(cx, yy + 30, cx + 170, yy - 8); } ctx.stroke(); if (broke) { ctx.strokeStyle = ORANGE; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx - 172, yy - 22); ctx.lineTo(cx - 12, yy + 20); ctx.moveTo(cx + 172, yy - 22); ctx.lineTo(cx + 12, yy + 20); ctx.stroke(); } ctx.fillStyle = '#C9D2DE'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + s * 140, yy + 26, 12, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(cx + s * 48, yy - 30, 11, 0, TAU); ctx.fill(); } ctx.restore(); }; beam(cy - 30, true); beam(cy + 110, false); }
    const L = kind ? ['Treated dentin', 'weaker'] : ['No significant', 'difference'], col = kind ? C.red : C.teal;
    text(ctx, L[0], cx, y + h - 110, { size: 50, weight: 800, fam: F.display, color: col, align: 'center', track: -1 }); text(ctx, L[1], cx, y + h - 52, { size: 50, weight: 800, fam: F.display, color: col, align: 'center', track: -1 });
  };
  const s10 = {
    id: 'final', t0: T.b10 - 0.25, t1: K.duration, accent: '#B8862A',
    left(t) { return { body: 'whole' }; },
    right(t) { const q = ease.io3(inv(tCu, tCo, t)); return { body: 'prep', coreB: true, onlay: t > tCu ? { dx: lerp(4, 0, q), dy: lerp(7, 0, q), rz: lerp(-0.45, 0, ease.io2(inv(tCu + 0.15, tCo, t))) } : null }; },
    draw(ctx, t) {
      const H = Hw(), op = ease.io3(inv(tOpen, tOpen + 0.8, t)), o = dx => ({ az: 0.09 * Math.sin(t * 0.55) + dx, el: 0.3 });
      if (op > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(op * 1.5);
        const gw = prog(t, tWk, 0.5), gc = prog(t, tCo, 0.5); aimH(V10.xL, V10.cej, V10.ppm, o(-0.16));
        if (gw > 0) { const p = st.project(0, 4.5, 0); glow(ctx, p[0], p[1], 250, GOLD, 0.2 * gw); }
        half(ctx, -1, () => st.draw(ctx, H.rig, t, () => H.set(this.left(t)), { ...JL(t), bloom: 0.2 }));
        H.set(this.left(t)); const wf = H.wallPts(3.4), la = H.lp(0.5, 3.4, 3.4);
        half(ctx, 1, () => { aimH(V10.xR, V10.cej, V10.ppm, o(0.12)); if (gc > 0) { const p = st.project(0, 6, 0); glow(ctx, p[0], p[1], 250, GOLD, 0.2 * gc); } st.draw(ctx, H.rig, t + 0.001, tt => H.set(this.right(tt)), { ...JL(t), bloom: 0.2 }); });
        H.set(this.right(t)); const wg = H.wallPts(2.9), ra = H.lp(-0.6, 3.0, 2.9);
        fadeTop(ctx, 450, 600); eraseBelow(ctx, 1195, 1240);
        dashPoly(ctx, wf, gw, { solid: true, width: 5 }); dashPoly(ctx, wg, prog(t, tOpen + 0.5, 0.5) * (1 - 0.5 * gc), { width: 4 });
        mono(ctx, 'WALLS STANDING', V10.xL + 8, 1284, { size: 30, weight: 800, color: GOLD, align: 'center', alpha: prog(t, tWk + 0.1, 0.3) });
        mono(ctx, 'PROXIMAL WALL GONE', V10.xR - 8, 1284, { size: 30, track: 2, weight: 800, color: C.ink, align: 'center', alpha: prog(t, tOpen + 0.7, 0.3) });
        const pl = (x, str, t0) => enter(ctx, t, t0, () => { const w = measure(ctx, str, { size: 56, weight: 800, fam: F.display, track: -1.2 }) + 52; rrect(ctx, x - w / 2, 610, w, 88, 18, { fill: rgba('#070A11', 0.9), stroke: rgba(GOLD, 0.7), width: 2 }); text(ctx, str, x, 672, { size: 56, weight: 800, fam: F.display, color: GOLD, align: 'center', track: -1.2, glow: 10 }); });
        pl(V10.xL + 10, 'Keep walls', tWk + 0.2); pl(V10.xR - 10, 'Cover cusps', tCo + 0.1);
        ctx.restore();
      }
      if (op < 1) { ctx.save(); ctx.globalAlpha *= 1 - clamp(op / 0.4); const a = prog(t, this.t0, 0.5), d = op * 560; ctx.globalAlpha *= a; ctx.translate(0, (1 - a) * 26);
        door(ctx, 56 - d, 600, 478, 690, 0); door(ctx, 546 + d, 600, 478, 690, 1); ctx.restore(); }
    },
  };

  // ══════════════════════════════════════════════════════════════ cover: the tooth just after the break, headline below it
  const cover = {
    t: 3.0, clean: true, text: { pillColor: GOLD, y: 1290, size: 150, subY: 1590 },
    draw(ctx) {
      const H = Hw(), t = tb + 1.0;
      { const g = ctx.createRadialGradient(540, 660, 60, 540, 660, 1200); g.addColorStop(0, '#12224A'); g.addColorStop(0.55, '#0A1226'); g.addColorStop(1, '#05070B'); ctx.fillStyle = g; ctx.fillRect(0, 0, OW, 1920); }
      aimH(585, 800, 54, { az: -0.16, el: 0.27 });
      const p = st.project(0, 4.2, 0); glow(ctx, p[0], p[1], 300, GOLD, 0.3);
      const s = { ...st1(t), press: PRESS0 + 0.6 };
      st.draw(ctx, H.rig, t, () => H.set(s), { ...JL(1.2, { exposure: 0.9, rim: 2.0 }), bloom: 0.26 });
      fadeTop(ctx, 60, 240); eraseBelow(ctx, 1050, 1110); H.set(s);
      dashPoly(ctx, H.wallPts(2.9), 1); dashPoly(ctx, H.wallPts(-2.9), 1, { alpha: 0.6, width: 4 });
    },
  };

  return {
    scenes: [s1, s2, s2b, s3, s4, s5, s6, s7a, s7b, s8, s9, s10], cover,
    chrome: { headlines: { b1: { size: 70 } }, chapters: { b2: 'LAB STUDY', b3: 'LAB STUDY', b4: 'LAB STUDY', b5: 'LAB STUDY', b6: 'LAB STUDY', b7: 'PATIENT STUDY', b8: 'GUIDANCE', b9: 'CLINICAL TRIAL' } },
  };
}
