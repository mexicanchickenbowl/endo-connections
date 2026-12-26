#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Render the reel. `python3 render.py 1 5` renders those scenes; `all` does the lot."""
import os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw
from reel import *
import reel, scenes

HERE = os.path.dirname(os.path.abspath(__file__))
BUILD = os.path.join(HERE, "build")
DURS = [scenes.dur(i + 1, scenes.TAIL[i]) for i in range(10)]
STARTS = [sum(DURS[:i]) for i in range(10)]
TOTAL = sum(DURS)


def render(i, preview=None):
    line = i + 1
    D = DURS[i]
    n = int(round(D * FPS))
    out = os.path.join(BUILD, "scene%02d.mp4" % line)
    if preview is None:
        p = subprocess.Popen(
            ["ffmpeg", "-y", "-loglevel", "error",
             "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "%dx%d" % (RW, RH), "-r", str(FPS), "-i", "-",
             "-i", os.path.join(HERE, "vo", "line%02d.mp3" % line),
             "-filter_complex", "[1:a]atempo=%.4f,apad[a]" % SPEED,
             "-map", "0:v", "-map", "[a]", "-t", "%.3f" % D,
             "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
             "-movflags", "+faststart", "-c:a", "aac", "-b:a", "160k", out],
            stdin=subprocess.PIPE)
    frames = range(n) if preview is None else [int(preview * FPS)]
    for fi in frames:
        t = fi / FPS
        img, d = reel.frame(seed=4 + i * 3)
        info = scenes.SCENES[i](img, d, t) or {}
        dd = ImageDraw.Draw(img)
        reel.footer(dd, STARTS[i] + t, TOTAL, info.get("note", ""), info.get("pmids", ()))
        small = img.convert("RGB").resize((RW, RH), Image.LANCZOS)
        if preview is not None:
            path = os.path.join(BUILD, "preview_%02d_%0.1f.png" % (line, preview))
            small.save(path); return path
        p.stdin.write(small.tobytes())
    p.stdin.close()
    if p.wait():
        raise SystemExit("ffmpeg failed on scene %d" % line)
    return out


def concat():
    lst = os.path.join(BUILD, "list.txt")
    with open(lst, "w") as f:
        for i in range(10):
            f.write("file 'scene%02d.mp4'\n" % (i + 1))
    out = os.path.join(HERE, "Endo_Most_Wanted_Reel.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst,
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out], check=True)
    return out


if __name__ == "__main__":
    os.makedirs(BUILD, exist_ok=True)
    a = sys.argv[1:]
    if a and a[0] == "preview":
        print(render(int(a[1]) - 1, preview=float(a[2])))
    elif a and a[0] == "all":
        from multiprocessing import Pool
        with Pool(4) as pool:
            for r in pool.imap_unordered(render, range(10)):
                print("built", os.path.basename(r), flush=True)
        print(concat())
    elif a and a[0] == "concat":
        print(concat())
    else:
        for s in a:
            print("built", render(int(s) - 1))
