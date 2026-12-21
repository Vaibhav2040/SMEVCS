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

## Vehicle profile follow-up · pending on both platforms

| ID | Action | Expected evidence |
|---|---|---|
| M7 | Bookmark a sample. Save 75 kWh, AC 7.2 kW, blank DC, Type 1. Force quit and reopen. | EV retains fields and Charge time starts at 75 kWh. |
| M8 | Try zero AC, then edit to 82 kWh, AC 11 kW, DC 150 kW, CCS2. Save and restart. | Invalid save blocked. Updated fields persist. Generic CCS on an AFDC listing stays uncertain. |
| M9 | Cancel removal, then confirm removal and restart. | Cancellation retains the profile. Confirmed removal clears it and leaves the bookmark accessible. |
