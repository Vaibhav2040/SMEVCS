"""Run with Python Playwright and Chromium against the static VoltPilot directory."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

url = "http://127.0.0.1:8081/welcome.html"
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=os.getenv("CHROMIUM", "chromium"),
                                         args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="reduce")
    page.set_default_timeout(30000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(url)
    energy = page.locator("#energy")
    assert energy.get_attribute("aria-label") == "Play charging animation"
    for width, height in [(390, 844), (1280, 800), (320, 640), (768, 1024), (844, 390)]:
        page.set_viewport_size(dict(width=width, height=height))
        assert page.locator("figure img").evaluate("img => img.naturalWidth") == 1536
        for control in page.locator("a,button").all():
            control.click(trial=True)
    energy.click()
    assert page.locator("figure path").evaluate("p=>getComputedStyle(p).animationPlayState") == "running"
    energy.click()
    assert page.locator("figure path").evaluate("p=>getComputedStyle(p).animationPlayState") == "paused"
    page.locator("aside a").click()
    page.wait_for_selector("footer")
    print("PASS photographic welcome, playback and 3D entry")
    motion = page.locator("#motion")
    assert motion.get_attribute("aria-label") == "Play motion"
    for width, height in [(1280, 800), (390, 844), (320, 640), (768, 1024), (844, 390)]:
        page.set_viewport_size(dict(width=width, height=height))
        page.wait_for_timeout(400)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        for link in page.locator("a,button").all():
            link.click(trial=True)
        if os.getenv("PROOF"):
            page.screenshot(path=Path(os.environ["PROOF"]) / f"welcome-{width}.png", full_page=True)
        print("PASS layout and controls", width, height)
    page.set_viewport_size(dict(width=1280, height=800))
    page.wait_for_timeout(500)
    canvas = page.locator("canvas")
    rear = page.screenshot()
    assert rear == page.screenshot()
    page.locator('[aria-label="Side view"]').click()
    page.wait_for_timeout(500)
    assert rear != page.screenshot()
    page.mouse.move(900, 530)
    page.mouse.down()
    page.mouse.move(810, 530)
    page.mouse.up()
    assert page.locator('[aria-pressed="true"]').count() == 0
    motion.click()
    before = page.screenshot()
    page.wait_for_timeout(500)
    assert before != page.screenshot()
    motion.click()
    assert motion.get_attribute("aria-label") == "Play motion"
    assert page.locator(".start").get_attribute("href") == "index.html#sim"
    assert page.locator('a[href="index.html#stations"]').count() == 2
    print("PASS reduced motion, camera, drag, playback, link targets")
    page.add_init_script("HTMLCanvasElement.prototype.getContext = () => null")
    page.reload()
    assert page.locator("img").evaluate("img => img.naturalWidth") > 0
    assert page.locator("img").is_visible() and motion.is_hidden()
    assert not errors, errors
    print("PASS static fallback")
