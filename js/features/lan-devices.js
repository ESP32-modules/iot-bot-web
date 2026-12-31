// Home Wi-Fi devices (TV, speaker, light, AC, camera...).
// Honest topology shown in UI: GitHub Pages + cloud cannot scan your LAN.
// Devices are registered here; commands queue on the Hub and a bridge
// running inside the home LAN executes them via each vendor protocol.
// Demo mode (no Hub): devices + power state persist in localStorage and
// power commands are simulated on the card itself.

import { DEMO_LAN_DEVICES } from "../lib/demo-data.js";
import { loadDemoLanDevices, saveDemoLanDevices } from "../lib/demo-store.js";
import {
  createLanDevice,
  deleteLanDevice,
  discoverLanDevices,
  fetchLanDevices,
  queueLanCommand,
} from "../lib/hub-api.js";

const TYPE_LABELS = {
  tv: "📺 TV",
  speaker: "🔊 Loa",
  light: "💡 Đèn",
  ac: "❄️ Điều hoà",
  camera: "📷 Camera",
  robot_vacuum: "🤖 Robot hút bụi",
  other: "🧩 Khác",
};

const state = { devices: [], demo: false, query: "", room: "all" };

function setLanResult(text) {
  const el = document.getElementById("lan-result");
  if (el) el.textContent = text;
}

function setBridgeStatus(text) {
  const el = document.getElementById("lan-bridge-status");
  if (el) el.textContent = text;
}

