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
let warmed = false;
let queueGen = 0;
let speakingNow = false;
let currentUtt: SpeechSynthesisUtterance | null = null;
let activityListeners: Array<(active: boolean) => void> = [];

interface QueueItem {
  text: string;
  lang: Lang;
  onStart?: () => void;
  onEnd?: () => void;
  onDone?: () => void;
}
const queue: QueueItem[] = [];
let draining = false;
let drainTimer = 0;

function emitActivity(active: boolean): void {
  if (speakingNow === active) return;
  speakingNow = active;
  for (const cb of activityListeners) cb(active);
}

/** Subscribe to REAL audio playback state (fires on utterance start/end). */
export function subscribeSpeechActivity(cb: (active: boolean) => void): () => void {
  activityListeners.push(cb);
  cb(speakingNow);
  return () => { activityListeners = activityListeners.filter((l) => l !== cb); };
}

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

/** Preload the voice list on first user gesture. Never enqueue a dummy
 *  utterance: on Chromium/WebKit it collides with the first real sentence and
 *  causes the 2-3s stall plus clipped opening words. */
export function warmupSpeech(): void {
  if (warmed || !("speechSynthesis" in window)) return;
  warmed = true;
  getVoices();
  window.speechSynthesis.addEventListener("voiceschanged", () => { getVoices(); });
}

export function ensureVoices(): void {
  if (!("speechSynthesis" in window)) return;
  getVoices();
  window.speechSynthesis.addEventListener("voiceschanged", () => { getVoices(); });
  warmupSpeech();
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
  return null;
}

export function hasVoiceFor(lang: Lang): boolean {
  return getVoices().some((v) => v.lang.toLowerCase().startsWith(lang === "vi" ? "vi" : "en"));
}

/** Stop any current or queued speech immediately. */
export function stopSpeech(): void {
  queueGen += 1;
  queue.length = 0;
  currentUtt = null;
  emitActivity(false);
  if ("speechSynthesis" in window) {
    try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
  }
}

/** Speak with zero clipping and no stacked utterances.
 *  Rapid successive calls queue in order; each starts only after the previous
 *  utterance has truly ended. Never cancel-and-restart while speaking — that
 *  tears down the mobile audio sink and drops the first words. */
export function speakText(text: string, lang: Lang, onStart?: () => void, onEnd?: () => void, onDone?: () => void): boolean {
  if (!text || !("speechSynthesis" in window)) { onEnd?.(); onDone?.(); return false; }
  warmupSpeech();
  rememberSpeech(text, lang);
  queue.push({ text, lang, onStart, onEnd, onDone });
  drainQueue();
  return true;
}

function drainQueue(): void {
  if (draining) return;
  draining = true;
  window.clearTimeout(drainTimer);

  const step = () => {
    const synth = window.speechSynthesis;
    if (synth.speaking || synth.pending || speakingNow) {
      drainTimer = window.setTimeout(step, 90);
      return;
    }
    const item = queue.shift();
    if (!item) { draining = false; return; }
    // Quiet beat lets the audio sink settle between consecutive sentences.
    drainTimer = window.setTimeout(() => {
      draining = false;
      speakNow(item);
      // Keep a single drain loop alive until the queue empties, independent of
      // whether onend fired synchronously during speakNow().
      if (queue.length) drainQueue();
    }, 100);
  };
  step();
}

function speakNow(item: QueueItem): void {
  const { text, lang, onStart, onEnd, onDone } = item;
  const gen = queueGen;
  const synth = window.speechSynthesis;
  const voice = pickVoice(lang, text);
  // No silent prefix: on several mobile engines a leading whitespace makes the
  // synthesizer open the audio sink mid-word and clips the first syllable.
  const utt = new SpeechSynthesisUtterance(text);
  if (voice) utt.voice = voice;
  utt.lang = langOf(voice, text, lang);
  utt.rate = getSpeechRate();
  utt.pitch = 1.08;
  utt.volume = 1;

  let done = false;
  let started = false;
  let pollId = 0;
  const finish = () => {
    if (done) return;
    done = true;
    window.clearInterval(pollId);
    if (currentUtt === utt) currentUtt = null;
    emitActivity(false);
    if (gen === queueGen) { onEnd?.(); onDone?.(); }
    // Retry drain twice: some engines emit onend before the engine reports idle.
    window.setTimeout(drainQueue, 120);
    window.setTimeout(drainQueue, 500);
  };
  utt.onstart = () => {
    if (done) return;
    started = true;
    emitActivity(true);
    onStart?.();
  };
  utt.onend = finish;
  utt.onerror = finish;

  currentUtt = utt;
  try {
    synth.speak(utt);
  } catch {
    finish();
    return;
  }
  // Some Android/WebKit engines omit onstart; detect real activity instead.
  pollId = window.setInterval(() => {
    if (done) { window.clearInterval(pollId); return; }
    if (!started && (synth.speaking || synth.pending)) {
      started = true;
      emitActivity(true);
      onStart?.();
    }
  }, 100);
}

function langOf(voice: SpeechSynthesisVoice | null, text: string, lang: Lang): string {
  if (/[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(text)) {
    return voice?.lang.toLowerCase().startsWith("vi") ? voice.lang : "vi-VN";
  }
  return voice?.lang || (lang === "vi" ? "vi-VN" : "en-US");
}
