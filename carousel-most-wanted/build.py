#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Build the carousel:  python3 build.py all   |   python3 build.py 5 9
Writes wanted_slide_NN.png and Endo_Most_Wanted_Carousel.pdf (run get_fonts.sh once first)."""
import sys
from kit import *
import content as C
import slides as S

ORDER = sorted(C.ORGANISMS, key=lambda o: -o["rank"])        # count down: 10 ... 1


def make(n):
    if n == 1: return S.title_slide(n)
    if n == 2: return S.briefing_slide(n)
    if n == S.TOTAL: return S.closing_slide(n)
    return S.organism_slide(ORDER[n - 3], n)


if __name__ == "__main__":
    args = sys.argv[1:] or ["all"]
    todo = range(1, S.TOTAL + 1) if args == ["all"] else [int(a) for a in args]
    for n in todo:
        img, info = make(n)
        finish(img, "wanted_slide_%02d.png" % n)
        print("slide %02d" % n, info)
    if args == ["all"]:
        pages = [Image.open("wanted_slide_%02d.png" % n).convert("RGB") for n in range(1, S.TOTAL + 1)]
        pages[0].save("Endo_Most_Wanted_Carousel.pdf", save_all=True, append_images=pages[1:], resolution=150)
        print("pdf written")
