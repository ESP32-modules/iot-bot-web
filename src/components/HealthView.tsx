import { useEffect, useState } from "react";
import { assignOta, fetchDevices, fetchUpdateInfo } from "../lib/hub-api";
import { formatBytes } from "../lib/demo";
import type { BotDevice, UpdateInfo } from "../lib/types";
import { DownloadIcon, HeartIcon, SearchIcon, SparkIcon } from "./Icons";

interface Props {
  device: BotDevice | null;
  demo: boolean;
  lang: "vi" | "en";
  t: (key: string) => string;
  onRefreshAll: () => void;
}

const DEMO_LATEST = "0.2.0";

function versionNewer(a?: string | null, b?: string | null): boolean {
  const key = (v?: string | null) => String(v || "").split(/[.\-]/).map((c) => parseInt(c, 10) || 0);
  const ka = key(a);
  const kb = key(b);
  for (let i = 0; i < Math.max(ka.length, kb.length); i += 1) {
    if ((ka[i] || 0) !== (kb[i] || 0)) return (ka[i] || 0) > (kb[i] || 0);
  }
  return false;
}

export function HealthView({ device, demo, lang, t, onRefreshAll }: Props) {
  const [demoQueued, setDemoQueued] = useState("");
  const [info, setInfo] = useState<UpdateInfo>({ state: "unknown", current_version: null });
  const [updating, setUpdating] = useState(false);
  const [finding, setFinding] = useState(false);
  const [findResult, setFindResult] = useState<"found" | "none" | null>(null);

  useEffect(() => {
    const currentVersion = device?.fw_version || null;
    const queued = demo ? demoQueued || device?.target_version || null : device?.target_version || null;
    if (!currentVersion) {
      setInfo({ state: "unknown", current_version: null });
      return;
    }
    if (queued && versionNewer(queued, currentVersion)) {
      setInfo({ state: "queued", current_version: currentVersion, available_version: queued });
    } else if (demo && versionNewer(DEMO_LATEST, currentVersion)) {
      setInfo({ state: "available", current_version: currentVersion, available_version: DEMO_LATEST });
    } else if (demo) {
      setInfo({ state: "up_to_date", current_version: currentVersion });
    } else {
      setInfo({ state: "unknown", current_version: currentVersion });
    }
    if (!device?.uuid || demo) return;
    let cancelled = false;
    fetchUpdateInfo(device.uuid, currentVersion)
      .then((res) => {
        if (!cancelled) {
          setInfo({
            state: res.state,
            current_version: res.current_version || currentVersion,
            available_version: res.available_version,
          });
        }
      })
      .catch(() => { /* keep device-derived info */ });
    return () => { cancelled = true; };
  }, [device, demo, demoQueued]);

  const handleUpdate = async () => {
    if (!device?.uuid || !info.available_version) return;
    const version = info.available_version;
    setUpdating(true);
    if (demo) {
      setDemoQueued(version);
      setInfo({ state: "queued", current_version: info.current_version, available_version: version });
      setUpdating(false);
      return;
    }
    try {
      await assignOta(device.uuid, version);
      setInfo({ state: "queued", current_version: info.current_version, available_version: version });
    } catch {
      setInfo({ state: "unknown", current_version: info.current_version });
    } finally {
      setUpdating(false);
    }
  };

  const handleFindDevice = async () => {
    setFinding(true);
    setFindResult(null);
    try {
      const data = await fetchDevices();
      setFindResult(data.devices?.length ? "found" : "none");
    } catch {
      setFindResult("none");
    } finally {
      setFinding(false);
      onRefreshAll();
    }
  };

  const handleInstall = async () => {
    const promptEvent = (window as unknown as {
      deferredPrompt?: { prompt: () => void; userChoice: Promise<{ outcome: string }> };
    }).deferredPrompt;
    if (promptEvent) {
      promptEvent.prompt();
      await promptEvent.userChoice.catch(() => null);
      return;
    }
    if (window.matchMedia("(display-mode: standalone)").matches) return;
    // iPhone Safari: Share → Add to Home Screen (system gesture, no extra copy needed).
  };

  const status = !info.current_version
    ? (lang === "en" ? "Waiting for your bot to connect…" : "Chưa thấy bé — chờ bé lên Wi-Fi nhé.")
    : info.state === "queued"
      ? (lang === "en" ? `Update ${info.available_version} scheduled — currently ${info.current_version}.` : `Đã lên lịch bản ${info.available_version} — bé đang dùng bản ${info.current_version}.`)
      : info.state === "available"
        ? (lang === "en" ? `Version ${info.available_version} is available — currently ${info.current_version}.` : `Có bản mới ${info.available_version}! Bé đang dùng bản ${info.current_version}.`)
        : (lang === "en" ? `Running the latest version (${info.current_version}).` : `Bé đang dùng bản mới nhất (${info.current_version}).`);

  const storagePct = device?.storage_total_bytes && device?.storage_used_bytes != null
    ? Math.min(100, Math.round((device.storage_used_bytes / Math.max(1, device.storage_total_bytes)) * 100))
    : 0;
  const storageText = device?.storage_used_bytes != null && device?.storage_total_bytes
    ? `${formatBytes(device.storage_used_bytes)} / ${formatBytes(device.storage_total_bytes)}`
    : "?";

  return (
    <div className="tab-panel" data-panel="suc-khoe" role="tabpanel">
      <section className="card" id="health">
        <div className="card-head">
          <div className="card-head-text">
            <h2><HeartIcon size={18} />{lang === "en" ? "Your bot's health" : "Sức khỏe của bé"}</h2>
          </div>
        </div>
        <div className="stage-side health-meters">
          <div className="meter">
            <div className="meter-head"><span>{t("battery")}</span><strong id="meter-battery-text">{device?.battery_pct != null ? `${device.battery_pct}%` : "?"}</strong></div>
            <span className="battery">
              <span className="battery-fill" id="meter-battery-fill" style={{ width: device?.battery_pct != null ? `${device.battery_pct}%` : "0%" }} />
            </span>
          </div>
          <div className="meter">
            <div className="meter-head"><span>{t("storage")}</span><strong id="meter-storage-text">{storageText}</strong></div>
            <span className="meter-bar"><span className="meter-fill storage-fill" id="meter-storage-fill" style={{ width: `${storagePct}%` }} /></span>
          </div>
        </div>
      </section>

      <section className="card settings-list" id="health-settings">
        <div className="settings-row" id="ota">
          <div className="settings-row-text">
            <h3><DownloadIcon size={18} /><span>{t("update")}</span></h3>
            <p className="card-sub ota-status" id="ota-status-text">{status}</p>
          </div>
          <div className="settings-row-actions">
            {info.state === "available" && (
              <button type="button" className="btn-primary btn-small ota-update-btn" id="ota-update-btn" disabled={updating} onClick={handleUpdate}>
                {updating ? "…" : t("update.now")}
              </button>
            )}
            {info.state === "queued" && (
              <button type="button" className="btn-secondary btn-small" disabled>…</button>
            )}
          </div>
        </div>

        <div className="settings-row" id="find-device">
          <div className="settings-row-text">
            <h3>
              {finding
                ? <span className="settings-spinner" aria-hidden="true" />
                : <SearchIcon size={18} />}
              <span>
                {finding
                  ? (lang === "en" ? "Finding your bot…" : "Đang tìm bé…")
                  : (lang === "en" ? "Find & connect device" : "Tìm & kết nối bé")}
              </span>
            </h3>
            <p className="card-sub">
              {finding
                ? (lang === "en" ? "Searching the home network…" : "Đang dò trên Wi-Fi nhà…")
                : findResult === "found"
                  ? (lang === "en" ? "Bot found and connected." : "Đã tìm thấy bé và kết nối.")
                  : findResult === "none"
                    ? (lang === "en" ? "No bot found — tap again to retry." : "Chưa thấy bé — bấm lại để thử lại.")
                    : (lang === "en" ? "Search the home network for your bot." : "Tìm bé trên Wi-Fi nhà và kết nối.")}
            </p>
          </div>
          <div className="settings-row-actions">
            <button type="button" className="btn-primary btn-small" id="find-device-btn" disabled={finding} onClick={handleFindDevice}>
              {finding ? (lang === "en" ? "Finding…" : "Đang tìm…") : (lang === "en" ? "Find" : "Tìm")}
            </button>
          </div>
        </div>

        <div className="settings-row" id="wifi-help">
          <div className="settings-row-text">
            <h3><SparkIcon size={18} /><span>{t("shortcut.title")}</span></h3>
            <p className="card-sub">{t("shortcut.desc")}</p>
          </div>
          <div className="settings-row-actions">
            <button type="button" className="btn-primary btn-small" id="install-app-btn" onClick={handleInstall}>
              <span>{t("shortcut")}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
