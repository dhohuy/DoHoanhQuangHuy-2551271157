# Hướng Dẫn Tách 3 Phần Độc Lập Cho Nhóm (`SV1` · `SV2` · `SV3`)

Tài liệu này chia rõ toàn bộ mã nguồn đã hoàn thiện thành **3 phần riêng biệt** đúng theo Mục 15 để bạn gửi cho 2 thành viên còn lại. Mỗi bạn chỉ cần đọc đúng phần của mình (kèm Phần 1 & 2 trong `docs/cam-nang-giai-ma-van-dap.md`) là có thể tạo nhánh Git, mở PR và quay Video OBS trơn tru.

---

## PHẦN CỦA SV1 — KHÁCH + HỌC SINH & RESPONSIVE

### 1. Danh sách tệp sở hữu chính thức
- **Giao diện HTML (8 màn hình bắt buộc):**
  - `index.html`
  - `pages/visitor-preview.html`
  - `pages/register.html`
  - `pages/student-dashboard.html`
  - `pages/student-work-view.html` *(Điểm nhấn Mục 11 #1: Bản đồ SVG tương tác)*
  - `pages/student-outline.html` *(Điểm nhấn Mục 11 #2: Dàn ý 3 bước & kéo thả)*
  - `pages/student-writing.html`
  - `pages/student-quiz.html` *(Điểm nhấn Mục 11 #3: Quiz kèm gợi ý & liên hệ tác phẩm)*
- **Logic JavaScript riêng:**
  - `js/modules/guest-home.js`
  - `js/modules/visitor-preview.js`
  - `js/modules/register.js`
  - `js/modules/student-dashboard.js`
  - `js/modules/student-work-view.js`
  - `js/modules/student-outline.js`
  - `js/modules/student-writing.js`
  - `js/modules/student-quiz.js`
- **Trách nhiệm chéo toàn dự án:** `css/responsive.css` (Responsive Tablet `1024px` & Mobile `768px`).

### 2. Gợi ý thao tác sửa nhỏ 60 giây khi quay Video OBS (Bước 5 & 6 của Mục 18)
- Trên `index.html`: Đổi số tác phẩm trên 1 hàng hoặc thêm bộ lọc tác phẩm tiêu biểu (`w.featured === true`).
- Trên `student-work-view.html`: Đổi bán kính vòng tròn nhân vật (`r: 40` → `r: 44`) hoặc thêm bộ lọc khối lớp `10/11/12`.
- Trên `student-outline.html`: Tăng điều kiện kiểm tra Mở bài từ `20` ký tự lên `30` ký tự trong `validateStep()`.
- **Nhánh Git đại diện:** `feature/sv1-guest-student`

---

## PHẦN CỦA SV2 — GIÁO VIÊN & TẦNG DỮ LIỆU MOCK API

### 1. Danh sách tệp sở hữu chính thức
- **Giao diện HTML (5 màn hình bắt buộc):**
  - `pages/teacher-dashboard.html`
  - `pages/teacher-work-manage.html`
  - `pages/teacher-outline-build.html`
  - `pages/teacher-assignment.html`
  - `pages/teacher-grading.html` *(Điểm nhấn Mục 11 #4: Chấm bài theo tiêu chí Rubric)*
- **Logic JavaScript riêng:**
  - `js/modules/teacher-dashboard.js`
  - `js/modules/teacher-work-manage.js`
  - `js/modules/teacher-outline-build.js`
  - `js/modules/teacher-assignment.js`
  - `js/modules/teacher-grading.js`
- **Trách nhiệm chéo toàn dự án:** `db.json`, `assets/data/seed-data.js`, `js/api.js` (CRUD + xóa mềm `archive()` + tính điểm trung bình `recalcStudentEssayAvg()`) và Review PR vào nhánh `dev`.

### 2. Gợi ý thao tác sửa nhỏ 60 giây khi quay Video OBS (Bước 5 & 6 của Mục 18)
- Trên `teacher-dashboard.html`: Bấm nút chuyển đổi `Bảng ↔ Thẻ Card` và thêm 1 thẻ KPI đếm số đề đang mở.
- Trên `teacher-work-manage.html`: Thêm trường *"Năm sáng tác"* vào biểu mẫu tạo tác phẩm kèm quy tắc validation.
- Trên `teacher-grading.html`: Thêm 1 chip nhận xét nhanh mới vào mảng `DEFAULT_RUBRIC` rồi bấm chèn thử trực tiếp vào ô lời phê.
- **Nhánh Git đại diện:** `feature/sv2-teacher-api`

---

## PHẦN CỦA SV3 — QUẢN TRỊ VIÊN, HỆ THỐNG THIẾT KẾ & ĐIỀU HƯỚNG DÙNG CHUNG

### 1. Danh sách tệp sở hữu chính thức
- **Giao diện HTML (3 màn hình Admin bắt buộc + 4 màn hình dùng chung):**
  - `pages/admin-dashboard.html`
  - `pages/admin-user-management.html`
  - `pages/admin-config.html`
  - `pages/login.html`, `pages/profile.html`, `pages/403.html`, `pages/404.html`
- **Logic JavaScript riêng:**
  - `js/modules/admin-dashboard.js`
  - `js/modules/admin-users.js`
  - `js/modules/admin-config.js`
  - `js/modules/login.js`, `js/modules/profile.js`
- **Trách nhiệm chéo toàn dự án:** `css/style.css` (Design Tokens Sáng/Tối, Component dùng lại, Accessibility), `js/main.js` (Khung Sidebar/Header nhất quán, phân quyền `requireRole`, hàm `validateForm` dùng chung) và phát hành nhánh `main`.

### 2. Gợi ý thao tác sửa nhỏ 60 giây khi quay Video OBS (Bước 5 & 6 của Mục 18)
- Trên `admin-user-management.html`: Thực hiện duyệt trực tiếp 1 tài khoản Giáo viên `Chờ duyệt` hoặc thêm bộ lọc theo Trường học.
- Trên `admin-config.html`: Thêm lớp `12A3` vào cấu hình `classes`, lưu lại rồi mở sang `register.html` chứng minh lớp `12A3` xuất hiện ngay lập tức.
- Trên `css/style.css`: Đổi thử màu chủ đạo `--color-primary` hoặc minh họa cơ chế chuyển đổi Sáng/Tối `data-theme="dark"`.
- **Nhánh Git đại diện:** `feature/sv3-admin-layout`
