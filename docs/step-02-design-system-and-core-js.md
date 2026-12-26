# Giải thích chi tiết mã nguồn Bước 2 — Hệ thống Thiết kế CSS & Lõi JavaScript

> **Dự án:** VănFlow — Hệ thống học tập & luyện viết môn Ngữ văn THPT (CSE122)  
> **Nhánh thực hiện:** `feature/step-02-design-system-core-js` → hợp nhất vào `dev`  
> **Chủ đề thẩm mỹ:** **Hoài Cổ & Truyền Thống (Vietnamese Heritage)**  
> **Phạm vi tệp nguồn:** `css/tokens.css`, `css/style.css`, `css/animations.css`, `css/responsive.css`, `js/api.js`, `js/auth.js`, `js/ui.js`

---

## 1. Kiến trúc tổng thể 4 tệp CSS

Để dễ bảo trì, chia việc cho 3 sinh viên (Đỗ Hoành Quang Huy, Trương Quốc Nhật và Nguyễn Tường Thành Nam) và đặc biệt đáp ứng yêu cầu **tách riêng lớp hiệu ứng để tinh chỉnh độc lập** (bằng tay hoặc chuyển trực tiếp cho model **Claude Opus**), toàn bộ CSS của VănFlow được tổ chức thành 4 tệp nạp theo đúng thứ tự:

```html
<link rel="stylesheet" href="css/tokens.css">      <!-- 1. Biến màu, font, kích thước, Light/Dark -->
<link rel="stylesheet" href="css/style.css">       <!-- 2. Bố cục, thành phần UI, Reading Mode -->
<link rel="stylesheet" href="css/animations.css">  <!-- 3. Hiệu ứng, View Transitions, micro-interactions -->
<link rel="stylesheet" href="css/responsive.css">  <!-- 4. Responsive 1024px / 768px / 480px (390px) -->
```

### 1.1. `css/tokens.css` — Biến thiết kế, Dark Mode & Phông chữ Tiếng Việt
- **Chế độ Sáng (Mặc định — Giấy sách cũ & Giấy dó):**
  - `--bg-page: #f5efe0` (vàng be giấy sách cũ)
  - `--bg-surface: #fcf9f2` (trắng ngà giấy dó)
  - `--bg-sidebar: #3b261d` (nâu gỗ trầm cổ điển)
  - `--color-primary: #8c2d19` (đỏ đất / đỏ son trầm), `--color-gold: #c89b3c` (vàng đồng cổ)
  - `--text-main: #261c15` (mực tàu ấm), `--text-muted: #5c493d` (nâu đất dịu)
- **Chế độ Tối (Đọc đêm — Gỗ mun trầm ấm):**
  - Tự động kích hoạt theo hệ điều hành qua `@media (prefers-color-scheme: dark)` (`:root:not([data-theme="light"])`) **và** bật/tắt thủ công qua thuộc tính `:root[data-theme="dark"]`.
  - `--bg-page: #1a1412`, `--bg-surface: #251d19`, `--bg-sidebar: #120d0b`, `--color-primary: #ea8c73`, `--color-primary-btn-bg: #a6361f`, `--text-main: #f3ead8`.
- **Chuẩn phông chữ Tiếng Việt trên Windows (chống lỗi dấu kép của `Georgia`):**
  - `--font-serif: "Lora", Cambria, "Times New Roman", Times, serif;`
  - `--font-sans: "Be Vietnam Pro", "Segoe UI", Arial, Helvetica, sans-serif;`
  - `--font-reading: "Noto Serif", "Lora", Cambria, "Times New Roman", Times, serif;`
  - *Lý do:* Trên Windows, `Georgia` gặp lỗi render dấu kép tiếng Việt (`ệ`, `ộ`, `ữ`, `ậ`). Dự án đặt `Lora` / `Be Vietnam Pro` làm phông chính (khi có mạng) và lùi mượt về `Cambria` / `Segoe UI` / `Arial` khi chạy offline 100%, tuyệt đối **không đặt `Georgia` lên đầu**.

#### Bảng kiểm chứng độ tương phản WCAG AA (`>= 4.5:1`) đo thực tế từ `getComputedStyle` trên Edge Headless

