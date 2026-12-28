// Cover images: one still per video, drawn with the same kit as the videos.
//   node tools/render.mjs cover v1        → out/covers/01-<slug>.jpg (1080 × 1920)
// The myth is named, labelled and struck through; the fact carries the highlighter, as on the closing card.
// A profile grid crops a cover to its middle 3:4 and the feed to its middle 4:5, so everything sits between
// y 290 and y 1630; the myth and the fact also survive a square crop.
import { sketch, C } from './sk.js';

const T = .05;   // everything is drawn at once; the still is taken at the end of the timeline

/* the drawing at the foot of each cover: (S, top, bottom) */
const ART = {
  // the toothache, then the tooth after treatment
  v1(S, y0, y1) {
    const s = Math.min(.44, (y1 - y0 - 152) / 708), top = y0 + 92, mid = top + 400 * s;
    S.draw(S.buddy(292 - 300 * s, top - 82 * s, s, 'worried'), T, .1);
    S.draw([S.zap(292 - 220 * s, top + 26), S.zap(292 + 220 * s, top + 18), S.zap(292, top - 6, { w: 6 })], T, .1);
    S.draw(S.arrow([[462, mid + 8], [540, mid - 12], [624, mid + 2]], { c: C.blue, w: 10, head: 44 }), T, .1);
    S.draw(S.buddy(788 - 300 * s, top - 82 * s, s, 'happy'), T, .1);
    S.write(S.t('*the toothache*', 0, top + 708 * s + 14, 'note', { w: 584, rot: -1.5 }), T, { step: .01, quiet: true });
    S.write(S.t('_after the root canal_', 496, top + 708 * s + 14, 'note', { w: 584, rot: -1.5 }), T, { step: .01, quiet: true });
  },
  // a treated tooth beside an infected one: which of the two is the threat
  v2(S, y0, y1) {
    const s = Math.min(.36, (y1 - y0 - 84) / 708), top = y0 + 8, mid = top + 400 * s;
    S.draw(S.mini(270 - 300 * s, top - 82 * s, s, { pulp: C.blue, w: 6 }), T, .1);
    S.draw(S.check(372, mid + 6, .95), T, .1);
    S.draw(S.mini(742 - 300 * s, top - 82 * s, s, { pulp: C.red, w: 6 }), T, .1);
    S.draw([...S.bug(884, mid - 52, 34), ...S.bug(912, mid + 62, 24)], T, .1);
    S.write(S.t('_treated tooth_', 0, top + 708 * s + 12, 'note', { w: 584, rot: -1.5 }), T, { step: .01, quiet: true });
    S.write(S.t('*untreated infection*', 496, top + 708 * s + 12, 'note', { w: 584, rot: -1.5 }), T, { step: .01, quiet: true });
  },
  // a tooth, and an "undo" arrow crossed out
  v3(S, y0, y1) {
    const s = Math.min(.4, (y1 - y0 - 20) / 708), top = y0 + 10, mid = top + 380 * s, r = Math.min(124, (y1 - y0) / 2 - 24);
    S.draw(S.mini(318 - 300 * s, top - 82 * s, s, { w: 6 }), T, .1);
    const undo = [70, 30, -10, -50, -90, -130, -170, -205].map((a) => [752 + r * Math.cos(a * Math.PI / 180), mid + 10 + r * Math.sin(a * Math.PI / 180)]);
    S.draw(S.arrow(undo, { c: C.pencil, w: 9, r: .7, head: 44 }), T, .1);
    S.draw(S.cross(752, mid + 10, r + 4, { w: 11 }), T, .1);
  },
  // a smoke alarm that has gone quiet, and the fire still burning
  v4(S, y0, y1) {
    const base = y1 - 66, top = y0 + 40, k = 1.24;
    S.draw(S.line(96, top + 2, 560, top - 2, { c: C.pencil, w: 4, r: .8 }), T, .1);
    S.draw(S.alarm(328, top, k), T, .1);
    S.draw(S.cross(328, top + 56 * k, 30, { c: C.ink, w: 8 }), T, .1);
    S.draw([S.flame(716, base, 1.0), S.flame(894, base, .92), S.flame(798, base, 1.32)], T, .1);
    S.draw(S.line(650, base + 4, 1000, base, { c: C.pencil, w: 4, r: .8 }), T, .1);
    S.write(S.t('~the alarm is quiet…~', 0, top + 104 * k + 14, 'note', { w: 656, rot: -1.5 }), T, { step: .01, quiet: true });
    S.write(S.t('*the fire isn’t out*', 544, base + 12, 'note', { w: 560, rot: -1.5 }), T, { step: .01, quiet: true });
  },
  // a pill that cannot get into the tooth
  v5(S, y0, y1) {
    const s = Math.min(.42, (y1 - y0 - 16) / 708), top = y0 + 8, mid = top + 370 * s;
    S.draw(S.pill(226, mid, 2.05), T, .1);
    S.draw(S.arrow([[378, mid + 6], [490, mid - 8], [640, mid + 2]], { c: C.pencil, w: 9, r: .8, head: 42 }), T, .1);
    S.draw(S.cross(520, mid - 4, 54, { w: 12 }), T, .1);
    S.draw(S.mini(826 - 300 * s, top - 82 * s, s, { pulp: C.dead, w: 6 }), T, .1);
    S.write(S.t('*no road in*', 320, mid + 78, 'note', { w: 400, rot: -1.5 }), T, { step: .01, quiet: true });
  },
};

