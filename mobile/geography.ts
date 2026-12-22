import type { Station } from "./driver";

export type Point = { latitude: number; longitude: number };
export type Bounds = Point & { latitudeDelta: number; longitudeDelta: number };
export const point = (s: Station): Point => ({
  latitude: s.lat,
  longitude: s.lon,
});
export function miles(a: Point, b: Point) {
  const r = Math.PI / 180;
  const h =
    Math.sin(((b.latitude - a.latitude) * r) / 2) ** 2 +
    Math.cos(a.latitude * r) *
      Math.cos(b.latitude * r) *
      Math.sin(((b.longitude - a.longitude) * r) / 2) ** 2;
  return 7918 * Math.asin(Math.sqrt(Math.min(1, h)));
}

export function fit(rows: Station[]): Bounds {
  if (!rows.length)
    return {
      latitude: 40,
      longitude: -83,
      latitudeDelta: 6,
      longitudeDelta: 6,
    };
  let south = 90,
    north = -90,
    west = 180,
    east = -180;
  for (const s of rows) {
    south = Math.min(south, s.lat);
    north = Math.max(north, s.lat);
    west = Math.min(west, s.lon);
    east = Math.max(east, s.lon);
  }
  return {
    latitude: (north + south) / 2,
    longitude: (west + east) / 2,
    latitudeDelta: Math.max(0.04, (north - south) * 1.45, (east - west) * 1.5),
    longitudeDelta: Math.max(0.04, (east - west) * 1.45, (north - south) * 1.5),
  };
}

// Keep native marker count bounded even for a whole state.
export function clusters(rows: Station[], view: Bounds) {
  const cells = new Map<string, Station[]>();
  for (const s of rows) {
    const x = (s.lon - view.longitude) / view.longitudeDelta;
    const y = (s.lat - view.latitude) / view.latitudeDelta;
    if (Math.abs(x) > 0.5 || Math.abs(y) > 0.5) continue;
    const key = Math.floor((x + 0.5) * 8) + "," + Math.floor((y + 0.5) * 9);
    const group = cells.get(key);
    if (group) group.push(s);
    else cells.set(key, [s]);
  }
  return [...cells.values()];
}
