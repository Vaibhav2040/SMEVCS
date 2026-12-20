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

import { createDirectory, offline } from "./directory";

const fixture = (state: string) => ({
  ok: true,
  json: async () => ({
    fuel_stations: [
      { id: 91, station_name: "Example", state, latitude: 40, longitude: -83 },
    ],
  }),
});

for (const failure of [
  "timeout",
  "429",
  "malformed",
  "wrong state",
  "invalid rows",
  "network",
]) {
  test(
    failure + " clears previous results, labels samples and recovers on retry",
    async () => {
      let calls = 0;
      const directory = createDirectory(async (url, { signal }) => {
        calls++;
        if (calls === 1) return fixture("OH");
        if (calls === 3) return fixture("PA");
        if (failure === "timeout")
          return new Promise((_, reject) =>
            signal.addEventListener("abort", () => reject(Error("timeout"))),
          );
        if (failure === "429")
          return { ok: false, status: 429, json: async () => ({}) };
        if (failure === "wrong state") return fixture("OH");
        if (failure === "network") throw Error("offline");
        return {
          ok: true,
          json: async () =>
            failure === "malformed" ? {} : { fuel_stations: [{}] },
        };
      }, 20);
      const history: (typeof offline)[] = [];
      const show = (value: typeof offline) => history.push(value);
      await directory.load("OH", show);
      await directory.load("PA", show);
      await directory.load("PA", show);
      assert.deepEqual(
        history.map((x) => x.phase),
        ["loading", "ready", "loading", "failed", "loading", "ready"],
      );
      assert.deepEqual(history[2].stations, []);
      assert.match(history[3].source, /PA.*Offline samples/);
      assert.deepEqual(history[3].stations, samples);
      assert.equal(history[5].stations[0].address, "PA");
    },
  );
}

test("late response cannot replace a newer state", async () => {
  let finish!: (value: ReturnType<typeof fixture>) => void;
  const directory = createDirectory(async (url) =>
    url.endsWith("OH")
      ? new Promise((resolve) => {
          finish = resolve;
        })
      : fixture("PA"),
  );
  const history: string[] = [];
  const show = (value: typeof offline) => history.push(value.source);
  const old = directory.load("OH", show);
  await directory.load("PA", show);
  finish(fixture("OH"));
  await old;
  assert.deepEqual(history, [
    "Loading AFDC · OH",
    "Loading AFDC · PA",
    "AFDC · PA · public stations",
  ]);
});

test("valid empty response stays empty", async () => {
  const directory = createDirectory(async () => ({
    ok: true,
    json: async () => ({ fuel_stations: [] }),
  }));
  const phases: string[] = [];
  await directory.load("OH", (value) => phases.push(value.phase));
  assert.deepEqual(phases, ["loading", "ready"]);
});
