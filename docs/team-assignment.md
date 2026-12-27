# Nhóm thực hiện VănFlow · CSE122

| Họ và tên | Mã sinh viên | Phần phụ trách |
| --- | --- | --- |
| Đỗ Hoành Quang Huy (nhóm trưởng) | 2551271157 | Khách, học sinh và giao diện đáp ứng |
| Trương Quốc Nhật | 2551271194 | Giáo viên, dữ liệu và Mock API |
| Nguyễn Tường Thành Nam | 2551271187 | Quản trị, giao diện dùng chung, xác thực và phát hành |

Xem [bảng phân công 20 màn hình](screen-list.md). Trong tên tệp video và tên nhánh gợi ý, họ tên được viết không dấu.

## 1. Phân công theo nhóm màn hình

### Đỗ Hoành Quang Huy — Khách, học sinh và giao diện đáp ứng
- **Tên nhánh gợi ý** `feature/do-hoanh-quang-huy-guest-student`
- **Màn hình HTML (8 trang):**
  1. `index.html`
  2. `pages/visitor-preview.html`
  3. `pages/register.html`
  4. `pages/student-dashboard.html`
  5. `pages/student-work-view.html` *(Điểm nhấn Cách 1 — Bản đồ SVG + Reading Mode + Gallery)*
  6. `pages/student-outline.html` *(Điểm nhấn Cách 2 — Lập dàn ý 3 bước kéo-thả)*
  7. `pages/student-writing.html`
  8. `pages/student-quiz.html` *(Điểm nhấn Cách 3 — Quiz kèm gợi ý phân tích)*
- **Mô-đun JS & CSS sở hữu:** `js/modules/home.js`, `visitor-preview.js`, `svg-map.js`, `student-dashboard.js`, `student-work-view.js`, `student-outline.js`, `student-writing.js`, `student-quiz.js`, `css/responsive.css`.
- **Trách nhiệm chéo:** Bảo đảm 0 tràn ngang (Desktop `1280px`, Tablet `1024px`, Mobile `390px`) và trải nghiệm Chế độ tập trung đọc.
- **Video OBS cần quay**
  - `DoHoanhQuangHuy-01-index-visitor-preview.mp4`
  - `DoHoanhQuangHuy-02-student-dashboard-work-view.mp4`
  - `DoHoanhQuangHuy-03-student-outline.mp4`
  - `DoHoanhQuangHuy-04-student-writing.mp4`
  - `DoHoanhQuangHuy-05-student-quiz.mp4`

### Trương Quốc Nhật — Giáo viên, dữ liệu và Mock API
- **Tên nhánh gợi ý** `feature/truong-quoc-nhat-teacher-api`
- **Màn hình HTML (5 trang):**
  1. `pages/teacher-dashboard.html`
  2. `pages/teacher-work-manage.html` *(4 Tab: Tác phẩm, Bản đồ SVG, Gallery, Quiz)*
  3. `pages/teacher-outline-build.html`
  4. `pages/teacher-assignment.html`
  5. `pages/teacher-grading.html` *(Điểm nhấn Cách 4 — Chấm Rubric tự phân tích & tính lại `essayAvg`)*
- **Mô-đun JS & Dữ liệu sở hữu:** `db.json`, `assets/data/seed-data.js`, `js/api.js`, `js/modules/teacher-dashboard.js`, `teacher-work-manage.js`, `teacher-outline-build.js`, `teacher-assignment.js`, `teacher-grading.js`.
- **Trách nhiệm chéo:** Thiết kế lược đồ 14 thực thể, cơ chế Mock API kép (`LocalStorage` + `JSON Server`), quy tắc lưu trữ mềm (`archive`) và Review PR chéo.
- **Video OBS cần quay**
  - `TruongQuocNhat-01-teacher-dashboard.mp4`
  - `TruongQuocNhat-02-teacher-work-manage.mp4`
  - `TruongQuocNhat-03-teacher-outline-build.mp4`
  - `TruongQuocNhat-04-teacher-assignment.mp4`
  - `TruongQuocNhat-05-teacher-grading.mp4`

### Nguyễn Tường Thành Nam — Quản trị, giao diện dùng chung, xác thực và phát hành
- **Tên nhánh gợi ý** `feature/nguyen-tuong-thanh-nam-admin-layout`
- **Màn hình HTML (7 trang):**
  1. `pages/admin-dashboard.html`
  2. `pages/admin-user-management.html` *(Phê duyệt / Từ chối Giáo viên kèm lý do)*
  3. `pages/admin-config.html` *(Thể loại, Chủ đề, Tham số hệ thống)*
  4. `pages/login.html`
  5. `pages/profile.html`
  6. `pages/403.html`
  7. `pages/404.html`
- **Mô-đun JS & CSS sở hữu:** `css/tokens.css`, `css/style.css`, `css/animations.css`, `js/auth.js`, `js/ui.js`, `js/modules/auth-pages.js`, `profile.js`, `error-pages.js`, `admin-dashboard.js`, `admin-user-management.js`, `admin-config.js`, `.github/workflows/pages.yml`.
- **Trách nhiệm chéo:** Kiểm tra độ tương phản WCAG AA của giao diện Nord ở chế độ sáng và tối, bảo vệ phân quyền Route Guard `403`, kiểm thử tổng thể đa trình duyệt và triển khai GitHub Pages.
- **Video OBS cần quay**
  - `NguyenTuongThanhNam-01-auth-profile-403-404.mp4`
  - `NguyenTuongThanhNam-02-admin-dashboard.mp4`
  - `NguyenTuongThanhNam-03-admin-user-management.mp4`
  - `NguyenTuongThanhNam-04-admin-config.mp4`

---

## 2. Hướng dẫn bàn giao cho Trương Quốc Nhật và Nguyễn Tường Thành Nam

1. Sau khi tải kho mã nguồn, dùng `git branch -a` để xem tên nhánh thực tế. Chuyển sang nhánh của mình bằng `git switch <tên-nhánh>`.
2. Đọc kỹ tài liệu giải thích từng bước tương ứng:
   - **Đỗ Hoành Quang Huy** — `docs/step-03-guest-and-shared-pages.md` & `docs/step-04-student-screens.md`
   - **Trương Quốc Nhật** — `docs/step-01-foundation-and-assets.md`, `docs/step-02-design-system-and-core-js.md` (`api.js`), `docs/step-05-teacher-and-admin-screens.md` (phần Giáo viên)
   - **Nguyễn Tường Thành Nam** — `docs/step-02-design-system-and-core-js.md` (`tokens/style/auth/ui`), `docs/step-05-teacher-and-admin-screens.md` (phần Admin), `docs/step-07-github-pages-deployment.md`
3. Luyện tập các bài sửa nhanh 5 phút trong [docs/oral-defense-guide.md](oral-defense-guide.md) để sẵn sàng quay Video OBS và trả lời vấn đáp trực tiếp.
