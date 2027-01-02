#!/bin/bash
# The kit's checks, without a browser (seconds, not minutes). Each exits non-zero if it finds anything.
#   tools/check.sh handin S3          THE ONE COMMAND BEFORE YOU HAND A SECTION IN. It runs, for section 3:
#                                       1. every frame drawn (no pixels): none throws (a push-in, a pop-in inside
#                                          Hold, a phrase the voice does not say, a sign too near a tower)
#                                       2. no rise in the camera's scale that is not a declared cut
#                                       3. no frozen stretch (nothing moving for more than 7 frames)
#                                       4. the said-figures list (tools/said.py): every figure printed is one the
#                                          voice says in the section's own scenes, and no minus sign
#                                       5. the hand-off: the section's first and last frame draw the kit's world
#                                          (year, both pots, stamps), and no section boundary has moved from
#                                          tools/handoff.json
#                                       6. the types (tsc) for this folder
#   tools/check.sh handin S3 out.mp4  the same, and then the pixels of a render of it for frozen stretches (still.py)
#   tools/check.sh frames S3          only 1 to 3, for section 3, while you work
#   tools/check.sh frames CashVs 2291 3413     the same for any frame range; CashVsKit for the tour
#   tools/check.sh kit                the kit itself: no camera in the kit pushes in (twoShot and solo, both towers,
#                                     every frame, and every named shot), nothing riding a tower jolts, no figure
#                                     shows a crisp wrong digit, the cue table is in order, the stamp card's windows,
#                                     the rewind and the ending, a free zone of 600 x 200 px for the invested figure
#                                     at every pair size
#   tools/check.sh handoff            the world at each section's first and last frame, against tools/handoff.json
#   tools/check.sh handoff --update   rewrite tools/handoff.json (the kit's owner does this when the cue table moves)
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"
REMOTION="$(cd "$HERE/../../../.." && pwd)"
cd "$REMOTION"
if [ "${1:-}" = "handin" ]; then
  S="${2:?usage: check.sh handin <S1..S8> [video.mp4]}"
  bad=0
  node "$HERE/check.mjs" handin "$S" || bad=1
  echo "$S: the figures it prints, against what the voice says in its scenes"
  python3 -I "$HERE/said.py" "$HERE/../sections/$S.tsx" | sed 's/^/  /' ; [ "${PIPESTATUS[0]}" = 0 ] || bad=1
  echo "$S: types"
  if npx tsc --noEmit -p . 2>&1 | grep "sheet/cashvs" | sed 's/^/  FAIL  /' | grep .; then bad=1; else echo "  ok    tsc is clean for this folder"; fi
  if [ -n "${3:-}" ]; then
    echo "$S: the pixels of $3"
    python3 -I "$HERE/still.py" "$3" | sed 's/^/  /'
  fi
  if [ "$bad" = 0 ]; then echo "HAND-IN $S: PASS"; else echo "HAND-IN $S: FAIL"; exit 1; fi
  exit 0
fi
exec node "$HERE/check.mjs" "$@"
