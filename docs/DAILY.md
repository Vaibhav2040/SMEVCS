# VoltPilot daily journal

Choose one driver problem per session. Define a measurable result before editing.
Append a dated entry with the starting revision, decision and rationale, changed
paths, tests and actual results, evidence links, unresolved risks and next action.
Use Git history to identify the commit adding each entry. Keep earlier records.
If blocked, document the blocker and the smallest check that would resolve it.

## 2026-12-20

**Goal** — Make the current implementation independently repeatable from
724c1ba. Added scripts/evidence.sh, a [verification register](VERIFICATION.md)
and [manual checklist](MANUAL.md) to separate build evidence from device use.

**Result** — [Local run](evidence/20261220-724c1ba.log) passed the tariff and
500 scenarios, Maven WAR, real MySQL and Tomcat flows, five mobile tests,
TypeScript and both exports. No physical device evidence yet.

**Next** — Test mobile AFDC failure handling with synthetic responses.
Verify that an unavailable service cannot leave a previous state's results
labeled as current. Collect M1–M6 when devices are available.

## 2026-12-20 · VOL-2 station search

Starting at 3592da6, Find retained old results while a new request loaded.
The earlier failure handler already showed samples. We now clear results on
edits and requests, pair the source label with its rows, and ignore late
responses. After a 20-second timeout or unusable response, Retry AFDC
reloads the requested state. A valid empty list stays empty.

From mobile/ run npm test, npm run typecheck and npm run bundle.
[Captured output](evidence/20261220-VOL-2.log) begins with UTC time,
parent SHA, tested Git tree and Node version. All three commands exited 0.
13 tests passed including eight new cases. Both Hermes bundles exported.
Synthetic fixtures only. Live service and device behavior remain open.
Next check M3 on each platform and verify a successful retry.

## 2026-12-20 · Product and partner research

At 01d4936, drafted the [PRD](PRD.md) and [Tesla research brief](PARTNER_RESEARCH.md).
Kept charging eligibility distinct from plug fit after reviewing official guidance.
Verified internal links and the worked estimate. No partner contact or device trial.
Next review regional connector ambiguity alongside the vehicle profile.

## 2026-12-20 · VOL-4 and VOL-56

Starting from bacef28, added one local vehicle profile, capacity prefill
and cautious connector notes. Generic CCS stays ambiguous. Bookmarks use
a separate key. Power selection remains manual pending VOL-20.

[Mobile evidence](evidence/20261220-vehicle.log) starts with UTC time,
parent SHA, tested tree and Node version. From mobile/, npm test passed
18/18, npm run typecheck and npm run bundle both exited 0. Restart tests
used fresh Node processes and a file-backed adapter. Native AsyncStorage
and device UI still need [M7–M9](MANUAL.md) on each platform.

## 2026-12-20 · VOL-19 and VOL-20

From 0fbff66 added an optional profile filter and AC/DC limits. The
[run log](evidence/20261220-VOL-19-20.log) starts with UTC time, parent
revision and tested tree. In mobile, npm test passed 21/21, npm run
typecheck and npm run bundle passed. iOS Simulator BLOCKED on Linux
(standalone npm run check:ios exit 2). Mac build, launch and M7–M11 pending.

## 2026-12-20 · VOL-13 simulator build

The Mac log for b33c43b reached bundling on iOS 26.5. Xcode 27.3 rejected
RNCAsyncStorage_resources targeting iOS 13.4 (exit 65). Updated only the
disposable install to use the Expo template minimum of 15.1. Verified the
single-line podspec change on a copy, shell syntax and four synthetic
device selection cases including rejection of unrelated devices.
[Linux checks](evidence/20261220-ios-target.log) passed 21 tests, type
checking and both exports. Mac rebuild and visible launch remain pending.

## 2026-12-20 · VOL-13 native build succeeded, launch pending

The supplied Mac log for 9dbe02f recorded a successful Release build
(0 errors, 1 warning) and installation on iPhone 17 - VoltPilot-Test,
iOS 26.5. Expo then attempted a development-client URL and simctl
returned 115. No visible launch was established.

The temporary build script now allows direct launch by bundle ID after
that specific post-install error. From mobile/, bash test-ios-launch.sh
passed seven simulated CLI cases, npm test passed 21/21 and npm run
typecheck passed. npm run check:ios returned 2 on Linux. Check visible
launch on Mac and repeat M1–M11. Keep the raw terminal log private.

## 2026-12-24 UTC · City and state search

