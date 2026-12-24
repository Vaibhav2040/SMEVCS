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
test("city and state search tolerates omitted commas and extra spaces", () => {
  assert.ok(matches(samples[0], " Columbus   OH ", "", false));
  assert.ok(matches(samples[0], "columbus, oh", "", false));
  assert.ok(!matches(samples[0], "Columbus IN", "", false));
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

import { parseVehicle, plugNote, vehicleStore, inlets } from "./vehicle";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";

test("vehicle values accept local decimals and optional DC", () => {
  assert.deepEqual(parseVehicle("72,5", "7.2", "", "Type 2"), {
    capacity: 72.5,
    ac: 7.2,
    dc: null,
    inlet: "Type 2",
  });
  for (const inlet of inlets)
    assert.equal(parseVehicle("75", "11", "150", inlet)?.inlet, inlet);
});
test("vehicle validation rejects invalid fields and unspecified CCS variant", () => {
  for (const bad of [
    "0",
    "-3",
    "NaN",
    "1e9",
    "Infinity",
    "3.2.1",
    "9".repeat(400),
  ]) {
    assert.equal(parseVehicle(bad, "7", "", "Unknown"), null);
    assert.equal(parseVehicle("75", bad, "", "Unknown"), null);
    assert.equal(parseVehicle("75", "7", bad, "Unknown"), null);
  }
  assert.equal(parseVehicle("75", "7", "", "CCS"), null);
});
test("regional connectors never infer fit from ambiguous saved data", () => {
  const old = ["CCS"];
  for (const inlet of ["CCS1", "CCS2"] as const) {
    assert.match(plugNote(inlet, old), /uncertain/);
    assert.match(plugNote(inlet, ["J1772COMBO"]), /uncertain/);
    assert.match(plugNote(inlet, [inlet]), /verify access/);
  }
  assert.deepEqual(old, ["CCS"]);
  assert.match(plugNote("CCS1", ["CCS2"]), /not listed/);
  assert.match(plugNote("CCS2", ["Type 2"]), /Possible AC/);
  assert.match(plugNote("Type 1", ["J1772"]), /Inlet listed/);
  assert.match(plugNote("Type 2", ["J1772"]), /not listed/);
  assert.match(plugNote("Unknown", ["NACS"]), /unknown/);
});
test("invalid persisted data and failed updates surface without hidden resets", async () => {
  for (const raw of [
    "{",
    "null",
    '{"capacity":75,"ac":7,"dc":null,"inlet":"CCS"}',
  ]) {
    const store = vehicleStore({
      getItem: async () => raw,
      setItem: async () => {
        throw Error("full");
      },
      removeItem: async () => {
        throw Error("blocked");
      },
    });
    await assert.rejects(store.read());
    await assert.rejects(
      store.write(parseVehicle("75", "7", "", "Unknown")),
      /full/,
    );
    await assert.rejects(store.write(null), /blocked/);
  }
});
test("profile edits and removal survive process restart with file-backed storage", () => {
  const dir = mkdtempSync(join(tmpdir(), "vp-test-"));
  const restart = (action: string) =>
    JSON.parse(
      execFileSync(
        process.execPath,
        [
          "--import",
          "tsx",
          "-e",
          `
    const fs=require("node:fs/promises");
    const {vehicleStore,parseVehicle}=require("./vehicle.ts");
    const path=k=>process.env.VP_TEST_DIR+"/"+k;
    const store=vehicleStore({
      getItem:async k=>fs.readFile(path(k),"utf8").catch(e=>{if(e.code==="ENOENT")return null;throw e}),
      setItem:async(k,v)=>fs.writeFile(path(k),v),
      removeItem:async k=>fs.unlink(path(k))
    });
    (async()=>{ ${action}; console.log(JSON.stringify(await store.read())) })();
  `,
        ],
        { encoding: "utf8", env: { ...process.env, VP_TEST_DIR: dir } },
      ),
    );
  try {
    restart(
      'await fs.writeFile(path("voltpilot.saved.v1"),"bookmarks"); await store.write(parseVehicle("75","7","","Type 1"))',
    );
    assert.equal(restart("").capacity, 75);
    restart('await store.write(parseVehicle("82","11","150","CCS2"))');
    assert.deepEqual(restart(""), {
      capacity: 82,
      ac: 11,
      dc: 150,
      inlet: "CCS2",
    });
    restart("await store.write(null)");
    assert.equal(
      restart(
        'if(await fs.readFile(path("voltpilot.saved.v1"),"utf8")!=="bookmarks") throw Error("bookmarks changed")',
      ),
      null,
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

import { profileMatch, chargingPower } from "./vehicle";
test("profile filter excludes ambiguous, incompatible and adapter-only options", () => {
  assert.ok(profileMatch("CCS1", ["J1772"], false));
  assert.ok(profileMatch("CCS2", ["Type 2"], false));
  assert.ok(profileMatch("CCS2", ["CCS-2"], true));
  assert.ok(!profileMatch("CCS1", ["CCS", "J1772"], true));
  assert.ok(!profileMatch("CCS1", ["CCS2", "NACS"], false));
  assert.ok(!profileMatch("Unknown", ["Unknown"], false));
  assert.ok(!profileMatch("Type 1", [], false));
});
test("AC limit of 7.2 kW caps an 11 kW station at 417 minutes for 45 kWh", () => {
  const v = parseVehicle("75", "7.2", "150", "CCS1");
  const p = chargingPower("11", "AC", v);
  assert.deepEqual(p, { kw: 7.2, reason: "Vehicle limit" });
  assert.equal(estimate(["75", "20", "80", String(p?.kw)])?.minutes, 417);
  assert.deepEqual(chargingPower("50", "DC", v), {
    kw: 50,
    reason: "Charger limit",
  });
  assert.equal(chargingPower("250", "DC", v)?.kw, 150);
  assert.equal(chargingPower("7,2", "AC", v)?.reason, "Equal limits");
});
test("unknown power requires positive manual input without borrowing the AC limit", () => {
  const v = parseVehicle("75", "7.2", "", "Unknown");
  assert.equal(chargingPower("50", "DC", v)?.kw, 50);
  assert.match(chargingPower("11", "AC", null)!.reason, /Manual/);
  for (const input of ["", "-1", "0", "Infinity"])
    assert.equal(chargingPower(input, "DC", v), null);
});

import { contactStore, contactError, emptyContact } from "./profile";
import { emptyCar } from "./vehicle";

function profileStorage() {
  const data = new Map([["voltpilot.saved.v1", "bookmark"]]);
  return {
    data,
    getItem: async (key: string) => data.get(key) ?? null,
    setItem: async (key: string, value: string) => {
      data.set(key, value);
    },
    removeItem: async (key: string) => {
      data.delete(key);
    },
  };
}

test("legacy vehicle survives upgrade without rewriting or inventing details", async () => {
  const storage = profileStorage();
  const old = { capacity: 82, ac: 11, dc: 150, inlet: "CCS1" };
  storage.data.set("voltpilot.vehicle.v1", JSON.stringify(old));
  assert.equal(await contactStore(storage).read(), null);
  assert.deepEqual(await vehicleStore(storage).read(), old);
  assert.equal(storage.data.get("voltpilot.vehicle.v1"), JSON.stringify(old));
  const car = {
    make: " Example ",
    model: "Sun",
    year: "2024",
    trim: "Long range",
  };
  const updated = parseVehicle("82", "11", "150", "CCS1", car);
  assert.ok(updated);
  await vehicleStore(storage).write(updated);
  assert.deepEqual(await vehicleStore(storage).read(), {
    ...old,
    car: { ...car, make: "Example" },
  });
  assert.equal(profileMatch(updated.inlet, ["J1772"], false), true);
  assert.equal(chargingPower("22", "AC", updated)?.kw, 11);
});

test("optional details never supply limits and invalid years cannot be saved", () => {
  const car = { ...emptyCar, model: "Sun" };
  assert.equal(parseVehicle("", "", "", "Unknown", car), null);
  assert.equal(parseVehicle("80", "7", "", "Unknown", car)?.dc, null);
  for (const year of ["204", "0000", "20xx", "9999"]) {
    assert.equal(
      parseVehicle("80", "7", "", "Unknown", { ...car, year }),
      null,
    );
  }
  assert.deepEqual(parseVehicle("80", "7", "", "Unknown", emptyCar), {
    capacity: 80,
    ac: 7,
    dc: null,
    inlet: "Unknown",
  });
});

test("driver edit, clearing and vehicle removal are independent of bookmarks", async () => {
  const storage = profileStorage();
  const driver = contactStore(storage);
  const ev = vehicleStore(storage);
  const vehicle = parseVehicle("75", "7.2", "", "Unknown");
  await ev.write(vehicle);
  await driver.write({ ...emptyContact, city: "  Dayton " });
  assert.deepEqual(await contactStore(storage).read(), {
    ...emptyContact,
    city: "Dayton",
  });
  const updated = {
    name: "Sam",
    email: "sam@example.org",
    phone: "+1 (216) 555-0100",
    city: "",
  };
  await driver.write(updated);
  await ev.write(null);
  assert.deepEqual(await contactStore(storage).read(), updated);
  await ev.write(vehicle);
  await driver.write(null);
  assert.equal(await contactStore(storage).read(), null);
  assert.deepEqual(await vehicleStore(storage).read(), vehicle);
  assert.equal(storage.data.get("voltpilot.saved.v1"), "bookmark");
});

test("invalid driver edits and storage errors leave previous records alone", async () => {
  const storage = profileStorage();
  const initial = { ...emptyContact, name: "Test" };
  await contactStore(storage).write(initial);
  for (const change of [
    { email: "broken" },
    { phone: "abc" },
    { name: "  " },
  ]) {
    await assert.rejects(
      contactStore(storage).write({ ...initial, ...change }),
    );
  }
  assert.equal(contactError(emptyContact), "");
  const fail = async () => {
    throw Error("simulated storage failure");
  };
  const broken = { ...storage, setItem: fail, removeItem: fail };
  await assert.rejects(
    contactStore(broken).write({ ...initial, name: "Other" }),
  );
  await assert.rejects(contactStore(broken).write(null));
  assert.deepEqual(await contactStore(storage).read(), initial);
  storage.data.set("voltpilot.driver.v1", '{"name":42}');
  await assert.rejects(contactStore(storage).read());
  await contactStore(storage).write(null);
  assert.equal(storage.data.get("voltpilot.saved.v1"), "bookmark");
});

function listingWith(fields: Record<string, unknown>) {
  return parseStations({
    fuel_stations: [
      {
        id: 507,
        station_name: "Example",
        latitude: 40,
        longitude: -82,
        ...fields,
      },
    ],
  })[0];
}

test("public stations can have access restrictions and hours with exceptions", () => {
  const listing = listingWith({
    street_address: "10 Example St",
    city: "Example",
    state: "OH",
    zip: "43000",
    ev_network: "  Example Network  ",
    access_days_time: "Mon–Fri 9–5; customers only",
    restricted_access: true,
    groups_with_access_code: "Public - Call ahead",
    access_detail_code: "CALL",
    date_last_confirmed: "2024-02-29",
    updated_at: "2025-06-01T00:00:00Z",
  });
  assert.equal(listing.address, "10 Example St, Example, OH, 43000");
  assert.deepEqual(listing.access, {
    network: "Example Network",
    hours: "Mon–Fri 9–5; customers only",
    restrictions: "Restricted access · Call ahead",
    restricted: true,
    confirmed: "2024-02-29",
  });
  const saved = JSON.parse(JSON.stringify(toggle([], listing)));
  assert.deepEqual(saved[0].access, listing.access);
  const { access, ...legacy } = listing;
  assert.deepEqual(toggle([legacy], listing), []);
  assert.equal(directions(legacy, true), directions(listing, true));
});

test("unknown access and malformed dates do not become unrestricted or current", () => {
  for (const date of [null, "2025-02-29", "2023-11-31", "yesterday", 17]) {
    assert.deepEqual(
      listingWith({
        access_days_time: "  ",
        ev_network: {},
        date_last_confirmed: date,
        groups_with_access_code: "Public",
        restricted_access: "false",
        updated_at: "2026-12-20",
      }).access,
      {
        hours: "",
        network: "",
        confirmed: "",
        restrictions: "",
        restricted: false,
      },
    );
  }
  assert.equal(
    listingWith({ restricted_access: true }).access?.restrictions,
    "Restricted access",
  );
  assert.equal(
    listingWith({ restricted_access: false }).access?.restrictions,
    "None reported",
  );
  assert.equal(samples[0].access, undefined);
});

test("access detail fallback survives missing group labels and a false restriction flag", () => {
  for (const [code, note] of [
    ["CALL", "Call ahead"],
    ["CREDIT_CARD_ALWAYS", "Credit card at all times"],
    ["PERMIT_ONLY", "PERMIT ONLY"],
  ]) {
    const row = listingWith({
      restricted_access: false,
      access_detail_code: code,
    });
    assert.equal(row.access?.restrictions, note);
  }
});

import { center, clusters, fit, miles as nativeMiles, pinSpacing, point } from "./geography";

test("map pins preserve list matches, including co-located stations", () => {
  const filtered = samples.filter((s) => matches(s, "", "J1772", false));
  const projected = clusters(filtered, fit(filtered)).flat();
  assert.deepEqual(projected.map((s) => s.id).sort(), ["demo1", "demo2"]);
  const duplicate = { ...samples[0], id: "another" };
  const rows = [samples[0], duplicate];
  assert.deepEqual(clusters(rows, fit(rows)), [rows]);
  assert.deepEqual(clusters([], fit([])), []);
});

test("panning filters the viewport and clustering bounds a large directory", () => {
  assert.deepEqual(clusters(samples, fit([samples[1]])), [[samples[1]]]);
  const rows = Array.from({ length: 5000 }, (_, i) => ({
    ...samples[1], id: String(i), lat: 40 + i / 5000, lon: -81 + (i % 100) / 100,
  }));
  const pins = clusters(rows, fit(rows));
  assert.ok(pins.length <= 90);
  assert.equal(new Set(pins.flat().map((s) => s.id)).size, rows.length);
});

test("straight-line distances use miles and handle the date line", () => {
  const a = point(samples[0]);
  assert.equal(nativeMiles(a, a), 0);
  assert.equal(nativeMiles(a, point(samples[1])), nativeMiles(point(samples[1]), a));
  assert.equal(Math.round(nativeMiles({latitude:0,longitude:179.5}, {latitude:0,longitude:-179.5})),69);
});

import { validPoint } from "./nearby";
test("native pins exclude invalid coordinates and keep text out of coordinates", () => {
  assert.ok(!validPoint({ ...samples[0], lat: 91 }));
  assert.ok(!validPoint({ ...samples[0], lon: NaN }));
  const station = { ...samples[0], name: "</script>private-name" };
  assert.deepEqual(point(station), { latitude: 39.96, longitude: -83 });
});
test("native marker selections contain only stations in the filtered list", () => {
  const filtered = samples.slice(1);
  const selected = clusters(filtered, fit(filtered)).flat();
  assert.deepEqual(new Set(selected), new Set(filtered));
  assert.equal(selected.length, filtered.length);
});

import { locateOnce, miles, nearest } from "./nearby";
const zero = { lat: 0, lon: 0 };
test("great circle miles handle the date line and identical positions", () => {
  assert.equal(miles(zero, zero), 0);
  assert.ok(
    Math.abs(miles({ lat: 0, lon: 179.5 }, { lat: 0, lon: -179.5 }) - 69.09) <
      0.02,
  );
});
test("nearest sorts matching public stations without mutating bookmarks", () => {
  const far = { ...samples[0], sample: false, lat: 1, lon: 0 };
  const near = { ...far, id: "near", lat: 0.2 };
  const invalid = { ...far, id: "bad", lon: 200 };
  const list = [samples[0], far, invalid, near];
  const before = JSON.stringify(list);
  const result = nearest(list, zero);
  assert.deepEqual(result.rows, [near, far, samples[0], invalid]);
  assert.equal(result.distance.size, 2);
  assert.equal(JSON.stringify(list), before);
  assert.equal(nearest(list, null).rows, list);
  assert.deepEqual(nearest([far], zero).rows, [far]);
});
test("denied location never triggers a position lookup", async () => {
  let calls = 0;
  await assert.rejects(
    locateOnce(
      {
        permission: async () => false,
        locate: async () => {
          calls++;
          return zero;
        },
      },
      new AbortController().signal,
    ),
    /denied/,
  );
  assert.equal(calls, 0);
});
test("cancel while permission is pending prevents a position lookup", async () => {
  const c = new AbortController();
  const pending = locateOnce(
    { permission: async () => true, locate: async () => assert.fail() },
    c.signal,
  );
  c.abort();
  assert.equal(await pending, null);
});
test("timeout, invalid fix and successful retry", async () => {
  const signal = new AbortController().signal;
  const permission = async () => true;
  await assert.rejects(
    locateOnce({ permission, locate: () => new Promise(() => {}) }, signal, 5),
    /timed out/,
  );
  await assert.rejects(
    locateOnce(
      { permission, locate: async () => ({ ...zero, lat: NaN }) },
      signal,
    ),
    /Invalid/,
  );
  assert.deepEqual(
    await locateOnce({ permission, locate: async () => zero }, signal),
    zero,
  );
});
test("a late fix after cancel cannot restore distance sorting", async () => {
  const c = new AbortController();
  let finish!: (p: typeof zero) => void;
  const pending = locateOnce(
    {
      permission: async () => true,
      locate: () =>
        new Promise((resolve) => {
          finish = resolve;
        }),
    },
    c.signal,
  );
  await Promise.resolve();
  c.abort();
  finish(zero);
  assert.equal(await pending, null);
});

test("adjacent old grid cells merge across a boundary and separate on zoom", () => {
  const view = { latitude: 40, longitude: -82, latitudeDelta: 8, longitudeDelta: 8 };
  const pair = [-82.02, -81.98].map((lon, i) => ({
    ...samples[i], lat: 40, lon,
  }));
  const size = { width: 360, height: 375 };
  const grouped = clusters(pair, view, size);
  assert.equal(grouped.length, 1);
  assert.deepEqual(center(grouped[0]), { latitude: 40, longitude: -82 });
  assert.equal(clusters(pair, { ...view, longitudeDelta: 0.2 }, size).length, 2);
  assert.deepEqual(clusters(pair, view, { ...size, width: 0 }), []);
});

test("dense projected groups stay separated after centroid shifts and resizes", () => {
  const view = { latitude: 40, longitude: -82, latitudeDelta: 5, longitudeDelta: 6 };
  const rows = Array.from({ length: 5000 }, (_, i) => ({
    ...samples[0], id: String(i),
    lat: 38 + (i * 137 % 997) / 250, lon: -84.5 + (i * 173 % 991) / 200,
  }));
  for (const size of [{ width: 366, height: 360 }, { width: 320, height: 155 },
                      { width: 720, height: 300 }]) {
    const groups = clusters(rows, view, size);
    assert.equal(groups.flat().length, rows.length);
    assert.equal(new Set(groups.flat()).size, rows.length);
    const pins = groups.map(center);
    for (const [i, a] of pins.entries()) {
      for (const b of pins.slice(i + 1)) {
        const dx = (a.longitude - b.longitude) * size.width / view.longitudeDelta;
        const dy = (a.latitude - b.latitude) * size.height / view.latitudeDelta;
        assert.ok(Math.hypot(dx, dy) >= pinSpacing - 1e-8);
      }
    }
  }
});
