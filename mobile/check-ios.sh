#!/usr/bin/env bash
# Run from mobile/. Use a dedicated test simulator with synthetic data.
set -euo pipefail
blocked() {
  echo "iOS Simulator BLOCKED — $1" >&2
  exit 2
}
echo "iOS Simulator check $(date -u)"
git rev-parse HEAD
git status --short -- .
[[ "$(uname -s)" == Darwin ]] || blocked "macOS and Xcode required on this $(uname -s) host"
for tool in xcodebuild xcrun pod; do
  command -v "$tool" >/dev/null || blocked "$tool unavailable"
done
xcodebuild -version
udid=$(xcrun simctl list devices available -j | node -e '
let devices = JSON.parse(require("fs").readFileSync(0,"utf8")).devices;
let phones = Object.entries(devices).filter(([k])=>k.includes(".iOS-"))
  .flatMap(([runtime,list])=>list.map(d=>({...d,runtime})))
  .filter(d=>d.name.includes("iPhone") && d.state==="Booted");
let selected = process.env.VP_SIM_UDID ? phones.find(d=>d.udid===process.env.VP_SIM_UDID)
  : phones.length===1 ? phones[0] : null;
if(selected){ console.error(selected.name, selected.runtime); console.log(selected.udid); }
')
[[ -n "$udid" ]] || blocked "Boot one iPhone simulator or select a booted phone with VP_SIM_UDID"
# Keep generated Xcode projects and dependencies out of the checkout.
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
git ls-files -z --cached --others --exclude-standard -- . | tar -cf - --null -T - | tar -xf - -C "$work"
cd "$work"
export CI=1 EXPO_NO_TELEMETRY=1
npm ci --no-audit --no-fund
./node_modules/.bin/expo run:ios --configuration Release --device "$udid" --no-bundler
xcrun simctl get_app_container "$udid" com.smevcs.voltpilot app
xcrun simctl launch --terminate-running-process "$udid" com.smevcs.voltpilot
echo "Simulator launch accepted. Verify the screen and changed flows per docs/MANUAL.md before recording a pass."
