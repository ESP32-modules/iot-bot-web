// Home-LAN devices (TV, speaker, light...).
// Honest constraint shown in UI: a browser on GitHub Pages and a cloud server
// cannot scan a home Wi-Fi network or reach 192.168.x.x. Devices are registered
// manually; commands are queued for a bridge agent running inside that LAN.

import { DEMO_LAN_DEVICES } from "../lib/demo-data.js";
import {
  createLanDevice,
  deleteLanDevice,
  discoverLanDevices,
  fetchLanDevices,
  queueLanCommand,
} from "../lib/hub-api.js";

function setLanResult(text) {
  const el = document.getElementById("lan-result");
  if (el) el.textContent = text;
}

function deviceCard(device) {
  const card = document.createElement("li");
  card.className = "device-card";
  card.innerHTML =
    `<strong>${device.name}</strong>` +
    `<span class="muted">${device.device_type} - ${device.protocol}` +
    `${device.room ? ` - ${device.room}` : ""}</span>` +
    `<span class="muted">${device.ip_address || "no IP"}${device.mac_address ? ` - ${device.mac_address}` : ""}</span>` +
    `<span class="muted">status: ${device.status || "unknown"}${device.note ? ` - ${device.note}` : ""}</span>`;

  const row = document.createElement("span");
  row.className = "btn-row";
  for (const action of ["ping", "power_on", "power_off"]) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn-secondary";
    btn.textContent = action;
    btn.addEventListener("click", async () => {
      try {
        const res = await queueLanCommand(device.id, action);
        setLanResult(`${device.name}: ${res.state} - ${res.detail}`);
      } catch {
        setLanResult("Cannot queue command - Hub unreachable or demo preview (needs real Hub).");
      }
    });
    row.appendChild(btn);
  }
  const del = document.createElement("button");
  del.type = "button";
  del.className = "btn-danger";
  del.textContent = "Delete";
  del.addEventListener("click", async () => {
    try {
      await deleteLanDevice(device.id);
      await loadLanDevices();
      setLanResult(`Deleted ${device.name}.`);
    } catch {
      setLanResult("Delete failed - Hub is down or demo preview.");
    }
  });
  row.appendChild(del);
  card.appendChild(row);
  return card;
}

export function renderLanDevices(devices) {
  const listEl = document.getElementById("lan-device-list");
  if (!listEl) return;
  listEl.replaceChildren();
  if (devices.length === 0) {
    listEl.innerHTML = "<li>No LAN devices registered yet. Add a TV/speaker below.</li>";
    return;
  }
  for (const device of devices) listEl.appendChild(deviceCard(device));
}

export async function loadLanDevices() {
  try {
    const data = await fetchLanDevices();
    renderLanDevices(data.devices || []);
  } catch {
    renderLanDevices(DEMO_LAN_DEVICES);
  }
}

export function bindLanDevices() {
  const form = document.getElementById("lan-form");
  if (form) {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const payload = {
        name: document.getElementById("lan-name").value.trim(),
        device_type: document.getElementById("lan-type").value,
        ip_address: document.getElementById("lan-ip").value.trim() || null,
        mac_address: document.getElementById("lan-mac").value.trim() || null,
        protocol: document.getElementById("lan-protocol").value,
        room: document.getElementById("lan-room").value.trim() || null,
      };
      try {
        await createLanDevice(payload);
        form.reset();
        await loadLanDevices();
        setLanResult(`Registered ${payload.name}.`);
      } catch {
        setLanResult("Register failed - Hub unreachable (demo preview cannot save).");
      }
    });
  }
  const discoverBtn = document.getElementById("lan-discover");
  if (discoverBtn) {
    discoverBtn.addEventListener("click", async () => {
      try {
        const res = await discoverLanDevices();
        setLanResult(`Discovery: ${res.bridge_status} - ${res.detail}`);
      } catch {
        setLanResult("Not discovered yet: needs a bridge inside your LAN. A web page on GitHub Pages cannot scan your home Wi-Fi.");
      }
    });
  }
  const refreshBtn = document.getElementById("lan-refresh");
  if (refreshBtn) refreshBtn.addEventListener("click", loadLanDevices);
}
