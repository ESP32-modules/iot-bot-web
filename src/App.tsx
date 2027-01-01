import { useCallback, useEffect, useState } from "react";
import { TopBar, resolveTab } from "./components/TopBar";
import { PetView, petIdentityText, petQuickActions } from "./components/PetView";
import { HealthView } from "./components/HealthView";
import { SkillsView } from "./components/SkillsView";
import { useAppSettings } from "./hooks/useAppSettings";
import { useStableViewport } from "./hooks/useStableViewport";
import { useBotDevice } from "./hooks/useBotDevice";
import { usePetConversation } from "./hooks/usePetConversation";
import { ensureVoices, warmupSpeech } from "./lib/speech";
import type { TabId } from "./lib/types";

const TAB_KEY = "iotBotActiveTab";

function initialTab(): TabId {
  const hash = location.hash.replace("#", "");
  if (hash) return resolveTab(hash);
  try {
    const saved = localStorage.getItem(TAB_KEY);
    if (saved) return resolveTab(saved);
  } catch { /* ignore */ }
  return "be-cung";
}

export default function App() {
  useStableViewport();
  const { lang, theme, t, toggleLang, pickTheme } = useAppSettings();
  const [activeTab, setActiveTab] = useState<TabId>(initialTab);
  const { device, online, demo, reconnect } = useBotDevice(lang);
  const conversation = usePetConversation(device, demo, online, lang);

  const activateTab = useCallback((tab: TabId) => {
    setActiveTab(tab);
    try { localStorage.setItem(TAB_KEY, tab); } catch { /* ignore */ }
    if (history.replaceState) history.replaceState(null, "", `#${tab}`);
    document.querySelector("main")?.scrollTo({ top: 0, behavior: "smooth" });
    window.dispatchEvent(new CustomEvent("iotBotTabActivate", { detail: tab }));
  }, []);

  useEffect(() => {
    const onHash = () => { const name = location.hash.replace("#", ""); if (name) activateTab(resolveTab(name)); };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [activateTab]);

  useEffect(() => {
    ensureVoices();
    // Unlock the mobile audio output on the very first user touch/click.
    const unlock = () => { ensureVoices(); warmupSpeech(); };
    window.addEventListener("pointerdown", unlock, { once: true, passive: true });
    window.addEventListener("touchstart", unlock, { once: true, passive: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("touchstart", unlock);
    };
  }, []);

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      (window as unknown as { deferredPrompt?: Event }).deferredPrompt = event;
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  return (
    <>
      <TopBar
        online={online}
        lang={lang}
        theme={theme}
        t={t}
        onToggleLang={toggleLang}
        onPickTheme={pickTheme}
        activeTab={activeTab}
        onActivateTab={activateTab}
        leading={activeTab === "be-cung"
          ? petIdentityText(device, online, demo, () => activateTab("suc-khoe"), t)
          : undefined}
        quickActions={activeTab === "be-cung"
          ? petQuickActions(device, conversation.listening, conversation.toggleMic)
          : undefined}
        pageTitle={activeTab === "be-cung" ? undefined
          : activeTab === "suc-khoe" ? t("health.title")
          : t("skill")}
        pageSubtitle={activeTab === "ky-nang" ? t("skills.hint") : undefined}
      />
      <main>
        <div hidden={activeTab !== "be-cung"}>
          <PetView
            device={device}
            mood={conversation.mood}
            moodLabel={conversation.moodLabel}
            reacting={conversation.reacting}
            transcript={conversation.transcript}
            reply={conversation.reply}
            micError={conversation.micError}
            lang={lang}
            onPoke={(line) => conversation.poke?.(line)}
            onHint={(text) => conversation.handleHint?.(text)}
            onPreviewMood={(m) => conversation.previewMood?.(m)}
          />
        </div>
        <div hidden={activeTab !== "suc-khoe"}>
          <HealthView
            device={device}
            demo={demo}
            lang={lang}
            t={t}
            onRefreshAll={reconnect}
          />
        </div>
        <div hidden={activeTab !== "ky-nang"}>
          <SkillsView
            uuid={device?.uuid || ""}
            demo={demo}
            t={t}
            lang={lang}
          />
        </div>
      </main>
    </>
  );
}
