# VOL-62 · Local driver and vehicle profile

21 December 2026 · iPhone 17 - VoltPilot-Test · iOS 26.5 · Xcode 27.3 · VoltPilot 1.0.0 Release. Built on feature/voltpilot from 1a67b13 plus the VOL-62 changes in this commit. All personal and car entries were synthetic. No Android run.

## Upgrade and guest use

The old installation had a Church Square bookmark and no contact or vehicle record. During setup the previous EV screen's keyboard obscured Save and a second automation attempt matched two accessibility nodes for the heading. The successful attempt entered digits individually, dismissed the keyboard via the first matching heading and confirmed the [old v1 vehicle](legacy.png). The new forms adjust for the keyboard and allow dismissal by dragging.

**M14 passed.** Installed over the previous app using npm run check:ios without uninstalling or clearing storage. [Find launched](launch.png) without sign-in. [Profile → Vehicle](upgrade.png) retained 82 kWh, AC 11 kW, DC 150 kW and CCS1 without requiring a contact. Charge time started at 82 kWh. My EV showed two matching samples. Clearing the filter and opening Saved showed Church Square.

## Regression coverage

From mobile run npm test, npm run typecheck and bash test-ios-launch.sh. From the root run node tests/test-voltpilot.cjs. The storage tests use isolated records and simulated failures. They cover reading v1 without a rewrite, optional car details, invalid edits, failed writes and removal, malformed contact data, independent deletion, charging limits and connector filtering. No raw device storage or test-runner logs are included.

All 25 mobile tests, TypeScript, seven simulated release launch checks, the fixture launch check, the tariff example and 500 seeded scheduler scenarios passed.

## Profile editing and removal

**M15 passed.** Saved [2024 Example Nova, Plus](car.png) with the [existing limits and inlet](limits.png). Verified the title and variant after relaunch. Deleting one digit left [an incomplete year](invalid.png). The keyboard covers part of the form in that image. XCTest verified the validation message and disabled Save button. Leaving without saving and returning restored 2024.

**M16 passed.** Saved a name alone, relaunched and confirmed it. Added [synthetic contact information](contact.png) and verified each field after another relaunch. City entry was manual. No location or login prompt appeared.

**M17 passed.** Cancel kept the name. Confirming [Clear driver details](cleared.png) and restarting left the car. Added a synthetic name again, removed the car, and verified the name after restart. Cleared the test name and restarted. The [original bookmark](bookmark.png) remained. Only the original saved-stations key remained among VoltPilot storage keys.

The simulator checks used a temporary XCTest runner. M14–M17 in the manual describe how to repeat them. The committed automated coverage runs with npm test.
