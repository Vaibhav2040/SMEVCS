# Manual test record

All rows start **pending**. Run mobile rows separately on iOS and Android.
Use [mobile setup](../mobile/README.md) and [web setup](../LOCAL.md).
Use synthetic accounts and simulated locations. For each attempt record date,
source SHA, device or simulator, OS, client version, steps, expected and actual
result, outcome, and a link to a redacted screenshot or recording. Preserve
failed attempts and link the retest. Exclude secrets, cookies, personal
locations and notifications.

| ID | Action | Expected evidence |
|---|---|---|
| M1 | Open Find without data access and select Samples | Three fictional Ohio stations with sample labels and no directions |
| M2 | Load OH online, search a city and combine CCS with DC fast | AFDC label, matching records, count and no live occupancy claim. Record retrieval time. |
| M3 | Disable data after launch and request another state | Failure label and clearly identified sample list |
| M4 | Save a sample, restart, remove it and restart again | Saved tab first retains and then drops that ID |
| M5 | Open directions from a public listing without starting navigation | Correct destination in platform maps. Test browser fallback separately if available. |
| M6 | Enter 75, 20, 80 and 7.2, then reverse percentages | 45 kWh and 6 h 57 min, followed by validation feedback |
| W1 | Use fresh web sessions as driver and operator | Correct menus, protected redirects and blocked access after logout |
| W2 | Compare registered synthetic profile to displayed data | Matching fields or a recorded mismatch with the affected field names |
| W3 | Exercise web directory, simulator, preview and dashboards | Capture map attribution, filters, sample inputs, outputs and any rendering errors |
| W4 | Search a synthetic local slot and inspect history in isolated development | Record differences between payment records and reservations. Never initiate real transactions. |

## Vehicle profile follow-up · Android pending

| ID | Action | Expected evidence |
|---|---|---|
| M7 | Bookmark a sample. Save 75 kWh, AC 7.2 kW, blank DC, Type 1. Force quit and reopen. | EV retains fields and Charge time starts at 75 kWh. |
| M8 | Try zero AC, then edit to 82 kWh, AC 11 kW, DC 150 kW, CCS2. Save and restart. | Invalid save blocked. Updated fields persist. Generic CCS on an AFDC listing stays uncertain. |
| M9 | Cancel removal, then confirm removal and restart. | Cancellation retains the profile. Confirmed removal clears it and leaves the bookmark accessible. |

## Every mobile build · iOS Simulator

Follow [Mac setup](../mobile/README.md). Record commit, Xcode, device, iOS
version, visible launch, changed flows and redacted evidence. Mark blocked
when unavailable. Repeat M7–M9 for profile changes.

| ID | Action | Expected result |
|---|---|---|
| M10 | Save CCS1, load offline samples, tap My EV then DC fast and clear filters | J1772 is a possible AC fit. Generic CCS never establishes DC fit. Clearing restores the list. |
| M11 | Save 75 kWh, AC 7.2 kW and blank DC. Enter 11 kW AC at 20–80%, then switch to DC | Vehicle limit 7.2 kW, 6 h 57 min. DC clears the input and accepts manual effective power. |

## VOL-13 · First visible simulator launch · 20 December 2026 Eastern

The user-provided screenshot shows Find selected, OH, “AFDC · OH · public
stations” and “1937 matches · No live availability”. Baker Electric Building
in Cleveland and Ohio Statehouse Parking Garage in Columbus both show J1772.
The preceding Mac log identifies the iPhone 17 VoltPilot simulator on iOS
26.5 and build 9dbe02f. The screenshot itself does not identify a revision.
Only this observation is stored here. The original image remains in chat.

**Launch observed. M2 partial.** The visible count is a snapshot. Retrieval
time, directory accuracy and port occupancy were not verified. Search for
Cleveland, combine CCS and DC fast, and check the filtered records and count.
Save, directions, profile persistence and the automatic launch fallback in
296479b still need separate verification.

### VOL-13 · Cleveland search on iOS · 2026-12-20 Eastern

The follow-up screenshot in chat shows AFDC Ohio with Cleveland entered
and CCS selected. The app reports 5 matches and “No live availability”.
Both visible cards (Church Square and Transformer Station Contemporary Art
Space) list Cleveland, CHAdeMO and CCS and carry a DC fast badge.

**M2 partial.** The DC fast filter is off. Keep Cleveland and CCS selected,
enable DC fast and inspect each remaining result. The count may stay at 5.

**M2 follow-up at 7:29 on the simulator clock.** The screenshot shows
Cleveland with both CCS and DC fast selected. AFDC Ohio still reports
5 matches and “No live availability”. Church Square and Transformer Station
Contemporary Art Space both show Cleveland, CCS and a DC fast badge.
The other three results and the AFDC retrieval time remain unverified.

Separately, all 21 mobile tests passed with `npm test`, including the
synthetic AFDC normalization and combined search test.

### VOL-13 · Saved tab on iOS · 2026-12-20 Eastern

At 7:31 the screenshot shows Church Square as the only saved station with
no filters selected. The card offers Directions and Remove saved. This
confirms the in-session AFDC save. M4 still needs the offline sample,
restart, removal and second restart checks.