| Thành phần giao diện | Chế độ Sáng (Light) | Chế độ Tối (Dark) | Đạt WCAG AA (`>= 4.5:1`) |
| --- | :---: | :---: | :---: |
| Văn bản chính trên nền trang (`body`) | **14.54 : 1** | **15.24 : 1** | Đạt (AAA) |
| Văn bản phụ trên nền thẻ (`.kpi-card__label`) | **8.07 : 1** | **8.54 : 1** | Đạt (AAA) |
| Nút chính (`.btn--primary` & `.guest-nav a.btn--primary`) | **7.97 : 1** | **6.30 : 1** | Đạt |
| Chữ kem trên nền Sidebar gỗ trầm (`#3B261D` / `#120D0B`) | **12.36 : 1** | **16.15 : 1** | Đạt (AAA) |
| Khối trích dẫn văn học (`.literary-quote__text`) | **15.86 : 1** | **13.85 : 1** | Đạt (AAA) |
| Nhãn `Hoạt động` (`.badge--success`) | **6.49 : 1** | **9.49 : 1** | Đạt |
| Nhãn `Chờ duyệt` (`.badge--warning`) | **6.15 : 1** | **8.95 : 1** | Đạt |
| Nhãn `Bị từ chối` (`.badge--danger`) | **6.80 : 1** | **7.23 : 1** | Đạt |
| Nhãn `Đã lưu trữ` (`.badge--neutral`) | **8.67 : 1** | **7.88 : 1** | Đạt |
| Nhãn `Đang mở nộp` (`.badge--primary`) | **6.71 : 1** | **5.03 : 1** | Đạt |

---

### 1.2. `css/style.css` — Bố cục & Hệ thành phần Văn học Di sản
Tệp được chia rõ 15 phần theo thứ tự từ ngoài vào trong:
1. **Nền giấy dó & Watermark chìm (`body`, `body::before`, `body::after`):** Phủ vân giấy dó `do-paper-texture.svg` lặp gạch nhỏ 160px cùng hoa sen (`lotus-watermark.svg`) ở góc phải trên và tre trúc (`bamboo-watermark.svg`) ở góc trái dưới với `pointer-events: none` và độ mờ dịu `--watermark-opacity: 0.07` (ẩn bớt trên màn hình nhỏ `<= 480px` để đỡ rối mắt).
2. **Tiếp cận (a11y):** Đường viền focus rõ `:focus-visible`, liên kết nhảy thẳng nội dung `.skip-link`, lớp ẩn cho trình đọc màn hình `.sr-only`, vùng chạm tối thiểu cho nút `min-height: 42px`.
3. **Header Khách & Dải phân luồng môn học (`.guest-header`, `.curriculum-ribbon`):**
   - Gồm biểu trưng ấn triện đỏ (`vanflow-seal.svg`), thanh điều hướng Khách và thanh phân luồng riêng **Khối lớp (`Văn 10 · Văn 11 · Văn 12`)** + **Chuyên đề (`Soạn bài · Đọc hiểu · Nghị luận văn học`)**.
   - Lưu ý kỹ thuật: dùng selector `.guest-nav a:not(.btn)` để tránh ghi đè độ ưu tiên (specificity) lên nút `.btn--primary` đặt trong thanh điều hướng.
