#!/usr/bin/env bash
# Run from the repository root. Review output before committing.
set -eu
export CI=1 EXPO_NO_TELEMETRY=1
run() {
  printf '\n$ %s\n' "$*"
  if "$@"; then
    echo 'exit 0'
  else
    code=$?
    echo "FAILED exit $code"
    exit "$code"
  fi
}
date -u
git rev-parse HEAD
git status --short --branch
uname -sm
run node -v
run npm -v
run python3 --version
run mvn -v
run "$CATALINA_HOME/bin/version.sh"
run docker image inspect mysql:8.4 --format '{{index .RepoDigests 0}}'
run node tests/test-voltpilot.cjs
run mvn -B -ntp clean package
run python3 tests/integration.py
run sha256sum target/SMEVCS-1.0.war mobile/package-lock.json
echo 'Entering mobile/'
cd mobile
run npm ci --no-audit --no-fund
run npm ls --depth=0
run npm test
run npm run typecheck
run npm run bundle
run sha256sum dist/_expo/static/js/{ios,android}/*.hbc
date -u
