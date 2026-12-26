# Gợi Ý Prompt & Phân Công 3 Phần Độc Lập Cho Nhóm (Mục 14 – 15)

## 1. Gợi ý Prompt mẫu (Mục 14)
Prompt chuẩn tạo dữ liệu Mock API đã thực thi và kiểm chứng hợp lệ tại `data/db.json`:
> *"Tạo file `db.json` (JSON Server) cho hệ thống VănFlow, gồm các entity `users`, `genres`, `works`, `workNodes`, `outlines`, `writingTasks`, `essaySubmissions`, `quizResults`, mỗi entity 5–8 bản ghi mẫu theo môn Ngữ văn THPT, có `id`, `timestamps`, và trường phù hợp nghiệp vụ. Xuất dạng JSON hợp lệ."*

---

## 2. Cấu Trúc Chia 3 Phần Rõ Ràng Sau Khi Hoàn Thiện (Mục 15)

Xem [danh sách thành viên và phân công chi tiết](team-assignment.md).

| Thành viên | Mảng nghiệp vụ & Màn hình sở hữu (HTML + CSS + JS riêng) | Trách nhiệm chéo bắt buộc sở hữu | Nhánh Git gợi ý |
| :--- | :--- | :--- | :--- |
| **Đỗ Hoành Quang Huy**<br/>2551271157 | **Khách + Học sinh (8 màn hình gốc):**<br/>`index.html`, `visitor-preview.html`, `register.html`, `student-dashboard.html`, `student-work-view.html`, `student-outline.html`, `student-writing.html`, `student-quiz.html` | Giao diện dùng chung cơ bản & **Responsive** toàn hệ thống | `feature/do-hoanh-quang-huy-guest-student` |
| **Trương Quốc Nhật**<br/>2551271194 | **Giáo viên (5 màn hình gốc):**<br/>`teacher-dashboard.html`, `teacher-work-manage.html`, `teacher-outline-build.html`, `teacher-assignment.html`, `teacher-grading.html` | Tầng **JavaScript / Dữ liệu / Mock API** (`api.js`, `data/db.json`, validation chung) & Review PR | `feature/truong-quoc-nhat-teacher-api` |
| **Nguyễn Tường Thành Nam**<br/>2551271187 | **Quản trị viên + Điều hướng/Dùng chung (3 màn hình gốc + trang dùng chung):**<br/>`admin-dashboard.html`, `admin-user-management.html`, `admin-config.html` *(kèm `login.html`, `403.html`, `404.html`, `profile.html`)* | **Hệ thống thiết kế / Bố cục / Điều hướng nhất quán** (`auth.js`, header/sidebar chung), Khả năng tiếp cận (a11y) & Phát hành | `feature/nguyen-tuong-thanh-nam-admin-layout` |

> **Bàn giao cuối kỳ** — Đỗ Hoành Quang Huy, Trương Quốc Nhật và Nguyễn Tường Thành Nam chuẩn bị mã HTML, CSS, JavaScript, dữ liệu và ghi chú giải thích phần mình phụ trách, kèm hướng dẫn tạo pull request và bài tập thực hành.
