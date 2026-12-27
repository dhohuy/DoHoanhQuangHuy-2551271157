# Giải thích chi tiết mã nguồn Bước 5 — 5 Màn hình Giáo viên & 3 Màn hình Quản trị viên

> **Dự án:** VănFlow — Hệ thống học tập & luyện viết môn Ngữ văn THPT (CSE122)  
> **Nhánh thực hiện:** `feature/step-05-teacher-admin-screens` → hợp nhất vào `dev`  
> **Phạm vi:** Hoàn thiện trọn bộ `20/20` trang HTML của hệ thống (5 màn hình giáo viên do Trương Quốc Nhật phụ trách và 3 màn hình quản trị do Nguyễn Tường Thành Nam phụ trách), chốt **Cách truyền đạt 4 (Chấm Rubric tự phân tích)** của Mục 11.

---

## 1. Bản đồ 8 màn hình Giáo viên & Quản trị viên

| STT | Màn hình HTML | Mô-đun JS | Vai trò | Chức năng & Nghiệp vụ cốt lõi |
| :---: | :--- | :--- | :--- | :--- |
| 1 | `pages/teacher-dashboard.html` | `js/modules/teacher-dashboard.js` | Giáo viên | Lọc theo lớp, sắp xếp điểm TB, hàng đợi bài chờ chấm ưu tiên, biểu đồ phân bố dải điểm, bảng học sinh |
| 2 | `pages/teacher-work-manage.html` | `js/modules/teacher-work-manage.js` + `svg-map.js` | Giáo viên | 4 Tab CRUD + Lưu trữ mềm: Tác phẩm (`works`), Bản đồ SVG & Nhân vật (`workNodes`, `characters`) xem trước trực tiếp, Gallery (`galleryItems`), Ngân hàng Quiz (`quizQuestions`) |
| 3 | `pages/teacher-outline-build.html` | `js/modules/teacher-outline-build.js` | Giáo viên | Tạo/sửa khung dàn ý nhiều luận điểm (`outlines`), **Nhân bản** nhanh, xóa bản nháp & lưu trữ mềm bản đã công bố |
| 4 | `pages/teacher-assignment.html` | `js/modules/teacher-assignment.js` | Giáo viên | Giao đề (`writingTasks`) đồng bộ lớp & `defaultMinWords` từ `settings`, theo dõi tiến độ nộp theo lớp, đóng/hủy/lưu trữ mềm |
| 5 | `pages/teacher-grading.html` | `js/modules/teacher-grading.js` | Giáo viên | **Cách truyền đạt 4 (Mục 11):** Chấm Rubric thanh trượt + số bước `0.25`, tự cộng điểm, **tự phân tích điểm mạnh/yếu**, bắt buộc nhận xét khi `revision`, tự tính lại `essayAvg` của Học sinh |
| 6 | `pages/admin-dashboard.html` | `js/modules/admin-dashboard.js` | Quản trị viên | Thống kê toàn hệ thống, cảnh báo Giáo viên `pending`, biểu đồ vai trò & khối lớp, nhật ký hoạt động lọc theo khoảng ngày |
| 7 | `pages/admin-user-management.html` | `js/modules/admin-user-management.js` | Quản trị viên | Hàng đợi **Phê duyệt / Từ chối Giáo viên** (từ chối mở `<dialog>` bắt buộc ghi `rejectReason`), tạo/sửa tài khoản, vô hiệu hóa mềm & **chặn tự vô hiệu hóa chính mình** |
| 8 | `pages/admin-config.html` | `js/modules/admin-config.js` | Quản trị viên | 3 Tab CRUD: Thể loại (`genres`), Chủ đề chương trình (`topics`) với Ẩn/Hiển thị, và Tham số hệ thống (`settings`) |

---

## 2. Giải thích chi tiết kiến trúc từng phân hệ

