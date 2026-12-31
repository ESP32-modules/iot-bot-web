// Entry point: init features, then register service worker.

import { bindBotCommands } from "./features/bot-commands.js";
import { loadDevices } from "./features/devices.js";
import { bindHubSettings } from "./features/hub-settings.js";
import { bindLanDevices, loadLanDevices } from "./features/lan-devices.js";
import { bindOtaForm } from "./features/ota.js";

bindHubSettings();
bindBotCommands();
bindOtaForm();
bindLanDevices();

loadDevices();
loadLanDevices();

const refreshBtn = document.getElementById("devices-refresh");
if (refreshBtn) refreshBtn.addEventListener("click", loadDevices);

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
