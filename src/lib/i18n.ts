import type { Lang, Theme, TabId, Mood } from "./types";

export const DICT: Record<Lang, Record<string, string>> = {
  vi: {
    "tab.be": "Bé cưng", "tab.health": "Sức khỏe", "tab.skills": "Kỹ năng",
    "pet.idle": "Đang chờ lệnh",
    "back": "Kỹ năng",
    "battery": "Pin", "storage": "Thẻ nhớ (microSD)",
    "update": "Cập nhật bé cưng", "update.checking": "Đang kiểm tra bản mới…",
    "update.now": "Cập nhật ngay",
    "shortcut": "Thêm shortcut ra màn hình", "shortcut.title": "Đưa bé lên màn hình",
    "shortcut.desc": "Bé đã nối Wi-Fi — thêm shortcut để lần sau chỉ chạm một cái là mở ngay.",
    "skill": "Kỹ năng của bé",
    "skill.chat": "Nói chuyện & trả lời bằng AI",
    "skill.chat.sub": "Trò chuyện tự nhiên bằng giọng nói",
    "skill.chat.body": "Bấm micro trên tab Bé cưng rồi cứ nói chuyện tự nhiên. Bé lắng nghe, hiểu và trả lời bằng giọng nói — không cần bấm lệnh.",
    "skill.devices": "Điều khiển thiết bị trong nhà",
    "skill.devices.sub": "TV, loa, đèn, điều hoà…",
    "skill.schedules": "Báo thức & hẹn giờ",
    "skill.schedules.sub": "Bé tự reo đúng giờ, kể cả khi mất Wi-Fi",
    "skill.emotions": "Biểu cảm theo cuộc trò chuyện",
    "skill.emotions.sub": "Mắt, miệng và màu sắc theo tâm trạng",
    "skill.emotions.body": "Bé bộc lộ cảm xúc ngay trên mặt: lắng nghe, suy nghĩ, vui vẻ, nói chuyện, pin yếu hay đang sạc — mọi thứ diễn ra tự động khi bạn nói với bé.",
    "skill.music": "Phát nhạc & kể chuyện",
    "skill.music.sub": "Nhạc nền và chuyện kể bằng giọng bé",
    "skill.music.body": "Cứ nói với bé \"kể chuyện\" hay \"mở nhạc\" là bé tự làm. Bé phát nhạc và kể chuyện trực tiếp bằng loa của mình.",
    "skill.memory": "Ghi nhớ & tự học từ hội thoại",
    "skill.memory.sub": "Bé nhớ tên, sở thích và thói quen của bạn",
    "skill.memory.body": "Bé tự học từ những gì bạn nói hằng ngày và lưu trong bộ nhớ của mình. Không cần dạy bằng form — cứ trò chuyện tự nhiên, bé sẽ nhớ dần.",
    "status.offline": "Offline", "status.wifi": "Đã kết nối Wi-Fi",
    "wifi.connect": "Kết nối Wi-Fi",
    "conn.wifi": "Đã kết nối Wi-Fi", "conn.offline": "Kết nối Wi-Fi",

    "health.title": "Sức khỏe của bé",
    "health.waiting": "Chưa thấy bé — chờ bé lên Wi-Fi nhé.",
    "health.update.scheduled": "Đã lên lịch bản {version} — bé đang dùng bản {current}.",
    "health.update.available": "Có bản mới {version}! Bé đang dùng bản {current}.",
    "health.update.latest": "Bé đang dùng bản mới nhất ({current}).",
    "find.title": "Tìm & kết nối bé", "find.sub": "Tìm bé trên Wi-Fi nhà và kết nối.",
    "find.action": "Tìm", "find.busy": "Đang tìm…",
    "find.busy.title": "Đang tìm bé…", "find.busy.sub": "Đang dò trên Wi-Fi nhà…",
    "find.found": "Đã tìm thấy bé và kết nối.", "find.none": "Chưa thấy bé — bấm lại để thử lại.",
    "update.scheduled": "Đã lên lịch", "update.sending": "Đang gửi…",

    "skills.hint": "Chạm một kỹ năng để điều khiển.",
    "lan.bridge.ok": "Bridge: đã nối Hub.",
    "lan.bridge.preview": "Bridge: chế độ xem thử — lệnh được mô phỏng trên trình duyệt này.",
    "lan.sub": "Chọn thiết bị để bật / tắt.", "lan.reload": "Tải lại",
    "lan.empty": "Chưa có thiết bị nào.", "lan.on": "Bật", "lan.off": "Tắt", "lan.remove": "Xoá",
    "lan.confirm.remove": "Xoá thiết bị “{name}” khỏi danh sách nhà?",
    "lan.preview.action": "Xem thử: đã {action} {name}.",
    "lan.cmd.fail": "Chưa gửi được lệnh — Hub chưa chạy.",
    "lan.remove.fail": "Xoá thất bại — Hub chưa chạy?",
    "lan.find": "Tìm thiết bị", "lan.room": "Phòng", "lan.all.rooms": "Tất cả các phòng",
    "lan.discover": "Dò thiết bị", "lan.discover.fail": "Cần bridge chạy trong Wi-Fi nhà để dò thiết bị thật.",
    "lan.register": "Đăng ký thiết bị mới", "lan.register.fail": "Đăng ký thất bại — Hub chưa chạy?",
    "lan.name": "Tên thiết bị", "lan.type": "Loại", "lan.other": "Khác", "lan.protocol": "Giao thức",
    "lan.add": "Đăng ký thiết bị",
    "sched.empty": "Chưa có lịch nào.", "sched.delete": "Xoá",
    "sched.delete.fail": "Xoá lịch thất bại — Hub chưa chạy?",
    "sched.not.ready": "Chọn robot trước đã.",
    "sched.save.fail": "Đặt lịch thất bại — Hub chưa chạy?",
    "sched.title": "Tên lịch", "sched.kind": "Loại", "sched.action": "Hành động khi tới giờ",
    "sched.mode": "Kiểu lịch", "sched.once": "Một lần", "sched.daily": "Hàng ngày",
    "sched.datetime": "Ngày giờ", "sched.time": "Giờ chạy", "sched.add": "Đặt lịch",
    "sched.alarm": "Báo thức", "sched.timer": "Hẹn giờ", "sched.reminder": "Nhắc việc", "sched.music": "Phát nhạc",
    "time.hour": "Giờ", "time.minute": "Phút", "time.done": "Xong",
    "ph.search": "vd: TV, phòng khách, đèn", "ph.lan.name": "vd: TV phòng khách",
    "ph.ip": "vd: 192.168.1.50", "ph.room": "vd: Phòng khách",
    "ph.sched.title": "vd: Dậy đi học / Nhắc uống nước",
  },
  en: {
    "tab.be": "Pet", "tab.health": "Health", "tab.skills": "Skills",
    "pet.idle": "Standing by",
    "back": "Skills",
    "battery": "Battery", "storage": "microSD storage",
    "update": "Update firmware", "update.checking": "Checking for updates…",
    "update.now": "Update now",
    "shortcut": "Add to Home Screen", "shortcut.title": "Add to Home Screen",
    "shortcut.desc": "Your bot is online — add a shortcut to open it with one tap.",
    "skill": "Bot's skills",
    "skill.chat": "Talk & reply with AI",
    "skill.chat.sub": "Natural voice conversation",
    "skill.chat.body": "Tap the mic on the Pet tab and just talk. Your bot listens, understands and replies out loud — no command buttons needed.",
    "skill.devices": "Control home devices",
    "skill.devices.sub": "TV, speaker, lights, AC…",
    "skill.schedules": "Alarms & timers",
    "skill.schedules.sub": "Rings on time, even offline",
    "skill.emotions": "Expressions that follow the chat",
    "skill.emotions.sub": "Eyes, mouth and mood colors",
    "skill.emotions.body": "Your bot shows how it feels right on its face: listening, thinking, happy, speaking, low battery or charging — all automatic while you talk.",
    "skill.music": "Music & storytelling",
    "skill.music.sub": "Play tunes and tell stories",
    "skill.music.body": "Just ask your bot to tell a story or play music — it does it aloud through its own speaker.",
    "skill.memory": "Remember & learn from conversation",
    "skill.memory.sub": "Remembers your name, tastes and habits",
    "skill.memory.body": "Your bot learns from everyday conversations and keeps what it learns in its own memory. No forms to fill in — just talk naturally.",
    "status.offline": "Offline", "status.wifi": "Wi-Fi connected",
    "wifi.connect": "Connect Wi-Fi",
    "conn.wifi": "Wi-Fi connected", "conn.offline": "Connect Wi-Fi",

    "health.title": "Your bot's health",
    "health.waiting": "Waiting for your bot to connect…",
    "health.update.scheduled": "Update {version} scheduled — currently {current}.",
    "health.update.available": "Version {version} is available — currently {current}.",
    "health.update.latest": "Running the latest version ({current}).",
    "find.title": "Find & connect device", "find.sub": "Search the home network for your bot.",
    "find.action": "Find", "find.busy": "Finding…",
    "find.busy.title": "Finding your bot…", "find.busy.sub": "Searching the home network…",
    "find.found": "Bot found and connected.", "find.none": "No bot found — tap again to retry.",
    "update.scheduled": "Update scheduled", "update.sending": "Sending…",

    "skills.hint": "Tap a skill to open its controls.",
    "lan.bridge.ok": "Bridge: connected to Hub.",
    "lan.bridge.preview": "Bridge: preview mode — commands are simulated in this browser.",
    "lan.sub": "Choose a device to turn on or off.", "lan.reload": "Reload",
    "lan.empty": "No devices yet.", "lan.on": "On", "lan.off": "Off", "lan.remove": "Remove",
    "lan.confirm.remove": "Remove “{name}”?",
    "lan.preview.action": "Preview: {action} {name}.",
    "lan.cmd.fail": "Could not send command — Hub unreachable.",
    "lan.remove.fail": "Could not remove — Hub unreachable.",
    "lan.find": "Find device", "lan.room": "Room", "lan.all.rooms": "All rooms",
    "lan.discover": "Discover", "lan.discover.fail": "Discovery needs a bridge in your home LAN.",
    "lan.register": "Register a device", "lan.register.fail": "Registration failed — Hub unreachable.",
    "lan.name": "Name", "lan.type": "Type", "lan.other": "Other", "lan.protocol": "Protocol",
    "lan.add": "Add device",
    "sched.empty": "No schedules yet.", "sched.delete": "Delete",
    "sched.delete.fail": "Could not delete — Hub unreachable.",
    "sched.not.ready": "Bot not ready.",
    "sched.save.fail": "Could not save — Hub unreachable.",
    "sched.title": "Title", "sched.kind": "Kind", "sched.action": "Action",
    "sched.mode": "Mode", "sched.once": "Once", "sched.daily": "Daily",
    "sched.datetime": "Date & time", "sched.time": "Time", "sched.add": "Add schedule",
    "sched.alarm": "Alarm", "sched.timer": "Timer", "sched.reminder": "Reminder", "sched.music": "Music",
    "time.hour": "Hour", "time.minute": "Minute", "time.done": "Done",
    "ph.search": "e.g. TV, living room, lamp", "ph.lan.name": "e.g. Living room TV",
    "ph.ip": "e.g. 192.168.1.50", "ph.room": "e.g. Living room",
    "ph.sched.title": "e.g. Wake up / Drink water",
  },
};

