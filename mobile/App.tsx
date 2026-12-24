import { eligible, nearest } from "./nearby";
import { useNearby } from "./useNearby";
import { StationMap } from "./StationMap";
import React, { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  ScrollView,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { directions, estimate, matches, Station, toggle } from "./driver";

import {
  Contact,
  contactLabels,
  contactError,
  contactStore,
  emptyContact,
} from "./profile";
import { createDirectory, offline } from "./directory";

import {
  Vehicle,
  Car,
  carLabels,
  emptyCar,
  validYear,
  inlets,
  parseVehicle,
  vehicleStore,
  plugNote,
  profileMatch,
  chargingPower,
} from "./vehicle";

const key = "voltpilot.saved.v1";
const ink = "#103f39";
function Button({
  label,
  run,
  on = false,
  disabled = false,
}: {
  label: string;
  run: () => void;
  on?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: on, disabled }}
      disabled={disabled}
      onPress={run}
      style={({ pressed }) => [
        css.btn,
        on && { backgroundColor: ink },
        (pressed || disabled) && { opacity: 0.55 },
      ]}
    >
      <Text style={{ color: on ? "white" : ink, fontWeight: "700" }}>
        {label}
      </Text>
    </Pressable>
  );
}

const vehicles = vehicleStore(AsyncStorage);

const contacts = contactStore(AsyncStorage);

