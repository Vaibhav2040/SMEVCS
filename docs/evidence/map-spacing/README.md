# VoltPilot map and location checks · 2026-12-24 UTC

Starting point 9018090. The commit containing this record identifies the
tested changes. Device checks use only iPhone 17 - VoltPilot-Test on iOS
26.5, with Release 1.0.0, Xcode 27.3 and simulated Cleveland coordinates
(41.4993, -81.6944).

## Map behavior

The old grid could place markers on opposite sides of the same grid line
with almost no gap. The new algorithm uses the measured map dimensions and
the visible region to estimate station positions in screen points. It merges
nearby groups and checks spacing again after each centroid shift. Pressing
a group zooms toward its average coordinates. Cluster details retain source
order, including co-located stations. An initial regression reversed these
records and was corrected before the final build.

The 56-point threshold includes a margin around 40-point circular markers.
It applies to the estimated positions. Apple Maps adjusts the displayed
region and projection, so actual spacing varies. Grouping can depend on
input order. Check other regions and screen sizes separately.

## Build diagnosis

[Filtered native log and formatter replay](build.log) · The build succeeded.
The first build reported one Expo warning. Replaying the raw build output through the same
installed ExpoRunFormatter with the generated Podfile.lock returned one entry
about rebundling. The eager and requested JSON cache keys differed only in
entryFile. On this Mac /var links to private/var. Both spellings resolve to
the same Expo entry file. Expo compared the literal keys and bundled again.
The check now stages its disposable project in a unique ignored directory
under mobile/.expo. Expo and Xcode see the same path. The final Release
build reported zero Expo errors and zero Expo warnings and launched
successfully. The earlier redundant bundling message disappeared.

A separate remaining Xcode warning concerns the Hermes pod's replacement script. It
has no declared outputs and runs every build. Expo filters dependency
diagnostics from its count. The earlier devicectl notice concerns physical
device tooling. Neither message accounts for the single Expo warning.
The simulator check now prints the relevant raw warnings before deleting
its temporary workspace. No generated pod settings or dependencies changed.
The diagnostic replay ran locally in a temporary copy of the build script.
Raw paths and identifiers are omitted here.

## Automated checks

[TypeScript, 42 mobile tests, simulated launches and scheduler](tests.log)
and [both Hermes exports](exports.log) passed. The dense test checks 5,000
stations at three dimensions, membership preservation and spacing between
projected centers. The boundary test checks grouping and separation on zoom.
Android runtime and physical phones were outside this run.

## Final simulator evidence

All [five Release UI checks](ios.log) passed. Screenshots are original
XCTest attachments from the final build.

| Check | Observation |
| --- | --- |
| [State view](public-map.png) and [pinch zoom](zoomed.png) | The Ohio snapshot had 1,943 listings. Nine statewide markers represented eight groups and one single station. Counts stayed readable in both views. List and Fit all are below the map. XCTest checked that neither button intersects the map frame. Pins can still be cropped at viewport edges. |
| [Samples](sample-map.png) and [Saved detail](saved-detail.png) | Three samples appeared without Near me. Filtered River Walk opened from its saved pin. The test removed its temporary bookmark. |
| [Keyboard open](keyboard-open.png) and [return to Home](keyboard-dismissed.png) | With the software keyboard open, Saved remained tappable. Switching dismissed the keyboard without Return and going back restored three unfiltered cards. |
| [295 seconds](expiry-before.png) and [after expiry](expiry-after.png) | Terminal Tower showed 0.1 straight-line miles. The app stayed in the foreground. After expiry the distance disappeared, Near me returned, and Baker Electric Building was first in the original Ohio directory. |
| [Permission denied](denied.png) | The alert offered manual search. Searching samples for Columbus, OH returned River Walk. |

The unchanged five-minute timer passed twice. On the final build XCTest
observed a distance at 60, 120, 180, 240 and 295 seconds. It observed
removal 299.37 seconds after it first detected a distance. The earlier
run measured 299.45 seconds. Detection follows the actual fix. These
measurements have UI polling latency. The checks used the real clock,
without backgrounding or changing tabs during the interval. Background
and tab clearing were checked separately. The runner cleared the simulated
location and reset the app's location permission at exit.
