# Giải thích chi tiết mã nguồn Bước 3 — 7 Trang Khách & Trang Dùng Chung

> **Dự án:** VănFlow — Hệ thống học tập & luyện viết môn Ngữ văn THPT (CSE122)  
> **Nhánh thực hiện:** `feature/step-03-guest-shared-pages` → hợp nhất vào `dev`  
> **Phạm vi:** 7 trang HTML hoàn chỉnh (Khách & Dùng chung) + 6 mô-đun JS chuyên biệt (gồm động cơ Bản đồ SVG tái sử dụng cho Bước 4)

---

## 1. Bản đồ tệp mã nguồn Bước 3

| STT | Màn hình HTML | Mô-đun JS phụ trách | Vai trò truy cập | Nhiệm vụ chính |
| :---: | :--- | :--- | :--- | :--- |
| 1 | `index.html` | `js/modules/home.js` | Khách / Tất cả | Trang chủ, phân luồng `Văn 10/11/12` & Chuyên đề, lọc đa tiêu chí, Gallery + Lightbox |
| 2 | `pages/visitor-preview.html` | `js/modules/visitor-preview.js`, `js/modules/svg-map.js` | Khách / Tất cả | Đọc thử tác phẩm, Reading Mode (`A−`/`A+`/`Zen`/`Dark`), Bản đồ SVG tương tác mẫu, Gallery |
| 3 | `pages/login.html` | `js/modules/auth-pages.js` | Khách | Đăng nhập 4 vai trò, kiểm tra chặn `pending`/`rejected`/`disabled`, bảng điền nhanh tài khoản mẫu |
| 4 | `pages/register.html` | `js/modules/auth-pages.js` | Khách | Đăng ký Học sinh (`active` ngay) hoặc Giáo viên (`pending` chờ Quản trị viên duyệt) |
| 5 | `pages/profile.html` | `js/modules/profile.js` | Học sinh, Giáo viên, Admin | Xem chỉ số cá nhân, cập nhật thông tin hồ sơ (CRUD `PATCH`), đổi mật khẩu có kiểm tra mật khẩu cũ |
| 6 | `pages/403.html` | `js/modules/error-pages.js` | Tất cả | Thông báo từ chối truy cập trái vai trò (RBAC), hiện tên/vai trò hiện tại & nút quay về đúng trang chủ |
| 7 | `pages/404.html` | `js/modules/error-pages.js` | Tất cả | Thông báo không tìm thấy trang với điều hướng quay về Trang chủ / Đọc thử / Đăng nhập |

---

## 2. Giải thích chi tiết kiến trúc từng nhóm màn hình

### 2.1. Trang chủ (`index.html` + `js/modules/home.js`)
- **Đồng bộ thanh phân luồng trên Header với Bộ lọc:** Khi người dùng bấm nhanh các nút `Văn 10`, `Văn 11`, `Văn 12` hoặc `Soạn bài`, `Đọc hiểu`, `Nghị luận văn học` ở dải `.curriculum-ribbon`, `home.js` đọc tham số `?grade=` và `?track=` từ `URLSearchParams`, tự động điền sẵn vào ô chọn tương ứng và gọi `VF.api.getAll('works', { filters, search })`.
- **Chỉ số thống kê động & Trích dẫn nổi bật:** 4 thẻ KPI (Tác phẩm, Mắt xích Bản đồ SVG, Tranh minh họa, Câu hỏi Quiz) lấy trực tiếp số lượng từ dữ liệu thật `db.json` / `LocalStorage`; khối Blockquote hiển thị câu trích dẫn nổi bật đầu tiên trong tập kết quả lọc.
- **Gallery đồng bộ theo bộ lọc:** Mục **Bộ sưu tập Minh họa Văn học Việt Nam** lọc theo tập `workId` đang hiển thị và dùng `VF.renderGalleryGrid` để bấm **Phóng to** mở hộp thoại `<dialog id="vfGalleryLightbox">`.
- **Đầy đủ 3 trạng thái Loading / Empty / Error:** Hỗ trợ kiểm thử trực tiếp bằng menu giả lập `API: Bình thường / Rỗng / Lỗi` ở góc trên phải.

