# Backlog — `documents` (Docs & Dashboard)

> Repo này là **nguồn sự thật tài liệu**: sửa docs trước rồi mới sửa code ở repo sở hữu. Xong mục nào tick ở đây.

## Ưu tiên 1 — Đồng bộ tên repo & link sau rename

- [ ] Đổi remote local: `project-plan` → `documents`, `iot-bot-web` → `plugin-bot`; `cloud-hub` giữ nguyên, bổ sung `firmware-ota-uuid`.
- [ ] Thay toàn bộ `project-plan` → `documents` (33 chỗ trong `README.md`, `PLAN.md`, `docs/12`, `docs/17`, `architectures/*`, `dashboard/*`, `build_html.py`), `iot-bot-web` → `plugin-bot`; cập nhật Pages URL `https://esp32-modules.github.io/documents/`.
- [ ] Cập nhật bản đồ repo trong `docs/12-project-structure.md` và `docs/17-system-repo-management.md` theo 7 repo thật: `documents`, `esp32-firmware`, `cloud-hub`, `plugin-bot`, `firmware-ota-uuid`, `system-rules`, `admin-dashboard`. Bỏ nhận định "chưa tạo repo plugin riêng".
- [ ] Sửa link ảnh gãy: `assets/iot-bot-concept.png` → `iot-bot-concept.jpg`; `de47269f-4bad-4e31-897c-daa27da8b646.jpg` → `iot-bot-concept.jpg`.
- [ ] Thêm card/link tới `docs/17-system-repo-management.md` trong `dashboard/docs.html` và chạy `python dashboard/build_html.py`.

## Ưu tiên 2 — Chuẩn hoá luồng Wi-Fi mới

- [ ] Cập nhật `docs/02-wifi.md`, `architectures/03-wifi-softap-portal.md`, `docs/12`, `docs/17`: bot AP mode → captive portal firmware / PWA offline → chọn Wi-Fi → màn hình quản lý trong `plugin-bot` + Add to Home Screen.
- [ ] Ghi rõ ranh giới: khi nối AP robot, phone mất Internet nên `plugin-bot` trên Pages không tải được nếu chưa cài offline; mặc định phải có portal nhúng từ firmware.
- [ ] Cập nhật gate bước 03 + storyboard `docs/13`: thêm case đổi Wi-Fi từ `plugin-bot` qua Hub.

## Gate

- [ ] `python dashboard/build_html.py` xanh, 0 link nội bộ gãy.
- [ ] Dashboard render 393×852 + desktop, mọi theme, không duplicate heading/emoji chrome.
