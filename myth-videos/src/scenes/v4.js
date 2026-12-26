// Myth #4 — "No pain means no problem."
// Argument: open on the analogy (a smoke alarm that goes quiet mid-fire), validate the natural reading of relief,
// explain the mechanism (the nerve is the alarm), give two "x in 10" facts, offer a way out (an X-ray can spot it),
// and close the ring on "no alarm" with one specific action.
import { sketch, C } from '../sk.js';

export default function build(ctx) {
  const { cue, cueEnd, timing } = ctx;
  const [p1, p2, p3, p4, p5, p6, p7, p8] = ctx.plan([
    { ids: 'hook' }, { ids: 'myth' }, { ids: 'dies' }, { ids: 'silent', in: 'left' }, { ids: 'common' }, { ids: 'xray' }, { ids: ['truth', 'cta'] },
    { at: timing.voEnd + .25 },
  ]);

  /* 1 — hook: the analogy does the arguing */
  { const S = sketch(ctx, p1);
    S.say(S.t('If a smoke alarm|goes quiet in the|middle of a fire,', 72, 262, 'h sm'), 'If a smoke alarm');
    S.draw(S.line(70, 584, 1010, 578, { c: C.pencil, w: 5 }), .05, .4, { quiet: true });
    S.draw(S.alarm(320, 586, 1.4), .15, .7);
    const led = S.ell(320, 664, 28, 28, { c: C.red, w: 4, fill: C.red, fs: 'solid' }); S.draw(led, .5, .2, { quiet: true });
    const waves = [S.curve([[112, 616], [88, 660], [112, 708]], { c: C.red, w: 6 }), S.curve([[72, 600], [36, 660], [72, 724]], { c: C.red, w: 6 }), S.curve([[528, 616], [552, 660], [528, 708]], { c: C.red, w: 6 }), S.curve([[568, 600], [604, 660], [568, 724]], { c: C.red, w: 6 })];
    S.draw(waves, .6, .5);
    S.hide(waves, cue('goes quiet') + .1, .5);
    S.draw([S.flame(650, 1010, 1.5), S.flame(740, 1010, 2.0), S.flame(858, 1010, 1.6)], cue('middle of') - .2, .9);
    S.draw([S.curve([[716, 668], [690, 646], [722, 628], [694, 608], [716, 592]], { c: C.pencil, w: 5, r: .8 }), S.curve([[826, 690], [800, 664], [834, 640], [804, 614], [828, 592]], { c: C.pencil, w: 5, r: .8 }), S.line(560, 1014, 990, 1008, { c: C.pencil, w: 5 })], cue('a fire') - .1, .6, { quiet: true });
    S.say(S.t('the fire *isn’t out.*', 76, 1060, 'h sm'), 'the fire isn’t out');
    S.hide(led, cue('The alarm is') - .1, .2);
    S.draw(S.cross(320, 664, 30, { c: C.ink, w: 7 }), cue('The alarm is'), .3);
    S.say(S.t('^The alarm is dead.^', 72, 1170), 'The alarm is dead');
  }

  /* 2 — the same thing in a tooth, and why relief feels like healing */
  { const S = sketch(ctx, p2), t0 = p2.t0, y0 = 960;
    S.say(S.t('A tooth can do|the same thing.', 72, 262), 'A tooth can do');
    S.draw([S.arrow([[124, y0 + 2], [120, 540]], { c: C.pencil, w: 4 }), S.arrow([[120, y0], [980, y0 - 6]], { c: C.pencil, w: 4 })], t0 + .6, .7, { quiet: true });
    S.show(S.t('~pain~', 84, 476, 'note sm', { rot: -1 }), t0 + 1.2); S.show(S.t('~time~', 880, y0 + 12, 'note sm', { rot: 0 }), t0 + 1.2);
    const zig = []; for (let i = 0; i <= 10; i++) zig.push([170 + i * 40, i % 2 ? 620 : 690]);
    S.draw(S.poly(zig, { c: C.red, w: 7, r: .9 }), cue('a bad toothache') - .2, .9);
    S.say(S.t('*a bad toothache*', 200, 536, 'note big', { rot: -1.5 }), 'a bad toothache');
    S.draw(S.poly([[570, 690], [582, y0 - 14], [900, y0 - 18]], { c: C.red, w: 7, r: .9 }), cue('suddenly stops') - .05, .6);
    S.say(S.t('suddenly|stops.', 640, 742, 'h sm', { rot: -2 }), 'suddenly stops');
    S.say(S.t('~it’s natural to think:~', 300, 1046, 'note', { rot: -1.5 }), 'it’s natural to think');
    S.draw(S.bubble(292, 1110, 610, 170, [240, 1210], { w: 5 }), cue('natural to') - .1, .5);
    S.draw(S.buddy(84, 1100, .3, 'happy'), cue('natural to'), .6);
    S.say(S.t('*“It healed itself!”*', 330, 1146, 'h xs'), 'the tooth healed itself');
    S.write(S.t('*(the myth)*', 700, 1294, 'note', { rot: -2 }), cue('healed itself') + .15, { step: .07, quiet: true });
  }

  /* 3 — the mechanism: the nerve is the alarm */
  { const S = sketch(ctx, p3), t0 = p3.t0;
    S.say(S.t('The nerve inside|the tooth _is the alarm._', 72, 262, 'h sm'), 'the nerve inside the tooth');
    const T = S.tooth(486, 490, .88, { deep: true });
    S.draw(T.base, t0 + .3, 1.4, { quiet: true });
    S.draw(T.red, cue('badly inflamed') - .3, .8);
    const zaps = [S.zap(T.x(150), T.y(58)), S.zap(T.x(300), T.y(84)), S.zap(T.x(452), T.y(58))]; S.draw(zaps, cue('badly inflamed'), .5);
    const l1 = S.t('*badly inflamed|or infected…*', 60, 640, 'note big', { rot: -2 }); S.say(l1, 'badly inflamed or infected');
    S.hide(T.red, cue('it can die') + .1, .7); S.draw(T.grey, cue('it can die') + .1, .8);
    S.say(S.t('…it can die.', 60, 800, 'h xs', { rot: -2 }), 'it can die');
    S.say(S.t('a dead nerve|can’t send|pain signals.', 60, 900, 'note big', { rot: -1.5 }), 'a dead nerve can’t');
    S.hide([...zaps, l1], cue('The pain fades'), .35);
    S.show(S.t('~the pain fades.~', 640, 448, 'note', { rot: -2 }), cue('The pain fades') + .45);
    T.germs.forEach((g, i) => S.draw(g, cue('The bacteria stay') + i * .06, .16, { quiet: i % 4 > 0 }));
    S.say(S.t('*The bacteria|stay.*', 60, 1130, 'h xs', { rot: -2 }), 'The bacteria stay');
  }

  /* 4 — quiet spread, and how often it is silent */
  { const S = sketch(ctx, p4), t0 = p4.t0;
    S.say(S.t('Infection can|*spread quietly*|into the bone.', 72, 262, 'h sm'), 'infection can spread quietly');
    const T = S.tooth(56, 548, .6, { deep: true });
    S.draw([...T.base, T.grey], t0 + .3, 1.2, { quiet: true });
    T.germs.forEach((g, i) => S.draw(g, t0 + 1.2 + i * .04, .12, { quiet: true }));
    S.draw([T.lesL, T.lesR], cue('spread quietly') - .1, .7);
    S.draw([[[T.x(150), T.y(800)], [T.x(80), T.y(850)]], [[T.x(450), T.y(800)], [T.x(520), T.y(850)]]].map((p) => S.arrow(p, { c: C.red, w: 4, head: 20 })), cue('into the bone') - .1, .4);
    S.say(S.t('~in one study, about~', 470, 560, 'note', { rot: -1.5 }), 'In one study about');
    S.say(S.t('*4 in 10*', 470, 620, 'h num', { rot: -2 }), '4 in 10');
    S.say(S.t('teeth like this had|*never* caused a|classic toothache.', 470, 780, 'note big', { rot: -1 }), 'teeth like this had');
    for (let i = 0; i < 10; i++) S.draw(S.mini(84 + i * 94, 1140, .14, i < 4 ? { c: C.red, w: 5, pulp: C.red } : { c: C.pencil, w: 4 }), cue('4 in 10') + .1 + i * .07, .22, { quiet: i % 5 > 0 });
    S.draw(S.path('M70,1124 Q56,1200 74,1276 Q260,1294 452,1276 Q470,1200 452,1124 Q260,1104 70,1124 Z', { c: C.red, w: 4, r: 1.8 }), cue('never caused') - .1, .6);
    S.show(S.t('~Michaelson &amp; Holland, Int Endod J 2002~', 520, 1320, 'note xs', { rot: 0 }), cue('In one study'));
  }

  /* 5 — it is common */
  { const S = sketch(ctx, p5);
    S.say(S.t('And it’s common.', 72, 262), 'And it’s common');
    S.say(S.t('~in studies worldwide,~', 80, 378, 'note', { rot: -1 }), 'In studies worldwide');
    S.say(S.t('*about half*', 76, 462, 'h num', { rot: -2 }), 'about half');
    S.say(S.t('of adults', 730, 516, 'note big', { rot: -1.5 }), 'of adults');
    S.people(120, 700, (i) => i < 5 ? [C.red, true] : [C.pencil, false]).forEach((p, i) => S.draw(p, cue('about half') + .1 + i * .075, .3, { quiet: i % 5 > 0 }));
    S.say(S.t('had at least one tooth with|*inflammation at the root.*', 76, 912, 'h xs', { rot: -1 }), 'had at least one');
    // what that looks like: a small tooth with a spot at each root tip
    const T = S.tooth(742, 1060, .34, { deep: true });
    S.draw([...T.base, T.grey], cue('had at least') + .1, .9, { quiet: true });
    S.draw([T.lesL, T.lesR], cue('inflammation') + .1, .5);
    S.draw(S.arrow([[610, 1076], [640, 1240], [T.x(110), T.y(772)]], { c: C.red }), cue('at the root') + .1, .4, { quiet: true });
    S.show(S.t('~Tibúrcio-Machado et al., Int Endod J 2021 —|systematic review~', 76, 1300, 'note xs', { rot: 0 }), cue('worldwide') + .4);
  }

  /* 6 — the way out: it can be found */
  { const S = sketch(ctx, p6), t0 = p6.t0;
    S.say(S.t('_The good news?_', 72, 262), 'The good news');
    S.draw(S.path('M270,470 Q250,470 250,490 L250,1010 Q250,1030 270,1030 L810,1030 Q830,1030 830,1010 L830,490 Q830,470 810,470 Z', { w: 8, r: 1.2, fill: C.film, gap: 9, fw: 2, layer: 'under' }), t0 + .4, .9);
    S.draw(S.mini(360, 500, .6, { fill: C.xray, w: 6 }), t0 + .9, .8, { quiet: true });
    S.draw(S.ell(470, 968, 96, 84, { c: C.lesion, w: 4, r: 2, fill: C.lesion, fs: 'cross-hatch', gap: 6, fw: 2.4 }), cue('A dentist') - .2, .5);
    S.show(S.t('~X-ray~', 716, 408, 'note', { rot: -2 }), t0 + 1.3);
    S.draw(S.ell(470, 968, 168, 150, { c: C.blue, w: 7, r: 2.2 }), cue('spot it') - .05, .5);
    S.draw(S.arrow([[720, 1100], [660, 1060], [566, 1010]], { c: C.blue, w: 6 }), cue('spot it') + .3, .3, { quiet: true });
    S.say(S.t('a dentist can usually|_spot it on an X-ray —_', 76, 1090, 'note big', { rot: -1 }), 'A dentist can usually');
    S.say(S.t('before it flares into swelling or an abscess.', 76, 1250, 'note', { rot: -1 }), 'before it flares');
  }

  /* 7 — truth (closing the ring on "no alarm") and one specific action */
  { const S = sketch(ctx, p7);
    S.say(S.t('No pain doesn’t|always mean|no problem.', 72, 262, 'h sm'), 'So no pain doesn’t');
    S.say(S.t('^Sometimes it just|means no alarm.^', 72, 532), 'Sometimes it just');
    S.draw([S.line(786, 843, 1014, 840, { c: C.pencil, w: 4 }), ...S.alarm(900, 842, .62), ...S.cross(900, 877, 14, { c: C.ink, w: 5 })], cue('no alarm') - .2, .6);
    S.say(S.t('if a bad toothache|suddenly disappears —', 76, 812, 'note big', { rot: -1 }), 'If a bad toothache');
    S.say(S.t('_Get it checked|anyway._', 72, 964, 'h lg'), 'get it checked');
    S.say(S.t('and don’t skip check-ups|just because nothing hurts.', 76, 1246, 'note big', { rot: -1 }), 'And don’t skip');
  }

  /* 8 — last frame: the fact */
  { const S = sketch(ctx, p8);
    S.endCard({ lines: '^No pain doesn’t|always mean|no problem.^', sources: ['Michaelson &amp; Holland. Int Endod J. 2002;35(10):829–32', 'Tibúrcio-Machado et al. Int Endod J. 2021;54(5):712–35'] });
  }
}
