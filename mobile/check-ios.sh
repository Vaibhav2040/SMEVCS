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
  .filter(d=>d.name==="iPhone 17 - VoltPilot-Test" && d.state==="Booted");
let selected = process.env.VP_SIM_UDID ? phones.find(d=>d.udid===process.env.VP_SIM_UDID)
  : phones.length===1 ? phones[0] : null;
if(selected){ console.error(selected.name, selected.runtime); console.log(selected.udid); }
')
[[ -n "$udid" ]] || blocked "Boot iPhone 17 - VoltPilot-Test and select its ID with VP_SIM_UDID"
# Keep generated Xcode projects and dependencies out of the checkout.
# Use one physical project path for the Expo and Xcode entry-file cache
# keys. macOS can spell the system temp directory as /var or /private/var.
mkdir -p .expo
work=$(mktemp -d "$(pwd -P)/.expo/voltpilot-ios.XXXXXXXX")
cleanup() {
  # Expo summarizes the warning count but omits some native diagnostics.
  if [[ -f "$work/.expo/xcodebuild.log" ]]; then
    grep -E '^warning: (Run script build phase|Eager bundle)' "$work/.expo/xcodebuild.log" || true
  fi
  rm -rf "$work"
}
trap cleanup EXIT
git ls-files -z --cached --others --exclude-standard -- . | tar -cf - --null -T - | tar -xf - -C "$work"
cd "$work"
bundle=com.smevcs.voltpilot
if [[ "${1:-}" == --find-tests ]]; then
  bundle=com.smevcs.voltpilot.findtests
  node <<'NODE'
const fs = require("node:fs");
const app = require("./app.json");
app.expo.ios.bundleIdentifier = "com.smevcs.voltpilot.findtests";
app.expo.name = "VoltPilotTest";
fs.writeFileSync("app.json", JSON.stringify(app));
const pkg = require("./package.json");
pkg.main = "find-ui/entry.js";
fs.writeFileSync("package.json", JSON.stringify(pkg));
NODE
fi
export CI=1 EXPO_NO_TELEMETRY=1
npm ci --no-audit --no-fund
# AsyncStorage 2.2.0 sets its resource bundle to iOS 13.4. Match the
# Expo SDK 54 / React Native 0.81 minimum before CocoaPods generates Pods.
# Only modify the disposable npm install created above.
node <<'NODE'
const fs = require("node:fs");
const file = "node_modules/@react-native-async-storage/async-storage/RNCAsyncStorage.podspec";
const spec = fs.readFileSync(file, "utf8");
if (spec.includes("ios: '13.4'")) {
  fs.writeFileSync(file, spec.replace("ios: '13.4'", "ios: '15.1'"));
  console.log("Temporary AsyncStorage iOS target updated to 15.1");
}
// SDK 54's SVG filter resources also predate Xcode 27's minimum.
const svgFile = "node_modules/react-native-svg/RNSVG.podspec";
const svg = fs.readFileSync(svgFile, "utf8");
fs.writeFileSync(svgFile, svg.replace(':ios => "12.4"', ':ios => "15.1"'));
const mapsFile = "node_modules/react-native-maps/react-native-maps.podspec";
const maps = fs.readFileSync(mapsFile, "utf8");
fs.writeFileSync(mapsFile, maps.replace(':ios, "11.0"', ':ios, "15.1"'));
NODE
# Expo can try a dev-client URL even after installing the standalone
# Release app. Only recover that specific post-install failure.
if ./node_modules/.bin/expo run:ios --configuration Release --device "$udid" --no-bundler 2>&1 | tee "$work/expo.log"; then
  :
else
  code=$?
  if ! grep -Fq 'Build Succeeded' "$work/expo.log" ||
     ! grep -Fq 'Installing on iPhone 17 - VoltPilot-Test' "$work/expo.log" ||
     ! grep -F "simctl openurl $udid $bundle://expo-development-client/" "$work/expo.log" | grep -F 'exited with non-zero code: 115' >/dev/null; then
    exit "$code"
  fi
  echo "Expo URL failed (115). Checking installation and launching by bundle ID."
fi
xcrun simctl get_app_container "$udid" "$bundle" app
xcrun simctl launch --terminate-running-process "$udid" "$bundle"
echo "Simulator launch accepted. Verify the screen and changed flows per docs/MANUAL.md before recording a pass."
