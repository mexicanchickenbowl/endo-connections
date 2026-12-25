#!/usr/bin/env python3
import os, sys
from slides import *
import content as C

OUT = os.path.dirname(os.path.abspath(__file__))
only = sys.argv[1] if len(sys.argv) > 1 else None

jobs = [("01", lambda: title_slide(C.TITLE)),
        ("02", lambda: briefing_slide(C.BRIEFING, 2))]
for i, o in enumerate(C.ORGANISMS):
    jobs.append((f"{i+3:02d}", (lambda o=o, n=i+3: organism_slide(o, n))))
jobs.append(("13", lambda: closing_slide(C.CLOSING, 13)))

imgs = []
for num, fn in jobs:
    if only and only != num and only != "all":
        continue
    img = fn()
    p = os.path.join(OUT, f"wanted_slide_{num}.png")
    img.save(p, "PNG")
    imgs.append((num, p, img))
    print("  rendered", os.path.basename(p))

if (only in (None, "all")) and len(imgs) == 13:
    pdf = os.path.join(OUT, "Endo_Most_Wanted_Carousel.pdf")
    ims = [i[2] for i in imgs]
    ims[0].save(pdf, "PDF", save_all=True, append_images=ims[1:], resolution=150)
    print("  PDF ->", pdf)