4. **Bố cục Vai trò (`.app-layout`, `.sidebar`, `.topbar`, `.app-footer`):** Lưới 2 cột với Sidebar gỗ trầm dính (`position: sticky`), viền phải vàng đồng `2px solid var(--color-gold)`, và ngăn kéo trượt trên Mobile.
5. **Khối trích dẫn văn học (`.literary-quote`):** Khung viền trái đỏ son `5px`, phông chữ có chân in nghiêng, kết hợp 2 họa tiết SVG mờ (`quote-mark.svg` góc trái trên và `corner-ornament.svg` xoay 180° góc phải dưới).
6. **Chế độ Tập trung đọc (`.reading-toolbar`, `.work-reader`, `body.is-reading-zen`):** Dùng biến động `--reading-size`, `--reading-font`, `--reading-line-height: 1.9`. Khi bật `body.is-reading-zen`, toàn bộ Sidebar/Header/Topbar/Footer và các khối gắn `.zen-hide` tự ẩn để căn giữa trang đọc tối đa `820px`.
7. **Gallery & Lightbox (`.gallery-grid`, `.gallery-card`, `dialog.vf-modal`)** và **4 công cụ tương tác Mục 11:** Bản đồ SVG (`.svg-map-stage`, `.map-node`, `.map-tooltip`), Stepper + Kéo-thả dàn ý (`.stepper`, `.outline-item.is-dragover`), Trắc nghiệm (`.quiz-option.is-correct/.is-wrong`), Biểu đồ thanh Rubric (`.bar-row`, `.bar-fill`).

---

### 1.3. `css/animations.css` — Lớp Hiệu ứng & Vi tương tác Độc lập (Dành riêng để tinh chỉnh)
> **Ghi chú dành cho việc tinh chỉnh thẩm mỹ (hoặc chuyển sang Claude Opus):** Bạn chỉ cần chỉnh sửa tệp `css/animations.css` (và các biến tốc độ `--ease-heritage`, `--dur-fast/base/slow` trong `css/tokens.css`). Toàn bộ bố cục và logic JS vẫn an toàn tuyệt đối.

- **Cross-Document View Transitions:** `@view-transition { navigation: auto; }` kèm `::view-transition-old(root)` và `::view-transition-new(root)` giúp chuyển mượt giữa 20 trang HTML trên trình duyệt hỗ trợ (Edge/Chrome mới).
- **Keyframes mang bản sắc Văn học Việt:**
  - `vf-seal-stamp`: Ấn triện đỏ đóng nhẹ xuống góc logo khi tải trang.
  - `vf-ink-unroll`: Vệt mực tàu `.ink-divider` trải ngang mềm mại từ tâm.
  - `vf-fade-up`: Khối nội dung `.vf-reveal` nổi lên theo thứ tự `--stagger-index` (trễ 65ms mỗi thẻ).
  - `vf-shimmer`, `vf-toast-in`, `vf-modal-pop`: Hiệu ứng tải skeleton giấy dó, thông báo nổi trượt ngang, hộp thoại bật mở mượt.
- **Micro-interactions:** Phản hồi nhấn nút `.btn:active`, nâng thẻ `.vf-card-lift:hover`, phóng nhẹ tranh minh họa `.gallery-card:hover img`.
- **Tôn trọng người dùng giảm chuyển động:** `@media (prefers-reduced-motion: reduce)` tắt toàn bộ animation/transform và rút `transition-duration: 0.01ms !important` để đảm bảo chuẩn a11y.

---

### 1.4. `css/responsive.css` — Đáp ứng đa thiết bị (0 tràn ngang)
- **Tablet (`<= 1024px`):** Lưới 4/3 cột thu về 2 cột; bố cục chia tỷ lệ `.split-7-5`, `.split-4-8` xếp dọc 1 cột; Sidebar thu còn `228px`.
- **Mobile phổ thông (`<= 768px`):** Sidebar chuyển thành ngăn kéo trượt cố định (`.sidebar.is-open`) kèm lớp nền mờ `.sidebar-backdrop`; `.guest-header` chuyển `position: static` để không chiếm chiều cao màn hình nhỏ; mọi lưới về 1 cột; `.filter-bar` và `.stepper` xếp dọc dễ bấm.
- **Điện thoại nhỏ (`<= 480px`, tối ưu mốc kiểm thử `390px`):** Tắt watermark nền, chuyển `.topbar` về `static`, sắp `.toolbar-utilities` thành lưới 2×2 gọn gàng (`grid-template-columns: repeat(2, minmax(0, 1fr))`) để 4 nút điều khiển hiển thị đủ chữ, không bị cắt hay tràn ngang.

---

## 2. Kiến trúc 3 mô-đun JavaScript lõi

Mọi trang HTML nạp lõi JS theo đúng thứ tự phụ thuộc:

