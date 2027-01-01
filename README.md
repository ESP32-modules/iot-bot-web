# Bé cưng — Ứng dụng bạn đồng hành

Ứng dụng này là **giao diện của riêng bé bạn**. Ở đây bạn xem bé, nói chuyện với bé, nghe bé hát và xem bé lớn lên qua từng phiên bản. Mọi việc điều khiển đều làm bằng **giọng nói trực tiếp với bé**, không cần cấu hình trên điện thoại.

Mở app online: <https://esp32-modules.github.io/plugin-bot/>

---

## 1. Gặp bé lần đầu

1. Giữ nút trên bé khoảng **5 giây** để bé phát sóng.
2. Mở ứng dụng trên điện thoại, bấm **Tìm** để chọn bé và nối vào Wi-Fi nhà.
3. Bấm **Thêm shortcut ra màn hình** để lần sau chỉ chạm một cái là mở ngay bé, toàn màn hình như một app.

Sau khi nối Wi-Fi, trên thanh trên cùng chỉ có 3 mục:

| Mục | Để làm gì |
| --- | --- |
| **Bé cưng** | Nhìn bé, chạm vào bé, bấm micro để nói chuyện, nghe bé hát |
| **Sức khỏe** | Xem pin, dung lượng thẻ nhớ, và cập nhật phiên bản cho bé |
| **Kỹ năng** | Xem lại những gì bé đã học, lịch đã đặt, thiết bị trong nhà và nhạc của bé |

Nếu chưa nối Wi-Fi, app hiện **Offline** — bé vẫn ở đây, vẫn chạm được và vẫn nói chuyện được, chỉ là chưa nhận lệnh qua nhà thôi.

---

## 2. Nói chuyện với bé

**Bấm biểu tượng micro** rồi nói tự nhiên như với một người bạn. Bé lắng nghe, hiểu và trả lời bằng giọng nói; mặt, mắt và miệng bé sẽ đổi theo tâm trạng (nghe, nghĩ, vui, dỗi, nũng nịu, ngủ, sạc…). Nhấn micro lần nữa để tắt.

Chạm nhẹ vào bé để bé giật mình và nói một câu ngẫu nhiên, hoặc kéo bé xoay 360° để ngắm mọi phía. Bé cũng tự đi lại, đứng lên ngồi xuống như một trợ lý nhỏ trong game.

Chạm các gợi ý bên dưới bé nếu chưa muốn nói:

- *Kể cho t nghe hôm nay m ntn*
- *Hát 1 bài cho t nghe* — bé mở nhạc thật, không đọc lời bài hát
- *Kể 1 chuyện cười đi*
- *Bé tên gì nhỉ?*
- *Đặt báo thức sáng mai nhé*

Bạn có thể chọn **giọng nói** và chỉnh **tốc độ đọc** trong menu cài đặt trên cùng, và đổi giữa 4 giao diện: **Light** (xanh dương nhạt), **Dark**, **Blum** (hồng), **Midnight**. Giao diện và ngôn ngữ (Tiếng Việt / English) được nhớ lại mỗi lần mở.

---

## 3. Thư viện của bé — bé tự học thế nào

Bé **không cần dạy bằng form**. Cứ trò chuyện tự nhiên, bé tự ghi nhớ và lưu vào bộ nhớ của mình:

- **Tên và sở thích**: bạn nói *"Tên mình là An, thích trà đào"* → bé nhớ để lần sau gọi tên và nhắc chuyện bạn thích.
- **Thói quen & lịch**: bạn bảo *"Đặt báo thức sáng mai 7 giờ"* → bé tạo lịch và tự reo đúng giờ, **kể cả khi mất Wi-Fi**.
- **Thiết bị trong nhà**: bạn bảo bật TV, đèn, điều hoà… → bé ghi nhận và điều khiển giúp bạn.
- **Nhạc & chuyện kể**: nhạc được lưu trên thẻ SD của bé. Bạn bảo *"hát 1 bài"* là bé mở nhạc bằng loa của mình; trong tab **Kỹ năng** bạn nghe lại danh sách bài trên điện thoại.

Trong tab **Kỹ năng**, bạn chỉ **xem lại** những bé đã nhớ, lịch đã đặt, thiết bị đã biết và bài hát có trên bé — mọi thứ được tạo ra bằng lời nói của bạn.

---

## 4. Lên phiên bản cho bé

Mỗi bé có một **mã riêng (UUID)**, nên bản cập nhật được gửi đúng cho bé của bạn, không ảnh hưởng bé khác.

1. Khi có bản mới, tab **Sức khỏe** hiện *"Có bản mới {version}! Bé đang dùng bản {current}"*.
2. Bấm **Cập nhật ngay** → bé nhận lệnh, tự tải bản mới, tự khởi động lại và tự kiểm tra. Nếu bản mới có lỗi, bé **tự quay lại bản cũ** — bạn không bị mất bé.
3. Trong lúc nâng cấp, bé sẽ nói *"Bé đang được nâng cấp phiên bản mới… đợi tí là bé lại xinh hơn, thông minh hơn nè~"*. Xong xuôi, tab Sức khỏe hiện *"Bé đang dùng bản mới nhất"*.

Lưu ý nếu pin bé yếu: hãy sạc trước khi cập nhật để bé không ngắt giữa chừng.

**Phiên bản hiện tại: 1.0.0** — bé biết đi lại, bộc lộ cảm xúc, hát nhạc, tự học từ hội thoại và có 4 giao diện theo phong cách iOS 26.
