# VOL-43 · Find screen network regression

21 December 2026 Eastern · Xcode 27.3 · iPhone 17 - VoltPilot-Test · iOS 26.5 · VoltPilot 1.0.0 Release. The source was 3d64383 plus the test harness in this commit. The production screen, directory and normal entry point were unchanged.

**All station responses in these screenshots are fictional.** The separate VoltPilotTest app uses a test entry point that replaces fetch before the app renders. “AFDC” is the source label under test. No live directory, device-wide network change or navigation was involved. For live data see [VOL-42](../evidence/20261221-VOL-42.md).

## Reproduction

From mobile, select the dedicated booted phone as described in the [iOS setup](../../mobile/README.md). Run `npm run test:find:ios` with VP_SIM_UDID set. This run used the equivalent two steps `bash check-ios.sh --find-tests` followed by `npm run test:find:ios -- --installed`. The latter can rerun the Swift tests against the same fixture app.

## Results

The [launch](launch.png) showed Find and three offline samples. XCTest opened the app separately for each flow.

| Action | Expected and observed |
|---|---|
| Load OH and edit the state to PA | [Ohio First](initial.png) showed one Directions action. [Editing the state](cleared.png) removed the previous card and Directions before making another request. |
| Load PA with a rejected request | [PA failure](failure.png) named the failed state, offered Retry AFDC and showed three fictional Ohio samples. No Directions button was present. |
| Retry PA | [Pennsylvania Retry](retry.png) replaced the samples. The PA source and the new card's Directions button were visible. |
| Load OH, then request IN and leave its response pending | [Loading](loading.png) showed zero matches and no Directions. After the normal 20-second timeout the [failure view](timeout.png) offered retry and three samples without Directions. |
| Switch back to OH and load | The fixture schedules the old IN response 500 ms after the new OH request, ignoring abort. [Ohio Return](latest.png) remained the only listing. XCTest checked for Late Indiana for two additional seconds and rechecked the OH source, card and Directions. |

The first retry test passed. The first timeout test reached the [state validation alert](first-alert.png) when clearing and typing OH in a single automation event. The input displayed OH. The cause is unconfirmed. The runner now taps near the end of the field, verifies that clearing reveals its placeholder, then enters each letter separately. No product fix is claimed. On retest both cases passed (13.422 s and 37.380 s).

An independent test-without-building repeat passed both cases (13.011 s and 36.612 s). The 21 mobile tests, TypeScript, seven release launch simulations, separate fixture launch assertion, tariff test and 500 seeded scenarios passed. The fixture app was removed and the normal VoltPilot app relaunched.
