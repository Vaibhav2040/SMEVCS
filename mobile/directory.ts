import { parseStations, samples, Station } from "./driver";

type Directory = {
  stations: Station[];
  source: string;
  phase: "idle" | "loading" | "failed" | "ready";
};

export const offline: Directory = {
  stations: samples,
  source: "Offline samples · fictional Ohio locations",
  phase: "idle",
};

type Request = (
  url: string,
  options: { signal: AbortSignal },
) => Promise<{ ok: boolean; json(): Promise<unknown> }>;

export function createDirectory(request: Request = fetch, timeoutMs = 20000) {
  let active: AbortController | undefined;

  function cancel() {
    active?.abort();
    active = undefined;
  }

  async function load(code: string, publish: (value: Directory) => void) {
    cancel();
    const controller = new AbortController();
    active = controller;
    publish({
      stations: [],
      source: `Loading AFDC · ${code}`,
      phase: "loading",
    });
    function fail() {
      if (active !== controller) return;
      active = undefined;
      publish({
        ...offline,
        source: `AFDC unavailable for ${code} · ${offline.source}`,
        phase: "failed",
      });
    }
    const timer = setTimeout(() => {
      fail();
      controller.abort();
    }, timeoutMs);
    try {
      const response = await request(
        "https://developer.nlr.gov/api/alt-fuel-stations/v1.json?api_key=DEMO_KEY&fuel_type=ELEC&country=US&access=public&status=E&limit=all&state=" +
          code,
        { signal: controller.signal },
      );
      if (!response.ok) throw Error("AFDC unavailable");
      const data = await response.json();
      const stations = parseStations(data);
      const rows = (data as { fuel_stations: unknown[] }).fuel_stations;
      if (
        controller.signal.aborted ||
        (rows.length && !stations.length) ||
        rows.some(
          (row) =>
            !row ||
            typeof row !== "object" ||
            !("state" in row) ||
            row.state !== code,
        )
      )
        throw Error("Unusable AFDC results");
      if (active === controller)
        publish({
          stations,
          source: `AFDC · ${code} · public stations`,
          phase: "ready",
        });
    } catch {
      fail();
    } finally {
      clearTimeout(timer);
      if (active === controller) active = undefined;
    }
  }

  return { load, cancel };
}
