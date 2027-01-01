# Backlog — `cloud-hub` (FastAPI lõi)

> Nguồn chuẩn: `documents/architectures/04`–`11`, `documents/docs/12`, `17`; rule `cloud-hub-structure.mdc`. Hub là **"não" + nguồn desired state**, DeepSeek key chỉ nằm ở `.env` server. Xong mục nào tick ở đây + cập nhật `PLAN.md`/`STRUCTURE.md`.

## Đang có sẵn

- FastAPI theo domain (`app/domains/<name>/`: router → service → repository → dependencies), create_app factory, health/heartbeat/devices, plugin manager theo workspace + location_detail, OTA domain (hiện đã tách bản standalone sang `firmware-ota-uuid`), LAN bridge, chat, pytest + Ruff.

## Việc cần làm

- [ ] **Contract Wi-Fi từ xa**: endpoint `set_wifi` theo UUID (gửi SSID/mật khẩu qua desired-state ở heartbeat, không log password), phối hợp với `plugin-bot` và `esp32-firmware`.
- [ ] **Điều phối OTA với `firmware-ota-uuid`**: làm rõ Hub giữ OTA domain hay uỷ quyền sang service tách riêng; đồng nhất contract `update-info`/`update`/`manifest` (kèm `force`), desired vs actual, canary đúng 1 UUID.
- [ ] **DeepSeek + memory + STT/TTS + face**: hoàn thiện theo bước 05–07, key chỉ ở `.env`, fallback khi hết quota.
- [ ] **Assistant tools**: search/alarm/music/move; báo thức chạy offline trên RTC của bot, Hub chỉ sync lịch.
- [ ] **Plugin catalog**: giữ `cloud-hub` là nguồn sự thật catalog, `plugin-bot` chỉ hiển thị/điều khiển; desired-state cài/bật lưu theo UUID.
- [ ] **Bảo mật & vận hành**: hash `device_token` trong DB, backup DB + `.env`, migration SQLite→Postgres khi lên production, CI `pytest` + `ruff`.

## Gate

- [ ] Admin/PWA thấy robot online/pin/fw/protocol đúng heartbeat; gán OTA 1 UUID → bot nhận → rollback nếu lỗi.
- [ ] Đổi Wi-Fi qua Hub thành công, sai mật khẩu không làm mất AP cứu hộ.
