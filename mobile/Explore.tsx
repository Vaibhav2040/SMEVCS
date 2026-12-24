import React, { useState, useRef } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Platform,
  FlatList,
  Modal,
} from "react-native";
import Svg, { Path } from "react-native-svg";
import MapView, { Marker } from "react-native-maps";
import type { Station } from "./driver";
import { center, clusters, fit, pinSize } from "./geography";

const ink = "#103f39";
const icons = {
  Home: "M3 10L12 3L21 10V21H15V14H9V21H3Z",
  Map: "M3 5L9 3L15 6L21 4V19L15 21L9 18L3 20ZM9 3V18M15 6V21",
  Saved: "M6 3H18V21L12 17L6 21Z",
  Calculator:
    "M5 2H19V22H5ZM8 6H16V9H8ZM9 13H9.1M15 13H15.1M9 17H9.1M15 17H15.1",
  Notices: "M4 17H20L18 14V10A6 6 0 0 0 6 10V14ZM10 20Q12 23 14 20M12 3V2",
  Bolt: "M14 2L4 14H11L10 22L20 9H13Z",
};
export function Icon({
  name,
  color = ink,
}: {
  name: keyof typeof icons;
  color?: string;
}) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24">
      <Path
        d={icons[name]}
        stroke={color}
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill={name === "Bolt" ? color : "none"}
      />
    </Svg>
  );
}
export function Navigation({
  tab,
  go,
  disabled,
}: {
  tab: string;
  go: (s: string) => void;
  disabled: boolean;
}) {
  return (
    <View style={css.nav}>
      {(["Home", "Map", "Saved", "Calculator"] as const).map((name) => (
        <Pressable
          key={name}
          accessibilityRole="button"
          accessibilityLabel={name}
          accessibilityState={{ selected: tab === name, disabled }}
          disabled={disabled}
          style={css.item}
          onPress={() => go(name)}
        >
          <View
            style={[css.badge, tab === name && { backgroundColor: "#c3fd83" }]}
          >
            <Icon name={name} />
          </View>
          <Text
            style={{
              color: ink,
              fontSize: 12,
              fontWeight: tab === name ? "800" : "500",
            }}
          >
            {name}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
export function Networks({
  rows,
  value,
  change,
}: {
  rows: Station[];
  value: string;
  change: (s: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const options = [
    ...new Set(
      rows.map((s) => s.access?.network).filter((n): n is string => !!n),
    ),
  ].sort();
  if (!options.length && !value) return null;
  return (
    <>
      <Pressable
        accessibilityRole="button"
        style={[css.chip, value ? { backgroundColor: ink } : null]}
        onPress={() => setOpen(true)}
      >
        <Text style={{ color: value ? "white" : ink, fontWeight: "700" }}>
          {value || "Network"} ▾
        </Text>
      </Pressable>
      <Modal
        visible={open}
        transparent
        animationType="slide"
        onRequestClose={() => setOpen(false)}
      >
        <View
          style={{
            flex: 1,
            justifyContent: "flex-end",
            backgroundColor: "#092e2880",
          }}
        >
          <Pressable
            accessibilityLabel="Dismiss"
            style={{ flex: 1 }}
            onPress={() => setOpen(false)}
          />
          <View
            style={{
              maxHeight: "65%",
              backgroundColor: "white",
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              padding: 22,
              paddingBottom: 40,
            }}
          >
            <Text style={css.heading}>Charging network</Text>
            <FlatList
              data={["", ...options]}
              keyExtractor={(x) => x}
              renderItem={({ item }) => (
                <Pressable
                  accessibilityRole="button"
                  style={css.option}
                  onPress={() => {
                    change(item);
                    setOpen(false);
                  }}
                >
                  <Text style={css.text}>
                    {item === value ? "✓ " : ""}
                    {item || "All networks"}
                  </Text>
                </Pressable>
              )}
            />
          </View>
        </View>
      </Modal>
    </>
  );
}

export function StationMap({
  rows,
  list,
  detail,
}: {
  rows: Station[];
  list: () => void;
  detail: (s: Station) => React.ReactNode;
}) {
  const ref = useRef<MapView>(null);
  const [view, move] = useState(() => fit(rows));
  const [selection, pick] = useState<Station[]>([]);
  const [size, resize] = useState({ width: 0, height: 0 });
  const groups = clusters(rows, view, size);
  const available = Platform.OS === "ios" && rows.length > 0;
  return (
    <View style={{ flex: 1, gap: 6 }}>
      <View
        style={{
          flex: 1,
          borderRadius: 20,
          overflow: "hidden",
          backgroundColor: "#deebe1",
        }}
      >
        {available ? (
          <MapView
            ref={ref}
            style={StyleSheet.absoluteFill}
            onLayout={({ nativeEvent: { layout } }) =>
              resize({ width: layout.width, height: layout.height })
            }
            initialRegion={view}
            onRegionChangeComplete={move}
            onPress={(e) => {
              if (e.nativeEvent.action !== "marker-press") pick([]);
            }}
            rotateEnabled={false}
            pitchEnabled={false}
            showsPointsOfInterest={false}
          >
            {groups.map((group) => {
              const s = group[0],
                multi = group.length > 1,
                coordinate = center(group);
              return (
                <Marker
                  key={s.id + "-" + group.length}
                  coordinate={coordinate}
                  accessibilityLabel={
                    multi ? group.length + " stations" : s.name
                  }
                  onPress={() => {
                    pick(group);
                    if (multi && view.latitudeDelta > 0.005)
                      ref.current?.animateToRegion({
                        ...coordinate,
                        latitudeDelta: view.latitudeDelta / 3,
                        longitudeDelta: view.longitudeDelta / 3,
                      });
                  }}
                >
                  <View
                    style={[
                      css.pin,
                      {
                        backgroundColor: multi
                          ? ink
                          : s.sample
                            ? "#a54219"
                            : "#146952",
                      },
                    ]}
                  >
                    {multi ? (
                      <Text adjustsFontSizeToFit numberOfLines={1} style={{ fontWeight: "800", color: "white" }}>
                        {group.length}
                      </Text>
                    ) : (
                      <Icon name="Bolt" color="white" />
                    )}
                  </View>
                </Marker>
              );
            })}
          </MapView>
        ) : (
          <Text style={{ padding: 20, color: ink }}>
            {rows.length
              ? "Use Home to browse stations on this device."
              : "No matching stations. Check the search or filters."}
          </Text>
        )}
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Text style={{ flex: 1, color: ink }}>
          {groups.length
            ? "Tap a pin for details or a number to zoom."
            : "Use List to browse stations."}
        </Text>
        <Pressable
          accessibilityRole="button"
          style={css.control}
          onPress={list}
        >
          <Text style={css.text}>List</Text>
        </Pressable>
        {available && (
          <Pressable
            accessibilityRole="button"
            style={css.control}
            onPress={() => {
              pick([]);
              ref.current?.animateToRegion(fit(rows));
            }}
          >
            <Text style={css.text}>Fit all</Text>
          </Pressable>
        )}
      </View>
      {selection.length > 0 && (
        <FlatList
          key={selection[0].id}
          style={{ maxHeight: "45%" }}
          data={selection}
          initialNumToRender={2}
          keyExtractor={(s) => s.id}
          renderItem={({ item }) => <View>{detail(item)}</View>}
        />
      )}
    </View>
  );
}
const css = StyleSheet.create({
  nav: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderColor: "#dbe5dc",
    paddingTop: 6,
    marginTop: 6,
  },
  item: { flex: 1, minHeight: 56, alignItems: "center", gap: 3 },
  badge: { borderRadius: 20, paddingHorizontal: 15, paddingVertical: 5 },
  chip: {
    minHeight: 44,
    paddingHorizontal: 12,
    backgroundColor: "#dceade",
    borderRadius: 14,
    justifyContent: "center",
  },
  heading: { fontWeight: "800", fontSize: 23, color: ink, marginBottom: 12 },
  text: { color: ink, fontSize: 15, fontWeight: "600" },
  option: { paddingVertical: 14, borderBottomWidth: 1, borderColor: "#e5eee5" },
  pin: {
    width: pinSize,
    height: pinSize,
    borderRadius: pinSize / 2,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 2,
    borderWidth: 2,
    borderColor: "white",
  },
  control: {
    backgroundColor: "white",
    minHeight: 44,
    minWidth: 60,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
});