### 2.2. Đọc thử & Động cơ Bản đồ SVG tái sử dụng (`pages/visitor-preview.html`, `js/modules/visitor-preview.js`, `js/modules/svg-map.js`)
- **Tách riêng động cơ `js/modules/svg-map.js` (`window.VanFlowSvgMap.mountInteractiveMap`):**
  - Được thiết kế tái sử dụng trực tiếp cho cả `visitor-preview.html` (Bước 3) và `student-work-view.html` (Bước 4) để tránh trùng lặp mã.
  - **Vẽ cạnh nối cong thông minh (Quadratic Bezier):** Tự động nối nút `relation` giữa `fromNodeId` và `toNodeId` bằng nét liền đỏ son (`#8c2d19`), nối nút `event` với nhân vật liên quan (`characterId`) bằng nét đứt vàng đồng (`#c89b3c`), hoặc nối mạch diễn biến liên tiếp đối với tác phẩm thơ trữ tình như *Tây Tiến*.
  - **Mã hóa kép hình dạng + màu sắc (chuẩn tiếp cận WCAG):**
    - `character` (Nhân vật): khung bầu dục (`rx="23"`), nền đỏ son `#8c2d19`, biểu tượng `👤`.
    - `event` (Sự kiện): khung chữ nhật bo nhẹ (`rx="8"`), nền nâu gỗ `#3b261d`, biểu tượng `📜`.
    - `relation` (Mối liên hệ): khung bo trung bình (`rx="14"`), nền xanh lá tre `#3a5240`, biểu tượng `🔗`.
  - **Tương tác & Tiếp cận bàn phím:** Mỗi nút SVG gắn `tabindex="0"`, `role="button"`, `aria-label`, `aria-pressed`; hỗ trợ di chuột hiện `.map-tooltip`, bấm chuột hoặc nhấn `Enter` / `Space` để mở bảng phân tích chi tiết (tự động nạp thêm hồ sơ `characters` liên kết: đặc điểm tính cách, quan hệ, và trích dẫn tiêu biểu) cùng 4 nút lọc loại mắt xích (`Tất cả`, `Nhân vật`, `Sự kiện`, `Mối liên hệ`).
- **Tích hợp đầy đủ Reading Mode:** Thanh `VF.reading.mountReadingToolbar` đặt ngay trên văn bản `.work-reader`, các khu vực phụ gắn lớp `.zen-hide` để khi bật **Tập trung đọc (Zen)** chỉ còn lại trang đọc giấy dó rộng `820px` (nhấn `Esc` để thoát).

### 2.3. Đăng nhập & Đăng ký 4 vai trò (`pages/login.html`, `pages/register.html`, `js/modules/auth-pages.js`)
- **Trang Đăng nhập (`login.html`):**
  - Kiểm tra hợp lệ đầu vào bằng `VF.validateForm` (định dạng email, mật khẩu tối thiểu 6 ký tự).
  - Xử lý rõ ràng 4 trạng thái từ `VanFlowAuth.login`: `active` (chuyển thẳng về Dashboard theo vai trò), `pending` (hộp cảnh báo vàng báo Giáo viên đang chờ duyệt), `rejected` (hộp đỏ hiển thị đúng `rejectReason` của Admin), và `disabled` (báo tài khoản bị vô hiệu hóa).
  - Tích hợp cột **Tài khoản mẫu kiểm thử nhanh** giúp bấm 1 lần điền sẵn tài khoản Học sinh / Giáo viên / Admin hoặc 3 trạng thái bị chặn khi trình diễn và quay video OBS.
- **Trang Đăng ký (`register.html`):**
  - Khi người dùng đổi chọn vai trò sang **Giáo viên Ngữ văn**, hộp lưu ý `#teacherApprovalNotice` tự hiện ra giải thích quy trình duyệt `pending`.
  - Kiểm tra trùng email và khớp mật khẩu xác nhận qua quy tắc `custom` trong `VF.validateForm`.
  - Học sinh đăng ký xong được gán `status: 'active'` và đăng nhập ngay; Giáo viên được lưu với `status: 'pending'`, **không tự đăng nhập**, chờ Quản trị viên phê duyệt ở Bước 5.

### 2.4. Hồ sơ cá nhân & Trang lỗi 403 / 404 (`profile.html`, `403.html`, `404.html`)
- **`pages/profile.html` + `js/modules/profile.js`:**
  - Bảo vệ bằng `VF.initRoleLayout({ pageKey: 'profile', allowedRoles: ['student', 'teacher', 'admin'] })` — khách chưa đăng nhập tự chuyển về `login.html`.
  - Hiển thị đầy đủ Sidebar gỗ trầm theo vai trò, 3 thẻ KPI cá nhân (với Học sinh hiện điểm viết trung bình, số bài viết và số lượt Quiz).
  - Cho phép sửa Họ tên / Lớp / Trường lưu thật vào `VanFlowAPI.update('users', id, ...)` và đồng bộ tức thì vào phiên `VanFlowAuth.setCurrentUser`; biểu mẫu đổi mật khẩu xác minh mật khẩu cũ trước khi cập nhật.
- **`pages/403.html` & `pages/404.html` + `js/modules/error-pages.js`:**
  - Trang `403.html` đọc phiên hiện tại để hiển thị chính xác người dùng đang mang vai trò gì (ví dụ *Nguyen Van A — Học sinh*), cung cấp nút quay về đúng trang chủ vai trò hoặc đăng xuất đổi tài khoản.

---

## 3. Kết quả kiểm thử đa vòng trên Microsoft Edge Headless

