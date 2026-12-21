#!/usr/bin/env bash
# Exercise the release launch decision with synthetic CLI output only.
set -euo pipefail
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
sed -n '/^if .\/node_modules.*expo run:ios/,$p' check-ios.sh > "$work/launch"
cd "$work"
mkdir -p node_modules/.bin
cat > node_modules/.bin/expo <<'SH'
#!/bin/sh
cat fixture
exit "$expo_status"
SH
chmod +x node_modules/.bin/expo
export bundle=com.smevcs.voltpilot udid=TEST work expo_status=1
xcrun() {
  echo "$*" >> calls
  [[ "$2" != "$fail" ]]
}
run_case() {
  : > calls
  export fail=${2:-none}
  local status=0
  bash -eu -o pipefail launch >/dev/null || status=$?
  if [[ "$1" = pass ]]; then
    [[ "$status" = 0 ]]
    grep -Fxq 'simctl launch --terminate-running-process TEST com.smevcs.voltpilot' calls
  else
    [[ "$status" != 0 ]]
    if [[ "$fail" = none ]]; then test ! -s calls; fi
  fi
}
export -f xcrun
echo 'Build failed' > fixture
run_case fail
echo 'Build Succeeded' > fixture
echo 'Installing on iPhone 17 - VoltPilot-Test' >> fixture
run_case fail
echo 'Error: xcrun simctl openurl OTHER com.smevcs.voltpilot://expo-development-client/?url=test exited with non-zero code: 115' >> fixture
run_case fail
echo 'Error: xcrun simctl openurl TEST com.smevcs.voltpilot://expo-development-client/?url=test exited with non-zero code: 115' >> fixture
run_case pass
run_case fail get_app_container
run_case fail launch
expo_status=0
: > fixture
run_case pass
echo '7 simulated release launch checks passed'
# A successful fixture build must never relaunch the regular app.
export bundle=com.smevcs.voltpilot.findtests
: > calls
bash -eu -o pipefail launch >/dev/null
grep -Fxq "simctl launch --terminate-running-process TEST $bundle" calls
echo "Fixture bundle launch check passed"
