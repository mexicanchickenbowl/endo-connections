// kit3 look sheet for teeth.js: every tooth type whole + cutaway + states. One "page" per second of film time.
//   node kit3/render.mjs looks/teeth --nochrome --nocaptions --stills=0.5,1.5,... --sheet=x
export function build({ K, kit }) {
  const { C, F, text, THREE } = kit, [teeth] = kit.need('teeth'), st = kit.stage();
  const T = (label, o, extra = {}) => ({ label, o, ...extra });
  const M = 'mandMolar', X = 'maxMolar', P = 'premolar', I = 'incisor';
  const pages = [
    { title: 'MANDIBULAR MOLAR', ppm: 38, items: [T('WHOLE', { type: M }), T('CUTAWAY', { type: M, view: 'cut' })] },
    { title: 'MANDIBULAR MOLAR', ppm: 25, items: [T('CARIES', { type: M, view: 'cut', caries: [{ at: 'occlusal', size: 2.6 }, { at: 'distal', size: 1.2 }] }), T('ACCESS + SHAPED', { type: M, view: 'cut', canals: 'shaped' }), T('FILLED', { type: M, view: 'cut', canals: 'filled' })] },
    { title: 'MANDIBULAR MOLAR', ppm: 25, items: [T('GOLD CROWN + POST', { type: M, view: 'cut', canals: 'filled', post: true, crown: 'gold' }), T('PERFORATION REPAIR', { type: M, view: 'cut', canals: 'shaped', perforation: true }), T('CALCIFIED', { type: M, view: 'cut', calcified: 0.8 })] },
    { title: 'MAXILLARY MOLAR', ppm: 38, items: [T('WHOLE', { type: X }), T('CUTAWAY', { type: X, view: 'cut' })] },
    { title: 'MAXILLARY MOLAR', ppm: 25, items: [T('MB2  (PROXIMAL CUT)', { type: X, view: 'cut', cut: 'fl', mb2: true }), T('FILLED + ONLAY', { type: X, view: 'cut', canals: 'filled', onlay: 'gold' }), T('CERAMIC CROWN', { type: X, crown: 'ceramic' })] },
    { title: 'MAXILLARY MOLAR', ppm: 25, items: [T('CRACK', { type: X, crack: { side: 'both' }, yaw: -1.2 }), T('CRAZE LINES', { type: X, craze: true }), T('GLASS', { type: X, view: 'glass', canals: 'shaped' })] },
    { title: 'PREMOLAR', ppm: 38, items: [T('WHOLE', { type: P }), T('CUTAWAY', { type: P, view: 'cut', cut: 'fl' })] },
    { title: 'PREMOLAR', ppm: 25, items: [T('CARIES', { type: P, view: 'cut', caries: { at: 'mesial', size: 2.2 } }), T('FIBER POST + CROWN', { type: P, view: 'cut', cut: 'fl', canals: 'filled', post: 'fiber', crown: 'zirconia' }), T('ROOT FRACTURE', { type: P, canals: 'filled', vrf: true })] },
    { title: 'PREMOLAR', ppm: 25, items: [T('ACCESS', { type: P, access: true, yaw: 0.3 }), T('CERAMIC ONLAY', { type: P, onlay: 'ceramic', view: 'cut', cut: 'fl' }), T('NECROTIC PULP', { type: P, view: 'cut', cut: 'fl', pulp: 'necrotic', caries: { at: 'occlusal', size: 3 } })] },
    { title: 'INCISOR', ppm: 38, items: [T('WHOLE', { type: I }), T('CUTAWAY', { type: I, view: 'cut', cut: 'fl' })] },
    { title: 'INCISOR', ppm: 25, items: [T('OPEN APEX', { type: I, view: 'cut', openApex: true }), T('OPEN APEX', { type: I, openApex: true }), T('FACIAL CUT', { type: I, view: 'cut' })] },
    { title: 'INCISOR', ppm: 25, items: [T('CRAZE', { type: I, craze: true }), T('ACCESS + FILLED', { type: I, view: 'cut', cut: 'fl', canals: 'filled' }), T('POST + CROWN', { type: I, view: 'cut', cut: 'fl', canals: 'filled', post: true, crown: 'ceramic' })] },
    { title: 'ROOT CROSS-SECTIONS', ppm: 44, cy: 0, slices: true, items: [T('VITAL', { shape: 'oval' }, { y: 7 }), T('TWO CANALS + ISTHMUS', { shape: 'kidney' }, { y: 7 }), T('FILLED', { shape: 'round', canals: 'filled' }, { y: 7 }), T('VERTICAL FRACTURE', { shape: 'oval', canals: 'filled', vrf: true }, { y: -5 }), T('CRACK', { shape: 'kidney', canals: 'shaped', crack: true }, { y: -5 }), T('EMPTY', { shape: 'round', canals: 'shaped' }, { y: -5 })] },
    { title: 'CLOSE: CROWN', ppm: 78, cy: 3.5, az: 0.3, items: [T('', { type: M, view: 'cut', caries: { at: 'occlusal', size: 2 } })] },
    { title: 'CLOSE: APEX', ppm: 150, cy: -11, az: -0.2, items: [T('', { type: M, view: 'cut', canals: 'filled' })] },
    { title: 'CLOSE: WHOLE', ppm: 80, cy: 1, az: -0.35, el: 0.3, items: [T('', { type: M, crack: true, caries: { at: 'occlusal', size: 1.2 } })] },
  ];
  const scenes = pages.map((pg, i) => {
    let built = null;
    const make = () => {
      const rig = st.rig('look' + i), n = pg.items.length, gap = pg.gap ?? (n === 2 ? 13 : 13.2), hs = [];
      pg.items.forEach((it, k) => { const x = pg.slices ? ((k % 3) - 1) * 8 : (k - (n - 1) / 2) * gap; const mk = pg.slices ? teeth.rootSlice : teeth.tooth; const t0 = performance.now(); const h = mk(rig, { ...it.o, pos: [x, it.y ?? 0, 0] }); h.ms = performance.now() - t0; h.x = x; hs.push(h); });
      return { rig, hs };
    };
    return {
      id: 'p' + i, t0: i, t1: i + 1, fadeIn: 0, fadeOut: 0, accent: '#2A5FD0',
      draw(ctx, t) {
        built ||= make(); const { rig, hs } = built;
        st.aim(0, pg.cy ?? -3, 540, 900, pg.ppm, { az: pg.az ?? 0.18, el: pg.el ?? 0.06 });
        st.draw(ctx, rig, t, null, { bloom: 0.2, ...kit.LIGHT.tissue, ...(pg.light || {}) });
        text(ctx, pg.title, 60, 330, { size: 44, weight: 800, fam: F.display, color: C.ink });
        hs.forEach((h, k) => { const [x, y] = st.project(h.x, (pg.cy ?? -3) - (pg.labelY ?? 13.5), 0); const ly = pg.slices ? st.project(h.x, (pg.items[k].y ?? 0) - 4.6, 0)[1] : pg.ly ?? 1440; text(ctx, pg.items[k].label, x, ly, { size: 24, weight: 700, fam: F.mono, color: C.teal, track: 3, align: 'center' }); text(ctx, h.ms.toFixed(0) + ' ms', x, ly + 34, { size: 18, fam: F.mono, color: C.dim, align: 'center' }); });
      },
    };
  });
  return { scenes, chrome: false, captions: false };
}
