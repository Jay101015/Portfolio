#!/bin/bash
# Bundle the project into a NEW numbered folder and render one composition (or a frame range of it) to an mp4:
# muted, crf 18, four browser tabs.
#   tools/render.sh CashVsKit                       the whole kit tour
#   tools/render.sh CashVs 2291 3413                frames 2291 to 3413 of the video (both included): one section
#   tools/render.sh CashVs 2291 3413 /path/out.mp4  choose where the mp4 goes
#   BUNDLE=/path/to/an/earlier/bundle tools/render.sh CashVs 0 99     render again without bundling
# It prints the bundle folder (pass that to tools/strip.py) and the mp4. Several people can run it at once: each
# run takes the next free number.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
REMOTION="$(cd "$HERE/../../../.." && pwd)"
# where bundles and videos go: $CASHVS_BUILD, else the folder named in tools/.build-dir (a local, untracked file),
# else a folder in the system's temporary directory
BUILD="${CASHVS_BUILD:-$( [ -f "$HERE/.build-dir" ] && head -n 1 "$HERE/.build-dir" || echo "${TMPDIR:-/tmp}/cashvs-build" )}"
COMP="${1:?usage: render.sh <composition> [first last] [out.mp4]}"
FIRST="${2:-}"; LAST="${3:-}"; OUT="${4:-}"
mkdir -p "$BUILD"
cd "$REMOTION"
if [ -n "${BUNDLE:-}" ]; then
  DIR="$BUNDLE"
else
  n=1
  while ! mkdir "$BUILD/b$n" 2>/dev/null; do n=$((n + 1)); done
  DIR="$BUILD/b$n"
  npx remotion bundle src/index.ts --out-dir="$DIR" --log=error
fi
RANGE=(); TAG="$COMP"
if [ -n "$FIRST" ] && [ -n "$LAST" ]; then RANGE=(--frames="$FIRST-$LAST"); TAG="$COMP-$FIRST-$LAST"; fi
[ -n "$OUT" ] || OUT="$BUILD/out/$(basename "$DIR")-$TAG.mp4"
mkdir -p "$(dirname "$OUT")"
START=$(date +%s.%N)
npx remotion render "$DIR" "$COMP" "$OUT" "${RANGE[@]}" --concurrency=4 --crf=18 --muted --log=error --timeout=900000
END=$(date +%s.%N)
FRAMES=$(ffprobe -v error -count_packets -select_streams v:0 -show_entries stream=nb_read_packets -of csv=p=0 "$OUT")
echo "bundle  $DIR"
echo "video   $OUT"
awk -v f="$FRAMES" -v a="$START" -v b="$END" 'BEGIN {printf "speed   %d frames in %.1f s = %.1f frames a second (start-up included)\n", f, b - a, f / (b - a)}'
