// Groups the narration's word timestamps into caption lines. Shared by the page (burned-in
// captions on the vertical cut) and build-audio.mjs (the .srt sidecar).
// The script spells some terms the way they are said; captions show the written form.
const WRITTEN = [[/^endothelin-one\b/i, 'endothelin-1'], [/^I-CAM-one\b/i, 'ICAM-1']];
const shown = (t) => WRITTEN.reduce((x, [re, to]) => x.replace(re, to), t);
const text = (ws) => ws.map((w) => shown(w.text)).join(' ');

// Wrap one sentence into lines of at most maxLen characters, balanced so no line is a lone word.
function wrap(words, maxLen) {
  const total = text(words).length;
  const n = Math.ceil(total / maxLen);
  if (n <= 1) return [words];
  const target = total / n;
  const lines = [];
  let cur = [];
  words.forEach((w, i) => {
    if (cur.length && text([...cur, w]).length > maxLen) { lines.push(cur); cur = []; }
    cur.push(w);
    const len = text(cur).length;
    const rest = words.length - 1 - i;
    if (rest > 0 && ((/[,;]$/.test(w.text) && len >= target * 0.6) || len >= target)) { lines.push(cur); cur = []; }
  });
  if (cur.length) lines.push(cur);
  // pull a word down rather than leave a short last line on its own
  for (let k = lines.length - 1; k > 0; k--) {
    while (text(lines[k]).length < target * 0.5 && lines[k - 1].length > 1 && text([lines[k - 1][lines[k - 1].length - 1], ...lines[k]]).length <= maxLen) {
      lines[k].unshift(lines[k - 1].pop());
    }
  }
  return lines;
}

export function captionCues(scenes, maxLen = 40) {
  const cues = [];
  for (const s of scenes) {
    if (!s.words || !s.words.length) continue;
    let sentence = [];
    const flush = () => {
      for (const line of wrap(sentence, maxLen)) {
        const last = line[line.length - 1];
        cues.push({
          start: s.audioAt + line[0].start,
          end: Math.min(s.audioAt + s.audioDur, s.audioAt + Math.max(last.end, last.start + 0.25) + 0.15),
          text: text(line),
        });
      }
      sentence = [];
    };
    s.words.forEach((w) => { sentence.push(w); if (/[.?!]$/.test(w.text) || (/:$/.test(w.text) && text(sentence).length >= 12)) flush(); });
    if (sentence.length) flush();
  }
  for (let i = 0; i < cues.length - 1; i++) cues[i].end = Math.min(cues[i].end, cues[i + 1].start - 0.02);
  return cues;
}
