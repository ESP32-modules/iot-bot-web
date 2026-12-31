// Bot fleet: renders robots, tracks selection, shows detail panel + stage.

import { DEMO_DEVICES } from "../lib/demo-data.js";
import { formatBytes } from "../lib/demo-store.js";
import { fetchDevices, getHubBase } from "../lib/hub-api.js";
import { renderStageForDevice } from "./robot-stage.js";

export const state = { devices: [], selectedUuid: "", demo: false };

function esc(text) {
  return String(text ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

export function selectDevice(uuid) {
  state.selectedUuid = uuid;
  const uuidInput = document.getElementById("ota-uuid");
  if (uuidInput) uuidInput.value = uuid;
  renderDetail();
  import("./memory.js").then((m) => m.loadMemory()).catch(() => {});
  import("./schedules.js").then((m) => m.loadSchedules()).catch(() => {});
  import("./plugins.js").then((m) => m.loadPlugins()).catch(() => {});
  document.querySelectorAll(".device-card").forEach((el) => {
    el.classList.toggle("is-selected", el.dataset.uuid === uuid);
  });
}

function renderDetail() {
  const panel = document.getElementById("bot-detail");
  const device = state.devices.find((d) => d.uuid === state.selectedUuid);
  if (panel) {
    if (!device) {
      panel.textContent = "Chọn một robot để xem chi tiết và gửi lệnh.";
    } else {
      const target = device.target_version ? ` → đang chờ OTA ${device.target_version}` : "";
      const storage = device.storage_used_bytes != null
        ? ` · Thẻ nhớ local ${formatBytes(device.storage_used_bytes)} / ${formatBytes(device.storage_total_bytes)} (${device.storage_item_count ?? "?"} mục)`
        : "";
      panel.textContent =
        `${device.uuid} · fw ${device.fw_version ?? "?"}${target}` +
        ` · Pin ${device.battery_pct ?? "?"}% · Online lần cuối: ${device.last_seen ?? "không rõ"}` +
        storage +
        (state.demo ? " · Dữ liệu DEMO (robot ảo, không phải máy thật)" : "");
    }
  }
  renderStageForDevice(device || null, state.demo);
}

export function renderDevices(devices) {
  state.devices = devices;
  const listEl = document.getElementById("device-list");
  if (!listEl) return;
  listEl.replaceChildren();
  if (devices.length === 0) {
    const li = document.createElement("li");
    li.className = "muted";
    li.textContent = "Chưa có robot nào gửi heartbeat về Hub. Khi robot lên mạng Wi-Fi, em ấy sẽ hiện ở đây.";
    listEl.appendChild(li);
    state.selectedUuid = "";
    renderDetail();
    return;
  }
  for (const device of devices) {
    const card = document.createElement("li");
    card.className = "device-card";
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.dataset.uuid = device.uuid;
    const pct = Math.max(0, Math.min(100, Number(device.battery_pct) || 0));
    const storagePct = device.storage_used_bytes != null && device.storage_total_bytes
      ? Math.min(100, Math.round((device.storage_used_bytes / Math.max(1, device.storage_total_bytes)) * 100))
      : 0;
    const displayName = device.name || device.uuid;
    card.innerHTML =
      `<span class="rowline"><span class="bname">${esc(displayName)}</span>` +
      `<span class="pill on">Online</span></span>` +
      `<span class="buuid">${esc(device.uuid)}</span>` +
      `<span class="rowline"><span>fw ${esc(device.fw_version ?? "?")}${device.target_version ? ` → ${esc(device.target_version)}` : ""}</span>` +
      `<span>${device.battery_pct ?? "?"}%</span></span>` +
      `<span class="battery"><span class="battery-fill ${pct <= 20 ? "crit" : pct <= 45 ? "low" : ""}" style="width:${pct}%"></span></span>` +
      (device.storage_used_bytes != null
        ? `<span class="rowline"><span>💾 ${formatBytes(device.storage_used_bytes)} / ${formatBytes(device.storage_total_bytes)}${device.storage_item_count != null ? ` · ${device.storage_item_count} mục` : ""}</span><span>${storagePct}%</span></span>` +
          `<span class="battery"><span class="battery-fill storage-fill" style="width:${storagePct}%"></span></span>`
        : `<span class="muted">Chưa báo dung lượng thẻ local</span>`) +
      `<span class="muted">Lần cuối thấy: ${esc(device.last_seen ?? "không rõ")}</span>`;
    card.addEventListener("click", () => selectDevice(device.uuid));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectDevice(device.uuid); }
    });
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
    if (badgeEl) { badgeEl.textContent = "🟢 LIVE — đã nối Hub thật"; badgeEl.className = "badge badge-live"; }
    if (statusEl) statusEl.textContent = `Đã nối Hub: ${getHubBase()} — lệnh sẽ đến robot thật ở heartbeat kế tiếp.`;
    renderDevices(data.devices || []);
  } catch {
    state.demo = true;
    if (badgeEl) { badgeEl.textContent = "🎮 DEMO — Hub chưa chạy, bấm thử thoải mái"; badgeEl.className = "badge badge-demo"; }
    if (statusEl) statusEl.textContent = `Chưa nối được Hub (${getHubBase()}). Đang hiển thị robot DEMO để bạn thử remote — dán địa chỉ Hub thật ở mục “Kết nối Hub” phía dưới khi có cloud-hub.`;
    renderDevices(DEMO_DEVICES);
  }
}