### 3.1. Tinh chỉnh phát hiện qua kiểm tra ảnh chụp Vòng 1 → Khắc phục ở Vòng 2
1. **Nút `☰ Menu` xuất hiện trên màn hình Desktop 1280px (`profile.html`):** Do `.btn { display: inline-flex }` viết sau `.mobile-menu-btn { display: none }` trong `css/style.css`. Đã nâng độ ưu tiên thành `.btn.mobile-menu-btn { display: none }` trên Desktop và `display: inline-flex` trong `@media (max-width: 768px)`.
2. **Thanh Header Khách xuống 2 dòng ở 1280px:** Thu gọn khoảng đệm `.guest-header__inner`, `.guest-nav a:not(.btn)` và `.util-select` giúp toàn bộ Header Khách nằm gọn trên **1 hàng ngang duy nhất** ở mốc `1280px`.
3. **Nhãn dài trên nút Bản đồ SVG bị rút gọn dấu `...`:** Nới chiều rộng tối đa của nút SVG từ `212px` lên `248px` (hiển thị trọn *Đêm đông cắt dây cứu A Phủ*).
4. **Khoảng trống nhỏ dưới Footer ở trang ngắn (`login.html`, `403.html`):** Thiết lập `body { display: flex; flex-direction: column }` và `.container { flex: 1; width: 100% }` để Footer luôn bám sát mép đáy khung nhìn.

### 3.2. Kết quả kiểm thử tự động Vòng 2 (Đạt 100% trên cả 7 trang)
- **Kiểm tra cấu trúc & HTML5 trên Desktop `1280px` (`7/7` trang đạt):**
  - `overflowX: false` (0 tràn ngang), `hasMetaDesc: true`, `hasMain: true`, `hasFooter: true`, `h1Count: 1`, `headingSkip: false` (không nhảy cấp heading), `brokenImgs: []` (`100%` ảnh tải với `naturalWidth > 0`), `errors: []` (`0` lỗi Console; `Edge Stderr CONSOLE lines: 0`).
- **Kiểm tra khung Mobile `390px` chính xác (`7/7` trang đạt):**
  - Mọi trang đều có `innerWidth: 390`, `scrollWidth <= 390` (`overflowX: false`), `0` ảnh vỡ, `0` lỗi Console.
- **Kiểm thử tương tác E2E thực tế (`5/5` nhóm nghiệp vụ đạt):**
  - `homeFilter`: Lọc từ `7` tác phẩm → `3` tác phẩm Văn 12 → tìm `"Tô Hoài"` còn `1` tác phẩm.
  - `visitorPreview`: Đủ `5` mắt xích SVG cho *Vợ chồng A Phủ*, bấm nút #2 đổi chi tiết sang *Đêm tình mùa xuân*, bấm `A+` đổi `--reading-size` thành `1.16rem`, bật Zen Mode và thoát bằng phím `Escape`.
  - `loginStates`: Chặn tài khoản `nguyenthuha@vanflow.edu.vn` (`Chờ duyệt`) và chặn `doquanghuy@vanflow.edu.vn` kèm hiển thị đúng `Lý do:`.
  - `registerTeacherPending`: Chọn vai trò Giáo viên hiện hộp lưu ý, tạo tài khoản ở trạng thái `pending`, không tự đăng nhập.
  - `profileCrud` & `page403`: Chặn khách chưa đăng nhập về `login.html`; sau khi đăng nhập Học sinh thì dựng đủ `6` liên kết Sidebar, cập nhật trường thành *THPT Chuyên Chu Văn An* lưu bền vào LocalStorage, và `403.html` hiện đúng ngữ cảnh *Nguyen Van A (Học sinh)*.

---

## 4. Gợi ý trả lời vấn đáp nhanh cho Bước 3

1. **Hỏi:** *Bản đồ tác phẩm SVG hoạt động thế nào khi không dùng thư viện đồ họa ngoài?*  
   **Đáp:** Mô-đun `js/modules/svg-map.js` đọc mảng `workNodes` (tọa độ `x, y`, loại nút `character`/`event`/`relation`) và `characters` từ `db.json`, tự sinh thẻ `<svg viewBox="0 0 680 350">` với đường cong `<path d="M ... Q ...">`, nhóm `<g class="map-node" tabindex="0" role="button">`, sự kiện hover tooltip và click/Enter để mở bảng phân tích chi tiết.
2. **Hỏi:** *Vì sao bạn tách riêng `js/modules/svg-map.js` ngay ở Bước 3?*  
   **Đáp:** Vì cả trang Đọc thử của Khách (`visitor-preview.html`) lẫn trang Đọc hiểu của Học sinh (`student-work-view.html` ở Bước 4) đều cần Bản đồ SVG tương tác. Tách thành mô-đun dùng chung giúp tránh lặp code (DRY) và bảo đảm nhất quán giao diện.
3. **Hỏi:** *Quy trình đăng ký Giáo viên có gì khác Học sinh?*  
   **Đáp:** Học sinh đăng ký xong có `status: 'active'` và vào thẳng hệ thống; còn Giáo viên được gán `status: 'pending'`, hệ thống chặn đăng nhập cho tới khi Quản trị viên phê duyệt (hoặc từ chối kèm lý do cụ thể hiển thị lại ở màn hình đăng nhập).
