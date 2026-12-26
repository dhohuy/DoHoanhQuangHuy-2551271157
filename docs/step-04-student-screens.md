# Giải thích chi tiết mã nguồn Bước 4 — 5 Màn hình Học sinh & 4 Công cụ Tương tác Cốt lõi

> **Dự án:** VănFlow — Hệ thống học tập & luyện viết môn Ngữ văn THPT (CSE122)  
> **Nhánh thực hiện:** `feature/step-04-student-screens` → hợp nhất vào `dev`  
> **Phạm vi:** 5 trang HTML của vai trò Học sinh + 5 mô-đun JS nghiệp vụ (triển khai trọng tâm Mục 11: Cách truyền đạt 1, 2, 3 và hiển thị phản hồi Cách truyền đạt 4)

---

## 1. Bản đồ 5 màn hình Học sinh (Phụ trách chính: Đỗ Hoành Quang Huy)

| STT | Màn hình HTML | Mô-đun JS | Điểm nhấn Mục 11 & Nghiệp vụ cốt lõi |
| :---: | :--- | :--- | :--- |
| 1 | `pages/student-dashboard.html` | `js/modules/student-dashboard.js` | Tiến độ tổng hợp, 4 KPI động, cảnh báo bài `revision`, biểu đồ năng lực theo tiêu chí Rubric, lịch sử bài viết & Quiz |
| 2 | `pages/student-work-view.html` | `js/modules/student-work-view.js` + `svg-map.js` | **Cách truyền đạt 1:** Bản đồ tác phẩm & nhân vật tương tác SVG, lọc loại mắt xích, hồ sơ nhân vật + Reading Mode (`A−`/`A+`/`Zen`/`Dark`) + Gallery Lightbox |
| 3 | `pages/student-outline.html` | `js/modules/student-outline.js` | **Cách truyền đạt 2:** Lập dàn ý 3 bước (Stepper), nạp khung gợi ý từ Giáo viên (`outlines`), **kéo-thả sắp xếp** luận điểm kèm nút `↑`/`↓` chuẩn a11y, lưu nháp/hoàn thành & lưu trữ mềm |
| 4 | `pages/student-writing.html` | `js/modules/student-writing.js` | Viết bài nghị luận, đối chiếu & chèn nhanh dàn ý cá nhân, bộ đếm từ thời gian thực + thanh tiến độ `minWords`, nộp bài / nộp lại bài `revision`, xem chi tiết phản hồi chấm Rubric |
| 5 | `pages/student-quiz.html` | `js/modules/student-quiz.js` | **Cách truyền đạt 3:** Quiz ôn tập theo tác phẩm hoặc tổng hợp THPT, nút xem **Gợi ý tư duy** trước khi chọn, phản hồi tức thì kèm **Giải thích & Liên hệ tác phẩm**, tự động lưu `quizResults` |

Tất cả 5 màn hình đều được bảo vệ bởi `VF.initRoleLayout({ allowedRoles: ['student'] })`: Khách chưa đăng nhập bị chuyển sang `login.html` (`401`), còn Giáo viên hoặc Quản trị viên truy cập trái vai trò bị chặn ngay về `403.html` (`403 Forbidden`).

---

## 2. Giải thích chi tiết logic từng màn hình

