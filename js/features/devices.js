// Device list feature: renders robots from the Hub into #device-list.

import { fetchDevices, getHubBase } from "../lib/hub-api.js";

export async function loadDevices() {
  const statusEl = document.getElementById("hub-status");
  const listEl = document.getElementById("device-list");

  try {
    const data = await fetchDevices();
    statusEl.textContent = `Đã nối Hub: ${getHubBase()}`;
    listEl.replaceChildren();

    const devices = data.devices || [];
    if (devices.length === 0) {
      listEl.innerHTML = "<li>Chưa có robot nào gửi heartbeat.</li>";
      return;
    }

    for (const device of devices) {
      const item = document.createElement("li");
      item.textContent = `${device.uuid} — fw ${device.fw_version ?? "?"} — pin ${device.battery_pct ?? "?"}%`;
      item.addEventListener("click", () => {
        document.getElementById("ota-uuid").value = device.uuid;
      });
      listEl.appendChild(item);
    }
  } catch {
    statusEl.textContent = `Chưa nối được Hub (${getHubBase()}). Bật cloud-hub rồi tải lại trang.`;
  }
}