```html
<script src="assets/data/seed-data.js"></script> <!-- 1. Dữ liệu gốc offline 100% -->
<script src="js/api.js"></script>                <!-- 2. Tầng CRUD Mock API -->
<script src="js/auth.js"></script>               <!-- 3. Xác thực & Phân quyền 4 vai trò -->
<script src="js/ui.js"></script>                 <!-- 4. Khung giao diện, Reading Mode, Validation -->
```

### 2.1. `js/api.js` (`window.VanFlowAPI`) — Tầng Mock API kép & Lưu trữ mềm
- **Chế độ mặc định — Offline 100% qua `LocalStorage` (`vanflow_db_v2`):**
  - Khởi tạo tức thì từ `window.VANFLOW_SEED_DB` (từ `seed-data.js`) hoặc dự phòng đọc `./db.json`.
  - Không tự động gọi `localhost:3000` khi chạy trên Live Server / GitHub Pages / `file://` → đảm bảo **0 lỗi mạng `ERR_CONNECTION_REFUSED` trong Console**.
- **Chế độ JSON Server tùy chọn:** Khi chạy lệnh `npm run api` trên máy có Node.js, chỉ cần mở URL kèm `?api=json-server`, chạy trên cổng `3000`, hoặc gọi `VanFlowAPI.useJsonServer(true)` — toàn bộ `getAll / getById / create / update / archive / remove` lập tức giao tiếp thật với `http://localhost:3000`.
- **Nghiệp vụ chuẩn Mục 09 & Mục 10:**
  - `getAll(resource, { includeArchived, filters, search, searchFields, sortBy, sortDir })`: mặc định tự ẩn các bản ghi `status === 'archived'`, hỗ trợ lọc đa trường, tìm kiếm không phân biệt hoa thường và sắp xếp.
  - `create` / `update`: tự sinh `id` tăng dần và tự cập nhật mốc thời gian ISO `createdAt`, `updatedAt`.
  - `archive(resource, id, nextStatus = 'archived')`: **lưu trữ mềm / đóng / hủy / vô hiệu hóa** bằng `PATCH` trạng thái thay cho xóa cứng.
  - `recalcStudentEssayAvg(studentId)`: tự động tính lại điểm trung bình bài viết của Học sinh từ các bài nộp chưa lưu trữ có điểm số, sau đó cập nhật ngay vào bảng `users`.
  - **Bộ giả lập trạng thái (Demo State Simulator):** `setDemoState('normal' | 'empty' | 'error')` giúp kiểm thử giao diện Rỗng và Lỗi trên cả 20 màn hình chỉ bằng 1 cú chọn.

### 2.2. `js/auth.js` (`window.VanFlowAuth`) — Xác thực, Duyệt Giáo viên & Route Guard 403
- Lưu phiên người dùng tại `localStorage['vanflow_current_user_v2']` và **tự động loại bỏ trường `password`** trước khi lưu (`delete safeUser.password`).
- **`login(email, password)`:** Kiểm tra chặt đủ 4 trạng thái tài khoản:
  - `active`: Đăng nhập thành công và trả đường dẫn trang chủ đúng vai trò (`ROLE_HOME`).
  - `pending`: Chặn đăng nhập và thông báo tài khoản Giáo viên đang chờ Quản trị viên phê duyệt.
  - `rejected`: Chặn đăng nhập và hiển thị rõ **lý do từ chối (`rejectReason`)** của Quản trị viên.
  - `disabled`: Chặn đăng nhập và báo tài khoản đã bị vô hiệu hóa.
- **`register(...)`:** Kiểm tra trùng email; nếu đăng ký **Học sinh** thì `status: 'active'` và vào thẳng hệ thống; nếu đăng ký **Giáo viên** thì gán `status: 'pending'` (không tự đăng nhập) chờ Admin duyệt ở `admin-user-management.html`.
- **`checkAccess(allowedRoles)` & `requireRole(allowedRoles)`:**
  - Chưa đăng nhập → mã `401`, chuyển sang `pages/login.html`.
  - Đã đăng nhập nhưng trái vai trò (ví dụ Học sinh mở trang Admin) → mã `403`, chuyển sang `pages/403.html`.
