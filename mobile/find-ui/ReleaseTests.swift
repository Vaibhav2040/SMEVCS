import XCTest

// Run only on the dedicated test phone with synthetic location enabled.
@MainActor final class ReleaseTests: XCTestCase {
    let app = XCUIApplication(bundleIdentifier: "com.smevcs.voltpilot")

    override func setUpWithError() throws {
        continueAfterFailure = false
    }

    func capture(_ name: String) {
        let attachment = XCTAttachment(screenshot: app.screenshot())
        attachment.name = name
        attachment.lifetime = .keepAlways
        add(attachment)
    }

    func tap(_ name: String, timeout: TimeInterval = 8) {
        let button = app.buttons[name].firstMatch
        XCTAssertTrue(button.waitForExistence(timeout: timeout), name)
        button.tap()
    }

    func demo() {
        app.launch()
        if app.buttons["Explore demo"].waitForExistence(timeout: 3) {
            tap("Explore demo")
        }
        tap("Samples")
        XCTAssertTrue(app.staticTexts["River Walk"].waitForExistence(timeout: 5))
    }

    func testMapAndSaved() {
        demo()
        XCTAssertFalse(app.buttons["Near me"].exists)
        tap("Map")
        XCTAssertTrue(app.buttons["Fit all"].waitForExistence(timeout: 6))
        sleep(2)
        capture("sample-map")
        tap("List")
        let field = app.textFields["Search stations"]
        field.tap()
        field.typeText("Columbus OH\n")
        XCTAssertTrue(app.staticTexts["1 match · No live availability"].waitForExistence(timeout: 3))
        let created = !app.buttons["Remove saved"].exists
        if created { tap("Save") }
        XCTAssertTrue(app.buttons["Remove saved"].waitForExistence(timeout: 4))
        tap("Saved")
        XCTAssertTrue(app.buttons["Saved map"].waitForExistence(timeout: 5))
        XCTAssertTrue(app.buttons["Saved"].isSelected)
        let search = app.textFields["Search stations"]
        search.tap()
        search.typeText("Columbus   OH\n")
        XCTAssertTrue(app.staticTexts["River Walk"].waitForExistence(timeout: 5))
        capture("saved-list")
        tap("Saved map")
        XCTAssertTrue(app.buttons["Fit all"].waitForExistence(timeout: 5))
        sleep(2)
        capture("saved-map")
        let map = app.maps.firstMatch
        if map.exists {
            map.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap()
            XCTAssertTrue(app.staticTexts["River Walk"].waitForExistence(timeout: 4))
            capture("saved-detail")
        }
        tap("List")
        XCTAssertTrue(app.buttons["Saved"].isSelected)
        if created {
            tap("Remove saved")
            XCTAssertTrue(app.staticTexts["River Walk"].waitForNonExistence(timeout: 4))
        }
    }

    func testNearMe() {
        demo()
        tap("Load AFDC")
        tap("Near me", timeout: 25)
        let distance = app.staticTexts.matching(NSPredicate(format: "label CONTAINS %@", "mi · straight line")).firstMatch
        XCTAssertTrue(distance.waitForExistence(timeout: 18))
        capture("nearby")
        tap("Clear location")
        XCTAssertTrue(distance.waitForNonExistence(timeout: 4))
        tap("Near me")
        XCTAssertTrue(distance.waitForExistence(timeout: 18))
        XCUIDevice.shared.press(.home)
        sleep(2)
        app.activate()
        XCTAssertTrue(distance.waitForNonExistence(timeout: 4))
        tap("Near me")
        XCTAssertTrue(distance.waitForExistence(timeout: 18))
        tap("Map")
        XCTAssertTrue(app.buttons["Near me"].waitForExistence(timeout: 5))
        sleep(2)
        capture("public-map")
        let map = app.maps.firstMatch
        XCTAssertTrue(map.exists)
        for label in ["List", "Fit all"] {
            let button = app.buttons[label]
            XCTAssertTrue(button.isHittable)
            XCTAssertFalse(map.frame.intersects(button.frame))
        }
        map.pinch(withScale: 2.5, velocity: 2)
        sleep(2)
        capture("zoomed")
        tap("Fit all")
        XCTAssertTrue(app.buttons["List"].isHittable)
    }

    func testKeyboardNavigation() {
        demo()
        let field = app.textFields["Search stations"]
        field.tap()
        field.typeText("Columbus OH")
        XCTAssertTrue(app.keyboards.firstMatch.waitForExistence(timeout: 4))
        XCTAssertTrue(app.buttons["Saved"].isHittable)
        capture("keyboard-open")
        tap("Saved")
        XCTAssertTrue(app.buttons["Saved map"].waitForExistence(timeout: 4))
        XCTAssertTrue(app.keyboards.firstMatch.waitForNonExistence(timeout: 4))
        XCTAssertTrue(app.buttons["Saved"].isSelected)
        tap("Home")
        XCTAssertTrue(app.staticTexts["3 matches · No live availability"].waitForExistence(timeout: 4))
        capture("keyboard-dismissed")
    }

    func testLocationExpiry() {
        demo()
        tap("Load AFDC")
        tap("Near me", timeout: 25)
        let distance = app.staticTexts.matching(NSPredicate(format: "label CONTAINS %@", "mi · straight line")).firstMatch
        XCTAssertTrue(distance.waitForExistence(timeout: 18))
        let start = ProcessInfo.processInfo.systemUptime
        capture("expiry-start")
        // Observe the production timeout without changing the clock or app state.
        for target in [60, 120, 180, 240, 295] {
            let delay = Double(target) - (ProcessInfo.processInfo.systemUptime - start)
            if delay > 0 { Thread.sleep(forTimeInterval: delay) }
            XCTAssertEqual(app.state, .runningForeground)
            XCTAssertTrue(distance.exists)
            XCTAssertTrue(app.buttons["Clear location"].exists)
            print("Location still visible at \(target)s")
        }
        capture("expiry-before")
        XCTAssertTrue(distance.waitForNonExistence(timeout: 12))
        let elapsed = ProcessInfo.processInfo.systemUptime - start
        print("Location cleared after \(elapsed)s from first observed distance")
        XCTAssertEqual(app.state, .runningForeground)
        XCTAssertTrue(app.buttons["Near me"].exists)
        XCTAssertTrue(app.staticTexts["AFDC · OH · public stations"].exists)
        XCTAssertFalse(app.buttons["Clear location"].exists)
        capture("expiry-after")
    }
}
