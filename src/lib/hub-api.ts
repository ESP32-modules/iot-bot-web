// Hub API access. No UI, no rendering — pure network layer.

const DEFAULT_HUB_BASE = "http://127.0.0.1:8000";
const STORAGE_KEY = "hubApiBase";

export function getHubBase(): string {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return (saved || DEFAULT_HUB_BASE).replace(/\/$/, "");
  } catch {
    return DEFAULT_HUB_BASE;
  }
}

export function setHubBase(value: string): string {
  const clean = (value || "").trim().replace(/\/$/, "");
  try {
    if (clean) localStorage.setItem(STORAGE_KEY, clean);
    else localStorage.removeItem(STORAGE_KEY);
  } catch { /* private mode */ }
  return getHubBase();
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${getHubBase()}${path}`, options);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json() as Promise<T>;
}

function jsonPost(body: unknown): RequestInit {
  return {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

export const fetchDevices = () => request<{ devices: import("./types").BotDevice[] }>("/api/v1/devices");
export const assignOta = (uuid: string, version: string) =>
  request<unknown>(`/api/v1/devices/${encodeURIComponent(uuid)}/update`, jsonPost({ version }));
export const fetchUpdateInfo = (uuid: string, currentVersion?: string) => {
  const q = currentVersion ? `?current_version=${encodeURIComponent(currentVersion)}` : "";
  return request<{ state: "available" | "queued" | "up_to_date" | "unknown"; current_version?: string; available_version?: string | null }>(
    `/api/v1/devices/${encodeURIComponent(uuid)}/update-info${q}`,
  );
};
export const chatWithRobot = (uuid: string, message: string, sessionId?: string) =>
  request<{ reply?: string; session_id?: string }>(
    `/api/v1/devices/${encodeURIComponent(uuid)}/chat`,
    jsonPost({ message, session_id: sessionId || null }),
  );

export const fetchLanDevices = () => request<{ devices: import("./types").LanDevice[] }>("/api/v1/lan-devices");
export const createLanDevice = (payload: Record<string, unknown>) =>
  request<unknown>("/api/v1/lan-devices", jsonPost(payload));
export const deleteLanDevice = (id: string) =>
  request<unknown>(`/api/v1/lan-devices/${encodeURIComponent(id)}`, { method: "DELETE" });
export const queueLanCommand = (id: string, action: string) =>
  request<{ state: string; detail?: string }>(`/api/v1/lan-devices/${encodeURIComponent(id)}/commands`, jsonPost({ action }));
export const discoverLanDevices = () =>
  request<{ bridge_status: string; detail?: string }>("/api/v1/lan-devices/discover", { method: "POST" });

export const listSchedules = (uuid: string) =>
  request<{ schedules: import("./types").Schedule[] }>(`/api/v1/devices/${encodeURIComponent(uuid)}/schedules`);
export const createSchedule = (uuid: string, payload: Record<string, unknown>) =>
  request<unknown>(`/api/v1/devices/${encodeURIComponent(uuid)}/schedules`, jsonPost(payload));
export const deleteSchedule = (uuid: string, id: string) =>
  request<unknown>(`/api/v1/devices/${encodeURIComponent(uuid)}/schedules/${encodeURIComponent(id)}`, { method: "DELETE" });

export interface MusicTrack {
  name: string;
  title: string;
  size_bytes?: number;
  url: string;
}
export const fetchMusic = (uuid: string) =>
  request<{ tracks: MusicTrack[] }>(`/api/v1/devices/${encodeURIComponent(uuid)}/music`);
export const musicTrackUrl = (uuid: string, name: string) =>
  `${getHubBase()}/api/v1/devices/${encodeURIComponent(uuid)}/music/${encodeURIComponent(name)}`;
