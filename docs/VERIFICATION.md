# VoltPilot evidence register

The [December 20, 2026 run](evidence/20261220-724c1ba.log) covers the personal
[feature/voltpilot source revision](https://github.com/Vaibhav2040/SMEVCS/tree/724c1baaf91b8a030771998da97e4290ca407c15).
The transcript starts with the Git revision, working tree and UTC time. The
only untracked input was the new [capture script](../scripts/evidence.sh).
Search for the command in each row and its exit status. The hashes identify
the exact local files produced in that run. Timestamps in generated files
can make a later build differ. Git history records changes to this evidence,
but the transcript is a local record without independent certification.

## Change history

| Revision | Scope |
|---|---|
| [d6e069a](https://github.com/Vaibhav2040/SMEVCS/commit/d6e069a1ed1163bdca244103a5e0035b9f808e43) | Starting web dashboards, station directory, planning simulator and preview |
| [e3024b0](https://github.com/Vaibhav2040/SMEVCS/commit/e3024b0cc2d24a97fade39f011be3b2b8d6f8b54) | Expo driver client and tests |
| [724c1ba](https://github.com/Vaibhav2040/SMEVCS/commit/724c1baaf91b8a030771998da97e4290ca407c15) | JDBC configuration, session separation, slot authorization, integration checks and CI definition |

## What the checks establish

All account and station test fixtures are synthetic. The [web test](../tests/integration.py)
uses a temporary Tomcat base, a loopback HTTP client with a session cookie,
and a disposable MySQL container. It reads the database server version using SQL.
The MySQL image digest appears before the scheduler test.

| Area | Implementation and expected behavior | Observed evidence |
|---|---|---|
| Scheduling | [Engine](../src/main/webapp/voltpilot/engine.js) schedules in 0.1 kWh units with hourly site budgets and a 7.2 kW vehicle cap. Maximize delivery, then minimize charges. | [Node test](../tests/test-voltpilot.cjs) passed. The 5 kWh example moves to the cheaper hour. Seed 377 generated 500 scenarios checking windows, site and vehicle bounds, shortfalls, delivery and equal-delivery cost against immediate sharing. No hardware tests. |
| Packaging | [Maven](../pom.xml) targets Java 11 and provides the MySQL driver. Use target/SMEVCS-1.0.war. | Maven compiled 13 source files and built the WAR. No Java unit tests were present. The separate HTTP suite exercised that WAR. |
| Database | [Connection factory](../src/main/java/com/connection/DBConnection.java) requires SMEVCS_DB_URL, SMEVCS_DB_USER and SMEVCS_DB_PASSWORD. [DAOs](../src/main/java/com/dao) close connections per operation. | Tomcat 9.0.118 connected to real MySQL 8.4.13 using generated credentials. Missing-variable errors were only reviewed in source. |
| Driver | [Controllers](../src/main/java/com/controller) register a user, authenticate and create a new session. | Registration success text, rejected wrong password, successful login and Driver dashboard title passed. Anonymous users redirected to login. |
| Operator | AdminLoginController sets the admin session. ManageSlotsController requires an operator POST. | Operator dashboard title passed. Anonymous and driver slot POST returned 403. Operator GET returned 405. Add, list, extract generated ID, delete and verify absence passed. |
| Role boundaries | Successful sign-in replaces the previous session. LogoutController invalidates it. | Both cross-role dashboard redirects, role switching in the same client and protected access after both logouts passed. Browser rendering and JavaScript redirects remain untested. |
| Charge estimate | [Driver logic](../mobile/driver.ts) computes usable kWh × percentage change ÷ 100, then divides by 90% of input kW and rounds minutes up. | [Mobile tests](../mobile/driver.test.ts) 1–2 passed. 75 kWh, 20% to 80%, 7.2 kW gives 45 kWh and 417 minutes. Invalid inputs rejected. No taper or weather model. |
| Station search | [App](../mobile/App.tsx) requests public US electric stations by state using the rate-limited AFDC demo key. Defaults to fictional Ohio samples and labels failures. | Test 3 passed on fixtures for connector normalization, text and DC filters, missing coordinates and malformed response. See the iOS follow-up below for live and simulated checks. |
| Saved stations | Device-local AsyncStorage snapshots keyed by station ID. No account sync. | Test 4 passed for JSON round-trip and removal by ID. [iOS M4](VOL-13-80c03cf/README.md) later verified retention and removal across relaunches. |
| Directions | Apple Maps URL or Android navigation intent with browser fallback. | Test 5 passed for both target strings and sample exclusion. [iOS M5](VOL-13-80c03cf/README.md) later opened Maps. Browser fallback remains open. |
| Mobile build | [Locked npm dependencies](../mobile/package-lock.json), TypeScript and Expo SDK 54 | Clean install, five tests, type check and both Hermes exports passed. No signed APK, IPA or store release. |

## What remains open

- The [web directory](../src/main/webapp/voltpilot/map.js) tries state snapshots then AFDC. It uses Leaflet and OpenStreetMap. Verify map tiles, filters and routes independently. Neither public listings nor local slots establish live occupancy.
- The [web pages](../src/main/webapp) include dashboard scripts, preview, profile, chatbot, slot search, payment and history views outside the HTTP assertions. BookingHistory reads payment history. There is no verified reservation or payment processing flow.
- ViewInformation.jsp reads a password session attribute that UserLoginController does not set. Verify profile fields with a synthetic account and use an authenticated ID lookup before relying on them. Never add a plaintext password to session state.
- The [schema](../database/schema.sql) separates users, admin, slots and payments. Account passwords still use plaintext comparisons. Keep private pending password migration and security review.
- The [workflow](../.github/workflows/voltpilot.yml) defines pull request and manual checks. Hosted execution requires a run URL and matching commit before recording a pass.
- Automatic cross-state discovery, cost and range estimates, secure mobile accounts, reservation concurrency and the Ohio pilot are future work. See [roadmap](../ROADMAP.md) and [manual checks](MANUAL.md).

## Repeat the run

Follow [local prerequisites](../LOCAL.md) and [mobile setup](../mobile/README.md)
on Linux with GNU sha256sum. Start from a clean checkout. The script replaces
generated Maven output and mobile dependencies. Run from the project root.

```bash
docker pull mysql:8.4
set -o pipefail
bash scripts/evidence.sh 2>&1 | tee "$(mktemp)"
```

The first recorded run used cached Maven dependencies in offline mode.
Trailing whitespace was trimmed. Maven warned about platform encoding and
npm reported deprecated dependencies and an esbuild install-script warning.
This run did not include a vulnerability audit. The script stops at the
first failure. Preserve failures and identify any later checks as unrun.
Review the temporary log for secrets and personal data before copying it to
a unique dated filename under docs/evidence. Keep older runs intact. Link
the new result from the [daily journal](DAILY.md).

## VOL-2 follow-up

[Directory loader](../mobile/directory.ts) and [regression tests](../mobile/driver.test.ts)
cover timeout, HTTP 429, malformed payloads, mismatched state, unusable rows,
network failure, late responses and valid empty results. See the
[13-test run and export hashes](evidence/20261220-VOL-2.log).
[iOS M1–M6](VOL-13-80c03cf/README.md) subsequently covered simulated network loss, live recovery, search, bookmarks, native Maps and charging estimates.

## Vehicle profile and regional inlets

See [vehicle logic](../mobile/vehicle.ts), [18-test run](evidence/20261220-vehicle.log) and [native checks M7–M9](MANUAL.md). The process restart test uses a file adapter.

## iOS follow-up and remaining coverage

Earlier iOS runs on VoltPilot-Test (iOS 26.5) covered [vehicle checks M7–M11](VOL-13-80c03cf/README.md),
[simulated Find failures M12–M13](VOL-43/README.md), [driver details M14–M17](VOL-62/README.md)
and [station access M18–M19](VOL-16/README.md). Android device coverage remains open.
The [hybrid run](evidence/hybrid/README.md) covers iOS city search, Saved map and Near me.
The full [M20 matrix](MANUAL.md#m20-city-and-state-search) remains open.
