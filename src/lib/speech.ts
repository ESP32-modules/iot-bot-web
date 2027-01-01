import type { Lang } from "./types";

export interface VoiceOption {
  uri: string;
  name: string;
  lang: string;
  local: boolean;
}

const STORAGE_KEY = "iotBotVoiceURI";
const RATE_KEY = "iotBotSpeechRate";
const DEFAULT_RATE = 0.8;
let speakRate = 0.8;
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

export function getSpeechRate(): number {
  if (speakRate !== DEFAULT_RATE) return speakRate;
  try {
    const v = Number(localStorage.getItem(RATE_KEY));
    if (Number.isFinite(v) && v >= 0.6 && v <= 1.6) { speakRate = v; return v; }
  } catch { /* ignore */ }
  return DEFAULT_RATE;
}

export function setSpeechRate(rate: number): void {
  speakRate = Math.max(0.6, Math.min(1.6, rate));
  try { localStorage.setItem(RATE_KEY, String(speakRate)); } catch { /* ignore */ }
  emit();
}

function pickVoice(lang: Lang, text: string): SpeechSynthesisVoice | null {
  const voices = getVoices();
  const prefix = lang === "vi" ? "vi" : "en";
  const saved = getSelectedVoiceURI();
  const hasVietnamese = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(text);
  const matching = voices.filter((v) => v.lang.toLowerCase().startsWith(hasVietnamese ? "vi" : prefix));
  if (matching.length) {
    const savedMatch = saved && matching.find((v) => v.voiceURI === saved);
    return savedMatch || matching.find((v) => v.localService || /natural|premium|siri|hoài|nam minh/i.test(v.name)) || matching[0];
  }
  // No matching voice: keep utterance.lang so the engine attempts the right accent,
  // never silently substitute an English sentence for a Vietnamese one.
  return null;
}

/** Always speak; prefer a matching language voice, fall back to any available voice. */
export function speakText(text: string, lang: Lang, onStart?: () => void, onEnd?: () => void): boolean {
  if (!text || !("speechSynthesis" in window)) return false;
  const synth = window.speechSynthesis;
  let voice = pickVoice(lang, text);
  if (!voice) {
    // Voices load asynchronously on some browsers — retry shortly.
    window.setTimeout(() => {
      const v = pickVoice(lang, text);
      if (v) speakWith(v, text, onStart, onEnd);
      else speakWithoutVoice(text, lang, onStart, onEnd);
    }, 300);
    return true;
  }
  // Chrome occasionally pauses synthesis after cancel(); resume before speaking.
  if (synth.paused) { try { synth.resume(); } catch { /* ignore */ } }
  return speakWith(voice, text, onStart, onEnd);
}

function speakWithoutVoice(
  text: string,
  lang: Lang,
  onStart?: () => void,
  onEnd?: () => void,
): boolean {
  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.lang = lang === "vi" ? "vi-VN" : "en-US";
    utt.rate = getSpeechRate();
    utt.pitch = 1.08;
    let done = false;
    const finish = () => { if (!done) { done = true; onEnd?.(); } };
    if (onStart) utt.onstart = onStart;
    utt.onend = finish;
    utt.onerror = finish;
    synth.speak(utt);
    window.setTimeout(() => { if (!done && !synth.speaking) finish(); }, Math.max(1800, text.length * 180));
    return true;
  } catch { onEnd?.(); return false; }
}

function speakWith(
  voice: SpeechSynthesisVoice,
  text: string,
  onStart?: () => void,
  onEnd?: () => void,
): boolean {
  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.voice = voice;
    utt.lang = langOf(voice, text);
    utt.rate = getSpeechRate();
    utt.pitch = 1.08;
    utt.volume = 1;
    let done = false;
    const finish = () => { if (!done) { done = true; onEnd?.(); } };
    if (onStart) utt.onstart = onStart;
    utt.onend = finish;
    utt.onerror = finish;
    synth.speak(utt);
    // Safari/Chrome sometimes never fires onstart/onend — ensure the mood recovers.
    window.setTimeout(() => {
      if (!done && !synth.speaking) finish();
    }, Math.max(1800, text.length * 180));
    return true;
  } catch {
    onEnd?.();
    return false;
  }
}

export function hasVoiceFor(lang: Lang): boolean {
  return getVoices().some((v) => v.lang.toLowerCase().startsWith(lang === "vi" ? "vi" : "en"));
}

function langOf(voice: SpeechSynthesisVoice, text: string): string {
  if (/[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(text)) {
    return voice.lang.toLowerCase().startsWith("vi") ? voice.lang : "vi-VN";
  }
  return voice.lang;
}
