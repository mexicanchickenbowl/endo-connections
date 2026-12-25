#!/usr/bin/env python3
"""Write a subtitle file next to each finished video, from the same word timings the on-screen captions use.

    python3 tools/srt.py            → out/<nn>-<slug>.srt for every video

The videos already carry burned-in captions; these sidecar files are for platforms that take an upload
(searchable, readable by screen readers, auto-translatable). Don't switch both on at once.
"""
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LINE, MAX = 37, 74                         # characters per line, per cue (two lines)


def stamp(t):
    ms = int(round(max(0, t) * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f'{h:02d}:{m:02d}:{s:02d},{ms:03d}'


text_of = lambda ws: ' '.join(w['text'] for w in ws)


def split(ws):
    """one sentence → cues of at most MAX characters, cut at a clause boundary near the middle when there is one"""
    if len(text_of(ws)) <= MAX: return [ws]
    mid = len(text_of(ws)) / 2
    cuts = [i for i in range(1, len(ws)) if re.search(r'[,—:;]$', ws[i - 1]['text'])] or list(range(1, len(ws)))
    i = min(cuts, key=lambda k: abs(len(text_of(ws[:k])) - mid))
    return split(ws[:i]) + split(ws[i:])


def cues(words):
    out, cur = [], []
    for i, w in enumerate(words):
        prev = words[i - 1] if i else None
        if cur and (w['scene'] != prev['scene'] or re.search(r'[.?!]["”]?$', prev['text']) or w['s'] - prev['e'] > .7):
            out += split(cur); cur = []
        cur.append(w)
    if cur: out += split(cur)
    return out


def wrap(t):
    if len(t) <= LINE: return t
    sp = [i for i, c in enumerate(t) if c == ' ']
    i = min(sp, key=lambda k: abs(k - len(t) / 2))
    return t[:i] + '\n' + t[i + 1:]


videos = json.load(open(f'{ROOT}/content/videos.json'))['videos']
for v in videos:
    words = json.load(open(f"{ROOT}/content/timing/{v['id']}.json"))['words']
    cs = cues(words); lines = []
    for i, c in enumerate(cs):
        start = c[0]['s']; end = c[-1]['e'] + .35
        if i + 1 < len(cs): end = min(end, cs[i + 1][0]['s'] - .04)
        text = wrap(text_of(c).replace("'", '’').rstrip(' —'))
        lines += [str(i + 1), f'{stamp(start)} --> {stamp(end)}', text, '']
    path = f"{ROOT}/out/{v['num']:02d}-{v['slug']}.srt"
    open(path, 'w', encoding='utf-8').write('\n'.join(lines))
    print(f'{path}: {len(cs)} cues')
