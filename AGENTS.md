# SMEVCS / VoltPilot

This personal project combines a Java charging station app with a US station finder and an overnight energy simulator. Keep this work in Vaibhav2040/SMEVCS and use the feature/voltpilot branch as the baseline. Do not connect employer workspaces or post data externally. Leave main for reviewed changes.

## Start here

- Read VOLTPILOT.md and ROADMAP.md. Use the Maven source tree. The legacy WAR is stale.
- Run node tests/test-voltpilot.cjs from the repository root. It exercises the tariff example and 500 seeded scenarios.
- Preview without a database by running python3 -m http.server 8081 --bind 127.0.0.1 --directory src/main/webapp/voltpilot and opening /preview.html. Only serve that static subdirectory.
- For full integration use JDK 11, Maven, Tomcat 9 (javax.servlet), MySQL and database/schema.sql in an empty development database. Run mvn clean package. Do not commit secrets, compiled output, account records or local database dumps.
- Driver and operator pages use session checks in UserHome.jsp and AdminHome.jsp. Shared dashboard code is in voltpilot/dash.js and product.css. The other account pages use shell.css. Preserve controller routes and form parameter names.
- The public station directory is independent of local slots. It has no live occupancy. Simulation is illustrative, with no physical charger controls. Report assumptions and distinguish tests from real deployments.

- After every mobile build check iOS Simulator per mobile/README.md and record changed flows per docs/MANUAL.md. Report blocked checks separately from exports.
