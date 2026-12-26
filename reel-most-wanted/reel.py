#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Renders the vertical "LOAD, NOT SPECIES" reel, one scene at a time.

Logical space is 1080x1920; everything is drawn at 2x through kit.px and
downsampled per frame, then piped straight into ffmpeg as raw RGB.
"""
import json, math, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "carousel-most-wanted"))

from PIL import Image, ImageDraw, ImageFilter
from kit import (px, font, tw, text, wrap, ctext, fit_font, noise, tint,
                 rich, rich_fit, rich_wrap, SS)
import kit, cast
from cast import Fig, CAST, V1, V2, V3, P1, P2, P3, GLOVE

RW, RH = 1080, 1920
RC = (RW * SS, RH * SS)
FPS = 30
SPEED = 1.08                                   # narration is sped up by this

BLACK, YELLOW, WHITE, RED = (20, 20, 22), (255, 200, 44), (255, 255, 255), (226, 52, 44)
WALL, LINE, MINOR, STENCIL = (232, 226, 214), (150, 143, 130), (196, 190, 178), (206, 199, 185)
GREY, DIM = (150, 148, 142), (104, 102, 98)
GREEN = (74, 184, 122)

MAST = 150                                     # black masthead
TAPE = 16
TOP = MAST + TAPE                              # stage starts
FLOOR = 1080                                   # characters stand here
PANEL = 1150                                   # yellow panel starts
CAPS = 1566                                    # caption strip starts
FOOT = 1800                                    # footer starts
M = 56                                         # side margin

WORDS = json.load(open(os.path.join(HERE, "timings.json")))


# ─────────────────────────── easing ────────────────────────────
def clamp(v, a=0.0, b=1.0): return a if v < a else b if v > b else v
def lerp(a, b, t): return a + (b - a) * t
def ease(t): t = clamp(t); return 1 - (1 - t) ** 3                      # out-cubic
def ease_io(t): t = clamp(t); return 3 * t * t - 2 * t ** 3
def pop(t, over=1.18):
    """0 -> 1 with a small overshoot; good for stamps and entrances."""
    t = clamp(t)
    return (1 - (1 - t) ** 3) * (1 + (over - 1) * math.sin(math.pi * t) * (1 - t))
def seg(t, a, b): return clamp((t - a) / max(b - a, 1e-6))              # local 0..1


# ─────────────────────────── sprites ───────────────────────────
_fig, _scaled = {}, {}

def sprite(key, arms=False):
    """Render a cast member once; returns (image, dx, dy, spec) at 2x.

    dx, dy place the image relative to the character's (centre, floor) point."""
    if (key, arms) not in _fig:
        F = Fig(590, 540); sp = CAST[key](F, arms)
        im = F.img; bb = im.getbbox()
        _fig[(key, arms)] = (im.crop(bb), bb[0] - px(540), bb[1] - px(590), sp)
    return _fig[(key, arms)]


def place(img, key, x, y, scale=1.0, arms=False, alpha=255):
    """Stand a cast member with its feet at (x, y)."""
    im, dx, dy, sp = sprite(key, arms)
    k = (key, arms, round(scale, 3))
    if k not in _scaled:
        _scaled[k] = im.resize((max(1, int(im.width * scale)), max(1, int(im.height * scale))), Image.LANCZOS)
    s = _scaled[k]
    if alpha < 255:
        s = s.copy(); a = s.getchannel("A").point(lambda v: v * alpha // 255); s.putalpha(a)
    img.alpha_composite(s, (int(px(x) + dx * scale), int(px(y) + dy * scale)))
    return sp


def ground(img, x, y, w, a=110, scale=1.0):
    sh = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).ellipse([px(x - w), px(y - 14 * scale), px(x + w), px(y + 14 * scale)], fill=(40, 30, 20, a))
    img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(px(7))))


# ─────────────────────────── chrome ────────────────────────────
_wall_cache = {}
def stage_bg(seed=4):
    if seed not in _wall_cache:
        w, h = px(RW), px(PANEL - TOP)
        im = tint(WALL, noise((w, h), 0, seed, 110) * 1.5 + noise((w, h), 0, seed + 1, 1) * 1.5, 1.0)
        _wall_cache[seed] = im
    return _wall_cache[seed]


def frame(seed=4, chart_lines=True):
    img = Image.new("RGBA", RC, BLACK + (255,))
    img.paste(stage_bg(seed), (0, px(TOP)))
    d = ImageDraw.Draw(img)
    if chart_lines:
        for k in range(1, 12):
            y = FLOOR - k * 84
            if y < TOP + 16: break
            d.line([(0, px(y)), (px(RW), px(y))], fill=LINE if k % 2 == 0 else MINOR,
                   width=px(4 if k % 2 == 0 else 2))
    return img, d


