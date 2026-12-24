import { miles as distance } from "./nearby";
import type { Station } from "./driver";

export type Point = { latitude: number; longitude: number };
export type Bounds = Point & { latitudeDelta: number; longitudeDelta: number };
export const point = (s: Station): Point => ({
  latitude: s.lat,
  longitude: s.lon,
});
export function miles(a: Point, b: Point) {
  return distance(
    { lat: a.latitude, lon: a.longitude },
    { lat: b.latitude, lon: b.longitude },
  );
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

export const pinSize = 40;
export const pinSpacing = pinSize + 16;
type Size = { width: number; height: number };

export function center(group: Station[]): Point {
  let latitude = 0, longitude = 0;
  for (const s of group) {
    latitude += s.lat;
    longitude += s.lon;
  }
  return { latitude: latitude / group.length, longitude: longitude / group.length };
}

// Project the visible region into layout points. Every merge moves the
// centroid, so check the merged marker again before placing it.
export function clusters(rows: Station[], view: Bounds, size: Size = { width: 360, height: 400 }) {
  const { width, height } = size;
  if (width <= 0 || height <= 0 || view.longitudeDelta <= 0 || view.latitudeDelta <= 0)
    return [];
  const groups: { x: number; y: number; rows: Station[] }[] = [];
  for (const station of rows) {
    let x = (station.lon - view.longitude) * width / view.longitudeDelta;
    let y = (station.lat - view.latitude) * height / view.latitudeDelta;
    if (Math.abs(x) > width / 2 || Math.abs(y) > height / 2) continue;
    let members = [station];
    while (true) {
      let closest = -1, limit = pinSpacing ** 2;
      for (let i = 0; i < groups.length; i++) {
        const d = (x - groups[i].x) ** 2 + (y - groups[i].y) ** 2;
        if (d < limit) {
          closest = i;
          limit = d;
        }
      }
      if (closest < 0) break;
      const other = groups[closest];
      groups.splice(closest, 1);
      const weight = other.rows.length / (members.length + other.rows.length);
      x += (other.x - x) * weight;
      y += (other.y - y) * weight;
      if (members.length < other.rows.length) {
        other.rows.push(...members);
        members = other.rows;
      } else {
        members.push(...other.rows);
      }
    }
    groups.push({ x, y, rows: members });
  }
  // Keep the list order in the detail panel, including co-located stations.
  const order = new Map(rows.map((s, i) => [s, i]));
  return groups.map(group =>
    group.rows.sort((a, b) => order.get(a)! - order.get(b)!),
  );
}
