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
