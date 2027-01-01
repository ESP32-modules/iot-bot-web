import type { Lang } from "./types";
import { rememberSpeech } from "./speech-state";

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
let gen = 0;
let pending: number | null = null;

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

/** Pick the best voice for this language; when none exists, let the engine
 *  speak with utterance.lang so Vietnamese is still read (never silent). */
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
  return null;
}

/** True once the browser exposes a Vietnamese TTS voice. */
export function hasVoiceFor(lang: Lang): boolean {
  return getVoices().some((v) => v.lang.toLowerCase().startsWith(lang === "vi" ? "vi" : "en"));
}

/** Stop any current or queued speech immediately. */
export function stopSpeech(): void {
  gen += 1;
  if (pending != null) { window.clearTimeout(pending); pending = null; }
  if ("speechSynthesis" in window) {
    try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
  }
}

/** Speak immediately with zero startup delay.
 *  Rapid successive calls cancel the previous one and only the latest plays. */
export function speakText(text: string, lang: Lang, onStart?: () => void, onEnd?: () => void, onDone?: () => void): boolean {
  if (!text || !("speechSynthesis" in window)) { onEnd?.(); onDone?.(); return false; }
  rememberSpeech(text, lang);
  if (pending != null) { window.clearTimeout(pending); pending = null; }
  const myGen = ++gen;
  const voice = pickVoice(lang, text);
  const synth = window.speechSynthesis;
  if (synth.paused) { try { synth.resume(); } catch { /* ignore */ } }
  speakWith(myGen, voice, text, lang, onStart, onEnd, onDone);
  return true;
}

function speakWith(
  myGen: number,
  voice: SpeechSynthesisVoice | null,
  text: string,
  lang: Lang,
  onStart?: () => void,
  onEnd?: () => void,
  onDone?: () => void,
): boolean {
  try {
    const synth = window.speechSynthesis;
    // Only cancel when something is actually playing/queued. Calling cancel()
    // on an idle engine forces Windows/Edge to tear down and reopen the audio
    // stream, which causes a noticeable lag and clips the first words.
    if (synth.speaking || synth.pending) {
      try { synth.cancel(); } catch { /* ignore */ }
    }
    const makeUtt = () => {
      const u = new SpeechSynthesisUtterance(text);
      if (voice) u.voice = voice;
      u.lang = langOf(voice, text, lang);
      u.rate = getSpeechRate();
      u.pitch = 1.08;
      u.volume = 1;
      return u;
    };
    let done = false;
    let started = false;
    const finish = () => {
      if (done || myGen !== gen) return;
      done = true;
      onEnd?.();
      onDone?.();
    };
    const attach = (u: SpeechSynthesisUtterance) => {
      u.onstart = () => { started = true; if (onStart && myGen === gen) onStart(); };
      u.onend = finish;
      u.onerror = finish;
      return u;
    };
    const utt = attach(makeUtt());
    synth.speak(utt);
    // Some Chrome/Edge builds silently drop an utterance right after cancel().
    // Retry with a FRESH utterance — re-speaking the same object clips its start.
    window.setTimeout(() => {
      if (myGen === gen && !done && !started && !synth.speaking && !synth.pending) {
        try { synth.speak(attach(makeUtt())); } catch { /* ignore */ }
      }
    }, 60);
    // Safari/Chrome sometimes never fires onstart — retry once, without ending
    // the utterance early. Never close while the engine is still speaking.
    window.setTimeout(() => {
      if (done || myGen !== gen || started) return;
      if (!synth.speaking && !synth.pending) {
        try { synth.speak(attach(makeUtt())); } catch { /* ignore */ }
      }
    }, 900);
    // Last-resort fallback only if onend never fires AND the engine is idle,
    // after generous time for the configured speaking rate (default 0.8x).
    const estimatedMs = Math.max(6000, (text.length / (9 * getSpeechRate())) * 1000 + 6000);
    window.setTimeout(() => {
      if (!done && myGen === gen && !synth.speaking && !synth.pending) finish();
    }, estimatedMs);
    return true;
  } catch {
    if (myGen === gen) { onEnd?.(); onDone?.(); }
    return false;
  }
}

function langOf(voice: SpeechSynthesisVoice | null, text: string, lang: Lang): string {
  if (/[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(text)) {
    return voice?.lang.toLowerCase().startsWith("vi") ? voice.lang : "vi-VN";
  }
  return voice?.lang || (lang === "vi" ? "vi-VN" : "en-US");
}
