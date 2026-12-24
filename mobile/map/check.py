"""From mobile, run python3 map/check.py with Chromium and Playwright."""
import subprocess
from playwright.sync_api import sync_playwright

script = """
import {mapDocument} from './map/document'
import {samples} from './driver'
console.log(mapDocument([...samples, samples[0]]))
"""
html = subprocess.check_output(["node_modules/.bin/tsx", "-e", script], text=True)
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path="/usr/bin/chromium")
    page = b.new_page(viewport={"width": 390, "height": 460})
    page.set_default_timeout(4000)
    requests = []
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.route("**/*", lambda route: (requests.append(route.request.url), route.abort()))
    page.evaluate("window.ReactNativeWebView={postMessage: s=>window.result=JSON.parse(s)}")
    page.set_content(html)
    assert not errors, errors
    assert page.locator(".pin").count() == 3
    for pin in page.locator(".pin").all():
        pin.click(trial=True)
    page.locator(".group").click()
    assert page.evaluate("window.result") == [0, 3]
    page.locator(".sample").first.click()
    assert page.evaluate("window.result") == [1]
    page.locator(".leaflet-control-zoom-in").click()
    page.wait_for_timeout(500)
    page.locator("#fit").click()
    assert not requests
    page.locator("#roads").click()
    page.wait_for_selector("#note")
    assert requests and all(r.startswith("https://tile.openstreetmap.org/") for r in requests)
    page.locator("#roads").click()
    assert page.locator("#note").is_hidden()
    assert not errors, errors
    print("PASS offline pins, grouped and single selection, zoom/reset, simulated tile failure and return")
