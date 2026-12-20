import test from "node:test";
import assert from "node:assert/strict";
import {
  directions,
  estimate,
  matches,
  parseStations,
  samples,
  toggle,
} from "./driver";

test("charge time includes 10% losses and rounds up", () => {
  assert.deepEqual(estimate(["75", "20", "80", "7.2"]), {
    energy: 45,
    minutes: 417,
  });
});
test("rejects absent, inverted and impossible inputs", () => {
  for (const values of [
    ["75", "", "80", "7"],
    ["75", "80", "70", "7"],
    ["75", "20", "101", "7"],
    ["75", "20", "80", "0"],
  ])
    assert.equal(estimate(values), null);
});
const [station] = parseStations({
  fuel_stations: [
    {
      id: 12,
      station_name: "Test",
      city: "Example",
      latitude: 40,
      longitude: -83,
      ev_dc_fast_num: 2,
      ev_connector_types: ["J1772COMBO", "TESLA"],
    },
  ],
});
test("AFDC normalization and combined search", () => {
  assert.ok(matches(station, "EXAMPLE", "CCS", true));
  assert.ok(matches(station, "", "NACS", false));
  assert.ok(!matches(station, "", "J1772", true));
  assert.ok(!matches(samples[1], "", "J1772", true));
  assert.deepEqual(parseStations({ fuel_stations: [{}] }), []);
  assert.throws(() => parseStations({ error: "rate limit" }));
});
test("saved snapshots toggle by stable ID after serialization", () => {
  const saved = JSON.parse(JSON.stringify(toggle([], station)));
  assert.deepEqual(toggle(saved, { ...station, name: "Changed" }), []);
});
test("directions use native handlers and exclude samples", () => {
  assert.equal(directions(samples[0], true), null);
  assert.equal(directions(station, false), "google.navigation:q=40,-83");
  assert.equal(
    directions(station, true),
    "https://maps.apple.com/?dirflg=d&daddr=40,-83",
  );
});