### 2.1. Bảng tiến độ Học sinh (`student-dashboard.html` + `student-dashboard.js`)
- **Cảnh báo chủ động bài cần viết lại (`revision`):** Tự quét danh sách `essaySubmissions` của Học sinh; nếu có bài ở trạng thái `revision` (như bài *Tây Tiến* 4.25 điểm), hệ thống hiển thị thanh cảnh báo đỏ ngay đầu trang kèm nút `Sửa bài ngay →` dẫn thẳng tới `student-writing.html?taskId=...`.
- **Biểu đồ năng lực viết theo tiêu chí Rubric:** Cộng dồn và tính điểm trung bình thực tế cho từng tiêu chí (`Nội dung & Dẫn chứng`, `Kết cấu & Lập luận`, `Diễn đạt & Sáng tạo`) rồi dựng thanh trực quan bằng `VF.renderBarList`, giúp học sinh nhìn rõ kỹ năng mạnh/yếu thay vì chỉ thấy một con số điểm tổng.
- **Lối tắt liên kết vòng khép kín:** Từ mỗi đề viết đang mở, học sinh có thể chuyển liền mạch giữa 3 bước: `Đọc & Bản đồ SVG` → `Lập dàn ý` → `Bắt đầu viết / Xem điểm Rubric`.

### 2.2. Đọc tác phẩm, Bản đồ SVG & Gallery (`student-work-view.html` + `student-work-view.js`)
- **Tái sử dụng `VanFlowSvgMap.mountInteractiveMap` (từ Bước 3):** Hiển thị sơ đồ tương tác toàn bộ `workNodes` của tác phẩm đang chọn, lọc theo nhóm `Nhân vật / Sự kiện / Mối liên hệ`, di chuột xem tooltip, bấm hoặc nhấn `Enter` mở bảng phân tích kèm danh sách hồ sơ `characters` đầy đủ bên dưới.
- **Chuyển đổi mượt 3 Tab có chuẩn ARIA (`role="tablist"`, `aria-selected`):**
  1. `🗺️ Bản đồ Tác phẩm & Nhân vật SVG`
  2. `📖 Đọc văn bản (Reading Mode / Zen)` — gắn `VF.reading.mountReadingToolbar`, hỗ trợ phóng to/thu nhỏ chữ `A−`/`A`/`A+`, đổi phông Serif/Sans, Đọc đêm và bật Tập trung đọc (`Zen`, nhấn `Esc` để thoát).
  3. `🖼️ Bộ sưu tập Minh họa` — gắn `VF.renderGalleryGrid` và hộp thoại phóng to `<dialog id="vfGalleryLightbox">`.
- **Đồng bộ bộ lọc Khối lớp (`Văn 10 / 11 / 12`) & URL `?workId=`:** Chuyển nhanh tác phẩm mà không phải tải lại toàn trang.

### 2.3. Lập dàn ý 3 bước & Kéo-thả (`student-outline.html` + `student-outline.js`)
- **Kiến trúc Stepper 3 bước:**
  - **Bước 1 (`Tác phẩm & Mở bài`):** Chọn tác phẩm, bấm nút `✨ Nạp khung gợi ý GV` để lấy mẫu `outlines` đã xuất bản của Giáo viên đổ thẳng vào biểu mẫu cá nhân mà vẫn cho phép tự do biên tập.
  - **Bước 2 (`Luận điểm — Kéo-thả`):** Mỗi nhánh luận điểm gắn `draggable="true"` cùng bộ sự kiện chuẩn HTML5 (`dragstart`, `dragover` + lớp `.is-dragover`, `dragleave`, `drop`) gọi `moveSection(fromIdx, toIdx)`. Đồng thời bổ sung cặp nút `↑` / `↓` có `aria-label` rõ ràng để người dùng bàn phím hoặc điện thoại cảm ứng sắp xếp thuận tiện 100%.
  - **Bước 3 (`Kết bài & Lưu`):** Dựng **Bản xem trước Cây dàn ý phân cấp** (`I. Mở bài → II. Thân bài (1, 2, 3...) → III. Kết bài`), kiểm tra hợp lệ trước khi đánh dấu `done`, hoặc cho lưu nhanh trạng thái `draft`.
- **CRUD & Lưu trữ mềm:** Danh sách bên phải cho phép mở lại dàn ý đã lưu để cập nhật (`PATCH`), chuyển thẳng sang `student-writing.html?outlineId=...`, hoặc **Lưu trữ mềm** (`VF.api.archive('studentOutlines', id, 'archived')`) đúng quy tắc Mục 09.

