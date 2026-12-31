// Schedules UI (alarm/timer/reminder/music) for the selected robot.
// Live mode uses cloud-hub; demo mode persists in browser localStorage.

import { loadDemoSchedules, saveDemoSchedules } from "../lib/demo-store.js";
import { createSchedule, deleteSchedule, listSchedules } from "../lib/hub-api.js";
import { state as deviceState } from "./devices.js";

const state = { schedules: [], demo: false };

function currentUuid() {
  return deviceState.selectedUuid || document.getElementById("ota-uuid")?.value.trim() || "";
}

function esc(text) {
  return String(text ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

function setResult(text) {
  const el = document.getElementById("schedule-result");
  if (el) el.textContent = text;
}

function describe(s) {
  const when = s.run_at ? `lúc ${s.run_at}` : `${s.time_of_day ?? "?"}${s.repeat_daily ? " (mỗi ngày)" : ""}`;
  return `${s.title} · ${s.kind} · ${when} · hành động: ${s.action}${s.enabled === false ? " · tắt" : ""}`;
}

export function renderSchedules() {
  const listEl = document.getElementById("schedule-list");
  if (!listEl) return;
  listEl.replaceChildren();
  if (state.schedules.length === 0) {
    listEl.innerHTML = "<li>Chưa có lịch nào. Đặt lịch bằng form dưới.</li>";
    return;
  }
  for (const schedule of state.schedules) {
    const item = document.createElement("li");
    item.className = "mini-row";
    item.innerHTML = `<span>${esc(describe(schedule))}</span>`;
    const del = document.createElement("button");
    del.type = "button";
    del.className = "btn-danger btn-small";
    del.textContent = "Xoá";
    del.addEventListener("click", () => removeOne(schedule));
    item.appendChild(del);
    listEl.appendChild(item);
  }
}

async function removeOne(schedule) {
  const uuid = currentUuid();
  if (deviceState.demo || state.demo) {
    const next = loadDemoSchedules(uuid).filter((s) => s.id !== schedule.id);
    saveDemoSchedules(uuid, next);
    state.schedules = next;
    renderSchedules();
    setResult(`Đã xoá lịch “${schedule.title}” (demo localStorage).`);
    return;
  }
  try {
    await deleteSchedule(uuid, schedule.id);
    await loadSchedules();
    setResult("Đã xoá lịch.");
  } catch {
    setResult("Xoá lịch thất bại — Hub chưa chạy?");
  }
}

export async function loadSchedules() {
  const uuid = currentUuid();
  if (!uuid) {
    state.schedules = [];
    renderSchedules();
    return;
  }
  if (deviceState.demo) {
    state.demo = true;
    state.schedules = loadDemoSchedules(uuid);
    renderSchedules();
    return;
  }
  try {
    state.demo = false;
    const data = await listSchedules(uuid);
    state.schedules = data.schedules || [];
    renderSchedules();
  } catch {
    state.demo = true;
    state.schedules = loadDemoSchedules(uuid);
    renderSchedules();
  }
}

export function bindSchedules() {
  const form = document.getElementById("schedule-form");
  if (!form) return;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const uuid = currentUuid();
    if (!uuid) return setResult("Chọn robot trước đã.");

    const mode = document.getElementById("schedule-mode").value;
    const payload = {
      title: document.getElementById("schedule-title").value.trim(),
      kind: document.getElementById("schedule-kind").value,
      action: document.getElementById("schedule-action").value,
      enabled: true,
      repeat_daily: false,
    };
    if (mode === "daily") {
      payload.time_of_day = document.getElementById("schedule-time").value;
      payload.repeat_daily = document.getElementById("schedule-daily").checked;
    } else {
      payload.run_at = document.getElementById("schedule-datetime").value;
    }

    if (deviceState.demo || state.demo) {
      const schedule = { ...payload, id: `demo-${Date.now()}`, uuid };
      const list = loadDemoSchedules(uuid);
      list.push(schedule);
      saveDemoSchedules(uuid, list);
      state.schedules = list;
      renderSchedules();
      setResult(`Demo: đã đặt lịch “${payload.title}” (lưu trên trình duyệt này).`);
      form.reset();
      return;
    }
    try {
      await createSchedule(uuid, payload);
      await loadSchedules();
      setResult(`Đã đặt lịch “${payload.title}” cho robot.`);
      form.reset();
    } catch {
      setResult("Đặt lịch thất bại — Hub chưa chạy?");
    }
  });

  const modeSelect = document.getElementById("schedule-mode");
  if (modeSelect) {
    modeSelect.addEventListener("change", () => {
      const daily = modeSelect.value === "daily";
      document.getElementById("schedule-daily-fields").style.display = daily ? "" : "none";
      document.getElementById("schedule-once-fields").style.display = daily ? "none" : "";
    });
  }
  const refreshBtn = document.getElementById("schedule-refresh");
  if (refreshBtn) refreshBtn.addEventListener("click", loadSchedules);
}
