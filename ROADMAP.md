# VoltPilot development roadmap

See the [driver product requirements](docs/PRD.md) and [charging network research](docs/PARTNER_RESEARCH.md) for the proposed pilot and its evidence requirements.

## Current baseline
The March project recovery includes a MySQL schema without seeded admin credentials and a login welcome route. The driver and operator dashboards, station finder, simulator and research brief share the Maven web application. The static preview omits authentication and management actions.

## 1. Reproducible local development
- [Local setup and verification](LOCAL.md) cover environment configuration and fresh Maven packaging.
- Run the isolated Tomcat 9 and MySQL integration check for registration, login, dashboard permissions, slot management and logout.
- Pull request checks cover the scheduler, WAR, integration flows and mobile app. Keep this prototype private pending account and credential review.

## 2. Real reservations
- Separate bookings from recorded payments. Store station, port, start, end and cancellation state.
- Verify that simultaneous requests cannot reserve the same port during overlapping times. Include timezone and cancellation tests.
- Add operator utilization summaries based on authorized local records.

## 3. Ohio pilot
- Validate with willing property managers using anonymized data. Compare missed departures, worst shortfall, peak kW and cost per delivered kWh.
- Compare the scheduler against immediate equal sharing. Measure forecast error before introducing predictive scheduling. Keep real hardware control out of the simulator.

## Applied ML and engineering practice

Start with [ML-01 and the hands-on skill sequence](ml/README.md).
Evaluate charging time before exploring station ranking, demand and occupancy
forecasting, route energy, costs, fault detection and battery health.
Define a baseline, data requirements, failure modes and a measurable driver
benefit for each. Station listings alone cannot establish availability.
Keep synthetic experiments separate from driver-facing predictions.
