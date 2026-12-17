# Bước 8 — Nâng cấp v2.0: Theme Thanh Lam Đông Sơn, Đủ 50 Tác phẩm 6 Tập SGK, Bộ Công cụ Ôn thi THPT & Chatbot AI Gemini

> Tài liệu giải thích chi tiết phần mở rộng v2.0 để sinh viên tự tin trình bày & trả lời vấn đáp trước giảng viên.

---

## 1. Kiến trúc Mở rộng An toàn (Không phá vỡ `db.json` & 20 màn hình cốt lõi)

Toàn bộ nâng cấp v2.0 được thiết kế theo nguyên tắc **bổ sung độc lập (Additive Architecture)**:
- `db.json` và `assets/data/seed-data.js` giữ nguyên 100% cấu trúc gốc của bài tập lớn.
- Các tệp mới chỉ gắn thêm dữ liệu và hành vi qua bộ nạp sạch trong `js/api.js`:
  - `assets/data/sgk-curriculum-pack.js`: Bổ sung `42` tác phẩm (`id: 9..50`) tổng hợp từ trọn bộ **6 tập SGK Ngữ văn 10–11–12**, nâng tổng kho lên **50 tác phẩm**, **144 mắt xích bản đồ SVG**, **43 hồ sơ nhân vật**, **24 câu Quiz**, **36 thẻ Flashcards 3D**, **12 dàn ý mẫu** và **10 đề nghị luận**.
  - `assets/data/literature-toolkit.js` + `js/toolkit-ui.js` + `css/toolkit.css`: Bổ sung **7 tính năng ôn thi Ngữ văn THPT chuyên sâu**:
    1. **Close Reading (Phân tích sâu trực tiếp trên văn bản kiểu LitCharts/Genius):** Tô màu câu đắt giá theo chủ đề, bấm để mở bảng phân tích nghệ thuật & câu văn mẫu điểm 9+.
    2. **Phòng thi Viết bấm giờ (`student-writing.html`):** Đồng hồ `20 / 60 / 120 phút`, 4 chỉ số live và **Writing Coach** tự rà cấu trúc đoạn/bài.
    3. **Ngăn kéo Trợ lý Viết 1-click:** Chèn nhanh 12 nhận định lý luận văn học, 10 dẫn chứng NLXH, công thức mở/kết bài và Sổ tay cá nhân.
    4. **Kho Luyện Đọc hiểu 4,0 điểm ngoài SGK & Từ điển 12 biện pháp tu từ** (5 câu chuẩn cấu trúc đề thi 2025–2026 kèm Barems chấm).
    5. **Thẻ ghi nhớ lật 3D (36 Flashcards)** tích hợp ngay trên `student-quiz.html`.
    6. **So sánh 2 tác phẩm song song 6 chiều** tích hợp trên `student-work-view.html`.
    7. **Lộ trình 4 chặng ôn thi, chuỗi ngày học (Streak) & Sổ tay cá nhân** trên `student-dashboard.html`.

---

## 2. Thiết kế Theme "Thanh Lam & Đồng Cổ Đông Sơn" (`css/tokens.css`, `css/style.css`)

- **Bảng màu thanh mảnh chuẩn WCAG AA+ (`>= 4.5:1`):**
  - **Sáng (Sứ Ngọc):** Nền `#FAF9F6`, màu chủ đạo Thanh Lam `#1F635E` (`7.0:1`), viền chỉ mảnh ánh đồng `rgba(146, 123, 88, 0.18)`, thẻ kính mờ `backdrop-filter: blur(8px)`.
  - **Tối (Mực Lam):** Nền `#0F1516`, chữ ngọc trai `#EFECE6`, điểm nhấn Ngọc Lam mảnh `#6BC4B8` (`8.4:1`) và Kim Đồng `#C9AD76`.
- **Họa tiết nền Trống đồng Đông Sơn chuẩn hình học:**
  - Hai tệp vector nét mảnh [dong-son-drum-light.svg](../assets/images/dong-son-drum-light.svg) và [dong-son-drum-dark.svg](../assets/images/dong-son-drum-dark.svg) mô phỏng **Mặt Trời 14 tia Ngọc Lũ**, hoa văn lông công, vòng tròn tiếp tuyến có chấm tâm, vòng răng lược và **8 Chim Lạc bay ngược chiều kim đồng hồ**.
  - Gắn vào `body::before` (góc trên-phải) và `body::after` (góc dưới-trái) ở chế độ `position: fixed; pointer-events: none; z-index: 0;` để không gây tràn ngang và không che cản thao tác chuột.

