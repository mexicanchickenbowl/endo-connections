#!/usr/bin/env python3
"""Mix narration + music bed + sound effects for one video and mux it with the rendered picture.

    python3 tools/mix.py v1        → out/<nn>-<slug>.mp4

Everything is placed from data: narration timing (content/timing), the sound-effect cues the scenes
registered while building the timeline (build/<vid>.meta.json), and the music bed's beat grid.
"""
import json, subprocess, sys, os
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
VO_LUFS = -17.0          # narration level inside the mix
BED_UNDER_VO = -20.0     # music relative to narration while someone is speaking (dB)
BED_OPEN = -9.0          # music relative to narration when nobody is speaking (intro / end card)
OUT_LUFS = -15.0         # final programme loudness
MUSIC_END = 69.4         # where the music bed's last note has rung out (s)
SFX = {                  # take, time of the hit inside the file (s), peak level in the mix (dBFS)
    'whoosh': ('whoosh_1.mp3', 0.28, -17.0),
    'stamp':  ('stamp_2.mp3', 0.14, -8.5),
    'pop':    ('pop_1.mp3', 0.03, -16.0),
    'ding':   ('ding_1.mp3', 0.06, -15.0),
    'scribble': ('scribble_2.mp3', 0.27, -23.0),   # one pencil stroke
    'write':  ('write_1.mp3', 0.28, -24.0),        # a second or so of handwriting
    'marker': ('marker_1.mp3', 0.17, -21.0),       # highlighter swipe
    'page':   ('page_1.mp3', 0.50, -14.0),         # turning to a fresh sheet
}


def load(path, ch=2, af=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', path]
    if af: cmd += ['-af', af]
    cmd += ['-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-']
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, ch).astype(np.float64)


def lufs(x):
    """integrated loudness (EBU R128) measured by ffmpeg"""
    p = subprocess.run(['ffmpeg', '-v', 'info', '-nostats', '-f', 'f32le', '-ar', str(SR), '-ac', str(x.shape[1]), '-i', '-',
                        '-af', 'ebur128=peak=true', '-f', 'null', '-'], input=x.astype(np.float32).tobytes(), capture_output=True)
    txt = p.stderr.decode(errors='ignore')
    summary = txt[txt.rindex('Summary:'):]
    i = float(summary.split('I:')[1].split('LUFS')[0])
    tp = float(summary.split('Peak:')[1].split('dBFS')[0])
    return i, tp


def db(v): return 10 ** (v / 20)


def beat_grid(m):
    """beat period and phase of the music bed (spectral-flux onset envelope → autocorrelation → comb phase)"""
    mono = m.mean(1); hop, fl = 480, 2048
    fr = np.lib.stride_tricks.sliding_window_view(mono, fl)[::hop]
    S = np.abs(np.fft.rfft(fr * np.hanning(fl), axis=1))
    flux = np.maximum(0, np.diff(np.log1p(S), axis=0)).sum(1); flux -= flux.mean()
    fps = SR / hop
    ac = np.correlate(flux, flux, 'full')[len(flux) - 1:]
    lags = np.arange(len(ac)) / fps
    # refine the period using a long lag (16 beats) for accuracy
    k = (lags > .45) & (lags < .8); p0 = lags[k][ac[k].argmax()]
    k = (lags > 16 * p0 - .25) & (lags < 16 * p0 + .25); period = lags[k][ac[k].argmax()] / 16
    t = np.arange(len(flux)) / fps
    best = max(np.arange(0, period, .005), key=lambda ph: np.interp(np.arange(ph, t[-1], period), t, flux).sum())
    # which of every 4 beats is the bar start: the one with the most low-frequency energy
    low = S[:, :8].sum(1)
    bars = [np.interp(np.arange(best + j * period, t[-1] - 1, 4 * period), t[:len(low)], low[:len(t)]).sum() for j in range(4)]
    return period, best + int(np.argmax(bars)) * period


