import React, { useState } from "react";
import { FlatList, Modal, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import type { Station } from "./driver";
import { mapDocument, mappable, selection } from "./map/document";

type Props = {
  rows: Station[];
  close: () => void;
  card: (s: Station) => React.ReactElement;
};

export function StationMap({ rows, close, card }: Props) {
  // Freeze the filtered order while the map is open, including when removing bookmarks.
  const [snapshot] = useState(rows);
  const [source] = useState(() => ({ html: mapDocument(snapshot) }));
  const [chosen, choose] = useState<number[]>([]);
  const [failed, fail] = useState(false);
  const current = new Map(rows.map((s) => [s.id, s]));
  const selected = chosen.flatMap((i) => current.get(snapshot[i].id) ?? []);
  const count = snapshot.filter(mappable).length;
  return (
    <Modal onRequestClose={close} animationType="slide">
      <SafeAreaView style={{ flex: 1, backgroundColor: "#f4f6ee" }}>
        <View style={{ paddingHorizontal: 16 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text style={{ fontSize: 20, fontWeight: "800", color: "#103f39" }}>
              Station map
            </Text>
            <Pressable accessibilityRole="button" onPress={close}>
              <Text
                style={{
                  paddingVertical: 15,
                  color: "#103f39",
                  fontWeight: "700",
                }}
              >
                Back to list
              </Text>
            </Pressable>
          </View>
          <Text>
            {count} of {snapshot.length} mapped · No live availability
          </Text>
          <Text style={{ marginVertical: 6 }}>
            Orange = offline sample · Green = AFDC · ⚡ DC fast
          </Text>
        </View>
        {failed || !count ? (
          <Text style={{ padding: 16 }}>
            Map unavailable. Return to the list.
          </Text>
        ) : (
          <WebView
            source={source}
            originWhitelist={["*"]}
            onShouldStartLoadWithRequest={({ url }) =>
              url === "about:blank" || url.startsWith("data:text/html")
            }
            applicationNameForUserAgent="VoltPilot/1.0 (github.com/Vaibhav2040/SMEVCS)"
            onError={() => fail(true)}
            onMessage={(e) =>
              choose(selection(e.nativeEvent.data, snapshot.length))
            }
          />
        )}
        {chosen.length ? (
          <FlatList
            style={{ maxHeight: "40%", paddingHorizontal: 12 }}
            key={chosen.join(",")}
            data={selected}
            keyExtractor={(s) => s.id}
            renderItem={({ item }) => card(item)}
            ListEmptyComponent={
              <Text>Removed from Saved. Reopen map to refresh pins.</Text>
            }
          />
        ) : (
          <Text style={{ padding: 14, color: "#103f39" }}>
            Tap a pin or count for details. Street tiles share the visible area
            with OpenStreetMap.
          </Text>
        )}
      </SafeAreaView>
    </Modal>
  );
}