### 2.1. Phân hệ Giáo viên (5 trang — Trương Quốc Nhật)
- **Bảo vệ phân quyền chặt (`allowedRoles: ['teacher']`):** Học sinh hoặc Quản trị viên cố mở bất kỳ đường dẫn `teacher-*.html` nào đều bị Route Guard chuyển ngay sang `pages/403.html`.
- **Quản lý học liệu tích hợp 4 Tab (`teacher-work-manage.html`):**
  - Tab **Tác phẩm:** Tạo/sửa đầy đủ khối lớp, thể loại, chuyên đề, ảnh bìa SVG nội bộ (không bao giờ vỡ ảnh), câu trích dẫn Blockquote; áp dụng **Lưu trữ mềm / Khôi phục** để không làm mất liên kết bài viết/Quiz cũ.
  - Tab **Bản đồ SVG & Nhân vật:** Tích hợp trực tiếp `VanFlowSvgMap.mountInteractiveMap` để Giáo viên thấy ngay bản đồ thay đổi sau mỗi lần thêm/sửa nút (`character`, `event`, `relation`). Kiểm tra chặt: **quan hệ không được nối một nút về chính nó** và **không trùng tên nhân vật** trong cùng tác phẩm.
  - Tab **Gallery** & **Ngân hàng Quiz:** Cho phép mở rộng tranh minh họa và câu hỏi trắc nghiệm (kèm gợi ý tư duy và giải thích liên hệ tác phẩm) cho từng bài văn.
- **Khung dàn ý gợi ý & Giao đề (`teacher-outline-build.html`, `teacher-assignment.html`):**
  - Hỗ trợ nút `📋 Nhân bản` tạo bản sao `draft` tức thì; chỉ cho phép **Xóa thật** khi đang là `draft`, còn bản đã công bố bắt buộc **Lưu trữ mềm** (đúng Mục 09).
  - Trang Giao đề đọc trực tiếp danh sách lớp `settings.classes` và số từ tối thiểu `settings.defaultMinWords` từ cấu hình của Quản trị viên, đồng thời chặn hạn nộp nhỏ hơn ngày hiện tại khi phát hành đề mới.
- **Chấm bài Rubric Tự Phân Tích (`teacher-grading.html` — Cách truyền đạt 4 của Mục 11):**
  - Mỗi tiêu chí (`Nội dung & Dẫn chứng 4đ`, `Kết cấu & Lập luận 3đ`, `Diễn đạt & Sáng tạo 3đ`) gắn cặp `<input type="range">` và `<input type="number" step="0.25">` đồng bộ hai chiều.
  - Hàm `buildAutoRubricInsight(scores)` đánh giá tỷ lệ `%` đạt được ở từng tiêu chí (`>= 80%`: điểm mạnh nổi bật; `< 65%`: điểm yếu cần cải thiện), hiển thị biểu đồ thanh màu trực quan và tạo câu nhận xét gợi ý có thể bấm `✨ Chèn gợi ý phân tích vào Nhận xét`.
  - Khi Giáo viên chọn kết luận `revision` (Yêu cầu viết lại), hệ thống bắt buộc nhập nhận xét tối thiểu `10` ký tự để Học sinh biết cần sửa gì.
  - Sau khi lưu bài chấm, hệ thống gọi ngay `VanFlowAPI.recalcStudentEssayAvg(sub.studentId)` để tính lại điểm viết trung bình mới nhất trong `users`, liên thông dữ liệu sang `student-dashboard.html` và `teacher-dashboard.html`.

### 2.2. Phân hệ Quản trị viên (3 trang — Nguyễn Tường Thành Nam)
- **Bảo vệ phân quyền chặt (`allowedRoles: ['admin']`):** Mọi vai trò khác truy cập đều bị chặn về `403.html`.
- **Tổng quan và dữ liệu cập nhật gần đây (admin-dashboard.html)**
  - Thống kê tài khoản, tác phẩm, lượt nộp và lượt làm quiz. Mỗi đối tượng hiển thị một dòng tương ứng với lần cập nhật cuối. Có thể lọc theo loại và khoảng ngày. Biểu mẫu báo lỗi khi ngày bắt đầu sau ngày kết thúc.
