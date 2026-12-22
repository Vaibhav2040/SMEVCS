import React from "react";
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle, Path, Rect, G } from "react-native-svg";

const green = "#093B34",
  lime = "#C3FD83",
  white = "#F6F9EC";

function ChargingScene() {
  return (
    <View
      style={{ width: "100%", aspectRatio: 350 / 190 }}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Svg width="100%" viewBox="0 0 350 190" height="100%">
        <Circle cx="212" cy="80" r="68" fill="#20574A" />
        <Circle cx="237" cy="46" r="24" fill={lime} />
        <Path
          d="M0 126L72 65L105 86L174 28L252 93L287 73L350 118V163H0Z"
          fill="#32705E"
        />
        <Path
          d="M0 97L60 125L148 77L224 117L303 88L350 120V164H0Z"
          fill="#165144"
        />
        <G fill={green}>
          {[14, 37, 244, 329].map((x, i) => (
            <Path
              key={x}
              d={`M${x} ${98 - i * 6} l-13 32h7l-10 20h32l-10-20h7Z`}
            />
          ))}
        </G>
        <Path
          d="M5 164H345M38 176H138M205 176H295"
          stroke="#7FBA90"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <Rect x="267" y="54" width="47" height="109" rx="9" fill={lime} />
        <Rect x="275" y="63" width="31" height="44" rx="5" fill={green} />
        <Path d="M294 69L281 87H289L287 101L300 82H292Z" fill={lime} />
        <Path
          d="M267 79C243 79 264 155 243 155S233 120 216 120"
          stroke={lime}
          strokeWidth="5"
          fill="none"
        />
        <Path
          d="M29 144L33 117Q35 110 46 108L72 103L101 82Q112 75 129 75H162Q180 75 196 89L215 105L226 113V145Q225 151 215 151H42Q29 151 29 144Z"
          fill={white}
        />
        <Path
          d="M82 104L108 85Q115 81 129 81H138V104ZM144 81H162Q177 81 190 94L201 104H144Z"
          fill={green}
        />
        <Path
          d="M144 108V143M104 142H160M150 114H163"
          stroke="#79A997"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <Path d="M33 118H58L51 125H32" fill="#95DCAC" />
        <Path d="M226 115H210L215 123H226" fill="#F4794D" />
        {[72, 187].map((x) => (
          <G key={x}>
            <Circle cx={x} cy="145" r="20" fill="#052B27" />
            <Circle cx={x} cy="145" r="11" fill="#83B69B" />
            <Circle cx={x} cy="145" r="5" fill={green} />
          </G>
        ))}
      </Svg>
    </View>
  );
}

export type Start = "guest" | "vehicle" | "demo";
export default function Welcome({ start }: { start: (mode: Start) => void }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: green }}>
      <StatusBar barStyle="light-content" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.brand}>
          <Text style={styles.logo}>
            VoltPilot<Text style={{ color: lime }}> /</Text>
          </Text>
          <Text style={styles.tag}>EV PLANNER</Text>
        </View>
        <ChargingScene />
        <View>
          <Text accessibilityRole="header" style={styles.title}>
            Find your charge.{"\n"}
            <Text style={{ color: lime }}>Plan your journey.</Text>
          </Text>
          <Text style={styles.body}>
            Find stations, save your favorites and estimate charging time. No
            account or GPS needed.
          </Text>
        </View>
        <View>
          <Pressable
            accessibilityRole="button"
            accessibilityHint="Load public Ohio stations. You can change the state in Find."
            onPress={() => start("guest")}
            style={({ pressed }) => [
              styles.action,
              { backgroundColor: lime, opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <Text style={styles.primary}>Continue as guest</Text>
            <Text style={{ color: green }}>Load public stations in Ohio</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => start("vehicle")}
            style={({ pressed }) => [
              styles.action,
              styles.outline,
              pressed && { opacity: 0.7 },
            ]}
          >
            <Text style={[styles.primary, { color: white }]}>Set up my EV</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Explore demo"
            accessibilityHint="Three fictional stations without directions"
            onPress={() => start("demo")}
            style={({ pressed }) => [
              styles.action,
              pressed && { opacity: 0.7 },
            ]}
          >
            <Text style={[styles.primary, { color: lime }]}>Explore demo</Text>
            <Text style={styles.caption}>
              Three fictional stations · No directions
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingVertical: 14,
    gap: 16,
  },
  brand: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
  },
  logo: { color: white, fontSize: 27, fontWeight: "800", letterSpacing: -1 },
  tag: { color: lime, fontWeight: "700", letterSpacing: 2, fontSize: 11 },
  title: { color: white, fontSize: 38, fontWeight: "800", letterSpacing: -1.5 },
  body: { color: "#D2E5D8", fontSize: 17, lineHeight: 24, marginTop: 12 },
  action: {
    alignItems: "center",
    justifyContent: "center",
    padding: 13,
    minHeight: 54,
    borderRadius: 17,
    gap: 3,
  },
  outline: { borderWidth: 1, borderColor: "#72A994", marginVertical: 10 },
  primary: {
    fontSize: 18,
    fontWeight: "700",
    color: green,
    textAlign: "center",
  },
  caption: { fontSize: 14, color: "#D2E5D8", textAlign: "center" },
});
