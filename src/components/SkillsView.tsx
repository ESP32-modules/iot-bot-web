import { useEffect, useState } from "react";
import { deleteLanDevice, deleteSchedule, fetchLanDevices, listSchedules } from "../lib/hub-api";
import { DEMO_LAN_DEVICES, loadDemoLanDevices, loadDemoSchedules, saveDemoLanDevices, saveDemoSchedules } from "../lib/demo";
import { translate } from "../lib/i18n";
import type { LanDevice, Schedule } from "../lib/types";
import { BrainIcon, ChevronLeftIcon, ChevronRightIcon, ClockIcon, HomeIcon, MicIcon, MusicIcon, RefreshIcon, SmileIcon, SparkIcon } from "./Icons";
import { ActionButton } from "./ActionButton";

const TYPE_LABELS: Record<string, string> = {
  tv: "TV", speaker: "Loa", light: "Đèn", ac: "Điều hoà",
  camera: "Camera", robot_vacuum: "Robot hút bụi", other: "Khác",
};

const SKILLS = [
  { key: "skill.chat", icon: MicIcon, detail: "info" },
  { key: "skill.devices", icon: HomeIcon, detail: "devices" },
  { key: "skill.schedules", icon: ClockIcon, detail: "schedules" },
  { key: "skill.emotions", icon: SmileIcon, detail: "info" },
  { key: "skill.music", icon: MusicIcon, detail: "info" },
  { key: "skill.memory", icon: BrainIcon, detail: "info" },
] as const;

type Detail = "info" | "devices" | "schedules";

interface Props {
  uuid: string;
  demo: boolean;
  t: (key: string) => string;
  lang: "vi" | "en";
}