### 2.4. Viết bài nghị luận, Đếm từ & Xem chấm Rubric (`student-writing.html` + `student-writing.js`)
- **Phân tách 2 cột linh hoạt (`.split-4-8`):** Cột trái liệt kê đề được giao có bộ lọc `Đang mở nộp / Đã đóng đề` và hiển thị sẵn trạng thái bài làm (`Chưa làm`, `Bản nháp`, `Đang chờ chấm`, `Đã chấm điểm`, `Yêu cầu viết lại`).
- **Tích hợp ngăn Tham chiếu Dàn ý cá nhân:** Tự lọc `studentOutlines` khớp `workId` của đề bài hiện tại để học sinh vừa nhìn cây luận điểm vừa viết, kèm nút `Chèn dàn ý vào bài` tạo khung nháp tức thì.
- **Đếm từ thời gian thực & Kiểm tra hợp lệ khi nộp:** Lắng nghe sự kiện `input` dùng `VF.countWords` cập nhật thanh tiến độ và nhãn màu (`badge--warning` → `badge--success` khi chạm `minWords`). Khi chọn **Lưu bản nháp** không ép đủ từ; khi chọn **Nộp bài chính thức** bắt buộc `wordCount >= task.minWords` và tự động gắn trạng thái `late` nếu nộp sau hạn `dueDate`.
- **Hiển thị phản hồi Rubric chi tiết:** Với các bài đã chấm (`graded`, `revision`, `late`), hiển thị điểm tổng thang 10, biểu đồ thanh từng tiêu chí và hộp nhận xét của Giáo viên. Bài ở trạng thái `revision` vẫn mở khóa khung soạn thảo để học sinh sửa và nộp lại.

### 2.5. Quiz ôn tập kèm gợi ý phân tích (`student-quiz.html` + `student-quiz.js`)
- **Hai chế độ ôn tập:** Chọn riêng 1 tác phẩm hoặc chọn `Tổng hợp toàn bộ tác phẩm THPT` (toàn bộ ngân hàng câu hỏi đang hoạt động).
- **Trải nghiệm học chủ động 3 nhịp:**
  1. Trước khi chọn đáp án: bấm `💡 Xem gợi ý phân tích` để đọc định hướng tư duy (`q.hint`).
  2. Sau khi chọn đáp án: khóa 4 nút chọn, đánh dấu rõ cả màu sắc lẫn biểu tượng (`✓ Đáp án đúng` / `✕ Bạn đã chọn`) và hiện hộp **Giải thích & Liên hệ tác phẩm (`q.explanation`)** kèm đường dẫn mở lại Bản đồ SVG của tác phẩm đó.
  3. Hoàn thành câu cuối: tính điểm, tỷ lệ `%`, số giây hoàn thành (`durationSec`), lưu mới vào `quizResults` qua `VanFlowAPI.create` và cập nhật tức thì bảng Lịch sử bên dưới.

---

## 3. Kết quả kiểm thử trên Microsoft Edge Headless

Kiểm thử tự động bằng trình chạy E2E trên toàn bộ **5 màn hình Học sinh** ở cả 2 mốc khung nhìn (`Desktop 1280px` và `Mobile 390px` chính xác) cùng kiểm tra ảnh chụp PNG trực quan:

- **Kiểm tra cấu trúc & giao diện (`5/5` Desktop `1280px` & `5/5` Mobile `390px` đạt 100%):**
  - `overflowX: false` trên toàn bộ 10 lượt kiểm tra (`scrollWidth <= 1280` và `scrollWidth <= 390`).
  - `0` lỗi Console (`errors: []`, `Edge Stderr CONSOLE lines: 0`).
  - `100%` hình ảnh tải hoàn chỉnh (`naturalWidth > 0`, `brokenImgs: []`).
  - `100%` đạt chuẩn HTML5 ngữ nghĩa: `hasMetaDesc: true`, `hasMain: true`, `hasFooter: true`, `h1Count: 1`, `headingSkip: false`.
