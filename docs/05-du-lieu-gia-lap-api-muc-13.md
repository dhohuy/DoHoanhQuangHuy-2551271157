# Dữ liệu giả lập và Mock API · 3.2.1

## 1. Dữ liệu gốc

[db.json](../db.json) có 104 bản ghi thuộc 14 nhóm. Mỗi bản ghi gốc có mã, thời điểm tạo và thời điểm cập nhật. [seed-data.js](../assets/data/seed-data.js) chứa cùng dữ liệu để có thể mở từ đĩa. Số bản ghi của thư viện ảnh và bản đồ vượt mức 5–8 mẫu gợi ý trong đề để minh họa đầy đủ.

| Thực thể | Bản ghi | Vai trò và trường dữ liệu |
| --- | ---: | --- |
| `users` | **7** | Dùng đúng `id`, `name`, `role`, `class`, `essayAvg` (khớp bản ghi `Nguyen Van A` & `Tran Thi B` của đề), bổ sung `email`, `password` (demo), `school`, `status` (`active`, `pending`, `rejected`, `disabled`), `createdAt`, `updatedAt`. |
| `genres` | **6** | Dùng đúng `id`, `name` (`Truyện ngắn`, `Thơ trữ tình`...), bổ sung `slug`, `description`, `order`, `status` (`visible`, `archived`), `timestamps`. |
| `topics` | **6** | Chủ đề chương trình gắn với `genreId`, `name`, `order`, `status`, `timestamps`. |
| `works` | **8** | Dùng đúng `id`, `genreId`, `title`, `author`, `content`, `theme` (khớp bản ghi `Vợ chồng A Phủ` – `Tô Hoài`), bổ sung `topicId`, `summary`, `gradeLevel`, `featured`, `status` (`published`, `draft`, `archived`), `timestamps`. |
| `galleryItems` | **11** | Ảnh minh họa, chú thích và mã tác phẩm liên quan. |
| `characters` | **8** | Chi tiết nhân vật (`workId`, `name`, `role`, `traits[]`, `relation`, `detail`, `quote`, `status`, `timestamps`). |
| `workNodes` | **16** | Dùng đúng `id`, `workId`, `type` (`character` / `event` / `relation`), `label`, `detail` (khớp bản ghi `Mị` & `Đêm tình mùa xuân`), bổ sung tọa độ `x`, `y`, `characterId` / `fromNodeId` / `toNodeId`, `timestamps`. |
| `outlines` | **6** | Dùng đúng `id`, `workId`, `title`, `sections: [{ id, point, evidence }]` (khớp bản ghi `Dàn ý: Vẻ đẹp của Mị`), bổ sung `teacherId`, `introHint`, `conclusionHint`, `status`, `timestamps`. |
| `studentOutlines` | **5** | Dàn ý cá nhân của học sinh (`studentId`, `workId`, `outlineId`, `title`, `intro`, `sections[]`, `conclusion`, `status`, `timestamps`). |
| `writingTasks` | **6** | Đề bài tập viết (`workId`, `outlineId`, `class`, `title`, `prompt`, `dueDate`, `minWords`, `rubric[]`, `status`: `open`, `closed`, `cancelled`, `archived`, `timestamps`). |
| `essaySubmissions` | **6** | Bài nộp & chấm phản hồi (`taskId`, `studentId`, `gradedBy`, `content`, `wordCount`, `rubricScores[]`, `score`, `teacherComment`, `status`: `graded`, `submitted`, `revision`, `draft`, `late`, `timestamps`). |
| `quizQuestions` | **8** | Ngân hàng câu hỏi đố nhanh (`workId`, `question`, `options[]`, `correctIndex`, `hint`, `explanation`, `status`, `timestamps`). |
| `quizResults` | **5** | Kết quả các lượt làm quiz bất biến (`studentId`, `workId`, `score`, `total`, `answers[]`, `durationSec`, `status`, `timestamps`). |
| `settings` | **6** | Cấu hình hệ thống dạng danh sách khóa–giá trị (`id`, `key`, `label`, `value`, `status`, `timestamps`) để tương thích 100% chuẩn REST của `JSON Server` / `MockAPI`. |

## 2. Hai chế độ chạy

- **Mặc định** · [api.js](../js/api.js) nạp dữ liệu gốc và [gói học liệu](../assets/data/sgk-curriculum-pack.js) khi tạo kho mới. Tổng cộng có 50 tác phẩm, 154 nút, 43 nhân vật, 150 câu hỏi, 13 đề và 12 khung. Các số này bao gồm phần gốc. Kho đã dùng có thể khác do giáo viên đã tạo, sửa hoặc lưu trữ học liệu.
- **JSON Server tùy chọn** · Khi chạy máy chủ dữ liệu riêng ở cổng 3000 với tệp gốc, thêm `?api=json-server` vào URL. Máy chủ dùng 8 tác phẩm của tệp gốc. Chọn lại `?api=localstorage` để dùng kho trình duyệt.
- **Khi trình diễn** · Dùng cùng địa chỉ và hồ sơ trình duyệt khi đổi vai. Git đồng bộ các tệp của dự án. Bài viết, ghi chú và phiên đăng nhập của người dùng nằm trong bộ nhớ trình duyệt. Chỉ đặt lại dữ liệu trong hồ sơ dùng thử.

Chạy `node scripts/check-data.cjs` để đối chiếu kho mẫu. Xem [tài khoản thử](../README.md) và [phạm vi kiểm tra](nghiem-thu-321.md).
