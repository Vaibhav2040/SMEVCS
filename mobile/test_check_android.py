import unittest
from unittest.mock import Mock

from check_android import inspect_screen, PACKAGE, QUERIES


def screen(tab, query):
    messages = (["0 matches · No live availability", "No stations here. Try Home or clear filters."]
                if query == "Columbus IN" else
                ["1 match · No live availability", "River Walk", "OFFLINE SAMPLE  /  DC FAST"])
    nodes = "".join(f'<node package="{PACKAGE}" text="{text}"/>' for text in messages)
    return f"""<hierarchy>
    <node package="{PACKAGE}" content-desc="{tab}" selected="true"/>
    <node package="{PACKAGE}" class="android.widget.EditText" text="{query}"/>
    {nodes}</hierarchy>UI hierarchy dumped to /dev/tty"""


class Screens(unittest.TestCase):
    def check(self, xml, tab="Home", query=QUERIES[0]):
        run = Mock(side_effect=["VoltPilot-Test\nOK", "35", xml])
        result = inspect_screen("emulator-5554", tab, query, run)
        self.assertEqual(result["screen"], "PASS")

    def test_queries(self):
        for tab in ("Home", "Saved"):
            for query in QUERIES:
                with self.subTest(tab=tab, query=query):
                    self.check(screen(tab, query), tab, query)

    def test_reject_mismatches(self):
        original = screen("Home", QUERIES[0])
        for key in (PACKAGE, "Home", "Columbus OH", "1 match", "River Walk", "OFFLINE SAMPLE"):
            with self.subTest(key=key), self.assertRaises(ValueError):
                self.check(original.replace(key, "other"))

    def test_device_guard(self):
        run = Mock(return_value="Other\nOK")
        for serial in ("physical", "emulator-5554"):
            with self.assertRaises(ValueError):
                inspect_screen(serial, "Home", QUERIES[0], run)
        run.assert_called_once_with("emu", "avd", "name")
