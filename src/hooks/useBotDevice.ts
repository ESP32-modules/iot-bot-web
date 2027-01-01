import { useCallback, useEffect, useState } from "react";
import { DEMO_DEVICES } from "../lib/demo";
import { fetchDevices } from "../lib/hub-api";
import type { BotDevice } from "../lib/types";
import type { Lang } from "../lib/types";
import { translate } from "../lib/i18n";

export function useBotDevice(lang: Lang, onReconnect?: () => void) {
  const [device, setDevice] = useState<BotDevice | null>(null);
  const [online, setOnline] = useState(false);
  const [demo, setDemo] = useState(true);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const data = await fetchDevices();
      setOnline(true);
      setDemo(false);
      setDevice(data.devices?.[0] ?? null);
    } catch {
      if (!silent) {
        setOnline(false);
        setDemo(true);
        setDevice(DEMO_DEVICES[0]);
      }
      // On silent failure keep last known state so the UI doesn't flicker.
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const id = window.setInterval(() => load(true), 10000);
    const onVisible = () => { if (!document.hidden) load(true); };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [load]);

  // Keep mode badge label in sync with language and connectivity.
  useEffect(() => {
    const badge = document.getElementById("mode-badge");
    if (badge) {
      badge.textContent = online ? translate(lang, "status.wifi") : translate(lang, "status.offline");
      badge.className = `badge ${online ? "badge-wifi" : "badge-offline"}`;
    }
  }, [lang, online]);

  const reconnect = useCallback(() => {
    load();
    onReconnect?.();
  }, [load, onReconnect]);

  return { device, online, demo, loading, reconnect };
}
