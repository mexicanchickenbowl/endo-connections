// Look sheet for kit3/tools.js: every object, labelled, four pages of six cells (stills at t = 2, 6, 10, 14).
//   node kit3/render.mjs kit3/looks/tools --stills=2,6,10,14 --sheet=sheet --cols=4 --nocaptions
// ?zoom: scene `close` (t = 16..) shows single objects large; see CLOSE below.
export function build({ K, kit }) {
  const { C, F, THREE, text, makePath, tubeGeometry, fresnelMaterial, lerp, clamp } = kit, [tools] = kit.need('tools');
  const st = kit.stage(), PPM = 15, CX = [-17.5, 17.5], CY = [39, -1, -41];
  const canal = (parent, path, rad, uA, uB) => {
    const m = new THREE.Mesh(tubeGeometry(path, uA, uB, rad, { nS: 160 }), fresnelMaterial({ color: '#8FC0FF', power: 2.0, alpha: 0.5 })); m.renderOrder = 5; parent.add(m);
    const sh = new THREE.Mesh(tubeGeometry(path, uA, uB + 0.6, u => rad(u) + lerp(2.2, 0.8, clamp(u / uB)), { nS: 160, squashZ: 0.8 }), fresnelMaterial({ color: '#D2BC8E', power: 3.0, alpha: 0.26, base: 0.02 })); sh.renderOrder = 6; parent.add(sh);
  };
  const curved = makePath({ lead: 7, R: 7, angle: 38, tail: 4 }), straight = makePath({ lead: 10, angle: 0, tail: 6 });
  const cr = u => lerp(0.75, 0.22, clamp(u / curved.uEnd)), sr = u => lerp(0.95, 0.3, clamp(u / 16));
  // each cell: [label, scale, [cx, cy] centre of the object in its own mm, make(parent) -> update(t) | undefined, spin amplitude]
  const pages = [
    [
      ['HAND K-FILE 25', 0.95, [0, 18], p => { const h = tools.kFile(null, { parent: p, size: 25, stop: 20 }); return t => h.update({ rot: t * 1.5 }); }],
      ['NITI ROTARY FILE', 0.9, [0, 19], p => { const h = tools.rotaryFile(null, { parent: p, stop: 19 }); return t => h.update({ rot: t * 4 }); }],
      ['PAPER POINT  DRY / WICKING', 1.15, [0, 14], p => { tools.paperPoint(null, { parent: p, pos: [-4, 0, 0] }); const h = tools.paperPoint(null, { parent: p, pos: [4, 0, 0] }); return t => h.update({ wet: 4 + 4 * (0.5 + 0.5 * Math.sin(t * 1.3)) }); }],
      ['GUTTA-PERCHA CONE  + MARKS', 1.15, [0, 14], p => { tools.gpCone(null, { parent: p, pos: [-4, 0, 0] }); tools.gpCone(null, { parent: p, pos: [4, 0, 0], size: 40, marks: true }); }],
      ['FIBRE POST', 1.7, [0, 9], p => { tools.fibrePost(null, { parent: p }); }],
      ['K-FILE 15 IN A CURVED CANAL', 1.2, [1.5, 4], p => { canal(p, curved, cr, -1, curved.uEnd); const h = tools.kFile(null, { parent: p, size: 15, path: curved, uTip: curved.uEnd - 0.5, stop: null }); return t => h.update({ rot: t * 1.2, uTip: curved.uEnd - 0.5 - 1.5 * (0.5 + 0.5 * Math.sin(t * 2)) }); }, 0],
    ],
    [
      ['SIDE-VENTED NEEDLE TIP', 10, [0, 1.6], p => { tools.syringe(null, { parent: p, liquid: 'clear', rot: [0, -0.9, 0] }); }, 0.2],
      ['ICE-COLD SALINE  FROST', 0.5, [0, 86], p => { tools.syringe(null, { parent: p, liquid: 'cold', frost: 0.8, level: 0.75, hubColor: '#3C7BE0' }); }],
      ['SYRINGE  NaOCl', 0.275, [0, 64], p => { const h = tools.syringe(null, { parent: p, liquid: 'naocl' }); return t => h.update({ level: 0.55 + 0.3 * Math.sin(t * 0.9) }); }],
      ['LIQUID IN A CANAL  MENISCUS  DROPS', 1.7, [0, -8], p => {
        canal(p, straight, sr, -1.5, 16); const h = tools.canalLiquid(null, { parent: p, path: straight, radius: sr, uApex: 15.6, level: 4, liquid: 'naocl' });
        const d = tools.drops(null, { parent: p, n: 5, liquid: 'naocl' });
        return t => { h.update({ level: 5 + 3 * Math.sin(t * 1.1) }); d.update({ drops: i => ({ x: 4.5 + 0.3 * Math.sin(i * 7), y: -1 - i * 2.6 - ((t * 3 + i) % 2.6), r: 0.5 + 0.12 * (i % 3), stretch: 1.4 }) }); };
      }, 0],
      ['ICE CUBE', 1.35, [0, 0], p => { tools.iceCube(null, { parent: p, rot: [0.5, 0.6, 0.1] }); }],
      ['EDTA / CHX / CLEAR', 0.27, [0, 64], p => { tools.syringe(null, { parent: p, liquid: 'edta', pos: [-13, 0, 0], level: 0.6, hubColor: '#9AA3AE' }); tools.syringe(null, { parent: p, liquid: 'chx', pos: [0, 0, 0], level: 0.9, hubColor: '#E7C53B' }); tools.syringe(null, { parent: p, liquid: 'clear', pos: [13, 0, 0], level: 0.4, hubColor: '#E08A3B' }); }, 0.2],
    ],
    [
      ['BURS  ROUND · DIAMOND · ENDO-Z · GATES · FISSURE', 1.25, [0, 11], p => { const hs = ['round', 'diamond', 'endoZ', 'gates', 'fissure'].map((type, i) => tools.bur(null, { parent: p, type, pos: [(i - 2) * 5, 0, 0] })); return t => hs.forEach(h => h.update({ rot: t * 2 })); }, 0],
      ['HANDPIECE HEAD + BUR', 0.72, [16, 16], p => { const h = tools.handpiece(null, { parent: p }); return t => h.update({ rot: t * 30 }); }],
      ['RUBBER DAM CLAMP', 1.35, [3.5, 2], p => { tools.clamp3(null, { parent: p, rot: [1.05, 0, 0.5] }); }, 0.25],
      ['RUBBER DAM SHEET', 0.72, [0, 0], p => { tools.damSheet(null, { parent: p, rot: [0.95, 0.2, 0] }); }, 0.15],
      ['LOCKING TWEEZERS', 0.5, [4, 30], p => { const h = tools.tweezers(null, { parent: p, rot: [0, 0.75, 0] }); return t => h.update({ open: 0.5 + 0.5 * Math.sin(t * 1.6) }); }],
      ['PERIODONTAL PROBE  UNC-15', 0.56, [10, 30], p => { tools.probe(null, { parent: p }); }],
    ],
    [
      ['SCALPEL 15C  ·  MICRO BLADE', 0.42, [0, 38], p => { tools.scalpel(null, { parent: p, pos: [-12, 0, 0] }); tools.scalpel(null, { parent: p, blade: 'micro', pos: [12, 8, 0] }); }, 0.3],
      ['ULTRASONIC TIPS  ENDO · RETRO', 0.9, [9, 11], p => { const a = tools.ultrasonicTip(null, { parent: p, pos: [-8, 0, 0] }), b = tools.ultrasonicTip(null, { parent: p, type: 'retro', pos: [8, -1, 0], handpiece: false }); return t => { a.update({ t, vib: 1 }); b.update({ t, vib: 0 }); }; }, 0.25],
      ['MOUTH MIRROR  ·  MICRO-MIRROR', 0.52, [0, 22], p => { tools.mirror(null, { parent: p, pos: [-9, 0, 0] }); tools.mirror(null, { parent: p, micro: true, pos: [16, -6, 0] }); }, 0.3],
      ['MTA PLUG · PUTTY · Ca(OH)₂ PASTE', 1.8, [0, -8], p => {
        canal(p, straight, sr, -1.5, 16); tools.plug(null, { parent: p, path: straight, radius: sr, uA: 11.2, uB: 15.4 }); tools.fill(null, { parent: p, path: straight, radius: sr, uA: 3, uB: 11.2, material: 'caoh', endA: 'meniscus', endB: 'flat' });
        tools.blob(null, { parent: p, material: 'putty', r: 2.2, pos: [6.5, -3, 0] }); tools.blob(null, { parent: p, material: 'mta', r: 1.7, pos: [6.5, -9, 0], lumps: 0.2, seed: 2 }); tools.blob(null, { parent: p, material: 'caoh', r: 1.9, squash: 0.6, pos: [6.5, -14, 0], sit: true, seed: 5 });
      }, 0],
      ['CAPSULE  ·  TABLETS', 1.25, [0, 0], p => { tools.capsule(null, { parent: p, pos: [-6, 2, 0], rot: [0, 0, 0.6] }); tools.tablet(null, { parent: p, pos: [6, 5, 0], rot: [1.0, 0, 0.2] }); tools.tablet(null, { parent: p, pos: [5, -6, 0], rot: [1.25, 0, -0.3], color: '#C8703A', coated: true, score: false, d: 10 }); }, 0.3],
      ['PILL BOTTLE', 0.52, [0, 27], p => { tools.pillBottle(null, { parent: p }); }, 0.35],
    ],
  ];
  const built = pages.map((cells, pi) => {
    const rig = st.rig('tools-page-' + pi), ups = [];
    cells.forEach(([label, sc, c, make, spin = 0.45], i) => {
      const pivot = new THREE.Group(), inner = new THREE.Group(); pivot.position.set(CX[i % 2], CY[(i / 2) | 0], 0); pivot.scale.setScalar(sc); inner.position.set(-c[0], -c[1], 0); pivot.add(inner); rig.add(pivot);
      const up = make(inner); ups.push(t => { pivot.rotation.y = spin * Math.sin(t * 0.9 + i); if (up) up(t); });
    });
    return { rig, ups, cells };
  });
  const page = pi => ({
    id: 'page' + pi, t0: pi * 4, t1: pi * 4 + 4, fadeIn: 0, fadeOut: 0, accent: ['#2A5FD0', '#1FA89C', '#3A4FD8', '#2A5FD0'][pi],
    draw(ctx, t) {
      const { rig, ups, cells } = built[pi];
      st.aim(0, 0, 540, 960, PPM, { az: 0, el: 0.0 });
      st.draw(ctx, rig, t, tt => ups.forEach(u => u(tt)), { ...tools.LIGHT, bloom: 0.2 });
      text(ctx, `KIT3 / TOOLS.JS   ${pi + 1} OF 4`, 48, 70, { size: 24, weight: 700, fam: F.mono, color: C.yellow, track: 4 });
      cells.forEach(([label], i) => text(ctx, label, 540 + CX[i % 2] * PPM, 960 - CY[(i / 2) | 0] * PPM + 296, { size: 17, weight: 700, fam: F.mono, color: C.teal, track: 2, align: 'center' }));
    },
  });
  // close-ups: one cell blown up to the full frame, for judging materials. t = 16 + 2 * index (page * 6 + cell).
  const close = {
    id: 'close', t0: 16, t1: K.duration, fadeIn: 0, fadeOut: 0, accent: '#2A5FD0',
    draw(ctx, t) {
      const n = clamp(Math.floor((t - 16) / 1), 0, 23), pi = (n / 6) | 0, i = n % 6, { rig, ups, cells } = built[pi];
      st.aim(CX[i % 2], CY[(i / 2) | 0], 540, 900, PPM * 2.6, { az: 0, el: 0.0 });
      st.draw(ctx, rig, t, tt => ups.forEach(u => u(tt)), { ...tools.LIGHT, bloom: 0.2 });
      text(ctx, cells[i][0], 48, 70, { size: 24, weight: 700, fam: F.mono, color: C.yellow, track: 4 });
    },
  };
  return { scenes: [0, 1, 2, 3].map(page).concat(close), chrome: false, captions: false, cover: { t: 2, text: false } };
}
