import { useCallback, useEffect, useRef, useState } from "react";
import { chatWithRobot } from "../lib/hub-api";
import { speakText } from "../lib/speech";
import type { Lang } from "../lib/types";
import { moodCopy, translate } from "../lib/i18n";
import type { BotDevice, Mood } from "../lib/types";

export function usePetConversation(device: BotDevice | null, demo: boolean, online: boolean, lang: Lang = "vi") {
  const tr = (key: string, vars?: Record<string, string>) => translate(lang, key, vars);
  const [mood, setMood] = useState<Mood>(online ? "happy" : "offline");
  const [moodLabel, setMoodLabel] = useState<string>(moodCopy(lang, online ? "happy" : "offline"));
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
    setMoodLabel(label ?? moodCopy(lang, next));
    document.body.dataset.botMood = next;
  }, []);

  const react = useCallback(() => {
    setReacting(false);
    window.requestAnimationFrame(() => setReacting(true));
    window.setTimeout(() => setReacting(false), 500);
  }, [lang, setStageMood]);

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
      ? tr("pet.wait.update", { version: device?.target_version || "" })
      : moodCopy(lang, next));
    document.body.dataset.botMood = next;
  }, [device, demo, online, lang]);

  const speak = useCallback((text: string) => {
    speakText(text, lang,
      () => setStageMood("speak", tr("mood.speak")),
      () => setStageMood("happy", tr("mood.happy")));
  }, [lang, setStageMood, tr]);

  const askAI = useCallback(async (heard: string) => {
    if (!device?.uuid || demo) {
      const text = tr("pet.not.ready");
      setStageMood("sleep", text);
      setReply(text);
      speak(text);
      return;
    }
    setStageMood("think", tr("mood.think"));
    try {
      const res = await chatWithRobot(device.uuid, heard, sessionId.current);
      sessionId.current = res.session_id || sessionId.current;
      const text = String(res.reply || "").trim();
      if (!text) throw new Error("empty reply");
      react();
      setStageMood("speak", tr("mood.speak"));
      setReply(text);
      speak(text);
    } catch {
      const text = tr("pet.hub.fail");
      setStageMood("sleep", text);
      setReply(text);
      speak(text);
    }
  }, [device, demo, react, setStageMood, speak, tr]);

  const handleSpoken = useCallback((text: string) => {
    const heard = text.trim();
    if (!heard) return;
    setTranscript(`“${heard}”`);
    queue.current = queue.current.then(() => askAI(heard)).catch(() => {});
  }, [askAI]);

  // One recognition instance for the whole session.
  // wantListeningRef + manualStopRef stop the automatic restart loop completely.
  const recognitionRef = useRef<any>(null);
  const wantListeningRef = useRef(false);
  const manualStopRef = useRef(false);
  const trRef = useRef(tr);
  trRef.current = tr;
  const handleSpokenRef = useRef(handleSpoken);
  handleSpokenRef.current = handleSpoken;
  const setStageMoodRef = useRef(setStageMood);
  setStageMoodRef.current = setStageMood;

  useEffect(() => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      setMicError(tr("pet.mic.unsupported"));
      return;
    }
    const recognition = new Recognition();
    recognition.interimResults = true;
    recognition.continuous = true;
    recognition.maxAlternatives = 1;
    recognitionRef.current = recognition;

    recognition.onstart = () => {
      setListening(true);
      setMicError("");
      setStageMoodRef.current("listen", trRef.current("mood.listen"));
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
      if (finalText.trim()) {
        setTranscript("");
        handleSpokenRef.current(finalText.trim());
      }
    };
    recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        wantListeningRef.current = false;
        manualStopRef.current = true;
        setListening(false);
        setMicError(trRef.current("pet.mic.denied"));
        setStageMoodRef.current("sleep", trRef.current("pet.mic.off"));
      } else if (event.error === "aborted") {
        // Expected when user turned the mic off; do not auto-restart.
      } else if (event.error !== "no-speech") {
        setMicError(trRef.current("pet.mic.busy"));
      }
    };
    recognition.onend = () => {
      setListening(false);
      // Auto-restart ONLY while the user wants to listen and did not manually stop.
      if (wantListeningRef.current && !manualStopRef.current) {
        try { recognition.start(); return; } catch { /* fall through */ }
      }
      wantListeningRef.current = false;
      manualStopRef.current = false;
      setStageMoodRef.current("happy", trRef.current("mood.happy"));
    };

    const toggle = () => {
      if (wantListeningRef.current) {
        // Turning OFF: set both flags BEFORE stop() so onend never restarts.
        wantListeningRef.current = false;
        manualStopRef.current = true;
        setListening(false);
        try { recognition.stop(); } catch { /* already stopped */ }
        setStageMoodRef.current("happy", trRef.current("mood.happy"));
      } else {
        manualStopRef.current = false;
        wantListeningRef.current = true;
        try { recognition.start(); } catch {
          wantListeningRef.current = false;
          setMicError(trRef.current("pet.mic.busy"));
        }
      }
    };
    window.addEventListener("iotBotToggleMic", toggle);
    return () => {
      window.removeEventListener("iotBotToggleMic", toggle);
      wantListeningRef.current = false;
      manualStopRef.current = true;
      try { recognition.abort?.(); } catch { /* ignore */ }
      recognitionRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (recognitionRef.current) recognitionRef.current.lang = lang === "en" ? "en-US" : "vi-VN";
  }, [lang]);

  const poke = useCallback(() => {
    react();
    setStageMood("speak", tr("mood.speak"));
    window.setTimeout(() => setStageMood("happy", tr("mood.happy")), 1100);
  }, [react, setStageMood, tr]);

  const handleHint = useCallback((text: string) => {
    react();
    setStageMood("speak", tr("mood.speak"));
    window.setTimeout(() => setStageMood("happy", tr("mood.happy")), 1400);
    if (device?.uuid && !demo) {
      setTranscript(`“${text}”`);
      queue.current = queue.current.then(() => askAI(text)).catch(() => {});
    }
  }, [askAI, demo, device, react, setStageMood, tr]);

  return { mood, moodLabel, reacting, transcript, reply, listening, micError, poke, handleHint,
    toggleMic: () => window.dispatchEvent(new Event("iotBotToggleMic")) };
}