function DriverEditor({
  busy,
  lock,
}: {
  busy: boolean;
  lock: (b: boolean) => void;
}) {
  const [saved, setSaved] = useState<Contact | null>(null);
  const [fields, edit] = useState(emptyContact);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  function restore() {
    setStatus("loading");
    contacts
      .read()
      .then((value) => {
        setSaved(value);
        edit(value ?? emptyContact);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }
  useEffect(restore, []);
  async function persist(next: Contact | null) {
    lock(true);
    try {
      await contacts.write(next);
      setSaved(next);
      edit(next ?? emptyContact);
      setStatus("ready");
      Alert.alert(next ? "Driver details saved" : "Driver details cleared");
    } catch {
      Alert.alert("Could not update driver details", "Please retry.");
    } finally {
      lock(false);
    }
  }
  const error = contactError(fields);
  const hasDetails = Object.values(fields).some((v) => v.trim());
  return (
    <ScrollView
      automaticallyAdjustKeyboardInsets
      keyboardDismissMode="on-drag"
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      <View style={css.hero}>
        <Text style={css.tag}>DRIVER · OPTIONAL</Text>
        <Text style={[css.title, { color: "white" }]}>
          {saved?.name || "Driver details"}
        </Text>
        <Text style={{ color: "white" }}>
          Use VoltPilot as a guest. These details stay on this device. Clear
          them here at any time.
        </Text>
      </View>
      {status === "loading" ? (
        <Text>Loading driver details…</Text>
      ) : status === "error" ? (
        <View>
          <Text style={css.note}>
            Could not read driver details. Your car is stored separately.
          </Text>
          <Button label="Retry" run={restore} disabled={busy} />
        </View>
      ) : (
        <>
          {(Object.keys(contactLabels) as (keyof Contact)[]).map((key) => (
            <View key={key}>
              <Text style={css.note}>{contactLabels[key]}</Text>
              <TextInput
                style={css.field}
                accessibilityLabel={contactLabels[key]}
                autoCorrect={false}
                autoCapitalize={key === "email" ? "none" : "words"}
                keyboardType={
                  key === "email"
                    ? "email-address"
                    : key === "phone"
                      ? "phone-pad"
                      : "default"
                }
                value={fields[key]}
                editable={!busy}
                maxLength={key === "email" ? 254 : 100}
                onChangeText={(v) => edit((old) => ({ ...old, [key]: v }))}
              />
            </View>
          ))}
          <Text style={css.note}>
            {error || "All fields are optional. Save before switching tabs."}
          </Text>
          <View style={css.row}>
            <Button
              label="Save driver"
              on
              disabled={busy || !!error || !hasDetails}
              run={() => void persist(fields)}
            />
          </View>
        </>
      )}
      {(saved || status === "error") && (
        <View style={css.row}>
          <Button
            label="Clear driver details"
            disabled={busy}
            run={() =>
              Alert.alert(
                "Clear driver details?",
                "Your vehicle and saved stations will stay on this device.",
                [
                  { text: "Cancel", style: "cancel" },
                  {
                    text: "Clear",
                    style: "destructive",
                    onPress: () => void persist(null),
                  },
                ],
              )
            }
          />
        </View>
      )}
    </ScrollView>
  );
}

function VehicleEditor({
  vehicle,
  changed,
  busy,
  lock,
}: {
  vehicle: Vehicle | null;
  changed: (v: Vehicle | null) => void;
  busy: boolean;
  lock: (b: boolean) => void;
}) {
  const [fields, edit] = useState([
    String(vehicle?.capacity ?? ""),
    String(vehicle?.ac ?? ""),
    String(vehicle?.dc ?? ""),
  ]);
  const [inlet, choose] = useState<Vehicle["inlet"]>(
    vehicle?.inlet ?? "Unknown",
  );
  const [car, setCar] = useState(vehicle?.car ?? emptyCar);
  const draft = parseVehicle(fields[0], fields[1], fields[2], inlet, car);
  const title = [vehicle?.car?.year, vehicle?.car?.make, vehicle?.car?.model]
    .filter(Boolean)
    .join(" ");
  async function persist(next: Vehicle | null) {
    lock(true);
    try {
      await vehicles.write(next);
      changed(next);
      if (!next) {
        edit(["", "", ""]);
        choose("Unknown");
        setCar(emptyCar);
      }
      Alert.alert(next ? "Vehicle saved on this device" : "Vehicle removed");
    } catch {
      Alert.alert(
        "Could not update vehicle",
        "Your previous profile is unchanged. Please retry.",
      );
    } finally {
      lock(false);
    }
  }
  return (
    <ScrollView
      automaticallyAdjustKeyboardInsets
      keyboardDismissMode="on-drag"
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      <View style={css.hero}>
        <Text style={css.tag}>MY VEHICLE</Text>
        <Text style={[css.title, { color: "white" }]}>
          {vehicle
            ? title || vehicle.capacity + " kWh · " + vehicle.inlet
            : "Set up your EV"}
        </Text>
        <Text style={{ color: "white" }}>
          {title && vehicle
            ? vehicle.capacity + " kWh · " + vehicle.inlet + "\n"
            : ""}
          Use your manual for limits. Removing this car keeps driver details and
          bookmarks.
        </Text>
      </View>
      <Text style={css.note}>
        Car details are optional. Save before switching tabs.
      </Text>
      <View style={css.grid}>
        {(Object.keys(carLabels) as (keyof Car)[]).map((key) => (
          <View key={key} style={{ width: "48%", justifyContent: "flex-end" }}>
            <Text style={css.note}>{carLabels[key]}</Text>
            <TextInput
              style={css.field}
              accessibilityLabel={carLabels[key]}
              editable={!busy}
              autoCorrect={false}
              value={car[key]}
              keyboardType={key === "year" ? "number-pad" : "default"}
              maxLength={key === "year" ? 4 : 80}
              onChangeText={(v) => setCar((old) => ({ ...old, [key]: v }))}
            />
          </View>
        ))}
      </View>
      {!validYear(car.year) && (
        <Text style={css.note}>
          Enter a valid four-digit model year or leave it blank.
        </Text>
      )}
      {[
        "Usable battery (kWh)",
        "Maximum AC input (kW)",
        "Maximum DC input (kW, optional)",
      ].map((label, i) => (
        <View key={label}>
          <Text style={css.note}>{label}</Text>
          <TextInput
            style={css.field}
            accessibilityLabel={label}
            keyboardType="decimal-pad"
            editable={!busy}
            value={fields[i]}
            onChangeText={(v) =>
              edit((old) => old.map((x, j) => (i === j ? v : x)))
            }
          />
        </View>
      ))}
      <Text style={css.note}>Primary inlet · choose Unknown if unsure</Text>
      <View style={css.row}>
        {inlets.map((x) => (
          <Button
            key={x}
            label={x}
            disabled={busy}
            on={inlet === x}
            run={() => choose(x)}
          />
        ))}
      </View>
      <Text style={css.note}>
        {!validYear(car.year)
          ? null
          : draft
            ? "Charge time will start with this battery size. Select AC or DC and enter charger power."
            : "Enter positive battery and AC values. Leave DC blank if unknown or unsupported."}
      </Text>
      <View style={css.row}>
        <Button
          label="Save vehicle"
          on
          disabled={busy || !draft}
          run={() => {
            if (draft) void persist(draft);
          }}
        />
        {vehicle && (
          <Button
            label="Remove"
            disabled={busy}
            run={() =>
              Alert.alert(
                "Remove vehicle?",
                "Saved stations will stay on this device.",
                [
                  { text: "Cancel", style: "cancel" },
                  {
                    text: "Remove",
                    style: "destructive",
                    onPress: () => void persist(null),
                  },
                ],
              )
            }
          />
        )}
      </View>
    </ScrollView>
  );
}

function Calculator({ vehicle }: { vehicle: Vehicle | null }) {
  const [values, set] = useState([
    String(vehicle?.capacity ?? 75),
    "20",
    "80",
    "7.2",
  ]);
  const [mode, setMode] = useState<"AC" | "DC">("AC");
  const power = chargingPower(values[3], mode, vehicle);
  const result = power
    ? estimate([...values.slice(0, 3), String(power.kw)])
    : null;
  return (
    <FlatList
      keyboardShouldPersistTaps="handled"
      data={[
        "Usable battery (kWh)",
        "Current charge (%)",
        "Target charge (%)",
        vehicle && (mode === "AC" || vehicle.dc !== null)
          ? "Charger power (kW)"
          : "Manual effective power (kW)",
      ]}
      ListHeaderComponent={
        <View style={css.hero}>
          <Text style={css.tag}>ESTIMATED CHARGE TIME</Text>
          <View style={css.row}>
            {(["AC", "DC"] as const).map((m) => (
              <Button
                key={m}
                label={m === mode ? "✓ " + m : m}
                run={() => {
                  if (m !== mode) {
                    setMode(m);
                    set((v) => [...v.slice(0, 3), ""]);
                  }
                }}
                on={m === mode}
              />
            ))}
          </View>
          <Text style={{ color: "white" }}>
            {power
              ? power.reason + " · " + power.kw + " kW"
              : "Enter positive power for " + mode}
          </Text>
          <Text style={[css.title, { color: "white" }]}>
            {result
              ? Math.floor(result.minutes / 60) +
                " h " +
                (result.minutes % 60) +
                " min"
              : "Check inputs"}
          </Text>
          <Text style={{ color: "white" }}>
            {result
              ? result.energy.toFixed(1) + " kWh added to battery"
              : "Use positive capacity and power, and a higher target up to 100%."}
          </Text>
        </View>
      }
      renderItem={({ item, index }) => (
        <View>
          <Text style={css.note}>{item}</Text>
          <TextInput
            style={css.field}
            keyboardType="decimal-pad"
            accessibilityLabel={item}
            value={values[index]}
            onChangeText={(v) =>
              set(values.map((x, i) => (i === index ? v.replace(",", ".") : x)))
            }
          />
        </View>
      )}
      ListFooterComponent={
        <Text style={css.note}>
          Enter the charger rating. If the vehicle limit is unknown, enter a
          verified effective power manually. Assumes constant power and 90%
          efficiency. Cold weather and tapering can add time.
        </Text>
      }
    />
  );
}

async function navigate(s: Station) {
  const url = directions(s, Platform.OS === "ios");
  if (!url) return;
  try {
    await Linking.openURL(url);
  } catch {
    try {
      await Linking.openURL(
        "https://www.google.com/maps/dir/?api=1&destination=" +
          s.lat +
          "," +
          s.lon,
      );
    } catch {
      Alert.alert("Unable to open maps", s.address);
    }
  }
}

function AccessDetails({ station }: { station: Station }) {
  if (station.sample) return null;
  const info = station.access;
  if (!info) {
    return (
      <Text style={css.note}>
        Access details unavailable in this saved copy. Check Find for a newer
        listing.
      </Text>
    );
  }
  return (
    <View style={css.access}>
      <Text style={css.detail}>
        <Text style={css.label}>Network </Text>
        {info.network || "Not listed"}
      </Text>
      <Text style={css.detail}>
        <Text style={css.label}>Hours </Text>
        {info.hours || "Not listed"}
      </Text>
      <Text style={[css.detail, info.restricted && { color: "#a13b0e" }]}>
        <Text style={css.label}>Restrictions </Text>
        {info.restrictions || "Unknown"}
      </Text>
      <Text style={css.detail}>
        <Text style={css.label}>Last confirmed </Text>
        {info.confirmed || "Not listed"}
      </Text>
    </View>
  );
}

function Driver() {
  const [vehicle, changeVehicle] = useState<Vehicle | null>(null);
  const [writing, lockVehicle] = useState(false);
  const [ready, setReady] = useState<"loading" | "error" | "ready">("loading");
  function restore() {
    setReady("loading");
    vehicles
      .read()
      .then((v) => {
        changeVehicle(v);
        setReady("ready");
      })
      .catch(() => setReady("error"));
  }
  useEffect(restore, []);
  const [section, setSection] = useState("Vehicle");
  const [tab, page] = useState("Find");
  const [state, region] = useState("OH");
  const [directory] = useState(() => createDirectory());
  const [{ stations, source, phase }, show] = useState(offline);
  const busy = phase === "loading";
  useEffect(() => directory.cancel, [directory]);
  const [saved, save] = useState<Station[]>([]);
  const [locked, lock] = useState(true);
  const [query, search] = useState("");
  const [plug, select] = useState("");
  const [fast, filter] = useState(false);
  useEffect(() => {
    AsyncStorage.getItem(key)
      .then((raw) => {
        const items = JSON.parse(raw || "[]");
        if (!Array.isArray(items)) throw Error();
        save(items);
        lock(false);
      })
      .catch(() =>
        Alert.alert("Saved stations unavailable", "Restart the app to retry."),
      );
  }, []);
  async function bookmark(s: Station) {
    lock(true);
    const next = toggle(saved, s);
    try {
      await AsyncStorage.setItem(key, JSON.stringify(next));
      save(next);
      if (tab === "Saved") setMapping(false);
    } catch {
      Alert.alert("Could not update saved stations");
    } finally {
      lock(false);
    }
  }
  async function load() {
    const code = state.trim().toUpperCase();
    if (!/^[A-Z]{2}$/.test(code))
      return Alert.alert("Enter a two-letter US state code");
    nearby.clear();
    await directory.load(code, show);
  }
  const filtered = (tab === "Saved" ? saved : stations).filter(
    (s) =>
      matches(s, query, plug === "profile" ? "" : plug, fast) &&
      (plug !== "profile" ||
        (vehicle && profileMatch(vehicle.inlet, s.plugs, fast))),
  );
  const nearby = useNearby();
  const { rows, distance } = nearest(filtered, nearby.origin);
  const [mapping, setMapping] = useState(false);
  const stationCard = (s: Station) => (
    <View style={css.card}>
      <Text style={[css.tag, { color: "#a13b0e" }]}>
        {s.sample ? "OFFLINE SAMPLE" : "AFDC"}
        {s.fast ? "  /  DC FAST" : ""}
      </Text>
      <Text style={[css.title, { fontSize: 20 }]}>{s.name}</Text>
      <Text style={css.note}>
        {s.address || "Address not listed"}
        {"\n"}
        {s.plugs.join(" · ") || "Connectors unknown"}
        {vehicle && !s.sample ? "\n" + plugNote(vehicle.inlet, s.plugs) : ""}
      </Text>
      {distance.has(s) && (
        <Text style={css.note}>
          ≈ {distance.get(s)!.toFixed(1)} mi · straight line
        </Text>
      )}
      <AccessDetails station={s} />
      <View style={css.row}>
        {!s.sample && (
          <Button label="Directions ↗" on run={() => navigate(s)} />
        )}
        <Button
          label={saved.some((x) => x.id === s.id) ? "Remove saved" : "Save"}
          disabled={locked}
          run={() => bookmark(s)}
        />
      </View>
    </View>
  );
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: "#f4f6ee", paddingHorizontal: 18 }}
    >
      <Text style={css.title}>
        VoltPilot<Text style={{ color: "#cf551e" }}> /</Text>
      </Text>
      <View style={css.row}>
        {["Find", "Saved", "Charge time", "Profile"].map((t) => (
          <Button
            key={t}
            label={t}
            disabled={writing || (ready === "loading" && t === "Charge time")}
            on={tab === t}
            run={() => {
              nearby.clear();
              page(t);
              search("");
              select("");
              filter(false);
            }}
          />
        ))}
      </View>
      {tab === "Profile" && (
        <View style={css.row}>
          {["Vehicle", "Driver"].map((name) => (
            <Button
              key={name}
              label={name}
              on={section === name}
              disabled={writing}
              run={() => setSection(name)}
            />
          ))}
        </View>
      )}
      {tab === "Profile" && section === "Driver" ? (
        <DriverEditor busy={writing} lock={lockVehicle} />
      ) : tab === "Profile" ? (
        ready === "ready" ? (
          <VehicleEditor
            vehicle={vehicle}
            changed={changeVehicle}
            busy={writing}
            lock={lockVehicle}
          />
        ) : ready === "loading" ? (
          <Text>Loading vehicle…</Text>
        ) : (
          <View>
            <Text style={css.note}>
              Unable to read saved vehicle. You can still search and calculate
              manually.
            </Text>
            <Button label="Retry" run={restore} />
            <Button
              label="Reset vehicle"
              run={() =>
                Alert.alert(
                  "Clear saved vehicle?",
                  "This removes only the vehicle. Driver details and bookmarks stay saved.",
                  [
                    { text: "Cancel" },
                    {
                      text: "Reset",
                      style: "destructive",
                      onPress: async () => {
                        try {
                          await vehicles.write(null);
                          restore();
                        } catch {
                          Alert.alert("Unable to reset vehicle");
                        }
                      },
                    },
                  ],
                )
              }
            />
          </View>
        )
      ) : tab === "Charge time" ? (
        <Calculator vehicle={vehicle} />
      ) : (
        <>
          {tab === "Find" && (
            <View style={css.row}>
              <TextInput
                style={[css.field, { flex: 1 }]}
                accessibilityLabel="US state code"
                placeholder="State"
                maxLength={2}
                autoCapitalize="characters"
                editable={!busy}
                value={state}
                onChangeText={(value) => {
                  region(value);
                  directory.cancel();
                  show({
                    stations: [],
                    source: "Load AFDC to search this state",
                    phase: "idle",
                  });
                }}
              />
              <Button
                label={
                  busy
                    ? "Loading…"
                    : phase === "failed"
                      ? "Retry AFDC"
                      : "Load AFDC"
                }
                run={load}
                on
                disabled={busy}
              />
              <Button
                label="Samples"
                disabled={busy}
                run={() => {
                  directory.cancel();
                  nearby.clear();
                  show(offline);
                }}
              />
            </View>
          )}
          <Text style={css.note}>
            {tab === "Saved"
              ? "Saved on this device · Details may change"
              : source}
          </Text>
          <TextInput
            style={css.field}
            accessibilityLabel="Search stations"
            placeholder="Station, city or ZIP"
            value={query}
            onChangeText={search}
          />
          <View style={css.row}>
            {vehicle && vehicle.inlet !== "Unknown" && (
              <Button
                label={
                  plug === "profile"
                    ? "Clear EV filter"
                    : "My EV · " + vehicle.inlet
                }
                on={plug === "profile"}
                run={() => select(plug === "profile" ? "" : "profile")}
              />
            )}
            {["CCS", "J1772", "NACS", "CHADEMO"].map((p) => (
              <Button
                key={p}
                label={p}
                on={plug === p}
                run={() => select(plug === p ? "" : p)}
              />
            ))}
            <Button label="DC fast" on={fast} run={() => filter(!fast)} />
          </View>
          {plug === "profile" && (
            <Text style={css.note}>
              Possible {vehicle?.inlet} fits only. Adapters excluded. Verify
              plug, speed and access with the operator.
            </Text>
          )}
          {mapping && (
            <StationMap
              rows={rows}
              card={stationCard}
              close={() => setMapping(false)}
            />
          )}
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Text style={[css.note, { flex: 1 }]}>
              {rows.length} {rows.length === 1 ? "match" : "matches"} · No live
              availability
            </Text>
            {(filtered.some(eligible) || nearby.origin || nearby.waiting) && (
              <Button
                label={
                  nearby.waiting
                    ? "Cancel"
                    : nearby.origin
                      ? "Clear distance"
                      : "Near me"
                }
                on={!!nearby.origin}
                run={
                  nearby.origin || nearby.waiting ? nearby.clear : nearby.start
                }
              />
            )}
            <Button
              label="Map"
              disabled={!rows.length}
              run={() => setMapping(true)}
            />
          </View>
          {nearby.origin && (
            <Text style={css.note}>
              Nearest first ·{" "}
              {tab === "Saved" ? "saved AFDC stations" : "loaded AFDC stations"}{" "}
              only
            </Text>
          )}
          <FlatList
            key={nearby.origin ? "near" : "default"}
            data={rows}
            keyboardShouldPersistTaps="handled"
            keyExtractor={(s) => s.id}
            ListEmptyComponent={
              <Text style={css.note}>
                {tab === "Find" && busy
                  ? "Searching…"
                  : "No stations here. Try Find or clear filters."}
              </Text>
            }
            renderItem={({ item }) => stationCard(item)}
          />
        </>
      )}
    </SafeAreaView>
  );
}
export default function App() {
  return (
    <SafeAreaProvider>
      <Driver />
    </SafeAreaProvider>
  );
}
const css = StyleSheet.create({
  title: { fontSize: 32, fontWeight: "800", color: ink, marginVertical: 7 },
  tag: {
    fontWeight: "800",
    fontSize: 12,
    letterSpacing: 1.4,
    color: "#bdffac",
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 6,
    marginVertical: 5,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  btn: {
    backgroundColor: "#dceade",
    paddingHorizontal: 11,
    minHeight: 44,
    justifyContent: "center",
    borderRadius: 14,
  },
  field: {
    backgroundColor: "white",
    padding: 12,
    fontSize: 16,
    color: ink,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#cddbd1",
  },
  note: { fontSize: 15, color: "#405c55", lineHeight: 21, marginVertical: 6 },
  hero: {
    backgroundColor: ink,
    padding: 20,
    borderRadius: 20,
    marginVertical: 14,
  },
  access: {
    backgroundColor: "#f4f6ee",
    borderRadius: 12,
    padding: 12,
    gap: 5,
    marginVertical: 5,
  },
  detail: { fontSize: 14, lineHeight: 20, color: ink },
  label: { fontWeight: "700" },
  card: {
    backgroundColor: "white",
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
  },
});
