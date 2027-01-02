# Shared by the tools that bundle or render (source it; it is not run on its own).
#   BUILD      where bundles, videos and the render slots go: $CASHVS_BUILD, else the folder named in
#              tools/.build-dir (a local, untracked file), else a folder in the system's temporary directory
#   WHO        whose bundles these are: $CASHVS_WHO (say S3), else the login name
#   PUBLIC     a small public folder holding only the fonts: bundles are a few MB, not the whole public folder
#   take_slot  wait for one of the TWO machine-wide render slots and hold it until this shell exits. Every render
#              and every contact sheet takes one, so no more than two run at once on the shared machine
#   TABS       how many browser tabs a render opens: 3 if it has the machine to itself when it starts, else 2
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REMOTION="$(cd "$HERE/../../../.." && pwd)"
BUILD="${CASHVS_BUILD:-$( [ -f "$HERE/.build-dir" ] && head -n 1 "$HERE/.build-dir" || echo "${TMPDIR:-/tmp}/cashvs-build" )}"
WHO="${CASHVS_WHO:-$(id -un)}"
PUBLIC="$BUILD/public"
mkdir -p "$BUILD/slots" "$BUILD/bundles/$WHO" "$PUBLIC"
small_public() { cp -ru "$REMOTION/public/fonts" "$PUBLIC/"; }
take_slot() {
  local waited=0 n
  while :; do
    for n in 1 2; do
      exec {SLOT_FD}>"$BUILD/slots/slot$n"
      if flock -n "$SLOT_FD"; then
        SLOT=$n
        # is the other slot free? then this job may use three tabs
        local other=$((3 - n)) fd
        exec {fd}>"$BUILD/slots/slot$other"
        if flock -n "$fd"; then TABS=3; flock -u "$fd"; else TABS=2; fi
        exec {fd}>&-
        [ -n "${CASHVS_TABS:-}" ] && TABS="$CASHVS_TABS"
        return 0
      fi
      exec {SLOT_FD}>&-
    done
    [ "$waited" = 0 ] && echo "waiting for a render slot (two jobs are running) ..." >&2
    waited=1
    sleep 3
  done
}
