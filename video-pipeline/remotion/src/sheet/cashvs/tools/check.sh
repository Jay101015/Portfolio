#!/bin/bash
# The kit's checks, without a browser (seconds, not minutes). Each exits non-zero if it finds anything.
#   tools/check.sh kit                the kit itself: no camera in the kit pushes in (twoShot and solo, both towers,
#                                     every frame), nothing riding a tower jolts, no figure shows a crisp wrong
#                                     digit, the cue table is in order
#   tools/check.sh frames S3          draws every frame of section 3 (no pixels) and lists every frame that throws
#                                     (a push-in, a pop-in inside Hold, a phrase the voice does not say, a sign
#                                     too near a tower) and every rise in camera scale that is not a declared cut
#   tools/check.sh frames CashVs 2291 3413     the same for any frame range; CashVsKit for the tour
#   tools/check.sh handoff            the world at each section's first and last frame, against tools/handoff.json
#   tools/check.sh handoff --update   rewrite tools/handoff.json (the kit's owner does this when the cue table moves)
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"
REMOTION="$(cd "$HERE/../../../.." && pwd)"
cd "$REMOTION"
exec node "$HERE/check.mjs" "$@"
