# Giải thích chi tiết Bước 6 — Kiểm thử Toàn hệ thống 20 Màn hình & Bộ Tài liệu CSE122

> **Dự án:** VănFlow — Ngữ văn THPT (`CSE122`)  
> **Nhánh thực hiện:** `feature/step-06-qa-and-docs` → hợp nhất vào `dev`

---

## 1. Các tinh chỉnh hoàn thiện chuẩn Mục 09 thực hiện ở Bước 6
1. **Gợi ý lớp học động từ `settings.classes` trên `pages/register.html`:** Nạp `<datalist id="vfClassOptions">` trực tiếp từ cấu hình Quản trị viên (6 lớp `10A1` → `12A2`), giúp Học sinh chọn nhanh hoặc nhập tay linh hoạt.
2. **Nút Hiện/Ẩn mật khẩu chuẩn a11y (`aria-pressed`) trên `pages/login.html` và `pages/register.html`:** Cài đặt trong `js/modules/auth-pages.js` qua hàm dùng chung `bindPasswordToggles()`.
3. **Bổ sung khối Dòng sự kiện theo trình tự (`order`) trong `js/modules/student-work-view.js`:** Hiển thị danh sách sự kiện diễn biến mạch truyện song song ngay bên dưới Bản đồ SVG, đáp ứng trọn vẹn Mục 09 (*Văn bản / Bản đồ / Dòng sự kiện / Gallery*).

---

## 2. Kết quả kiểm thử tổng thể 20 màn hình trên Microsoft Edge Headless

- **Kiểm tra tĩnh toàn bộ liên kết & tài nguyên tương đối:** `20/20` tệp HTML có **`0` đường dẫn hỏng (`brokenRefs = 0`)**.
- **Kiểm thử động đa khung nhìn (`40/40` lượt dựng trang đạt 100%):**
  - `Desktop 1280px`: **`20 / 20` trang đạt** (`0` tràn ngang, `0` lỗi Console, `100%` ảnh `naturalWidth > 0`, đúng `1` thẻ `<h1>`, `0` nhảy cấp heading, đủ `<meta name="description">`, `<main>`, `<footer>`).
  - `Mobile 390px` chính xác: **`20 / 20` trang đạt** (`scrollWidth <= 390`, `0` lỗi Console, `0` ảnh vỡ).
  - `Edge Stderr CONSOLE lines: 0`.
  - Xác nhận tính năng bổ sung Bước 6: `registerDatalistOptions = 6`, `passwordToggleReveals = true`, `workViewEventTimelineCount = 2`.
- **Ảnh chụp PNG chính thức đã lưu tại `docs/screenshots/` (7 ảnh):**
  - `home-desktop-1280.png`, `home-dark-1280.png`, `home-mobile-390.png`
  - `student-work-view-1280.png`, `student-outline-1280.png`
  - `teacher-grading-1280.png`, `admin-users-1280.png`

---

## 3. Bộ tài liệu CSE122 đã hoàn thiện đồng bộ
- `README.md` (nhúng 6 ảnh chụp thực tế Desktop/Mobile/Dark Mode, hướng dẫn chạy offline & JSON Server, bảng tài khoản mẫu, link GitHub & GitHub Pages thật).
- `docs/screen-list.md` (bảng kiểm kê khớp 100% 20 màn hình).
- `docs/team-assignment.md` (phân công & hướng dẫn bàn giao 3 gói độc lập cho Đỗ Hoành Quang Huy, Trương Quốc Nhật và Nguyễn Tường Thành Nam kèm danh sách 14 video OBS).
- `docs/ai-usage-report.md` (khai báo minh bạch Mục 21 kèm bảng 6 lỗi thực tế phát hiện qua Edge Headless và cách sửa).
- `docs/wireframe-notes.md` & `design/figma-link.txt`.
- `docs/oral-defense-guide.md` (Cẩm nang giải thích cách tạo 20 trang, bảng "làm lại trong 5 phút" và 8 câu hỏi vấn đáp).
