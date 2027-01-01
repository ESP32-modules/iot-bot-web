import type { Lang } from "./types";

let voicesReady = false;

function getVoices(): SpeechSynthesisVoice[] {
  if (!("speechSynthesis" in window)) return [];
  const voices = window.speechSynthesis.getVoices();
  if (voices.length) voicesReady = true;
  return voices;
}

function pickVoice(voices: SpeechSynthesisVoice[], lang: Lang): SpeechSynthesisVoice | null {
  const prefix = lang === "vi" ? "vi" : "en";
  // Exact Vietnamese / English voice first
  const exact = voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
  if (!exact) return null;
  // Prefer a natural/local voice over a network/compact one when available
  const better = voices.find((v) =>
    v.lang.toLowerCase().startsWith(prefix) && (v.localService || /natural|premium|siri/i.test(v.name)),
  );
  return better || exact;
}

/** Speak only when a matching voice exists — never read Vietnamese with an English voice. */
export function speakText(text: string, lang: Lang, onStart?: () => void, onEnd?: () => void): boolean {
  if (!text || !("speechSynthesis" in window)) return false;
  let voices = getVoices();
  if (!voicesReady) {
    window.speechSynthesis.addEventListener("voiceschanged", () => {
      getVoices();
    }, { once: true });
  }
  const voice = pickVoice(voices, lang);
  // If voices haven't loaded yet, retry briefly once
  if (!voice && !voicesReady) {
    window.setTimeout(() => {
      const v = pickVoice(getVoices(), lang);
      if (v) {
        const u = new SpeechSynthesisUtterance(text);
        u.voice = v;
        u.lang = v.lang;
        u.rate = 1.02;
        if (onStart) u.onstart = onStart;
        if (onEnd) u.onend = onEnd;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(u);
      }
    }, 250);
    return true;
  }
  if (!voice) return false;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.voice = voice;
    utter.lang = voice.lang;
    utter.rate = 1.02;
    if (onStart) utter.onstart = onStart;
    if (onEnd) utter.onend = onEnd;
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    return false;
  }
}
