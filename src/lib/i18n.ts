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

export function translate(lang: Lang, key: string): string {
  return DICT[lang]?.[key] ?? DICT.vi[key] ?? key;
}