- **`quickSwitchRole(role)`:** Chuyển nhanh Khách / Học sinh / Giáo viên / Quản trị viên phục vụ chấm bài và quay video OBS.

### 2.3. `js/ui.js` (`window.VF`) — Hệ thành phần UI, Reading Mode & Validation
- **Đường dẫn đa cấp an toàn (`VF.url`, `VF.asset`):** Tự phát hiện trang đang ở gốc (`/index.html`) hay trong `/pages/*.html` để nối tiền tố `../` hoặc `pages/` chính xác, tránh gãy link/ảnh trên cả local lẫn GitHub Pages.
- **Bảo mật XSS (`VF.escapeHtml`) & 17 nhãn trạng thái (`VF.statusBadge`):** Mọi dữ liệu người dùng nhập trước khi chèn HTML đều được mã hóa ký tự đặc biệt; 17 trạng thái (`active`, `published`, `visible`, `graded`, `done`, `completed`, `pending`, `submitted`, `open`, `rejected`, `revision`, `late`, `draft`, `closed`, `cancelled`, `archived`, `disabled`) được ánh xạ thống nhất toàn hệ thống.
- **Bộ máy Chế độ đọc (`VF.reading`):**
  - `toggleTheme()`: chuyển Sáng/Tối và đồng bộ nhãn mọi nút `[data-theme-toggle]`.
  - `stepFontSize(±0.08)` / `resetFontSize()`: tăng/giảm cỡ chữ `--reading-size` trong biên an toàn `[0.92rem, 1.44rem]` và lưu `localStorage`.
  - `toggleReadingFont()`: chuyển qua lại phông Có chân (`Lora`/`Cambria`) và Không chân (`Be Vietnam Pro`/`Segoe UI`).
  - `toggleZenMode()`: bật/tắt tập trung đọc, hỗ trợ nhấn phím `Esc` để thoát nhanh.
  - `mountReadingToolbar(hostEl)`: gắn trọn thanh công cụ đọc vào trang, có cờ `dataset.vfReadingBound` chống gắn trùng sự kiện khi chuyển tác phẩm.
- **Trích dẫn & Gallery Lightbox:**
  - `VF.renderBlockquote(quoteOrText, source)`: hỗ trợ cả đối tượng `{ text, source }` trực tiếp từ `db.json` lẫn 2 chuỗi riêng lẻ.
  - `VF.renderGalleryGrid(containerEl, items)`: dựng lưới tranh minh họa SVG và tự tạo hộp thoại `<dialog id="vfGalleryLightbox">` chuẩn HTML5 để phóng to từng tranh.
- **Khung bố cục dùng chung:** `VF.initGuestLayout` (Header Khách + dải `Văn 10/11/12` & Chuyên đề + Footer) và `VF.initRoleLayout` (Sidebar gỗ trầm + Topbar + Route Guard + Drawer Mobile).
- **Trạng thái & Kiểm tra biểu mẫu:** `VF.renderLoading`, `VF.renderEmpty`, `VF.renderError`, `VF.toast`, `VF.renderBarList`, và `VF.validateForm` (hỗ trợ `required`, `minLength`, `maxLength`, `email`, `min`, `max`, `custom`, tự focus ô lỗi đầu tiên).

---

## 3. Kết quả kiểm thử đa vòng trên Microsoft Edge Headless

Bước 2 đã được chạy kiểm thử tự động **2 vòng sửa lỗi — 3 cấu hình màn hình** (`Desktop 1280px Sáng`, `Desktop 1280px Tối`, và `Mobile 390px chuẩn xác` thông qua khung iframe 390px) kèm kiểm tra trực quan từng ảnh chụp PNG:

