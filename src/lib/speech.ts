import type { Lang } from "./types";

export interface VoiceOption {
  uri: string;
  name: string;
  lang: string;
  local: boolean;
}

const STORAGE_KEY = "iotBotVoiceURI";
let listeners: Array<() => void> = [];
let voicesReady = false;

export function subscribeVoices(cb: () => void): () => void {
  listeners.push(cb);
  return () => { listeners = listeners.filter((l) => l !== cb); };
}

function emit() { for (const l of listeners) l(); }

export function getVoices(): SpeechSynthesisVoice[] {
  if (!("speechSynthesis" in window)) return [];
  const v = window.speechSynthesis.getVoices();
  if (v.length && !voicesReady) {
    voicesReady = true;
    emit();
  }
  return v;
}

export function ensureVoices(): void {
  if (!("speechSynthesis" in window)) return;
  getVoices();
  window.speechSynthesis.addEventListener("voiceschanged", () => { getVoices(); });
}

export function listVoices(lang: Lang): VoiceOption[] {
  const prefix = lang === "vi" ? "vi" : "en";
  return getVoices()
    .filter((v) => v.lang.toLowerCase().startsWith(prefix))
    .map((v) => ({ uri: v.voiceURI, name: v.name, lang: v.lang, local: v.localService }))
    .sort((a, b) => Number(b.local) - Number(a.local) || a.name.localeCompare(b.name));
}

export function getSelectedVoiceURI(): string {
  try { return localStorage.getItem(STORAGE_KEY) || ""; } catch { return ""; }
}

export function setSelectedVoiceURI(uri: string): void {
  try { localStorage.setItem(STORAGE_KEY, uri); } catch { /* ignore */ }
  emit();
}

function pickVoice(lang: Lang): SpeechSynthesisVoice | null {
  const voices = getVoices();
  const prefix = lang === "vi" ? "vi" : "en";
  const saved = getSelectedVoiceURI();
  if (saved) {
    const exact = voices.find((v) => v.voiceURI === saved && v.lang.toLowerCase().startsWith(prefix));
    if (exact) return exact;
  }
  const matching = voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));
  if (!matching.length) return null;
  return matching.find((v) => v.localService || /natural|premium|siri/i.test(v.name)) || matching[0];
}

/** Speak only when a voice matching the language exists — never read Vietnamese with an English voice. */
export function speakText(text: string, lang: Lang, onStart?: () => void, onEnd?: () => void): boolean {
  if (!text || !("speechSynthesis" in window)) return false;
  const voice = pickVoice(lang);
  if (!voice && !voicesReady) {
    window.setTimeout(() => {
      const v = pickVoice(lang);
      if (v) speakWith(v, text, onStart, onEnd);
    }, 250);
    return true;
  }
  if (!voice) return false;
  return speakWith(voice, text, onStart, onEnd);
}

function speakWith(
  voice: SpeechSynthesisVoice,
  text: string,
  onStart?: () => void,
  onEnd?: () => void,
): boolean {
  try {
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.voice = voice;
    utt.lang = voice.lang;
    utt.rate = 1.0;
    utt.pitch = 1.04;
    if (onStart) utt.onstart = onStart;
    if (onEnd) utt.onend = onEnd;
    window.speechSynthesis.speak(utt);
    return true;
  } catch {
    return false;
  }
}
