export type Lang = "vi" | "en";
export type Theme = "light" | "dark" | "blue" | "midnight";
export type TabId = "be-cung" | "suc-khoe" | "ky-nang";
export type Mood =
  | "idle" | "happy" | "full" | "low" | "empty" | "charging"
  | "think" | "listen" | "speak" | "schedule" | "update"
  | "sleep" | "angry" | "exhausted" | "cuddle" | "pout" | "charging" | "offline";

export interface BotDevice {
  uuid: string;
  name?: string;
  workspace_name?: string;
  location_detail?: string | null;
  fw_version?: string;
  battery_pct?: number | null;
  charging?: boolean;
  last_seen?: string;
  target_version?: string | null;
  storage_total_bytes?: number;
  storage_used_bytes?: number;
}

export interface LanDevice {
  id: string;
  name: string;
  device_type: string;
  ip_address?: string | null;
  mac_address?: string | null;
  protocol: string;
  room?: string | null;
  status?: string;
  power_state?: "on" | "off" | string;
  note?: string;
}

export interface Schedule {
  id: string;
  uuid?: string;
  title: string;
  kind: string;
  action: string;
  enabled?: boolean;
  repeat_daily?: boolean;
  time_of_day?: string;
  run_at?: string;
}

export interface UpdateInfo {
  state: "available" | "queued" | "up_to_date" | "unknown";
  current_version: string | null;
  available_version?: string | null;
}
