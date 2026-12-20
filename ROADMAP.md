# VoltPilot development roadmap

## Current baseline
The March project recovery includes a MySQL schema without seeded admin credentials and a login welcome route. The driver and operator dashboards, station finder, simulator and research brief share the Maven web application. The static preview omits authentication and management actions.

## 1. Reproducible local development
- Replace existing hard-coded database settings with environment configuration and document setup without secrets.
- Build the WAR with Maven and test it in Tomcat 9 against an isolated MySQL instance. Verify registration, login, dashboard permissions, slot management and logout. Previous checks used embedded Tomcat and H2 with a temporary database adapter.
- Add automated packaging and scheduler tests to CI. Keep this prototype private until account handling and credentials have been reviewed.

## 2. Real reservations
- Separate bookings from recorded payments. Store station, port, start, end and cancellation state.
- Verify that simultaneous requests cannot reserve the same port during overlapping times. Include timezone and cancellation tests.
- Add operator utilization summaries based on authorized local records.

## 3. Ohio pilot
- Validate with willing property managers using anonymized data. Compare missed departures, worst shortfall, peak kW and cost per delivered kWh.
- Compare the scheduler against immediate equal sharing. Measure forecast error before introducing predictive scheduling. Keep real hardware control out of the simulator.
