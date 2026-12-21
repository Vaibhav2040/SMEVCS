# VOL-16 · Station access in Find and Saved

21 December 2026 · iPhone 17 - VoltPilot-Test, iOS 26.5 · Xcode 27.3 · VoltPilot 1.0.0 Release. Built with npm run check:ios from bcaf631 plus the VOL-16 changes in this commit. The [launch screen](launch.png) retained the three labeled offline samples without public station metadata.

## Live Ohio comparison

The NLR AFDC v1 public US electric station query for Ohio returned 1,938 records at 18:43:58 UTC. Of those, 70 carried the restricted flag and 25 lacked hours. These are directory observations at retrieval time. The checks did not establish current access, charger operation or available ports.

| AFDC field | Display rule |
|---|---|
| ev_network | Preserve the listed network, including Non-Networked. |
| access_days_time | Keep the full wording including exceptions and vehicle eligibility. |
| restricted_access, groups_with_access_code, access_detail_code | Preserve a positive flag and specific group notes. Use the detail code if a specific group note is absent. A false flag without notes displays None reported. An absent flag without notes displays Unknown. |
| date_last_confirmed | Use the calendar date as supplied. Reject invalid dates and never substitute the update or retrieval time. |

## Synthetic regressions

All 28 mobile tests passed, including restricted public access, code-only notes, invalid dates, missing fields, saved JSON and legacy bookmark behavior. TypeScript, seven simulated release launch cases, the fixture launch check, tariff example and 500 seeded scheduler scenarios passed. Run npm test, npm run typecheck and bash test-ios-launch.sh from mobile, then node tests/test-voltpilot.cjs from the repository root. Android was not tested.

## M18 · Find

The simulator used the actual OH directory. The first automated search entered [1 Garage](attempt.png) instead of 1717 Garage. The harness rejected the input and repeated the test with separate keystrokes. No product fix is claimed.

- [1717 Garage](missing.png) · 225005. The card showed 1717 East 9th Street in Cleveland, CHARGELAB, Hours Not listed, None reported and 2026-12-21. No hours were fabricated.
- [Church Square](daily.png) · 228322. The Find listing showed 7949 Euclid Ave in Cleveland, eVgo Network, 24 hours daily, None reported and 2026-12-20. This addresses the missing fields identified in VOL-42.
- [Jeff Wyler Nissan](multiple.png) matched three dealerships. The Cincinnati card matched all expected fields. The uniqueness assertion failed before saving, so the next run used the full station name to avoid modifying the wrong bookmark.

## M19 · Saved

The [legacy Church Square bookmark](legacy.png) retained its address, connector labels, Directions and removal action. Its missing metadata notice directed the driver to Find. Loading the directory did not rewrite the old bookmark.

**M18 and M19 passed on retest.** Searching [Jeff Wyler Nissan - Cincinnati](restricted.png) returned one result, ID 45720 at 8680 Colerain Ave. The listing showed Non-Networked, dealership business hours with the Nissan Leafs only condition, Restricted access · Call ahead and 2024-02-12. The [saved copy](saved.png) retained all fields after a process restart before reloading the directory. The test removed only that temporary bookmark, restarted and verified that Church Square remained the sole saved listing. The temporary XCTest runner completed the restricted listing and persistence retest in 75.212 s.
