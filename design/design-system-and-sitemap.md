# Thiết Kế Tiền Khởi Tạo: Sơ Đồ Trang, Luồng Người Dùng & Hệ Thống Thành Phần (Mục 19)

Tài liệu này cung cấp đầy đủ thông số để nhóm dựng **Figma / Canva** đồng bộ 100% với mã nguồn `css/style.css` và `css/responsive.css`, phục vụ trực tiếp **Bước 2 của Video OBS** (*"Mở mockup Figma/Canva và nói vì sao thiết kế như vậy"*).

---

## 1. Sơ Đồ Trang Toàn Hệ Thống (Sitemap)

```mermaid
flowchart TD
    Root["index.html<br/>(Trang chủ Khách: Giới thiệu + Thể loại + Tác phẩm nổi bật)"]
    Root --> Preview["pages/visitor-preview.html<br/>(Đọc thử + Bản đồ nhân vật mẫu)"]
    Root --> Register["pages/register.html<br/>(Đăng ký Học sinh / Giáo viên chờ duyệt)"]
    Root --> Login["pages/login.html<br/>(Đăng nhập 4 vai trò)"]

    Login --> StuDash["pages/student-dashboard.html<br/>(Dashboard Học sinh)"]
    StuDash --> StuWork["pages/student-work-view.html<br/>(Đọc văn bản + Bản đồ SVG tương tác)"]
    StuDash --> StuOut["pages/student-outline.html<br/>(Lập dàn ý từng bước + Kéo thả)"]
    StuDash --> StuWrite["pages/student-writing.html<br/>(Làm bài viết + Nộp + Xem điểm Rubric)"]
    StuDash --> StuQuiz["pages/student-quiz.html<br/>(Quiz đố nhanh + Gợi ý liên hệ tác phẩm)"]

    Login --> TeaDash["pages/teacher-dashboard.html<br/>(Dashboard Giáo viên)"]
    TeaDash --> TeaWork["pages/teacher-work-manage.html<br/>(CRUD Tác phẩm + Bản đồ + Câu hỏi Quiz)"]
    TeaDash --> TeaOut["pages/teacher-outline-build.html<br/>(CRUD Khung dàn ý gợi ý)"]
    TeaDash --> TeaAssign["pages/teacher-assignment.html<br/>(Giao đề viết + Hạn nộp + Đóng/Hủy)"]
    TeaDash --> TeaGrade["pages/teacher-grading.html<br/>(Chấm điểm theo tiêu chí + Phản hồi)"]

    Login --> AdmDash["pages/admin-dashboard.html<br/>(Dashboard Admin)"]
    AdmDash --> AdmUser["pages/admin-user-management.html<br/>(Quản lý tài khoản + Duyệt GV + Gán lớp)"]
    AdmDash --> AdmCfg["pages/admin-config.html<br/>(Thể loại + Chủ đề + Cấu hình hệ thống)"]

    Login -.-> Shared["Trang dùng chung bổ trợ:<br/>pages/profile.html · pages/403.html · pages/404.html"]
```

---

## 2. Luồng Người Dùng Liên Thông Xuyên Vai Trò (User Flow)

```mermaid
sequenceDiagram
    actor K as Khách / Học sinh
    actor G as Giáo viên
    actor A as Quản trị viên

    A->>A: Cấu hình Năm học, Lớp, Thể loại & Chủ đề (admin-config)
    G->>A: Đăng ký tài khoản Giáo viên (register -> status: pending)
    A->>G: Duyệt tài khoản Giáo viên (admin-user-management -> active)
    G->>G: Dựng Tác phẩm + Bản đồ nhân vật + Khung dàn ý + Đề viết
    K->>K: Xem thử ở visitor-preview -> Đăng ký/Đăng nhập Học sinh
    K->>K: Khám phá Bản đồ SVG -> Lập dàn ý từng bước -> Làm Quiz ôn tập
    K->>G: Soạn & Nộp bài nghị luận (student-writing -> submitted)
    G->>K: Chấm theo 3 tiêu chí Rubric & gửi nhận xét (teacher-grading -> graded/revision)
    K->>K: Xem điểm mạnh/yếu & tiến độ trên student-dashboard
```

---

## 3. Hướng Dẫn Thành Phần Tối Thiểu (Mini Component & Design System)

