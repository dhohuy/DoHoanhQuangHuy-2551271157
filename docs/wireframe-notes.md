# Ghi Chú Wireframe, Kiến Trúc Bố Cục & Hướng Dẫn Thành Phần (`Mục 19`)

> **Tệp này phục vụ dựng lại nhanh bản mô phỏng trên Figma/Canva** (link đặt tại `design/figma-link.txt`) và chứng minh tính đồng nhất giữa Wireframe → Mockup → Mã nguồn thực tế.

---

## 1. Sơ đồ trang (Sitemap) & Luồng người dùng (User Flow)

```mermaid
flowchart TD
    G0["index.html<br/>Trang chủ & Phân luồng Văn 10/11/12"] --> G1["visitor-preview.html<br/>Đọc thử + Bản đồ SVG mẫu"]
    G0 --> G2["register.html<br/>HS: active · GV: pending"]
    G0 --> G3["login.html<br/>Đăng nhập 4 vai trò"]
    G3 -->|role = student| S0["student-dashboard.html"]
    G3 -->|role = teacher & active| T0["teacher-dashboard.html"]
    G3 -->|role = admin| A0["admin-dashboard.html"]
    G3 -->|trái vai trò| E403["403.html"]
    S0 --> S1["student-work-view.html<br/>Bản đồ SVG · Reading · Gallery"]
    S0 --> S2["student-outline.html<br/>Lập dàn ý 3 bước kéo-thả"]
    S0 --> S3["student-writing.html<br/>Nghị luận · Đếm từ · Rubric"]
    S0 --> S4["student-quiz.html<br/>Quiz có gợi ý & giải thích"]
    T0 --> T1["teacher-work-manage.html<br/>4 Tab: Tác phẩm/SVG/Gallery/Quiz"]
    T0 --> T2["teacher-outline-build.html"]
    T0 --> T3["teacher-assignment.html"]
    T0 --> T4["teacher-grading.html<br/>Rubric tự phân tích -> essayAvg"]
    A0 --> A1["admin-user-management.html<br/>Duyệt/Từ chối GV + Tài khoản"]
    A0 --> A2["admin-config.html<br/>Thể loại · Chủ đề · Tham số"]
```

---

## 2. Hai khung Wireframe chuẩn cho toàn bộ 20 màn hình

1. **Khung Khách (7 trang: `index`, `visitor-preview`, `login`, `register`, `403`, `404`):**
   - `Header dính (1 hàng 1280px)`: Logo ấn triện VănFlow · Thanh nav · Bộ tiện ích (Vai trò / API / Reset / Đọc đêm).
   - `Dải phân luồng môn học (.curriculum-ribbon)`: Khối lớp `Văn 10 · 11 · 12` | Chuyên đề `Soạn bài · Đọc hiểu · Nghị luận văn học`.
   - `Main Container (max-width: 1220px)`: Hero Banner + Bộ lọc + Lưới 3 cột (`grid-3`) hoặc chia tỷ lệ `7:5` (`split-7-5`).
   - `Footer dính đáy`: Tên đề tài, tác giả, link GitHub thật, nguồn dữ liệu Mock API.
2. **Khung Ứng dụng Vai trò (13 trang: `profile` + 5 Học sinh + 5 Giáo viên + 3 Admin):**
   - **Desktop (`>= 1025px`):** Lưới 2 cột `264px` (Sidebar gỗ trầm `#3B261D`, viền vàng đồng `#C89B3C`) + `1fr` (Topbar + Content + Footer).
   - **Tablet (`<= 1024px`):** Sidebar thu `228px`, `.split-7-5` & `.split-4-8` xếp dọc 1 cột.
   - **Mobile (`<= 768px` & `390px`):** Sidebar thành ngăn kéo trượt (`.sidebar.is-open`) mở bằng nút `☰ Menu`; bộ tiện ích trên `<= 480px` xếp lưới `2×2` chống cắt chữ.

---

## 3. Bộ hướng dẫn thành phần tối thiểu (Component Guide)
- **Màu sắc:** Light `#F5EFE0 / #FCF9F2 / #8C2D19 / #3B261D / #C89B3C`; Dark `#1A1412 / #251D19 / #EA8C73 / #120D0B` (WCAG AA `>= 4.5:1`).
- **Phông chữ:** Tiêu đề/Trích dẫn `Lora` (fallback `Cambria`), Nội dung `Be Vietnam Pro` (fallback `Segoe UI`, tuyệt đối không đặt `Georgia` đầu danh sách).
- **Trạng thái biên (Edge States):** Mọi màn hình dữ liệu đều có sẵn 3 khung chuẩn `Loading (.spinner)`, `Empty (.state-box)`, `Error (.state-box--error)` kiểm thử được ngay bằng menu `API: Bình thường / Giả lập Rỗng / Giả lập Lỗi`.
