# iot-bot-web — Quản lý Plugin cho robot (Plugin Manager)

Web quản lý plugin cho robot từ xa: chọn đúng con robot, rồi cài/gỡ/bật-tắt/cấu hình plugin cho con đó qua Cloud Hub. Đây là bản **base tĩnh** (HTML/CSS/JS thuần, không cần build)
để bám vào `cloud-hub` và các trang trong [`project-plan`](https://github.com/ESP32-modules/project-plan).

Bộ 4 repo: [`project-plan`](https://github.com/ESP32-modules/project-plan) (docs + task 00–11) ·
[`esp32-firmware`](https://github.com/ESP32-modules/esp32-firmware) ·
[`cloud-hub`](https://github.com/ESP32-modules/cloud-hub) · **`iot-bot-web` (repo này)**

## Sở hữu

- Admin Web của dev: xem đội robot (UUID, version, pin, online), enroll/debug, gửi lệnh
- PWA phụ huynh: xem trạng thái robot của nhà mình, đặt alarm/nhạc, hướng dẫn đổi Wi-Fi
- Gửi lệnh OTA/đổi cấu hình **qua `cloud-hub`** (web không gọi thẳng robot, không giữ API key)

## Không nằm ở đây

- **SoftAP captive portal** khi đổi Wi-Fi: chạy trực tiếp từ ESP32 (`192.168.4.1`), trong `esp32-firmware`
- DeepSeek/STT/TTS/face/memory: `cloud-hub`
- Tài liệu/task/gate: `project-plan`

## Preview trực tuyến

**GitHub Pages:** https://esp32-modules.github.io/iot-bot-web/

Khi Hub chưa nối được, trang hiện dữ liệu demo có nhãn "Preview demo". Nối Hub thật: chạy cloud-hub rồi dán địa chỉ vào mục Cài đặt kết nối Hub trên trang.

## Chạy thử base

```bash
# mở trực tiếp file index.html, hoặc phục vụ tĩnh:
python -m http.server 5500
```

Mặc định web gọi Hub ở `http://127.0.0.1:8000` — đổi bằng `localStorage.hubApiBase`.
Hub chưa chạy thì trang hiện trạng thái chưa nối được Hub, đó là bình thường chứ không phải lỗi trang.

## Trạng thái

Base skeleton theo `STRUCTURE.md` (không build): `css/tokens|base|components.css`, `js/lib/hub-api.js`, `js/features/{devices,ota}.js`, `js/main.js` điểm vào; ESLint/Stylelint config sẵn trong repo. Chức năng: danh sách thiết bị, chọn 1 UUID, gán version OTA (gọi API của cloud-hub), PWA tối thiểu.
Làm tiếp theo `PLAN.md`.
