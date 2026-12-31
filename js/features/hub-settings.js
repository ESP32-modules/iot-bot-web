// Hub connection settings: point preview at a real cloud-hub.
// Only base URL is stored - never tokens or API keys.

import { getHubBase, setHubBase } from "../lib/hub-api.js";
import { loadDevices } from "./devices.js";
import { loadLanDevices } from "./lan-devices.js";
import { loadPlugins } from "./plugins.js";

export function bindHubSettings() {
  const input = document.getElementById("hub-base-input");
  const form = document.getElementById("hub-settings-form");
  const resultEl = document.getElementById("hub-settings-result");
  if (!input || !form) return;
  input.value = getHubBase();
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const applied = setHubBase(input.value);
    input.value = applied;
    if (resultEl) resultEl.textContent = `Trying Hub: ${applied} ...`;
    await loadDevices();
    await loadLanDevices();
    await loadPlugins();
    if (resultEl) resultEl.textContent = `Saved Hub address: ${applied} (kept on reload).`;
  });
}
