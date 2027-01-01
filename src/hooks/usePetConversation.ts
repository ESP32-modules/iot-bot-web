import { useCallback, useEffect, useRef, useState } from "react";
import { chatWithRobot } from "../lib/hub-api";
import type { Lang } from "../lib/types";
import { MOOD_LABELS, MOOD_LABELS_EN } from "../lib/i18n";
import type { BotDevice, Mood } from "../lib/types";

export function usePetConversation(device: BotDevice | null, demo: boolean, online: boolean, lang: Lang = "vi") {
  const labels = lang === "en" ? MOOD_LABELS_EN : MOOD_LABELS;
  const [mood, setMood] = useState<Mood>(online ? "happy" : "offline");
  const [moodLabel, setMoodLabel] = useState<string>(labels[online ? "happy" : "offline"]);
  const [reacting, setReacting] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [reply, setReply] = useState("");
  const [listening, setListening] = useState(false);
  const [micError, setMicError] = useState("");
  const sessionId = useRef("");
  const queue = useRef<Promise<void>>(Promise.resolve());
  const lockUntil = useRef(0);

  const setStageMood = useCallback((next: Mood, label?: string) => {
    lockUntil.current = Date.now() + 15000;
    setMood(next);
    setMoodLabel(label ?? labels[next]);
    document.body.dataset.botMood = next;
  }, []);

  const react = useCallback(() => {
    setReacting(false);
    window.requestAnimationFrame(() => setReacting(true));
    window.setTimeout(() => setReacting(false), 500);
  }, []);

  // Idle mood derived from real device state, never overriding active conversation.
  useEffect(() => {
    if (Date.now() < lockUntil.current) return;
    let next: Mood = "happy";
    if (!device && !demo) next = "sleep";
    else if (!online) next = "offline";
    else if (device?.target_version) next = "update";
    else if ((device?.battery_pct ?? 100) === 0) next = "empty";
    else if ((device?.battery_pct ?? 100) <= 20) next = "low";
    else if ((device?.battery_pct ?? 100) >= 95) next = "full";
    setMood(next);
    setMoodLabel(next === "update"
      ? `${lang === "en" ? "Waiting for update" : "Chờ cập nhật"} ${device?.target_version}`
      : labels[next]);
    document.body.dataset.botMood = next;
  }, [device, demo, online, lang]);

  const speak = useCallback((text: string) => {
    try {
      if (!("speechSynthesis" in window) || !text) return;
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "vi-VN";
      utter.rate = 1.02;
      utter.onstart = () => setStageMood("speak", "Đang nói…");
      utter.onend = () => setStageMood("happy", "Đang chờ lệnh");
      window.speechSynthesis.speak(utter);
    } catch { /* decoration on web */ }
  }, [setStageMood]);

  const askAI = useCallback(async (heard: string) => {
    if (!device?.uuid || demo) {
      setStageMood("sleep", "Bé chưa sẵn sàng — chờ bé lên Wi-Fi đã nhé.");
      setReply("Bé chưa sẵn sàng — chờ bé lên Wi-Fi đã nhé.");
      speak("Bé chưa sẵn sàng, chờ bé lên Wi-Fi đã nhé.");
      return;
    }
    setStageMood("think", "Em đang nghĩ…");
    try {
      const res = await chatWithRobot(device.uuid, heard, sessionId.current);
      sessionId.current = res.session_id || sessionId.current;
      const text = String(res.reply || "").trim();
      if (!text) throw new Error("empty reply");
      react();
      setStageMood("speak", "Đang nói…");
      setReply(text);
      speak(text);
    } catch {
      const text = "Chưa nối được Hub/AI — kiểm tra kết nối rồi thử lại nhé.";
      setStageMood("sleep", text);
      setReply(text);
      speak("Em chưa nối được Hub, anh chị kiểm tra lại kết nối nhé.");
    }
  }, [device, demo, react, setStageMood, speak]);

  const handleSpoken = useCallback((text: string) => {
    const heard = text.trim();
    if (!heard) return;
    setTranscript(`“${heard}”`);
    queue.current = queue.current.then(() => askAI(heard)).catch(() => {});
  }, [askAI]);

  useEffect(() => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      setMicError("Trình duyệt này chưa hỗ trợ micro giọng nói — thử Chrome/Safari mới nhất nhé.");
      return;
    }
    const recognition = new Recognition();
    recognition.lang = "vi-VN";
    recognition.interimResults = true;
    recognition.continuous = true;
    recognition.maxAlternatives = 1;
    let wantListening = false;

    recognition.onstart = () => {
      setListening(true);
      setMicError("");
      setStageMood("listen", "Em đang lắng nghe…");
    };
    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      let interim = "";
      let finalText = "";
      for (let i = 0; i < event.results.length; i += 1) {
        const result = event.results[i];
        const text = result[0]?.transcript || "";
        if (result.isFinal) finalText += text;
        else interim += text;
      }
      if (interim.trim()) setTranscript(interim.trim());
      if (finalText.trim()) handleSpoken(finalText.trim());
    };
    recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        wantListening = false;
        setMicError("Chưa cấp quyền micro — cho phép truy cập micro rồi bấm lại nhé.");
        setStageMood("sleep", "Chưa được mở micro…");
      } else if (event.error !== "aborted" && event.error !== "no-speech") {
        setMicError("Micro đang bận — đợi chút rồi bấm lại nhé.");
      }
    };
    recognition.onend = () => {
      setListening(false);
      if (wantListening) {
        try { recognition.start(); return; } catch { /* fall through */ }
      }
      wantListening = false;
      setStageMood("happy", "Đang chờ lệnh");
    };
    const toggle = () => {
      wantListening = !wantListening;
      if (wantListening) {
        try { recognition.start(); } catch {
          wantListening = false;
          setMicError("Micro đang bận — đợi chút rồi bấm lại nhé.");
        }
      } else {
        try { recognition.stop(); } catch { /* already stopped */ }
      }
    };
    window.addEventListener("iotBotToggleMic", toggle);
    return () => {
      window.removeEventListener("iotBotToggleMic", toggle);
      try { recognition.stop(); } catch { /* ignore */ }
    };
  }, [handleSpoken, setStageMood]);

  return { mood, moodLabel, reacting, transcript, reply, listening, micError,
    toggleMic: () => window.dispatchEvent(new Event("iotBotToggleMic")) };
}
