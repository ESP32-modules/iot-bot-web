import { useEffect, useMemo, useState, type ReactNode } from "react";
import { BotIcon, HeartIcon, BookIcon, SunIcon, VolumeIcon } from "./Icons";
import { THEME_SWATCH } from "../lib/i18n";
import {
  ensureVoices, subscribeVoices, listVoices, getSelectedVoiceURI, setSelectedVoiceURI,
  getSpeechRate, setSpeechRate, speakText, hasVoiceFor,
} from "../lib/speech";
import type { Lang, TabId, Theme } from "../lib/types";

interface Props {
  online: boolean;
  lang: Lang;
  theme: Theme;
  t: (key: string) => string;
  onToggleLang: () => void;
  onPickTheme: (theme: Theme) => void;
  activeTab: TabId;
  onActivateTab: (tab: TabId) => void;
  leading?: ReactNode;
  quickActions?: ReactNode;
  pageTitle?: string;
  pageSubtitle?: string;
}

const ALIASES: Record<string, TabId> = {
  robot: "be-cung", control: "be-cung", plugin: "ky-nang", plugins: "ky-nang",
  "kien-thuc": "ky-nang", knowledge: "ky-nang", lan: "ky-nang", memory: "ky-nang",
  system: "suc-khoe", "ket-noi-wifi": "suc-khoe",
};
const ORDER: TabId[] = ["be-cung", "suc-khoe", "ky-nang"];

export function resolveTab(name: string): TabId {
  const mapped = ALIASES[name] || name;
  return ORDER.includes(mapped as TabId) ? (mapped as TabId) : "be-cung";
}

