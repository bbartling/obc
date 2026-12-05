#!/usr/bin/env bash
# Regenerate CDL out/ from CXF, then restore G36 v11 mj3 overlays and MovingAverage from HEAD.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

PRESERVE=(
  out/Buildings/Controls/OBC/CDL/Reals/MovingAverage.js
  out/Buildings/Controls/OBC/ASHRAE/G36/AHUs/MultiZone/VAV/Economizers/Controller.js
  out/Buildings/Controls/OBC/ASHRAE/G36/AHUs/MultiZone/VAV/Economizers/Subsequences/Enable.js
  out/Buildings/Controls/OBC/ASHRAE/G36/AHUs/MultiZone/VAV/Economizers/Subsequences/Limits/Common.js
  out/Buildings/Controls/OBC/ASHRAE/G36/AHUs/MultiZone/VAV/Economizers/Subsequences/Limits/SeparateWithAFMS.js
  out/Buildings/Controls/OBC/ASHRAE/G36/AHUs/MultiZone/VAV/Economizers/Subsequences/Limits/SeparateWithDP.js
  out/Buildings/Controls/OBC/ASHRAE/G36/AHUs/MultiZone/VAV/Economizers/Subsequences/Modulations/Reliefs.js
  out/Buildings/Controls/OBC/ASHRAE/G36/AHUs/MultiZone/VAV/Economizers/Subsequences/Modulations/ReturnFan.js
  out/Buildings/Controls/OBC/ASHRAE/G36/AHUs/MultiZone/VAV/SetPoints/FreezeProtection.js
  out/Buildings/Controls/OBC/ASHRAE/G36/AHUs/MultiZone/VAV/SetPoints/ReliefFan.js
  out/Buildings/Controls/OBC/ASHRAE/G36/AHUs/MultiZone/VAV/SetPoints/ReturnFanDirectPressure.js
  out/Buildings/Controls/OBC/ASHRAE/G36/AHUs/SingleZone/VAV/SetPoints/FreezeProtection.js
  out/Buildings/Controls/OBC/ASHRAE/G36/AHUs/SingleZone/VAV/SetPoints/ReliefFan.js
  out/Buildings/Controls/OBC/ASHRAE/G36/Generic/AirEconomizerHighLimits.js
)

TMP="$(mktemp -d)"
for f in "${PRESERVE[@]}"; do
  if [[ -f "$ROOT/$f" ]]; then
    install -D "$ROOT/$f" "$TMP/$f"
  fi
done

npm run regen-out

for f in "${PRESERVE[@]}"; do
  if [[ -f "$TMP/$f" ]]; then
    install -D "$TMP/$f" "$ROOT/$f"
  fi
done
rm -rf "$TMP"

# standard/ blocks (e.g. MovingAverage) are copied at start of translate; ensure block bodies match standard.
while IFS= read -r -d '' f; do
  rel="${f#standard/}"
  out="$ROOT/out/$rel"
  if [[ -f "$out" && "$f" != *Validation* ]]; then
    cp "$f" "$out"
  fi
done < <(find "$ROOT/standard/Buildings/Controls/OBC/CDL" -name '*.js' ! -path '*/Validation/*' -print0)