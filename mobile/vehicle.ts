export const inlets = [
  "Type 1",
  "Type 2",
  "CCS1",
  "CCS2",
  "NACS",
  "CHAdeMO",
  "Unknown",
] as const;
type Inlet = (typeof inlets)[number];
export type Vehicle = {
  capacity: number;
  ac: number;
  dc: number | null;
  inlet: Inlet;
};
const key = "voltpilot.vehicle.v1";

const positive = (v: unknown): v is number =>
  typeof v === "number" && Number.isFinite(v) && v > 0;

function valid(v: unknown): v is Vehicle {
  return (
    !!v &&
    typeof v === "object" &&
    "capacity" in v &&
    positive(v.capacity) &&
    "ac" in v &&
    positive(v.ac) &&
    "dc" in v &&
    (v.dc === null || positive(v.dc)) &&
    "inlet" in v &&
    inlets.some((x) => x === v.inlet)
  );
}

function decimal(s: string) {
  return /^\d+([.,]\d+)?$/.test(s.trim())
    ? Number(s.trim().replace(",", "."))
    : NaN;
}

export function parseVehicle(
  capacity: string,
  ac: string,
  dc: string,
  inlet: string,
): Vehicle | null {
  const v = {
    capacity: decimal(capacity),
    ac: decimal(ac),
    dc: dc.trim() ? decimal(dc) : null,
    inlet,
  };
  return valid(v) ? v : null;
}

type Storage = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
};

export function vehicleStore(storage: Storage) {
  return {
    async read() {
      const raw = await storage.getItem(key);
      if (raw === null) return null;
      const v: unknown = JSON.parse(raw);
      if (!valid(v)) throw Error("Invalid saved vehicle");
      return v;
    },
    async write(v: Vehicle | null) {
      if (v === null) return storage.removeItem(key);
      if (!valid(v)) throw Error("Invalid vehicle");
      await storage.setItem(key, JSON.stringify(v));
    },
  };
}

// Treat a generic CCS listing as unspecified, including older saved rows.
function variant(label: string): Inlet {
  const code = label.trim().toUpperCase().replace(/[ -]/g, "");
  if (code === "J1772") return "Type 1";
  return (
    inlets.find((x) => x.toUpperCase().replace(" ", "") === code) ?? "Unknown"
  );
}

export function plugNote(inlet: Inlet, plugs: string[]) {
  const listed = plugs.map(variant);
  if (inlet === "Unknown") return "Vehicle inlet unknown · check your manual";
  if (listed.includes(inlet))
    return "Inlet listed · verify access and fit with operator";
  if (
    (inlet === "CCS1" && listed.includes("Type 1")) ||
    (inlet === "CCS2" && listed.includes("Type 2"))
  )
    return "Possible AC fit · verify with operator";
  return !listed.length || listed.includes("Unknown")
    ? "Connector uncertain · verify before travel"
    : "Selected inlet not listed · check adapters and access";
}

// Match only explicitly listed plugs. An AC socket at a mixed site
// does not establish that its DC fast charger fits this vehicle.
export function profileMatch(inlet: Inlet, plugs: string[], fast: boolean) {
  if (inlet === "Unknown") return false;
  return plugs.some((label) => {
    const plug = variant(label);
    if (fast && (plug === "Type 1" || plug === "Type 2")) return false;
    return (
      plug === inlet ||
      (inlet === "CCS1" && plug === "Type 1") ||
      (inlet === "CCS2" && plug === "Type 2")
    );
  });
}

export function chargingPower(
  input: string,
  mode: "AC" | "DC",
  vehicle: Vehicle | null,
) {
  const station = decimal(input);
  if (!positive(station)) return null;
  const limit = mode === "AC" ? vehicle?.ac : vehicle?.dc;
  if (limit == null)
    return { kw: station, reason: "Manual power · vehicle limit unknown" };
  return {
    kw: Math.min(limit, station),
    reason:
      limit === station
        ? "Equal limits"
        : limit < station
          ? "Vehicle limit"
          : "Charger limit",
  };
}
