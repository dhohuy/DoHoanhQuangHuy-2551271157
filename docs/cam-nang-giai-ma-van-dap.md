# Cẩm Nang Giải Mã Mã Nguồn & Trả Lời Vấn Đáp — Dự Án VănFlow (`CSE122`)

> **Mục đích tài liệu này:** Giúp bạn hiểu **tận gốc cách từng tệp và từng trang web trong VănFlow được tạo nên như thế nào**, nắm vững câu trả lời cho mọi câu hỏi vấn đáp của giảng viên, và tự tay **sửa code / làm lại trực tiếp trong 5–10 phút** khi bảo vệ hoặc quay Video OBS.

---

## PHẦN 1. BỨC TRANH TỔNG THỂ: MỘT TRANG WEB TRONG VĂNFLOW ĐƯỢC TẠO NÊN NHƯ THẾ NÀO?

Toàn bộ **20 trang HTML** của VănFlow đều được xây dựng bằng **HTML5 + CSS3 + Vanilla JavaScript thuần** (không dùng framework phức tạp) và tuân theo **cùng một công thức 5 bước chuẩn mực**. Khi hiểu công thức 5 bước này, bạn đã hiểu được 80% toàn bộ dự án:

### Bước 1: Khung xương HTML ngữ nghĩa (`.html`) nạp đúng 4 tệp JavaScript theo thứ tự
Mỗi tệp `.html` có cấu trúc rất gọn (chỉ khoảng 40–90 dòng):
1. `<head>` nạp 2 tệp CSS: `style.css` (giao diện & màu sắc) trước, `responsive.css` (co giãn màn hình) sau để `@media` ghi đè được kiểu mặc định.
2. `<body>` chỉ đặt các khung chứa ngữ nghĩa (`<aside id="appSidebar">`, `<header id="appTopbar">`, `<main id="mainContent">`, `<footer id="appFooter">`).
3. Cuối `<body>` luôn nạp đúng **4 thẻ `<script>` theo thứ tự bắt buộc**:
   ```html
   <script src="../assets/data/seed-data.js"></script> <!-- 1. Dữ liệu gốc dự phòng từ db.json -->
   <script src="../js/api.js"></script>                <!-- 2. Bộ gọi API CRUD (VanFlowAPI) -->
   <script src="../js/main.js"></script>               <!-- 3. Khung menu, phân quyền, validation (VF) -->
   <script src="../js/modules/ten-man-hinh.js"></script> <!-- 4. Logic riêng của đúng màn hình đó -->
   ```
   - *Vì sao phải theo thứ tự này?* Vì `api.js` cần đọc `VANFLOW_SEED_DB` từ `seed-data.js`; `main.js` gọi `VanFlowAPI` để đăng nhập/nạp dữ liệu; và tệp `modules/*.js` cuối cùng mới dùng cả `VanFlowAPI` lẫn `VF` để vẽ giao diện.

### Bước 2: Dựng khung điều hướng & Kiểm tra quyền truy cập (`VF.initGuestLayout` / `VF.initRoleLayout`)
- Với trang công khai (`index.html`, `visitor-preview.html`, `login.html`, `register.html`): gọi `VF.initGuestLayout(...)` để tự động chèn thanh `<header>` công khai và `<footer>`.
- Với trang theo vai trò (`student-*`, `teacher-*`, `admin-*`): gọi `VF.initRoleLayout({ pageKey, allowedRoles, title, subtitle })`. Hàm này gọi `VF.auth.requireRole(allowedRoles)`:
  - Chưa đăng nhập → tự chuyển về `pages/login.html`.
  - Đăng nhập sai vai trò (ví dụ Học sinh cố gõ URL vào `admin-dashboard.html`) → tự đẩy sang `pages/403.html`.
  - Đúng vai trò → tự vẽ Sidebar bên trái (tô sáng đúng trang đang mở `is-active`), Topbar bên trên và trả về thông tin `user` đang đăng nhập.

