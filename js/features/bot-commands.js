// Remote commands: real Hub commands + simulated D-pad movement + command log.

import { sendBotCommand } from "../lib/hub-api.js";
import { state } from "./devices.js";
import { moveStage, resetStage, setStageMood, wiggleStage } from "./robot-stage.js";

const COMMANDS = [
  { id: "beep", label: "🔊 Kêu bip", mood: ["happy", "Bip bip! 👋"] },
  { id: "get_status", label: "📡 Xin trạng thái", mood: ["think", "Đang trả lời…"] },
  { id: "sync_time", label: "🕐 Đồng bộ giờ", mood: ["think", "Đang căn giờ…"] },
  { id: "stop_motion", label: "🛑 Dừng chuyển động", mood: ["happy", "Đã dừng an toàn"] },
  { id: "reboot", label: "↻ Khởi động lại", mood: ["sleep", "Đang khởi động lại…"] },
];

const MOVE_LABELS = {
  up: "↑ Tiến (mô phỏng)",
  down: "↓ Lùi (mô phỏng)",
  left: "← Rẽ trái (mô phỏng)",
  right: "→ Rẽ phải (mô phỏng)",
};

function setResult(text) {
  const el = document.getElementById("command-result");
  if (el) el.textContent = text;
}

function nowTime() {
  return new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export function addCommandLog(tag, tagClass, text) {
  const list = document.getElementById("command-log");
  if (!list) return;
  const li = document.createElement("li");
  const time = document.createElement("time");
  time.textContent = nowTime();
  const tagEl = document.createElement("span");
  tagEl.className = tagClass;
  tagEl.textContent = tag;
  const body = document.createElement("span");
  body.textContent = text;
  li.append(time, tagEl, body);
  list.prepend(li);
  while (list.children.length > 14) list.lastElementChild?.remove();
}

function beepSound() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = 880;
    gain.gain.value = 0.08;
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.18);
  } catch { /* sound is decoration only */ }
}

async function runCommand(commandId, label) {
  const cmd = COMMANDS.find((c) => c.id === commandId);
  const mood = cmd?.mood || ["think", label];
  if (!state.selectedUuid) {
    setResult("Chọn một robot trước đã — bấm vào thẻ robot ở trên.");
    addCommandLog("Lỗi", "tag-demo", "Chưa chọn robot nên chưa gửi lệnh được.");
    return;
  }
  setStageMood(mood[0], mood[1]);

  if (commandId === "beep") { beepSound(); wiggleStage(); }
  if (commandId === "stop_motion") resetStage();
  if (commandId === "reboot") {
    wiggleStage();
    window.setTimeout(() => setStageMood("happy", "Em dậy rồi đây! 👋"), 1600);
  }

  if (state.demo) {
    const text = `${label} → ${state.selectedUuid} (mô phỏng demo, robot phản ứng ngay trên màn hình)`;
    setResult(text);
    addCommandLog("Demo", "tag-demo", text);
    if (commandId === "get_status") {
      window.setTimeout(() => setStageMood("happy", "Em vẫn ổn! 💚"), 900);
    }
    return;
  }

  try {
    const res = await sendBotCommand(state.selectedUuid, commandId);
    const text = `Đã xếp hàng ${commandId} (${res.state}) cho ${state.selectedUuid} — robot nhận ở nhịp tim (heartbeat) kế tiếp.`;
    setResult(text);
    addCommandLog("Đã gửi", "tag-ok", text);
  } catch {
    const text = `Gửi ${commandId} thất bại — Hub chưa chạy hoặc không với tới được. Kiểm tra mục “Kết nối Hub” phía dưới.`;
    setResult(text);
    addCommandLog("Lỗi", "tag-demo", text);
    setStageMood("sleep", "Mất kết nối Hub…");
  }
}

function runMove(direction) {
  moveStage(direction);
  setStageMood("happy", "Đang di chuyển (mô phỏng)…");
  const text = `${MOVE_LABELS[direction] || direction} — Hub chưa có lệnh di chuyển thật, đây là mô phỏng trên màn hình remote.`;
  setResult(text);
  addCommandLog("Mô phỏng", "tag-info", text);
}

export function bindBotCommands() {
  const row = document.getElementById("bot-command-row");
  if (row) {
    row.replaceChildren();
    for (const command of COMMANDS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-command";
      btn.dataset.command = command.id;
      btn.textContent = command.label;
      btn.addEventListener("click", () => runCommand(command.id, command.label));
      row.appendChild(btn);
    }
  }

  document.querySelectorAll("[data-move]").forEach((btn) => {
    btn.addEventListener("click", () => runMove(btn.dataset.move));
  });

  // The big red STOP on the D-pad is the real stop_motion command.
  document.querySelectorAll("[data-command]").forEach((btn) => {
    if (btn.classList.contains("d-stop")) {
      btn.addEventListener("click", () => runCommand(btn.dataset.command, "🛑 Dừng chuyển động"));
    }
  });

  const clearBtn = document.getElementById("log-clear");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      const list = document.getElementById("command-log");
      if (list) list.replaceChildren();
      addCommandLog("Sẵn sàng", "tag-info", "Đã xoá nhật ký. Remote đang chờ lệnh tiếp theo.");
    });
  }

  // Arrow keys drive the simulated robot when not typing in a form field.
  document.addEventListener("keydown", (event) => {
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
    const map = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" };
    if (map[event.key]) {
      event.preventDefault();
      runMove(map[event.key]);
    }
  });

  addCommandLog("Sẵn sàng", "tag-info", "Remote đã khởi động. Chọn robot rồi bấm lệnh bất kỳ — bấm thử phím mũi tên để robot di chuyển trên sân khấu.");
}
