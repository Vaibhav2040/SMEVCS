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
