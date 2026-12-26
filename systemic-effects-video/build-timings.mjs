#!/usr/bin/env node
// Builds src/timings.json from the narration clips (audio/sN.mp3 + audio/sN.words.json).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => (process.argv.find((a) => a.startsWith(`--${k}=`)) || `--${k}=${d}`).split('=')[1];
const CUT = arg('cut', 'full');
// --voice=jack reads the clips in audio/jack/ and writes src/timings[-cut]-jack.json
const VOICE = arg('voice', '');
const ADIR = VOICE ? `audio/${VOICE}` : 'audio';
// full: every scene plus the sources card.  reel: under 3 minutes for Instagram's recommendation
// limit, so it drops the metabolism scene and the sources card and tightens the pauses.
const CUTS = {
  full: { lead: 0.5, tail: { s1: 1.5, s2: 1.0, s3: 1.6, s4: 2.4, s5: 1.5, s6: 1.4, s7: 2.3, s8: 2.2 }, ids: ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8'], sources: 8, out: 'src/timings.json' },
  reel: { lead: 0.35, tail: { s1: 0.9, s2: 0.7, s3: 1.0, s4: 1.7, s5: 0.9, s7: 1.6, s8: 1.4 }, ids: ['s1', 's2', 's3', 's4', 's5', 's7', 's8'], sources: 0, out: 'src/timings-reel.json' },
};
const C = CUTS[CUT];
if (!C) throw new Error('unknown cut ' + CUT);
const LEAD = C.lead, TAIL = C.tail, ids = C.ids;
let t = 0;
const scenes = ids.map((id) => {
  const mp3 = path.join(ROOT, ADIR, id + '.mp3');
  const dur = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp3]).toString());
  const w = JSON.parse(fs.readFileSync(path.join(ROOT, ADIR, id + '.words.json'), 'utf8'));
  const s = { id, start: +t.toFixed(3), lead: LEAD, audio: `${ADIR}/${id}.mp3`, audioAt: +(t + LEAD).toFixed(3), audioDur: dur, dur: +(LEAD + dur + TAIL[id]).toFixed(3), words: w.words.filter((x) => x.type === 'word') };
  t += s.dur;
  return s;
});
if (C.sources) { scenes.push({ id: 'sources', start: +t.toFixed(3), lead: 0, dur: C.sources, words: [] }); t += C.sources; }
const OUT = VOICE ? C.out.replace('.json', `-${VOICE}.json`) : C.out;
fs.writeFileSync(path.join(ROOT, OUT), JSON.stringify({ cut: CUT, voice: VOICE || undefined, total: +t.toFixed(3), scenes }, null, 1));
console.log(scenes.map((s) => `${s.id} start ${s.start} dur ${s.dur}`).join('\n'), '\ntotal', t.toFixed(2), '->', OUT);