export const MOOD_LABELS: Record<Mood, string> = {
  idle: "Đang chờ lệnh", happy: "Đang chờ lệnh", full: "Đầy năng lượng",
  low: "Pin yếu", empty: "Hết pin", charging: "Đang sạc",
  think: "Em đang nghĩ…", listen: "Em đang lắng nghe…", speak: "Đang nói…",
  schedule: "Đã đặt lịch", update: "Đang cập nhật",
  sleep: "Đang ngủ", offline: "Đang chờ nối Wi-Fi",
};

export const MOOD_LABELS_EN: Record<Mood, string> = {
  idle: "Standing by", happy: "Standing by", full: "Full of energy",
  low: "Low battery", empty: "Battery empty", charging: "Charging",
  think: "Thinking…", listen: "Listening…", speak: "Speaking…",
  schedule: "Scheduled", update: "Updating",
  sleep: "Sleeping", offline: "Waiting for Wi-Fi",
};

export const THEMES: Theme[] = ["ios26", "dark", "light", "midnight"];
export const THEME_SWATCH: Record<Theme, string> = {
  ios26: "#0a84ff", dark: "#4c8dff", light: "#6cb4ff", midnight: "#05070f",
};
export const TAB_ORDER: TabId[] = ["be-cung", "suc-khoe", "ky-nang"];

export function readLang(): Lang {
  try {
    const saved = localStorage.getItem("iotBotLang");
    if (saved === "vi" || saved === "en") return saved;
  } catch { /* ignore */ }
  return "vi";
}

export function readTheme(): Theme {
  try {
    const saved = localStorage.getItem("iotBotTheme") as Theme | null;
    if (saved && THEMES.includes(saved)) return saved;
  } catch { /* ignore */ }
  return "ios26";
}

export function translate(lang: Lang, key: string, vars?: Record<string, string>): string {
  let text = DICT[lang]?.[key] ?? DICT.vi[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) text = text.split(`{${k}}`).join(v);
  }
  return text;
}
