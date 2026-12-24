import { useEffect, useRef, useState } from "react";
import { Alert, AppState } from "react-native";
import * as Location from "expo-location";
import { locateOnce, Point } from "./nearby";

const provider = {
  permission: async () =>
    (await Location.requestForegroundPermissionsAsync()).granted,
  locate: async () => {
    try {
      const { coords } = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      return { lat: coords.latitude, lon: coords.longitude };
    } catch {
      throw Error("Check location services or search manually.");
    }
  },
};

export function useNearby() {
  const [origin, setOrigin] = useState<Point | null>(null);
  const [waiting, setWaiting] = useState(false);
  const request = useRef<AbortController | null>(null);
  function clear() {
    request.current?.abort();
    request.current = null;
    setWaiting(false);
    setOrigin(null);
  }
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "background") clear();
    });
    return () => {
      subscription.remove();
      request.current?.abort();
    };
  }, []);
  useEffect(() => {
    if (!origin) return;
    const timer = setTimeout(clear, 300000);
    return () => clearTimeout(timer);
  }, [origin]);
  async function start() {
    if (request.current) return;
    const current = new AbortController();
    request.current = current;
    setWaiting(true);
    try {
      const point = await locateOnce(provider, current.signal);
      if (!current.signal.aborted) setOrigin(point);
    } catch (error) {
      if (!current.signal.aborted)
        Alert.alert(
          "Near me unavailable",
          error instanceof Error ? error.message : "Search manually.",
        );
    } finally {
      if (request.current === current) {
        request.current = null;
        setWaiting(false);
      }
    }
  }
  return { origin, waiting, clear, start };
}
