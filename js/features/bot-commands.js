// Voice-first remote: browser speech recognition (when available) turns
// spoken Vietnamese into the same Hub commands the buttons used to send.
// Typing / example phrases fall back to exactly the same path.

import { sendBotCommand } from "../lib/hub-api.js";
import { state } from "./devices.js";
import { resetStage, setStageMood, wiggleStage } from "./robot-stage.js";

const COMMANDS = [
  { id: "beep", label: "🔊 Kêu bip", mood: ["happy", "Bip bip! 👋"], speak: "Bíp bíp, em đây!", keywords: ["bip", "bíp"] },
  { id: "get_status", label: "📡 Xin trạng thái", mood: ["think", "Đang trả lời…"], speak: "Em vẫn ổn, đang chờ lệnh của anh chị.", keywords: ["trạng thái", "thế nào", "ổn không"] },
  { id: "sync_time", label: "🕐 Đồng bộ giờ", mood: ["think", "Đang căn giờ…"], speak: "Em đã đồng bộ giờ rồi.", keywords: ["đồng bộ giờ", "mấy giờ"] },
  { id: "stop_motion", label: "🛑 Dừng lại", mood: ["happy", "Đã dừng an toàn"], speak: "Em dừng lại rồi đây.", keywords: ["dừng", "đứng lại", "stop"] },
  { id: "reboot", label: "↻ Khởi động lại", mood: ["sleep", "Đang khởi động lại…"], speak: "Em đang khởi động lại, chờ em chút nhé.", keywords: ["khởi động lại", "restart"] },
];

function normalize(text) {
  return String(text || "").toLowerCase().normalize("NFC").trim();
}

function matchCommand(text) {
  const t = normalize(text);
  if (!t) return null;
  // Longest keyword match wins so "khởi động lại" beats a stray word.
  let best = null;
  for (const cmd of COMMANDS) {
    for (const kw of cmd.keywords) {
      if (t.includes(normalize(kw)) && (!best || kw.length > best.kw.length)) {
        best = { cmd, kw };
      }
    }
  }
  return best?.cmd || null;
}

function setResult(text) {
  const el = document.getElementById("command-result");
  if (el) el.textContent = text;
}

function setVoiceStatus(text) {
  const el = document.getElementById("voice-status");
  if (el) el.textContent = text;
}

