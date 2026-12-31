// Hub API access. This module knows the Hub only - no DOM, no rendering.

const DEFAULT_HUB_BASE = "http://127.0.0.1:8000";

export function getHubBase() {
  const saved = localStorage.getItem("hubApiBase");
  return (saved || DEFAULT_HUB_BASE).replace(/\/$/, "");
}

export async function fetchDevices() {
  const response = await fetch(`${getHubBase()}/api/v1/devices`);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return response.json();
}

export async function assignOta(uuid, version) {
  const response = await fetch(
    `${getHubBase()}/api/v1/devices/${encodeURIComponent(uuid)}/update`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ version }),
    },
  );
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return response.json();
}
