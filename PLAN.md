# PLAN — iot-bot-web

## 0. Base hiện tại (đã có)
- [x] Cấu trúc theo `STRUCTURE.md`: `index.html` + `css/tokens|base|components.css` + `js/main.js` (lib `hub-api.js`, features `devices.js`/`ota.js`): đọc danh sách thiết bị từ Hub, hiện UUID/version/pin/trạng thái
- [x] Form gán OTA: chọn 1 UUID → nhập version → gọi `POST /api/v1/devices/{uuid}/update` của cloud-hub
- [x] PWA tối thiểu: `manifest.webmanifest` + `sw.js` (chỉ cache app-shell, không cache dữ liệu riêng tư)
- [x] Cấu hình Hub bằng `localStorage.hubApiBase` (mặc định `http://127.0.0.1:8000`); Hub offline thì hiện trạng thái rõ ràng
- [x] Preview GitHub Pages: https://esp32-modules.github.io/iot-bot-web/ — Hub chưa nối được thì hiện dữ liệu demo có nhãn rõ ràng, không giả dữ liệu thật
- [x] Lệnh robot: chọn robot → xếp hàng `beep`/`reboot`/`stop_motion`/`sync_time`/`get_status` qua Hub, nhận ở heartbeat kế tiếp; huỷ OTA đã gán
- [x] Thiết bị LAN (TV/loa/đèn/AC/camera): đăng ký tên/IP/MAC/giao thức/phòng qua Hub, lệnh `ping`/`power_on`/`power_off` vào hàng đợi cho bridge
- [x] Tự học / bộ nhớ: robot nhớ fact theo từng người (dạy trực tiếp + trích xuất từ câu nói), xem/quên fact; robot báo dung lượng local storage (NVS/flash) qua heartbeat
- [x] Đặt lịch: báo thức/hẹn giờ/nhắc việc/phát nhạc một lần hoặc hàng ngày, lưu ở Hub và đồng bộ xuống robot (robot reo bằng RTC khi mất mạng)
- [ ] Bridge thật trong LAN: agent trong nhà gọi đúng giao thức từng hãng; dò mDNS/SSDP/ARP chỉ chạy từ bridge — web/cloud không quét được Wi-Fi nhà

## 1. Admin Web cho dev — bước 04/10/11
- Chi tiết từng robot: heartbeat gần nhất, lịch sử lệnh, trạng thái `ota_success`/`ota_rollback`
- Enroll/debug: xem embedding face đã lưu (ẩn token), test gửi lệnh cấu hình
- Rollout theo đợt: chọn nhiều UUID, huỷ lệnh đã gán
- Gate: từ web update được đúng 1 con trong 10 con và thấy trạng thái về sau heartbeat

## 2. PWA phụ huynh — bước 11
- Chỉ thấy robot của nhà mình (quan hệ phụ huynh–robot do Hub quản)
- Đặt alarm/nhạc, xem pin, hướng dẫn đổi Wi-Fi (SoftAP vẫn ở firmware, web chỉ hướng dẫn + trạng thái)
- Gate: phụ huynh không thấy UUID/token/API key nào, không gửi được lệnh OTA

## 3. Bảo mật / riêng tư
- Không lưu device_token hay DeepSeek key ở web (kể cả localStorage)
- Không cache nội dung chat/ảnh camera trong service worker
- Mọi lệnh ghi đều qua Hub có xác thực; web tĩnh chỉ là giao diện

## Quy tắc cứng
- Đổi Wi-Fi lần đầu **không** qua web này — qua SoftAP portal trong firmware (`192.168.4.1`)
- Contract API bám theo cloud-hub; sửa contract thì sửa cả 2 repo + docs ở project-plan trước
