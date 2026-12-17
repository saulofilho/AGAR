#!/bin/sh
# Renders the README images into assets/readme/ with headless Chrome.
# Serve the agar folder on 127.0.0.1:9093 first:
#   python3 -m http.server 9093 --bind 127.0.0.1 --directory agar
# then, from the agar folder:  sh tools/readme.sh
set -e
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
URL=http://127.0.0.1:9093
OUT=assets/readme
TMP=$(mktemp -d)
mkdir -p "$OUT"

shot() { # name width height path
  "$CHROME" --headless --hide-scrollbars --disable-gpu --user-data-dir="$TMP/profile" \
    --window-size="$2,$3" --virtual-time-budget=10000 --screenshot="$TMP/$1.png" "$URL/$4" 2>/dev/null
  sips -s format jpeg -s formatOptions 82 "$TMP/$1.png" --out "$OUT/$1.jpg" >/dev/null
  echo "$OUT/$1.jpg"
}

for layout in cluster row sheet zoom plates field; do
  shot "poster-$layout" 1500 1000 "poster.html?bare&layout=$layout&seed=777"
done
shot kinds 1400 1258 "tools/readme.html?img=kinds"
shot styles 1400 1070 "tools/readme.html?img=styles"
shot catalogue 1440 900 "index.html?seed=4242"
shot generator 1440 900 "generator.html?seed=303&kind=star&style=bands"
rm -rf "$TMP"
