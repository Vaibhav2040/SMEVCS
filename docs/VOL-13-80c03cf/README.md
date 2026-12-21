# VoltPilot · VOL-13 · 20 December 2026 Eastern

Tested on feature/voltpilot. The first run and subsequent retests are recorded in order.

## Release check

Clean fast-forward from 9dbe02f to 80c03cf3c12be146c6ed9dc0e176c7bc902ab16a. Xcode 27.3, iPhone 17 - VoltPilot-Test, iOS 26.5, VoltPilot 1.0.0 Release. npm run check:ios built, installed and launched. Expo warned of missing icon. Launch fallback was not needed. Mobile 21/21, TypeScript, seven simulated launch cases, tariff and 500 seeded scenarios passed.

- [Launch](launch.png) opened Find with three labeled Ohio samples and no Directions. Tab changes worked. Network isolation was not tested.
- [Saved](saved.png) retained Church Square across installation and launch. The old “1 matches” now reads “1 match”. River Walk appeared alongside Church Square and was removed during cleanup. M4 restart sequence pending.
- M5 before rebuild, Saved → Church Square → Directions opened [Maps onboarding](maps-initial.png) then [Choose Start](choose-start.png). Location denied, notifications skipped. No navigation started. Destination and browser fallback unverified.
- EV was empty. Decimal key automation failed and paste inserted stale text. The draft was discarded without saving. M6–M11 device checks pending. No new confirmed app defect or code change.
- M2 and M3 not repeated. Testing paused for workspace organization.

## Resumed run · 20 December 2026 Eastern · same installed Release

80c03cf, VoltPilot 1.0.0, iPhone 17 - VoltPilot-Test, iOS 26.5. No rebuild. The checks below supersede the pending items above.

- M2 pass. Ohio public AFDC load around 19:54 ET returned 1,938 results with no live availability claim. [Cleveland + CCS + DC fast](oh-filter.png) returned five. All five showed CCS and DC fast in the simulator accessibility tree. Church Square and Transformer Station Contemporary Art Space are in Cleveland. Ken Ganley Buick GMC in Sandusky and Wooster Chrysler Jeep Dodge Ram matched street names. La Quinta in North Olmsted matched its hotel name. This is free-text search as documented.
- M4 pass. Saved River Walk, force-relaunched and found [both bookmarks](retained.png). [Removed River Walk](removed-sample.png), force-relaunched and saw only Church Square with “1 match”.
- M5 native pass. Used Directions on Church Square with Cleveland, OH as a synthetic start. [Apple Maps](directions.png) showed Shops at Church Square. No navigation started. Browser fallback untested.
- M6 pass. 75 kWh, 20–80%, 7.2 kW showed 45.0 kWh and 6 h 57 min. [80–20%](reversed.png) produced Check inputs and higher-target guidance.
- M7 pass. [Type 1](type1.png), 75 kWh, AC 7.2 and blank DC survived force relaunch. Charge time started at 75. The decimal keypad resolved the earlier input issue.
- M8 pass. Zero AC disabled saving. [82 kWh CCS2, AC 11, DC 150](edited.png) persisted after restart. Church Square displayed Connector uncertain.
- M9 pass after switching to CCS1. Cancel kept the fields. [Confirmed removal](removed-ev.png) returned to setup on restart with both bookmarks intact.
- M10 pass. CCS1 My EV showed River Walk and Lakeside Library via J1772. [DC fast](dc-filter.png) reduced two matches to zero. Clearing both filters restored three.
- M11 pass. [11 kW AC](ac-limit.png) capped at 7.2 with 6 h 57 min. Switching to DC cleared input. Manual 50 kW gave 1 h for 45 kWh.
- M1 and M3 awaited a separate network test at this point. No host network changes. No new confirmed defects. Mobile 21/21 on retry after sandbox IPC denial, TypeScript, seven launch checks, tariff and 500 seeded cases passed.

## Offline and recovery retest · 20 December 2026, 20:02 Eastern

**M1 and M3 passed under simulated network loss.** Xcode 27.3, iPhone 17 - VoltPilot-Test, iOS 26.5, VoltPilot 1.0.0 Release from 80c03cf. The separate simulator app used the same JavaScript and directory implementation. A temporary native URLProtocol in the React Native URL session returned NSURLErrorNotConnectedToInternet (-1009) while a marker existed in the test app’s Documents folder. Both failed requests recorded -1009. No host network settings changed. Device-wide airplane mode was not tested.

| Step | Expected and observed | Evidence |
|---|---|---|
| M1 · Set offline marker before launch, open Find and tap Samples | Three matches, fictional Ohio label, River Walk, Lakeside Library and Market Square. No Directions button. XCTest checked all three names including the offscreen card. | [Offline launch](Offline.png) |
| Verify isolation by requesting OH | Unavailable label for OH, Retry AFDC and the same three samples | [OH failure](ProveOffline.png) |
| M3 · Clear marker, launch and load OH | Live AFDC public records with Directions and no live availability claim. Observed 1,938 matches. | [Live OH](Live.png) |
| Set marker after loading OH, enter PA and load | PA unavailable, Retry AFDC and three fictional Ohio samples. No stale AFDC cards or Directions. | [PA failure](Loss.png) |
| Clear marker and tap Retry AFDC without relaunch | Live PA replaces samples, Load AFDC returns. Observed 2,204 matches. | [Live PA](Recovery.png) |

The first isolated build failed during Metro bundling because /tmp and /private/tmp were mixed. The canonical entry path in the temporary Xcode environment fixed the rebuild. The [first UI assertion](first.png) counted six accessibility badges because XCTest returned the same three labels twice. The retest checked the exact displayed count, all three names, sample badges and absence of Directions. All five UI cases passed. No product code changed. Removed the test app and [verified the original Release](restored.png) at 20:03.

Regression rerun passed 21 mobile tests, TypeScript, seven simulated launch cases, the tariff case and 500 seeded scenarios. Browser fallback was not forced because Apple Maps handled the link.
