"""Exercise a freshly built WAR with temporary loopback Tomcat and MySQL."""
import http.client
import os
from pathlib import Path
import re
import secrets
import shutil
import socket
import subprocess
import tempfile
import time
from urllib.parse import urlencode


def docker(*args, data=None):
    return subprocess.check_output(["docker", *args], input=data, text=True).strip()


def check(ok, label):
    if not ok:
        raise RuntimeError(label)


def exercise(port):
    cookie = ""

    def request(path, expected=200, contains="", **fields):
        nonlocal cookie
        conn = http.client.HTTPConnection("127.0.0.1", port, timeout=30)
        try:
            conn.request("POST" if fields else "GET", "/app/" + path,
                         urlencode(fields) if fields else None,
                         {"Cookie": cookie, "Content-Type": "application/x-www-form-urlencoded"})
            res = conn.getresponse()
            body = res.read().decode()
            cookie = res.getheader("Set-Cookie", cookie).split(";")[0]
            value = res.getheader("Location", "") if expected == 302 else body
            check(res.status == expected and contains in value,
                  f"{path} returned {res.status}, expected {expected} with {contains}")
            return body
        finally:
            conn.close()

    def anonymous():
        request("UserHome.jsp", 302, "UserLogin.jsp")
        request("AdminHome.jsp", 302, "AdminLogin.jsp")
        request("ManageSlots.jsp", 302, "AdminLogin.jsp")
        request("ManageSlotsController", 403, action="add")

    anonymous()
    driver = dict(email="driver@example.invalid", password=secrets.token_hex(12))
    request("UserRegistrationController", 200, "Registration Successful", **driver,
            name="Test Driver", address="Test Road", mobile_no="0000000000",
            vehicle_no="TEST01", vehicle_name="Test EV", vehicle_owner_name="Test Driver")
    request("UserLoginController", 200, "Invalid Login", email=driver["email"], password="wrong")
    anonymous()
    request("UserLoginController", 200, "Login Successfully", **driver)
    request("UserHome.jsp", 200, "VoltPilot | Driver")
    request("AdminHome.jsp", 302, "AdminLogin.jsp")
    request("ManageSlots.jsp", 302, "AdminLogin.jsp")
    request("ManageSlotsController", 403, action="add")
    print("PASS registration, invalid and valid driver login, dashboard and slot permissions")
    request("LogoutController", 302, "UserLogin.jsp")
    anonymous()
    operator = dict(email="operator@example.invalid", password=admin_password)
    request("AdminLoginController", 200, "Admin Login Successful", **operator)
    request("AdminHome.jsp", 200, "VoltPilot | Operator")
    request("UserHome.jsp", 302, "UserLogin.jsp")
    request("ManageSlotsController", 405)
    request("ManageSlotsController", 200, "Slot Added Successfully", action="add",
            slotname="TestPort", slotaddress="Test Road", slotarea="Test Area",
            city="Test City", state="OH", country="US")
    page = request("ManageSlots.jsp", 200, "TestPort")
    slot_id = re.search(r'name="id" value="(\d+)"', page).group(1)
    request("ManageSlotsController", 200, "Slot Deleted Successfully", action="delete", id=slot_id)
    check("TestPort" not in request("ManageSlots.jsp"), "Slot still listed")
    request("UserLoginController", 200, "Login Successfully", **driver)
    request("AdminHome.jsp", 302, "AdminLogin.jsp")
    request("ManageSlotsController", 403, action="delete", id=slot_id)
    request("AdminLoginController", 200, "Admin Login Successful", **operator)
    request("UserHome.jsp", 302, "UserLogin.jsp")
    request("LogoutController", 302, "UserLogin.jsp")
    anonymous()
    print("PASS operator login, slot add/list/delete, role switching and both logouts")


def tomcat(base, dbport, password):
    home = Path(os.environ["CATALINA_HOME"]).resolve()
    check("Apache Tomcat/9." in subprocess.check_output(
        [home / "bin/version.sh"], text=True), "Tomcat 9 required")
    for directory in ["webapps", "temp", "logs", "work"]:
        (base / directory).mkdir()
    shutil.copytree(home / "conf", base / "conf")
    shutil.copy("target/SMEVCS-1.0.war", base / "webapps/app.war")
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        port = sock.getsockname()[1]
    (base / "conf/server.xml").write_text(f'''
    <Server port="-1"><Service name="Catalina">
      <Connector address="127.0.0.1" port="{port}" protocol="HTTP/1.1"/>
      <Engine name="Catalina" defaultHost="localhost">
        <Host name="localhost" appBase="webapps" autoDeploy="false"/>
      </Engine>
    </Service></Server>''')
    env = dict(os.environ, CATALINA_BASE=str(base), SMEVCS_DB_USER="vp_test",
               SMEVCS_DB_PASSWORD=password,
               SMEVCS_DB_URL=f"jdbc:mysql://127.0.0.1:{dbport}/SMEVCS")
    with (base / "server.log").open("w") as log:
        server = subprocess.Popen([home / "bin/catalina.sh", "run"], env=env,
                                  stdout=log, stderr=subprocess.STDOUT)
        try:
            for _ in range(120):
                check(server.poll() is None, "Tomcat exited")
                with socket.socket() as sock:
                    if sock.connect_ex(("127.0.0.1", port)) == 0:
                        break
                time.sleep(.5)
            exercise(port)
        finally:
            server.terminate()
            server.wait(timeout=30)


if __name__ == "__main__":
    admin_password = secrets.token_hex(16)
    password = secrets.token_hex(16)
    db = docker("run", "-d", "--tmpfs", "/var/lib/mysql", "-p", "127.0.0.1::3306",
                "-e", "MYSQL_RANDOM_ROOT_PASSWORD=yes", "-e", "MYSQL_USER=vp_test",
                "-e", "MYSQL_PASSWORD=" + password, "-e", "MYSQL_DATABASE=SMEVCS", "mysql:8.4")
    try:
        port = docker("port", db, "3306/tcp").split(":")[-1]
        for _ in range(120):
            if subprocess.call(["docker", "exec", db, "mysqladmin", "ping", "-h127.0.0.1"],
                               stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL) == 0:
                break
            time.sleep(1)
        schema = Path("database/schema.sql").read_text().replace(
            "CREATE DATABASE SMEVCS;", "CREATE DATABASE IF NOT EXISTS SMEVCS;")
        print(docker("exec", "-i", db, "sh", "-c",
                     'MYSQL_PWD="$MYSQL_PASSWORD" mysql -u "$MYSQL_USER" -N',
                     data=schema + f"\nINSERT INTO admin(email,password) VALUES "
                     f"('operator@example.invalid','{admin_password}'); SELECT VERSION();"))
        with tempfile.TemporaryDirectory() as tmp:
            tomcat(Path(tmp), port, password)
    finally:
        docker("rm", "-fv", db)