Fast-forwarded the clean personal checkout from 80c03cf to 70e7a12.
Find and Saved required punctuation copied from an address. In mobile/driver.ts
the shared matcher now treats commas and whitespace as separators. The new
mobile/driver.test.ts case failed before the fix and passed after it.
Updated [the register](VERIFICATION.md) to distinguish previous iOS evidence
from [M20](MANUAL.md#m20-city-and-state-search). Next run M20 on the dedicated
Mac simulator and Android.

[Sanitized results and artifact hashes](evidence/20261224-search.log).
The first export could not create the Expo cache. Retrying with a temporary
writable HOME succeeded. No live station request or native launch in this run.

## 2026-12-24 UTC · Android search evidence

Starting at cbdd03c, added [one-screen M20 verification](../mobile/README.md#android-m20-screen-check)
in mobile/check_android.py with mobile/test_check_android.py. Require an
explicit emulator serial and the dedicated AVD name before reading the screen.
Report only synthetic query, tab, device name, API and result. Never save UI XML.

From mobile, python3 -B -m unittest test_check_android passed 3 tests
(8 positive screens, 6 mismatches and 2 device guards). npm test passed
29/29. From root, node tests/test-voltpilot.cjs passed tariff and 500 scenarios.
Android check exited 2, adb unavailable. npm run check:ios exited 2,
iOS Simulator BLOCKED on Linux. Neither platform had a device, runtime,
launch or native M20 result. No app change or new export. Next validate
the accessibility labels and all eight cases on the personal emulator.

## 2026-12-24 UTC · Electric Future web prototype

From 87c5669, added voltpilot/welcome.html and electric/ alongside the existing
lab so its deep links remain intact. The scene uses original geometry, the
MIT-licensed three@0.160.1 module and a WebP still captured from the renderer.
Get Started opens the simulator. Both station links open the directory.

Serve src/main/webapp/voltpilot on loopback port 8081. With Python Playwright
installed run CHROMIUM=/usr/bin/chromium python3 tests/welcome.py.
Chromium software WebGL passed layout and clickable controls at 1280×800,
390×844, 320×640, 768×1024 and 844×390. Reduced motion, camera changes,
drag, playback, targets and forced WebGL fallback passed after switching
from a timed-out canvas capture to full-page screenshots. Scheduler passed
the tariff example and 500 seeded scenarios. The bundled download opened
both panels over local HTTP with third-party requests blocked. Direct file
navigation was blocked by managed Chromium. Map data and tiles need network.
Next check Safari and hardware performance. No native app changes or builds.

## 2026-12-24 UTC · Photorealistic welcome artwork

From f427b9a, welcome.html now uses a generated silver EV scene (electric/night.webp)
and an SVG charging pulse with a reduced-motion default. View in 3D opens
interactive.html, preserving the original stylized model and drag controls.
The photorealistic view has a fixed camera. No native app changes.

Chromium tests/welcome.py passed at 390×844, 1280×800, 320×640, 768×1024
and 844×390, including image loading and control targeting. Playback,
3D entry, camera, drag, reduced motion, link targets and fallback passed.
Tariff and 500 seeded scenarios passed. ZIP integrity passed. Next compare
the fixed view and interactive model in Safari before native work.

## 2026-12-24 UTC · ML-01 from 226604f

[Local experiment and practice guide](../ml/README.md). Python with
scikit-learn 1.8.0, synthetic only, 800 training sessions (seed 42), 200
held out (seed 43). Five unittest cases passed. Distinct inputs can round
to identical minutes, so the overlap check uses original session inputs.
Scheduler tariff and 500 seeded scenarios passed. No app builds or changes.

| Predictor | MAE minutes | RMSE minutes | R² |
|---|---:|---:|---:|
| Calculator formula | 5.964 | 8.326 | 0.862 |
| Regression without taper feature | 3.778 | 5.268 | 0.945 |
| Regression with taper feature | 2.100 | 2.770 | 0.985 |

The simulator includes taper by design. No field validation. Exercise offered,
completion unconfirmed. Next group misses by charge target using SQL.

## 2026-12-24 UTC · ML-02 SQL error analysis

From 6b75ad8, shared predictions in ml/charge.py with [report.py](../ml/report.py)
and [errors.sql](../ml/errors.sql). In-memory SQLite only. Same synthetic
holdout as ML-01, no tuning or new field evidence. Results in minutes.

| Target | Count | Formula MAE | Model MAE | Max model error |
|---|---:|---:|---:|---:|
| 65–80% | 86 | 2.144 | 1.275 | 3.745 |
| 81–90% | 56 | 5.657 | 2.544 | 9.489 |
| 91–100% | 58 | 11.924 | 2.895 | 9.233 |

From ml, python3 -B -m unittest passed 7/7 including test_report.py.
python3 -B report.py produced the table. python3 -B charge.py reproduced
overall MAEs of 5.964 and 2.100. Scheduler tariff and 500 seeded cases
passed. No mobile changes. Weighted mean exercise offered, completion
unconfirmed. Next test a changed taper threshold on fresh synthetic data.

## 2026-12-24 UTC · ML-03

From 588aa9b, [drift.py](../ml/drift.py) changes only taper onset for 500
paired synthetic examples. The model remained frozen. In ml, python3 -B
-m unittest passed 10/10. python3 -B drift.py reported the following values.

| Scenario | Method | MAE min | Worst late min | Over 5 min late |
|---|---|---:|---:|---:|
| Original | Formula | 6.01 | 35.45 | 199 |
| Original | Half power above 80% | 2.74 | 19.45 | 60 |
| Original | Regression | 2.16 | 16.21 | 22 |
| Earlier | Formula | 13.55 | 59.39 | 397 |
| Earlier | Half power above 80% | 9.64 | 40.86 | 344 |
| Earlier | Regression | 7.49 | 37.62 | 267 |

No field accuracy inferred. Keep predictions out of the app. Exercise
offered, completion unknown. Next explore when to warn about uncertainty.

## 2026-12-24 UTC · Find and Saved map

From fd9551a plus mobile changes, a local Leaflet document shares filtered
results with native station cards. [Sample preview](evidence/map-samples.png)
shows the Chromium map only. Moved controls above pins after spotting overlap.
python3 map/check.py passed offline loading, single/group selection, zoom/reset
and simulated street tile failure and recovery. No live tiles tested.

Mobile npm test passed 31/31, npm run typecheck passed, npm run bundle
exported iOS 3.15 MB and Android 3.16 MB. npm run check:ios exited 2.
Simulator BLOCKED on Linux, no Xcode, device, runtime, launch or M21 results.
Android native checks pending. Scheduler tariff and 500 seeded cases passed.
Next run [M21](MANUAL.md#m21-filtered-station-map) on dedicated devices.

## 2026-12-24 UTC · Optional nearest-first station search

From 1d5bb55, mobile/nearby.ts ranks filtered AFDC stations locally with
great-circle distances. mobile/useNearby.ts limits location to an opt-in
foreground snapshot. No new station fetch. See [M22](MANUAL.md#m22-foreground-distance-sorting).

Synthetic results from mobile: npm test 37/37, npm run typecheck exit 0.
Expo introspection showed only when-in-use on iOS and coarse/fine location
on Android. python3 map/check.py passed with mocked bridge and blocked tiles.
Scheduler tariff and 500 seeded cases passed. npm run bundle exited 0,
iOS and Android Hermes exports 3.19 MB each. npm run check:ios exited 2.
iOS Simulator BLOCKED on Linux without Xcode. Android adb and emulator absent.
No native device, runtime, launch or permission results. Next run M21 and
M22 on dedicated personal devices before relying on location behavior.

## 2026-12-24 UTC · Hybrid mobile merge

From 9e68a6e, integrated 88d4274 on base 70e7a12. The driver goal was to
find a saved station with the same filters on list and map, without
persisting a location fix. Kept one native map across Home and Saved,
adapted the cloud search, ranking and foreground permission logic in
mobile, and retained the ML labs, electric welcome site and evidence.
The [verification report](evidence/hybrid/README.md) records the 40 mobile
tests, typecheck, 10 ML tests, scheduler, exports, browser checks, iOS
Release, six UI cases and screenshots. The filtered sample produced one
matching pin and card. Next check crowded native group labels, Android
list behavior and the five-minute timeout on a device.

## 2026-12-24 UTC · Map readability and location expiry

Starting at 9018090, the goal was to separate neighboring cluster labels
and let a driver open Saved with the search keyboard visible. Updated
mobile/geography.ts, Explore.tsx and App.tsx, added clustering tests and
expanded find-ui/ReleaseTests.swift. Moved the map controls below the map
after a zoomed screenshot showed a hidden group. Updated check-ios.sh
to avoid duplicate Expo bundling and surface native script warnings.

[Results and limitations](evidence/map-spacing/README.md) include 42
mobile tests, typecheck, scheduler scenarios, both exports, the Release
build and five simulator checks. The final expiry observation was
299.37 seconds from detection. The Expo summary is clean. The Hermes pod
still runs its configuration script on every build. Next check different
screen sizes and boundary regions when additional devices are authorized.
