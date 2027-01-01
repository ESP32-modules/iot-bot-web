# Backlog — `plugin-bot` (PWA React)

> Nguồn chuẩn: `documents/docs/02-wifi.md`, `documents/architectures/03-wifi-softap-portal.md`, `documents/docs/12-project-structure.md`, `documents/docs/17-system-repo-management.md`. Đọc file này trước khi code; xong một mục thì tick ở đây và cập nhật `PLAN.md`.

## Luồng Wi-Fi mới (đã chốt ý tưởng, chưa code)

```text
Bot vào AP mode (IoT-Bot-XXXX)
  → Phone join AP → captive portal / PWA đã cài offline mở trang chọn Wi-Fi
  → Chọn SSID + mật khẩu → bot lưu NVS, thử AP+STA, tắt AP khi online
  → Trong plugin-bot: thêm màn hình "Đổi Wi-Fi / Mạng đã lưu" + nút Add to Home Screen
     để lần sau mở một chạm là dùng lại
```

Ranh giới: khi phone đang nối AP robot **không có Internet** → `plugin-bot` trên GitHub Pages **không tải được** nếu chưa cài PWA; trang cấu hình mặc định phải do **firmware** phục vụ tại `192.168.4.1`. `plugin-bot` chỉ quản lý đổi Wi-Fi từ xa qua `cloud-hub` khi bot đang online.

## Việc cần làm

- [ ] **PWA offline shell**: cache đủ `index.html` + JS/CSS build (Vite hash) để mở được khi không có Internet; bump `CACHE_VERSION` trong `public/sw.js`; kiểm tra Add to Home Screen trên iOS/Android.
- [ ] **Màn hình Wi-Fi setup / Đổi Wi-Fi**: card riêng trong `HealthView` (hoặc tab riêng nếu vượt quá 3 tab), hiện danh sách SSID đã lưu/đang nối, hướng dẫn vào SoftAP `IoT-Bot-XXXX` + QR tới `192.168.4.1`, nút gửi lệnh `set_wifi` qua Hub (khi online).
- [ ] **Nút trên màn hình chính khi offline**: `PetView.petIdentityText` hiện `onConnectWifi` chỉ `activateTab("suc-khoe")` — đổi thành mở thẳng Wi-Fi setup card; đổi `#wifi-help` từ "shortcut" sang Wi-Fi + shortcut rõ ràng.
- [ ] **Hub API**: bổ sung `setWifi(uuid, ssid, pass)` / desired-state trong `src/lib/hub-api.ts` khớp endpoint mới của `cloud-hub`.
- [ ] **i18n VI/EN**: thêm mọi key mới vào `src/lib/i18n.ts`, không hardcode text.
- [ ] **Build + verify**: `npm run build` xanh; render 393×852 + desktop; mọi theme; không emoji chrome, `.card-head`, Lucide SVG.
- [ ] **Commit + push** lên `ESP32-modules/plugin-bot` (remote hiện đã đúng).

## Đang có sẵn (không làm lại)

- React 19 + Vite + TS + Three.js 3D bot, 3 tab `be-cung` / `suc-khoe` / `ky-nang`, i18n VI/EN, 4 theme Liquid Glass, OTA assign theo UUID, Add to Home Screen, tìm thiết bị qua Hub.
