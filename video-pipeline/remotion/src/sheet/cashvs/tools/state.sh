#!/bin/bash
# The voice clock and the world's state, from the shell (no render needed).
#   tools/state.sh 1000 2291 7981         what the world is on those frames (year, pounds in each tower, stamps)
#   tools/state.sh --scenes               the same at every scene start, plus the section ranges, as JSON
#   tools/state.sh --f "cash looks smart" 2    the frames the 2nd time that phrase is said starts and ends
#   tools/state.sh --cues                 every row of the cue table with its frame and scene
#   tools/state.sh --check                the world each section opens and closes on, against tools/handoff.json
#                                         (exits non-zero if a hand-off has moved); the same as tools/check.sh handoff
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"
REMOTION="$(cd "$HERE/../../../.." && pwd)"
if [ "${1:-}" = "--check" ]; then shift; exec "$HERE/check.sh" handoff "$@"; fi
"$REMOTION/node_modules/.bin/esbuild" "$HERE/dump.ts" --bundle --platform=node --format=cjs --log-level=warning --loader:.json=json | node - "$@"
