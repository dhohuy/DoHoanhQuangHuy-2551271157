# Cẩm Nang Giải Thích Cách Tạo 20 Trang & Trả Lời Vấn Đáp — VănFlow (`CSE122`)

> **Tệp chuyên biệt dành cho bảo vệ & quay Video OBS (theo Yêu cầu #24).**  
> Đọc tệp này trước khi quay Video OBS hoặc bước vào phòng vấn đáp để giải thích mạch lạc **cách từng nhóm trang được tạo nên**, **luồng dữ liệu đi qua các tệp nào**, và **cách sửa trực tiếp trong 5 phút** khi giảng viên yêu cầu "làm lại được".

---

## 1. Bức tranh kiến trúc tổng thể (Nói trong 60 giây mở đầu vấn đáp)

Toàn bộ dự án **VănFlow** viết bằng **HTML5 ngữ nghĩa + CSS3 thuần + JavaScript thuần (Vanilla JS)**, không dùng framework "hộp đen", chia thành **3 tầng rõ ràng**:

1. **Tầng Dữ liệu & Đồ họa nội bộ (Bước 1):**
   - `db.json` lưu 14 thực thể môn Ngữ văn THPT (`users`, `genres`, `topics`, `works`, `galleryItems`, `characters`, `workNodes`, `outlines`, `studentOutlines`, `writingTasks`, `essaySubmissions`, `quizQuestions`, `quizResults`, `settings`).
   - `assets/data/seed-data.js` đóng gói bản sao `window.VANFLOW_SEED_DB` để web chạy **offline 100%** ngay cả khi không bật `JSON Server` hay không có mạng.
   - `assets/icons/heritage/` (7 họa tiết SVG: ấn triện, giấy dó, hoa sen, tre trúc, vệt mực tàu, hoa góc, ngoặc kép) và `assets/images/gallery/` (11 tranh minh họa SVG tác phẩm).
2. **Tầng Thiết kế CSS & Lõi JS dùng chung (Bước 2):**
   - `css/tokens.css`: Khai báo toàn bộ biến màu Light/Dark (`--bg-page`, `--color-primary`,...), phông chữ `Lora` + `Be Vietnam Pro` (không đặt `Georgia` lên đầu để tránh lỗi dấu tiếng Việt trên Windows).
   - `css/style.css`: Dựng bố cục chung (Header Khách, Sidebar gỗ trầm, Thẻ, Bảng, Reading Mode, Blockquote, Gallery, Bản đồ SVG, Rubric).
   - `css/animations.css`: Tách độc lập toàn bộ `@view-transition`, `@keyframes`, vi tương tác và `@media (prefers-reduced-motion: reduce)`.
   - `css/responsive.css`: Xử lý các mốc `1024px`, `768px` (Sidebar ngăn kéo trượt) và `480px` (`390px` lưới 2×2).
   - `js/api.js` (`VanFlowAPI`): Tầng CRUD kép (`LocalStorage` mặc định + tùy chọn `?api=json-server`), lưu trữ mềm `archive()`, tính điểm TB `recalcStudentEssayAvg()`, giả lập `normal/empty/error`.
   - `js/auth.js` (`VanFlowAuth`): Xác thực 3 nhóm tài khoản, cho phép khách đọc công khai, kiểm tra chặn `pending/rejected/disabled`, Route Guard chuyển `401 -> login.html` và `403 -> 403.html`.
   - `js/ui.js` (`VF`): Dựng Header Khách/Sidebar Vai trò, Reading Mode (`A−`/`A+`/`Zen`/`Dark`), Blockquote, Lightbox `<dialog>`, 17 nhãn trạng thái (`STATUS_CONFIG`), `validateForm()`.
3. **Tầng 20 Trang HTML & 16 Mô-đun Nghiệp vụ (Bước 3–5):**
   - Mọi trang HTML đều giữ phần khung ngắn gọn (~40–120 dòng), nạp đúng thứ tự 4 tệp CSS ở `<head>` và 4 tệp lõi JS + 1 tệp `js/modules/<ten-trang>.js` ở cuối `<body>`.

---

## 2. Cách tạo nên từng nhóm trong 20 trang HTML

### Nhóm A — 7 Trang Khách & Dùng chung (Bước 3)
1. **`index.html` + `js/modules/home.js`:**
   - Gọi `VF.initGuestLayout('index')` để tự sinh Header có dải `Văn 10 / 11 / 12` & `Soạn bài / Đọc hiểu / Nghị luận văn học` và Footer.
   - Đọc `?grade=&track=` từ URL, gọi `Promise.all` lấy `genres`, `works`, `galleryItems`, `quizQuestions`, `workNodes` để đổ vào 4 thẻ KPI, lưới thẻ tác phẩm và Gallery minh họa.
2. **`pages/visitor-preview.html` + `js/modules/visitor-preview.js` + `js/modules/svg-map.js`:**
   - Chọn tác phẩm theo `?workId=`, gắn `VF.reading.mountReadingToolbar` lên vùng `.work-reader`, gắn `VanFlowSvgMap.mountInteractiveMap` để vẽ `<svg viewBox="0 0 680 350">` nối các nút `character` / `event` / `relation` bằng đường cong Bezier `<path d="M ... Q ...">`, có hover tooltip và click mở bảng chi tiết.
3. **`pages/login.html` & `pages/register.html` + `js/modules/auth-pages.js`:**
   - `login.html` gọi `VF.validateForm` rồi `VF.auth.login()`; xử lý riêng 4 trạng thái (`active`, `pending`, `rejected` kèm `rejectReason`, `disabled`); có nút hiện/ẩn mật khẩu và cột điền nhanh tài khoản mẫu.
   - `register.html` nạp `<datalist>` lớp từ `settings.classes`; nếu chọn vai trò **Giáo viên** thì hiện cảnh báo quy trình duyệt và tạo bản ghi ở trạng thái `pending` (không tự đăng nhập).
4. **`pages/profile.html` + `js/modules/profile.js`:**
   - Dùng `VF.initRoleLayout({ allowedRoles: ['student', 'teacher', 'admin'] })`; cập nhật hồ sơ bằng `VF.api.update('users', id, ...)` và đồng bộ lại `VF.auth.setCurrentUser()`, có biểu mẫu đổi mật khẩu riêng kiểm tra mật khẩu cũ.
5. **`pages/403.html` & `pages/404.html` + `js/modules/error-pages.js`:**
   - Đọc phiên `VF.auth.getCurrentUser()` để báo rõ tên & vai trò hiện tại trên trang `403`, đồng thời đặt link nút chính quay đúng `ROLE_HOME[user.role]`.

### Nhóm B — 5 Trang Học sinh & 3 Điểm nhấn Mục 11 (Bước 4)
6. **`pages/student-dashboard.html` + `student-dashboard.js`:**
   - Route Guard `['student']`; lọc bài nộp của Học sinh, tự dựng cảnh báo đỏ nếu có bài `revision`, cộng trung bình từng tiêu chí Rubric vẽ biểu đồ `VF.renderBarList`, hiện bảng bài viết & lịch sử Quiz.
7. **`pages/student-work-view.html` + `student-work-view.js` *(Cách 1 Mục 11)*:**
   - Gồm 3 Tab ARIA (`Bản đồ SVG`, `Đọc văn bản Reading/Zen`, `Bộ sưu tập Minh họa`), kết hợp Bản đồ SVG tương tác + **Dòng sự kiện theo trình tự (`order`)** + danh sách hồ sơ nhân vật `characters`.
8. **`pages/student-outline.html` + `student-outline.js` *(Cách 2 Mục 11)*:**
   - Giữ trạng thái `state` 3 bước Stepper (`step: 1 | 2 | 3`); nút `✨ Nạp khung gợi ý GV` chép từ `outlines`; Bước 2 gắn HTML5 Drag & Drop (`draggable`, `dragstart`, `dragover`, `drop`) cùng nút `↑`/`↓` gọi hàm chung `moveSection(fromIdx, toIdx)`; Bước 3 xem trước cây dàn ý và lưu vào `studentOutlines` (hỗ trợ lưu trữ mềm `archive`).
9. **`pages/student-writing.html` + `student-writing.js`:**
   - Cột trái chọn đề (`writingTasks`), cột phải tự nạp `studentOutlines` cùng `workId` để đối chiếu hoặc chèn vào khung viết; lắng nghe sự kiện `input` đếm từ bằng `VF.countWords`; nút **Lưu nháp** không ép số từ, nút **Nộp bài** ép `wordCount >= minWords` và tự đánh dấu `late` nếu vượt `dueDate`; hiện hộp phản hồi chấm điểm Rubric khi bài đã chấm.
10. **`pages/student-quiz.html` + `student-quiz.js` *(Cách 3 Mục 11)*:**
    - Lọc `quizQuestions` theo tác phẩm hoặc tổng hợp THPT; nút `💡 Xem gợi ý` bật `q.hint`; bấm chọn phương án khóa 4 nút, đánh dấu `.is-correct`/`.is-wrong` kèm biểu tượng `✓`/`✕` và hiện `q.explanation`; câu cuối lưu mới vào `quizResults` qua `VF.api.create`.

### Nhóm C — 5 Trang Giáo viên & 3 Trang Quản trị viên (Bước 5)
11. **`pages/teacher-dashboard.html` + `teacher-dashboard.js`:** Lọc lớp, sắp xếp học sinh theo điểm TB, nổi bật hàng đợi chờ chấm, biểu đồ 4 mức điểm Giỏi/Khá/TB/Yếu.
12. **`pages/teacher-work-manage.html` + `teacher-work-manage.js`:** Giao diện 4 Tab CRUD + Lưu trữ mềm cho `works`, `workNodes`+`characters` (nhúng sẵn `VanFlowSvgMap` xem trước trực tiếp, chặn quan hệ tự trỏ và trùng tên nhân vật), `galleryItems` và `quizQuestions`.
13. **`pages/teacher-outline-build.html` + `teacher-outline-build.js`:** Dựng khung nhiều luận điểm, nút `📋 Nhân bản` tạo bản sao nháp, chỉ cho `remove()` khi `status === 'draft'`, còn lại dùng `archive()`.
14. **`pages/teacher-assignment.html` + `teacher-assignment.js`:** Đọc lớp từ `settings.classes` và `defaultMinWords` từ `settings`, chặn hạn nộp quá khứ, tính thanh tiến độ nộp theo lớp, hỗ trợ `Đóng đề (closed)` / `Hủy đề (cancelled)` / `Lưu trữ (archived)`.
15. **`pages/teacher-grading.html` + `teacher-grading.js` *(Cách 4 Mục 11)*:** Đồng bộ 2 chiều thanh trượt `range` và ô số bước `0.25`, hàm `buildAutoRubricInsight(scores)` tự nhận diện điểm mạnh (`>= 80%`) / điểm yếu (`< 65%`), bắt buộc nhập nhận xét >= 10 ký tự khi chọn `revision`, và tự gọi `VF.api.recalcStudentEssayAvg(studentId)` sau khi lưu. Thu gọn hàng đợi để đối chiếu bài làm và tiêu chí. Trên điện thoại, hai nút dùng chung một biểu mẫu. Khi lưu, kiểm tra lại lớp, tài khoản và lượt nộp mới nhất.
16. **`pages/admin-dashboard.html` + `admin-dashboard.js`:** Cảnh báo Giáo viên `pending`, biểu đồ vai trò & khối lớp, bảng **Dữ liệu cập nhật gần đây** lọc theo loại và khoảng ngày. Mỗi đối tượng xuất hiện một lần theo thời điểm cập nhật cuối, hoặc ngày tạo khi chưa sửa. Tên tác giả là thông tin tác phẩm. Để kiểm chứng, sửa cùng một tác phẩm hai lần rồi đối chiếu dòng mới nhất với chỉ số tác phẩm đã xuất bản.
17. **`pages/admin-user-management.html` + `admin-user-management.js`:** Khối hàng đợi duyệt Giáo viên ở trên, `<dialog id="rejectModal">` bắt buộc nhập `rejectReason` (>= 8 ký tự), `<dialog id="userModal">` tạo/sửa kiểm tra email duy nhất, khóa nút tự vô hiệu hóa chính Admin đang đăng nhập.
18. **`pages/admin-config.html` + `admin-config.js`:** 3 Tab quản trị `genres`, `topics` (kiểm tra trùng tên, Ẩn/Hiển thị mềm) và `settings` (`defaultMinWords` 50–2000).

---

## 3. Cẩm nang "Làm lại được trong 5 phút" khi Giảng viên hỏi trực tiếp

| Yêu cầu sửa tại chỗ của giảng viên | Tệp cần mở | Cách sửa nhanh trong 1–3 phút |
| :--- | :--- | :--- |
| **1. Đổi màu chủ đạo hoặc cỡ chữ đọc** | `css/tokens.css` | Sửa `--color-primary` (dòng 24) hoặc `--reading-size` (dòng 70) → toàn bộ 20 trang tự đổi đồng bộ. |
| **2. Thêm 1 trạng thái nghiệp vụ mới (ví dụ `reviewing`)** | `js/ui.js` | Thêm 1 dòng vào `STATUS_CONFIG` (dòng 55): `reviewing: { label: 'Đang phúc khảo', cls: 'badge--warning' }` → `VF.statusBadge('reviewing')` dùng ngay được. |
| **3. Thêm 1 bộ lọc mới trên Trang chủ (ví dụ lọc theo `era`)** | `index.html` + `js/modules/home.js` | Thêm 1 thẻ `<select id="filterEra">` trong `.filter-bar` ở `index.html`, rồi truyền `era: eraSel.value` vào `filters` của `VF.api.getAll('works', ...)` trong `home.js`. |
| **4. Thêm 1 quy tắc kiểm tra biểu mẫu (Validation)** | Tệp `js/modules/*.js` tương ứng | Thêm 1 phần tử `{ name, label, required, minLength, custom }` vào mảng truyền cho `VF.validateForm(form, rules)`. |
| **5. Chứng minh trạng thái Rỗng / Lỗi của bất kỳ màn hình nào** | Trên trình duyệt trực tiếp | Bấm ô `API: Bình thường` ở góc trên phải → chọn `Giả lập: Rỗng` hoặc `Giả lập: Lỗi` → trang tự hiện giao diện Rỗng/Lỗi có nút Khôi phục. |
| **6. Chứng minh bảo vệ phân quyền 403** | Trên trình duyệt trực tiếp | Đang ở `Demo: Học sinh (12A1)`, gõ thẳng URL `/pages/admin-dashboard.html` hoặc `/pages/teacher-grading.html` → hệ thống chặn và đẩy ngay sang `/pages/403.html`. |
| **7. Tinh chỉnh hiệu ứng chuyển động** | `css/animations.css` | Toàn bộ keyframes & View Transitions nằm cô lập ở tệp này, sửa tốc độ hoặc kiểu chuyển động không lo vỡ layout. |

---

## 4. Bộ 8 câu hỏi vấn đáp hay gặp & Câu trả lời ngắn gọn chuẩn điểm A+

1. **Hỏi:** *Tại sao nhóm chọn Vanilla HTML/CSS/JS thay vì React hay Bootstrap?*  
   **Đáp:** Đúng chuẩn học phần CSE122 để làm chủ nền tảng DOM, Semantic HTML, CSS Grid/Flexbox, CSS Variables và kiến trúc mô-đun JS mà không lệ thuộc thư viện; giúp cả 3 thành viên đọc hiểu 100% mã nguồn và dễ sửa nhanh khi bảo vệ.
2. **Hỏi:** *Nếu tắt Internet hoặc không chạy `json-server`, trang web có bị lỗi không?*  
   **Đáp:** Không. Toàn bộ 18 ảnh SVG nằm nội bộ, phông chữ có fallback an toàn tiếng Việt Windows (`Cambria`/`Segoe UI`), và `js/api.js` chạy Mock API kép mặc định trên `LocalStorage` nạp từ `seed-data.js` (0 lỗi Console); bật `?api=json-server` sẽ chuyển sang `localhost:3000`.
3. **Hỏi:** *Vì sao ở bài toán này không xóa cứng dữ liệu nghiệp vụ?*  
   **Đáp:** Vì các thực thể liên kết khóa ngoại với nhau (`works` ← `workNodes`, `outlines`, `writingTasks`, `essaySubmissions`). Xóa cứng sẽ làm hỏng lịch sử điểm số của học sinh, nên hệ thống dùng `archive()` (`PATCH status` sang `archived/closed/cancelled/disabled`) và chỉ xóa cứng bản nháp chưa phát sinh dữ liệu.
4. **Hỏi:** *Chấm bài ở trang Giáo viên có tự động cập nhật sang trang Học sinh không?*  
   **Đáp:** Có. Khi Giáo viên bấm Lưu ở `teacher-grading.html`, mã gọi `VF.api.update('essaySubmissions', ...)` và `VF.api.recalcStudentEssayAvg(studentId)` để tính lại điểm trung bình lưu vào `users`. Học sinh mở lại `student-dashboard.html` hoặc `student-writing.html` sẽ thấy điểm mới, thanh Rubric và nhận xét cập nhật ngay.
5. **Hỏi:** *Cách truyền đạt nào của Mục 11 là khó và giá trị nhất?*  
   **Đáp:** Nhóm triển khai đủ cả **4/4 cách** (vượt yêu cầu tối thiểu 3): Bản đồ SVG tự vẽ từ tọa độ JSON (`svg-map.js`), Dàn ý 3 bước kéo-thả kèm nút bàn phím (`student-outline.js`), Quiz gợi ý trước — giải thích sau (`student-quiz.js`), và Rubric tự phân tích điểm mạnh/yếu (`teacher-grading.js`).
6. **Hỏi:** *Làm sao nhóm bảo đảm giao diện đọc dễ chịu và đạt chuẩn tiếp cận?*  
   VănFlow 3.1 dùng bảng màu Nord và phông dự phòng tiếng Việt. Có tùy chọn cỡ chữ, điều hướng bàn phím và giảm chuyển động. Việc kiểm tra bố cục và thao tác chưa đủ để kết luận toàn bộ trang đạt WCAG.
7. **Hỏi:** *Làm sao tránh lỗi dấu kép tiếng Việt trên Windows?*  
   **Đáp:** Không bao giờ đặt phông `Georgia` lên đầu `font-family`; dùng `Lora` + `Be Vietnam Pro` kèm fallback an toàn `Cambria` và `Segoe UI`.
8. **Hỏi:** *Làm thế nào để ngăn XSS khi Học sinh nhập HTML độc hại vào bài văn hay dàn ý?*  
   Dùng `textContent` khi chèn văn bản hoặc `VF.escapeHtml()` cho dữ liệu đưa vào mẫu HTML. Phân quyền cục bộ chỉ phục vụ trình diễn trên trình duyệt.

## Các câu hỏi về phiên bản 3.1

- **Làm sao phân biệt nháp và lượt nộp?** Nháp sửa bài dùng khóa riêng theo học sinh và đề. Lượt nộp mới có mã riêng. `VF.submissions.normalize` chọn lượt mới nhất để chấm và giữ lịch sử cho người xem.
- **Vì sao làm quiz rồi vẫn chưa xong bước 4?** Quiz tổng hợp dùng chung nhiều tác phẩm. Chỉ lượt làm có mã tác phẩm đúng mới cập nhật bước tương ứng.
- **Tại sao đổi tài khoản không thấy ghi chú cũ?** Schema v3 chia Sổ tay và LearningArtifacts theo người dùng. Nháp bước 7 còn gắn với tác phẩm, đề và lượt nộp.
- **Khi nào có điểm giáo viên?** Các mức điểm bắt đầu để trống. Giáo viên nhập từng tiêu chí rồi lưu. Tự đánh giá có thang riêng.
- **Có cần Gemini cho buổi demo?** Không. Học sinh và khách dùng trợ lý cục bộ.
