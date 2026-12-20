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

- Find starts with three fictional Ohio samples. Enter a US state abbreviation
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
- Charge time works offline. For 75 kWh from 20% to 80% at 7.2 kW,
  expect 45 kWh added in 6 h 57 min at 90% efficiency with no taper.
  Operator features stay in the web app.
