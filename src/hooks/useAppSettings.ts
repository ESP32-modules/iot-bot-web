import { useCallback, useEffect, useState } from "react";
import { DICT, readLang, readTheme, THEMES, translate } from "../lib/i18n";
import type { Lang, Theme } from "../lib/types";

export function useAppSettings() {
  const [lang, setLang] = useState<Lang>(readLang);
  const [theme, setTheme] = useState<Theme>(readTheme);

  useEffect(() => {
    document.documentElement.lang = lang;
    try { localStorage.setItem("iotBotLang", lang); } catch { /* ignore */ }
  }, [lang]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]') as HTMLMetaElement | null;
    if (meta) meta.content = theme === "light" ? "#eaf1fe" : theme === "blum" ? "#fff0f7" : theme === "dark" ? "#101010" : "#070b16";
    try { localStorage.setItem("bot-theme", theme); } catch { /* ignore */ }
  }, [theme]);

  const toggleLang = useCallback(() => setLang((prev) => (prev === "vi" ? "en" : "vi")), []);
  const pickTheme = useCallback((t: Theme) => { if (THEMES.includes(t)) setTheme(t); }, []);
  const t = useCallback((key: string) => translate(lang, key), [lang]);

  return { lang, theme, t, toggleLang, pickTheme, labels: DICT[lang] };
}
