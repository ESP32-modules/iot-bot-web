// Bot fleet: renders robots grouped by workspace, tracks selection,
// shows detail + stage, and edits name/workspace/location per robot.
// Model: every robot has its own UUID; robots share a workspace;
// each robot has its own detailed location inside that workspace.

import { DEMO_DEVICES } from "../lib/demo-data.js";
import {
  loadDemoDeviceProfiles,
  saveDemoDeviceProfiles,
  formatBytes,
} from "../lib/demo-store.js";
import {
  createWorkspace,
  fetchDevices,
  fetchWorkspaces,
  getHubBase,
  updateDevice,
} from "../lib/hub-api.js";
import { renderStageForDevice } from "./robot-stage.js";

export const state = {
  devices: [],
  selectedUuid: "",
  demo: false,
  workspaceFilter: "all",
  workspaces: [],
};

function esc(text) {
  return String(text ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

function deviceLabel(d) {
  return d.name || d.uuid;
}

function locationLine(d) {
  const ws = d.workspace_name || "";
  const loc = d.location_detail || "";
  if (ws && loc) return `🏠 ${ws} · 📍 ${loc}`;
  if (ws) return `🏠 ${ws}`;
  if (loc) return `📍 ${loc}`;
  return "📍 Chưa đặt vị trí";
}

// ----- demo profiles: name/workspace/location edits persist per UUID -----
function withDemoProfiles(devices) {
  const profiles = loadDemoDeviceProfiles();
  return devices.map((d) => {
    const p = profiles[d.uuid];
    return p ? { ...d, ...p } : d;
  });
}

function saveDemoProfile(uuid, patch) {
  const profiles = loadDemoDeviceProfiles();
  profiles[uuid] = { ...(profiles[uuid] || {}), ...patch };
  saveDemoDeviceProfiles(profiles);
  return profiles[uuid];
}

// ----- workspaces (filter dropdown + datalist) -----
function workspacesFromDevices() {
  const map = new Map();
  for (const d of state.devices) {
    const id = d.workspace_id || "default";
    if (!map.has(id)) map.set(id, d.workspace_name || id);
  }
  return [...map.entries()].map(([id, name]) => ({ id, name, device_count: 0 }));
}

function fillWorkspaceControls() {
  const filter = document.getElementById("workspace-filter");
  const list = document.getElementById("workspace-options");
  const source = state.workspaces.length ? state.workspaces : workspacesFromDevices();
  if (filter) {
    const current = filter.value || state.workspaceFilter || "all";
    filter.replaceChildren();
    const all = document.createElement("option");
    all.value = "all";
    all.textContent = "Tất cả workspace";
    filter.appendChild(all);
    for (const w of source) {
      const o = document.createElement("option");
      o.value = w.id;
      o.textContent = w.name;
      filter.appendChild(o);
    }
    filter.value = [...filter.options].some((o) => o.value === current) ? current : "all";
    state.workspaceFilter = filter.value;
  }
  if (list) {
    list.replaceChildren();
    for (const w of source) {
      const o = document.createElement("option");
      o.value = w.name;
      list.appendChild(o);
    }
  }
}

function fillProfileForm(device) {
  const nameEl = document.getElementById("bot-name-input");
  const wsEl = document.getElementById("bot-workspace-input");
  const locEl = document.getElementById("bot-location-input");
  if (nameEl) nameEl.value = device?.name || "";
  if (wsEl) wsEl.value = device?.workspace_name || "";
  if (locEl) locEl.value = device?.location_detail || "";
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

function detailText(device) {
  const target = device.target_version ? ` · chờ OTA ${device.target_version}` : "";
  const storage = device.storage_used_bytes != null
    ? ` · thẻ ${formatBytes(device.storage_used_bytes)}/${formatBytes(device.storage_total_bytes)}`
    : "";
  return (
    `${deviceLabel(device)} · ${locationLine(device)}\n` +
    `${device.uuid} · fw ${device.fw_version ?? "?"} · pin ${device.battery_pct ?? "?"}%${storage}${target}` +
    (state.demo ? " · DEMO" : "")
  );
}

function renderDetail() {
  const panel = document.getElementById("bot-detail");
  const device = state.devices.find((d) => d.uuid === state.selectedUuid);
  if (panel) panel.textContent = device ? detailText(device) : "Chọn một robot để xem chi tiết.";
  fillProfileForm(device || null);
  renderStageForDevice(device || null, state.demo);
}

function visibleDevices() {
  if (state.workspaceFilter === "all") return state.devices;
  return state.devices.filter((d) => (d.workspace_id || "default") === state.workspaceFilter);
}

function botCard(device) {
  const card = document.createElement("li");
  card.className = "device-card";
  card.tabIndex = 0;
  card.setAttribute("role", "button");
  card.dataset.uuid = device.uuid;
  const pct = Math.max(0, Math.min(100, Number(device.battery_pct) || 0));
  card.innerHTML =
    `<span class="rowline"><span class="bname">${esc(deviceLabel(device))}</span>` +
    `<span class="pill on">${device.battery_pct ?? "?"}%</span></span>` +
    `<span class="muted">${esc(locationLine(device))}</span>` +
    `<span class="buuid">${esc(device.uuid)} · fw ${esc(device.fw_version ?? "?")}${device.target_version ? ` → ${esc(device.target_version)}` : ""}</span>` +
    `<span class="battery"><span class="battery-fill ${pct <= 20 ? "crit" : pct <= 45 ? "low" : ""}" style="width:${pct}%"></span></span>`;
  card.addEventListener("click", () => selectDevice(device.uuid));
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectDevice(device.uuid); }
  });
  return card;
}

