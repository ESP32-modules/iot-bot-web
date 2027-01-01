// Demo fallback used only when the Hub is unreachable.
const PREFIX = "iotBotDemo:v1";

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(`${PREFIX}:${key}`);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(`${PREFIX}:${key}`, JSON.stringify(value));
  } catch { /* storage full/blocked */ }
}

export function loadDemoSchedules(uuid: string): import("./types").Schedule[] {
  return read(`schedules:${uuid}`, []);
}

export function saveDemoSchedules(uuid: string, schedules: import("./types").Schedule[]): void {
  write(`schedules:${uuid}`, schedules);
}

export function loadDemoLanDevices(): import("./types").LanDevice[] | null {
  const data = read<unknown>("lanDevices", null);
  return Array.isArray(data) ? (data as import("./types").LanDevice[]) : null;
}

export function saveDemoLanDevices(devices: import("./types").LanDevice[]): void {
  write("lanDevices", devices);
}

export function formatBytes(bytes?: number | null): string {
  if (bytes == null || Number.isNaN(Number(bytes))) return "?";
  const value = Number(bytes);
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
  return `${(value / (1024 * 1024)).toFixed(1)} MB`;
}

export const DEMO_DEVICES: import("./types").BotDevice[] = [
  {
    name: "Bé cưng",
    uuid: "demo-bot-001",
    workspace_name: "Nhà của An",
    location_detail: null,
    fw_version: "0.1.0",
    battery_pct: 88,
    last_seen: "vừa xong",
    target_version: null,
    storage_total_bytes: 16777216,
    storage_used_bytes: 5242880,
  },
];

export const DEMO_LAN_DEVICES: import("./types").LanDevice[] = [
  {
    id: "demo-tv-1", name: "TV living room", device_type: "tv",
    ip_address: "192.168.1.50", protocol: "http_api", room: "Living room",
    status: "unknown", power_state: "off", note: "Demo - no real bridge yet",
  },
  {
    id: "demo-spk-1", name: "Bedroom speaker", device_type: "speaker",
    ip_address: "192.168.1.63", protocol: "dlna", room: "Bedroom",
    status: "unknown", power_state: "on", note: "Demo - no real bridge yet",
  },
  {
    id: "demo-light-1", name: "Đèn phòng ngủ", device_type: "light",
    ip_address: "192.168.1.71", protocol: "mqtt", room: "Phòng ngủ",
    status: "unknown", power_state: "off", note: "Demo - no real bridge yet",
  },
];
