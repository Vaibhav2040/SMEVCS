import XCTest

@MainActor final class FindTests: XCTestCase {
    let app = XCUIApplication(bundleIdentifier: "com.smevcs.voltpilot.findtests")
    let directions = "Directions ↗"

    func capture(_ name: String) {
        let image = XCTAttachment(screenshot: app.screenshot())
        image.name = name
        image.lifetime = .keepAlways
        add(image)
    }

    func selectState(_ code: String) {
        let field = app.textFields["US state code"]
        field.coordinate(withNormalizedOffset: CGVector(dx: 0.85, dy: 0.5)).tap()
        let delete = XCUIKeyboardKey.delete.rawValue
        field.typeText(delete + delete)
        XCTAssertEqual(field.value as? String, "State")
        for character in code { field.typeText(String(character)) }
        XCTAssertEqual(field.value as? String, code)
        XCTAssertTrue(app.staticTexts["Load AFDC to search this state"].exists)
        XCTAssertTrue(app.staticTexts["0 matches · No live availability"].exists)
        XCTAssertFalse(app.buttons[directions].exists)
    }

    func listing(_ state: String, _ name: String) {
        XCTAssertTrue(app.staticTexts["AFDC · \(state) · public stations"].waitForExistence(timeout: 5))
        XCTAssertTrue(app.staticTexts[name].exists)
        XCTAssertTrue(app.staticTexts["1 match · No live availability"].exists)
        XCTAssertTrue(app.buttons[directions].isHittable)
        XCTAssertFalse(app.staticTexts["River Walk"].exists)
    }

    func fallback(_ state: String, timeout: TimeInterval = 5) {
        let message = "AFDC unavailable for \(state) · Offline samples · fictional Ohio locations"
        XCTAssertTrue(app.staticTexts[message].waitForExistence(timeout: timeout))
        XCTAssertTrue(app.buttons["Retry AFDC"].exists)
        XCTAssertTrue(app.staticTexts["3 matches · No live availability"].exists)
        for name in ["River Walk", "Lakeside Library", "Market Square"] {
            XCTAssertTrue(app.staticTexts[name].exists)
        }
        XCTAssertFalse(app.buttons[directions].exists)
    }

    func testFailureAndRetry() {
        continueAfterFailure = false
        app.launch()
        XCTAssertTrue(app.buttons["Load AFDC"].waitForExistence(timeout: 12))
        app.buttons["Load AFDC"].tap()
        listing("OH", "Ohio First")
        capture("initial")
        selectState("PA")
        XCTAssertFalse(app.staticTexts["Ohio First"].exists)
        capture("cleared")
        app.buttons["Load AFDC"].tap()
        fallback("PA")
        XCTAssertFalse(app.staticTexts["Ohio First"].exists)
        capture("failure")
        app.buttons["Retry AFDC"].tap()
        listing("PA", "Pennsylvania Retry")
        XCTAssertFalse(app.staticTexts["Ohio First"].exists)
        capture("retry")
    }

    func testLateResponseAfterTimeout() {
        continueAfterFailure = false
        app.launch()
        XCTAssertTrue(app.buttons["Load AFDC"].waitForExistence(timeout: 12))
        app.buttons["Load AFDC"].tap()
        listing("OH", "Ohio First")
        selectState("IN")
        app.buttons["Load AFDC"].tap()
        XCTAssertTrue(app.staticTexts["Loading AFDC · IN"].waitForExistence(timeout: 5))
        XCTAssertFalse(app.staticTexts["Ohio First"].exists)
        XCTAssertFalse(app.buttons[directions].exists)
        capture("loading")
        fallback("IN", timeout: 25)
        capture("timeout")
        selectState("OH")
        app.buttons["Load AFDC"].tap()
        listing("OH", "Ohio Return")
        // Observe well beyond the fixture's delayed resolution.
        let stale = app.staticTexts["Late Indiana"]
        XCTAssertFalse(stale.waitForExistence(timeout: 2))
        listing("OH", "Ohio Return")
        capture("latest")
    }
}
