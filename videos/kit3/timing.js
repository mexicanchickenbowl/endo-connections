// Narration clock for one video. Works in the browser and in node (no imports).
// Cue semantics are identical to kit2 (paper.js Scene.at), so cue words of the old scene.js keep working:
//   at('b3')              start of beat b3
//   at('b3', 'sixty')     start of the word "sixty" in beat b3 (compared in lower case, punctuation ignored, "%" and "." kept)
//   at('b3', 'the', 1)    the SECOND "the" (nth is zero-based)
//   If no word matches exactly, words that START with the cue are tried ('flood' finds "flooded").
//   An unknown beat or word throws, with the beat's sentence in the message.
const norm = s => String(s).toLowerCase().replace(/[^a-z0-9%.]/g, '').replace(/\.$/, '');

// Estimated word times for a script that has no narration yet (same estimate as kit2/render.js).
export function estimateTiming(script) {
  let t = 0.35; const beats = script.beats.map(b => {
    const w = b.say.split(/\s+/), d = w.length / 2.55 + 0.25, t0 = t, L = w.map(q => q.length + 3), S = L.reduce((a, c) => a + c, 0);
    let u = t0; const words = w.map((q, i) => { const e = u + (d * L[i]) / S, r = { w: q, t0: u, t1: e - 0.03 }; u = e; return r; });
    t += d + 0.28; return { id: b.id, t0, t1: t0 + d, words };
  });
  return { estimated: true, beats, duration: t + 1.5 };
}

export function makeTiming(script, timing) {
  if (!timing) timing = estimateTiming(script);
  const duration = timing.duration, B = {}, list = [];
  timing.beats.forEach((b, i) => {
    const q = { ...b, ...script.beats[i], words: b.words, i, t0: b.t0, t1: b.t1, end: timing.beats[i + 1]?.t0 ?? duration };
    q.dur = q.end - q.t0; B[b.id] = q; list.push(q);
  });
  const find = (b, w, n) => {
    const q = B[b]; if (!q) throw Error('no beat ' + b);
    const c = norm(w), h = q.words.filter(x => norm(x.w) === c);
    if (h[n]) return h[n];
    const p = q.words.filter(x => norm(x.w).startsWith(c));
    if (!p[n]) throw Error(`at('${b}','${w}',${n}): word not in "${q.say}"`);
    return p[n];
  };
  const at = (b, w, n = 0) => { if (w === undefined) { if (!B[b]) throw Error('no beat ' + b); return B[b].t0; } return find(b, w, n).t0; };
  const end = (b, w, n = 0) => { if (w === undefined) { if (!B[b]) throw Error('no beat ' + b); return B[b].end; } return find(b, w, n).t1; };
  const has = (b, w, n = 0) => { try { find(b, w, n); return true; } catch { return false; } };
  const beatAt = t => { let r = list[0]; for (const q of list) if (t >= q.t0) r = q; return r; };
  const voEnd = list.length ? list[list.length - 1].t1 : 0;
  const beats = list.slice(); for (const q of list) beats[q.id] = q;       // array, and beats.b3 by id
  return { at, end, has, beatAt, B, beats, duration, voEnd, script, estimated: !!timing.estimated, words: list.flatMap(q => q.words.map(w => ({ ...w, beat: q.id }))) };
}
