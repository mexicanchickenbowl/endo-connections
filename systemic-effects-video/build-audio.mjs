#!/usr/bin/env node
// Lays the narration clips on one track at the times in the timings file (src/timings.json by default),
// writes captions from the word timestamps, and muxes both onto the silent picture.
// usage: node build-audio.mjs --video out/silent.mp4 --out out/final.mp4 [--timings src/timings-reel.json] [--name reel] [--burned]
//        [--music audio/music/bed.mp3] [--music-lufs -27] [--music-fade 2]   optional music bed, ducked under the voice
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { captionCues } from './src/caption-cues.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => {
  if (v.startsWith('--')) a.push([v.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : true]);
  return a;
}, []));
const tm = JSON.parse(fs.readFileSync(path.resolve(ROOT, args.timings || 'src/timings.json'), 'utf8'));
const tag = args.name ? '-' + args.name : '';
const clips = tm.scenes.filter((s) => s.audio);
fs.mkdirSync(path.join(ROOT, 'out'), { recursive: true });

// 1. narration track
const wav = path.join(ROOT, `out/narration${tag}.wav`);
const inputs = clips.flatMap((s) => ['-i', path.join(ROOT, s.audio)]);
const chains = clips.map((s, i) => `[${i}:a]aresample=48000,aformat=channel_layouts=stereo,adelay=${Math.round(s.audioAt * 1000)}:all=1[a${i}]`);
const mix = `${clips.map((_, i) => `[a${i}]`).join('')}amix=inputs=${clips.length}:normalize=0:dropout_transition=0,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,apad=whole_dur=${tm.total},atrim=0:${tm.total}[out]`;
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...inputs, '-filter_complex', [...chains, mix].join(';'), '-map', '[out]', '-c:a', 'pcm_s16le', wav], { stdio: 'inherit' });

// 1b. optional music bed. It is levelled to --music-lufs (default -27) and dips a further 5-6 dB while
// the narrator speaks, which leaves it about 17 dB under the voice; it fades out with the picture.
let track = wav;
if (args.music) {
  const src = path.resolve(ROOT, args.music);
  const meter = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', src, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
  const I = parseFloat(/I:\s+(-?[\d.]+) LUFS/.exec(meter.slice(meter.lastIndexOf('Summary:')))[1]);
  const gain = (parseFloat(args['music-lufs'] || -27) - I).toFixed(2);
  const D = tm.total, fade = parseFloat(args['music-fade'] || 2);   // seconds of fade-out at the end
  track = path.join(ROOT, `out/mix${tag}.wav`);
  const bed = path.join(ROOT, `out/music-bed${tag}.wav`);   // the ducked bed on its own, for level checks
  const fc = [
    `[1:a]aresample=48000,aformat=channel_layouts=stereo,volume=${gain}dB,highpass=f=60,equalizer=f=3000:t=q:w=1.2:g=-3,` +
      `afade=t=in:st=0:d=0.5,afade=t=out:st=${(D - fade).toFixed(3)}:d=${fade},apad=whole_dur=${D},atrim=0:${D}[m]`,
    '[0:a]asplit=2[v][key]',
    '[m][key]sidechaincompress=threshold=0.02:ratio=1.4:attack=20:release=900,asplit=2[duck][solo]',
    '[v][duck]amix=inputs=2:normalize=0:dropout_transition=0,alimiter=limit=0.84:level=0[out]',
  ].join(';');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', wav, '-i', src, '-filter_complex', fc,
    '-map', '[out]', '-c:a', 'pcm_s16le', track, '-map', '[solo]', '-c:a', 'pcm_s16le', bed], { stdio: 'inherit' });
  console.log(`music ${args.music}: ${I} LUFS, gain ${gain} dB ->`, track);
}

// 2. captions (SRT) from word timestamps
const fmt = (t) => {
  const ms = Math.max(0, Math.round(t * 1000));
  const p = (n, l = 2) => String(n).padStart(l, '0');
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};
const cues = captionCues(clips, 40);
const srt = path.join(ROOT, `out/captions${tag}.srt`);
fs.writeFileSync(srt, cues.map((c, i) => `${i + 1}\n${fmt(c.start)} --> ${fmt(c.end)}\n${c.text}\n`).join('\n'));

// 3. mux
if (args.video) {
  const out = path.resolve(ROOT, args.out || 'out/final.mp4');
  // --burned: the picture already carries the captions (vertical cut), so no subtitle track is added
  const subs = !args.burned;
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.resolve(ROOT, args.video), '-i', track, ...(subs ? ['-i', srt] : []),
    '-map', '0:v', '-map', '1:a', ...(subs ? ['-map', '2:s'] : []), '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
    ...(subs ? ['-c:s', 'mov_text', '-metadata:s:s:0', 'language=eng'] : []), '-movflags', '+faststart', out], { stdio: 'inherit' });
  console.log('wrote', out);
}
console.log('narration', wav, '| captions', cues.length, 'cues');
