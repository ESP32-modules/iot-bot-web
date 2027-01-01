import type { ReactNode } from "react";
import { usePointerPlay } from "../hooks/usePointerPlay";
import { hintPool, hintReplies, moodSpeech, translate } from "../lib/i18n";
import { speakText as speakLine, subscribeSpeechActivity } from "../lib/speech";
import { playOneSong, stopSong } from "../lib/song-player";
import { getLastSpeech } from "../lib/speech-state";
import { PREVIEW_MOODS } from "../hooks/usePetConversation";
import { useCallback, useEffect, useRef, useState } from "react";
import { BotCanvas3D } from "./BotCanvas3D";
import type { BotDevice, Lang, Mood } from "../lib/types";
import { BatteryIcon, MicIcon, RefreshIcon, SmileIcon } from "./Icons";
import { ActionButton } from "./ActionButton";

interface Props {
  device: BotDevice | null;
  mood: Mood;
  moodLabel: string;
  reacting: boolean;
  transcript: string;
  reply: string;
  micError: string;
  lang: Lang;
  onPoke?: (line?: string) => void;
  onHint?: (text: string) => void;
  onPreviewMood?: (mood: Mood) => string | void;
}

export function petIdentityText(
  device: BotDevice | null,
  online: boolean,
  demo: boolean,
  onConnectWifi: () => void,
  t: (key: string) => string,
): ReactNode {
  const displayName = device?.name || "Bé cưng";
  const conn = online && !demo ? t("conn.wifi") : t("conn.offline");

  return (
    <div className="be-head" aria-label="Trạng thái bé">
      <div className="be-identity">
        <span className="be-title" id="bot-name">{displayName}</span>
        <span
          className={`be-location${online && !demo ? "" : " is-connect-hint"}`}
          id="bot-sub"
          onClick={online && !demo ? undefined : onConnectWifi}
          role={online && !demo ? undefined : "button"}
          tabIndex={online && !demo ? undefined : 0}
          onKeyDown={(e) => {
            if (!online && !demo && (e.key === "Enter" || e.key === " ")) onConnectWifi();
          }}
        >
          {conn}
        </span>
      </div>
    </div>
  );
}

export function petQuickActions(
  device: BotDevice | null,
  listening: boolean,
  onToggleMic: () => void,
): ReactNode {
  const pct = device?.battery_pct != null
    ? Math.max(0, Math.min(100, Number(device.battery_pct)))
    : null;
  const pctText = device?.battery_pct != null ? `${device.battery_pct}%` : "?";

  return (
    <div className="be-pinbar" aria-label="Trạng thái bé">
      <span
        className={`pin-pill${pct != null && pct > 20 && pct <= 45 ? " is-low" : ""}${pct != null && pct <= 20 ? " is-crit" : ""}`}
        id="pin-pill"
        role="img"
        aria-label="Pin"
      >
        <BatteryIcon size={15} className="pin-glyph" />
        <span className="pin-track">
          <span
            className={`pin-fill${pct != null && pct <= 20 ? " crit" : pct != null && pct <= 45 ? " low" : ""}`}
            id="be-battery-fill"
            style={{ width: pct != null ? `${pct}%` : "0%" }}
          />
        </span>
        <strong id="be-battery-text">{pctText}</strong>
      </span>
      <button
        type="button"
        className={`voice-mic top-mic${listening ? " is-listening" : " is-muted"}`}
        id="voice-btn"
        aria-label={listening ? "Tắt micro" : "Bật micro để lắng nghe robot"}
        aria-pressed={listening}
        title="Micro — bật để lắng nghe, bé vẫn nói bình thường"
        onClick={onToggleMic}
      >
        <MicIcon size={18} />
      </button>
    </div>
  );
}

