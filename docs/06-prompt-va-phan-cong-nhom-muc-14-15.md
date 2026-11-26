# Gợi Ý Prompt & Phân Công 3 Phần Độc Lập Cho Nhóm (Mục 14 – 15)

## 1. Gợi ý Prompt mẫu (Mục 14)
Prompt chuẩn tạo dữ liệu Mock API đã thực thi và kiểm chứng hợp lệ tại `data/db.json`:
> *"Tạo file `db.json` (JSON Server) cho hệ thống VănFlow, gồm các entity `users`, `genres`, `works`, `workNodes`, `outlines`, `writingTasks`, `essaySubmissions`, `quizResults`, mỗi entity 5–8 bản ghi mẫu theo môn Ngữ văn THPT, có `id`, `timestamps`, và trường phù hợp nghiệp vụ. Xuất dạng JSON hợp lệ."*

---

## 2. Cấu Trúc Chia 3 Phần Rõ Ràng Sau Khi Hoàn Thiện (Mục 15)

Khi hoàn thiện mã nguồn dự án, toàn bộ tệp, nhánh Git và tài liệu hướng dẫn quay OBS sẽ được đóng gói tách bạch thành **3 gói công việc độc lập (`SV1`, `SV2`, `SV3`)** đúng theo đề cương để 2 thành viên còn lại dễ dàng tiếp nhận, đẩy nhánh/PR và quay OBS phần của mình:

| Thành viên | Mảng nghiệp vụ & Màn hình sở hữu (HTML + CSS + JS riêng) | Trách nhiệm chéo bắt buộc sở hữu | Nhánh Git gợi ý |
| :--- | :--- | :--- | :--- |
| **SV1** | **Khách + Học sinh (8 màn hình gốc):**<br/>`index.html`, `visitor-preview.html`, `register.html`, `student-dashboard.html`, `student-work-view.html`, `student-outline.html`, `student-writing.html`, `student-quiz.html` | Giao diện dùng chung cơ bản & **Responsive** toàn hệ thống | `feat/sv1-guest-student` |
| **SV2** | **Giáo viên (5 màn hình gốc):**<br/>`teacher-dashboard.html`, `teacher-work-manage.html`, `teacher-outline-build.html`, `teacher-assignment.html`, `teacher-grading.html` | Tầng **JavaScript / Dữ liệu / Mock API** (`api.js`, `data/db.json`, validation chung) & Review PR | `feat/sv2-teacher-data` |
| **SV3** | **Quản trị viên + Điều hướng/Dùng chung (3 màn hình gốc + trang dùng chung):**<br/>`admin-dashboard.html`, `admin-user-management.html`, `admin-config.html` *(kèm `login.html`, `403.html`, `404.html`, `profile.html`)* | **Hệ thống thiết kế / Bố cục / Điều hướng nhất quán** (`auth.js`, header/sidebar chung), Khả năng tiếp cận (a11y) & Phát hành | `feat/sv3-admin-layout` |

> **Cam kết khi bàn giao cuối kỳ:** Mỗi phần (`SV1`, `SV2`, `SV3`) đều có đủ **HTML + CSS + JavaScript + Dữ liệu + hướng dẫn Commit/PR + ghi chú giải mã code & bài tập "làm lại được"** riêng biệt để hai bạn còn lại nhìn vào là nắm bắt và thực hiện được ngay.
