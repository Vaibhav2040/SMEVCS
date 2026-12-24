# VoltPilot driver for iOS and Android

Use Node 22.14+ and npm from this directory. No account or backend is required.

```sh
npm ci
npm test
npm run typecheck
npm run bundle
npm start
```

The bundle command exports both Hermes bundles under ignored dist/. It does
not sign or publish apps. Use an Expo Go client compatible with SDK 54
on the same network, or press a for an Android emulator or i for the iOS
simulator on macOS. If your device only offers newer Expo Go versions,
use a compatible simulator client or a local native build with Android
Studio or Xcode and the Expo CLI (npx expo run:android or run:ios).

## Driver walkthrough

- First launch offers Continue as guest (loads Ohio public AFDC listings),
  Set up my EV (opens Profile → Vehicle) and Explore demo (offline).
  No account or GPS permission is required. The local voltpilot.welcome.v1
  flag skips this introduction on later launches. Tap the VoltPilot wordmark
  to reopen it. Choosing a path resets Home to Ohio with no filters.
- Returning to the app starts Home with three fictional Ohio samples. Enter a US state abbreviation
  and tap Load AFDC to request the public electric station directory from
  NLR using the rate-limited DEMO_KEY. Failed requests show labeled samples.
  No location permission or private key is needed. Search by name, address,
  city or ZIP. Tap a connector and/or DC fast to filter, tap again to clear.
  Filters describe the station overall. Confirm port compatibility and
  availability before travelling.
- Save a station, restart, then check Saved. Snapshots persist locally in
  AsyncStorage until removed or app data is cleared. They can become stale.
  Directions sends coordinates to Apple Maps or Android navigation with a
  Google Maps web fallback. Fictional samples cannot launch directions.
- Calculator works offline. For 75 kWh from 20% to 80% at 7.2 kW,
  expect 45 kWh added in 6 h 57 min at 90% efficiency with no taper.
  Operator features stay in the web app.

## Home and Map

The bottom bar opens Home, Map, Saved and Calculator. The bell summarizes
directory status and access reminders. It does not subscribe to notifications.
Use Plug guide to read about connector and speed filters. Swipe the chip row
sideways to reach additional filters. Choose Network to filter public listings.

On iOS the Map tab uses Apple Maps. Tap a numbered group to zoom or a bolt
to inspect station cards. Rust pins represent samples and green pins represent
public listings. Fit all restores the results area. List returns to Home with
the same search and filters. Map tiles require network access and the map
provider may receive viewport information. Android uses the list fallback
until a map provider is configured.

On iOS, Saved map displays filtered bookmarks. List returns to Saved.
Markers use the measured map area and group nearby stations around their
average coordinates. Group membership updates after zooming or panning.
The map fits station coordinates only. Near me never centers it on the driver.

### Near me

Run npm ci and rebuild the native client to include expo-location.
After loading public stations or opening Saved, tap Near me to request
one foreground location fix. Distances are approximate straight-line miles
within filtered results. No automatic state change, route mileage or live
occupancy. Fictional samples stay unranked at the end. Use Clear location
and tap Near me again to refresh after moving.

The app keeps the fix in memory for up to five minutes and clears it on
tab changes, reload, switching to samples or backgrounding. It never writes
the fix to bookmarks or sends it to the map or AFDC. Cancel and the 15-second
lookup timeout discard late results. The OS may finish its one-shot request.
Location denial leaves manual search available.


## Station access

Home and newly saved public listings show the network, published hours,
restrictions and last confirmation date. Read the full hours text for
exceptions such as customer-only access. “None reported” means the source
did not flag a restriction. “Unknown” means the flag and notes are missing.
Verify access with the operator before leaving. Hours and confirmation dates
do not establish that a charger is open, working or available.

Saved stations are snapshots. For older bookmarks without details, search
again in Home. Saving a new station keeps the fields available offline.
Fictional samples omit the AFDC detail block.

## Driver and vehicle profile

Home, Map, Saved and Calculator work without a profile or account. Tap the circular
Profile button at the top right beside the VoltPilot wordmark. Open Profile →
Driver to optionally save a name, email, phone or home city. Enter the city
manually. Editing the profile does not request location or send these fields to AFDC
or Maps. Save edits before switching sections. Clear individual fields and
save, or use Clear driver details to remove the entire entry.

Profile → Vehicle supports one car. Make, model, model year and trim or
battery variant are optional. Leave unknown details blank. The app never
derives charging limits from a model name. Enter usable battery capacity in kWh and maximum AC input
in kW. DC input is optional. Select the primary inlet from the vehicle
manual or choose Unknown. Save before switching tabs. Edit and save again
to update, or confirm Remove to clear only the car. The existing AsyncStorage key
voltpilot.vehicle.v1 retains older records without a rewrite. New records
may include a car object. Driver details use voltpilot.driver.v1 and
bookmarks use voltpilot.saved.v1. Clearing either profile section leaves
the other section and saved stations intact. AsyncStorage is local,
unencrypted storage. Use synthetic details for testing. No VIN or account is needed.

