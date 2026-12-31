// Robot stage: the animated face + meters on the remote screen.
// Pure presentation - reads device data, never talks to the Hub.

import { formatBytes } from "../lib/demo-store.js";

const pos = { x: 0, y: 0, rot: 0 };
const LIMIT_X = 72;
const LIMIT_Y = 16;

function applyTransform() {
  const body = document.getElementById("bot-body");
  if (body) {
    body.style.transform =
      `translate(${pos.x}px, ${pos.y}px) rotate(${pos.rot}deg)`;
  }
}

export function resetStage() {
  pos.x = 0;
  pos.y = 0;
  pos.rot = 0;
  applyTransform();
}

// Simulated movement from the D-pad (Hub has no move_* command yet).
export function moveStage(direction) {
  if (direction === "left") { pos.x -= 18; pos.rot = -7; }
  if (direction === "right") { pos.x += 18; pos.rot = 7; }
  if (direction === "up") { pos.y -= 10; pos.rot = 0; }
  if (direction === "down") { pos.y += 10; pos.rot = 0; }
  pos.x = Math.max(-LIMIT_X, Math.min(LIMIT_X, pos.x));
  pos.y = Math.max(-LIMIT_Y, Math.min(LIMIT_Y, pos.y));
  applyTransform();
}

// Small bounce used for beep / happy reactions.
export function wiggleStage() {
  const body = document.getElementById("bot-body");
  if (!body) return;
  body.animate(
    [
      { transform: body.style.transform },
      { transform: `translate(${pos.x}px, ${pos.y - 10}px) rotate(${pos.rot}deg)` },
      { transform: `translate(${pos.x}px, ${pos.y}px) rotate(${pos.rot}deg)` },
    ],
    { duration: 420, easing: "cubic-bezier(.3,1.4,.5,1)" },
  );
}

export function setStageMood(mood, label) {
  const screen = document.getElementById("bot-screen");
  if (screen) screen.dataset.mood = mood;
  const moodEl = document.getElementById("bot-mood");
  if (moodEl && label) moodEl.textContent = label;
}

function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function batteryClass(pct) {
  if (pct <= 20) return "battery-fill crit";
  if (pct <= 45) return "battery-fill low";
  return "battery-fill";
}

// Render stage (name, mood, pin + storage meters) for the selected robot.
export function renderStageForDevice(device, demo) {
  const nameEl = document.getElementById("bot-name");
  const subEl = document.getElementById("bot-sub");
  if (!nameEl || !subEl) return;

  if (!device) {
    nameEl.textContent = "Chưa chọn robot";
    subEl.textContent = "Chọn một robot ở tab Robot";
    setStageMood("sleep", "Đang ngủ");
    setText("meter-battery-text", "?");
    setText("meter-storage-text", "?");
    const batteryFill = document.getElementById("meter-battery-fill");
    if (batteryFill) batteryFill.style.width = "0%";
    const storageFill = document.getElementById("meter-storage-fill");
    if (storageFill) storageFill.style.width = "0%";
    return;
  }

  const displayName = device.name || device.uuid;
  nameEl.textContent = displayName;
  const target = device.target_version ? ` → fw ${device.target_version}` : "";
  const loc = device.location_detail || device.workspace_name || device.uuid;
  subEl.textContent = `${loc}${target}${demo ? " · DEMO" : ""}`;

  const pct = Math.max(0, Math.min(100, Number(device.battery_pct) || 0));
  setText("meter-battery-text", `${device.battery_pct ?? "?"}%`);
  const batteryFill = document.getElementById("meter-battery-fill");
  if (batteryFill) {
    batteryFill.style.width = `${pct}%`;
    batteryFill.className = batteryClass(pct);
  }

  const storageFill = document.getElementById("meter-storage-fill");
  if (device.storage_used_bytes != null && device.storage_total_bytes) {
    const usedPct = Math.round(
      (device.storage_used_bytes / Math.max(1, device.storage_total_bytes)) * 100,
    );
    setText(
      "meter-storage-text",
      `${formatBytes(device.storage_used_bytes)} / ${formatBytes(device.storage_total_bytes)}`,
    );
    if (storageFill) storageFill.style.width = `${Math.min(100, usedPct)}%`;
  } else {
    setText("meter-storage-text", "?");
    if (storageFill) storageFill.style.width = "0%";
  }

  // Idle mood from real data: pending OTA > low battery > happy.
  if (device.target_version) {
    setStageMood("update", `Chờ cập nhật ${device.target_version}`);
  } else if (pct > 0 && pct <= 20) {
    setStageMood("sleep", "Pin yếu — cho em ấy sạc nhé");
  } else {
    setStageMood("happy", "Đang chờ lệnh");
  }
}
