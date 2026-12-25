#!/usr/bin/env node
// Lays the eight narration clips on one track at the times in src/timings.json,
// writes captions from the word timestamps, and muxes both onto the silent picture.
// usage: node build-audio.mjs --video out/full-whiteboard-silent.mp4 --out out/final.mp4
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => {
  if (v.startsWith('--')) a.push([v.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : true]);
  return a;
}, []));
const tm = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/timings.json'), 'utf8'));
const clips = tm.scenes.filter((s) => s.audio);
fs.mkdirSync(path.join(ROOT, 'out'), { recursive: true });

// 1. narration track
const wav = path.join(ROOT, 'out/narration.wav');
const inputs = clips.flatMap((s) => ['-i', path.join(ROOT, s.audio)]);
const chains = clips.map((s, i) => `[${i}:a]aresample=48000,aformat=channel_layouts=stereo,adelay=${Math.round(s.audioAt * 1000)}:all=1[a${i}]`);
const mix = `${clips.map((_, i) => `[a${i}]`).join('')}amix=inputs=${clips.length}:normalize=0:dropout_transition=0,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,apad=whole_dur=${tm.total},atrim=0:${tm.total}[out]`;
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...inputs, '-filter_complex', [...chains, mix].join(';'), '-map', '[out]', '-c:a', 'pcm_s16le', wav], { stdio: 'inherit' });

// 2. captions (SRT) from word timestamps
const fmt = (t) => {
  const ms = Math.max(0, Math.round(t * 1000));
  const p = (n, l = 2) => String(n).padStart(l, '0');
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};
const cues = [];
for (const s of clips) {
  let cur = [];
  const flush = () => {
    if (!cur.length) return;
    const start = s.audioAt + cur[0].start;
    const end = Math.min(s.audioAt + s.audioDur, s.audioAt + Math.max(cur[cur.length - 1].end, cur[cur.length - 1].start + 0.25) + 0.15);
    cues.push({ start, end, text: cur.map((w) => w.text).join(' ') });
    cur = [];
  };
  for (const w of s.words) {
    cur.push(w);
    const len = cur.map((x) => x.text).join(' ').length;
    const stop = /[.?!:]$/.test(w.text) || /\.\.\.$/.test(w.text);
    if (stop || len >= 40 || (len >= 26 && /[,;]$/.test(w.text))) flush();
  }
  flush();
}
for (let i = 0; i < cues.length - 1; i++) cues[i].end = Math.min(cues[i].end, cues[i + 1].start - 0.02);
const srt = path.join(ROOT, 'out/captions.srt');
fs.writeFileSync(srt, cues.map((c, i) => `${i + 1}\n${fmt(c.start)} --> ${fmt(c.end)}\n${c.text}\n`).join('\n'));

// 3. mux
if (args.video) {
  const out = path.resolve(ROOT, args.out || 'out/final.mp4');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.resolve(ROOT, args.video), '-i', wav, '-i', srt,
    '-map', '0:v', '-map', '1:a', '-map', '2:s', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-c:s', 'mov_text',
    '-metadata:s:s:0', 'language=eng', '-movflags', '+faststart', out], { stdio: 'inherit' });
  console.log('wrote', out);
}
console.log('narration', wav, '| captions', cues.length, 'cues');
