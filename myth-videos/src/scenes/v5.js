// Myth #5 — "Antibiotics will fix it."
// Argument: lead with the mechanism (the medicine has no road in), grant that the logic is right for many infections,
// show why it fails here, cite the guideline, concede exactly when antibiotics DO matter, name the cost of
// unnecessary ones, and give two concrete actions (one question; when to be seen urgently).
import { sketch, C } from '../sk.js';

export default function build(ctx) {
  const { tl, cue, cueEnd, timing } = ctx;
  const [p1, p2, p3, p4, p5, p6, p7, p8, p9] = ctx.plan([
    { ids: 'hook' }, { ids: 'logic' }, { ids: 'blood' }, { ids: 'return', in: 'left' }, { ids: 'ada' }, { ids: 'when' }, { ids: 'cost' }, { ids: ['truth', 'cta'] },
    { at: timing.voEnd + .25 },
  ]);

  /* 1 — hook: the surprising fact, then a promise to explain it */
  { const S = sketch(ctx, p1);
    S.say(S.t('Antibiotics|^can’t reach^ the|inside of a|dead tooth.', 72, 262, 'h lg'), 'Antibiotics can’t reach');
    S.draw(S.pill(170, 1030, 1.5), .1, .6);
    S.draw(S.arrow([[300, 1016], [400, 1006], [486, 1012]], { w: 7 }), cue('reach') - .15, .4);
    S.draw(S.mini(640, 850, .44, { pulp: C.pencil }), cue('inside of') - .3, .8);
    S.draw(S.cross(556, 1012, 50, { w: 11 }), cue('dead tooth') - .1, .35);
    S.say(S.t('~here’s why.~', 660, 1256, 'note big', { rot: -2 }), 'Here’s why');
  }

  /* 2 — grant the logic: it is right for many infections */
  { const S = sketch(ctx, p2);
    S.say(S.t('The logic|seems sound:', 72, 262), 'The logic seems sound');
    S.say(S.t('*infection,*', 150, 548, 'h sm'), 'infection');
    S.draw([...S.bug(650, 596, 36), ...S.bug(780, 630, 26)], cue('infection') - .1, .6);
    S.draw(S.arrow([[250, 650], [246, 680], [250, 716]], { w: 6 }), cue('antibiotic') - .3, .25, { quiet: true });
    S.say(S.t('antibiotic,', 150, 728, 'h sm'), 'antibiotic');
    S.draw(S.pill(680, 772, 1.15), cue('antibiotic') - .1, .5);
    S.draw(S.arrow([[250, 830], [246, 860], [250, 896]], { w: 6 }), cue('done') - .3, .25, { quiet: true });
    S.say(S.t('done.', 150, 908, 'h sm'), 'done');
    S.draw(S.check(640, 962, 1.1, { c: C.ink }), cue('done') + .1, .3);
    S.say(S.t('and for many infections,|_that’s right._', 76, 1100, 'note big', { rot: -1 }), 'And for many infections');
  }

  /* 3 — why it fails in a tooth: no blood supply, no road in */
  { const S = sketch(ctx, p3), t0 = p3.t0;
    S.say(S.t('Antibiotics travel|through your|bloodstream.', 72, 262, 'h sm'), 'antibiotics travel through');
    const T = S.tooth(500, 540, .74, { deep: true });
    S.draw(T.base, t0 + .3, 1.2, { quiet: true }); S.draw(T.red, t0 + 1.1, .6, { quiet: true });
    S.draw([S.line(56, 1206, 1024, 1200, { w: 5 }), S.line(56, 1270, 1024, 1264, { w: 5 })], cue('travel') - .1, .7);
    S.show(S.t('~bloodstream~', 76, 1136, 'note', { rot: -1 }), cue('bloodstream') - .1);
    const br = [634, 809].map((x) => [S.line(x - 13, 1204, x - 8, 1098, { w: 4 }), S.line(x + 13, 1204, x + 8, 1098, { w: 4 })]).flat(); S.draw(br, cue('travel') + .4, .5, { quiet: true });
    const pills = [140, 290, 440].map((x) => S.pill(x, 1236, .5, { rot: 0 })); pills.forEach((p, i) => S.draw(p, cue('through') + i * .18, .3, { quiet: i > 0 }));
    [[214, 1236], [364, 1236]].forEach(([x, y]) => S.draw(S.arrow([[x - 22, y], [x + 26, y - 1]], { w: 4, head: 14, c: C.pencil }), cue('your bloodstream'), .2, { quiet: true }));
    S.say(S.t('when the nerve|dies,', 60, 560, 'note big', { rot: -1.5 }), 'when the nerve inside');
    S.hide(T.red, cue('tooth dies') + .2, .6); S.draw(T.grey, cue('tooth dies') + .2, .7);
    S.say(S.t('*its blood supply|dies with it.*', 60, 720, 'note big', { rot: -1.5 }), 'its blood supply dies');
    S.hide(br, cue('dies with') - .1, .6);
    S.draw([...S.cross(634, 1150, 22, { w: 6 }), ...S.cross(809, 1150, 22, { w: 6 })], cue('dies with') + .1, .4);
    T.germs.forEach((g, i) => S.draw(g, cue('The bacteria are') + i * .06, .16, { quiet: i % 4 > 0 }));
    S.say(S.t('*bacteria: sealed|inside.*', 60, 880, 'note big', { rot: -1.5 }), 'The bacteria are sealed');
    tl.to(pills[2], { x: '+=150', duration: .9, ease: 'power2.inOut' }, cue('the medicine') - .2);
    tl.to(pills[2], { keyframes: [{ x: '-=14', duration: .1 }, { x: '+=10', duration: .1 }, { x: '-=6', duration: .1 }] }, cue('the medicine') + .75);
    S.say(S.t('^no road in.^', 60, 1290, 'h sm'), 'no road in');
  }

  /* 4 — so relief is temporary */
  { const S = sketch(ctx, p4), t0 = p4.t0, y0 = 1000;
    S.say(S.t('Things can calm|down for a while…', 72, 262, 'h sm'), 'things calm down for');
    S.draw([S.arrow([[124, y0 + 2], [120, 500]], { c: C.pencil, w: 4 }), S.arrow([[120, y0], [990, y0 - 6]], { c: C.pencil, w: 4 })], t0 + .4, .7, { quiet: true });
    S.show(S.t('~symptoms~', 150, 470, 'note sm', { rot: -1 }), t0 + 1); S.show(S.t('~time~', 890, y0 + 12, 'note sm', { rot: 0 }), t0 + 1);
    S.draw(S.pill(300, 548, .8), t0 + .6, .4, { quiet: true });
    S.draw(S.curve([[170, 610], [290, 640], [400, 850], [540, 944]], { c: C.red, w: 7, r: .9 }), cue('calm down') - .2, 1.0);
    S.show(S.t('~calmer, for now~', 380, y0 + 12, 'note sm', { rot: 0 }), cue('a while'));
    S.draw(S.curve([[540, 944], [660, 926], [780, 730], [910, 600]], { c: C.red, w: 7, r: .9 }), cue('can come back') - .2, .9);
    S.say(S.t('*it can|come back.*', 560, 560, 'note big', { rot: -2 }), 'can come back');
    S.say(S.t('*the source is|still there.*', 76, 1130, 'h sm'), 'the source is still');
    S.draw(S.mini(740, 1090, .3, { pulp: C.pencil }), cue('the source') - .2, .5, { quiet: true });
    [[826, 1180], [800, 1250], [856, 1250]].forEach(([x, y], i) => S.draw(S.ell(x, y, 16, 16, { c: '#8E1F16', w: 3, fill: C.red, fs: 'solid' }), cue('still there') + i * .08, .15, { quiet: true }));
  }

  /* 5 — the guideline, and the real fix */
  { const S = sketch(ctx, p5), t0 = p5.t0;
    S.draw([S.path('M90,300 L288,300 L340,352 L340,640 L90,640 Z', { w: 6, fill: C.white, fs: 'solid', layer: 'under' }), S.poly([[288, 300], [288, 352], [340, 352]], { w: 5 }),
      ...[470, 512, 554, 596].map((y, i) => S.line(122, y, i === 3 ? 240 : 308, y - 2, { c: C.pencil, w: 4 }))], t0 + .3, 1.0);
    S.write(S.t('ADA', 128, 350, 'h sm', { rot: -2 }), cue('American Dental') + .1, { quiet: true });
    S.say(S.t('The American|Dental Association|recommends _against_|antibiotics for|most toothaches.', 384, 288, 'note big', { rot: -1 }), 'the American Dental Association');
    S.say(S.t('~the real fix:~', 76, 704, 'note big', { rot: -1.5 }), 'The real fix');
    S.say(S.t('_Treat the tooth itself._', 72, 778, 'h sm'), 'treating the tooth itself', { reach: 4 });
    const A = S.mini(100, 920, .3, { pulp: C.pencil }); S.draw(A, cue('a root canal') - .5, .5, { quiet: true });
    [[186, 1010], [160, 1080], [216, 1080]].forEach(([x, y], i) => S.draw(S.ell(x, y, 16, 16, { c: '#8E1F16', w: 3, fill: C.red, fs: 'solid' }), cue('a root canal') - .3 + i * .06, .15, { quiet: true }));
    S.draw(S.arrow([[310, 1046], [360, 1040], [416, 1044]], { c: C.blue, w: 7 }), cue('a root canal') - .05, .3, { quiet: true });
    S.draw(S.mini(450, 920, .3, { pulp: C.blue }), cue('physically') - .2, .6);
    S.say(S.t('a root canal|_physically removes|the bacteria._', 668, 934, 'note', { rot: -1.5 }), 'a root canal physically');
    S.show(S.t('~Lockhart et al., J Am Dent Assoc 2019 — ADA clinical practice guideline~', 76, 1250, 'note xs', { rot: 0 }), cue('American Dental'));
  }

  /* 6 — concede exactly when antibiotics matter */
  { const S = sketch(ctx, p6);
    S.say(S.t('Antibiotics _do_ matter|when an infection|is *spreading:*', 72, 262, 'h sm'), 'Antibiotics DO matter');
    S.draw([S.path('M170,620 q0,-32 32,-32 q32,0 32,32 v176 a56,56 0 1,1 -64,0 Z', { w: 6, fill: C.white, fs: 'solid' }), S.line(202, 650, 202, 810, { c: C.red, w: 16 }), S.ell(202, 842, 64, 64, { c: C.red, w: 4, fill: C.red, fs: 'solid' }),
      ...[660, 700, 740].map((y) => S.line(246, y, 270, y, { w: 4 }))], cue('think fever') - .2, .8);
    S.say(S.t('*fever*', 300, 716, 'h sm', { rot: -2 }), 'fever');
    S.draw([S.ell(760, 716, 236, 276, { w: 6 }), S.ell(716, 680, 20, 22, { w: 4, fill: C.ink, fs: 'solid' }), S.ell(800, 680, 20, 22, { w: 4, fill: C.ink, fs: 'solid' }), S.curve([[716, 790], [740, 772], [766, 788], [790, 772]], { w: 6 })], cue('swelling in') - .4, .7);
    S.draw([S.ell(864, 786, 104, 120, { c: C.red, w: 6, r: 1.6, fill: C.red, gap: 8, fw: 2.2 })], cue('swelling in') + .1, .5);
    S.say(S.t('*swelling in your face*', 560, 880, 'note big', { rot: -1.5 }), 'swelling in your face');
    S.say(S.t('~even then, they work~', 76, 1004, 'note big', { rot: -1 }), 'Even then they work');
    S.say(S.t('_alongside treatment,_|not *instead* of it.', 72, 1080, 'h sm'), 'alongside treatment not');
  }

  /* 7 — unnecessary antibiotics have a cost */
  { const S = sketch(ctx, p7);
    S.say(S.t('Antibiotics you|don’t need *aren’t|harmless.*', 72, 262), 'antibiotics you don’t need');
    const xs = [190, 480, 800], rs = [34, 52, 76];
    xs.forEach((x, i) => {
      const at = cue('Every extra course') + i * .42;
      S.draw(S.pill(x, 716, .8), at, .3);
      S.draw(S.bug(x, 920, rs[i]), at + .15, .4, { quiet: true });
      if (i < 2) S.draw(S.arrow([[x + rs[i] * 1.6 + 20, 920], [xs[i + 1] - rs[i + 1] * 1.6 - 24, 918]], { c: C.red, w: 5 }), at + .35, .2, { quiet: true });
    });
    S.say(S.t('every extra course adds to|*antibiotic resistance.*', 76, 1100, 'note big', { rot: -1 }), 'Every extra course adds');
  }

  /* 8 — the truth, then two concrete actions */
  { const S = sketch(ctx, p8);
    S.say(S.t('Antibiotics *can’t*|cure an infected|tooth.', 72, 262), 'So antibiotics can’t cure');
    S.say(S.t('^Treating the|tooth can.^', 72, 596, 'h lg'), 'Treating the tooth can');
    S.draw([S.path('M84,900 L224,900 L260,936 L260,1110 L84,1110 Z', { w: 5, fill: C.white, fs: 'solid', layer: 'under' }), S.poly([[224, 900], [224, 936], [260, 936]], { w: 4 })], cue('If a prescription') - .2, .5);
    S.write(S.t('Rx', 112, 946, 'h sm', { rot: -4 }), cue('prescription'), { quiet: true });
    S.say(S.t('if a prescription is|the whole plan, ask:', 300, 892, 'note', { rot: -1 }), 'If a prescription is');
    S.say(S.t('_“What about|the tooth?”_', 300, 1010, 'h sm'), 'what about the tooth');
    S.say(S.t('*fever or facial swelling?*|_get seen right away._', 76, 1230, 'note big', { rot: -1 }), 'fever or facial swelling');
  }

  /* 9 — last frame: the fact */
  { const S = sketch(ctx, p9);
    S.endCard({ lines: 'Antibiotics can’t|cure an infected|tooth. ^Treating|the tooth can.^', cls: 'h', sources: ['Lockhart et al. J Am Dent Assoc. 2019;150(11):906–21', 'AAE guidance: antibiotics and endodontic infections · aae.org'] });
  }
}
