# STRUCTURE — plan cấu trúc iot-bot-web (viết trước, code theo sau)

Nguồn best practice:
- Plain Vanilla Web (document theo mục đích, một file JS/CSS dùng chung, tách css/js/lib/assets): https://plainvanillaweb.com/pages/sites.html
- Plain Vanilla styling (tokens bằng CSS variables, tách reset/variables/global theo layer): https://plainvanillaweb.com/pages/styling.html
- Vanilla boilerplate không-build (file phẳng theo loại, đường dẫn tương đối chạy được trên file://, localhost và sub-path GitHub Pages): https://github.com/EiraCos-design/Vibe-Coding-Boilerplate

## Nguyên tắc
1. **Không build, không framework**: HTML tĩnh + ES modules + CSS thuần. Mở bằng file://, localhost hay sub-path đều chạy — mọi đường dẫn tương đối.
2. **Một mục đích cho mỗi tài liệu**: `index.html` là Admin Web; PWA phụ huynh thêm trang riêng khi làm (PLAN mục 2), không nhồi vào một file.
3. **HTML chứa nội dung thật trước khi JS chạy**: danh sách/trạng thái có sẵn trong markup; JS chỉ tăng cường (fetch dữ liệu Hub), không phải nguồn nội dung duy nhất.
4. **CSS tách 3 file theo vai trò**, nạp theo thứ tự bằng `<link>` (không @import): `tokens.css` (biến màu/space) → `base.css` (reset, layout, element chung) → `components.css` (card/form/button/list theo component).
5. **JS tách lib/feature**: `js/lib/` chứa helper dùng chung (hub-api gọi Hub, không DOM), `js/features/` chứa hành vi theo màn hình (devices list, ota form), `js/main.js` chỉ điểm vào (init + đăng ký service worker).
6. Lint: ESLint flat config (`eslint.config.js`, khuyến nghị + browser globals) và Stylelint cấu hình sẵn; chạy khi có Node. Service worker chỉ cache app-shell, tăng version cache mỗi lần deploy đổi file tĩnh, không bao giờ cache API/dữ liệu riêng tư.

## Cây thư mục đích
```text
iot-bot-web/
├── index.html                      # Admin Web (một tài liệu, một mục đích)
├── manifest.webmanifest
├── sw.js                           # cache app-shell, CACHE_VERSION tăng dần
├── eslint.config.js
├── .stylelintrc.json
├── css/
│   ├── tokens.css                  # :root variables (màu, khoảng cách, bo góc)
│   ├── base.css                    # reset + layout + element styles
│   └── components.css              # header/card/form/device-list...
├── js/
│   ├── main.js                     # init: load devices, bind form, register SW
│   ├── lib/
│   │   ├── hub-api.js
│   │   ├── demo-data.js
│   │   └── demo-store.js   # lưu demo bằng localStorage              # HUB_API_BASE + fetch wrapper (không đụng DOM)
│   └── features/
│       ├── demo-data.js                # dữ liệu demo Pages (gắn nhãn)
│       ├── devices.js              # đội robot + chọn robot + chi tiết
│       ├── bot-commands.js         # hàng đợi lệnh robot
│       ├── ota.js                  # gán/huỷ OTA theo UUID
│       ├── lan-devices.js          # TV/loa... đăng ký + lệnh qua bridge LAN
│       ├── hub-settings.js         # địa chỉ Hub (chỉ base URL)
│       ├── memory.js               # tự học/bộ nhớ theo người (demo: localStorage)
│       └── schedules.js            # đặt lịch/hẹn giờ (demo: localStorage)
│       ├── plugins.js       # kho plugin: cài/gỡ/bật-tắt/cấu hình theo robot (demo: localStorage)
├── tabs.js            # tab Robot/Plugin/Điều khiển/Thiết bị nhà/Bộ nhớ/Hệ thống (hash + localStorage)
└── assets/
    └── icons/.gitkeep              # icon PWA các cỡ khi có file thật
```

## Thứ tự làm theo cấu trúc này
1. Cấu trúc trên + nối Hub thật (đã làm ở bước restructure)
2. Admin chi tiết robot / rollout / huỷ lệnh (PLAN mục 1) — thêm feature file mới trong `js/features/`
3. Trang PWA phụ huynh riêng (PLAN mục 2) — thêm tài liệu HTML mới, dùng chung css/js lib

## Ngoài phạm vi cấu trúc này
Không lưu token/API key ở web; SoftAP portal không nằm ở đây (ở firmware); mọi lệnh ghi qua cloud-hub.
