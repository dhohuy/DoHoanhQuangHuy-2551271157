# Dữ Liệu Giả Lập & Kiến Trúc Mock API (Mục 13)

## 1. Chuẩn hóa Tên Trường Khớp Tuyệt Đối Đề Bài (Mục 10 + Mục 13)

Đối chiếu đoạn `db.json` mẫu ở Mục 13 với ma trận Mục 10, toàn bộ 13 thực thể trong `data/db.json` đã được đồng bộ hóa tên trường chính xác như sau:

| Thực thể | Số bản ghi mẫu | Khớp mẫu Mục 13 & Mở rộng nghiệp vụ |
| :--- | :-: | :--- |
| `users` | **7** | Dùng đúng `id`, `name`, `role`, `class`, `essayAvg` (khớp bản ghi `Nguyen Van A` & `Tran Thi B` của đề), bổ sung `email`, `password` (demo), `school`, `status` (`active`, `pending`, `rejected`, `disabled`), `createdAt`, `updatedAt`. |
| `genres` | **6** | Dùng đúng `id`, `name` (`Truyện ngắn`, `Thơ trữ tình`...), bổ sung `slug`, `description`, `order`, `status` (`visible`, `archived`), `timestamps`. |
| `topics` | **6** | Chủ đề chương trình gắn với `genreId`, `name`, `order`, `status`, `timestamps`. |
| `works` | **6** | Dùng đúng `id`, `genreId`, `title`, `author`, `content`, `theme` (khớp bản ghi `Vợ chồng A Phủ` – `Tô Hoài`), bổ sung `topicId`, `summary`, `gradeLevel`, `featured`, `status` (`published`, `draft`, `archived`), `timestamps`. |
| `characters` | **6** | Chi tiết nhân vật (`workId`, `name`, `role`, `traits[]`, `relation`, `detail`, `quote`, `status`, `timestamps`). |
| `workNodes` | **8** | Dùng đúng `id`, `workId`, `type` (`character` / `event` / `relation`), `label`, `detail` (khớp bản ghi `Mị` & `Đêm tình mùa xuân`), bổ sung tọa độ `x`, `y`, `characterId` / `fromNodeId` / `toNodeId`, `timestamps`. |
| `outlines` | **6** | Dùng đúng `id`, `workId`, `title`, `sections: [{ id, point, evidence }]` (khớp bản ghi `Dàn ý: Vẻ đẹp của Mị`), bổ sung `teacherId`, `introHint`, `conclusionHint`, `status`, `timestamps`. |
| `studentOutlines` | **5** | Dàn ý cá nhân của học sinh (`studentId`, `workId`, `outlineId`, `title`, `intro`, `sections[]`, `conclusion`, `status`, `timestamps`). |
| `writingTasks` | **6** | Đề bài tập viết (`workId`, `outlineId`, `class`, `title`, `prompt`, `dueDate`, `minWords`, `rubric[]`, `status`: `open`, `closed`, `cancelled`, `archived`, `timestamps`). |
| `essaySubmissions` | **6** | Bài nộp & chấm phản hồi (`taskId`, `studentId`, `gradedBy`, `content`, `wordCount`, `rubricScores[]`, `score`, `teacherComment`, `status`: `graded`, `submitted`, `revision`, `draft`, `late`, `timestamps`). |
| `quizQuestions` | **6** | Ngân hàng câu hỏi đố nhanh (`workId`, `question`, `options[]`, `correctIndex`, `hint`, `explanation`, `status`, `timestamps`). |
| `quizResults` | **5** | Kết quả các lượt làm quiz bất biến (`studentId`, `workId`, `score`, `total`, `answers[]`, `durationSec`, `status`, `timestamps`). |
| `settings` | **5** | Cấu hình hệ thống dạng danh sách khóa–giá trị (`id`, `key`, `label`, `value`, `status`, `timestamps`) để tương thích 100% chuẩn REST của `JSON Server` / `MockAPI`. |

> **Tổng cộng:** **78 bản ghi mẫu** phủ kín 13 thực thể (mỗi thực thể **5–8 bản ghi**, đầy đủ `id` và `createdAt`/`updatedAt`), bao phủ sẵn cả **10 trạng thái bắt buộc** ngay khi mở ứng dụng lần đầu.

---

## 2. Kiến Trúc Tầng Dữ Liệu Kép (`JSON Server` + Fallback `LocalStorage` Tự Động)

Để ứng dụng hoạt động ổn định trong mọi hoàn cảnh (chạy `JSON Server` khi bảo vệ trên máy có Node.js, chạy bằng Live Server trên máy thành viên chưa cài Node.js, hoặc triển khai lên GitHub Pages / Vercel), tầng `api.js` sẽ được thiết kế theo cơ chế **Dual-Mode thống nhất**:

1. **Chế độ ưu tiên (`JSON Server` / `MockAPI`):**
   - Gọi chuẩn REST HTTP (`GET /works`, `POST /works`, `PATCH /works/:id`, `DELETE /works/:id`) tới `http://localhost:3000`.
   - Cách chạy khi máy đã cài Node.js:
     ```bash
     npx json-server --watch data/db.json --port 3000
     ```
2. **Chế độ dự phòng tự động (`LocalStorage` nạp từ `data/db.json`):**
   - Nếu `localhost:3000` không phản hồi, `api.js` tự động nạp dữ liệu gốc từ `data/db.json` vào `localStorage` (`vanflow_db_v1`) và xử lý đầy đủ `GET`, `POST` (tự tăng `id` + gán `createdAt`/`updatedAt`), `PATCH` (cập nhật `updatedAt` + tính lại `essayAvg` của học sinh khi chấm điểm) và `DELETE`.
   - Có nút **"Khôi phục dữ liệu mẫu (`db.json`)"** giúp sinh viên reset dữ liệu sạch sẽ trong 1 giây trước khi quay lại video OBS hoặc khi giảng viên kiểm tra trực tiếp.

---

## 3. Tài Khoản Mẫu Có Sẵn Để Đăng Nhập & Quay OBS

| Vai trò | Họ tên | Email | Mật khẩu | Trạng thái |
| :--- | :--- | :--- | :--- | :--- |
| **Học sinh** | Nguyen Van A (12A1) | `nguyenvana@vanflow.edu.vn` | `password123` | `active` (ĐTB: `7.5`) |
| **Học sinh** | Lê Minh Châu (12A1) | `leminhchau@vanflow.edu.vn` | `password123` | `active` (ĐTB: `8.25`) |
| **Học sinh** | Phạm Hoàng Nam (11A2) | `phamhoangnam@vanflow.edu.vn` | `password123` | `disabled` *(test khóa TK)* |
| **Giáo viên** | Tran Thi B | `tranthib@vanflow.edu.vn` | `password123` | `active` |
| **Giáo viên** | Nguyễn Thu Hà | `nguyenthuha@vanflow.edu.vn` | `password123` | `pending` *(test chờ Admin duyệt)* |
| **Giáo viên** | Đỗ Quang Huy | `doquanghuy@vanflow.edu.vn` | `password123` | `rejected` *(test bị từ chối)* |
| **Quản trị viên** | Quản Trị Hệ Thống | `admin@vanflow.edu.vn` | `admin123` | `active` |
