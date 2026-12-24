import type { Station } from "./driver";

export type Point = { lat: number; lon: number };

export function validPoint(p: Point) {
  return (
    Number.isFinite(p.lat) &&
    Math.abs(p.lat) <= 90 &&
    Number.isFinite(p.lon) &&
    Math.abs(p.lon) <= 180
  );
}

export function miles(a: Point, b: Point) {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) *
      Math.cos(b.lat * rad) *
      Math.sin(((b.lon - a.lon) * rad) / 2) ** 2;
  return 3958.76 * 2 * Math.asin(Math.sqrt(Math.min(1, h)));
}

export function eligible(s: Station) {
  return s.sample === false && validPoint(s);
}

export function nearest(rows: Station[], origin: Point | null) {
  const distance = new Map<Station, number>();
  if (!origin || !validPoint(origin)) return { rows, distance };
  for (const row of rows)
    if (eligible(row)) distance.set(row, miles(origin, row));
  // Stable sort keeps samples and unknown coordinates at the end.
  return {
    rows: [...rows].sort(
      (a, b) => (distance.get(a) ?? Infinity) - (distance.get(b) ?? Infinity),
    ),
    distance,
  };
}

type Provider = {
  permission: () => Promise<boolean>;
  locate: () => Promise<Point>;
};

export async function locateOnce(
  provider: Provider,
  signal: AbortSignal,
  timeout = 15000,
) {
  if (signal.aborted) return null;
  if (!(await provider.permission()))
    throw Error("Location permission denied. You can still search manually.");
  if (signal.aborted) return null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let cancel = () => {};
  try {
    const stop = new Promise<null>((resolve, reject) => {
      cancel = () => resolve(null);
      signal.addEventListener("abort", cancel);
      timer = setTimeout(
        () =>
          reject(Error("Location timed out. Try again or search manually.")),
        timeout,
      );
    });
    const p = await Promise.race([provider.locate(), stop]);
    if (signal.aborted || !p) return null;
    if (!validPoint(p)) throw Error("Invalid location. Try again.");
    return p;
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", cancel);
  }
}
