# VoltPilot hybrid verification · 2026-12-24 UTC

The local merge combines Mac 9e68a6e and cloud 88d4274 from 70e7a12.
The commit containing this report identifies the reviewed source. The Mac
backup remains at backup/voltpilot-mac-9e68a6e. No remote update is needed
to reproduce the checks.

## Scope and design

Home, Map and Saved use the same search normalization and connector, vehicle,
network and speed filters. Saved map opens the current iOS bookmark subset.
The native Apple map receives station coordinates. Its viewport can reveal
the area being browsed to the provider. Apple map tiles need network access.
Android retains the list fallback. The cloud WebView, Leaflet assets and
offline outlines were retired from the mobile build. Web maps are unchanged.

Near me is offered for eligible public listings. It uses foreground permission
and a single fix, skips samples and invalid coordinates, and ranks results
without reordering stored bookmarks. The position stays in memory. Clearing,
backgrounding, changing tabs or sources, and five-minute expiry discard it.
Cancellation and the 15-second position timeout ignore late results. The OS
can complete an outstanding request. The permission prompt itself has no
15-second deadline. Distance is straight-line mileage within loaded results.

## Repeatable checks

- Node 22.23.3, macOS 27.4 arm64. From mobile, npm ci installed 726 packages
  with [deprecation warnings](install.log). TypeScript, 40 tests, simulated
  launch checks and three synthetic Android screen checks [passed](mobile.log).
  Android screen expectations now use Home. No Android device was accessed.
- [Original cloud suite](cloud-tests.log) ran separately against an archive of
  88d4274 using the installed test tools and local headless Chrome. All 37 tests
  and the old map browser check passed. In the hybrid suite the two WebView
  checks became native coordinate and selection checks. Original bridge parsing
  and tile failure tests remain in the cloud parent for historical reproduction.
- [Exports](export.log) used npm --ignore-scripts run bundle to separate
  the postbundle hook from npm run check:ios. Both Hermes files were read
  back from dist via metadata.json.

| Platform | Bytes | SHA-256 |
| --- | ---: | --- |
| iOS | 2095695 | ee279b0b04506a9ef183ca49a547913af06cbc9e3cfbea2a60867e02d470c4d4 |
| Android | 2101762 | 9d06c8c1241969118099e0dc565866abfe172f60ff88b2f0b2638dede085a52a |

- [Scheduler and ML output](lab.log) covers the tariff example, 500 seeded
  scenarios, 10 Python tests and charge.py with and without taper, report.py
  and drift.py using scikit-learn 1.8.0. Synthetic holdout mean absolute
  error fell from 5.964 to 2.100 minutes with regression. Earlier taper raised
  the frozen model's error from 2.16 to 7.49 minutes in the paired stress test.
  No real charging performance is inferred.
- [Welcome and interactive site](welcome.log) passed tests/welcome.py with
  local Chrome and the static VoltPilot directory on loopback. Checks cover
  five screen sizes, playback, reduced motion, 3D camera, drag and fallback.

## iOS Release 1.0.0

Xcode 27.3 and CocoaPods 1.17.0 built and launched the app with npm run
check:ios on iPhone 17 - VoltPilot-Test, iOS 26.5. Expo reported zero errors
and one warning without a clear warning description in its summary. The
installed Info.plist showed the when-in-use location explanation and no
always-location description. Raw build logs and device identifiers stay local.

| Flow | Observed on the simulator |
| --- | --- |
| [Sample map](sample-map.png) | Three orange pins, no Near me on samples alone. |
| [Saved list](saved-list.png) | Columbus OH on Home and repeated spaces on Saved found River Walk. |
| [Saved map](saved-map.png) | The filtered bookmark produced one pin. List returned to Saved. |
| [Pin detail](saved-detail.png) | Tapping the pin opened River Walk with the fictional badge and no directions. |
| [Near me](nearby.png) | Simulated Cleveland (41.4993, -81.6944) put Terminal Tower first at 0.1 mi out of 1,943 public OH records. |
| [Public map](public-map.png) | Native grouped pins rendered. Clear location, backgrounding and changing tabs each cleared the fix in separate checks. |

The first Saved test typed twice into Home because the keyboard covered
navigation. The runner now submits the search and checks tab selection first.
Dismiss the iOS keyboard with Return before switching tabs. The public map
can have overlapping group labels at state zoom. Zoom in or use List.
The directory count is a snapshot. No availability, actual GPS accuracy,
physical phone, Android runtime or five-minute idle expiry was verified.
Timeout and cancellation were tested with synthetic providers.

The separate fixture build passed all three FindTests covering welcome
choices, simulated failure and retry, and late completion after timeout.

With foreground access [denied](denied.png), the app displayed manual search
guidance. Columbus, OH still found River Walk after switching to samples.
The first denial script entered a literal backslash and n. Sending Return
instead passed. The one-off cleanup removed the sample created by the first
run and confirmed it was absent from Saved. The reusable denial test skips
that cleanup to protect existing bookmarks. Simulated location was cleared
and VoltPilot location permission reset. See [XCTest summary](ios.log).
