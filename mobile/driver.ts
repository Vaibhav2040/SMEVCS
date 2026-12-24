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

export type StationAccess = {
  network: string;
  hours: string;
  restrictions: string;
  confirmed: string;
  restricted: boolean;
};

function textField(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

// AFDC supplies a calendar date. Never substitute updated_at or shift time zones.
function confirmation(value: unknown) {
  const date = textField(value);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return "";
  const time = Date.parse(date + "T00:00:00Z");
  return Number.isFinite(time) && new Date(time).toISOString().startsWith(date)
    ? date
    : "";
}

function stationAccess(row: Record<string, unknown>): StationAccess {
  const group = textField(row.groups_with_access_code);
  const detail = textField(row.access_detail_code);
  const restricted = row.restricted_access === true;
  const note =
    group.replace(/^public\s*(?:-\s*|$)/i, "") ||
    (detail === "CALL"
      ? "Call ahead"
      : detail === "CREDIT_CARD_ALWAYS"
        ? "Credit card at all times"
        : detail.replace(/_/g, " "));
  return {
    network: textField(row.ev_network),
    hours: textField(row.access_days_time),
    restrictions:
      [restricted ? "Restricted access" : "", note]
        .filter(Boolean)
        .join(" · ") ||
      (row.restricted_access === false ? "None reported" : ""),
    confirmed: confirmation(row.date_last_confirmed),
    restricted,
  };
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
  access?: StationAccess; // Absent on samples and pre-VOL-16 bookmarks.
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
        access: stationAccess(row),
      },
    ];
  });
}

function searchText(value: string) {
  return value.toLowerCase().replace(/[,\s]+/g, " ").trim();
}

export function matches(
  s: Station,
  query: string,
  plug: string,
  fast: boolean,
) {
  return (
    searchText(s.name + " " + s.address).includes(searchText(query)) &&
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
