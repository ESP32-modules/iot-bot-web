import { useEffect, useState } from "react";
import {
  createLanDevice, createSchedule, deleteLanDevice, deleteSchedule,
  discoverLanDevices, fetchLanDevices, listSchedules, queueLanCommand,
} from "../lib/hub-api";
import { DEMO_LAN_DEVICES, loadDemoLanDevices, loadDemoSchedules, saveDemoLanDevices, saveDemoSchedules } from "../lib/demo";
import type { LanDevice, Schedule } from "../lib/types";
import { BrainIcon, ChevronLeftIcon, ChevronRightIcon, ClockIcon, HomeIcon, MicIcon, MusicIcon, RefreshIcon, SmileIcon, SparkIcon } from "./Icons";
import { DateTimeField, GlassSelect } from "./GlassControls";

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
  const [detail, setDetail] = useState<Detail | null>(null);
  const [infoKey, setInfoKey] = useState("");
  const [devices, setDevices] = useState<LanDevice[]>([]);
  const [demoLan, setDemoLan] = useState(demo);
  const [query, setQuery] = useState("");
  const [room, setRoom] = useState("all");
  const [lanStatus, setLanStatus] = useState("Bridge: chưa kiểm tra.");
  const [lanResult, setLanResult] = useState("");
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [demoSched, setDemoSched] = useState(demo);
  const [scheduleResult, setScheduleResult] = useState("");
  const [scheduleMode, setScheduleMode] = useState("once");

  const loadLan = async () => {
    try {
      const data = await fetchLanDevices();
      setDemoLan(false);
      setDevices(data.devices || []);
      setLanStatus(lang === "en" ? "Bridge: connected to Hub." : "Bridge: đã nối Hub.");
    } catch {
      setDemoLan(true);
      setDevices(loadDemoLanDevices() ?? structuredClone(DEMO_LAN_DEVICES));
      setLanStatus(lang === "en"
        ? "Bridge: preview mode — commands are simulated in this browser."
        : "Bridge: chế độ xem thử — lệnh được mô phỏng trên trình duyệt này.");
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

  const runLanAction = async (device: LanDevice, action: string) => {
    if (demoLan) {
      const next = devices.map((d) => d.id === device.id ? {
        ...d,
        power_state: action === "power_on" ? "on" : action === "power_off" ? "off" : d.power_state,
      } : d);
      setDevices(next);
      saveDemoLanDevices(next);
      setLanResult(lang === "en" ? `Preview: ${action.replace("_", " ")} ${device.name}.` : `Xem thử: đã ${action === "power_on" ? "bật" : action === "power_off" ? "tắt" : "ping"} ${device.name}.`);
      return;
    }
    try {
      const res = await queueLanCommand(device.id, action);
      setLanResult(`${device.name}: ${res.state} ${res.detail || ""}`.trim());
    } catch {
      setLanResult(lang === "en" ? "Could not send command — Hub unreachable." : "Chưa gửi được lệnh — Hub chưa chạy.");
    }
  };

  const removeLan = async (device: LanDevice) => {
    if (!window.confirm(lang === "en" ? `Remove “${device.name}”?` : `Xoá thiết bị “${device.name}” khỏi danh sách nhà?`)) return;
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
      setLanResult(lang === "en" ? "Could not remove — Hub unreachable." : "Xoá thất bại — Hub chưa chạy?");
    }
  };

  const rooms = [...new Set(devices.map((d) => d.room).filter(Boolean))] as string[];
  const visibleDevices = devices.filter((d) => {
    const q = query.trim().toLowerCase();
    const hit = !q || `${d.name} ${d.device_type} ${d.protocol} ${d.room || ""}`.toLowerCase().includes(q);
    return hit && (room === "all" || (d.room || "") === room);
  });

  const openDetail = (target: Detail, key = "") => {
    setDetail(target);
    setInfoKey(key);
    if (target === "devices") loadLan();
    if (target === "schedules") loadSchedules();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goHome = () => {
    setDetail(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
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
      setScheduleResult(lang === "en" ? "Could not delete — Hub unreachable." : "Xoá lịch thất bại — Hub chưa chạy?");
    }
  };

  return (
    <div className="tab-panel" data-panel="ky-nang" role="tabpanel">
      {!detail ? (
        <div className="skills-home" id="skills-home">
          <section className="card" id="skills">
            <div className="card-head">
              <div>
                <h2><SparkIcon size={18} /><span>{t("skill")}</span></h2>
                <p className="muted">{lang === "en" ? "Tap a skill to open its controls." : "Chạm một kỹ năng để điều khiển."}</p>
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
              <p className="muted">{t(`${infoKey}.body`)}</p>
            </section>
          )}

          {detail === "devices" && (
            <section className="card" id="lan">
              <div className="card-head">
                <div className="card-head-text">
                  <h2><HomeIcon size={18} />{t("skill.devices")}</h2>
                  <p className="card-sub">{lang === "en" ? "Choose a device to turn on or off." : "Chọn thiết bị để bật / tắt."}</p>
                </div>
                <div className="card-actions">
                  <button type="button" className="btn-secondary btn-small" onClick={loadLan}>
                    <RefreshIcon size={16} /><span>{lang === "en" ? "Reload" : "Tải lại"}</span>
                  </button>
                </div>
              </div>
              <p className="muted" id="lan-bridge-status" role="status">{lanStatus}</p>
              <ul className="device-grid" id="lan-device-list">
                {visibleDevices.length === 0 ? (
                  <li>{lang === "en" ? "No devices yet." : "Chưa có thiết bị nào."}</li>
                ) : visibleDevices.map((device) => {
                  const on = device.power_state === "on";
                  return (
                    <li key={device.id} className="device-card">
                      <span className="rowline"><strong>{device.name}</strong>
                        <span className={on ? "lan-power-on" : "lan-power-off"}>{on ? "● Đang bật" : "○ Đang tắt"}</span>
                      </span>
                      <span className="muted">{TYPE_LABELS[device.device_type] || device.device_type} · {device.protocol}{device.room ? ` · ${device.room}` : ""}</span>
                      <span className="muted">{device.ip_address || "chưa có IP"}</span>
                      <span className="lan-actions">
                        <button type="button" className="btn-primary btn-small" disabled={on} onClick={() => runLanAction(device, "power_on")}>{lang === "en" ? "On" : "Bật"}</button>
                        <button type="button" className="btn-secondary btn-small" disabled={!on} onClick={() => runLanAction(device, "power_off")}>{lang === "en" ? "Off" : "Tắt"}</button>
                        <button type="button" className="btn-danger btn-small" onClick={() => removeLan(device)}>{lang === "en" ? "Remove" : "Xoá"}</button>
                      </span>
                    </li>
                  );
                })}
              </ul>
              <p id="lan-result" className="result-line" role="status">{lanResult}</p>

              <div className="plugin-toolbar">
                <label className="form-field" style={{ margin: 0 }}>{lang === "en" ? "Find device" : "Tìm thiết bị"}
                  <input id="lan-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="vd: TV, phòng khách, đèn…" />
                </label>
                <label className="form-field" style={{ margin: 0 }}>{lang === "en" ? "Room" : "Phòng"}
                  <GlassSelect id="lan-room-filter" value={room} onChange={setRoom} options={[
                    { value: "all", label: lang === "en" ? "All rooms" : "Tất cả các phòng" },
                    ...rooms.map((r) => ({ value: r, label: r })),
                  ]} />
                </label>
              </div>
              <div className="btn-row">
                <button type="button" className="btn-secondary btn-small" onClick={async () => {
                  if (demoLan) { setLanResult(lang === "en" ? "Discovery needs a bridge in your home LAN." : "Cần bridge chạy trong Wi-Fi nhà để dò thiết bị thật."); return; }
                  try { const res = await discoverLanDevices(); setLanResult(`${res.bridge_status} — ${res.detail || ""}`); await loadLan(); }
                  catch { setLanResult(lang === "en" ? "Discovery needs a bridge in your home LAN." : "Chưa dò được: cần bridge trong LAN."); }
                }}>{lang === "en" ? "Discover" : "Dò thiết bị"}</button>
              </div>
              <h3>{lang === "en" ? "Register a device" : "Đăng ký thiết bị mới"}</h3>
              <form id="lan-form" onSubmit={async (e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                const payload = Object.fromEntries(fd.entries());
                if (demoLan) {
                  const next = [...devices, { ...payload, id: `demo-lan-${Date.now()}`, status: "unknown", power_state: "off" } as unknown as LanDevice];
                  setDevices(next); saveDemoLanDevices(next); e.currentTarget.reset();
                  return;
                }
                try { await createLanDevice(payload); e.currentTarget.reset(); await loadLan(); }
                catch { setLanResult(lang === "en" ? "Registration failed — Hub unreachable." : "Đăng ký thất bại — Hub chưa chạy?"); }
              }}>
                <label className="form-field">{lang === "en" ? "Name" : "Tên thiết bị"}
                  <input id="lan-name" name="name" required placeholder="vd: TV phòng khách" /></label>
                <label className="form-field">{lang === "en" ? "Type" : "Loại"}
                  <GlassSelect id="lan-type" name="device_type" options={[
                    { value: "tv", label: "TV" }, { value: "speaker", label: "Loa" },
                    { value: "light", label: "Đèn" }, { value: "ac", label: "Điều hoà" },
                    { value: "camera", label: "Camera" }, { value: "robot_vacuum", label: "Robot hút bụi" },
                    { value: "other", label: lang === "en" ? "Other" : "Khác" },
                  ]} /></label>
                <label className="form-field">IP
                  <input id="lan-ip" name="ip_address" placeholder="vd: 192.168.1.50" /></label>
                <label className="form-field">{lang === "en" ? "Protocol" : "Giao thức"}
                  <GlassSelect id="lan-protocol" name="protocol" options={[
                    { value: "http_api", label: "HTTP API" }, { value: "dlna", label: "DLNA / Cast" },
                    { value: "mqtt", label: "MQTT" }, { value: "home_assistant", label: "Home Assistant" },
                    { value: "ir_blaster", label: "IR blaster" }, { value: "manual", label: "Manual" },
                  ]} /></label>
                <label className="form-field">{lang === "en" ? "Room" : "Phòng"}
                  <input id="lan-room" name="room" placeholder="vd: Phòng khách" /></label>
                <button type="submit" className="btn-primary">{lang === "en" ? "Add device" : "Đăng ký thiết bị"}</button>
              </form>
            </section>
          )}

          {detail === "schedules" && (
            <section className="card" id="schedules">
              <div className="card-head">
                <div className="card-head-text">
                  <h2><ClockIcon size={18} />{t("skill.schedules")}</h2>
                  <p className="card-sub">{t("skill.schedules.sub")}</p>
                </div>
                <div className="card-actions">
                  <button type="button" className="btn-secondary btn-small" onClick={loadSchedules}>
                    <RefreshIcon size={16} /><span>{lang === "en" ? "Reload" : "Tải lại"}</span>
                  </button>
                </div>
              </div>
              <ul className="device-grid" id="schedule-list" style={{ gridTemplateColumns: "1fr" }}>
                {schedules.length === 0 ? (
                  <li>{lang === "en" ? "No schedules yet." : "Chưa có lịch nào."}</li>
                ) : schedules.map((s) => (
                  <li key={s.id} className="mini-row">
                    <span>{s.title} · {s.run_at || `${s.time_of_day ?? "?"}${s.repeat_daily ? " (mỗi ngày)" : ""}`}</span>
                    <button type="button" className="btn-danger btn-small" onClick={() => removeSchedule(s)}>{lang === "en" ? "Delete" : "Xoá"}</button>
                  </li>
                ))}
              </ul>
              <p id="schedule-result" className="result-line" role="status">{scheduleResult}</p>
              <form id="schedule-form" onSubmit={async (e) => {
                e.preventDefault();
                if (!uuid) { setScheduleResult(lang === "en" ? "Bot not ready." : "Chọn robot trước đã."); return; }
                const fd = new FormData(e.currentTarget);
                const payload: Record<string, unknown> = {
                  title: String(fd.get("title") || "").trim(),
                  kind: fd.get("kind"),
                  action: fd.get("action"),
                  enabled: true,
                  repeat_daily: false,
                };
                if (scheduleMode === "daily") {
                  payload.time_of_day = fd.get("time_of_day");
                  payload.repeat_daily = true;
                } else {
                  payload.run_at = fd.get("run_at");
                }
                if (demoSched) {
                  const next = [...schedules, { ...payload, id: `demo-${Date.now()}`, uuid } as unknown as Schedule];
                  setSchedules(next); saveDemoSchedules(uuid, next); e.currentTarget.reset();
                  return;
                }
                try { await createSchedule(uuid, payload); e.currentTarget.reset(); await loadSchedules(); }
                catch { setScheduleResult(lang === "en" ? "Could not save — Hub unreachable." : "Đặt lịch thất bại — Hub chưa chạy?"); }
              }}>
                <label className="form-field">{lang === "en" ? "Title" : "Tên lịch"}
                  <input id="schedule-title" name="title" required placeholder="vd: Dậy đi học / Nhắc uống nước" /></label>
                <label className="form-field">{lang === "en" ? "Kind" : "Loại"}
                <GlassSelect id="schedule-kind" name="kind" options={[
                  { value: "alarm", label: lang === "en" ? "Alarm" : "Báo thức" },
                  { value: "timer", label: lang === "en" ? "Timer" : "Hẹn giờ" },
                  { value: "reminder", label: lang === "en" ? "Reminder" : "Nhắc việc" },
                  { value: "music", label: lang === "en" ? "Music" : "Phát nhạc" },
                ]} /></label>
                <label className="form-field">{lang === "en" ? "Action" : "Hành động khi tới giờ"}
                <GlassSelect id="schedule-action" name="action" options={[
                  { value: "beep", label: "Beep" },
                  { value: "speak", label: "Speak" },
                  { value: "play_music", label: "Music" },
                ]} /></label>
                <label className="form-field">{lang === "en" ? "Mode" : "Kiểu lịch"}
                  <GlassSelect id="schedule-mode" value={scheduleMode} onChange={setScheduleMode} options={[
                    { value: "once", label: lang === "en" ? "Once" : "Một lần" },
                    { value: "daily", label: lang === "en" ? "Daily" : "Hàng ngày" },
                  ]} /></label>
                {scheduleMode === "once" ? (
                  <label className="form-field">{lang === "en" ? "Date & time" : "Ngày giờ"}
                    <DateTimeField id="schedule-datetime" name="run_at" mode="datetime" lang={lang} /></label>
                ) : (
                  <label className="form-field">{lang === "en" ? "Time" : "Giờ chạy"}
                    <DateTimeField id="schedule-time" name="time_of_day" mode="time" lang={lang} /></label>
                )}
                <button type="submit" className="btn-primary">{lang === "en" ? "Add schedule" : "Đặt lịch"}</button>
              </form>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