export function renderDevices(devices) {
  state.devices = devices;
  fillWorkspaceControls();
  const listEl = document.getElementById("device-list");
  if (!listEl) return;
  listEl.replaceChildren();
  const visible = visibleDevices();
  if (!visible.length) {
    const li = document.createElement("li");
    li.className = "muted";
    li.textContent = devices.length
      ? "Workspace này chưa có bot nào."
      : "Chưa có robot nào gửi heartbeat về Hub. Khi robot lên Wi-Fi, em ấy sẽ hiện ở đây.";
    listEl.appendChild(li);
    if (!devices.length) state.selectedUuid = "";
    renderDetail();
    return;
  }
  // Group by workspace (only meaningful when showing all).
  const groups = new Map();
  for (const d of visible) {
    const id = d.workspace_id || "default";
    if (!groups.has(id)) groups.set(id, { name: d.workspace_name || id, bots: [] });
    groups.get(id).bots.push(d);
  }
  for (const [wsId, group] of groups) {
    if (state.workspaceFilter === "all") {
      const head = document.createElement("li");
      head.className = "workspace-head";
      head.innerHTML = `<span>🏠 ${esc(group.name)}</span><span class="muted">${group.bots.length} bot</span>`;
      head.dataset.workspaceId = wsId;
      listEl.appendChild(head);
    }
    for (const device of group.bots) listEl.appendChild(botCard(device));
  }
  if (!visible.some((d) => d.uuid === state.selectedUuid)) selectDevice(visible[0].uuid);
  else {
    selectDevice(state.selectedUuid);
  }
}

async function loadWorkspaces() {
  if (state.demo) {
    state.workspaces = workspacesFromDevices();
    fillWorkspaceControls();
    return;
  }
  try {
    const data = await fetchWorkspaces();
    state.workspaces = data.workspaces || [];
    fillWorkspaceControls();
  } catch {
    state.workspaces = workspacesFromDevices();
  }
}

export async function loadDevices() {
  const statusEl = document.getElementById("hub-status");
  const badgeEl = document.getElementById("mode-badge");
  try {
    const data = await fetchDevices();
    state.demo = false;
    state.workspaces = [];
    if (badgeEl) { badgeEl.textContent = "🟢 LIVE — đã nối Hub thật"; badgeEl.className = "badge badge-live"; }
    if (statusEl) statusEl.textContent = `Đã nối Hub: ${getHubBase()}`;
    renderDevices(data.devices || []);
    loadWorkspaces();
  } catch {
    state.demo = true;
    if (badgeEl) { badgeEl.textContent = "🎮 DEMO — bấm thử thoải mái"; badgeEl.className = "badge badge-demo"; }
    if (statusEl) statusEl.textContent = `Chưa nối được Hub (${getHubBase()}). Đang hiển thị robot DEMO — dán địa chỉ Hub thật ở tab Hệ thống.`;
    renderDevices(withDemoProfiles(DEMO_DEVICES));
  }
}

function setProfileResult(text) {
  const el = document.getElementById("bot-profile-result");
  if (el) el.textContent = text;
}

async function saveProfile(event) {
  event.preventDefault();
  const uuid = state.selectedUuid;
  if (!uuid) return setProfileResult("Chọn một robot ở trên trước đã.");
  const name = document.getElementById("bot-name-input")?.value.trim() || null;
  const workspaceName = document.getElementById("bot-workspace-input")?.value.trim() || null;
  const locationDetail = document.getElementById("bot-location-input")?.value.trim() || null;

  const applyLocal = (patch) => {
    state.devices = state.devices.map((d) => (d.uuid === uuid ? { ...d, ...patch } : d));
  };

  if (state.demo) {
    const saved = saveDemoProfile(uuid, {
      name,
      workspace_name: workspaceName,
      location_detail: locationDetail,
    });
    applyLocal(saved);
    renderDevices(state.devices);
    setProfileResult("Demo: đã lưu (trên trình duyệt này).");
    return;
  }
  try {
    const updated = await updateDevice(uuid, {
      name,
      workspace_name: workspaceName,
      location_detail: locationDetail,
    });
    applyLocal({
      name: updated.name,
      workspace_id: updated.workspace_id,
      workspace_name: updated.workspace_name,
      location_detail: updated.location_detail,
    });
    if (workspaceName) {
      try { await createWorkspace({ name: workspaceName }); } catch { /* already exists */ }
    }
    await loadDevices();
    setProfileResult("Đã lưu tên, workspace & vị trí cho bot này.");
  } catch {
    setProfileResult("Lưu thất bại — Hub chưa chạy?");
  }
}

export function bindDevices() {
  const filter = document.getElementById("workspace-filter");
  if (filter) {
    filter.addEventListener("change", () => {
      state.workspaceFilter = filter.value;
      renderDevices(state.devices);
    });
  }
  const form = document.getElementById("bot-profile-form");
  if (form) form.addEventListener("submit", saveProfile);
}
