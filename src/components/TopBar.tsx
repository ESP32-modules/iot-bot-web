import { useEffect, useState, type ReactNode } from "react";
import { BotIcon, HeartIcon, BookIcon, SunIcon } from "./Icons";
import { THEME_SWATCH } from "../lib/i18n";
import type { TabId, Theme } from "../lib/types";

interface Props {
  online: boolean;
  lang: "vi" | "en";
  theme: Theme;
  t: (key: string) => string;
  onToggleLang: () => void;
  onPickTheme: (theme: Theme) => void;
  activeTab: TabId;
  onActivateTab: (tab: TabId) => void;
  leading?: ReactNode;
  quickActions?: ReactNode;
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
}: Props) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!menuOpen) return;
      if (!target.closest("#theme-menu") && !target.closest("#theme-toggle")) setMenuOpen(false);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [menuOpen]);

  const actions = (
    <div className="topbar-actions">
      {quickActions}
      <button type="button" className="lang-toggle" id="lang-toggle" aria-label="Language" title="VI / EN" onClick={onToggleLang}>
        {lang === "vi" ? "EN" : "VI"}
      </button>
      <button
        type="button"
        className="theme-toggle"
        id="theme-toggle"
        aria-label="Theme"
        title="Theme"
        onClick={(e) => { e.stopPropagation(); setMenuOpen((v) => !v); }}
      >
        <SunIcon size={17} />
      </button>
    </div>
  );

  return (
    <>
      <div className="menu-scrim" id="menu-scrim" hidden={!menuOpen} onClick={() => setMenuOpen(false)} />
      <div className={`topbar${leading ? " topbar-rich" : ""}`} aria-label="Thanh trên">
        {leading ? (
          <>
            <div className="topbar-leading">{leading}</div>
            {actions}
          </>
        ) : (
          <>
            <span className="topbar-name" id="topbar-name">{t("tab.be")}</span>
            <span className={`badge ${online ? "badge-wifi" : "badge-offline"}`} id="mode-badge">
              {t(online ? "status.wifi" : "status.offline")}
            </span>
            {actions}
          </>
        )}
      </div>
      <div className="theme-menu" id="theme-menu" hidden={!menuOpen}>
        {(Object.keys(THEME_SWATCH) as Theme[]).map((preset) => (
          <button
            type="button"
            key={preset}
            data-theme-pick={preset}
            className={theme === preset ? "is-active" : ""}
            onClick={() => { onPickTheme(preset); setMenuOpen(false); }}
          >
            <span className="swatch" style={{ background: THEME_SWATCH[preset] }} />
            {preset === "ios26" ? "iOS 26" : preset.charAt(0).toUpperCase() + preset.slice(1)}
          </button>
        ))}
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
