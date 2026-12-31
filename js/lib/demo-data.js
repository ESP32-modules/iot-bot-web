// Demo data for GitHub Pages preview so reviewers see the layout before a
// real cloud-hub is reachable. Labelled in UI; never presented as live.

export const DEMO_DEVICES = [
  { uuid: "demo-bot-001", fw_version: "0.1.0", battery_pct: 88, last_seen: "just now", target_version: null },
  { uuid: "demo-bot-002", fw_version: "0.1.0", battery_pct: 34, last_seen: "just now", target_version: "0.2.0" },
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