def main(vid):
    meta = json.load(open(f'{ROOT}/build/{vid}.meta.json'))
    timing = json.load(open(f'{ROOT}/content/timing/{vid}.json'))
    D = meta['duration']; N = int(round(D * SR)); t = np.arange(N) / SR
    vo_start, vo_end = timing['words'][0]['s'], timing['voEnd']

    # narration: rumble filter + gentle levelling, then set to a fixed loudness
    vo = load(f'{ROOT}/audio/vo/{vid}.wav', 1, 'highpass=f=70,acompressor=threshold=-24dB:ratio=2:attack=10:release=160:knee=6')
    vo = np.pad(vo, ((0, max(0, N - len(vo))), (0, 0)))[:N]
    vo *= db(VO_LUFS - lufs(vo)[0])
    vo = np.repeat(vo, 2, axis=1)

    # music: start on a bar line, and stretch the bed by a percent or two so that its own ending lands on the last frame
    music = load(f'{ROOT}/audio/music/bed.mp3', 2)
    period, phase = beat_grid(music); bar = 4 * period
    fit = lambda s: (MUSIC_END - s) / (D + .15)                # playback rate that makes the track end with the video
    start = min((phase + k * bar for k in range(12) if phase + k * bar >= 0), key=lambda s: abs(fit(s) - 1))
    rate = fit(start)
    if abs(rate - 1) > .002: music = load(f'{ROOT}/audio/music/bed.mp3', 2, f'atempo={rate:.5f}')
    start /= rate
    seg = music[int(start * SR):int(start * SR) + N]
    seg = np.pad(seg, ((0, N - len(seg)), (0, 0)))
    seg *= db(VO_LUFS - lufs(seg)[0])                       # bring the bed to narration loudness, then shape it
    g = np.full(N, BED_UNDER_VO)
    g = np.where(t < vo_start - .15, BED_OPEN, g)           # a breath of music before the first word
    ramp = np.clip((t - (vo_start - .15)) / .35, 0, 1); g = np.where((t >= vo_start - .15) & (t < vo_start + .2), BED_OPEN + (BED_UNDER_VO - BED_OPEN) * ramp, g)
    up = np.clip((t - (vo_end + .1)) / .7, 0, 1); g = np.where(t >= vo_end + .1, BED_UNDER_VO + (BED_OPEN - BED_UNDER_VO) * (up * up * (3 - 2 * up)), g)
    bed = seg * db(g)[:, None]
    bed[:int(.04 * SR)] *= np.linspace(0, 1, int(.04 * SR))[:, None]
    fo = int(.6 * SR); bed[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 1.5

    # sound effects
    fx = np.zeros((N, 2)); cache = {}
    for c in meta['sfx']:
        take, hit, peak = SFX[c['name']]
        if take not in cache:
            s = load(f'{ROOT}/audio/sfx/{take}', 2); cache[take] = s / np.abs(s).max()
        s = cache[take] * db(peak) * c.get('gain', 1)
        i0 = int(round((c['at'] - hit) * SR)); a = max(0, -i0); i0 = max(0, i0)
        n = min(len(s) - a, N - i0)
        if n > 0: fx[i0:i0 + n] += s[a:a + n]

    mix = vo + bed + fx
    i, tp = lufs(mix)
    mix *= db(OUT_LUFS - i)
    os.makedirs(f'{ROOT}/build', exist_ok=True); os.makedirs(f'{ROOT}/out', exist_ok=True)
    wav = f'{ROOT}/build/{vid}.mix.wav'
    # true-peak safe limiter, then 24-bit master
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-',
                    '-af', 'alimiter=limit=0.794:attack=3:release=60:level=disabled', '-c:a', 'pcm_s24le', wav], input=mix.astype(np.float32).tobytes(), check=True)
    final = load(wav, 2); fi, ftp = lufs(final)
    video = json.load(open(f'{ROOT}/content/videos.json'))
    v = next(x for x in video['videos'] if x['id'] == vid)
    out = f"{ROOT}/out/{v['num']:02d}-{v['slug']}.mp4"
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{ROOT}/build/{vid}.video.mp4', '-i', wav, '-map', '0:v', '-map', '1:a',
                    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-movflags', '+faststart',
                    '-metadata', f"title=Root Canal Myths Nº {v['num']}: {v['myth']}", '-t', f'{D:.3f}', out], check=True)
    print(f"{vid}: music from {start:.2f}s at {rate:.3f}× ({60 / period * rate:.1f} bpm) · {len(meta['sfx'])} sfx · mix {fi:.1f} LUFS, peak {ftp:.1f} dBFS → {out}")
    # report stems for QA
    for name, x in (('vo', vo), ('bed', bed), ('fx', fx)):
        print(f"   {name:4s} {lufs(x * db(OUT_LUFS - i))[0]:6.1f} LUFS")


if __name__ == '__main__':
    for v in sys.argv[1:]: main(v)