The screenshot shows “1 matches”. The shared result count now uses
“1 match”. Mobile tests passed 21/21 and TypeScript passed. The Linux
simulator check exited 2 because macOS and Xcode are required. Verify
the updated label on iOS after syncing the branch.

### VOL-13 · iOS Release 80c03cf · 20 December 2026 Eastern

[Run log and simulator evidence](VOL-13-80c03cf/README.md) cover M1–M11. M1 and M3 passed with app-scoped simulated network loss and live AFDC recovery. Native Maps passed. Browser fallback was unavailable for testing.

### VOL-43 · 21 December 2026 · iOS Find regression

| ID | Action | Expected result |
|---|---|---|
| M12 | Load OH, edit to PA, fail the request and retry | Previous results and Directions disappear. Labeled samples have no navigation. Retry shows only PA. |
| M13 | Time out IN and deliver its delayed result after returning to OH | No stale cards while loading or after the timeout. Only the new OH response remains. |

[Fixture steps, initial alert, retest and screenshots](VOL-43/README.md). Both rows passed on VoltPilot-Test with mocked responses. Live AFDC checks are separate.

### VOL-62 · Optional driver details and one car

Use synthetic details. Preserve existing user records. Only remove records created for the test.

| ID | Action | Expected result |
|---|---|---|
| M14 | Install over an existing v1 car and bookmark. Skip Driver, filter Find, open Charge time and Saved. | Usable capacity, AC/DC and inlet survive. Profile filtering, estimate defaults and bookmark still work without contact details. |
| M15 | Add make, model, year and trim, then save and relaunch. Try a malformed year. | Details and limits persist independently. Invalid year blocks saving. |
| M16 | Save just a name. Relaunch, edit email, phone and city, save and relaunch. | Missing details are allowed. Edits persist without a location prompt. |
| M17 | Cancel, then confirm clearing Driver. Restore a test name and remove only the car. Relaunch after each. | Cancellation preserves the entry. Each deletion leaves the other section and bookmark intact. |

[Release results and synthetic screenshots](VOL-62/README.md) · M14–M17 passed on VoltPilot-Test, iOS 26.5. Android pending.

### VOL-16 · Station access

| ID | Action | Expected result |
|---|---|---|
| M18 | Load OH. Compare a restricted listing, one with missing hours and a 24-hour listing against AFDC. | Address, network, notes, restrictions and confirmation date match the feed. Missing hours stay unknown. No live status or free-port claim. |
| M19 | Open a legacy bookmark. Save a different public station, restart and check Saved before reloading AFDC. Remove only the new test bookmark. | Older records stay usable with a missing-details notice. The new snapshot retains access details. Samples have no AFDC metadata. |

[Live Ohio checks, initial search issues and retest screenshots](VOL-16/README.md) · M18 and M19 passed on VoltPilot-Test, iOS 26.5. Android pending.

### VOL-15 · Mobile welcome

| ID | Action | Expected result |
|---|---|---|
| M20 | On first launch, try Explore demo. Save a fictional station, open Saved and filter for it. | Three labeled fictional stations in Find. The saved sample keeps its badge and has no Directions. Remove only the new sample. |
| M21 | Relaunch and tap the VoltPilot wordmark. Choose Set up my EV. | Relaunch goes directly to Find. The wordmark reopens Welcome and EV setup goes to Profile → Vehicle. Existing bookmarks remain. |
| M22 | Reopen Welcome and choose Continue as guest. | Public OH listings load with an AFDC source label or a clearly labeled offline fallback. No location prompt or sign-in. |

21 December 2026 Eastern · iPhone 17 - VoltPilot-Test · iOS 26.5 · Xcode 27.3 · VoltPilot 1.0.0 Release from 70e7a12 plus this commit. The first build failed with Xcode 65 because RNSVGFilters targeted iOS 12.4. Retest passed after adjusting the temporary SVG podspec to 15.1. The installed app [opened Welcome](VOL-15/launch.png). The temporary Release XCTest passed in 52.386 seconds.

- M20 passed. [Demo](VOL-15/demo.png) showed three fictional listings. [Saved River Walk](VOL-15/sample.png) kept the sample badge with no Directions. Removed the temporary bookmark. Church Square remained the only saved listing.
- M21 passed. Relaunch skipped Welcome. Tapping the wordmark reopened it and [EV setup](VOL-15/vehicle.png) opened the Vehicle form.
- M22 passed. At 21:27 Eastern, [guest access](VOL-15/guest.png) returned 1,938 public OH listings without a permission or account prompt. This count does not indicate live availability.
- All 28 mobile tests, TypeScript, launch simulations, tariff and 500 seeded scenarios passed. Updated fixture UI tests compiled separately. The live Release test above ran on iOS only. Android was not tested.

### M23 · Profile shortcut · 21 December 2026 Eastern

