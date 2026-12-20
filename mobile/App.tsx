import React, { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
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
import {
  directions,
  estimate,
  matches,
  parseStations,
  samples,
  Station,
  toggle,
} from "./driver";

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

function Calculator() {
  const [values, set] = useState(["75", "20", "80", "7.2"]);
  const result = estimate(values);
  return (
    <FlatList
      keyboardShouldPersistTaps="handled"
      data={[
        "Usable battery (kWh)",
        "Current charge (%)",
        "Target charge (%)",
        "Effective power (kW)",
      ]}
      ListHeaderComponent={
        <View style={css.hero}>
          <Text style={css.tag}>ESTIMATED CHARGE TIME</Text>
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
          Use the lower of vehicle and charger limits. Assumes constant power
          and 90% efficiency. Cold weather and tapering can add time.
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

function Driver() {
  const [tab, page] = useState("Find");
  const [state, region] = useState("OH");
  const [stations, list] = useState(samples);
  const [source, status] = useState(
    "Offline samples · fictional Ohio locations",
  );
  const [busy, loading] = useState(false);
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
    loading(true);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const res = await fetch(
        "https://developer.nlr.gov/api/alt-fuel-stations/v1.json?api_key=DEMO_KEY&fuel_type=ELEC&country=US&access=public&status=E&limit=all&state=" +
          code,
        { signal: controller.signal },
      );
      if (!res.ok) throw Error();
      list(parseStations(await res.json()));
      status("AFDC · " + code + " · public stations");
    } catch {
      list(samples);
      status(
        "AFDC unavailable · offline samples only (fictional Ohio locations)",
      );
    } finally {
      clearTimeout(timeout);
      loading(false);
    }
  }
  const rows = (tab === "Saved" ? saved : stations).filter((s) =>
    matches(s, query, plug, fast),
  );
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: "#f4f6ee", paddingHorizontal: 18 }}
    >
      <Text style={css.title}>
        VoltPilot<Text style={{ color: "#cf551e" }}> /</Text>
      </Text>
      <View style={css.row}>
        {["Find", "Saved", "Charge time"].map((t) => (
          <Button
            key={t}
            label={t}
            on={tab === t}
            run={() => {
              page(t);
              search("");
              select("");
              filter(false);
            }}
          />
        ))}
      </View>
      {tab === "Charge time" ? (
        <Calculator />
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
                onChangeText={region}
              />
              <Button
                label={busy ? "Loading…" : "Load AFDC"}
                run={load}
                on
                disabled={busy}
              />
              <Button
                label="Samples"
                disabled={busy}
                run={() => {
                  list(samples);
                  status("Offline samples · fictional Ohio locations");
                }}
              />
            </View>
          )}
          <Text style={css.note}>
            {tab === "Saved" ? "Saved on this device" : source}
          </Text>
          <TextInput
            style={css.field}
            accessibilityLabel="Search stations"
            placeholder="Station, city or ZIP"
            value={query}
            onChangeText={search}
          />
          <View style={css.row}>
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
          <Text style={css.note}>
            {rows.length} matches · No live availability
          </Text>
          <FlatList
            data={rows}
            keyboardShouldPersistTaps="handled"
            keyExtractor={(s) => s.id}
            ListEmptyComponent={
              <Text style={css.note}>
                No stations here. Try Find or clear filters.
              </Text>
            }
            renderItem={({ item: s }) => (
              <View style={css.card}>
                <Text style={[css.tag, { color: "#a13b0e" }]}>
                  {s.sample ? "OFFLINE SAMPLE" : "AFDC"}
                  {s.fast ? "  /  DC FAST" : ""}
                </Text>
                <Text style={[css.title, { fontSize: 20 }]}>{s.name}</Text>
                <Text style={css.note}>
                  {s.address}
                  {"\n"}
                  {s.plugs.join(" · ") || "Connectors unknown"}
                </Text>
                <View style={css.row}>
                  {!s.sample && (
                    <Button label="Directions ↗" on run={() => navigate(s)} />
                  )}
                  <Button
                    label={
                      saved.some((x) => x.id === s.id) ? "Remove saved" : "Save"
                    }
                    disabled={locked}
                    run={() => bookmark(s)}
                  />
                </View>
              </View>
            )}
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
  card: {
    backgroundColor: "white",
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
  },
});
