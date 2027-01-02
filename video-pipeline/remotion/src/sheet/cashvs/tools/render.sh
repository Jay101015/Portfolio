#!/bin/bash
# Bundle the project into a NEW numbered folder and render one composition (or a frame range of it) to an mp4:
# muted, crf 18.
#   tools/render.sh CashVsKit                       the whole kit tour
#   tools/render.sh CashVs 2291 3413                frames 2291 to 3413 of the video (both included): one section
#   tools/render.sh CashVs 2291 3413 /path/out.mp4  choose where the mp4 goes
#   BUNDLE=/path/to/an/earlier/bundle tools/render.sh CashVs 0 99     render again without bundling
#   tools/render.sh bundle                          only bundle; prints the folder (for tools/strip.py)
#   tools/render.sh clean                           delete your old bundles (all but your newest)
#   tools/render.sh clean --all                     delete all of your bundles
# It prints the bundle folder (pass that to tools/strip.py) and the mp4.
#
# A bundle is a few MB: it is built with a public folder that holds only the fonts (the compositions here use
# nothing else from public/). Bundles are kept per person, in <build>/bundles/<who>/bN: set CASHVS_WHO to your
# section (CASHVS_WHO=S3) so that "clean" deletes yours and nobody else's.
#
# THE MACHINE IS SHARED (4 cores). Every render and every contact sheet first takes one of TWO slots (a lock file
# in <build>/slots) and waits if both are taken, so at most two such jobs run at once, whoever starts them. A
# render opens 3 browser tabs if it has the machine to itself when it starts and 2 if another job is running.
set -euo pipefail
. "$(cd "$(dirname "$0")" && pwd)/lib.sh"
new_bundle() {
  local n=1
  while ! mkdir "$BUILD/bundles/$WHO/b$n" 2>/dev/null; do n=$((n + 1)); done
  DIR="$BUILD/bundles/$WHO/b$n"
  small_public
  (cd "$REMOTION" && npx remotion bundle src/index.ts --out-dir="$DIR" --public-dir="$PUBLIC" --log=error)
}
if [ "${1:-}" = "clean" ]; then
  # never a bundle a running job is reading: each job holds a shared lock on <bundle>.lock for as long as it runs
  keep=1; [ "${2:-}" = "--all" ] && keep=0
  i=0; freed=0
  for d in $(ls -1dt "$BUILD/bundles/$WHO"/b* 2>/dev/null | grep -v '\.lock$' || true); do
    i=$((i + 1))
    [ "$i" -le "$keep" ] && continue
    exec {fd}>"$d.lock"
    if flock -n -x "$fd"; then
      kb=$(du -sk "$d" | cut -f1); freed=$((freed + kb))
      rm -rf "$d" "$d.lock"; echo "deleted $d"
    else echo "in use, kept: $d"; fi
    exec {fd}>&-
  done
  echo "freed $((freed / 1024)) MB of $WHO's bundles in $BUILD/bundles/$WHO"
  exit 0
fi
if [ "${1:-}" = "bundle" ]; then
  new_bundle
  echo "bundle  $DIR  ($(du -sh "$DIR" | cut -f1))"
  exit 0
fi
COMP="${1:?usage: render.sh <composition> [first last] [out.mp4]  |  render.sh bundle  |  render.sh clean [--all]}"
FIRST="${2:-}"; LAST="${3:-}"; OUT="${4:-}"
take_slot
if [ -n "${BUNDLE:-}" ]; then DIR="$BUNDLE"; else new_bundle; fi
exec {BUNDLE_FD}>"$DIR.lock" && flock -s "$BUNDLE_FD"
RANGE=(); TAG="$COMP"
if [ -n "$FIRST" ] && [ -n "$LAST" ]; then RANGE=(--frames="$FIRST-$LAST"); TAG="$COMP-$FIRST-$LAST"; fi
[ -n "$OUT" ] || OUT="$BUILD/out/$WHO-$(basename "$DIR")-$TAG.mp4"
mkdir -p "$(dirname "$OUT")"
cd "$REMOTION"
START=$(date +%s.%N)
npx remotion render "$DIR" "$COMP" "$OUT" "${RANGE[@]}" --concurrency="$TABS" --crf=18 --muted --log=error --timeout=900000
END=$(date +%s.%N)
FRAMES=$(ffprobe -v error -count_packets -select_streams v:0 -show_entries stream=nb_read_packets -of csv=p=0 "$OUT")
echo "bundle  $DIR  ($(du -sh "$DIR" | cut -f1))"
echo "video   $OUT"
awk -v f="$FRAMES" -v a="$START" -v b="$END" -v s="$SLOT" -v t="$TABS" 'BEGIN {printf "speed   %d frames in %.1f s = %.1f frames a second (start-up included; slot %s, %s tabs)\n", f, b - a, f / (b - a), s, t}'
