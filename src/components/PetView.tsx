import type { ReactNode } from "react";
import { usePointerPlay } from "../hooks/usePointerPlay";
import type { BotDevice, Lang, Mood } from "../lib/types";
import { BatteryIcon, MicIcon } from "./Icons";

interface Props {
  device: BotDevice | null;
  mood: Mood;
  moodLabel: string;
  reacting: boolean;
  transcript: string;
  reply: string;
  micError: string;
  lang: Lang;
  onPoke?: () => void;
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
        aria-label={listening ? "Tắt micro" : "Bật micro để trò chuyện với robot"}
        aria-pressed={listening}
        title="Micro — bấm để mở/tắt"
        onClick={onToggleMic}
      >
        <MicIcon size={18} />
      </button>
    </div>
  );
}

export function PetView({
  device, mood, moodLabel, reacting, transcript, reply, micError, lang, onPoke,
}: Props) {
  const { stageRef, gaze, poked, pokeLine, handlers } = usePointerPlay({ lang, onPoke });
  const tilt = gaze.x * 9;
  const nod = gaze.y * 4;
  const eyeX = gaze.x * 5;
  const eyeY = gaze.y * 3;
  const style = {
    "--gaze-x": `${eyeX}px`,
    "--gaze-y": `${eyeY}px`,
  } as React.CSSProperties;

  return (
    <div className="tab-panel" data-panel="be-cung" role="tabpanel">
      <section className="card" id="control" style={{ marginTop: 0 }}>
        <div
          ref={stageRef}
          className={`bot-stage be-pet${poked ? " is-poked" : ""}`}
          id="bot-stage"
          aria-label={device?.name || "Bé cưng"}
          style={style}
          {...handlers}
        >
          <div
            className={`bot-body${reacting ? " is-reacting" : ""}`}
            id="bot-body"
            style={{ transform: `perspective(700px) rotateY(${tilt}deg) rotateX(${nod}deg)` }}
          >
            <div className="bot-chassis" aria-hidden="true">
              <div className="bot-ears"><span className="ear ear-left" /><span className="ear ear-right" /></div>
              <div className="bot-top" />
              <div className="bot-side bot-side-left" />
              <div className="bot-side bot-side-right" />
              <div className="bot-screen" id="bot-screen" data-mood={mood}>
                <div className="bot-brow" aria-hidden="true" />
                <div className="bot-eyes"><span className="eye" /><span className="eye" /></div>
                <div className="bot-cheeks" aria-hidden="true"><span /><span /></div>
                <div className="bot-mouth" />
              </div>
              <div className="bot-lower" />
            </div>
            <div className="bot-tracks" aria-hidden="true">
              <span className="track track-left"><i /><i /><i /><b /></span>
              <span className="track track-right"><i /><i /><i /><b /></span>
            </div>
            <div className="bot-shadow" aria-hidden="true" />
            <p className="bot-mood" id="bot-mood">{pokeLine || moodLabel}</p>
          </div>
        </div>

        <div className="be-conversation" aria-live="polite">
          <p className="voice-transcript" id="voice-transcript">{transcript}</p>
          <p className="voice-reply" id="bot-reply">{reply || micError}</p>
        </div>
      </section>
    </div>
  );
}
