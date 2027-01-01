# Backlog — `esp32-firmware`

> Nguồn chuẩn: `documents/architectures/02`, `03`, `08`, `09`, `10`; `documents/docs/02-wifi.md`, `14`, `17`; rules `esp32-firmware-structure.mdc`. Xong mục nào thì tick ở đây + cập nhật `PLAN.md` gate tương ứng.

## Ưu tiên 1 — Wi-Fi / SoftAP (bước 03)

- [ ] Implement `components/bot_wifi/src/bot_wifi.c` (hiện **chỉ stub** `TODO`): STA + SoftAP `IoT-Bot-XXXX` + WPA2 password in trên nhãn/màn hình, IP `192.168.4.1`.
- [ ] Captive portal: wildcard DNS → `192.168.4.1`, HTTP redirect captive-detect iOS/Android, **trang chọn SSID + mật khẩu** do firmware phục vụ (`www/` nhúng, HTTP local không HTTPS tự ký).
- [ ] Luồng "thử mà không tự khóa mình": lưu cấu hình cũ → pending → chạy AP+STA thử Wi-Fi mới → OK thì tắt AP + lưu NVS; fail thì restore backup + giữ AP báo lỗi.
- [ ] Màn hình setup: hiện tên AP + **mã QR tới `http://192.168.4.1`**, trạng thái connecting/online/setup/offline.
- [ ] Điều kiện mở AP: chưa có Wi-Fi NVS / giữ nút 5s / STA fail 3 lần; AP tự đóng sau ~10 phút không có client; không log mật khẩu.
- [ ] NVS: `wifi_ssid`, `wifi_pass`, `backend_url`, `device_uuid`, `device_token` (chỉ ghi lúc factory, không hardcode).
- [ ] Reconnect backoff + NTP sync trước TLS/WSS; lệnh `set_wifi` từ Hub (khi online) theo UUID.

## Ưu tiên 2 — các component còn stub

- [ ] Kiểm tra từng component `components/bot_*/src/*.c` xem cái nào còn stub; implement theo thứ tự `bot_identity` (02) → `bot_wifi` (03) → `bot_hub` (04) → motion/battery/display/OTA/storage.
- [ ] `bot_ota`: dual partition, verify SHA256 manifest từ `firmware-ota-uuid`, rollback nếu boot lỗi, chặn OTA khi pin thấp; khớp contract `version,url,sha256,force`.
- [ ] `bot_storage`: 64GB microSD, sync-queue append-only (segment 4MiB + CRC32, `event_id`=`boot_id`+`seq`, fsync), đẩy batch ≤100 event/256KB khi online.
- [ ] `bot_motion` + `bot_battery`: STOP → REVERSE → TURN khi ToF/bumper gần vật; khóa motor khi chat/sạc/OTA/pin yếu.

## Gate

- [ ] iPhone + Android thấy AP, tự mở hoặc vào `192.168.4.1`, đổi Wi-Fi đúng/sai mật khẩu đều xử lý được (video/test log).
- [ ] Build ESP-IDF xanh; không commit secret/token; update `PLAN.md` + `STRUCTURE.md`.
