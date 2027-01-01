import { useCallback, useEffect, useRef, useState } from "react";
import { chatWithRobot } from "../lib/hub-api";
import { speakText } from "../lib/speech";
import type { Lang } from "../lib/types";
import { moodCopy, moodSpeech, translate } from "../lib/i18n";
import type { BotDevice, Mood } from "../lib/types";
export const PREVIEW_MOODS: Mood[] = ["happy", "cuddle", "charging", "angry", "pout", "sleep", "think", "speak", "listen", "exhausted", "idle"];

/** Base expression derived strictly from live device status. */
export function statusMood(device: BotDevice | null, demo: boolean, online: boolean): Mood {
  const pct = device?.battery_pct;
  if (!device && !demo) return "sleep";
  if (!online) return "offline";
  if (device?.target_version) return "update";
  if (device?.charging) return "charging";
  if (pct != null) {
    if (pct <= 5) return "exhausted";
    if (pct <= 20) return "low";
    if (pct >= 95) return "full";
  }
  return "happy";
}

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
  const wantListenRef = useRef(false);
  const manualStopRef = useRef(false);
  const pauseListenRef = useRef(false);
  const recognitionRef = useRef<any>(null);
  const speakingRef = useRef(false);

  // Pause recognition only while the bot speaks (so it doesn't hear itself),
  // then resume automatically — the mic stays ON the whole time.
  const pauseListening = useCallback(() => {
    pauseListenRef.current = true;
    if (wantListenRef.current && !manualStopRef.current) {
      try { recognitionRef.current?.stop(); } catch { /* ignore */ }
    }
  }, []);
  const resumeListening = useCallback(() => {
    pauseListenRef.current = false;
    if (wantListenRef.current && !manualStopRef.current) {
      try { recognitionRef.current?.start(); } catch { /* ignore */ }
    }
  }, []);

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

  // Status-driven base expression: updates immediately when battery/connectivity changes.
  useEffect(() => {
    if (Date.now() < lockUntil.current) return;
    const next = statusMood(device, demo, online);
    setMood(next);
    setMoodLabel(next === "update"
      ? tr("pet.wait.update", { version: device?.target_version || "" })
      : moodCopy(lang, next));
    document.body.dataset.botMood = next;
  }, [device, demo, online, lang]);

  // When status changes (e.g. battery drops to 5%), release any temporary mood lock
  // so the exhausted expression takes over immediately.
  useEffect(() => {
    lockUntil.current = 0;
    const next = statusMood(device, demo, online);
    setMood(next);
    setMoodLabel(next === "update"
      ? tr("pet.wait.update", { version: device?.target_version || "" })
      : moodCopy(lang, next));
    document.body.dataset.botMood = next;
  }, [device?.battery_pct, device?.target_version, online, demo]);

  const restoreMood = useCallback(() => {
    const next = statusMood(device, demo, online);
    setStageMood(next, next === "update"
      ? tr("pet.wait.update", { version: device?.target_version || "" })
      : moodCopy(lang, next));
    lockUntil.current = 0;
  }, [device, demo, lang, online, setStageMood, tr]);

  const speak = useCallback((text: string, onDone?: () => void) => {
    speakingRef.current = true;
    pauseListening();
    const finish = () => {
      speakingRef.current = false;
      if (wantListenRef.current && !manualStopRef.current) {
        setStageMood("listen", tr("mood.listen"));
        resumeListening();
      } else {
        restoreMood();
      }
    };
    const ok = speakText(text, lang,
      () => setStageMood("speak", tr("mood.speak")),
      () => { finish(); onDone?.(); });
    if (!ok) {
      window.setTimeout(finish, 1400);
    }
  }, [lang, pauseListening, resumeListening, restoreMood, setStageMood, tr]);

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
  // wantListenRef + manualStopRef control the mic; pauseListenRef only pauses while speaking.
  const trRef = useRef(tr);
  trRef.current = tr;
  const handleSpokenRef = useRef(handleSpoken);
  handleSpokenRef.current = handleSpoken;
  const setStageMoodRef = useRef(setStageMood);
  setStageMoodRef.current = setStageMood;
  const restoreMoodRef = useRef(restoreMood);
  restoreMoodRef.current = restoreMood;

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
        wantListenRef.current = false;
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
      const micOn = wantListenRef.current && !manualStopRef.current;
      setListening(micOn && !pauseListenRef.current);
      // Restart while the mic is ON, except during the brief speaking pause.
      if (micOn && !pauseListenRef.current) {
        try { recognition.start(); return; } catch { /* fall through */ }
      }
      if (!micOn) {
        wantListenRef.current = false;
        manualStopRef.current = false;
        restoreMoodRef.current();
      }
    };

    const toggle = () => {
      if (wantListenRef.current) {
        // Turning OFF: set both flags BEFORE stop() so onend never restarts.
        wantListenRef.current = false;
        manualStopRef.current = true;
        setListening(false);
        pauseListenRef.current = false;
        try { recognition.stop(); } catch { /* already stopped */ }
        restoreMoodRef.current();
      } else {
        manualStopRef.current = false;
        wantListenRef.current = true;
        setStageMoodRef.current("listen", trRef.current("mood.listen"));
        try { recognition.start(); } catch {
          wantListenRef.current = false;
          setMicError(trRef.current("pet.mic.busy"));
        }
      }
    };
    window.addEventListener("iotBotToggleMic", toggle);
    return () => {
      window.removeEventListener("iotBotToggleMic", toggle);
      wantListenRef.current = false;
      manualStopRef.current = true;
      try { recognition.abort?.(); } catch { /* ignore */ }
      recognitionRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (recognitionRef.current) recognitionRef.current.lang = lang === "en" ? "en-US" : "vi-VN";
  }, [lang]);

  const afterSpeak = useCallback(() => {
    if (wantListenRef.current && !manualStopRef.current) setStageMood("listen", tr("mood.listen"));
    else restoreMood();
  }, [restoreMood, setStageMood, tr]);

  const poke = useCallback((line?: string): string => {
    react();
    const text = line || tr("mood.poke");
    setStageMood("speak", tr("mood.speak"));
    speak(text);
    return text;
  }, [react, setStageMood, speak, tr]);

  const handleHint = useCallback((text: string) => {
    react();
    setStageMood("speak", tr("mood.speak"));
    window.setTimeout(afterSpeak, 1400);
    if (device?.uuid && !demo) {
      setTranscript(`“${text}”`);
      queue.current = queue.current.then(() => askAI(text)).catch(() => {});
    }
  }, [afterSpeak, askAI, demo, device, react, setStageMood, tr]);

  const previewMood = useCallback((next: Mood): string => {
    const text = moodSpeech(lang, next);
    setStageMood(next, moodCopy(lang, next));
    speak(text);
    return text;
  }, [lang, setStageMood, speak]);

  return { mood, moodLabel, reacting, transcript, reply, listening, micError, poke, handleHint, previewMood,
    toggleMic: () => window.dispatchEvent(new Event("iotBotToggleMic")) };
}
