# Nhật ký Lưu Trạng thái & Đối chiếu Kiểm tra Toàn dự án (Checkpoint Bước 4 / 7)

> **Thời điểm lưu:** 2026-12-14 · **Nhánh hiện tại:** `dev`  
> **Tiến độ:** Đã hoàn thành **4 / 7 bước** (`12 / 20` màn hình HTML · `100%` kiểm thử Edge Headless 0 lỗi Console, 0 tràn ngang Desktop 1280px & Mobile 390px)

---

## 1. Kết quả đối chiếu lộ trình 7 bước với yêu cầu 25 mục CSE122

| Nhóm yêu cầu bài tập (Mục 01–25) | Mức độ đáp ứng của lộ trình 7 bước | Trạng thái hiện tại |
| :--- | :--- | :---: |
| **Mục 01–07:** Ngữ cảnh, vấn đề, mục tiêu, 4 vai trò (`Khách / HS / GV / Admin`) | Đáp ứng 100%, khóa đặc tả tại `docs/01` → `docs/09` | Xong (Bước 1) |
| **Mục 08:** 16 màn hình bắt buộc + 4 trang dùng chung (`login`, `profile`, `403`, `404`) | Đủ 20/20 trang đúng tên tệp chuẩn | **12/20** xong (Bước 3–4); **8/20** ở Bước 5 |
| **Mục 09:** 9 chuẩn mỗi trang, 10+ trạng thái, Xóa mềm (`Archive/Close/Cancel/Disable`) | Đủ 17 trạng thái, Loading/Empty/Error, Validation, Xóa mềm | Đạt 100% trên 12/12 trang đã dựng |
| **Mục 10 & 13:** `db.json` (JSON Server + LocalStorage offline 100%) | 14 thực thể (106 bản ghi gốc ở bản cuối), đồng bộ `seed-data.js` và `seed-db.json` | Xong (Bước 1–2) |
| **Mục 11:** Điểm nhấn truyền đạt trực quan (tối thiểu 3/4 cách — **25% điểm**) | Đạt trọn **4/4 cách** (SVG Map, Dàn ý kéo-thả, Quiz gợi ý, Rubric) | **3/4** xong (Bước 4); Cách 4 ở Bước 5 |
| **Theme Hoài Cổ & Truyền Thống:** Giấy dó, Dark Mode, WCAG AA, tách riêng `animations.css` | Đạt 11/11 chỉ số WCAG AA (`>= 4.5:1`), tách `css/animations.css` | Xong (Bước 2) |
| **Mục 15–21 & 24:** Tài liệu CSE122, chia việc cho Đỗ Hoành Quang Huy, Trương Quốc Nhật và Nguyễn Tường Thành Nam, Cẩm nang Vấn đáp | Tổng hợp, rà lỗi toàn bộ 20 màn hình & chụp ảnh PNG | Kế hoạch Bước 6 |
| **Triển khai trực tuyến:** GitHub Pages (`.nojekyll` + GitHub Actions, HTTP 200) | Deploy lên `https://github.com/dhohuy/DoHoanhQuangHuy-2551271157` | Kế hoạch Bước 7 |

---

## 2. Toàn bộ tệp đã lưu an toàn trên nhánh `dev`

- **Nhánh sao lưu bản cũ:** `backup/v1-legacy`
- **Bước 1 (`551b4db`):** `.gitignore`, `package.json`, `db.json`, `assets/data/seed-data.js`, `assets/data/seed-db.json`, 7 họa tiết SVG di sản (`assets/icons/heritage/`), 11 tranh minh họa SVG (`assets/images/gallery/`), `docs/step-01-foundation-and-assets.md`.
- **Bước 2 (`c90bc5a`):** `css/tokens.css`, `css/style.css`, `css/animations.css` (tách riêng cho Claude Opus tinh chỉnh), `css/responsive.css`, `js/api.js`, `js/auth.js`, `js/ui.js`, `docs/step-02-design-system-and-core-js.md`.
- **Bước 3 (`d4c41eb`):** `index.html`, `pages/visitor-preview.html`, `pages/login.html`, `pages/register.html`, `pages/profile.html`, `pages/403.html`, `pages/404.html`, 6 mô-đun `js/modules/{svg-map,home,visitor-preview,auth-pages,profile,error-pages}.js`, `docs/step-03-guest-and-shared-pages.md`.
- **Bước 4 (`e159267`):** `pages/student-dashboard.html`, `pages/student-work-view.html`, `pages/student-outline.html`, `pages/student-writing.html`, `pages/student-quiz.html`, 5 mô-đun `js/modules/student-*.js`, `docs/step-04-student-screens.md`.

---

## 3. Ghi chú 3 chi tiết tinh chỉnh bổ sung cho Bước 5 & Bước 6

1. **Bổ sung ở Bước 5 (8 màn hình Giáo viên & Admin):**
   - `teacher-dashboard.html`, `teacher-work-manage.html` (tác phẩm + mắt xích bản đồ SVG + Gallery + ngân hàng câu hỏi Quiz), `teacher-outline-build.html` (kèm nhân bản khung), `teacher-assignment.html` (chặn hạn nộp quá khứ, đóng/hủy đề), `teacher-grading.html` (**Cách truyền đạt 4:** chấm Rubric tự cộng điểm, tự phân tích điểm mạnh/yếu, bắt buộc nhận xét khi chọn `revision`, tự tính lại `essayAvg` của Học sinh).
   - `admin-dashboard.html`, `admin-user-management.html` (duyệt/từ chối Giáo viên `pending` bắt buộc nhập `rejectReason`, không tự vô hiệu hóa chính mình), `admin-config.html` (`genres`, `topics`, `settings`).
2. **Tinh chỉnh nhỏ theo Mục 09 ở Bước 6:**
   - Gắn `<datalist>` gợi ý lớp từ `settings.classes` cho ô Lớp ở `register.html` + nút hiện/ẩn mật khẩu ở `login.html` và `register.html`.
   - Thêm khối *Dòng sự kiện theo trình tự* ngay trong tab Bản đồ SVG của `student-work-view.html`.
   - Cập nhật trọn bộ `README.md` (>= 20 dòng kèm ảnh chụp thực tế), `docs/screen-list.md`, `docs/team-assignment.md`, `docs/ai-usage-report.md`, `docs/wireframe-notes.md` và **Cẩm nang Giải thích Mã nguồn & Trả lời Vấn đáp** (Yêu cầu #24) + phần bàn giao cho Trương Quốc Nhật và Nguyễn Tường Thành Nam.
3. **Phần sinh viên tự hoàn thiện sau Bước 7 (để đạt trọn 100% thang điểm):**
   - Dựng link Figma/Canva bỏ vào `design/figma-link.txt`.
   - Tạo bảng Trello/Notion từ danh sách 24 task mẫu.
   - Quay Video OBS giảng giải từng màn hình kèm thao tác sửa nhanh 5 phút.

---

## 4. Lệnh tiếp tục phiên làm việc sau

Chỉ cần nhắn: **"Tiếp tục Bước 5"** — mọi nhánh, mã nguồn và kiểm thử đã sạch sẽ trên `dev`.