- **Kiểm thử tương tác nghiệp vụ thực tế (`6/6` kịch bản đạt 100%):**
  1. `teacherBlockedWith403`: Đăng nhập Giáo viên rồi mở `student-dashboard.html` → tự động chặn và chuyển sang `/pages/403.html`.
  2. `studentDashboard`: Hiển thị đúng điểm TB `7.50`, thanh cảnh báo bài `revision`, và `3` thanh điểm Rubric.
  3. `studentWorkView`: Đủ `5` nút Bản đồ SVG (*Vợ chồng A Phủ*), bấm nút #4 hiện chi tiết *"Đêm đông cắt dây cứu A Phủ"*, chuyển tab Reading bấm `A+` (`1.16rem`) + bật/thoát Zen bằng `Esc`, chuyển tab Gallery mở Lightbox `<dialog>` thành công.
  4. `studentOutline`: Nạp khung gợi ý GV → sang Bước 2 đảo vị trí Luận điểm #1 ↔ #2 khớp chính xác → sang Bước 3 lưu hoàn thành (tăng `3 → 4` bản ghi trong `LocalStorage`) → bấm Lưu trữ mềm giảm về `3`.
  5. `studentWriting`: Xem bài #1 hiện đủ phản hồi Rubric `7.50 / 10`; chọn bài #3 nộp bài thiếu từ bị chặn bằng `.field-error`; chèn dàn ý + hoàn thiện đủ từ rồi nộp thành công sang trạng thái `submitted`.
  6. `studentQuiz`: Mở gợi ý tư duy, trả lời đúng `2/2 (100%)` câu hỏi *Vợ chồng A Phủ*, tự lưu lượt mới vào `quizResults` (bảng lịch sử tăng `3 → 4` dòng).
- **Tinh chỉnh thị giác bổ sung:** Thêm `.data-table .btn { white-space: nowrap; }` trong `css/style.css` để nút thao tác trong bảng (như `Mở bài`) luôn gọn trên 1 dòng.

---

## 4. Gợi ý trả lời vấn đáp nhanh cho Bước 4

1. **Hỏi:** *Chức năng kéo-thả dàn ý ở `student-outline.html` có hoạt động trên bàn phím hoặc điện thoại không?*  
   **Đáp:** Có. Ngoài sự kiện kéo-thả HTML5 (`draggable`, `dragstart`, `dragover`, `drop`), mỗi thẻ luận điểm đều có cặp nút `↑` và `↓` gọi chung hàm `moveSection(fromIdx, toIdx)`, giúp người dùng điện thoại cảm ứng hoặc chỉ dùng bàn phím vẫn sắp xếp luận điểm dễ dàng.
2. **Hỏi:** *Vì sao ở trang viết bài (`student-writing.html`), nút "Lưu bản nháp" không kiểm tra số từ tối thiểu nhưng nút "Nộp bài" lại chặn?*  
   **Đáp:** Đúng nghiệp vụ học tập: học sinh cần lưu nháp dở dang bất cứ lúc nào để không mất nội dung, nhưng khi nộp chính thức cho Giáo viên thì phải đạt đủ `task.minWords` (ví dụ 200 từ) để đảm bảo chất lượng bài nghị luận.
3. **Hỏi:** *Điểm nhấn sáng tạo ở trang Quiz (`student-quiz.html`) là gì?*  
   **Đáp:** Thay vì chỉ báo Đúng/Sai khô khan, mỗi câu đều có **Gợi ý tư duy** mở trước khi trả lời và **Giải thích gắn với chi tiết nghệ thuật trong tác phẩm** kèm đường dẫn quay thẳng về Bản đồ SVG để học sinh củng cố kiến thức ngay tại chỗ.
