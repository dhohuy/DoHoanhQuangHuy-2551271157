# VănFlow — Hệ thống Học tập & Luyện viết Môn Ngữ văn THPT (`CSE122`)

> **Bài tập lớn học phần:** CSE122 — Phát triển ứng dụng Web cơ bản (Trường Đại học Thủy lợi)  
> **Kho mã nguồn GitHub:** https://github.com/dhohuy/DoHoanhQuangHuy-2551271157  

**VănFlow 3.1.0** · [Mở website](https://dhohuy.github.io/DoHoanhQuangHuy-2551271157/) · [Bảng công việc Trello](https://trello.com/b/CqSurlXA) · [Thay đổi và kết quả kiểm thử](docs/preview-3.1.md)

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
3. Dữ liệu cục bộ mới có 50 tác phẩm, 150 nút bản đồ, 36 câu hỏi của 22 tác phẩm và 36 thẻ ghi nhớ. Bộ lọc **Có quiz và đề viết** tìm tác phẩm có câu hỏi riêng và có đề đang mở cho lớp của người học. Quiz tổng hợp không ghi điểm cho một tác phẩm riêng.
4. Khách và học sinh dùng Trợ lý Ngữ văn cục bộ. Chế độ thử nghiệm Gemini dành cho nhân sự đủ điều kiện. Không cần khóa API để trình diễn.
5. Giao diện dùng bảng màu Nord trong `css/tokens.css`, hỗ trợ hai chủ đề và tùy chọn giảm chuyển động của hệ điều hành.

## 2. Ảnh giao diện 3.1.0

| Trang chủ sáng | Trang chủ tối |
| --- | --- |
| ![Trang chủ sáng](docs/screenshots/home-desktop-1280.png) | ![Trang chủ tối](docs/screenshots/home-dark-1280.png) |
| ![Bản đồ Vợ nhặt](docs/screenshots/student-work-view-1280.png) | ![Bảng chấm](docs/screenshots/teacher-grading-1280.png) |
| ![Quản lý tài khoản](docs/screenshots/admin-users-1280.png) | ![Lập dàn ý](docs/screenshots/student-outline-1280.png) |

[Xem giao diện trên điện thoại](docs/screenshots/home-mobile-390.png)

## 3. Danh mục trọn bộ 20 màn hình

- **Khách & Dùng chung (7 trang):** `index.html`, `pages/visitor-preview.html`, `pages/login.html`, `pages/register.html`, `pages/profile.html`, `pages/403.html`, `pages/404.html`.
- **Học sinh (5 trang):** `pages/student-dashboard.html`, `pages/student-work-view.html`, `pages/student-outline.html`, `pages/student-writing.html`, `pages/student-quiz.html`.
- **Giáo viên (5 trang):** `pages/teacher-dashboard.html`, `pages/teacher-work-manage.html`, `pages/teacher-outline-build.html`, `pages/teacher-assignment.html`, `pages/teacher-grading.html`.
- **Quản trị viên (3 trang):** `pages/admin-dashboard.html`, `pages/admin-user-management.html`, `pages/admin-config.html`.

---

## 4. Hướng dẫn chạy nhanh & Tài khoản kiểm thử

Để xem ngay, mở `index.html` bằng Edge hoặc Chrome. Nếu máy đã có Node.js, chạy `node scripts/preview.cjs` từ thư mục dự án rồi mở [VănFlow trên máy này](http://127.0.0.1:8310/). Dùng Ctrl+C khi muốn dừng máy chủ. Không cần cài gói hoặc biên dịch.

Chạy `node scripts/check-data.cjs` để kiểm tra liên kết giữa các tác phẩm, khung dàn ý, đề, bài nộp và câu hỏi trước buổi trình bày.

Phần giao diện dùng HTML5, CSS3 và JavaScript thuần. Có thể chạy trực tiếp từ đĩa. Chọn cùng một địa chỉ gốc và hồ sơ trình duyệt để các vai trò dùng chung dữ liệu demo.

Dữ liệu cục bộ kết hợp `assets/data/seed-data.js` và `assets/data/sgk-curriculum-pack.js`. Chế độ JSON Server tùy chọn đọc `db.json` riêng với 8 tác phẩm gốc. Bản 3.1.0 được kiểm thử ở chế độ lưu trữ cục bộ mặc định.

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
