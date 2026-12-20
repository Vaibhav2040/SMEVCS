# Local VoltPilot development

For the standalone driver app see [mobile setup](mobile/README.md).
For the web app use a Linux shell, Node 22, Python 3.10+, JDK 11,
Maven 3.9, Docker Engine and a clean binary distribution of Apache Tomcat
9 (javax.servlet). Set JAVA_HOME and CATALINA_HOME to the extracted JDK
and Tomcat directories. Use synthetic accounts only. The prototype still
stores plaintext account passwords and must stay private.

## Repeatable checks

From the repository root with Docker running locally, run

```sh
node tests/test-voltpilot.cjs
mvn clean package
python3 tests/integration.py
```

The integration script runs target/SMEVCS-1.0.war in a temporary Tomcat
base. It starts mysql:8.4 with a memory-backed data directory, generated
credentials and a random loopback port. It initializes database/schema.sql
in the container's empty SMEVCS database and inserts one synthetic operator.
It overrides any inherited SMEVCS database settings. It tests registration,
login, role restrictions, slot creation/listing/deletion and logout over
HTTP, then stops Tomcat and removes the container. No persistent MySQL
server is required. The GitHub workflow runs on pull requests or manual
dispatch and includes the mobile checks.

## Optional interactive web setup

Use a separate disposable local MySQL 8.4 instance with no existing
SMEVCS database. As its local administrator run
`mysql -u root -p < database/schema.sql`. Create a dedicated local app
user with a randomly generated password using MySQL's interactive client.
For example, run these statements and store the generated value privately.

```sql
CREATE USER 'vp_local'@'localhost' IDENTIFIED BY RANDOM PASSWORD;
GRANT SELECT, INSERT, DELETE ON SMEVCS.* TO 'vp_local'@'localhost';
```

In Bash, set the following variables in the process launching Tomcat.
All three are required. Keep passwords out of JDBC URLs, files and shell history.

```bash
export SMEVCS_DB_URL='jdbc:mysql://127.0.0.1:3306/SMEVCS'
export SMEVCS_DB_USER=vp_local
read -rs -p 'Local database password: ' SMEVCS_DB_PASSWORD
export SMEVCS_DB_PASSWORD
```

Use the freshly built target/SMEVCS-1.0.war in a clean, loopback-only
Tomcat 9 development instance. The default context for this filename is
/SMEVCS-1.0/ and the welcome page is UserLogin.jsp. Register a synthetic
driver. There is no default operator account. Use the automated checks
above for operator coverage. Never use the stale repository-root WAR.
