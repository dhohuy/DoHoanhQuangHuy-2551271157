# Phân Công Nhóm 3 Sinh Viên & Gói Bàn Giao Độc Lập (`SV1 · SV2 · SV3`)

> **Bối cảnh thực tế (theo Yêu cầu #20):** Nhóm trưởng (**DoHoanhQuangHuy — SV1**) đã dựng hoàn chỉnh toàn bộ lõi hệ thống và cả 20 màn hình theo chuẩn đồng nhất, sau đó chia tách minh bạch thành **3 gói lát cắt dọc độc lập** (HTML + CSS + JS + nhánh Git + kịch bản Video OBS + bài tập sửa 5 phút) để bàn giao lại cho 2 thành viên còn lại (`SV2`, `SV3`) tiếp quản, luyện giảng giải và bảo vệ.

---

## 1. Chia gói sở hữu mã nguồn cho 3 thành viên

### Gói 1 — `SV1`: Khách & Học sinh + Giao diện Đáp ứng (`Responsive`)
- **Nhánh Git phụ trách:** `feature/sv1-guest-student`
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
- **Danh sách Video OBS cần quay (`SV1`):**
  - `SV1-01-index-visitor-preview.mp4`
  - `SV1-02-student-dashboard-work-view.mp4`
  - `SV1-03-student-outline.mp4`
  - `SV1-04-student-writing.mp4`
  - `SV1-05-student-quiz.mp4`

### Gói 2 — `SV2`: Giáo viên + Tầng Dữ liệu / Mock API (`db.json`, `api.js`)
- **Nhánh Git phụ trách:** `feature/sv2-teacher-api`
- **Màn hình HTML (5 trang):**
  1. `pages/teacher-dashboard.html`
  2. `pages/teacher-work-manage.html` *(4 Tab: Tác phẩm, Bản đồ SVG, Gallery, Quiz)*
  3. `pages/teacher-outline-build.html`
  4. `pages/teacher-assignment.html`
  5. `pages/teacher-grading.html` *(Điểm nhấn Cách 4 — Chấm Rubric tự phân tích & tính lại `essayAvg`)*
- **Mô-đun JS & Dữ liệu sở hữu:** `db.json`, `assets/data/seed-data.js`, `js/api.js`, `js/modules/teacher-dashboard.js`, `teacher-work-manage.js`, `teacher-outline-build.js`, `teacher-assignment.js`, `teacher-grading.js`.
- **Trách nhiệm chéo:** Thiết kế lược đồ 14 thực thể, cơ chế Mock API kép (`LocalStorage` + `JSON Server`), quy tắc lưu trữ mềm (`archive`) và Review PR chéo.
- **Danh sách Video OBS cần quay (`SV2`):**
  - `SV2-01-teacher-dashboard.mp4`
  - `SV2-02-teacher-work-manage.mp4`
  - `SV2-03-teacher-outline-build.mp4`
  - `SV2-04-teacher-assignment.mp4`
  - `SV2-05-teacher-grading.mp4`

### Gói 3 — `SV3`: Quản trị viên + Hệ thống Thiết kế, Xác thực & Phát hành
- **Nhánh Git phụ trách:** `feature/sv3-admin-layout`
- **Màn hình HTML (7 trang):**
  1. `pages/admin-dashboard.html`
  2. `pages/admin-user-management.html` *(Phê duyệt / Từ chối Giáo viên kèm lý do)*
  3. `pages/admin-config.html` *(Thể loại, Chủ đề, Tham số hệ thống)*
  4. `pages/login.html`
  5. `pages/profile.html`
  6. `pages/403.html`
  7. `pages/404.html`
- **Mô-đun JS & CSS sở hữu:** `css/tokens.css`, `css/style.css`, `css/animations.css`, `js/auth.js`, `js/ui.js`, `js/modules/auth-pages.js`, `profile.js`, `error-pages.js`, `admin-dashboard.js`, `admin-user-management.js`, `admin-config.js`, `.github/workflows/pages.yml`.
- **Trách nhiệm chéo:** Đồng bộ Theme Hoài Cổ Light/Dark đạt WCAG AA, bảo vệ phân quyền Route Guard `403`, kiểm thử tổng thể đa trình duyệt và triển khai GitHub Pages.
- **Danh sách Video OBS cần quay (`SV3`):**
  - `SV3-01-auth-profile-403-404.mp4`
  - `SV3-02-admin-dashboard.mp4`
  - `SV3-03-admin-user-management.mp4`
  - `SV3-04-admin-config.mp4`

---

## 2. Hướng dẫn bàn giao nhanh cho 2 thành viên `SV2` & `SV3`

1. Clone kho mã nguồn từ GitHub và checkout đúng nhánh phụ trách (`git checkout feature/sv2-teacher-api` hoặc `feature/sv3-admin-layout` sau khi đồng bộ mới nhất từ `dev`).
2. Đọc kỹ tài liệu giải thích từng bước tương ứng:
   - `SV1`: `docs/step-03-guest-and-shared-pages.md` & `docs/step-04-student-screens.md`
   - `SV2`: `docs/step-01-foundation-and-assets.md`, `docs/step-02-design-system-and-core-js.md` (`api.js`), `docs/step-05-teacher-and-admin-screens.md` (phần Giáo viên)
   - `SV3`: `docs/step-02-design-system-and-core-js.md` (`tokens/style/auth/ui`), `docs/step-05-teacher-and-admin-screens.md` (phần Admin), `docs/step-07-github-pages-deployment.md`
3. Luyện tập các bài sửa nhanh 5 phút trong [docs/oral-defense-guide.md](oral-defense-guide.md) để sẵn sàng quay Video OBS và trả lời vấn đáp trực tiếp.
