export function estimate(values: string[]) {
  if (
    values.length !== 4 ||
    values.some((x) => !/^\d+(\.\d+)?$/.test(x.trim()))
  )
    return null;
  const [capacity, start, end, power] = values.map(Number);
  if (capacity <= 0 || power <= 0 || start >= end || end > 100) return null;
  const energy = (capacity * (end - start)) / 100;
  const minutes = Math.ceil((energy * 60) / (power * 0.9));
  return Number.isSafeInteger(minutes) && minutes > 0
    ? { energy, minutes }
    : null;
}

export type Station = {
  id: string;
  name: string;
  address: string;
  plugs: string[];
  fast: boolean;
  lat: number;
  lon: number;
  sample: boolean;
};

export const samples: Station[] = [
  {
    id: "demo1",
    name: "River Walk",
    address: "Columbus, OH",
    plugs: ["CCS", "J1772"],
    fast: true,
    lat: 39.96,
    lon: -83,
    sample: true,
  },
  {
    id: "demo2",
    name: "Lakeside Library",
    address: "Cleveland, OH",
    plugs: ["J1772"],
    fast: false,
    lat: 41.5,
    lon: -81.69,
    sample: true,
  },
  {
    id: "demo3",
    name: "Market Square",
    address: "Cincinnati, OH",
    plugs: ["NACS"],
    fast: true,
    lat: 39.1,
    lon: -84.51,
    sample: true,
  },
];

export function parseStations(data: unknown): Station[] {
  if (
    !data ||
    typeof data !== "object" ||
    !("fuel_stations" in data) ||
    !Array.isArray(data.fuel_stations)
  )
    throw Error("Invalid AFDC response");
  return data.fuel_stations.flatMap((row) => {
    if (
      !Number.isInteger(row?.id) ||
      typeof row.station_name !== "string" ||
      !Number.isFinite(row.latitude) ||
      Math.abs(row.latitude) > 90 ||
      !Number.isFinite(row.longitude) ||
      Math.abs(row.longitude) > 180
    )
      return [];
    const plugs = Array.isArray(row.ev_connector_types)
      ? row.ev_connector_types
      : [];
    return [
      {
        id: String(row.id),
        name: row.station_name,
        address: [row.street_address, row.city, row.state, row.zip]
          .filter(Boolean)
          .join(", "),
        plugs: plugs.map((p: string) =>
          p === "J1772COMBO" ? "CCS" : p === "TESLA" ? "NACS" : String(p),
        ),
        fast: row.ev_dc_fast_num > 0,
        lat: row.latitude,
        lon: row.longitude,
        sample: false,
      },
    ];
  });
}

export function matches(
  s: Station,
  query: string,
  plug: string,
  fast: boolean,
) {
  return (
    (s.name + " " + s.address)
      .toLowerCase()
      .includes(query.trim().toLowerCase()) &&
    (!plug || s.plugs.includes(plug)) &&
    (!fast || s.fast)
  );
}

export function toggle(saved: Station[], s: Station) {
  return saved.some((x) => x.id === s.id)
    ? saved.filter((x) => x.id !== s.id)
    : [s, ...saved];
}

export function directions(s: Station, ios: boolean) {
  if (s.sample) return null;
  const point = s.lat + "," + s.lon;
  return ios
    ? "https://maps.apple.com/?dirflg=d&daddr=" + point
    : "google.navigation:q=" + point;
}