### Bước 3: Tải dữ liệu bất đồng bộ & Bắt đủ 3 trạng thái (`Đang tải → Rỗng / Lỗi / Thành công`)
Mọi màn hình đều có hàm `loadData()` viết theo khuôn mẫu `async / await` + `try / catch`:
```js
VF.renderLoading(host, 'Đang tải dữ liệu...'); // 1. Hiện vòng xoay Loading ngay lập tức
try {
  const [works, genres] = await Promise.all([  // 2. Tải song song từ Mock API
    VanFlowAPI.getAll('works'),
    VanFlowAPI.getAll('genres')
  ]);
  if (!works.length) {
    VF.renderEmpty(host, 'Chưa có dữ liệu', 'Mô tả...', 'Nút hành động', callback); // 3. Trạng thái Rỗng
    return;
  }
  renderUI(works, genres); // 4. Có dữ liệu -> Vẽ HTML ra màn hình
} catch (err) {
  VF.renderError(host, err.message, loadData); // 5. Trạng thái Lỗi kèm nút "Thử lại"
}
```

### Bước 4: Vẽ giao diện động từ mảng dữ liệu (`Array.map().join('')` + Chống XSS)
- Dùng Template Literals (`` `...` ``) kết hợp `.map(...).join('')` để biến mảng JSON thành chuỗi thẻ HTML và gán vào `container.innerHTML`.
- **Điểm bảo mật quan trọng khi vấn đáp:** Mọi dữ liệu chữ lấy từ người dùng hoặc API đều bọc qua hàm `VF.escapeHtml(...)` để biến các ký tự `< > & " '` thành thực thể an toàn, ngăn chặn lỗi chèn mã độc XSS.

### Bước 5: Lắng nghe sự kiện (`addEventListener`), Kiểm tra biểu mẫu (`VF.validateForm`) & Gọi CRUD
- Bắt sự kiện `submit`, `click`, `input`, `change`.
- Trước khi lưu biểu mẫu, luôn gọi `VF.validateForm(form, rules)` để kiểm tra rỗng, độ dài, email, số tối thiểu, trùng lặp. Nếu sai thì viền ô input chuyển đỏ (`.is-invalid`) và chèn thẻ `<p class="field-error">` ngay bên dưới.
- Khi hợp lệ → gọi `VanFlowAPI.create(...)`, `VanFlowAPI.update(...)` hoặc `VanFlowAPI.archive(...)` → cập nhật mảng trên bộ nhớ → gọi `VF.toast('...', 'success')` thông báo nổi và vẽ lại giao diện ngay mà không cần tải lại cả trang!

---

## PHẦN 2. GIẢI MÃ 5 TỆP NỀN TẢNG DÙNG CHUNG (GIẢNG VIÊN CHẮC CHẮN HỎI)

### 1. `db.json` và `assets/data/seed-data.js` — Cơ sở dữ liệu 13 thực thể
- Chứa **78 bản ghi mẫu** chia vào **13 bảng** (`users`, `genres`, `topics`, `works`, `characters`, `workNodes`, `outlines`, `studentOutlines`, `writingTasks`, `essaySubmissions`, `quizQuestions`, `quizResults`, `settings`).
- Mỗi bản ghi đều có khóa chính `id` (số nguyên), khóa ngoại liên kết (`workId`, `genreId`, `taskId`, `studentId`) và cặp thời gian `createdAt`, `updatedAt`.
- *Nếu giảng viên hỏi: "Sao có cả `db.json` lẫn `seed-data.js`?"*
  - **Trả lời:** `db.json` dùng để chạy chuẩn với `npx json-server --watch db.json --port 3000`. Còn `seed-data.js` gán cùng bộ dữ liệu đó vào `window.VANFLOW_SEED_DB` để ngay cả khi mở file `.html` trực tiếp trên máy chưa cài Node.js (trình duyệt chặn `fetch` giao thức `file://`), trang web vẫn tự khởi tạo dữ liệu vào `LocalStorage` và chạy trơn tru 100%.

