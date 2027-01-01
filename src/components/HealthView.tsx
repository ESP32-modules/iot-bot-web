import { useEffect, useState } from "react";
import { assignOta, fetchDevices, fetchUpdateInfo } from "../lib/hub-api";
import { formatBytes } from "../lib/demo";
import { translate } from "../lib/i18n";
import type { BotDevice, UpdateInfo } from "../lib/types";
import { ActionButton } from "./ActionButton";
import { DownloadIcon, SearchIcon, SparkIcon } from "./Icons";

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
  const [showShortcutHelp, setShowShortcutHelp] = useState(false);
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
    // iOS and in-app browsers cannot add icons programmatically — show exact steps.
    setShowShortcutHelp(true);
  };
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent)
    || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  const tr = (key: string, vars?: Record<string, string>) => translate(lang, key, vars);
  const status = !info.current_version
    ? tr("health.waiting")
    : info.state === "queued"
      ? tr("health.update.scheduled", { version: info.available_version || "", current: info.current_version })
      : info.state === "available"
        ? tr("health.update.available", { version: info.available_version || "", current: info.current_version })
        : tr("health.update.latest", { current: info.current_version });

  const storagePct = device?.storage_total_bytes && device?.storage_used_bytes != null
    ? Math.min(100, Math.round((device.storage_used_bytes / Math.max(1, device.storage_total_bytes)) * 100))
    : 0;
  const storageText = device?.storage_used_bytes != null && device?.storage_total_bytes
    ? `${formatBytes(device.storage_used_bytes)} / ${formatBytes(device.storage_total_bytes)}`
    : "?";

  return (
    <div className="tab-panel" data-panel="suc-khoe" role="tabpanel">
      <section className="card" id="health">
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
              <ActionButton
                variant="primary" small id="ota-update-btn" className="ota-update-btn"
                busy={updating} busyLabel={tr("update.sending")}
                onClick={handleUpdate}
              >{t("update.now")}</ActionButton>
            )}
            {info.state === "queued" && (
              <ActionButton variant="secondary" small disabled icon={<DownloadIcon size={15} />}>
                {tr("update.scheduled")}
              </ActionButton>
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
                {finding ? tr("find.busy.title") : tr("find.title")}
              </span>
            </h3>
            <p className="card-sub">
              {finding
                ? tr("find.busy.sub")
                : findResult === "found"
                  ? tr("find.found")
                  : findResult === "none"
                    ? tr("find.none")
                    : tr("find.sub")}
            </p>
          </div>
          <div className="settings-row-actions">
            <ActionButton
              variant="primary" small id="find-device-btn"
              busy={finding} busyLabel={tr("find.busy")} onClick={handleFindDevice}
            >{tr("find.action")}</ActionButton>
          </div>
        </div>

        {showShortcutHelp && (
          <div className="shortcut-help" role="dialog" aria-modal="true" aria-label={tr("shortcut.how")}>
            <div className="shortcut-help-card">
              <h3>{tr("shortcut.how")}</h3>
              <p>{isIOS ? tr("shortcut.ios") : tr("shortcut.android")}</p>
              <p className="card-sub">{tr("shortcut.tip")}</p>
              <ActionButton small onClick={() => setShowShortcutHelp(false)}>{tr("shortcut.got")}</ActionButton>
            </div>
          </div>
        )}

        <div className="settings-row" id="wifi-help">
          <div className="settings-row-text">
            <h3><SparkIcon size={18} /><span>{t("shortcut.title")}</span></h3>
            <p className="card-sub">{t("shortcut.desc")}</p>
          </div>
          <div className="settings-row-actions">
            <ActionButton variant="primary" small id="install-app-btn" onClick={handleInstall}>
              {t("shortcut")}
            </ActionButton>
          </div>
        </div>
      </section>
    </div>
  );
}