export function PetView({
  device, mood, moodLabel, reacting, transcript, reply, micError, lang, onPoke, onHint, onPreviewMood,
}: Props) {
  const showBubbleRef = useRef<(line: string) => void>(() => {});
  const talkingRef = useRef(false);
  const { stageRef, gaze, orbit, poked, spin, handlers } = usePointerPlay({
    lang,
    onPoke: (line) => {
      // While speaking, freeze the bubble and chat text completely: no new
      // line, no bubble replacement, no queued speech.
      if (talkingRef.current) return;
      showBubbleRef.current(line);
      onPoke?.(line);
    },
  });
  const [bubble, setBubble] = useState("");
  const [talking, setTalking] = useState(false);
  const [moodOpen, setMoodOpen] = useState(false);
  const moodBoxRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!moodOpen) return;
    const close = (e: MouseEvent) => {
      if (!moodBoxRef.current?.contains(e.target as Node)) setMoodOpen(false);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [moodOpen]);
  const bubbleTimer = useRef<number>(0);
  const showBubble = useCallback((line: string, untilDone?: (done: () => void) => void) => {
    window.clearTimeout(bubbleTimer.current);
    setBubble(line);
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      bubbleTimer.current = window.setTimeout(() => setBubble(""), 3500);
    };
    if (untilDone) untilDone(finish);
    else finish();
  }, []);
  // Every speech source (mood chip, hint, poke) uses this single bubble state.
  showBubbleRef.current = (line) => showBubble(line, (done) => window.setTimeout(done, 1200));

  // Only replay when a sentence was interrupted mid-speech by the mobile
  // browser suspending Web Speech while the tab was hidden. Never replay a
  // sentence that already finished speaking or whose bubble has closed.
  const wasSpeakingRef = useRef(false);
  useEffect(() => subscribeSpeechActivity((active) => {
    talkingRef.current = active;
    if (active) {
      wasSpeakingRef.current = true;
      setMoodOpen(false);
    } else {
      window.setTimeout(() => { wasSpeakingRef.current = false; }, 200);
    }
    setTalking(active);
  }), []);

  useEffect(() => {
    const resumeIfNeeded = () => {
      if (!bubble || !wasSpeakingRef.current) {
        wasSpeakingRef.current = false;
        return;
      }
      const synth = "speechSynthesis" in window ? window.speechSynthesis : null;
      if (synth && (synth.speaking || synth.pending)) return;
      const last = getLastSpeech();
      wasSpeakingRef.current = false;
      if (last.text && last.text === bubble) {
        speakLine(last.text, last.lang, undefined, undefined, () => {});
      }
    };
    const onVisible = () => { if (document.visibilityState === "visible") window.setTimeout(resumeIfNeeded, 120); };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("pageshow", onVisible);
    const onTab = (e: Event) => {
      if ((e as CustomEvent<string>).detail !== "be-cung") return;
      window.setTimeout(resumeIfNeeded, 120);
    };
    window.addEventListener("iotBotTabActivate", onTab);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("pageshow", onVisible);
      window.removeEventListener("iotBotTabActivate", onTab);
    };
  }, [bubble, lang]);

  const isSongHint = (line: string) =>
    line === "Hát 1 bài cho t nghe" || line === "Play a song for me";

  // While the bot is actually speaking, mute every control that can enqueue
  // another spoken line (hints, mood picker, spin) without removing their
  // layout space. The bubble and chat text stay frozen until speech ends.

  const sayHint = (line: string) => {
    const idx = hintPool(lang).indexOf(line);
    const reply = hintReplies(lang)[idx] || hintReplies("vi")[hintPool("vi").indexOf(line)] || line;
    if (isSongHint(line)) {
      stopSong();
      const started = playOneSong(device?.uuid || "");
      if (started) {
        showBubble(reply, (done) => { started.then((ok) => window.setTimeout(done, ok ? 400 : 1200)); });
      } else {
        showBubble(reply, (done) => speakLine(reply, lang, undefined, undefined, done));
      }
      onHint?.(line);
      return;
    }
    stopSong();
    showBubble(reply, (done) => speakLine(reply, lang, undefined, undefined, done));
    onHint?.(line);
  };
  return (
    <div className="tab-panel" data-panel="be-cung" role="tabpanel">
      <section className="card" id="control" style={{ marginTop: 0 }}>
        <div
          ref={stageRef}
          className={`bot-stage be-pet${poked ? " is-poked" : ""}`}
          id="bot-stage"
          aria-label={device?.name || "Bé cưng"}
          {...handlers}
          onDragStart={(e) => e.preventDefault()}
        >
          <BotCanvas3D
            mood={mood}
            gazeX={gaze.x}
            gazeY={gaze.y}
            poked={poked}
            reacting={reacting}
            talking={talking}
            orbitYaw={orbit.yaw}
            orbitPitch={orbit.pitch}
          />
          {!talking && (
            <div className="bot-stage-controls">
              <div className="mood-picker" ref={moodBoxRef}>
                <div onClick={(e) => e.stopPropagation()}>
                  <ActionButton small icon={<SmileIcon size={15} />} onClick={() => setMoodOpen((v) => !v)}>
                  {translate(lang, "mood.picker")}
                </ActionButton>
                {moodOpen && (
                  <div className="mood-menu" role="menu" aria-label={translate(lang, "mood.picker")}>
                    <div className="mood-menu-grid">
                      {PREVIEW_MOODS.map((m) => (
                        <button
                          type="button"
                          role="menuitemradio"
                          aria-checked={mood === m}
                          key={m}
                          className={`mood-chip${mood === m ? " is-active" : ""}`}
                          onClick={() => {
                            onPreviewMood?.(m);
                            const line = moodSpeech(lang, m);
                            showBubble(line, (done) => window.setTimeout(done, 3500));
                            setMoodOpen(false);
                          }}
                        >
                          {translate(lang, `mood.${m}.short`)}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              </div>
              <ActionButton small icon={<RefreshIcon size={15} />} onClick={spin}>
                {translate(lang, "spin")}
              </ActionButton>
            </div>
          )}
          {bubble && (
            <div className="bot-speech" id="bot-speech" role="status" aria-live="polite">
              {bubble}
            </div>
          )}
          <p className="bot-mood" id="bot-mood">{talking ? translate(lang, "mood.speak") : moodLabel}</p>
        </div>

        <div className={`pet-hints${talking ? " is-muted" : ""}`} aria-label="Gợi ý nói chuyện">
          {hintPool(lang).map((h) => (
            <button type="button" key={h} className="hint-chip" disabled={talking} onClick={() => sayHint(h)}>{h}</button>
          ))}
        </div>

        <div className="be-conversation" aria-live="polite">
          <p className="voice-transcript" id="voice-transcript">{transcript}</p>
          <p className="voice-reply" id="bot-reply">{reply || micError}</p>
        </div>
      </section>
    </div>
  );
}
