// Demo persistence for GitHub Pages preview (localStorage only).
// Used only when Hub is unreachable. Never stores tokens/secrets.

const PREFIX = "iotBotDemo:v1";

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(`${PREFIX}:${key}`);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(`${PREFIX}:${key}`, JSON.stringify(value));
  } catch {
    // storage full/blocked: demo simply keeps data in-memory for the session
  }
}

export function loadDemoFacts(uuid) {
  return read(`facts:${uuid}`, []);
}

export function saveDemoFacts(uuid, facts) {
  write(`facts:${uuid}`, facts);
}

export function loadDemoSchedules(uuid) {
  return read(`schedules:${uuid}`, []);
}

export function saveDemoSchedules(uuid, schedules) {
  write(`schedules:${uuid}`, schedules);
}

export function loadDemoPlugins(uuid) {
  const data = read(`plugins:${uuid}`, {});
  return data && typeof data === "object" && !Array.isArray(data) ? data : {};
}

export function loadDemoLanDevices() {
  const data = read("lanDevices", null);
  return Array.isArray(data) ? data : null;
}

export function saveDemoLanDevices(devices) {
  write("lanDevices", devices);
}

export function saveDemoPlugins(uuid, plugins) {
  write(`plugins:${uuid}`, plugins);
}

export function loadDemoDeviceProfiles() {
  const data = read("deviceProfiles", {});
  return data && typeof data === "object" && !Array.isArray(data) ? data : {};
}

export function saveDemoDeviceProfiles(profiles) {
  write("deviceProfiles", profiles);
}

export function formatBytes(bytes) {
  if (bytes == null || Number.isNaN(Number(bytes))) return "?";
  const value = Number(bytes);
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
  return `${(value / (1024 * 1024)).toFixed(1)} MB`;
}