- **Quản lý tài khoản & Duyệt Giáo viên (`admin-user-management.html`):**
  - Hiển thị riêng khối **Hàng đợi Phê duyệt Giáo viên (`pending`)** ngay đầu trang.
  - Bấm `✓ Phê duyệt` chuyển tài khoản sang `active` ngay; bấm `✕ Từ chối` mở hộp thoại `<dialog id="rejectModal">` **bắt buộc nhập `rejectReason` (>= 8 ký tự)** — lý do này sẽ hiển thị lại cho Giáo viên ở `login.html`.
  - Nút **Vô hiệu hóa** của chính tài khoản Admin đang đăng nhập bị khóa `disabled` (và kiểm tra kép trong JS) để tránh tự khóa mình khỏi hệ thống.
- **Cấu hình Thể loại, Chủ đề & Tham số (`admin-config.html`):**
  - Quản lý `genres` và `topics` có kiểm tra trùng tên và chuyển đổi Ẩn/Hiển thị mềm (`visible` ↔ `archived`).
  - Cho phép chỉnh trực tiếp `siteName`, `academicYear`, `classes`, `defaultMinWords` (`50–2000`), `teacherApprovalRequired`, `defaultTheme` lưu vào `settings`.

---

## 3. Kết quả kiểm thử trên Microsoft Edge Headless

Toàn bộ **8 màn hình Giáo viên & Quản trị viên** đã chạy kiểm thử tự động E2E ở cả 2 mốc `Desktop 1280px` và `Mobile 390px` chính xác, kèm kiểm tra trực quan 6 ảnh chụp PNG:

- **Cấu trúc, Responsive & Tiếp cận (`8/8` Desktop `1280px` & `8/8` Mobile `390px` đạt 100%):**
  - `overflowX: false` trên cả 16 lượt đo (`scrollWidth <= 1280` và `scrollWidth <= 390`).
  - `0` lỗi Console (`errors: []`, `Edge Stderr CONSOLE lines: 0`), `100%` ảnh tải (`naturalWidth > 0`), `h1Count: 1`, `headingSkip: false`, đủ `<meta name="description">`, `<main>`, `<footer>`.
- **Nghiệp vụ E2E liên thông thực tế (`9/9` kịch bản đạt 100%):**
  1. `rbac403`: Học sinh mở `teacher-dashboard.html` và Giáo viên mở `admin-dashboard.html` đều bị chuyển về `/pages/403.html`.
  2. `teacherDashboard`: Hiện cảnh báo chờ chấm và danh sách học sinh sắp xếp đúng.
  3. `teacherWorkManage`: Bản đồ SVG trực tiếp đủ `5` mắt xích, Gallery đủ `2` tranh, Ngân hàng Quiz đủ `2` câu cho *Vợ chồng A Phủ*.
  4. `teacherOutline`: Nhân bản khung tăng `6 → 7`, xóa bản nháp trở lại `6`.
  5. `teacherAssignment`: Chặn hạn nộp quá khứ `2020-01-01`, tạo đề hợp lệ tăng `6 → 7`.
  6. `teacherGrading`: Chặn `revision` thiếu nhận xét; chỉnh Rubric `3.5 + 2.5 + 2.5 = 8.50 / 10`, chèn gợi ý phân tích, lưu thành công và **tự tính lại `essayAvg` của Học sinh #1 thành `6.75`**.
  7. `adminDashboard`: Hiện cảnh báo Giáo viên chờ duyệt và chặn khoảng ngày lọc ngược `fromDate > toDate`.
  8. `adminUserManagement`: Khóa nút tự vô hiệu hóa Admin #7, chặn lý do từ chối ngắn, lưu từ chối GV #5 với đúng `rejectReason`.
  9. `adminConfig`: Thêm thể loại mới thành công và cập nhật `defaultMinWords = 220` bền vững trong LocalStorage.