export function SkillsView({ uuid, demo, t, lang }: Props) {
  const tr = (key: string, vars?: Record<string, string>) => translate(lang, key, vars);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [infoKey, setInfoKey] = useState("");
  const [devices, setDevices] = useState<LanDevice[]>([]);
  const [demoLan, setDemoLan] = useState(demo);
  const [lanStatus, setLanStatus] = useState("");
  const [lanResult, setLanResult] = useState("");
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [demoSched, setDemoSched] = useState(demo);
  const [scheduleResult, setScheduleResult] = useState("");

  const loadLan = async () => {
    try {
      const data = await fetchLanDevices();
      setDemoLan(false);
      setDevices(data.devices || []);
      setLanStatus(tr("lan.bridge.ok"));
    } catch {
      setDemoLan(true);
      setDevices(loadDemoLanDevices() ?? structuredClone(DEMO_LAN_DEVICES));
      setLanStatus(tr("lan.bridge.preview"));
    }
  };

  const loadSchedules = async () => {
    if (!uuid) { setSchedules([]); return; }
    if (demo) {
      setDemoSched(true);
      setSchedules(loadDemoSchedules(uuid));
      return;
    }
    try {
      const data = await listSchedules(uuid);
      setDemoSched(false);
      setSchedules(data.schedules || []);
    } catch {
      setDemoSched(true);
      setSchedules(loadDemoSchedules(uuid));
    }
  };

  useEffect(() => { loadLan(); }, []);
  useEffect(() => { loadSchedules(); }, [uuid, demo]);

  const openDetail = (target: Detail, key = "") => {
    setDetail(target);
    setInfoKey(key);
    setLanResult("");
    setScheduleResult("");
    if (target === "devices") loadLan();
    if (target === "schedules") loadSchedules();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goHome = () => {
    setDetail(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const removeLan = async (device: LanDevice) => {
    if (!window.confirm(tr("lan.confirm.remove", { name: device.name }))) return;
    if (demoLan) {
      const next = devices.filter((d) => d.id !== device.id);
      setDevices(next);
      saveDemoLanDevices(next);
      return;
    }
    try {
      await deleteLanDevice(device.id);
      await loadLan();
    } catch {
      setLanResult(tr("lan.remove.fail"));
    }
  };

  const removeSchedule = async (s: Schedule) => {
    if (demoSched) {
      const next = schedules.filter((x) => x.id !== s.id);
      setSchedules(next);
      saveDemoSchedules(uuid, next);
      return;
    }
    try {
      await deleteSchedule(uuid, s.id);
      await loadSchedules();
    } catch {
      setScheduleResult(tr("sched.delete.fail"));
    }
  };

  return (
    <div className="tab-panel" data-panel="ky-nang" role="tabpanel">
      {!detail ? (
        <div className="skills-home" id="skills-home">
          <section className="card" id="skills">
            <div className="card-head">
              <div className="card-head-text">
                <h2><SparkIcon size={18} /><span>{t("skill")}</span></h2>
                <p className="card-sub">{tr("skills.hint")}</p>
              </div>
            </div>
            <ul className="skill-list" id="skill-list">
              {SKILLS.map(({ key, icon: Icon, detail: target }) => (
                <li key={key}>
                  <button type="button" className="skill-row" onClick={() => openDetail(target, key)}>
                    <span className="skill-icon" aria-hidden="true"><Icon size={18} strokeWidth={1.8} /></span>
                    <span className="skill-name">{t(key)}</span>
                    <span className="skill-chevron" aria-hidden="true"><ChevronRightIcon size={18} strokeWidth={1.8} /></span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>
      ) : (
        <div className="skill-detail" id="skill-detail">
          <button type="button" className="detail-back" id="skill-back" onClick={goHome} aria-label={t("back")}>
            <ChevronLeftIcon size={18} /><span>{t("back")}</span>
          </button>

          {detail === "info" && (
            <section className="card">
              <div className="card-head">
                <div className="card-head-text">
                  <h2>{t(infoKey)}</h2>
                  <p className="card-sub">{t(`${infoKey}.sub`)}</p>
                </div>
              </div>
              <p className="info-body">{t(`${infoKey}.body`)}</p>
            </section>
          )}

          {detail === "devices" && (
            <section className="card" id="lan">
              <div className="card-head">
                <div className="card-head-text">
                  <h2><HomeIcon size={18} />{t("skill.devices")}</h2>
                  <p className="card-sub">{tr("lan.view.sub")}</p>
                </div>
                <div className="card-actions">
                  <ActionButton small icon={<RefreshIcon size={16} />} onClick={loadLan}>{tr("lan.reload")}</ActionButton>
                </div>
              </div>
              <p className="card-sub bridge-status" id="lan-bridge-status" role="status">{lanStatus}</p>
              <div className="settings-list">
                {devices.length === 0 ? (
                  <div className="settings-row"><p className="card-sub">{tr("lan.empty")}</p></div>
                ) : devices.map((device) => (
                  <div key={device.id} className="settings-row">
                    <div className="settings-row-text">
                      <h3>{device.name}</h3>
                      <p className="card-sub">{TYPE_LABELS[device.device_type] || device.device_type} · {device.protocol}{device.room ? ` · ${device.room}` : ""}</p>
                    </div>
                    <div className="settings-row-actions">
                      <ActionButton variant="danger" small onClick={() => removeLan(device)}>{tr("lan.remove")}</ActionButton>
                    </div>
                  </div>
                ))}
              </div>
              {lanResult && <p id="lan-result" className="result-line" role="status">{lanResult}</p>}
            </section>
          )}

          {detail === "schedules" && (
            <section className="card" id="schedules">
              <div className="card-head">
                <div className="card-head-text">
                  <h2><ClockIcon size={18} />{t("skill.schedules")}</h2>
                  <p className="card-sub">{tr("sched.view.sub")}</p>
                </div>
                <div className="card-actions">
                  <ActionButton small icon={<RefreshIcon size={16} />} onClick={loadSchedules}>{tr("lan.reload")}</ActionButton>
                </div>
              </div>
              <div className="settings-list">
                {schedules.length === 0 ? (
                  <div className="settings-row"><p className="card-sub">{tr("sched.empty")}</p></div>
                ) : schedules.map((s) => (
                  <div key={s.id} className="settings-row">
                    <div className="settings-row-text">
                      <h3>{s.title}</h3>
                      <p className="card-sub">{s.run_at || `${s.time_of_day ?? "?"}${s.repeat_daily ? " · " + tr("sched.daily") : ""}`}</p>
                    </div>
                    <div className="settings-row-actions">
                      <ActionButton variant="danger" small onClick={() => removeSchedule(s)}>{tr("sched.delete")}</ActionButton>
                    </div>
                  </div>
                ))}
              </div>
              {scheduleResult && <p id="schedule-result" className="result-line" role="status">{scheduleResult}</p>}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
