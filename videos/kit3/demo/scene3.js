// kit3 demo: the look test. A polished rotary file turning inside a glass canal, one data panel with a big number,
// headline, source line and captions, all on video 41's narration timing (see data.json).
// It shows the idioms a real scene3.js uses: one shared 3D stage, a rig with solid + glass parts, aim(), project(),
// reveals tied to spoken words with at(), numbers that appear at their sourced value.
export function build({ K, at, beats, kit }) {
  const { C, F, TAU, OW, OH, clamp, lerp, inv, ease, prog, rgba, smooth, THREE } = kit;
  const { text, panel, rrect, line, glow, circle, tag, pill, hbar, sw, band, fadeTop } = kit;
  const { makePath, FilePart, fileMaterial, fresnelMaterial, tubeGeometry, fileRadius } = kit;

  // ---- 3D: one rig. Units are millimetres. The canal runs down the −y axis from the orifice at (0, 0).
  const st = kit.stage(), rig = st.rig('demo'), mat = fileMaterial();
  const path = makePath({ lead: 9, R: 11, angle: 0, tail: 9 }), uTip = path.uEnd - 1.2, tip = path.at(uTip);
  const canalR = u => (u < uTip - 0.4 ? fileRadius(uTip - u) + 0.1 + 0.02 * Math.max(0, uTip - u - 2) : lerp(fileRadius(0.4) + 0.1, 0.11, smooth(uTip - 0.4, path.uEnd, u)));
  const rootR = u => lerp(2.9, 1.1, clamp(u / path.uEnd)) * Math.sqrt(clamp((path.uEnd + 0.8 - u) / 1.7));
  rig.add(new THREE.Mesh(tubeGeometry(path, -7, path.uEnd + 0.78, rootR, { squashZ: 0.8, nS: 320 }), fresnelMaterial({ color: '#D2BC8E', power: 3.0, alpha: 0.26, base: 0.02 })), 'glass');
  rig.add(new THREE.Mesh(tubeGeometry(path, -7, path.uEnd, canalR, { nS: 320 }), fresnelMaterial({ color: '#8FC0FF', power: 2.0, alpha: 0.5 })), 'glass');
  const file = new FilePart({}), mesh = rig.add(new THREE.Mesh(file.geo, [mat])); mesh.frustumCulled = false;
  // the file turns slowly and pecks 0.6 mm; `seat` (0..1) lifts it out of the canal
  const pose = (t, seat = 1) => { mat.userData.u.uGlow.value = 0; file.update({ path, uTip: uTip - (1 - seat) * 9 - 0.3 * (0.5 - 0.5 * Math.cos(t * 2.2)), rot: t * 2.6 }); };
  const P = (u, off = 0) => { const c = path.at(u); return st.project(c.x + off * c.nx, c.y + off * c.ny, 0); };

  const B = K.B, T2 = B.b4.t0, T3 = B.b6.t0;
  // ---- scene 1: the hero, upright, slow push in. Already on stage and moving at t = 0.
  const hero = {
    id: 'hero', t0: 0, t1: T2 + 0.25, accent: '#2A5FD0',
    draw(ctx, t) {
      const push = ease.io2(inv(0, T2, t)), seat = ease.out3(inv(-0.6, 2.2, t));
      st.aim(tip.x, tip.y + 2.6, lerp(720, 640, push), 1180, lerp(128, 176, push), { az: lerp(-0.1, 0.16, push), el: 0.04 });
      st.draw(ctx, rig, t, tt => pose(tt, seat), { bloom: 0.3, samples: t < 2.2 ? 3 : 1, shutter: 1 / 60 });
      fadeTop(ctx, 300, 640);
      if (kit.pass.cover) return;                                  // the cover frame carries no callouts
      const a = P(uTip - 1.4, -(fileRadius(1.4) + 0.14)), b = P(uTip - 5.2, fileRadius(5.2) + 0.02);
      tag(ctx, a[0], a[1], -210, -70, 'GLASS CANAL', prog(t, at('b1', 'canal') - 0.1, 0.5), C.blue, 24);
      tag(ctx, b[0], b[1], 150, -50, 'NITI FILE', prog(t, at('b2', 'study') - 0.1, 0.5), C.teal, 24);
    },
  };
  // ---- scene 2: the same file on its side in a band, with the data panel under it
  const p13 = at('b5', '13%') - 0.08, p2 = at('b5', '2%') - 0.08;
  const data = {
    id: 'data', t0: T2 - 0.25, t1: T3 + 0.25, accent: '#1FA89C',
    draw(ctx, t) {
      st.aim(tip.x, tip.y + 5.2, 540, 760, 92, { roll: Math.PI / 2, az: 0.1 + 0.05 * Math.sin(t * 0.4), el: 0.03 });
      st.draw(ctx, rig, t, tt => pose(tt), { bloom: 0.28 });
      band(ctx, 600, 930, 60);
      text(ctx, 'INSIDE THE CANAL', 64, 610, { size: 22, weight: 700, fam: F.mono, color: C.teal, track: 3.5, alpha: prog(t, T2 + 0.2, 0.5) });
      // panel: two results on one scale (100% = full bar)
      const pa = prog(t, B.b5.t0 - 0.3, 0.6), x = 64, y = 970, w = 892, h = 340;
      if (pa > 0) {
        ctx.save(); ctx.globalAlpha *= pa; ctx.translate(0, (1 - pa) * 30);
        panel(ctx, x, y, w, h, { accent: C.teal });
        text(ctx, 'OF THE CANAL LEFT UNFILLED', x + 28, y + 50, { size: 21, weight: 700, fam: F.mono, color: C.mute, track: 3 });
        const row = (yy, label, val, col, tv) => {
          const p = prog(t, tv, 0.45, ease.outBack);
          text(ctx, label, x + 28, yy, { size: 22, weight: 700, fam: F.mono, color: C.ink, track: 2.5, alpha: 0.8 });
          hbar(ctx, x + 28, yy + 22, 500, 16, (prog(t, tv, 0.7) * val) / 100, col, { glow: 1 });
          if (p > 0) { ctx.save(); ctx.globalAlpha *= clamp(p * 2); text(ctx, val + '%', x + w - 30, yy + 44, { size: 118, weight: 800, fam: F.display, color: col, track: -4, align: 'right', glow: 26 }); ctx.restore(); }
        };
        row(y + 122, 'ONE PAPER POINT', 13, C.orange, p13);
        row(y + 252, 'DRIED UNTIL DRY', 2, C.yellow, p2);
        line(ctx, x + 28, y + 190, x + w - 28, y + 190, { color: rgba('#FFFFFF', 0.08), width: 1 });
        ctx.restore();
      }
    },
  };
  // ---- scene 3: close on the tip, slow orbit, hold
  const close = {
    id: 'close', t0: T3 - 0.25, t1: K.duration, accent: '#3A4FD8',
    draw(ctx, t) {
      const q = inv(T3, K.duration, t);
      st.aim(tip.x, tip.y + 1.9, 620, 1010, lerp(210, 250, q), { az: lerp(0.28, -0.22, ease.io2(q)), el: 0.06 });
      st.draw(ctx, rig, t, tt => pose(tt), { bloom: 0.32 });
      fadeTop(ctx, 300, 620);
      const a = P(uTip - 0.2, fileRadius(0.2) + 0.12);
      tag(ctx, a[0], a[1], -200, -110, 'WORKING LENGTH', sw(t, at('b7', 'working') - 0.1, B.b8.t0, 0.4), C.yellow, 24);
    },
  };
  return { scenes: [hero, data, close], cover: { t: 2.9, text: { pillColor: C.teal } } };
}
