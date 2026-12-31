// Entry point: init features, then register the service worker.

import { loadDevices } from "./features/devices.js";
import { bindOtaForm } from "./features/ota.js";

loadDevices();
bindOtaForm();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