### 2. `js/api.js` — Tầng Mock API chạy kép (`JSON Server` + `LocalStorage`)
- **Hàm `init()`:** Dùng `fetch('http://localhost:3000/genres?_limit=1')` kèm `AbortController` giới hạn 350ms. Nếu cổng 3000 phản hồi thì bật chế độ `'json-server'` (gọi HTTP `GET`, `POST`, `PATCH`, `DELETE` thật); nếu không bật server thì tự chuyển sang chế độ `'localstorage'` đọc/ghi khóa `vanflow_db_v1`.
- **Hàm `archive(resource, id, nextStatus)` (Xóa mềm — Điểm nhấn Mục 09 & 10):**
  - Không xóa mất bản ghi bằng `DELETE`, mà gọi `update` đổi trường `status` sang `'archived'` (hoặc `'disabled'`, `'closed'`, `'cancelled'`). Hàm `getAll()` mặc định lọc `item.status !== 'archived'`. Nhờ vậy lịch sử điểm số và bài nộp của học sinh không bao giờ bị đứt gãy tham chiếu!
- **Hàm `recalcStudentEssayAvg(studentId)`:**
  - Mỗi khi Giáo viên chấm điểm ở `teacher-grading.html`, hàm này lấy toàn bộ bài nộp đã có điểm của học sinh đó, tính trung bình cộng làm tròn 2 chữ số thập phân rồi cập nhật ngược vào trường `users.essayAvg`.

### 3. `js/main.js` — Điều hướng, Phân quyền, Dark Mode & Validation
- **Chế độ Sáng / Tối (`toggleTheme`):** Đổi thuộc tính `data-theme="light"` hoặc `data-theme="dark"` trên thẻ `<html>` và lưu vào `localStorage.getItem('vanflow_theme')`. Toàn bộ màu sắc tự đổi qua biến CSS mà không cần viết lại từng dòng style.
- **Hàm `url(fileName)`:** Kiểm tra xem trang hiện tại đang nằm ở thư mục gốc (`index.html`) hay nằm trong `/pages/` để tự động thêm `../` hoặc `pages/`, tránh tuyệt đối lỗi gãy đường dẫn 404.
- **Hàm `validateForm(formEl, rules)`:** Duyệt qua danh sách quy tắc (`required`, `minLength`, `email`, `min`, `max`, `custom`), tự xóa thông báo lỗi cũ, chèn dòng lỗi mới ngay dưới ô sai và đưa con trỏ (`focus()`) về ô lỗi đầu tiên.

### 4. `css/style.css` & `css/responsive.css` — Hệ thống CSS 2 tầng
- `css/style.css`: Khai báo biến màu `:root` (tông kem ấm `#faf8f5` chống mỏi mắt khi đọc văn bản dài, xanh cổ vịt `#0f766e`) và `[data-theme="dark"]`, các lớp lưới `.grid-2`, `.grid-3`, `.grid-4`, `.split-7-5`, `.card`, `.btn`, `.badge--*`, `.data-table`, `.vf-modal`.
- `css/responsive.css`: Chỉ tập trung đúng **2 mốc `@media`**:
  - `@media (max-width: 1024px)` (Tablet): Chuyển `.grid-4`, `.grid-3` về `2 cột`, chuyển `.split-7-5` về `1 cột`.
  - `@media (max-width: 768px)` (Mobile): Ẩn Sidebar sang bên trái (`transform: translateX(-105%)`), hiện nút `☰ Menu` để trượt ngăn kéo ra (`.sidebar.is-open`), chuyển toàn bộ lưới về `1 cột` và xếp dọc thanh bộ lọc `.filter-bar`.

---

## PHẦN 3. GIẢI MÃ CHI TIẾT TỪNG MÀN HÌNH (20 TRANG CHIA THEO 3 THÀNH VIÊN)

### A. CỤM MÀN HÌNH CỦA SV1 (KHÁCH + HỌC SINH — 8 MÀN HÌNH)

1. **`index.html` + `js/modules/guest-home.js` (Trang chủ Khách):**
   - **Cách tạo:** Gọi song song 4 bảng `genres`, `works`, `outlines`, `quizQuestions` bằng `Promise.all` để điền 4 thẻ thống kê KPI, vẽ thanh tab thể loại (`renderGenreTabs`) và lưới thẻ tác phẩm (`renderWorks`).
   - **Tương tác chính:** Bấm tab thể loại hoặc lọc khối lớp/từ khóa sẽ cập nhật biến `state` rồi gọi lại `renderWorks()`. Có kiểm tra hợp lệ từ khóa không được chỉ nhập 1 ký tự lẻ.