const COPY = {
  v1: { myth: '“Root canals|are painful.”', setup: 'A root canal doesn’t|cause the pain.', punch: '^It ends it.^' },
  v2: { myth: '“Root canals|make you sick.”', setup: 'The treatment isn’t|the threat.', punch: '^The untreated|infection is.^' },
  v3: { myth: '“Just pull the|tooth instead.”', setup: 'You can pull|a tooth later.', punch: '^You can’t|put it back.^' },
  v4: { myth: '“No pain means|no problem.”', punch: '^No pain doesn’t|always mean|no problem.^' },
  v5: { myth: '“Antibiotics|will fix it.”', setup: 'Antibiotics can’t cure|an infected tooth.', punch: '^Treating the|tooth can.^' },
};

export default function cover(ctx) {
  const [page] = ctx.plan([{ ids: [], at: 0, theme: 'paper' }]);
  const S = sketch(ctx, page), v = ctx.video, c = COPY[v.id];
  const write = (el) => { S.write(el, T, { step: .01, quiet: true, hlDelay: .02 }); return S.box(el); };
  // the largest of the given sizes at which the lines stay inside the margins
  const fit = (src, y, sizes, o = {}) => { let el;
    for (const cls of sizes) { if (el) el.remove(); el = S.t(src, 72, y, cls, o); if (S.box(el).w <= 936) break; }
    return el; };

  // one row: the red label on the left, the series (as in the videos' header) on the right
  const tag = S.t(`*myth #${v.num}*`, 76, 300, 'h sm', { rot: -2 }); const tb = write(tag);
  S.underline(tag, T, { double: true, dur: .1 });
  const series = S.t('~root canal myths~', 0, 318, 'note', { rot: -1.2 }); series.style.left = `${1006 - S.box(series).w}px`; const sb = write(series);
  S.draw(S.mini(sb.x - 56, 310, .078, { c: C.pencil, w: 3, fill: false }), T, .1);

  // the myth, struck through (the same size on every cover)
  const myth = fit(c.myth, tb.b + 40, ['h lg', 'h']); const mb = write(myth);
  S.strike(myth, T, { w: 12, dur: .1 });

  // the fact: the set-up in pen, the point under the highlighter
  let y = write(S.t('_the truth:_', 76, mb.b + 44, 'note big', { rot: -1.5 })).b + 6;
  if (c.setup) y = write(S.t(c.setup, 72, y, 'h sm')).b + 12;
  const pb = write(fit(c.punch, y, ['h lg', 'h']));

  ART[v.id](S, pb.b + 52, 1614);
}