function esc(text) {
  return String(text ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

function demoDevices() {
  return loadDemoLanDevices() ?? structuredClone(DEMO_LAN_DEVICES);
}

function saveDemo(devices) {
  saveDemoLanDevices(devices);
}

async function runAction(device, action) {
  if (state.demo) {
    const next = state.devices.map((d) => {
      if (d.id !== device.id) return d;
      const copy = { ...d };
      if (action === "power_on") copy.power_state = "on";
      if (action === "power_off") copy.power_state = "off";
      copy.status = action === "ping" ? "online (demo)" : copy.status;
      return copy;
    });
    state.devices = next;
    saveDemo(next);
    renderLanDevices(next);
    setLanResult(
      action === "ping"
        ? `Demo: ${device.name} phản hồi ping (mô phỏng, chưa có bridge thật).`
        : `Demo: đã ${action === "power_on" ? "bật" : "tắt"} ${device.name} (mô phỏng trên trình duyệt).`,
    );
    return;
  }
  try {
    const res = await queueLanCommand(device.id, action);
    setLanResult(`${device.name}: ${res.state} — ${res.detail || ""}`.trim());
  } catch {
    setLanResult("Chưa gửi được lệnh — Hub chưa chạy, hoặc bridge chưa ack. Kiểm tra mục Kết nối Hub ở tab Hệ thống.");
  }
}

function deviceCard(device) {
  const card = document.createElement("li");
  card.className = "device-card";
  const on = device.power_state === "on";
  const typeLabel = TYPE_LABELS[device.device_type] || device.device_type;
  card.innerHTML =
    `<span class="rowline"><strong>${esc(device.name)}</strong>` +
    `<span class="${on ? "lan-power-on" : "lan-power-off"}">${on ? "● Đang bật" : "○ Đang tắt"}</span></span>` +
    `<span class="muted">${esc(typeLabel)} · ${esc(device.protocol)}${device.room ? ` · ${esc(device.room)}` : ""}</span>` +
    `<span class="muted">${esc(device.ip_address || "chưa có IP")}${device.mac_address ? ` · ${esc(device.mac_address)}` : ""}</span>` +
    `<span class="muted">Trạng thái: ${esc(device.status || "unknown")}${device.note ? ` · ${esc(device.note)}` : ""}</span>`;

  const row = document.createElement("span");
  row.className = "lan-actions";
  const actions = [
    ["power_on", "⏻ Bật"],
    ["power_off", "⏻ Tắt"],
    ["ping", "📡 Ping"],
  ];
  for (const [action, label] of actions) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = action === "ping" ? "btn-secondary btn-small" : "btn-primary btn-small";
    btn.textContent = label;
    btn.disabled = action === "power_on" && on;
    btn.addEventListener("click", () => runAction(device, action));
    row.appendChild(btn);
  }
  const del = document.createElement("button");
  del.type = "button";
  del.className = "btn-danger btn-small";
  del.textContent = "Xoá thiết bị";
  del.addEventListener("click", async () => {
    if (!window.confirm(`Xoá thiết bị “${device.name}” khỏi danh sách nhà?`)) return;
    if (state.demo) {
      const next = state.devices.filter((d) => d.id !== device.id);
      state.devices = next;
      saveDemo(next);
      renderLanDevices(next);
      setLanResult(`Demo: đã xoá ${device.name}.`);
      return;
    }
    try {
      await deleteLanDevice(device.id);
      await loadLanDevices();
      setLanResult(`Đã xoá ${device.name}.`);
    } catch {
      setLanResult("Xoá thất bại — Hub chưa chạy?");
    }
  });
  row.appendChild(del);
  card.appendChild(row);
  return card;
}

function filteredDevices() {
  const q = state.query.trim().toLowerCase();
  return state.devices.filter((d) => {
    const hit = !q || `${d.name} ${d.device_type} ${d.protocol} ${d.room || ""} ${d.ip_address || ""}`.toLowerCase().includes(q);
    const room = state.room === "all" || (d.room || "") === state.room;
    return hit && room;
  });
}

function fillRooms() {
  const sel = document.getElementById("lan-room-filter");
  if (!sel) return;
  const current = sel.value || "all";
  const rooms = [...new Set(state.devices.map((d) => d.room).filter(Boolean))];
  sel.replaceChildren();
  const all = document.createElement("option");
  all.value = "all";
  all.textContent = "Tất cả các phòng";
  sel.appendChild(all);
  for (const room of rooms) {
    const o = document.createElement("option");
    o.value = room;
    o.textContent = room;
    sel.appendChild(o);
  }
  sel.value = rooms.includes(current) ? current : "all";
  state.room = sel.value;
}

export function renderLanDevices(devices) {
  state.devices = devices || [];
  fillRooms();
  const summary = document.getElementById("lan-summary");
  const onCount = state.devices.filter((d) => d.power_state === "on").length;
  if (summary) {
    summary.textContent = state.devices.length
      ? `${state.devices.length} thiết bị trong nhà · đang bật ${onCount}${state.demo ? " · DEMO (mô phỏng trên trình duyệt)" : ""}`
      : "";
  }

  const listEl = document.getElementById("lan-device-list");
  if (!listEl) return;
  listEl.replaceChildren();
  const visible = filteredDevices();
  if (!state.devices.length) {
    listEl.innerHTML = "<li>Chưa đăng ký thiết bị nào. Thêm TV/loa/đèn ở form dưới — cần IP trong LAN và bridge chạy cùng Wi-Fi để điều khiển thật.</li>";
    return;
  }
  if (!visible.length) {
    listEl.innerHTML = "<li>Không có thiết bị nào khớp tìm kiếm/bộ lọc phòng.</li>";
    return;
  }
  for (const device of visible) listEl.appendChild(deviceCard(device));
}

export async function loadLanDevices() {
  try {
    const data = await fetchLanDevices();
    state.demo = false;
    renderLanDevices(data.devices || []);
    setBridgeStatus("Bridge: đã nối Hub. Lệnh sẽ được bridge trong LAN thực thi khi Hub có agent trong nhà bạn.");
  } catch {
    state.demo = true;
    renderLanDevices(demoDevices());
    setBridgeStatus("Bridge: chế độ DEMO — chưa nối Hub/bridge thật, lệnh được mô phỏng trên trình duyệt này.");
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
      if (state.demo) {
        const device = {
          ...payload,
          id: `demo-lan-${Date.now()}`,
          status: "unknown",
          power_state: "off",
          note: "Demo localStorage",
        };
        const next = [...state.devices, device];
        state.devices = next;
        saveDemo(next);
        form.reset();
        renderLanDevices(next);
        setLanResult(`Demo: đã đăng ký ${payload.name} (lưu trên trình duyệt này).`);
        return;
      }
      try {
        await createLanDevice(payload);
        form.reset();
        await loadLanDevices();
        setLanResult(`Đã đăng ký ${payload.name} trên Hub.`);
      } catch {
        setLanResult("Đăng ký thất bại — Hub chưa chạy? Dán địa chỉ Hub ở tab Hệ thống.");
      }
    });
  }

  const discoverBtn = document.getElementById("lan-discover");
  if (discoverBtn) {
    discoverBtn.addEventListener("click", async () => {
      if (state.demo) {
        setLanResult("Demo chưa dò được mạng thật: cần bridge chạy cùng Wi-Fi nhà bạn (cloud-hub trên máy trong LAN). Web trên GitHub Pages không quét được 192.168.x.x.");
        setBridgeStatus("Bridge: chưa có — hãy chạy cloud-hub/bridge trong LAN rồi bấm dò lại.");
        return;
      }
      try {
        const res = await discoverLanDevices();
        setLanResult(`Dò thiết bị: ${res.bridge_status} — ${res.detail}`);
        setBridgeStatus(`Bridge: ${res.bridge_status} — ${res.detail}`);
        await loadLanDevices();
      } catch {
        setLanResult("Chưa dò được: cần bridge trong LAN. Trang web không tự quét Wi-Fi nhà bạn được.");
      }
    });
  }

  const refreshBtn = document.getElementById("lan-refresh");
  if (refreshBtn) refreshBtn.addEventListener("click", loadLanDevices);
  const refreshTop = document.getElementById("lan-refresh-top");
  if (refreshTop) refreshTop.addEventListener("click", loadLanDevices);

  const search = document.getElementById("lan-search");
  if (search) {
    search.addEventListener("input", () => {
      state.query = search.value;
      renderLanDevices(state.devices);
    });
  }
  const roomFilter = document.getElementById("lan-room-filter");
  if (roomFilter) {
    roomFilter.addEventListener("change", () => {
      state.room = roomFilter.value;
      renderLanDevices(state.devices);
    });
  }
}