2. **`pages/visitor-preview.html` + `js/modules/visitor-preview.js` (Xem thử học liệu mẫu):**
   - **Cách tạo:** Đọc tham số `?workId=` trên thanh địa chỉ bằng `new URLSearchParams(window.location.search)` để mở đúng tác phẩm khách vừa bấm từ trang chủ; vẽ trích đoạn văn bản và sơ đồ SVG mẫu (`drawPreviewSvg`).
   - **Tương tác chính:** Khách bấm vào nút nhân vật/sự kiện xem được phân tích; nhưng nếu bấm vào nút *"Lập dàn ý riêng / Viết bài / Quiz"* sẽ bật hộp thoại `<dialog id="authGateModal">` bằng `gateModal.showModal()` mời đăng ký tài khoản Học sinh.
3. **`pages/register.html` + `js/modules/register.js` (Đăng ký tài khoản):**
   - **Cách tạo:** Đọc danh sách lớp học động từ bảng `settings` (`key === 'classes'`). Lắng nghe sự kiện `change` của ô chọn vai trò: nếu chọn **Giáo viên** thì hiện thông báo chờ duyệt và bắt buộc nhập Trường/Tổ chuyên môn.
   - **Nghiệp vụ cốt lõi:** Học sinh đăng ký xong nhận `status: 'active'` vào học ngay; Giáo viên đăng ký xong nhận `status: 'pending'` để Admin xét duyệt ở màn hình 15.
4. **`pages/student-dashboard.html` + `js/modules/student-dashboard.js` (Dashboard Học sinh):**
   - **Cách tạo:** Lọc dữ liệu theo `studentId: currentUser.id` để tính 4 chỉ số cá nhân (số dàn ý, điểm viết TB, % đúng Quiz), vẽ biểu đồ điểm từng bài bằng `VF.renderBarList()` và bảng danh sách đề bài lọc theo trạng thái bài làm.
