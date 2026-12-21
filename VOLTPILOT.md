# VoltPilot in SMEVCS

The User and Admin dashboards now link to a static planning tool under src/main/webapp/voltpilot. Use the existing Tomcat application context followed by /voltpilot/index.html#stations for the directory. Build a fresh WAR with mvn clean package. The old checked-in WAR does not contain this feature.

For an independent preview from the repo root run python3 -m http.server 8081 --directory src/main/webapp/voltpilot and visit http://localhost:8081/. Never serve the entire repository.

Run node tests/test-voltpilot.cjs for a tariff regression and 500 deterministic scenarios. No npm install is needed.

## Data and limits

The map uses Leaflet 1.9.4, OpenStreetMap tiles and the US Alternative Fuels Data Center via developer.nlr.gov. The default browser request uses the shared rate-limited DEMO_KEY per state. Do not embed a private API key. For local snapshots run python3 scripts/stations.py /path/to/afdc.json from the repo root before packaging. Supply a public US electric station JSON export from https://developer.nlr.gov/docs/transportation/alt-fuel-stations-v1/all/ filtered by access=public, status=E, country=US and fuel_type=ELEC. Update the snapshot periodically. Directions open Google Maps. Station records are not live port status. Check tile usage policy before scaling.

Simulation uses hourly integer min-cost flow in tenths of a kWh. It maximizes total delivery first and minimizes energy charges second. Equal sharing is an immediate-start benchmark. No booking, payment, charger control or database record is modified. These pages use no account information. Scenario edits reset on reload.

## Project evidence

See [verification register](docs/VERIFICATION.md), [daily journal](docs/DAILY.md) and [manual checks](docs/MANUAL.md).