In Home, Map or Saved, tap My EV to show possible inlet matches. Tap Clear EV
filter or choose another connector to override it. Ambiguous CCS and
adapter-only options do not qualify. AC matches alone cannot qualify
for the DC fast filter. Verify access and actual port power with the operator.

Calculator starts with the saved capacity. Select AC or DC and enter
the charger rating. The app applies the lower known limit. When no
vehicle limit is saved, enter verified effective power manually.

## iOS Simulator on a personal Mac

Install full Xcode, an iOS runtime in Xcode Settings under Components
(or Platforms), CocoaPods and Node 22. Open Xcode → Open Developer Tool →
Simulator, or use the first command below. Boot the dedicated iPhone named `iPhone 17 - VoltPilot-Test`.
Use a checkout of feature/voltpilot, starting at its repository root.

```sh
open -a Simulator
cd mobile
npm ci
npm run check:ios
```

The check uses an ignored temporary copy under mobile/.expo to keep the
entry path consistent across Expo and Xcode. It builds a Release app locally,
installs it on the booted test phone and requests a relaunch. Use a simulator
with synthetic data only. With multiple phones booted set VP_SIM_UDID to
the chosen ID from xcrun simctl list devices booted. The bundle command
runs this check automatically after both exports. Linux reports BLOCKED
while preserving the export result. The standalone check exits 2 for missing
prerequisites. The Mac build path still needs first-run validation.

For every build capture the device, runtime, revision, launch result and
changed flows in [the manual record](../docs/MANUAL.md). Confirm the UI
opens and responds. A process ID alone cannot establish that the UI works.

The simulator script rejects other device names even with an explicit ID.
For SDK 54 it raises the AsyncStorage 2.2.0 iOS 13.4 podspec setting to
15.1 in the disposable installation before Expo generates the native project.
The simulator build also raises the SVG filter resource
target from 12.4 to 15.1 for Xcode 27. Recheck both workarounds when
upgrading Expo, AsyncStorage or react-native-svg.

## Release checks on iOS

After check:ios, set VP_SIM_UDID to the dedicated test phone ID and run
`bash find-ui/run.sh --release` from mobile. Use synthetic data only.
The runner grants foreground location, sets simulated Cleveland coordinates
and resets the permission and simulated location on exit. The public
directory tests require AFDC service. Leave the simulator in the foreground
and untouched during testLocationExpiry. This uses five real minutes and
records the last visible distance and its removal. The keyboard check
requires the iOS software keyboard to appear when tapping the search field.
The Saved test removes River Walk
only if it added that bookmark. Run `bash find-ui/run.sh --denied` separately
to revoke access, check the denial alert and try manual search. If interrupted, check Saved for test data.

## Find screen network tests on iOS

With the dedicated phone booted, set VP_SIM_UDID to its exact ID, then run
`npm run test:find:ios` from mobile. Requires Xcode 16 or newer, iOS 17+
and the xcodeproj Ruby gem (also bundled by Homebrew CocoaPods). The runner
disables parallel simulator clones. It prints the temporary folder containing
Find.xcresult and exported screen attachments. Use
`npm run test:find:ios -- --installed` only to rerun against the same fixture
build after editing the Swift assertions.

The disposable copy runs the real App with find-ui/entry.js replacing fetch.
Its separate VoltPilotTest bundle has fictional listings and no live AFDC
traffic. Do not navigate from those cards. The first PA request fails and
the second succeeds. IN ignores abort and completes after the next OH result.
Allow the normal 20-second timeout. The tests relaunch the fixture to reset
its state. The normal Release entry and storage are unchanged.

### Android M20 screen check

Use a dedicated personal Android Studio virtual device named exactly
`VoltPilot-Test` with the standalone VoltPilot build from the revision
under test. Expo Go has a different package. Use only offline samples
and no other bookmarks. Follow [M20](../docs/MANUAL.md#m20-city-and-state-search).
After each query, dismiss the keyboard and keep the result visible.
From mobile, substitute the dedicated emulator serial and current tab and
query in this example. Preserve spaces inside quotes.

```sh
python3 check_android.py emulator-5554 Home 'Columbus OH'
python3 check_android.py emulator-5554 Saved 'Columbus   OH'
python3 check_android.py emulator-5554 Saved 'Columbus IN'
```

Record the installed build revision separately alongside each JSON result.
Repeat all four queries in both tabs. The script checks one visible screen,
does not install or drive the app, and discards the UI dump. Exit 2 includes
missing adb or invalid arguments. Exit 1 means the screen could not be
verified. Android accessibility labels and selection state still need real
device validation. Run synthetic checks with
`python3 -B -m unittest test_check_android`.
