# Bảng Kiểm Kê Chính Thức 20 Màn Hình — VănFlow (`CSE122`)

> **Trạng thái tổng thể:** Đã hoàn thiện & kiểm thử tự động `20 / 20` màn hình trên Microsoft Edge Headless (`Desktop 1280px` & `Mobile 390px` chính xác, `0` lỗi Console, `0` ảnh vỡ, `0` tràn ngang).

| STT | Tệp HTML | Mô-đun JS | Vai trò | Mục 08 / Dùng chung | CRUD / Trạng thái chính | Phụ trách | Trạng thái |
| :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: |
| 1 | `index.html` | `js/modules/home.js` | Khách / Tất cả | Mục 08 (#1) | `R` · Lọc Văn 10/11/12, Chuyên đề, Thể loại, Tìm kiếm, Gallery | SV1 | Hoàn thành |
| 2 | `pages/visitor-preview.html` | `visitor-preview.js`, `svg-map.js` | Khách / Tất cả | Mục 08 (#2) | `R` · Reading Mode (`A−`/`A+`/`Zen`/`Dark`), Bản đồ SVG mẫu, Gallery | SV1 | Hoàn thành |
| 3 | `pages/register.html` | `js/modules/auth-pages.js` | Khách | Mục 08 (#3) | `C` · HS `active`, GV `pending`, gợi ý lớp từ `settings.classes` | SV1 / SV3 | Hoàn thành |
| 4 | `pages/login.html` | `js/modules/auth-pages.js` | Khách | Dùng chung (#17) | Xác thực 4 vai trò, chặn `pending`/`rejected`(lý do)/`disabled` | SV3 | Hoàn thành |
| 5 | `pages/profile.html` | `js/modules/profile.js` | HS, GV, Admin | Dùng chung (#18) | `R/U` · Cập nhật thông tin hồ sơ & đổi mật khẩu | SV3 | Hoàn thành |
| 6 | `pages/403.html` | `js/modules/error-pages.js` | Tất cả | Dùng chung (#19) | Chặn truy cập trái vai trò (Route Guard RBAC) | SV3 | Hoàn thành |
| 7 | `pages/404.html` | `js/modules/error-pages.js` | Tất cả | Dùng chung (#20) | Điều hướng an toàn khi sai đường dẫn | SV3 | Hoàn thành |
| 8 | `pages/student-dashboard.html` | `js/modules/student-dashboard.js` | Học sinh | Mục 08 (#4) | `R` · KPI điểm TB, cảnh báo `revision`, biểu đồ Rubric, lịch sử | SV1 | Hoàn thành |
| 9 | `pages/student-work-view.html` | `student-work-view.js`, `svg-map.js` | Học sinh | Mục 08 (#5) | `R` · **Cách 1 Mục 11:** Bản đồ SVG, dòng sự kiện, nhân vật, Reading Mode, Gallery | SV1 | Hoàn thành |
| 10 | `pages/student-outline.html` | `js/modules/student-outline.js` | Học sinh | Mục 08 (#6) | `C/R/U/Archive` · **Cách 2 Mục 11:** Lập dàn ý 3 bước kéo-thả, nạp khung GV | SV1 | Hoàn thành |
| 11 | `pages/student-writing.html` | `js/modules/student-writing.js` | Học sinh | Mục 08 (#7) | `C/R/U` · Tham chiếu dàn ý, đếm từ real-time, lưu nháp/nộp bài, xem Rubric | SV1 | Hoàn thành |
| 12 | `pages/student-quiz.html` | `js/modules/student-quiz.js` | Học sinh | Mục 08 (#8) | `C/R` · **Cách 3 Mục 11:** Quiz kèm gợi ý tư duy & giải thích tác phẩm | SV1 | Hoàn thành |
| 13 | `pages/teacher-dashboard.html` | `js/modules/teacher-dashboard.js` | Giáo viên | Mục 08 (#9) | `R` · Lọc lớp, sắp xếp điểm, hàng đợi chờ chấm, phân bố điểm | SV2 | Hoàn thành |
| 14 | `pages/teacher-work-manage.html` | `teacher-work-manage.js`, `svg-map.js` | Giáo viên | Mục 08 (#10) | `C/R/U/Archive` · 4 Tab: Tác phẩm, Bản đồ SVG & Nhân vật, Gallery, Quiz | SV2 | Hoàn thành |
| 15 | `pages/teacher-outline-build.html` | `js/modules/teacher-outline-build.js` | Giáo viên | Mục 08 (#11) | `C/R/U/Archive/Clone` · Dựng khung gợi ý nhiều luận điểm, nhân bản | SV2 | Hoàn thành |
| 16 | `pages/teacher-assignment.html` | `js/modules/teacher-assignment.js` | Giáo viên | Mục 08 (#12) | `C/R/U/Close/Cancel` · Giao đề lớp, tiến độ nộp, chặn hạn quá khứ | SV2 | Hoàn thành |
| 17 | `pages/teacher-grading.html` | `js/modules/teacher-grading.js` | Giáo viên | Mục 08 (#13) | `R/U` · **Cách 4 Mục 11:** Chấm Rubric `0.25`, tự phân tích, cập nhật `essayAvg` | SV2 | Hoàn thành |
| 18 | `pages/admin-dashboard.html` | `js/modules/admin-dashboard.js` | Quản trị viên | Mục 08 (#14) | `R` · Thống kê, cảnh báo duyệt GV, biểu đồ, nhật ký lọc ngày | SV3 | Hoàn thành |
| 19 | `pages/admin-user-management.html` | `js/modules/admin-user-management.js` | Quản trị viên | Mục 08 (#15) | `C/R/U/Disable` · Duyệt/Từ chối GV (bắt buộc lý do), chặn tự khóa | SV3 | Hoàn thành |
| 20 | `pages/admin-config.html` | `js/modules/admin-config.js` | Quản trị viên | Mục 08 (#16) | `C/R/U/Archive` · 3 Tab: Thể loại (`genres`), Chủ đề (`topics`), Tham số (`settings`) | SV3 | Hoàn thành |
