// Hub API access. This module knows the Hub only - no DOM, no rendering.

const DEFAULT_HUB_BASE = "http://127.0.0.1:8000";
const STORAGE_KEY = "hubApiBase";

export function getHubBase() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return (saved || DEFAULT_HUB_BASE).replace(/\/$/, "");
}

export function setHubBase(value) {
  const clean = (value || "").trim().replace(/\/$/, "");
  if (clean) localStorage.setItem(STORAGE_KEY, clean);
  else localStorage.removeItem(STORAGE_KEY);
  return getHubBase();
}

async function request(path, options = {}) {
  const response = await fetch(`${getHubBase()}${path}`, options);
  if (!response.ok) {
    let detail = null;
    try {
      const body = await response.json();
      detail = body?.detail ?? body;
    } catch { /* non-JSON error body */ }
    const err = new Error(`HTTP ${response.status}`);
    err.status = response.status;
    err.detail = detail;
    throw err;
  }
  return response.json();
}

function jsonPost(body) {
  return {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

export function fetchDevices(workspaceId) {
  const q = workspaceId && workspaceId !== "all" ? `?workspace_id=${encodeURIComponent(workspaceId)}` : "";
  return request(`/api/v1/devices${q}`);
}

export function updateDevice(uuid, payload) {
  return request(`/api/v1/devices/${encodeURIComponent(uuid)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function fetchWorkspaces() {
  return request("/api/v1/workspaces");
}

export function createWorkspace(payload) {
  return request("/api/v1/workspaces", jsonPost(payload));
}

export function assignOta(uuid, version) {
  return request(`/api/v1/devices/${encodeURIComponent(uuid)}/update`, jsonPost({ version }));
}

export function cancelOta(uuid) {
  return request(`/api/v1/devices/${encodeURIComponent(uuid)}/update`, { method: "DELETE" });
}

export function sendBotCommand(uuid, command) {
  return request(`/api/v1/devices/${encodeURIComponent(uuid)}/commands`, jsonPost({ command }));
}

export function fetchLanDevices() {
  return request("/api/v1/lan-devices");
}

export function createLanDevice(payload) {
  return request("/api/v1/lan-devices", jsonPost(payload));
}

export function deleteLanDevice(deviceId) {
  return request(`/api/v1/lan-devices/${encodeURIComponent(deviceId)}`, { method: "DELETE" });
}

export function queueLanCommand(deviceId, action) {
  return request(`/api/v1/lan-devices/${encodeURIComponent(deviceId)}/commands`, jsonPost({ action }));
}

export function discoverLanDevices() {
  return request("/api/v1/lan-devices/discover", { method: "POST" });
}

export function listMemoryFacts(uuid, person) {
  const q = person ? `?person=${encodeURIComponent(person)}` : "";
  return request(`/api/v1/devices/${encodeURIComponent(uuid)}/memory/facts${q}`);
}

export function rememberFact(uuid, payload) {
  return request(`/api/v1/devices/${encodeURIComponent(uuid)}/memory/facts`, jsonPost(payload));
}

export function learnFromText(uuid, payload) {
  return request(`/api/v1/devices/${encodeURIComponent(uuid)}/memory/learn`, jsonPost(payload));
}

export function forgetFact(uuid, person, factKey) {
  return request(
    `/api/v1/devices/${encodeURIComponent(uuid)}/memory/facts/${encodeURIComponent(factKey)}?person=${encodeURIComponent(person)}`,
    { method: "DELETE" },
  );
}

export function listSchedules(uuid) {
  return request(`/api/v1/devices/${encodeURIComponent(uuid)}/schedules`);
}

export function createSchedule(uuid, payload) {
  return request(`/api/v1/devices/${encodeURIComponent(uuid)}/schedules`, jsonPost(payload));
}

export function deleteSchedule(uuid, scheduleId) {
  return request(
    `/api/v1/devices/${encodeURIComponent(uuid)}/schedules/${encodeURIComponent(scheduleId)}`,
    { method: "DELETE" },
  );
}

function pluginPath(uuid, pluginId, suffix = "") {
  return `/api/v1/devices/${encodeURIComponent(uuid)}/plugins/${encodeURIComponent(pluginId)}${suffix}`;
}

export function fetchPluginCatalog() {
  return request("/api/v1/plugins/catalog");
}

export function listDevicePlugins(uuid) {
  return request(`/api/v1/devices/${encodeURIComponent(uuid)}/plugins`);
}

export function installPlugin(uuid, pluginId, payload) {
  return request(pluginPath(uuid, pluginId, "/install"), jsonPost(payload));
}

export function togglePlugin(uuid, pluginId, payload) {
  return request(pluginPath(uuid, pluginId, "/toggle"), jsonPost(payload));
}

export function configurePlugin(uuid, pluginId, payload) {
  return request(pluginPath(uuid, pluginId, "/config"), jsonPost(payload));
}

export function uninstallPlugin(uuid, pluginId) {
  return request(pluginPath(uuid, pluginId), { method: "DELETE" });
}