def masthead(d, n, title="MOST WANTED"):
    d.rectangle([0, 0, px(RW), px(MAST)], fill=BLACK)
    text(d, M, 30, "B.E.I.", font("oswald-700-normal", 30), YELLOW, tracking=4)
    text(d, M, 76, "BUREAU OF ENDODONTIC INVESTIGATION", font("oswald-500-normal", 21), (168, 164, 156), tracking=2.4)
    f = font("oswald-700-normal", 24)
    lw = tw(d, title, f, 3) / SS
    d.rounded_rectangle([px(RW - M - lw - 44), px(44), px(RW - M), px(100)], radius=px(28), fill=YELLOW)
    text(d, RW - M - lw / 2 - 22, 56, title, f, BLACK, "ma", tracking=3)
    for i in range(-1, RW // 24 + 2):                                   # hazard tape
        x = i * 24
        d.polygon([(px(x), px(MAST + TAPE)), (px(x + 12), px(MAST + TAPE)),
                   (px(x + 12 + TAPE), px(MAST)), (px(x + TAPE), px(MAST))], fill=YELLOW)
    d.rectangle([0, px(MAST), px(RW), px(MAST + 3)], fill=BLACK)


def panel(d, color=YELLOW):
    d.rectangle([0, px(PANEL), px(RW), px(CAPS)], fill=color)


def footer(d, t, total, note="", pmids=()):
    d.rectangle([0, px(FOOT), px(RW), px(RH)], fill=BLACK)
    d.rectangle([0, px(FOOT), px(RW), px(FOOT + 3)], fill=(54, 52, 50))
    y = FOOT + 26
    if pmids:
        text(d, M, y, "SOURCE", font("oswald-700-normal", 19), YELLOW, tracking=3)
        text(d, M + 108, y + 1, "PMID " + "  ·  ".join(pmids), font("courier-prime-700-normal", 19), (176, 172, 164), tracking=0.6)
    if note:
        text(d, M, y + 36, note, font("oswald-500-normal", 19), DIM, tracking=1.2)
    d.rectangle([0, px(RH - 9), px(RW), px(RH)], fill=(48, 46, 44))     # progress
    d.rectangle([0, px(RH - 9), px(RW * clamp(t / total)), px(RH)], fill=YELLOW)


# ─────────────────────────── captions ──────────────────────────
def chunks(words, maxw=3, maxc=22):
    out, cur = [], []
    for w in words:
        cand = cur + [w]
        if cur and (len(cand) > maxw or len(" ".join(x[0] for x in cand)) > maxc):
            out.append(cur); cur = [w]
        else:
            cur = cand
        if w[0].endswith((".", ":", "?")) and len(cur) >= 2:
            out.append(cur); cur = []
    if cur: out.append(cur)
    return out


def captions(img, d, line, t):
    """Word-by-word captions for narration line `line` at scene time t."""
    ws = [(w, s / SPEED, e / SPEED) for w, s, e in WORDS[str(line)]]
    cs = chunks(ws)
    cur = cs[0]
    for c in cs:
        if t >= c[0][1] - 0.12: cur = c
    f = font("oswald-700-normal", 54)
    gap = 18
    widths = [tw(d, w[0].upper(), f) / SS for w in cur]
    total = sum(widths) + gap * (len(cur) - 1)
    x = RW / 2 - total / 2
    y = CAPS + 96
    for (w, s, e), wd in zip(cur, widths):
        on = s - 0.06 <= t <= e + 0.10
        if on:
            d.rounded_rectangle([px(x - 12), px(y - 12), px(x + wd + 12), px(y + 68)], radius=px(8), fill=YELLOW)
        text(d, x, y, w.upper(), f, BLACK if on else WHITE, tracking=0.5)
        x += wd + gap


# ─────────────────────────── widgets ───────────────────────────
def big(d, y, s, size=200, fill=BLACK, name="anton-400-normal", tracking=0, cx=RW / 2, scale=1.0):
    f = font(name, max(8, int(size * scale)))
    return ctext(d, y, s, f, fill, cx=cx, tracking=tracking)


def label(d, y, s, size=30, fill=BLACK, cx=RW / 2, tracking=4, name="oswald-700-normal"):
    return ctext(d, y, s, font(name, size), fill, cx=cx, tracking=tracking)


def chip(d, x, y, s, size=24, fill=BLACK, ink=YELLOW, pad=16, h=None, center=False):
    f = font("oswald-700-normal", size); h = h or size + 18
    lw = tw(d, s, f, 2.6) / SS
    if center: x -= (lw + 2 * pad) / 2
    d.rounded_rectangle([px(x), px(y), px(x + lw + 2 * pad), px(y + h)], radius=px(6), fill=fill)
    text(d, x + pad, y + (h - size * 1.36) / 2, s, f, ink, tracking=2.6)
    return lw + 2 * pad


def stamp(img, s, cx, cy, t, color=RED, size=78, angle=-13, tracking=5):
    """A rubber stamp that slams on at progress t (0..1)."""
    if t <= 0: return
    k = 1 + 2.4 * (1 - pop(t))
    f = font("anton-400-normal", size)
    d0 = ImageDraw.Draw(Image.new("RGB", (8, 8)))
    w = tw(d0, s, f, tracking) / SS + 56
    h = size * 1.5
    lay = Image.new("RGBA", (px(w) + 40, px(h) + 40), (0, 0, 0, 0))
    ld = ImageDraw.Draw(lay)
    ld.rounded_rectangle([20, 20, px(w) + 20, px(h) + 20], radius=px(10), outline=color, width=px(7))
    text(ld, (px(w) + 40) / 2 / SS, (px(h) + 40) / 2 / SS, s, f, color, "mm", tracking=tracking)
    a = min(255, int(255 * clamp(t * 3)))
    lay.putalpha(lay.getchannel("A").point(lambda v: v * a // 255))
    lay = lay.resize((max(1, int(lay.width / k)), max(1, int(lay.height / k))), Image.LANCZOS).rotate(angle, Image.BICUBIC, expand=True)
    img.alpha_composite(lay, (int(px(cx) - lay.width / 2), int(px(cy) - lay.height / 2)))


def bar(d, x, y, w, h, frac, color, track=(226, 221, 209)):
    d.rounded_rectangle([px(x), px(y), px(x + w), px(y + h)], radius=px(h / 2), fill=track)
    if frac > 0.004:
        d.rounded_rectangle([px(x), px(y), px(x + max(h, w * frac)), px(y + h)], radius=px(h / 2), fill=color)