export function TopBar({
  online, lang, theme, t, onToggleLang, onPickTheme, activeTab, onActivateTab, leading, quickActions,
  pageTitle, pageSubtitle,
}: Props) {
  const [menu, setMenu] = useState<"theme" | "voice" | null>(null);
  const [voices, setVoices] = useState(() => listVoices(lang));
  const [selected, setSelected] = useState(() => getSelectedVoiceURI());
  const [tick, setTick] = useState(0);
  const [rate, setRate] = useState(() => getSpeechRate());

  useEffect(() => {
    ensureVoices();
    return subscribeVoices(() => {
      setVoices(listVoices(lang));
      setSelected(getSelectedVoiceURI());
      setRate(getSpeechRate());
      setTick((n) => n + 1);
    });
  }, [lang]);

  useEffect(() => { setVoices(listVoices(lang)); }, [lang, tick]);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!menu) return;
      if (!target.closest(".popover") && !target.closest(".popover-toggle")) setMenu(null);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [menu]);

  const activeVoice = useMemo(
    () => voices.find((v) => selected && v.uri === selected) || null,
    [voices, selected],
  );

  const pickVoice = (uri: string) => {
    setSelectedVoiceURI(uri);
    setSelected(uri);
    speakText(t("voice.preview"), lang);
    setMenu(null);
  };

  const actions = (
    <div className="topbar-actions">
      {quickActions}
      <button type="button" className="lang-toggle" id="lang-toggle" aria-label="Language" title="VI / EN" onClick={onToggleLang}>
        {lang === "vi" ? "EN" : "VI"}
      </button>
      <button
        type="button"
        className="theme-toggle popover-toggle"
        id="voice-toggle"
        aria-label={t("voice.title")}
        title={t("voice.title")}
        aria-expanded={menu === "voice"}
        onClick={(e) => { e.stopPropagation(); setMenu((v) => (v === "voice" ? null : "voice")); }}
      >
        <VolumeIcon size={17} />
      </button>
      <button
        type="button"
        className="theme-toggle popover-toggle"
        id="theme-toggle"
        aria-label="Theme"
        title="Theme"
        aria-expanded={menu === "theme"}
        onClick={(e) => { e.stopPropagation(); setMenu((v) => (v === "theme" ? null : "theme")); }}
      >
        <SunIcon size={17} />
      </button>
    </div>
  );

  return (
    <>
      <div className="menu-scrim" id="menu-scrim" hidden={!menu} onClick={() => setMenu(null)} />
      <div className={`topbar${leading ? " topbar-rich" : ""}`} aria-label="Thanh trên">
        {leading ? (
          <>
            <div className="topbar-leading">{leading}</div>
            {actions}
          </>
        ) : (
          <>
            <div className="topbar-page">
              <span className="topbar-name" id="topbar-name">{pageTitle || t("tab.be")}</span>
              {pageSubtitle && <span className="topbar-sub">{pageSubtitle}</span>}
            </div>
            <span className={`badge ${online ? "badge-wifi" : "badge-offline"}`} id="mode-badge">
              {t(online ? "status.wifi" : "status.offline")}
            </span>
            {actions}
          </>
        )}
      </div>
      <div className="popover theme-menu" id="theme-menu" hidden={menu !== "theme"}>
        {(Object.keys(THEME_SWATCH) as Theme[]).map((preset) => (
          <button
            type="button"
            key={preset}
            data-theme-pick={preset}
            className={theme === preset ? "is-active" : ""}
            onClick={() => { onPickTheme(preset); setMenu(null); }}
          >
            <span className="swatch" style={{ background: THEME_SWATCH[preset] }} />
            {preset.charAt(0).toUpperCase() + preset.slice(1)}
          </button>
        ))}
      </div>
      <div className="popover voice-menu" id="voice-menu" hidden={menu !== "voice"}>
        <div className="popover-head">
          <span>{t("voice.title")}</span>
          <span className="popover-sub">{activeVoice ? activeVoice.lang : t("voice.auto")}</span>
        </div>
        <div className="voice-list">
          <button type="button" className={!selected ? "is-active" : ""} onClick={() => pickVoice("")}>
            {t("voice.auto")}
          </button>
          {voices.map((v) => (
            <button
              type="button"
              key={v.uri}
              className={selected === v.uri ? "is-active" : ""}
              data-voice-pick={v.uri}
              onClick={() => pickVoice(v.uri)}
            >
              <span className="voice-name">{v.name}</span>
              <span className="voice-lang">{v.lang}</span>
            </button>
          ))}
          {voices.length === 0 && <div className="voice-empty">{t("voice.empty")}</div>}
        </div>
        {lang === "vi" && !hasVoiceFor("vi") && (
          <div className="voice-note" role="note">{t("voice.noVi")}</div>
        )}
        <div className="voice-speed">
          <div className="voice-speed-head">
            <span>{t("voice.speed")}</span>
            <strong>{rate.toFixed(1)}×</strong>
          </div>
          <input
            type="range"
            min="0.6"
            max="1.6"
            step="0.1"
            value={rate}
            aria-label={t("voice.speed")}
            onChange={(e) => { const v = Number(e.target.value); setRate(v); setSpeechRate(v); }}
            onMouseUp={() => speakText(t("voice.preview"), lang)}
            onTouchEnd={() => speakText(t("voice.preview"), lang)}
          />
        </div>
      </div>
      <nav className="tab-bar" role="tablist" aria-label="Các mục quản lý">
        <button type="button" className={`tab-btn${activeTab === "be-cung" ? " is-active" : ""}`} role="tab"
          aria-selected={activeTab === "be-cung"} data-tab-target="be-cung" onClick={() => onActivateTab("be-cung")}>
          <span className="tab-icon" aria-hidden="true"><BotIcon size={20} /></span>
          <span className="tab-label">{t("tab.be")}</span>
        </button>
        <button type="button" className={`tab-btn${activeTab === "suc-khoe" ? " is-active" : ""}`} role="tab"
          aria-selected={activeTab === "suc-khoe"} data-tab-target="suc-khoe" onClick={() => onActivateTab("suc-khoe")}>
          <span className="tab-icon" aria-hidden="true"><HeartIcon size={20} /></span>
          <span className="tab-label">{t("tab.health")}</span>
        </button>
        <button type="button" className={`tab-btn${activeTab === "ky-nang" ? " is-active" : ""}`} role="tab"
          aria-selected={activeTab === "ky-nang"} data-tab-target="ky-nang" onClick={() => onActivateTab("ky-nang")}>
          <span className="tab-icon" aria-hidden="true"><BookIcon size={20} /></span>
          <span className="tab-label">{t("tab.skills")}</span>
        </button>
      </nav>
    </>
  );
}
