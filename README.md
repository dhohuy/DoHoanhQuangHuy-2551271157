# VănFlow — Hệ thống Học tập & Luyện viết Môn Ngữ văn THPT (`CSE122`)

> **Bài tập lớn học phần:** CSE122 — Phát triển ứng dụng Web cơ bản (Trường Đại học Thủy lợi)  
> **Kho mã nguồn GitHub:** https://github.com/dhohuy/DoHoanhQuangHuy-2551271157  

**VănFlow 3.2.1** · [Mở website](https://dhohuy.github.io/DoHoanhQuangHuy-2551271157/) · [Đề BTL-08](https://vietcodedi.id.vn/projects/topics/8?class=46) · [Kết quả kiểm thử](docs/nghiem-thu-321.md) · [Trello](https://trello.com/b/CqSurlXA) · [Học liệu](docs/hoc-lieu-32.md)

## [Nhóm thực hiện](docs/team-assignment.md)

| Họ và tên | Mã sinh viên | Phần phụ trách |
| --- | --- | --- |
| Đỗ Hoành Quang Huy (nhóm trưởng) | 2551271157 | Khách, học sinh và giao diện đáp ứng |
| Trương Quốc Nhật | 2551271194 | Giáo viên, dữ liệu và Mock API |
| Nguyễn Tường Thành Nam | 2551271187 | Quản trị, giao diện dùng chung, xác thực và phát hành |

## 1. Trải nghiệm học tập

VănFlow hỗ trợ bốn vai trò trên 20 màn hình. Khách đọc thử, học sinh làm bài, giáo viên giao đề và chấm, quản trị viên xử lý tài khoản và danh mục.

1. Học sinh đọc, khám phá bản đồ, phân tích, làm quiz riêng, lập dàn ý, viết bài và tự đánh giá.
2. Bản nháp và kết quả đã nộp được lưu riêng. Khi giáo viên yêu cầu sửa, học sinh có thể nộp lại và đối chiếu lượt trước.
3. Dữ liệu cục bộ mới có 50 tác phẩm, 154 nút bản đồ, 150 câu hỏi riêng, mỗi tác phẩm có 3 câu, và 36 thẻ ghi nhớ. Có 12 khung dàn ý và 13 đề viết. Lớp mẫu 12A1 thấy 10 đề đang mở, gồm 3 đề của lớp và 7 đề luyện chung. Bộ lọc **Có quiz và đề viết** tìm tác phẩm có câu hỏi riêng và có đề đang mở cho lớp của người học. Quiz tổng hợp không ghi điểm cho một tác phẩm riêng.
4. Khách và học sinh dùng Trợ lý Ngữ văn cục bộ. Chế độ thử nghiệm Gemini dành cho nhân sự đủ điều kiện. Không cần khóa API để trình diễn.
5. Giao diện dùng bảng màu Nord trong `css/tokens.css`, hỗ trợ hai chủ đề và tùy chọn giảm chuyển động của hệ điều hành.

## 2. Giao diện và báo cáo

Bản 3.2.1 có [bảng kiểm 208 lượt hiển thị](docs/kiem-thu-giao-dien-321.csv) và [kịch bản kiểm tra theo vai trò](docs/nghiem-thu-321.md). Ảnh thiết kế, slide và PDF bên dưới thuộc bản 3.2.0.

| Chế độ sáng | Chế độ tối |
| --- | --- |
| ![Trang chủ sáng](design/anh/01-index.jpg) | ![Trang chủ tối](design/anh/dark-index-1366.jpg) |

[Điện thoại 390 px](design/anh/light-index-390.jpg) · [Thiết kế 20 màn hình](design/README.md) · [Nghiệm thu 3.2.0](docs/nghiem-thu-32.md)

## 3. Minh chứng 20 màn hình

Bản 3.2.1 phát triển từ [mốc 3.2.0 · 442a6f4](https://github.com/dhohuy/DoHoanhQuangHuy-2551271157/tree/442a6f4). Bản này sửa quản lý câu hỏi, thống kê bài nộp và cách trình bày bộ lọc, ảnh bìa, công cụ ôn thi trên điện thoại.

[Kế hoạch và kịch bản OBS](docs/07-github-trello-obs-muc-16-18.md) · [Tra cứu vấn đáp](docs/bao-ve.md) · [Phân công](docs/screen-list.md) · [Thiết kế](design/README.md) · [Slide](design/bao-cao.pptx) · [PDF](design/bao-cao.pdf) · [Kịch bản thuyết trình](docs/dien-tap-32.md)

Mỗi mã công việc dẫn đến thẻ Trello của màn hình tương ứng. Xem thêm [bảng nhóm trên ViệtCodeĐi](https://vietcodedi.id.vn/student/projects/46#bang-cong-viec) sau khi đăng nhập. Mốc 3f842db ghi nhận thay đổi chung cho 20 trang HTML. Để xác nhận đóng góp từng người, cần đối chiếu lịch sử chỉnh sửa và bổ sung video OBS của từng thành viên.

| STT | Mã nguồn | Phụ trách | Công việc cần trình diễn | Mốc chung | Video OBS |
| --- | --- | --- | --- | --- | --- |
| 1 | [index.html](index.html) · [home.js](js/modules/home.js) | Đỗ Hoành Quang Huy | [TASK-04](https://trello.com/c/o3uFkijr) · Tìm tác phẩm theo lớp | [3f842db](https://github.com/dhohuy/DoHoanhQuangHuy-2551271157/commit/3f842db2f71ca2318dd68de876a9c6b486adc50f) | Chờ liên kết |
| 2 | [visitor-preview.html](pages/visitor-preview.html) · [visitor-preview.js](js/modules/visitor-preview.js), [svg-map.js](js/modules/svg-map.js) | Đỗ Hoành Quang Huy | [TASK-05](https://trello.com/c/zp7YV1AP) · Xem bản đồ công khai | [3f842db](https://github.com/dhohuy/DoHoanhQuangHuy-2551271157/commit/3f842db2f71ca2318dd68de876a9c6b486adc50f) | Chờ liên kết |
| 3 | [register.html](pages/register.html) · [auth-pages.js](js/modules/auth-pages.js) | Đỗ Hoành Quang Huy và Nguyễn Tường Thành Nam | [TASK-06](https://trello.com/c/ov4MHgYL) · Đăng ký giáo viên chờ duyệt | [3f842db](https://github.com/dhohuy/DoHoanhQuangHuy-2551271157/commit/3f842db2f71ca2318dd68de876a9c6b486adc50f) | Chờ liên kết |
| 4 | [login.html](pages/login.html) · [auth-pages.js](js/modules/auth-pages.js) | Nguyễn Tường Thành Nam | [TASK-03.1](https://trello.com/c/UReJ5Yqq) · Thử tài khoản bị khóa | [3f842db](https://github.com/dhohuy/DoHoanhQuangHuy-2551271157/commit/3f842db2f71ca2318dd68de876a9c6b486adc50f) | Chờ liên kết |
| 5 | [profile.html](pages/profile.html) · [profile.js](js/modules/profile.js) | Nguyễn Tường Thành Nam | [TASK-03.2](https://trello.com/c/mvJRPSEj) · Đổi tên và giữ nguyên lớp | [3f842db](https://github.com/dhohuy/DoHoanhQuangHuy-2551271157/commit/3f842db2f71ca2318dd68de876a9c6b486adc50f) | Chờ liên kết |
| 6 | [403.html](pages/403.html) · [error-pages.js](js/modules/error-pages.js) | Nguyễn Tường Thành Nam | [TASK-03.3](https://trello.com/c/A0twIQo9) · Thử đường dẫn sai vai trò | [3f842db](https://github.com/dhohuy/DoHoanhQuangHuy-2551271157/commit/3f842db2f71ca2318dd68de876a9c6b486adc50f) | Chờ liên kết |
| 7 | [404.html](pages/404.html) · [error-pages.js](js/modules/error-pages.js) | Nguyễn Tường Thành Nam | [TASK-03.4](https://trello.com/c/IYOHRiYB) · Quay về từ URL không tồn tại | [3f842db](https://github.com/dhohuy/DoHoanhQuangHuy-2551271157/commit/3f842db2f71ca2318dd68de876a9c6b486adc50f) | Chờ liên kết |
| 8 | [student-dashboard.html](pages/student-dashboard.html) · [student-dashboard.js](js/modules/student-dashboard.js) | Đỗ Hoành Quang Huy | [TASK-07](https://trello.com/c/saDJZpL1) · Mở đúng bài cần sửa | [3f842db](https://github.com/dhohuy/DoHoanhQuangHuy-2551271157/commit/3f842db2f71ca2318dd68de876a9c6b486adc50f) | Chờ liên kết |
| 9 | [student-work-view.html](pages/student-work-view.html) · [student-work-view.js](js/modules/student-work-view.js), [svg-map.js](js/modules/svg-map.js) | Đỗ Hoành Quang Huy | [TASK-08](https://trello.com/c/HW79Bbvs) · Đọc, lưu dẫn chứng và xem bản đồ | [3f842db](https://github.com/dhohuy/DoHoanhQuangHuy-2551271157/commit/3f842db2f71ca2318dd68de876a9c6b486adc50f) | Chờ liên kết |
| 10 | [student-outline.html](pages/student-outline.html) · [student-outline.js](js/modules/student-outline.js) | Đỗ Hoành Quang Huy | [TASK-09](https://trello.com/c/uwWkoqPM) · Đổi thứ tự và hoàn tác | [3f842db](https://github.com/dhohuy/DoHoanhQuangHuy-2551271157/commit/3f842db2f71ca2318dd68de876a9c6b486adc50f) | Chờ liên kết |
| 11 | [student-writing.html](pages/student-writing.html) · [student-writing.js](js/modules/student-writing.js) | Đỗ Hoành Quang Huy | [TASK-10](https://trello.com/c/kv3rrobw) · Nộp lại và tự đánh giá | [3f842db](https://github.com/dhohuy/DoHoanhQuangHuy-2551271157/commit/3f842db2f71ca2318dd68de876a9c6b486adc50f) | Chờ liên kết |
| 12 | [student-quiz.html](pages/student-quiz.html) · [student-quiz.js](js/modules/student-quiz.js) | Đỗ Hoành Quang Huy | [TASK-11](https://trello.com/c/IA88hTLZ) · Làm lại câu sai | [3f842db](https://github.com/dhohuy/DoHoanhQuangHuy-2551271157/commit/3f842db2f71ca2318dd68de876a9c6b486adc50f) | Chờ liên kết |
| 13 | [teacher-dashboard.html](pages/teacher-dashboard.html) · [teacher-dashboard.js](js/modules/teacher-dashboard.js) | Trương Quốc Nhật | [TASK-12](https://trello.com/c/SdZ3nbjV) · Đối chiếu lớp và hàng đợi | [3f842db](https://github.com/dhohuy/DoHoanhQuangHuy-2551271157/commit/3f842db2f71ca2318dd68de876a9c6b486adc50f) | Chờ liên kết |
| 14 | [teacher-work-manage.html](pages/teacher-work-manage.html) · [teacher-work-manage.js](js/modules/teacher-work-manage.js), [svg-map.js](js/modules/svg-map.js) | Trương Quốc Nhật | [TASK-13](https://trello.com/c/WCdR3FVr) · Soạn câu hỏi theo tác phẩm | [3f842db](https://github.com/dhohuy/DoHoanhQuangHuy-2551271157/commit/3f842db2f71ca2318dd68de876a9c6b486adc50f) | Chờ liên kết |
| 15 | [teacher-outline-build.html](pages/teacher-outline-build.html) · [teacher-outline-build.js](js/modules/teacher-outline-build.js) | Trương Quốc Nhật | [TASK-14](https://trello.com/c/BvUypM0U) · Sao chép khung dàn ý | [3f842db](https://github.com/dhohuy/DoHoanhQuangHuy-2551271157/commit/3f842db2f71ca2318dd68de876a9c6b486adc50f) | Chờ liên kết |
| 16 | [teacher-assignment.html](pages/teacher-assignment.html) · [teacher-assignment.js](js/modules/teacher-assignment.js) | Trương Quốc Nhật | [TASK-15](https://trello.com/c/wAZ9PDGG) · Kiểm tra hạn nộp | [3f842db](https://github.com/dhohuy/DoHoanhQuangHuy-2551271157/commit/3f842db2f71ca2318dd68de876a9c6b486adc50f) | Chờ liên kết |
| 17 | [teacher-grading.html](pages/teacher-grading.html) · [teacher-grading.js](js/modules/teacher-grading.js) | Trương Quốc Nhật | [TASK-16](https://trello.com/c/7YvFqNzs) · Chấm và yêu cầu sửa | [3f842db](https://github.com/dhohuy/DoHoanhQuangHuy-2551271157/commit/3f842db2f71ca2318dd68de876a9c6b486adc50f) | Chờ liên kết |
| 18 | [admin-dashboard.html](pages/admin-dashboard.html) · [admin-dashboard.js](js/modules/admin-dashboard.js) | Nguyễn Tường Thành Nam | [TASK-17](https://trello.com/c/GIU2QaWf) · Lọc bản ghi mới nhất | [3f842db](https://github.com/dhohuy/DoHoanhQuangHuy-2551271157/commit/3f842db2f71ca2318dd68de876a9c6b486adc50f) | Chờ liên kết |
| 19 | [admin-user-management.html](pages/admin-user-management.html) · [admin-user-management.js](js/modules/admin-user-management.js) | Nguyễn Tường Thành Nam | [TASK-18](https://trello.com/c/oJrDVepr) · Duyệt giáo viên | [3f842db](https://github.com/dhohuy/DoHoanhQuangHuy-2551271157/commit/3f842db2f71ca2318dd68de876a9c6b486adc50f) | Chờ liên kết |
| 20 | [admin-config.html](pages/admin-config.html) · [admin-config.js](js/modules/admin-config.js) | Nguyễn Tường Thành Nam | [TASK-19](https://trello.com/c/d2Lwrg8w) · Kiểm tra số từ tối thiểu | [3f842db](https://github.com/dhohuy/DoHoanhQuangHuy-2551271157/commit/3f842db2f71ca2318dd68de876a9c6b486adc50f) | Chờ liên kết |

---

## 4. Hướng dẫn chạy nhanh & Tài khoản kiểm thử

Để xem ngay, mở `index.html` bằng Edge hoặc Chrome. Nếu máy đã có Node.js, chạy `node scripts/preview.cjs 8321` từ thư mục dự án rồi mở [VănFlow trên máy này](http://127.0.0.1:8321/). Dùng Ctrl+C khi muốn dừng máy chủ. Không cần cài gói hoặc biên dịch.

Chạy `node scripts/check-data.cjs` để kiểm tra liên kết giữa các tác phẩm, khung dàn ý, đề, bài nộp và câu hỏi trước buổi trình bày.

Phần giao diện dùng HTML5, CSS3 và JavaScript thuần. Có thể chạy trực tiếp từ đĩa. Chọn cùng một địa chỉ gốc và hồ sơ trình duyệt để các vai trò dùng chung dữ liệu demo.

[Kho dữ liệu cục bộ](docs/05-du-lieu-gia-lap-api-muc-13.md) kết hợp `assets/data/seed-data.js` và `assets/data/sgk-curriculum-pack.js`. Chế độ JSON Server tùy chọn đọc `db.json` riêng với 8 tác phẩm gốc. Bản 3.2.1 được kiểm thử ở chế độ lưu trữ cục bộ mặc định.

### Tài khoản mẫu đăng nhập (`pages/login.html` có nút điền nhanh 1 lần bấm)

| Vai trò | Email | Mật khẩu | Trạng thái |
| :--- | :--- | :--- | :--- |
| Học sinh (12A1) | `nguyenvana@vanflow.edu.vn` | `password123` | `active` |
| Giáo viên (12A1) | `tranthib@vanflow.edu.vn` | `password123` | `active` |
| Quản trị viên | `admin@vanflow.edu.vn` | `admin123` | `active` |
| Giáo viên chờ duyệt | `nguyenthuha@vanflow.edu.vn` | `password123` | `pending` (chặn đăng nhập) |
| Giáo viên bị từ chối | `doquanghuy@vanflow.edu.vn` | `password123` | `rejected` (hiển thị lý do) |
| Học sinh bị khóa | `phamhoangnam@vanflow.edu.vn` | `password123` | `disabled` (chặn đăng nhập) |

> **Mẹo kiểm thử nhanh:** Thanh tiện ích góc trên phải ở mọi trang cho phép chuyển nhanh vai trò (`Khách / Học sinh / Giáo viên / Quản trị viên`), giả lập trạng thái Mock API (`Bình thường / Chậm / Rỗng / Lỗi`), khôi phục dữ liệu mẫu (`↺ Reset`) và chuyển chế độ Sáng/Tối.

---

## 5. Tài liệu kỹ thuật, Phân công nhóm & Vấn đáp

- [Bảng kiểm kê 20 màn hình](docs/screen-list.md)
- [Phân công công việc và kịch bản quay OBS](docs/team-assignment.md)
- [Cẩm nang giải thích mã nguồn & Trả lời vấn đáp](docs/oral-defense-guide.md)
- [Khai báo sử dụng công cụ AI (Mục 21)](docs/ai-usage-report.md)
- [Bản phác thảo giao diện ban đầu](docs/wireframe-notes.md)
- Giải thích mã nguồn theo từng bước xây dựng: `docs/step-01-foundation-and-assets.md` → `docs/step-08-pro-redesign-sgk-gemini-chatbot.md`.
- Tệp hiệu ứng tách riêng (dễ tinh chỉnh thẩm mỹ độc lập): `css/animations.css`.
- Trợ lý Ngữ văn nằm trong `css/chatbot.css`, `js/ai-chatbot.js`.