---

## 3. Thanh Tìm kiếm Bài học Thông minh (`pages/student-work-view.html`, `js/modules/student-work-view.js`)

- Thay thế hộp chọn `<select>` dài 50 dòng bằng **Live Search Combobox** hỗ trợ:
  - **Tìm kiếm tiếng Việt không dấu (`normalizeVN`):** Dùng `String.prototype.normalize('NFD')` tách dấu kết hợp thay `đ/Đ -> d`, cho phép tìm theo tên tác phẩm, tác giả, nhân vật, chủ đề và tập SGK.
  - **Tô sáng từ khóa khớp (`<mark>`)** an toàn chống XSS (`escapeHtml`).
  - **Điều khiển hoàn chỉnh bằng bàn phím:** Phím `/` nhảy nhanh vào ô tìm kiếm, `↑ / ↓` di chuyển, `Enter` mở bài ngay, `Esc` đóng danh sách.

---

## 4. Chatbot Gia sư AI Kết nối Trực tiếp Google Gemini (`css/chatbot.css`, `js/ai-chatbot.js`)

- **UI nổi gọn gàng góc dưới bên phải:** Thu gọn thành nút pill **✨ Hỏi AI Gemini** khi không dùng; bấm mở cửa sổ hỏi đáp nhỏ (`400×560px` Desktop, tự co gọn Mobile `390px`).
- **Kết nối Google Gemini trực tiếp & Bảo mật tuyệt đối trên trang tĩnh:**
  - Gọi trực tiếp endpoint `https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={apiKey}` với khóa do người dùng tự nhập trong ngăn `⚙` (chỉ lưu trong `localStorage` của trình duyệt — **0 khóa cứng trong mã nguồn**).
  - **Tự dò model khả dụng (`discoverGeminiModels`):** Gọi `GET /v1beta/models` để lấy danh sách model đang sống (mặc định `gemini-3.8-flash`), tự bỏ qua các model đã ngừng hỗ trợ (`gemini-2.0-flash`, `gemini-1.5-*`) và tự chuyển dự phòng khi cần.
  - **Nhận diện ngữ cảnh & Chèn vào bài 1-click:** Đọc tác phẩm đang xem hoặc đoạn văn trong `#essayContent`, cho phép chép, lưu Sổ tay hoặc chèn trực tiếp vào khung soạn thảo bài nghị luận.
  - **Chế độ dự phòng cục bộ (`buildLocalSmartReply`):** Khi chưa nhập API Key, bot vẫn tra cứu mượt 50 tác phẩm SGK, 12 biện pháp tu từ, cấu trúc đề thi 2025–2026 và rà soát bài viết không lỗi.

---

## 5. Câu hỏi Vấn đáp Thường gặp cho v2.0

1. **Vì sao không lưu sẵn Gemini API Key trong file JS?**  
   Vì VănFlow triển khai dạng tĩnh (Static Site) trên GitHub Pages — mọi mã JS đều công khai. Cho người dùng tự dán Key vào `localStorage` bảo vệ an toàn hạn mức và chuẩn bảo mật web thực tế.
2. **Hàm tìm kiếm tiếng Việt không dấu hoạt động như thế nào?**  
   Chuẩn hóa chuỗi qua `.replace(/[đĐ]/g, 'd').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()`, rồi kiểm tra mọi từ khóa con đều xuất hiện trong chuỗi ghép `tên tác phẩm + tác giả + chủ đề + nhân vật + tập SGK`.
3. **Làm sao nền Trống đồng Đông Sơn không làm khó đọc chữ và không gây thanh cuộn ngang?**  
   Đặt SVG độ mờ thấp (`0.185–0.20`) trên lớp giả `body::before / ::after` với `position: fixed; pointer-events: none; z-index: 0;`, còn toàn bộ nội dung thẻ có nền kính mờ đạt độ tương phản chữ WCAG AA+ (`>= 4.5:1`) nằm ở `z-index: 1`.
