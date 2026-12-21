// Entry point only for the disposable iOS UI-test copy.
import { registerRootComponent } from "expo";
import App from "../App";

function response(state, name, id) {
  return {
    ok: true,
    json: async () => ({
      fuel_stations: [{
        station_name: name, id, state, latitude: 40, longitude: -82,
        ev_connector_types: ["J1772"],
      }],
    }),
  };
}

let paAttempts = 0;
let finishIndiana;
globalThis.fetch = async (url) => {
  const state = new URL(url).searchParams.get("state");
  if (state === "OH") {
    if (finishIndiana) {
      const finish = finishIndiana;
      finishIndiana = undefined;
      // Ignore cancellation deliberately. Complete after the newer OH result.
      setTimeout(() => finish(response("IN", "Late Indiana", 3)), 500);
      return response("OH", "Ohio Return", 4);
    }
    return response("OH", "Ohio First", 1);
  }
  if (state === "PA" && ++paAttempts > 1) {
    return response("PA", "Pennsylvania Retry", 2);
  }
  if (state === "IN") {
    return new Promise((resolve) => { finishIndiana = resolve; });
  }
  throw new TypeError("Simulated network failure");
};
registerRootComponent(App);
