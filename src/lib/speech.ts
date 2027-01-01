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

// Mobile browsers (iOS WebKit / Android Chrome) keep the speech audio sink
// cold until a real utterance is synthesized inside a user gesture. Loading
// getVoices() alone does NOT open that sink, so the first real sentence starts
// the engine mid-syllable: 2-3s delay + clipped opening words.
// A single zero-volume unlock utterance, played once and kept completely
// outside the sentence queue, wakes the sink before any real line is spoken.
const UNLOCK_TEXT = " ";
let unlockStarted = false;
let unlockDone = false;
let unlockWaiters: Array<() => void> = [];
let unlockFailTimer = 0;
let audioCtx: AudioContext | null = null;
const DEBUG_TTS = location.hostname === "127.0.0.1" || location.hostname === "localhost";

interface QueueItem {
  text: string;
  lang: Lang;
  onStart?: () => void;
  onEnd?: () => void;
  onDone?: () => void;
}
const queue: QueueItem[] = [];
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

/** Open the mobile audio output once inside the first user gesture.
 *  No dummy utterance is enqueued into the sentence queue, and no cancel()
 *  is called, so it can never collide with or clip a real sentence. */
export function warmupSpeech(): void {
  if (warmed || !("speechSynthesis" in window)) return;
  warmed = true;
  getVoices();
  window.speechSynthesis.addEventListener("voiceschanged", () => { getVoices(); });
  unlockSpeech();
}

export function ensureVoices(): void {
  if (!("speechSynthesis" in window)) return;
  getVoices();
  window.speechSynthesis.addEventListener("voiceschanged", () => { getVoices(); });
  warmupSpeech();
}

function finishUnlock(): void {
  if (unlockDone) return;
  unlockDone = true;
  window.clearTimeout(unlockFailTimer);
  const waiters = unlockWaiters;
  unlockWaiters = [];
  for (const resume of waiters) resume();
}

/** Play one silent utterance once, synchronously with the user gesture.
 *  Returns true while the unlock utterance is still starting/playing, so
 *  the sentence queue waits for its onend before speaking the first line. */
function unlockSpeech(): boolean {
  if (unlockDone || !("speechSynthesis" in window)) return false;
  unlockAudioContext();
  if (unlockStarted) return true;
  unlockStarted = true;

  let settled = false;
  const done = () => {
    if (settled) return;
    settled = true;
    finishUnlock();
  };
  try {
    const u = new SpeechSynthesisUtterance(UNLOCK_TEXT);
    u.volume = 0;
    u.rate = 1;
    u.onstart = done;
    u.onend = done;
    u.onerror = done;
    window.speechSynthesis.speak(u);
    // Some engines never fire onend/onerror for a zero-volume utterance.
    unlockFailTimer = window.setTimeout(done, 250);
  } catch {
    done();
  }
  return !unlockDone;
}

/** Complementary WebAudio unlock: on iOS a silent buffer inside the gesture
 *  activates the AudioSession so Web Speech can open its output immediately. */
function unlockAudioContext(): void {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === "suspended") void audioCtx.resume().catch(() => {});
    const buf = audioCtx.createBuffer(1, 1, audioCtx.sampleRate);
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    src.connect(audioCtx.destination);
    src.start(0);
  } catch { /* ignore: WebAudio unlock is best-effort */ }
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
    // Cloud/remote voices need a network round-trip before the first syllable
    // and are a common source of mobile startup lag, so always prefer local.
    const local = matching.filter((v) => v.localService);
    const pool = local.length ? local : matching;
    const preferred = pool.find((v) => /natural|premium|siri|hoài|nam minh/i.test(v.name)) || pool[0];
    const chosen = (saved && matching.find((v) => v.voiceURI === saved)) || preferred;
    logVoice(chosen, text);
    return chosen;
  }
  logVoice(null, text);
  return null;
}

/** Lightweight diagnostics for on-device testing: selected voice quality,
 *  queue send timestamp, onstart timestamp and synthesized text. */
function logVoice(voice: SpeechSynthesisVoice | null, text: string): void {
  if (!DEBUG_TTS || typeof console.debug !== "function") return;
  console.debug("[tts] voice", {
    name: voice?.name ?? "(engine default)",
    lang: voice?.lang ?? "",
    localService: voice?.localService ?? null,
    default: voice?.default ?? null,
    at: Math.round(performance.now()),
    text,
  });
}

export function hasVoiceFor(lang: Lang): boolean {
  return getVoices().some((v) => v.lang.toLowerCase().startsWith(lang === "vi" ? "vi" : "en"));
}

/** Stop any current or queued speech immediately. */
export function stopSpeech(): void {
  queueGen += 1;
  queue.length = 0;
  currentUtt = null;
  finishUnlock();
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
  window.clearTimeout(drainTimer);
  const synth = window.speechSynthesis;

  // Engine still busy: poll until idle, then pick up the next queued item.
  if (synth.speaking || synth.pending || speakingNow) {
    drainTimer = window.setTimeout(drainQueue, 90);
    return;
  }
  const item = queue.shift();
  if (!item) return;

  // Quiet beat lets the audio sink settle between consecutive sentences.
  const gen = queueGen;
  const startReal = () => {
    if (gen !== queueGen) return;
    if (synth.speaking || synth.pending || speakingNow) {
      drainTimer = window.setTimeout(startReal, 60);
      return;
    }
    speakNow(item);
    // Re-check after speakNow: if the engine rejected/finished immediately,
    // pick up remaining items on the next beat.
    drainTimer = window.setTimeout(drainQueue, 120);
  };

  // On mobile the very first real sentence must wait until the silent
  // unlock utterance has finished; otherwise WebKit/Chrome drops its start.
  if (unlockSpeech()) {
    unlockWaiters.push(startReal);
    return;
  }
  drainTimer = window.setTimeout(startReal, 100);
}

function speakNow(item: QueueItem): void {
  const { text, lang, onStart, onEnd, onDone } = item;
  const gen = queueGen;
  const synth = window.speechSynthesis;
  const voice = pickVoice(lang, text);
  const queuedAt = Math.round(performance.now());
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
    if (DEBUG_TTS && typeof console.debug === "function") {
      console.debug("[tts] end", { at: Math.round(performance.now()), queuedAt, text });
    }
    if (gen === queueGen) { onEnd?.(); onDone?.(); }
    window.setTimeout(drainQueue, 150);
  };
  utt.onstart = () => {
    if (done) return;
    started = true;
    if (DEBUG_TTS && typeof console.debug === "function") {
      console.debug("[tts] start", { at: Math.round(performance.now()), delayMs: Math.round(performance.now()) - queuedAt, text });
    }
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
