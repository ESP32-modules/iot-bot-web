// Demo data for GitHub Pages preview so reviewers see the layout before a
// real cloud-hub is reachable. Labelled in UI; never presented as live.

export const DEMO_DEVICES = [
  { name: "Bot của An", uuid: "demo-bot-001", fw_version: "0.1.0", battery_pct: 88, last_seen: "vừa xong", target_version: null, storage_total_bytes: 16777216, storage_used_bytes: 5242880, storage_item_count: 37 },
  { name: "Bot phòng khách", uuid: "demo-bot-002", fw_version: "0.1.0", battery_pct: 34, last_seen: "vừa xong", target_version: "0.2.0", storage_total_bytes: 16777216, storage_used_bytes: 12582912, storage_item_count: 112 },
];

export const DEMO_LAN_DEVICES = [
  {
    id: "demo-tv-1", name: "TV living room", device_type: "tv",
    ip_address: "192.168.1.50", protocol: "http_api", room: "Living room",
    status: "unknown", note: "Demo - no real bridge yet",
  },
  {
    id: "demo-spk-1", name: "Bedroom speaker", device_type: "speaker",
    ip_address: "192.168.1.63", protocol: "dlna", room: "Bedroom",
    status: "unknown", note: "Demo - no real bridge yet",
  },
];
