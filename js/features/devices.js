// Bot fleet: renders robots, tracks selection, shows detail panel.

import { DEMO_DEVICES } from "../lib/demo-data.js";
import { formatBytes } from "../lib/demo-store.js";
import { fetchDevices, getHubBase } from "../lib/hub-api.js";

export const state = { devices: [], selectedUuid: "", demo: false };

export function selectDevice(uuid) {
  state.selectedUuid = uuid;
  const uuidInput = document.getElementById("ota-uuid");
  if (uuidInput) uuidInput.value = uuid;
  renderDetail();
  import("./memory.js").then((m) => m.loadMemory()).catch(() => {});
  import("./schedules.js").then((m) => m.loadSchedules()).catch(() => {});
  document.querySelectorAll(".device-card").forEach((el) => {
    el.classList.toggle("is-selected", el.dataset.uuid === uuid);
  });
}

function renderDetail() {
  const panel = document.getElementById("bot-detail");
  if (!panel) return;
  const device = state.devices.find((d) => d.uuid === state.selectedUuid);
  if (!device) {
    panel.textContent = "Pick a robot above to see details and send commands.";
    return;
  }
  const target = device.target_version ? ` -> target ${device.target_version}` : "";
  const storage = device.storage_used_bytes != null
    ? ` - local storage ${formatBytes(device.storage_used_bytes)} / ${formatBytes(device.storage_total_bytes)} (${device.storage_item_count ?? "?"} items)`
    : "";
  panel.textContent =
    `${device.uuid} - fw ${device.fw_version ?? "?"}${target} - battery ${device.battery_pct ?? "?"}%` +
    ` - last seen: ${device.last_seen ?? "unknown"}` + storage +
    (state.demo ? " - DEMO preview data, not a real robot" : "");
}

export function renderDevices(devices) {
  state.devices = devices;
  const listEl = document.getElementById("device-list");
  listEl.replaceChildren();
  if (devices.length === 0) {
    listEl.innerHTML = "<li>No robots have sent heartbeat to Hub yet.</li>";
    state.selectedUuid = "";
    renderDetail();
    return;
  }
  for (const device of devices) {
    const card = document.createElement("li");
    card.className = "device-card";
    card.dataset.uuid = device.uuid;
    const pct = Math.max(0, Math.min(100, Number(device.battery_pct) || 0));
    card.innerHTML =
      `<strong>${device.uuid}</strong>` +
      `<span>fw ${device.fw_version ?? "?"}${device.target_version ? ` -> ${device.target_version}` : ""}</span>` +
      `<span class="battery"><span class="battery-fill" style="width:${pct}%"></span></span>` +
      `<span class="muted">battery ${device.battery_pct ?? "?"}% - ${device.last_seen ?? "unknown"}</span>` +
      (device.storage_used_bytes != null
        ? `<span class="battery"><span class="battery-fill storage-fill" style="width:${Math.min(100, Math.round((device.storage_used_bytes / Math.max(1, device.storage_total_bytes)) * 100))}%"></span></span>`
        + `<span class="muted">storage ${formatBytes(device.storage_used_bytes)} / ${formatBytes(device.storage_total_bytes)}</span>`
        : "");
    card.addEventListener("click", () => selectDevice(device.uuid));
    listEl.appendChild(card);
  }
  if (!devices.some((d) => d.uuid === state.selectedUuid)) selectDevice(devices[0].uuid);
  else renderDetail();
}

export async function loadDevices() {
  const statusEl = document.getElementById("hub-status");
  const badgeEl = document.getElementById("mode-badge");
  try {
    const data = await fetchDevices();
    state.demo = false;
    badgeEl.textContent = "Live - real Hub connected";
    badgeEl.className = "badge badge-live";
    statusEl.textContent = `Connected to Hub: ${getHubBase()}`;
    renderDevices(data.devices || []);
  } catch {
    state.demo = true;
    badgeEl.textContent = "Preview demo - Hub unreachable";
    badgeEl.className = "badge badge-demo";
    statusEl.textContent =
      `Cannot reach Hub (${getHubBase()}). Showing demo data so you can preview the UI. Set a real Hub address in Hub connection settings below.`;
    renderDevices(DEMO_DEVICES);
  }
}