### Các lỗi phát hiện qua kiểm thử & cách đã khắc phục
1. **Độ ưu tiên CSS trên nút Đăng nhập ở Header:** `.guest-nav a` (`0,1,1`) từng thắng `.btn--primary` (`0,1,0`). Đã sửa thành `.guest-nav a:not(.btn)` giúp độ tương phản nút Đăng nhập đạt **7.97 : 1** (Sáng) và **6.30 : 1** (Tối).
2. **Độ tương phản nhãn `.badge--primary` ở Dark Mode:** Nâng sắc đỏ son Dark Mode từ `#e07a60` lên `#ea8c73`, đưa tương phản từ `4.27:1` lên **5.03 : 1** (đạt chuẩn WCAG AA).
3. **Ngăn lỗi mạng Console khi không chạy JSON Server:** Chuyển `api.js` sang ưu tiên `LocalStorage` mặc định (JSON Server kích hoạt chủ động qua `?api=json-server` hoặc `useJsonServer()`), đảm bảo **0 lỗi Console**.
4. **`renderBlockquote` hiển thị `[object Object]` khi nhận trực tiếp `work.featuredQuote`:** Đã nâng cấp `VF.renderBlockquote` tự nhận diện cả đối tượng `{ text, source }` lẫn chuỗi đơn.
5. **Tối ưu Header trên điện thoại `390px`:** Bỏ `position: sticky` của `.guest-header` và `.topbar` trên màn hình nhỏ và sắp `.toolbar-utilities` theo lưới `2×2` để không cắt chữ và giữ `scrollWidth (375px) <= innerWidth (390px)`.

### Tổng hợp kết quả kiểm thử cuối cùng (Vòng 2 — Đạt 100%)
- **Console trình duyệt:** `0` lỗi (`consoleErrors: []`, `Edge Stderr CONSOLE lines: 0`).
- **Hình ảnh SVG:** `5/5` tải thành công (`naturalWidth > 0`, `0` ảnh vỡ).
- **Tràn ngang:** `overflowX: false` ở cả `1280px` (`1239 <= 1254`) và khung `390px` chính xác (`375 <= 390`).
- **Tương phản WCAG AA:** `allContrastPassAA: true` trên cả Light Mode và Dark Mode (11/11 phép đo `>= 4.5:1`).
- **Chức năng JS lõi:** Reading Mode (`A+`/`A-`/`A`/Font/Dark/Zen+`Esc`), Lightbox `<dialog>`, CRUD + `archive` + `recalcStudentEssayAvg (7.25)` + Demo State (`empty`/`error`), Auth 4 vai trò + chặn `403` + chặn `pending`/`rejected`/`disabled` + đăng ký GV `pending`, và `VF.validateForm` đều đạt **100%**.

---

## 4. Gợi ý trả lời vấn đáp nhanh cho Bước 2

1. **Hỏi:** *Vì sao bạn tách riêng `css/tokens.css` và `css/animations.css` thay vì viết gộp 1 tệp?*  
   **Đáp:** `tokens.css` tập trung toàn bộ biến màu (Light/Dark), phông chữ và khoảng cách nên đổi giao diện hay bảo đảm tương phản WCAG chỉ cần sửa 1 nơi. `animations.css` tách riêng lớp hiệu ứng (View Transitions, keyframes, micro-interactions, `prefers-reduced-motion`) để dễ tinh chỉnh thẩm mỹ mà không ảnh hưởng bố cục hay dữ liệu.
2. **Hỏi:** *Trang web có chạy được khi không bật JSON Server hoặc đẩy lên GitHub Pages không?*  
   **Đáp:** Có. `js/api.js` thiết kế theo kiến trúc Mock API kép: mặc định đọc/ghi trực tiếp trên `LocalStorage` được khởi tạo từ `seed-data.js` (đồng bộ 100% với `db.json`), nên chạy offline hoàn toàn và không phát sinh lỗi mạng; khi cần chấm với `JSON Server`, chỉ cần thêm `?api=json-server` sau địa chỉ URL.
3. **Hỏi:** *Làm sao hệ thống ngăn Học sinh tự gõ đường dẫn trang Quản trị viên?*  
   **Đáp:** Mọi trang có vai trò đều gọi `VF.initRoleLayout({ allowedRoles: [...] })`, bên trong gọi `VanFlowAuth.requireRole()`. Nếu chưa đăng nhập hệ thống chuyển về `login.html` (401); nếu sai vai trò hệ thống lập tức chặn và chuyển sang `403.html` (403 Forbidden).
