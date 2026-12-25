#!/usr/bin/env bash
# Fetch the open-licensed (SIL OFL) typefaces the deck and the option mockups use and
# convert them to TTF for Pillow. Needs npm, plus: pip install fonttools brotli
set -euo pipefail
cd "$(dirname "$0")"; mkdir -p fonts .fontcache; cd .fontcache
for f in anton rye special-elite permanent-marker oswald alfa-slab-one courier-prime libre-franklin caveat bebas-neue; do
  npm pack --silent "@fontsource/$f" >/dev/null
done
for t in *.tgz; do n=${t%-*.tgz}; mkdir -p "x/$n"; tar -xzf "$t" -C "x/$n"; done
python3 - <<'PY'
import glob, os
from fontTools.ttLib import TTFont
for src in glob.glob("x/*/package/files/*-latin-*-*.woff2"):
    name = os.path.basename(src).replace("-latin-", "-").replace(".woff2", ".ttf")
    f = TTFont(src); f.flavor = None; f.save(os.path.join("..", "fonts", name))
PY
cd ..; rm -rf .fontcache; echo "fonts ready in $(pwd)/fonts"
