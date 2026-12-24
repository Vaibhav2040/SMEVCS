"""Read the current M20 screen on the dedicated personal emulator."""
import argparse
import json
import re
import shutil
import subprocess
import sys
import xml.etree.ElementTree as ET

PACKAGE = "com.smevcs.voltpilot"
AVD = "VoltPilot-Test"
QUERIES = ("Columbus OH", "Columbus, OH", "Columbus   OH", "Columbus IN")


def verify(xml, tab, query):
    nodes = [n for n in ET.fromstring(xml).iter("node")
             if n.get("package") == PACKAGE and n.get("visible-to-user") != "false"]
    labels = {n.get(k, "") for n in nodes for k in ("text", "content-desc")}
    if not any(n.get("selected") == "true" and tab in
               (n.get("text"), n.get("content-desc")) for n in nodes):
        raise ValueError("selected tab missing")
    if not any(n.get("class") == "android.widget.EditText" and
               n.get("text") == query for n in nodes):
        raise ValueError("search input mismatch")
    if query == "Columbus IN":
        expected = {"0 matches · No live availability",
                    "No stations here. Try Find or clear filters."}
        if "River Walk" in labels:
            raise ValueError("unexpected River Walk result")
    else:
        expected = {"1 match · No live availability", "River Walk"}
        if not any(label.startswith("OFFLINE SAMPLE") for label in labels):
            raise ValueError("offline sample badge missing")
    if not expected <= labels:
        raise ValueError("result mismatch or card outside visible area")


def inspect_screen(serial, tab, query, run):
    if not re.fullmatch(r"emulator-[0-9]+", serial):
        raise ValueError("specify an emulator serial")
    if run("emu", "avd", "name").splitlines()[:1] != [AVD]:
        raise ValueError("expected the dedicated VoltPilot-Test emulator")
    sdk = run("shell", "getprop", "ro.build.version.sdk").strip()
    if not sdk.isdigit():
        raise ValueError("unknown Android API level")
    dump = run("shell", "-tt", "uiautomator", "dump", "/dev/tty")
    start, end = dump.index("<hierarchy"), dump.index("</hierarchy>")
    verify(dump[start:end + len("</hierarchy>")], tab, query)
    return {"avd": AVD, "api": sdk, "tab": tab, "query": query, "screen": "PASS"}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("serial")
    parser.add_argument("tab", choices=["Find", "Saved"])
    parser.add_argument("query", choices=QUERIES)
    args = parser.parse_args()
    if not shutil.which("adb"):
        print("Android BLOCKED — adb unavailable")
        return 2

    def run(*command):
        return subprocess.check_output(["adb", "-s", args.serial, *command],
                                       stderr=subprocess.DEVNULL, timeout=20,
                                       encoding="utf-8")

    try:
        print(json.dumps(inspect_screen(args.serial, args.tab, args.query, run)))
    except (subprocess.SubprocessError, OSError, ET.ParseError, ValueError) as error:
        print("Android screen unverified:", type(error).__name__)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