5. **`pages/student-work-view.html` + `js/modules/student-work-view.js` (🌟 Điểm nhấn Mục 11 #1 — Bản đồ SVG tương tác):**
   - **Cách tạo bản đồ SVG (Câu hỏi đinh khi vấn đáp!):**
     - Không dùng ảnh tĩnh `.png`/`.jpg`, mà dùng `document.createElementNS('http://www.w3.org/2000/svg', tag)` để sinh động các thẻ `<line>` (đường nối), `<circle>` (nút nhân vật), `<rect>` (thẻ sự kiện) và `<text>` (nhãn tên) từ mảng `workNodes` trong `db.json`.
     - **3 tương tác trên sơ đồ:** (1) `mouseenter/mousemove` tính tọa độ chuột hiển thị hộp `#svgTooltip`; (2) `click` hoặc nhấn phím `Enter` gọi `selectNode(node)` đổ thông tin tính cách, câu nói tiêu biểu sang cột phải và thêm class `.is-dimmed` làm mờ các nút không liên quan; (3) nút `A- / A / A+` đổi biến CSS `--reading-size` giúp cá nhân hóa cỡ chữ đọc tác phẩm.
6. **`pages/student-outline.html` + `js/modules/student-outline.js` (🌟 Điểm nhấn Mục 11 #2 — Lập dàn ý từng bước & Kéo thả):**
   - **Cách tạo:** Quản lý biến `currentStep` (`0`: Mở bài, `1`: Thân bài, `2`: Kết bài) cùng đối tượng `draft` lưu dữ liệu đang gõ. Cột phải hiển thị khung gợi ý mẫu của Giáo viên (`outlines`), bấm *"＋ Đưa vào bài"* sẽ chèn gợi ý vào mảng `draft.sections`.
   - **Cách làm Kéo thả (Drag & Drop):** Mỗi thẻ luận điểm gắn `draggable="true"` và `data-secidx`. Khi `dragstart` lưu vị trí nguồn `dragSectionIndex`; khi `drop` dùng `splice()` hoán đổi vị trí phần tử trong mảng `draft.sections` rồi vẽ lại. Kèm thêm 2 nút `↑` `↓` để người dùng điện thoại và bàn phím cũng sắp xếp được. Lưu dữ liệu vào bảng `studentOutlines`.
7. **`pages/student-writing.html` + `js/modules/student-writing.js` (Làm bài viết & Xem phản hồi):**
   - **Cách tạo:** Chia 2 cột `4-8`: bên trái chọn đề văn của lớp, bên phải là khung soạn bài có `<details>` mở xem lại dàn ý cá nhân đã lập.
   - **Logic nghiệp vụ:** Sự kiện `input` đếm số từ tức thì bằng `VF.countWords()`. Bấm *Lưu nháp* lưu `status: 'draft'` (chưa bắt đủ số từ); bấm *Nộp chính thức* kiểm tra `wc >= task.minWords` mới cho đổi sang `status: 'submitted'`. Khi bài đã chấm (`graded`/`revision`), hiện bảng điểm thành phần Rubric kèm điểm mạnh/yếu và nhận xét của Giáo viên.
8. **`pages/student-quiz.html` + `js/modules/student-quiz.js` (🌟 Điểm nhấn Mục 11 #3 — Quiz đố nhanh kèm gợi ý):**
   - **Cách tạo:** Chạy đồng hồ đếm giây `setInterval`, lọc câu hỏi `quizQuestions` theo tác phẩm. Mỗi thẻ câu hỏi có thẻ `<details>` hiển thị `q.hint` trước khi trả lời. Khi bấm chọn phương án, khóa các nút của câu đó, tô xanh đáp án đúng (`.is-correct`), tô đỏ nếu chọn sai (`.is-wrong`) và hiện ngay đoạn `q.explanation` liên hệ chi tiết tác phẩm. Bấm lưu sẽ `POST` vào bảng `quizResults` (chỉ tạo và đọc/lưu trữ, không cho sửa kết quả cũ).

---

### B. CỤM MÀN HÌNH CỦA SV2 (GIÁO VIÊN — 5 MÀN HÌNH)

9. **`pages/teacher-dashboard.html` + `js/modules/teacher-dashboard.js` (Dashboard Giáo viên):**
   - **Cách tạo:** Tổng hợp số học sinh, số bài đang chờ chấm (`submitted`), điểm viết trung bình và vẽ biểu đồ phân bố 4 mức (*Tốt, Khá, Đạt, Cần cố gắng*). Có bộ lọc theo lớp, sắp xếp điểm tăng/giảm và **nút chuyển đổi trực tiếp chế độ xem `Bảng (Table) ↔ Thẻ (Card)`** qua biến `viewMode`.
10. **`pages/teacher-work-manage.html` + `js/modules/teacher-work-manage.js` (Quản lý Tác phẩm, Bản đồ & Ngân hàng Quiz):**
    - **Cách tạo:** Chia 3 Tab trong cùng một màn hình quản trị học liệu:
      - *Tab 1 (`works`):* Thêm, sửa, tìm kiếm, lọc trạng thái; bản nháp (`draft`) cho xóa thật, bản đã xuất bản (`published`) chỉ **Lưu trữ mềm (`archived`)** và có nút Khôi phục.
      - *Tab 2 (`workNodes`):* Thêm/sửa mắt xích nhân vật hoặc sự kiện kèm tọa độ `x, y`, kiểm tra không trùng tên mắt xích và vẽ lại ngay khung SVG xem trước (`drawMiniPreviewSvg`).
      - *Tab 3 (`quizQuestions`):* CRUD câu hỏi 4 phương án A/B/C/D kèm gợi ý và giải thích liên hệ tác phẩm.
11. **`pages/teacher-outline-build.html` + `js/modules/teacher-outline-build.js` (Quản lý Khung dàn ý gợi ý):**
    - **Cách tạo:** Cho phép Giáo viên thêm/bớt linh hoạt số lượng luận điểm mẫu trong `formModel.sections`, hỗ trợ nút **Nhân bản** một khung dàn ý có sẵn sang bản nháp mới để chỉnh sửa nhanh, lưu vào bảng `outlines`.
12. **`pages/teacher-assignment.html` + `js/modules/teacher-assignment.js` (Giao & Theo dõi Bài tập viết):**
    - **Cách tạo:** Tạo/sửa đề viết gắn với `workId`, `outlineId`, `class`, `dueDate`, `minWords`; tự động đếm tiến độ bao nhiêu học sinh đã nộp / đã chấm trên từng dòng. Thay nút xóa bằng các nút vòng đời chuẩn nghiệp vụ: **Đóng đề (`closed`) · Hủy đề (`cancelled`) · Lưu trữ (`archived`) · Mở lại (`open`)**.
13. **`pages/teacher-grading.html` + `js/modules/teacher-grading.js` (🌟 Điểm nhấn Mục 11 #4 — Chấm bài theo tiêu chí Rubric):**
    - **Cách tạo:** Liệt kê các bài học sinh đã nộp ở cột trái; cột phải hiện nội dung bài làm kèm 3 thanh kéo `<input type="range" step="0.25">` cho 3 nhóm tiêu chí (*Nội dung /4, Kết cấu /3, Diễn đạt /3*).
    - **Tương tác thông minh:** Kéo thanh điểm đến đâu, hàm `refreshPreview()` tự cộng tổng điểm, đổi màu mức đạt (`scoreBand`) và sắp xếp tỷ lệ `score / max` để tự chỉ ra **Kỹ năng nổi bật nhất** và **Kỹ năng cần rèn thêm** ngay bên khung xem trước. Bấm các nút `.chip-btn` sẽ chèn nhanh câu nhận xét mẫu vào ô lời phê. Nếu điểm `< 5` hoặc chọn *"Yêu cầu viết lại"* mà lời phê ngắn hơn 10 ký tự thì hệ thống chặn lại bắt buộc nhập hướng dẫn. Lưu xong tự gọi `recalcStudentEssayAvg()` cập nhật điểm TB của học sinh!

---

### C. CỤM MÀN HÌNH CỦA SV3 (QUẢN TRỊ VIÊN + TRANG DÙNG CHUNG — 7 MÀN HÌNH)

14. **`pages/admin-dashboard.html` + `js/modules/admin-dashboard.js` (Dashboard Admin):**
    - **Cách tạo:** Tổng hợp toàn bộ 6 bảng chính lên 4 thẻ KPI, 2 biểu đồ cơ cấu vai trò & học liệu, kèm bảng Nhật ký hoạt động tổng hợp từ `updatedAt` có bộ lọc khoảng thời gian `Từ ngày – Đến ngày` (kiểm tra hợp lệ `fromDate <= toDate`).
15. **`pages/admin-user-management.html` + `js/modules/admin-users.js` (Quản lý Tài khoản & Duyệt Giáo viên):**
    - **Cách tạo:** Tìm kiếm theo tên/email, lọc vai trò & trạng thái, chuyển đổi Bảng ↔ Thẻ Card.
    - **Nghiệp vụ nổi bật:** Với tài khoản Giáo viên `pending`, hiện cặp nút **`✓ Duyệt GV`** (đổi sang `active`) và **`✕ Từ chối`** (mở `<dialog id="rejectTeacherModal">` bắt buộc nhập lý do từ chối lưu vào `rejectReason`). Chặn an toàn không cho Admin tự bấm Vô hiệu hóa chính tài khoản đang đăng nhập (`Number(u.id) === Number(currentUser.id)`).
16. **`pages/admin-config.html` + `js/modules/admin-config.js` (Cấu hình, Thể loại & Chủ đề):**
    - **Cách tạo:** 3 Tab quản lý `genres` (Thêm/Sửa/Ẩn/Hiện, chặn trùng tên), `topics` (gắn với thể loại) và `settings` (sửa tên hệ thống, năm học, danh sách lớp mở đăng ký, số từ tối thiểu — lưu xong đồng bộ ngay sang trang Đăng ký và trang Giao bài!).
17. **`pages/login.html` + `js/modules/login.js`:** Kiểm tra đăng nhập 4 vai trò, hiển thị cảnh báo đúng từng trạng thái đặc biệt (`Chờ duyệt`, `Bị từ chối` kèm lý do, `Vô hiệu hóa`), có sẵn cột điền nhanh 6 tài khoản mẫu 1 chạm.
18. **`pages/profile.html` + `js/modules/profile.js`:** Xem và sửa họ tên, lớp, trường, đổi mật khẩu cá nhân và cập nhật lại phiên đăng nhập.
19. **`pages/403.html` & `pages/404.html`:** Trang chặn truy cập sai vai trò (có nút đưa về đúng Dashboard của người dùng hiện tại) và trang báo đường dẫn không tồn tại.

---

## PHẦN 4. "PHAO CỨU SINH" 6 YÊU CẦU SỬA CODE TRỰC TIẾP 5–10 PHÚT KHI VẤN ĐÁP

Trong mục *Bảo vệ / Chỉnh sửa ngẫu nhiên*, giảng viên thường yêu cầu sửa trực tiếp một trong 6 thao tác sau. Bạn chỉ cần mở đúng vị trí dưới đây:

### Kịch bản 1: "Em hãy thêm 1 bộ lọc mới (ví dụ lọc Tác phẩm theo Khối lớp ở trang Giáo viên)"
1. Trong HTML (chỗ `.filter-bar`): thêm 1 thẻ `<select id="gradeFilter"><option value="all">Mọi khối</option><option value="11">Lớp 11</option><option value="12">Lớp 12</option></select>`.
2. Trong JS (chỗ hàm `.filter(...)`): thêm đúng 1 dòng điều kiện:
   `const matchGrade = selectedGrade === 'all' || String(w.gradeLevel) === selectedGrade;`
3. Gắn sự kiện `change` gọi lại hàm `render...()`. Xong trong 2 phút!

### Kịch bản 2: "Em hãy đổi hiển thị từ Bảng (`Table`) sang Thẻ (`Card`)"
- Mở `js/modules/teacher-dashboard.js` hoặc `js/modules/admin-users.js` (đã dựng sẵn mẫu `if (viewMode === 'card') { ... } else { ... }`). Nếu giảng viên yêu cầu ở bảng khác, chỉ cần thay khung `<table class="data-table">...</table>` bằng `<div class="grid-2">${list.map(item => '<article class="card">...</article>').join('')}</div>`.

### Kịch bản 3: "Em hãy thêm 1 trường mới vào Form kèm Validation (ví dụ thêm 'Năm sáng tác' cho Tác phẩm)"
1. Trong `<form id="workForm">` (`teacher-work-manage.js`): thêm `<div class="form-group"><label class="form-label">Năm sáng tác *</label><input type="number" name="publishYear" class="form-control"></div>`.
2. Trong mảng `VF.validateForm(form, [ ... ])`: thêm 1 dòng:
   `{ name: 'publishYear', label: 'Năm sáng tác', required: true, min: 1900, max: 2026 },`
3. Thêm `publishYear: Number(check.data.publishYear)` vào `payload`. Hệ thống tự động bắt lỗi viền đỏ nếu bỏ trống hoặc nhập ngoài khoảng `1900–2026`!

### Kịch bản 4: "Nếu API trả về dữ liệu rỗng hoặc bị lỗi mạng thì giao diện của em xử lý thế nào?"
- **Cách chứng minh ngay trên màn hình:** Trên thanh Topbar của mọi trang đã có sẵn hộp chọn **`Trạng thái: Bình thường / Giả lập: Rỗng (Empty) / Giả lập: Lỗi API (Error)`**. Chọn thử để giảng viên thấy ngay giao diện Rỗng có nút hành động và giao diện Lỗi có nút *"↻ Thử lại"*, sau đó mở hàm `VF.renderEmpty` và `VF.renderError` trong `js/main.js` để giải thích!

### Kịch bản 5: "Em hãy đổi giao diện Responsive từ 3 cột thành 2 cột (hoặc đổi điểm gãy Mobile)"
- Mở tệp `css/responsive.css` (chỉ có 90 dòng cực gọn!): tìm `.grid-3` trong `@media (max-width: 1024px)` hoặc `@media (max-width: 768px)`, sửa `grid-template-columns: repeat(2, minmax(0, 1fr));` hoặc `1fr`, lưu lại và thu nhỏ cửa sổ trình duyệt chứng minh ngay.

### Kịch bản 6: "Em hãy thêm 1 trạng thái nghiệp vụ mới (ví dụ 'Cần bổ sung dẫn chứng')"
- Mở `js/main.js` tại đối tượng `STATUS_CONFIG` (dòng ~48), thêm đúng 1 dòng:
  `need_evidence: { label: 'Cần bổ sung dẫn chứng', cls: 'badge--warning' },`
- Từ lúc đó, bất kỳ bản ghi nào có `status: 'need_evidence'` đều tự động hiển thị nhãn màu vàng đồng bộ trên toàn bộ 20 trang!