function setTranscript(text) {
  const el = document.getElementById("voice-transcript");
  if (el) el.textContent = text ? `“${text}”` : "";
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

function speak(text) {
  try {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "vi-VN";
    utter.rate = 1.02;
    window.speechSynthesis.speak(utter);
  } catch { /* voice-out is decoration on the web demo */ }
}

async function runCommand(commandId, label, fromVoice = "") {
  const cmd = COMMANDS.find((c) => c.id === commandId);
  const mood = cmd?.mood || ["think", label];
  if (fromVoice) setTranscript(fromVoice);
  if (!state.selectedUuid) {
    setResult("Chọn một robot trước đã — bấm vào thẻ robot ở tab Robot.");
    addCommandLog("Lỗi", "tag-demo", "Chưa chọn robot nên chưa gửi lệnh được.");
    speak("Chưa chọn robot, chọn robot trước đã nhé.");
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
    const text = `${label} → ${state.selectedUuid} (demo — robot phản ứng ngay trên màn hình)`;
    setResult(text);
    addCommandLog("Demo", "tag-demo", text);
    if (cmd?.speak) speak(cmd.speak);
    if (commandId === "get_status") {
      window.setTimeout(() => setStageMood("happy", "Em vẫn ổn! 💚"), 900);
    }
    return;
  }

  try {
    const res = await sendBotCommand(state.selectedUuid, commandId);
    const text = `Đã gửi ${commandId} (${res.state}) cho ${state.selectedUuid} — robot nhận ở nhịp tim kế tiếp.`;
    setResult(text);
    addCommandLog("Đã gửi", "tag-ok", text);
    if (cmd?.speak) speak(cmd.speak);
  } catch {
    const text = `Gửi ${commandId} thất bại — Hub chưa chạy hoặc không với tới được. Kiểm tra mục “Kết nối Hub”.`;
    setResult(text);
    addCommandLog("Lỗi", "tag-demo", text);
    setStageMood("sleep", "Mất kết nối Hub…");
  }
}

function handleSpoken(text) {
  const heard = String(text || "").trim();
  if (!heard) return;
  setTranscript(heard);
  const cmd = matchCommand(heard);
  if (!cmd) {
    setStageMood("think", "Em nghe rồi…");
    const reply = `Em nghe “${heard}” rồi, nhưng lệnh này em chưa hiểu. Thử nói: dừng lại, kêu bip, cho xem trạng thái.`;
    setResult(reply);
    addCommandLog("Nghe", "tag-info", reply);
    speak("Em chưa hiểu lệnh đó. Anh chị thử nói dừng lại, kêu bip, hoặc cho xem trạng thái nhé.");
    return;
  }
  addCommandLog("Nghe", "tag-info", `Nghe được: “${heard}” → ${cmd.label}`);
  runCommand(cmd.id, cmd.label, heard);
}

function bindVoiceInput() {
  const btn = document.getElementById("voice-btn");
  const form = document.getElementById("voice-form");
  const input = document.getElementById("voice-input");

  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const text = input?.value.trim() || "";
      if (!text) return;
      handleSpoken(text);
      if (input) input.value = "";
    });
  }

  document.querySelectorAll(".voice-example[data-say]").forEach((el) => {
    el.addEventListener("click", () => handleSpoken(el.dataset.say));
  });

  if (!btn) return;
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) {
    btn.disabled = true;
    btn.title = "Trình duyệt chưa hỗ trợ nhận giọng nói — cứ gõ lệnh ở ô dưới";
    setVoiceStatus("Micro chưa khả dụng trên trình duyệt này — cứ gõ lệnh ở ô dưới nhé.");
    return;
  }

  let recognition = null;
  let listening = false;
  recognition = new Recognition();
  recognition.lang = "vi-VN";
  recognition.interimResults = true;
  recognition.continuous = false;
  recognition.maxAlternatives = 1;

  recognition.onstart = () => {
    listening = true;
    btn.classList.add("is-listening");
    btn.textContent = "🎤";
    setVoiceStatus("Em đang nghe… nói đi nào ♥");
    setStageMood("think", "Em đang nghe…");
  };
  recognition.onresult = (event) => {
    let interim = "";
    let finalText = "";
    for (const result of event.results) {
      const text = result[0]?.transcript || "";
      if (result.isFinal) finalText += text;
      else interim += text;
    }
    if (interim) setTranscript(interim);
    if (finalText.trim()) handleSpoken(finalText.trim());
  };
  recognition.onerror = (event) => {
    const denied = event.error === "not-allowed" || event.error === "service-not-allowed";
    setVoiceStatus(
      denied
        ? "Chưa cấp quyền micro — cứ gõ lệnh ở ô dưới nhé."
        : "Em chưa nghe rõ — bấm micro và nói lại nhé.",
    );
  };
  recognition.onend = () => {
    listening = false;
    btn.classList.remove("is-listening");
    btn.textContent = "🎙️";
    if (!document.getElementById("voice-status")?.textContent.includes("gõ lệnh")) {
      setVoiceStatus("Bấm micro rồi nói với em ấy…");
    }
  };

  btn.addEventListener("click", () => {
    try {
      if (listening) {
        recognition.stop();
      } else {
        recognition.start();
      }
    } catch {
      setVoiceStatus("Micro đang bận — đợi chút rồi bấm lại nhé.");
    }
  });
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

  bindVoiceInput();

  const clearBtn = document.getElementById("log-clear");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      const list = document.getElementById("command-log");
      if (list) list.replaceChildren();
      addCommandLog("Sẵn sàng", "tag-info", "Đã xoá nhật ký. Robot đang chờ lệnh tiếp theo.");
    });
  }

  addCommandLog("Sẵn sàng", "tag-info", "Robot đã sẵn sàng nghe lệnh bằng giọng nói.");
}
