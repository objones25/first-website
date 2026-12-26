#!/bin/bash
# Screenshots the built site at the desktop sizes and themes that have broken before. Phone widths are not here:
# headless Chrome will not go that narrow, and frames inside a wider page are caught still loading.
#   shots.sh OUT_DIR    (needs `npm run preview` running on port 3000)
set -euo pipefail
out="${1:?usage: shots.sh OUT_DIR}"
site="${SITE:-http://localhost:3000}"
chrome="${CHROME_PATH:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
curl -fsS -m 5 -o /dev/null "$site/" || { echo "Nothing is serving $site. Run: npm run build && npm run preview" >&2; exit 1; }
mkdir -p "$out"
out="$(cd "$out" && pwd)"
profile="$(mktemp -d)"
trap 'rm -rf "$profile"' EXIT

shot() { # name, width, height, address, extra flags
  local name=$1 size="$2,$3" address=$4; shift 4
  rm -f "$out/$name.png"
  # macOS has no `timeout`; perl's alarm stops a Chrome that hangs.
  perl -e 'alarm 60; exec @ARGV' "$chrome" --headless=new --hide-scrollbars --user-data-dir="$profile" \
    --window-size="$size" --virtual-time-budget=6000 "$@" --screenshot="$out/$name.png" "$address" >/dev/null 2>&1 || true
  [ -s "$out/$name.png" ] || { echo "No screenshot for $name" >&2; exit 1; }
}

dark=--blink-settings=preferredColorScheme=0
light=--blink-settings=preferredColorScheme=1
shot tall-still 1480 1000 "$site/" $light --force-prefers-reduced-motion
shot desktop-light 1480 860 "$site/" $light
shot desktop-dark 1480 860 "$site/" $dark
shot desktop-still 1480 860 "$site/" $light --force-prefers-reduced-motion
shot narrow-still 1000 760 "$site/" $light --force-prefers-reduced-motion
shot tablet-still 900 1500 "$site/" $light --force-prefers-reduced-motion
shot wide-still 2200 1200 "$site/" $light --force-prefers-reduced-motion
shot whole-page 1480 9000 "$site/" $light --force-prefers-reduced-motion
shot about 1480 1600 "$site/about" $light
ls "$out"
