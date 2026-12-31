// Entry point: init features, then register service worker.

import { bindBotCommands } from "./features/bot-commands.js";
import { bindDevices, loadDevices } from "./features/devices.js";
import { bindHubSettings } from "./features/hub-settings.js";
import { bindLanDevices, loadLanDevices } from "./features/lan-devices.js";
import { bindMemory, loadMemory } from "./features/memory.js";
import { bindOtaForm } from "./features/ota.js";
import { bindPlugins, loadPlugins } from "./features/plugins.js";
import { bindSchedules, loadSchedules } from "./features/schedules.js";
import { bindTabs } from "./features/tabs.js";

bindTabs();
bindDevices();
bindHubSettings();
bindBotCommands();
bindOtaForm();
bindLanDevices();
bindMemory();
bindSchedules();
bindPlugins();

loadDevices();
loadLanDevices();
loadMemory();
loadSchedules();
loadPlugins();

const refreshBtn = document.getElementById("devices-refresh");
if (refreshBtn) refreshBtn.addEventListener("click", loadDevices);

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
