import XCTest
@MainActor final class DeniedTests: XCTestCase {
    func testDeniedStillSearches() {
        continueAfterFailure = false
        let app = XCUIApplication(bundleIdentifier: "com.smevcs.voltpilot")
        app.launch()
        XCTAssertTrue(app.buttons["Load AFDC"].waitForExistence(timeout: 6))
        app.buttons["Load AFDC"].tap()
        XCTAssertTrue(app.buttons["Near me"].waitForExistence(timeout: 25))
        app.buttons["Near me"].tap()
        XCTAssertTrue(app.alerts["Near me unavailable"].waitForExistence(timeout: 6))
        let image = XCTAttachment(screenshot: app.screenshot())
        image.name = "denied"
        image.lifetime = .keepAlways
        add(image)
        app.alerts.firstMatch.buttons.firstMatch.tap()
        app.buttons["Samples"].tap()
        let search = app.textFields["Search stations"]
        search.tap()
        search.typeText("Columbus, OH\n")
        XCTAssertTrue(app.staticTexts["River Walk"].waitForExistence(timeout: 5))
        XCTAssertTrue(app.staticTexts["1 match · No live availability"].exists)
    }
}