### 3.1. Bảng màu *Editorial EdTech* (Dịu mắt khi đọc văn bản dài, độ tương phản chuẩn WCAG AA)
- **Nền trang chính (`--bg-page`):** `#FAF8F5` *(Giấy kem ấm, chống mỏi mắt khi đọc tác phẩm dài)*
- **Nền thẻ / Bề mặt (`--bg-surface`):** `#FFFFFF`
- **Viền mảnh (`--border-color`):** `#E4DDD3`
- **Chữ chính (`--text-main`):** `#1E293B`
- **Chữ phụ (`--text-muted`):** `#64748B`
- **Màu chủ đạo thương hiệu (`--color-primary`):** `#0F766E` *(Xanh cổ vịt tri thức)* — Hover: `#115E59`
- **Điểm nhấn văn chương (`--color-accent`):** `#B45309` *(Vàng hổ phách trầm)*

### 3.2. Cặp Font chữ tiếng Việt
- **Tiêu đề tác phẩm & Trích dẫn văn học (`--font-serif`):** `'Lora'`, `'Merriweather'`, `Georgia`, `serif`
- **Giao diện điều khiển, Bảng biểu & Form (`--font-sans`):** `'Be Vietnam Pro'`, `'Inter'`, `system-ui`, `sans-serif`
- **Thang cỡ chữ:** `12px` (Nhãn/Badge) · `14px` (Bảng/Nút) · `16px` (Văn bản đọc chuẩn) · `20px` (Tiêu đề thẻ) · `28px–36px` (Tiêu đề trang).

### 3.3. Thành phần chuẩn (Components)
1. **Nút bấm (Buttons):** Cao tối thiểu `40px–44px` (vùng chạm chuẩn mobile), bo góc `8px` (`Primary`, `Secondary Outline`, `Danger/Archive`, trạng thái `Disabled` mờ `0.5` + `cursor: not-allowed`).
2. **Nhãn 10 trạng thái (Status Badges):**
   - `Hoạt động / Đã xuất bản / Hoàn thành / Đã chấm`: nền `#DCFCE7`, chữ `#166534`
   - `Đang chờ / Chờ duyệt / Chờ chấm / Đang mở`: nền `#FEF3C7`, chữ `#92400E`
   - `Bị từ chối / Yêu cầu viết lại / Lỗi / Quá hạn`: nền `#FEE2E2`, chữ `#991B1B`
   - `Nháp / Lưu trữ / Đã đóng / Đã hủy / Vô hiệu hóa`: nền `#F1F5F9`, chữ `#475569`
3. **Ô nhập liệu & Validation (Forms):** Luôn có `<label for="...">` rõ ràng; khi lỗi hiện viền `#DC2626` kèm dòng chữ giải thích cụ thể ngay dưới ô input.

---

## 4. Quy Chuẩn Responsive & 3 Trạng Thái Tải / Rỗng / Lỗi

### 4.1. Khung lưới Responsive (Desktop vs Tablet vs Mobile)
- **Desktop (`> 1024px`):** Sidebar cố định `250px` bên trái (cho HS/GV/Admin) + vùng nội dung chính tối đa `1200px`; lưới thẻ `3 cột`; màn hình bản đồ/chấm bài chia `2 cột (7:5)`.
- **Tablet (`768px – 1024px`):** Sidebar thu gọn hoặc thanh điều hướng ngang; lưới thẻ chuyển sang `2 cột`.
- **Mobile (`< 768px`):** Menu Hamburger đóng/mở; toàn bộ lưới chuyển về `1 cột`; bảng dữ liệu (`<table>`) bọc trong khung cuộn ngang mượt (`.table-responsive`) hoặc chuyển sang thẻ Card để không bao giờ tràn ngang màn hình.

### 4.2. Ba trạng thái giao diện bắt buộc vẽ trên Figma/Canva và dựng trong Code
- **Trạng thái Đang tải (`Loading`):** Khung Skeleton xám nhấp nháy nhẹ hoặc vòng xoay kèm dòng *"Đang tải dữ liệu học liệu..."*.
- **Trạng thái Rỗng (`Empty`):** Biểu tượng quyển sách mở + thông điệp rõ nguyên nhân (*"Chưa có tác phẩm nào khớp bộ lọc"* hoặc *"Em chưa lập dàn ý nào"*) + **1 nút hành động trực tiếp** (*"Xóa bộ lọc"* / *"Lập dàn ý đầu tiên"*).
- **Trạng thái Lỗi (`Error`):** Khung cảnh báo viền đỏ nhạt nêu rõ sự cố (*"Không thể tải dữ liệu từ máy chủ"*), kèm nút **"Thử lại"** gọi lại hàm tải dữ liệu.
