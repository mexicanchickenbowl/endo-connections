#!/usr/bin/env node
// Builds src/timings.json from the narration clips (audio/sN.mp3 + audio/sN.words.json).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const LEAD = 0.5;
const TAIL = { s1: 1.5, s2: 1.0, s3: 1.6, s4: 2.4, s5: 1.5, s6: 1.4, s7: 2.3, s8: 2.2 };
const ids = ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8'];
let t = 0;
const scenes = ids.map((id) => {
  const mp3 = path.join(ROOT, 'audio', id + '.mp3');
  const dur = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp3]).toString());
  const w = JSON.parse(fs.readFileSync(path.join(ROOT, 'audio', id + '.words.json'), 'utf8'));
  const s = { id, start: +t.toFixed(3), lead: LEAD, audio: `audio/${id}.mp3`, audioAt: +(t + LEAD).toFixed(3), audioDur: dur, dur: +(LEAD + dur + TAIL[id]).toFixed(3), words: w.words.filter((x) => x.type === 'word') };
  t += s.dur;
  return s;
});
scenes.push({ id: 'sources', start: +t.toFixed(3), lead: 0, dur: 8, words: [] });
t += 8;
fs.writeFileSync(path.join(ROOT, 'src/timings.json'), JSON.stringify({ total: +t.toFixed(3), scenes }, null, 1));
console.log(scenes.map((s) => `${s.id} start ${s.start} dur ${s.dur}`).join('\n'), '\ntotal', t.toFixed(2));
