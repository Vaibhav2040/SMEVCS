# VoltPilot product requirements

Draft 0.1 · 20 December 2026 · Product owner review pending · [Source baseline](https://github.com/Vaibhav2040/SMEVCS/tree/01d4936f631004fd65ce222e3a1b4239dcb58e1a)

**Decision proposed** — Build a guest-first charging planner for iOS and Android. Start with a private Ohio test. Expand only when drivers can identify a suitable stop, understand the estimate and tell what they still need to verify. The global ambition does not imply global coverage.

## Who needs this and why

A driver who normally charges at home needs a public stop before an appointment. The nearest pin may have the wrong plug, restricted hours or an uncertain price. Our mission is to help that driver decide whether the stop fits their vehicle, schedule and budget before leaving.

A second audience is a property manager with several overnight vehicles sharing limited power. Keep their planning simulator on the web. Evaluate missed departures and energy costs independently of the consumer app. These are customer hypotheses. No interviews, demand figures or willingness-to-pay results are claimed.

## Where we can earn trust

| Public product evidence checked 20 December 2026 | Implication |
|---|---|
| [PlugShare](https://www.plugshare.com/) displays station check-ins, bookmarks and directions. | Finding and saving pins is already familiar. Measure whether a driver makes a better decision. |
| [ChargePoint](https://www.chargepoint.com/chargepoint-driver-app) describes station discovery and starting a charge in its app. | Keep transaction and activation with the operator. |
| [Tesla](https://www.tesla.com/support/charging/supercharging-other-evs) describes access for other EVs in North America, including manufacturer adapters. | Show plug fit and access eligibility separately. See the [partner brief](PARTNER_RESEARCH.md). |

**Differentiation to test** — Present a single decision with the evidence behind each claim. Compare a directory-only view with a view that explains fit, time, fees and unknowns. Counterbalance the order and use matched fictional scenarios. Measure correct choices and false confidence. If accuracy does not improve, simplify the explanation before adding more features. Competitor pages establish feature presence only.

## What exists

The [verification register](VERIFICATION.md) records scheduler, web and mobile tests. The [latest mobile log](evidence/20261220-VOL-2.log) shows 13 passing tests, TypeScript and two Hermes exports. The app supports state searches, filters, local bookmarks, directions links, a manual calculator and labeled fictional samples. Real-device behavior, live data accuracy and market demand remain open. The public directory has no live port guarantee.

## Private driver release requirements

Each row is a proposed acceptance test for the complete experience. Existing pieces still need end-to-end verification.

| ID and priority | Driver action | Pass condition | Linear |
|---|---|---|---|
| D1 Required | Open without an account, decline location and search manually | Valid state loads public results. Invalid input stays local. Samples remain labeled in Find and Saved and cannot launch navigation. | [VOL-15](https://linear.app/voltpilot/issue/VOL-15/explain-sample-mode-on-first-launch) [VOL-17](https://linear.app/voltpilot/issue/VOL-17/validate-us-state-selections-before-requesting-stations) [VOL-43](https://linear.app/voltpilot/issue/VOL-43/exercise-the-full-find-screen-under-network-faults) |
| D2 Required | Save one vehicle or continue manually | Persist usable kWh, applicable AC/DC limits and plug variants locally. Validate positive inputs, survive restart, allow edit and removal. Require no VIN. | [VOL-4](https://linear.app/voltpilot/issue/VOL-4/save-a-driver-vehicle-profile) [VOL-56](https://linear.app/voltpilot/issue/VOL-56/distinguish-regional-plug-variants-in-vehicle-profiles) |
| D3 Required | Decide whether a station is suitable | Show reported connectors, restrictions, source and freshness. Distinguish possible plug fit from access and occupancy. An unspecified CCS variant or unknown adapter never yields confirmed compatibility. | [VOL-16](https://linear.app/voltpilot/issue/VOL-16/show-access-hours-and-restrictions-before-a-driver-leaves) [VOL-19](https://linear.app/voltpilot/issue/VOL-19/filter-stations-using-the-saved-vehicle-connector) [VOL-27](https://linear.app/voltpilot/issue/VOL-27/research-trustworthy-live-charger-availability) |
| D4 Required | Estimate time and cost | Use the lower known applicable vehicle and charger power. Ask for manual power when missing. Label efficiency and taper assumptions. Show tariff currency and unknown fees. Missing price never becomes free. | [VOL-20](https://linear.app/voltpilot/issue/VOL-20/apply-vehicle-limits-to-charge-estimates) [VOL-7](https://linear.app/voltpilot/issue/VOL-7/estimate-charging-cost) [VOL-59](https://linear.app/voltpilot/issue/VOL-59/preserve-local-currencies-and-tariff-components-in-estimates) |
| D5 Required | Save a listing and recover after network loss | Keep bookmarks across restart. Identify saved, cached and sample rows. A retry replaces stale results only for the selected region. Preserve valid records on storage errors. | [VOL-2](https://linear.app/voltpilot/issue/VOL-2/prevent-stale-station-results-after-afdc-failures) [VOL-9](https://linear.app/voltpilot/issue/VOL-9/cache-the-last-successful-station-search) [VOL-23](https://linear.app/voltpilot/issue/VOL-23/make-saved-stations-recoverable-after-a-storage-error) [VOL-47](https://linear.app/voltpilot/issue/VOL-47/test-app-upgrades-with-existing-saved-data) |
| D6 Required | Open directions intentionally | Hand off only the chosen real station coordinates. Check native navigation and fallback with simulated locations on both platforms. Retain readable address on failure. | [VOL-12](https://linear.app/voltpilot/issue/VOL-12/run-android-driver-checks-m1-m6) [VOL-13](https://linear.app/voltpilot/issue/VOL-13/run-ios-driver-checks-m1-m6) |
| D7 Later | Explore a map and compare candidates | Map and list agree under filters. Provide a location-free path and label straight-line distance. | [VOL-3](https://linear.app/voltpilot/issue/VOL-3/show-nearby-stations-on-a-mobile-map) [VOL-21](https://linear.app/voltpilot/issue/VOL-21/sort-listings-by-distance-without-tracking-driver-location) [VOL-24](https://linear.app/voltpilot/issue/VOL-24/compare-two-stations-side-by-side) |

**Worked acceptance example** — A 75 kWh battery from 20% to 80% needs 45 kWh. At 90% efficiency the outlet supplies 50 kWh. With a 7.2 kW vehicle limit and an 11 kW charger, round 50 ÷ 7.2 hours up to 417 minutes. At a fictional USD 0.30/kWh the energy component is USD 15.00. A driver with six hours should see a 57-minute shortfall. Exclude unknown fees from the subtotal and disclose them. Taper, temperature and queueing can extend the stop. Cost and shortfall display are proposed.

**Outside this release** — Multi-stop routing, guaranteed availability, bookings, payment processing, account sync and physical charger commands. The [web roadmap](../ROADMAP.md) tracks future local reservations separately. A payment record is insufficient evidence of a reservation.

## System boundaries and privacy

- Today the [Expo client](../mobile/App.tsx) uses the [US directory loader](../mobile/directory.ts), AsyncStorage and native map links independently of web login. The shared demo key is rate-limited. For wider use, verify provider terms and quotas, keep private keys server-side and namespace records by provider, country and source ID.
- Keep profiles and bookmarks on device with a clear deletion path. Request foreground location only on demand. Avoid logging precise location, tokens or account data. Document retention and map-provider disclosures in [VOL-49](https://linear.app/voltpilot/issue/VOL-49/map-driver-data-storage-and-deletion).
- The web app uses Java 11, Tomcat 9 and MySQL. Keep the existing plaintext account system private. Require password migration, account ownership tests, session and form protections before external account use ([VOL-10](https://linear.app/voltpilot/issue/VOL-10/replace-plaintext-account-password-storage) [VOL-28](https://linear.app/voltpilot/issue/VOL-28/enforce-account-ownership-on-driver-and-payment-routes) [VOL-29](https://linear.app/voltpilot/issue/VOL-29/protect-web-forms-and-session-cookies)). Use synthetic accounts in isolated tests.
- Web scheduling remains illustrative. Compare immediate sharing with optimized delivery on identical inputs. Report shortfalls as well as costs and verify small cases independently ([VOL-5](https://linear.app/voltpilot/issue/VOL-5/compare-scheduling-outcomes-on-seeded-scenarios) [VOL-39](https://linear.app/voltpilot/issue/VOL-39/check-scheduling-against-a-small-exhaustive-reference) [VOL-40](https://linear.app/voltpilot/issue/VOL-40/evaluate-fairness-when-drivers-miss-charge-targets)).

## Evidence and decision rules

Proposed thresholds for a formative pilot, subject to review before testing. They are neither measured results nor population estimates. Use a consented, separately approved study with synthetic vehicles and locations. Record aggregate counts and redacted observations. No outreach is authorized here.

| Measure | How to count | Proposed decision |
|---|---|---|
| Independent completion | First unassisted attempt per participant from profile to correct destination handoff | At least 9 of 10, including at least 4 of 5 on each platform |
| Trust | Count false confirmations across cases with ambiguous plugs, restricted access, stale data or fictional destinations | Zero false guarantees or fictional routes. Stop on any occurrence. |
| Estimate correctness | Compare fixed vectors covering limits, rounding, zero tariff, missing fees and currencies against hand calculations | All vectors pass. Real-world accuracy needs a separate calibrated study. |
| Recovery | For each OS exercise timeout, malformed data, rate limit and retry | All eight platform and scenario combinations recover without stale results |
| Accessibility | Complete Find, Saved and calculator using VoiceOver and TalkBack with large text | No blocking focus, labeling or input defects ([VOL-44](https://linear.app/voltpilot/issue/VOL-44/audit-voiceover-and-talkback-navigation)) |

For every result record the commit, build, platform, denominator, failure cases and retest in the [journal](DAILY.md). A skipped check remains open. Use [manual checks](MANUAL.md) and [VOL-11](https://linear.app/voltpilot/issue/VOL-11/record-weekly-regression-evidence). No analytics SDK is required.

## Market sequence and business model

1. **Private US prototype.** Complete D2 and D3 first, then D4. Verify public fields ([VOL-42](https://linear.app/voltpilot/issue/VOL-42/verify-afdc-field-mapping-against-a-public-listing)), both physical device flows and support instructions. Review open defects under [VOL-6](https://linear.app/voltpilot/issue/VOL-6/review-private-testing-readiness). Hold if accuracy, privacy or accessibility checks fail.
2. **Ohio pilot proposal.** Test the driver decision above. Separately assess whether property managers value a web planning report ([VOL-51](https://linear.app/voltpilot/issue/VOL-51/research-an-ohio-charging-pilot-with-property-managers)). Keep the driver pilot free. A future per-site subscription is a hypothesis. Compare stated willingness to pay with data, support and hosting costs per site. Defer paid development unless repeated demand and positive expected margin are documented.
3. **One additional market.** Compare Canada and the UK as research candidates only. Score source coverage and reuse rights, connector variants, pricing, language, support and privacy obligations. Unknown rights block selection. Test country isolation, locale, currency and offline transitions before choosing a pilot ([VOL-55](https://linear.app/voltpilot/issue/VOL-55/select-the-first-international-pilot-market) through [VOL-61](https://linear.app/voltpilot/issue/VOL-61/review-data-rights-and-support-readiness-per-country)).
4. **Release decision.** Require owner approval per market, verified distribution rights, a support path and a tested way to disable a failing provider. Keep manual estimates and saved data available during outages. No launch date, commercial agreement or public deployment is approved.

## Decisions still needed

Review Ohio recruitment feasibility, pilot thresholds and test-device access. Decide whether users understand uncertain access well enough to proceed. Record evidence before selecting a second market or pursuing an integration. Revisit this draft after the first device run and after each pilot decision.
