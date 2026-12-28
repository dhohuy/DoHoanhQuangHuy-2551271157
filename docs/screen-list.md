# Bảng Kiểm Kê Chính Thức 20 Màn Hình — VănFlow (`CSE122`)

> VănFlow 3.2.1 có 20 màn hình. Tệp `404.html` ở gốc chỉ chuyển đến `pages/404.html`. [Xem phạm vi kiểm thử](nghiem-thu-321.md).

Cột trạng thái phản ánh phần triển khai giao diện. [README](../README.md) theo dõi riêng các liên kết video OBS.

[Nhóm thực hiện](team-assignment.md) gồm Đỗ Hoành Quang Huy, Trương Quốc Nhật và Nguyễn Tường Thành Nam.

| STT | Tệp HTML | Mô-đun JS | Vai trò | Mục 08 / Dùng chung | CRUD / Trạng thái chính | Phụ trách | Trạng thái |
| :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: |
| 1 | `index.html` | `js/modules/home.js` | Khách / Tất cả | Mục 08 (#1) | `R` · Lọc Văn 10/11/12, Chuyên đề, Thể loại, Tìm kiếm, Gallery | Đỗ Hoành Quang Huy | Hoàn thành |
| 2 | `pages/visitor-preview.html` | `visitor-preview.js`, `svg-map.js` | Khách / Tất cả | Mục 08 (#2) | `R` · Reading Mode (`A−`/`A+`/`Zen`/`Dark`), Bản đồ SVG mẫu, Gallery | Đỗ Hoành Quang Huy | Hoàn thành |
| 3 | `pages/register.html` | `js/modules/auth-pages.js` | Khách | Mục 08 (#3) | `C` · HS `active`, GV `pending`, gợi ý lớp từ `settings.classes` | Đỗ Hoành Quang Huy và Nguyễn Tường Thành Nam | Hoàn thành |
| 4 | `pages/login.html` | `js/modules/auth-pages.js` | Khách | Dùng chung (#17) | Đăng nhập học sinh, giáo viên hoặc quản trị viên, chặn `pending`/`rejected`(lý do)/`disabled` | Nguyễn Tường Thành Nam | Hoàn thành |
| 5 | `pages/profile.html` | `js/modules/profile.js` | HS, GV, Admin | Dùng chung (#18) | `R/U` · Cập nhật thông tin hồ sơ & đổi mật khẩu | Nguyễn Tường Thành Nam | Hoàn thành |
| 6 | `pages/403.html` | `js/modules/error-pages.js` | Tất cả | Dùng chung (#19) | Chặn truy cập trái vai trò (Route Guard RBAC) | Nguyễn Tường Thành Nam | Hoàn thành |
| 7 | `pages/404.html` | `js/modules/error-pages.js` | Tất cả | Dùng chung (#20) | Điều hướng an toàn khi sai đường dẫn | Nguyễn Tường Thành Nam | Hoàn thành |
| 8 | `pages/student-dashboard.html` | `js/modules/student-dashboard.js` | Học sinh | Mục 08 (#4) | `R` · KPI điểm TB, cảnh báo `revision`, biểu đồ Rubric, lịch sử | Đỗ Hoành Quang Huy | Hoàn thành |
| 9 | `pages/student-work-view.html` | `student-work-view.js`, `svg-map.js` | Học sinh | Mục 08 (#5) | `R` · **Cách 1 Mục 11:** Bản đồ SVG, dòng sự kiện, nhân vật, Reading Mode, Gallery | Đỗ Hoành Quang Huy | Hoàn thành |
| 10 | `pages/student-outline.html` | `js/modules/student-outline.js` | Học sinh | Mục 08 (#6) | `C/R/U/Archive` · **Cách 2 Mục 11:** Lập dàn ý 3 bước kéo-thả, nạp khung GV | Đỗ Hoành Quang Huy | Hoàn thành |
| 11 | `pages/student-writing.html` | `js/modules/student-writing.js` | Học sinh | Mục 08 (#7) | `C/R/U` · Tham chiếu dàn ý, đếm từ real-time, lưu nháp, sửa và nộp lại, tự đánh giá 8 tiêu chí | Đỗ Hoành Quang Huy | Hoàn thành |
| 12 | `pages/student-quiz.html` | `js/modules/student-quiz.js` | Học sinh | Mục 08 (#8) | `C/R` · **Cách 3 Mục 11:** Quiz riêng, quiz tổng hợp và thẻ ghi nhớ | Đỗ Hoành Quang Huy | Hoàn thành |
| 13 | `pages/teacher-dashboard.html` | `js/modules/teacher-dashboard.js` | Giáo viên | Mục 08 (#9) | `R` · Lọc lớp, sắp xếp điểm, hàng đợi chờ chấm, phân bố điểm | Trương Quốc Nhật | Hoàn thành |
| 14 | `pages/teacher-work-manage.html` | `teacher-work-manage.js`, `svg-map.js` | Giáo viên | Mục 08 (#10) | `C/R/U/Archive` · 4 Tab: Tác phẩm, Bản đồ SVG & Nhân vật, Gallery, Quiz | Trương Quốc Nhật | Hoàn thành |
| 15 | `pages/teacher-outline-build.html` | `js/modules/teacher-outline-build.js` | Giáo viên | Mục 08 (#11) | `C/R/U/Archive/Clone` · Dựng khung gợi ý nhiều luận điểm, nhân bản | Trương Quốc Nhật | Hoàn thành |
| 16 | `pages/teacher-assignment.html` | `js/modules/teacher-assignment.js` | Giáo viên | Mục 08 (#12) | `C/R/U/Close/Cancel` · Giao đề lớp, tiến độ nộp, chặn hạn quá khứ | Trương Quốc Nhật | Hoàn thành |
| 17 | `pages/teacher-grading.html` | `js/modules/teacher-grading.js` | Giáo viên | Mục 08 (#13) | `R/U` · **Cách 4 Mục 11:** Chấm Rubric `0.25`, tự phân tích, cập nhật `essayAvg` | Trương Quốc Nhật | Hoàn thành |
| 18 | `pages/admin-dashboard.html` | `js/modules/admin-dashboard.js` | Quản trị viên | Mục 08 (#14) | `R` · Thống kê, cảnh báo duyệt GV, biểu đồ, dữ liệu cập nhật gần đây lọc theo ngày | Nguyễn Tường Thành Nam | Hoàn thành |
| 19 | `pages/admin-user-management.html` | `js/modules/admin-user-management.js` | Quản trị viên | Mục 08 (#15) | `C/R/U/Disable` · Duyệt/Từ chối GV (bắt buộc lý do), chặn tự khóa | Nguyễn Tường Thành Nam | Hoàn thành |
| 20 | `pages/admin-config.html` | `js/modules/admin-config.js` | Quản trị viên | Mục 08 (#16) | `C/R/U/Archive` · 3 Tab: Thể loại (`genres`), Chủ đề (`topics`), Tham số (`settings`) | Nguyễn Tường Thành Nam | Hoàn thành |
