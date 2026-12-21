#!/usr/bin/env bash
# Run from mobile/. Xcode must never clone the selected simulator.
set -euo pipefail
: "${VP_SIM_UDID:?Set VP_SIM_UDID to the booted VoltPilot-Test phone}"
xcrun simctl list devices available | grep -F "iPhone 17 - VoltPilot-Test ($VP_SIM_UDID) (Booted)"
out=$(mktemp -d)
echo "UI results: $out"
cp find-ui/FindTests.swift "$out/"
project="$PWD/find-ui/project.rb"
(
  cd "$out"
  if ruby -rxcodeproj -e '' 2>/dev/null; then
    ruby "$project"
  else
    # Homebrew CocoaPods supplies its own xcodeproj gem.
    GEM_HOME="$(brew --prefix cocoapods)/libexec" "$(brew --prefix ruby)/bin/ruby" "$project"
  fi
)
if [[ "${1:-}" != --installed ]]; then
  bash check-ios.sh --find-tests
fi
xcrun simctl get_app_container "$VP_SIM_UDID" com.smevcs.voltpilot.findtests app
cd "$out"
xcodebuild test -project FindChecks.xcodeproj -scheme FindChecks \
  -destination "platform=iOS Simulator,id=$VP_SIM_UDID" \
  -parallel-testing-enabled NO -derivedDataPath "$out/DerivedData" \
  -resultBundlePath "$out/Find.xcresult"
xcrun xcresulttool export attachments --path "$out/Find.xcresult" --output-path "$out/screens"
