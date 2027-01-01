# Backlog — `firmware-ota-uuid`

> Service OTA **đứng riêng**, tách từ `cloud-hub/app/domains/ota`, bổ sung `force` install. Public repo, không thay thế `cloud-hub`. Xong mục nào tick ở đây.

## Đang có sẵn

- `server/` FastAPI: `GET /api/v1/devices/{uuid}/update-info?current_version=`, `POST /api/v1/devices/{uuid}/update` (`force`), `DELETE /api/v1/devices/{uuid}/update`, `GET /api/v1/devices/{uuid}/manifest`; pytest.
- `client/esp32/bot_ota.{h,c}` component tham chiếu.

## Việc cần làm

- [ ] Chốt quan hệ với `cloud-hub`: service độc lập hay Hub uỷ quyền; đồng nhất contract `force_queued|queued|available|up_to_date|unknown`, `version,url,sha256,force`.
- [ ] Persistent storage (SQLite/DB thay in-memory) + backup, tránh mất lịch sử gán OTA khi restart.
- [ ] Kết nối release storage thật (GitHub Release `.bin` + SHA256) và xác thực chữ ký theo từng UUID.
- [ ] CI pytest + contract test với `esp32-firmware/components/bot_ota` và `plugin-bot` (`fetchUpdateInfo`/`assignOta`).

## Gate

- [ ] Gán/force/cancel update đúng 1 UUID; manifest trả đúng version + sha256; robot tải về flash slot trống, rollback nếu boot lỗi.