On iPhone 17 - VoltPilot-Test, iOS 26.5, Xcode 27.3, VoltPilot 1.0.0 Release (8ce1f52 plus this header change), [Find launched with the circular Profile shortcut](profile-header.png). XCTest verified a top-right position above the tabs, at least 44 × 44 points of tap area, selected state, access to Vehicle and Driver, and reopening from Saved, Charge time and Find. Passed. All 28 mobile tests and TypeScript passed. Android untested.

### VOL-3 · Mobile station map and driver navigation

| ID | Action | Expected result |
|---|---|---|
| M24 | Open Plug guide and station notices. Deny Near me. Switch between Home and Map and filter samples to CCS. | Manual search still works. Only River Walk matches. Sample directions stay unavailable. |
| M25 | Load OH, use simulated Cleveland coordinates and tap Near me. Open Map, Fit all and List. | Straight-line miles on public cards, grouped pins when zoomed out and a matching list. No automatic navigation. |
| M26 | Inspect a pin, filter a network and open Saved, Calculator and Profile. | Pin opens station details. Network choice narrows the cards. Bookmark, charge and profile screens stay reachable. |

#### 2026-12-21 · VOL-3 verification

Release 1.0.0 on iPhone 17 – VoltPilot-Test, iOS 26.5, from a3fd0aa plus VOL-3 changes. Temporary XCUITest checks exercised the installed app.

- M24 passed. Opened the [plug guide](VOL-3/guide.png) and notices. With [location denied](VOL-3/denied.png), the [three sample pins](VOL-3/map.png) narrowed to [one CCS pin](VOL-3/filtered.png). List showed River Walk without directions.
- M25 passed. With simulated Cleveland coordinates (41.4993, -81.6944), the Ohio AFDC directory returned 1,938 stations. The [nearby map](VOL-3/nearby.png) grouped pins and [Terminal Tower](VOL-3/distance.png) showed 0.1 straight-line miles. Fit all and List worked. Counts reflect the test snapshot. No live occupancy was tested.
- M26 passed. Tapping the [River Walk pin](VOL-3/details.png) opened its card. CHARGELAB showed eight matches in both the [list](VOL-3/network.png) and [map](VOL-3/networkmap.png). Saved showed Church Square. Calculator and Profile opened.
- Run each location case separately. A combined run without permission setup failed both location assertions when the system prompt interrupted the first case and the second inherited denial. Revoke location for the demo case. Grant location and set simulated coordinates for the public case. Clear simulation and reset the app permission afterward.
- Passed 31 mobile tests, TypeScript, seven launch checks, the tariff example and 500 seeded scheduler scenarios. Android fallback was not device-tested.
- Both location cases passed again with separate setup. Simulated location was cleared and VoltPilot location permission reset.

## M20 City and state search

On each platform select Samples and clear filters. Search for `Columbus OH`,
`Columbus, OH` and `Columbus   OH`. Expect River Walk each time. Save it,
repeat in Saved, then try `Columbus IN` and confirm River Walk disappears.
Remove only the bookmark created for this test.

2026-12-24 UTC, 70e7a12 plus the search change. iOS Simulator BLOCKED
on Linux. No device, runtime, launch or changed-flow result. Android
device check pending. Both bundle exports passed separately.

## Cloud M21 Filtered station map (historical Leaflet plan)

On each personal device test Samples → Map with three orange pins. Tap
Columbus, verify River Walk without Directions, save and return. Filter by
NACS and confirm only Cincinnati appears. Open Saved → Map, remove the test
bookmark and verify the list refreshes. Test zoom, reset, grouped pins,
street failure and return to outlines. Use an authorized fixture for AFDC
directions. Record revision, device, runtime, launch and screenshots.

## Cloud M22 Foreground distance sorting

On each dedicated test device use a simulated location and synthetic AFDC
fixture. From (0,0), stations (0,1) and (0,2) should sort at approximately
69.1 and 138.2 miles. Start with the farther record first. Verify:

1. No prompt at startup or on Map. Samples alone offer no Near me.
2. Deny Near me and check manual search. Allow foreground access on retry
   via app settings if needed. Check filter changes, selected map cards
   and Saved. No sample or invalid coordinate receives a distance.
3. Clear distance, change tabs, background and wait five minutes in separate
   trials. Each should restore the original order. Cancel a slow request
   and verify late fixes are ignored. Inspect bookmarks for station data only.

Record revision, device, runtime, launch and results without personal location.

## Hybrid iOS verification · 2026-12-24 UTC

See the [run record and screenshots](evidence/hybrid/README.md) for the
9e68a6e + 88d4274 Release on VoltPilot-Test. Repeat with the
[Release test instructions](../mobile/README.md#release-checks-on-ios).
Use native Fit all and List for the current map. The older cloud M21
outline and street controls apply only to the historical WebView version.

## Map spacing and location expiry · 2026-12-24 UTC

[Release report, nine screenshots and logs](evidence/map-spacing/README.md)
for the follow-up to 9018090. VoltPilot-Test, iOS 26.5, Xcode 27.3.
The first build exposed a control covering a cluster after zoom. On the
final build both controls were outside the map and labels stayed readable.
The keyboard no longer blocked Saved. The real five-minute expiry and
manual search after denial passed. Repeat with the [Release and denial
checks](../mobile/README.md#release-checks-on-ios).
