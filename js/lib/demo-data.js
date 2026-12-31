// Demo data for GitHub Pages preview so reviewers see the layout before a
// real cloud-hub is reachable. Labelled in UI; never presented as live.

export const DEMO_DEVICES = [
  { name: "Bot của An", uuid: "demo-bot-001", workspace_id: "nha-cua-an", workspace_name: "Nhà của An", location_detail: "Phòng ngủ của An — bàn học, cạnh cửa sổ", fw_version: "0.1.0", battery_pct: 88, last_seen: "vừa xong", target_version: null, storage_total_bytes: 16777216, storage_used_bytes: 5242880, storage_item_count: 37 },
  { name: "Bot phòng khách", uuid: "demo-bot-002", workspace_id: "nha-cua-an", workspace_name: "Nhà của An", location_detail: "Phòng khách — kệ TV, tầng dưới", fw_version: "0.1.0", battery_pct: 34, last_seen: "vừa xong", target_version: "0.2.0", storage_total_bytes: 16777216, storage_used_bytes: 12582912, storage_item_count: 112 },
];

// Mirrors cloud-hub app/domains/plugins/catalog.py for the Pages demo.
export const DEMO_PLUGIN_CATALOG = [
  { plugin_id: "face-recognition", name: "Nhận diện khuôn mặt", icon: "👤", description: "Robot nhận ra người quen, chào đúng tên và không nhầm người lạ.", category: "Cảm nhận", version: "0.3.0", size_bytes: 1900000, requires: [], permissions: ["camera"], settings_schema: [] },
  { plugin_id: "voice-assistant", name: "Trò chuyện bằng giọng nói", icon: "🎙️", description: "Có sẵn trên robot: nghe – hiểu – trả lời bằng giọng nói qua Cloud Hub và DeepSeek.", category: "Giao tiếp", version: "0.4.0", size_bytes: 2400000, requires: [], kind: "core", default_enabled: true, removable: false, permissions: ["microphone", "speaker"], settings_schema: [{ key: "language", label: "Ngôn ngữ chính", type: "select", options: ["vi-VN", "en-US"] }] },
  { plugin_id: "music-player", name: "Phát nhạc & kể chuyện", icon: "🎵", description: "Phát nhạc đã lưu trên thẻ SD và đọc truyện trước khi ngủ.", category: "Giải trí", version: "0.2.1", size_bytes: 1200000, requires: [], permissions: ["speaker", "sdcard"], settings_schema: [{ key: "volume", label: "Âm lượng mặc định (%)", type: "number" }, { key: "bedtime_mode", label: "Chế độ giờ ngủ", type: "select", options: ["off", "on"] }] },
  { plugin_id: "study-helper", name: "Gia sư học tập", icon: "📚", description: "Hỏi bài, đọc chính tả và nhắc làm bài tập theo lịch.", category: "Học tập", version: "0.2.0", size_bytes: 900000, requires: ["voice-assistant"], permissions: ["microphone", "speaker"], settings_schema: [{ key: "grade", label: "Khối lớp", type: "select", options: ["1", "2", "3", "4", "5"] }] },
  { plugin_id: "camera-guard", name: "Camera canh nhà", icon: "📷", description: "Thuộc Điều khiển nhà thông minh: dùng camera robot + thiết bị trong nhà để chụp ảnh khi phát hiện chuyển động lạ rồi báo về Hub.", category: "Nhà thông minh", version: "0.2.0", size_bytes: 1600000, requires: ["smart-home"], permissions: ["camera", "sdcard", "network-lan"], settings_schema: [{ key: "sensitivity", label: "Độ nhạy chuyển động", type: "select", options: ["low", "medium", "high"] }] },
  { plugin_id: "smart-home", name: "Điều khiển nhà thông minh", icon: "🏠", description: "Có sẵn trên robot: bật/tắt TV, loa, đèn và xem camera qua bridge Hub trong LAN. Camera canh nhà là plugin tuỳ chọn thuộc mục này.", category: "Nhà thông minh", version: "0.1.5", size_bytes: 700000, requires: [], kind: "core", default_enabled: true, removable: false, permissions: ["network-lan", "camera"], settings_schema: [] },
  { plugin_id: "kids-stories", name: "Kể chuyện cho bé", icon: "📖", description: "Kho truyện ngắn đọc bằng giọng robot, chọn theo độ tuổi.", category: "Giải trí", version: "0.1.2", size_bytes: 3100000, requires: ["music-player"], permissions: ["speaker", "sdcard"], settings_schema: [{ key: "age_group", label: "Nhóm tuổi", type: "select", options: ["3-5", "6-8", "9-12"] }] },
  { plugin_id: "emotion-faces", name: "Biểu cảm khuôn mặt", icon: "😊", description: "Màn hình robot đổi biểu cảm theo cảm xúc cuộc trò chuyện.", category: "Giao tiếp", version: "0.3.1", size_bytes: 450000, requires: [], permissions: ["display"], settings_schema: [] },
  { plugin_id: "offline-schedules", name: "Báo thức khi mất Wi-Fi", icon: "⏰", description: "Có sẵn trên robot: báo thức/hẹn giờ lưu trên robot, reo đúng giờ kể cả khi Hub mất.", category: "Học tập", version: "0.2.2", size_bytes: 300000, requires: [], kind: "core", default_enabled: true, removable: false, permissions: ["rtc", "speaker"], settings_schema: [] },
];

export const DEMO_LAN_DEVICES = [
  {
    id: "demo-tv-1", name: "TV living room", device_type: "tv",
    ip_address: "192.168.1.50", protocol: "http_api", room: "Living room",
    status: "unknown", power_state: "off", note: "Demo - no real bridge yet",
  },
  {
    id: "demo-spk-1", name: "Bedroom speaker", device_type: "speaker",
    ip_address: "192.168.1.63", protocol: "dlna", room: "Bedroom",
    status: "unknown", power_state: "on", note: "Demo - no real bridge yet",
  },
  {
    id: "demo-light-1", name: "Đèn phòng ngủ", device_type: "light",
    ip_address: "192.168.1.71", protocol: "mqtt", room: "Phòng ngủ",
    status: "unknown", power_state: "off", note: "Demo - no real bridge yet",
  },
];
