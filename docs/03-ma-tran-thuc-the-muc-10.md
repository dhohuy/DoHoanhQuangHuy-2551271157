# Ma Trận Thực Thể & CRUD — VănFlow (Mục 10)

## 1. Ma trận theo đề (9 thực thể)

| Thực thể | Tạo | Đọc | Sửa | Xóa / Lưu trữ | Ghi chú theo đề |
| :--- | :-: | :-: | :-: | :-: | :--- |
| `users` | ✓ | ✓ | ✓ | ✓ / Archive | Thêm lớp, vai trò, tổng điểm viết |
| `genres` | ✓ | ✓ | ✓ | ✓ / Archive | Thể loại: thơ, truyện, kịch… |
| `works` | ✓ | ✓ | ✓ | ✓ / Archive | Tác phẩm: tên, tác giả, nội dung, chủ đề |
| `characters` | ✓ | ✓ | ✓ | ✓ / Archive | Nhân vật, vai trò, quan hệ, đặc điểm |
| `workNodes` | ✓ | ✓ | ✓ | ✓ / Archive | Mắt xích bản đồ (sự kiện, quan hệ nhân vật) |
| `outlines` | ✓ | ✓ | ✓ | ✓ / Archive | Khung dàn ý gợi ý mẫu của giáo viên |
| `writingTasks` | ✓ | ✓ | ✓ | ✓ / Archive | Đề văn + hạn nộp, tiêu chí chấm |
| `essaySubmissions` | ✓ | ✓ | ✓ | ✓ / Archive | Bài viết của HS, điểm, nhận xét GV |
| `quizResults` | ✓ | ✓ | — | ✓ / Archive | Kết quả quiz ôn tập *(không sửa: mỗi lượt làm là một bản ghi bất biến)* |

---

## 2. Trường dữ liệu chính (để khớp màn hình & giải thích trên OBS)

| Thực thể | Trường chính | Khóa liên kết |
| :--- | :--- | :--- |
| `users` | `fullName`, `email`, `password`*(chỉ demo)*, `role` (`student`/`teacher`/`admin`), `className` (HS), `school` (GV), `status` (`active`/`pending`/`rejected`/`disabled`), `createdAt` | — |
| `genres` | `name`, `slug`, `description`, `order`, `status` (`visible`/`archived`) | — |
| `works` | `title`, `author`, `topic`, `summary`, `content`, `coverImage`, `featured`, `status` (`draft`/`published`/`archived`), `createdAt`, `updatedAt` | `genreId`, `createdBy` → users |
| `characters` | `name`, `role` (chính/phụ/đối lập), `traits[]`, `description`, `quote`, `status` | `workId` |
| `workNodes` | `type` (`event`/`relation`); **event:** `order`, `title`, `description`, `characterIds[]`; **relation:** `fromCharacterId`, `toCharacterId`, `label`; `status` | `workId` |
| `outlines` | `prompt` (đề), `introHint`, `points[{ title, evidences[] }]`, `conclusionHint`, `status` (`draft`/`published`/`archived`) | `workId`, `teacherId` |
| `writingTasks` | `title`, `prompt`, `className`, `dueDate`, `minWords`, `rubric[{ criterion, maxScore }]`, `status` (`open`/`closed`/`cancelled`/`archived`) | `workId`, `outlineId`, `createdBy` |
| `essaySubmissions` | `content`, `wordCount`, `status` (`draft`/`submitted`/`graded`/`revision`/`late`/`archived`), `rubricScores[]`, `score`, `teacherComment`, `submittedAt`, `gradedAt` | `taskId`, `studentId`, `gradedBy` |
| `quizResults` | `answers[]`, `score`, `total`, `durationSec`, `createdAt`, `status` | `studentId`, `workId` |

> [!TIP]
> **"Tổng điểm viết" của `users`** nên **tính động** từ `essaySubmissions` (trung bình các bài `graded`) thay vì lưu cứng — tránh lệch số liệu khi GV chấm lại. Đây cũng là một hàm JS dễ giảng giải trên OBS (`calcAverageScore(studentId)`).

---

## 3. Sơ đồ quan hệ

```mermaid
erDiagram
    USERS ||--o{ WORKS : "GV tạo"
    GENRES ||--o{ WORKS : "phân loại"
    WORKS ||--o{ CHARACTERS : "có"
    WORKS ||--o{ WORK_NODES : "bản đồ"
    CHARACTERS ||--o{ WORK_NODES : "tham gia"
    WORKS ||--o{ OUTLINES : "gợi ý dàn ý"
    OUTLINES ||--o{ WRITING_TASKS : "đính kèm"
    WORKS ||--o{ WRITING_TASKS : "đề về"
    WRITING_TASKS ||--o{ ESSAY_SUBMISSIONS : "nhận bài"
    USERS ||--o{ ESSAY_SUBMISSIONS : "HS nộp"
    USERS ||--o{ QUIZ_RESULTS : "HS làm"
    WORKS ||--o{ QUIZ_RESULTS : "ôn tập"
```

---

## 4. Thực thể × Màn hình (ai làm C / R / U / Archive ở đâu)

| Thực thể | Tạo | Đọc | Sửa | Lưu trữ (thay Xóa) |
| :--- | :--- | :--- | :--- | :--- |
| `users` | `register`, `admin-user-management` | `admin-user-management`, `teacher-dashboard`, `admin-dashboard` | `admin-user-management` (vai trò, lớp, duyệt) | **Vô hiệu hóa** — `admin-user-management` |
| `genres` | `admin-config` | `index`, `student-work-view` (lọc), `teacher-work-manage` (chọn) | `admin-config` | **Ẩn** — `admin-config` |
| `works` | `teacher-work-manage` | `index`, `visitor-preview`, `student-work-view`, `admin-dashboard` | `teacher-work-manage` | **Lưu trữ** — `teacher-work-manage` |
| `characters` | `teacher-work-manage` | `visitor-preview`, `student-work-view` | `teacher-work-manage` | Xóa thật khi tác phẩm còn Nháp · **Lưu trữ** khi đã xuất bản |
| `workNodes` | `teacher-work-manage` | `visitor-preview`, `student-work-view` | `teacher-work-manage` | như `characters` |
| `outlines` | `teacher-outline-build` | `student-outline` (khung gợi ý), `teacher-assignment` (đính kèm) | `teacher-outline-build` | Xóa thật khi Nháp · **Lưu trữ** khi đã công bố |
| `writingTasks` | `teacher-assignment` | `student-writing`, `student-dashboard`, `teacher-dashboard` | `teacher-assignment` | **Đóng / Hủy** — `teacher-assignment` |
| `essaySubmissions` | `student-writing` | `student-writing`, `student-dashboard`, `teacher-grading`, `teacher-dashboard` | `student-writing` (nháp, viết lại) · `teacher-grading` (chấm) | Không xóa · **Lưu trữ** theo đề đã lưu trữ |
| `quizResults` | `student-quiz` | `student-quiz` (lịch sử), `student-dashboard`, `teacher-dashboard` | — | **Ẩn lịch sử** — `student-quiz` |

> [!NOTE]
> **Cài đặt Archive (xóa mềm) trên Mock API:** không gọi `DELETE` mà gọi `PATCH /works/:id` với `{ status: "archived", archivedAt }`; danh sách mặc định lọc bỏ bản ghi `archived` trong tầng `api.js`. Chỉ bản ghi **Nháp chưa ai dùng** mới được `DELETE` thật.

---

## 5. Thực thể bổ sung — ĐÃ CHỐT ✅ (thêm cả 4)

> [!IMPORTANT]
> **Tổng cộng 13 thực thể chính thức:** 9 theo đề + 4 bổ sung dưới đây. Tài khoản **giáo viên đăng ký mới ở trạng thái `pending` (Chờ duyệt)** — Admin **Duyệt** (`active`) hoặc **Từ chối** (`rejected`) trong `admin-user-management`; GV chưa được duyệt đăng nhập sẽ thấy thông báo chờ duyệt. Học sinh đăng ký xong là `active` ngay.

| Thực thể | Tạo | Đọc | Sửa | Xóa / Lưu trữ | Trường chính | Màn hình |
| :--- | :-: | :-: | :-: | :-: | :--- | :--- |
| `studentOutlines` | ✓ | ✓ | ✓ | — | `studentId`, `workId`, `outlineId`, `intro`, `points[{ title, evidences[] }]`, `conclusion`, `status` (`draft`/`done`), `updatedAt` | `student-outline` (C/R/U) |
| `quizQuestions` | ✓ | ✓ | ✓ | ✓ / Archive | `workId`, `question`, `options[]`, `correctIndex`, `explanation`, `hint`, `status` | Tab "Câu hỏi ôn tập" trong `teacher-work-manage`; đọc ở `student-quiz` |
| `topics` | ✓ | ✓ | ✓ | ✓ / Ẩn | `name`, `genreId`, `order`, `status` (`visible`/`archived`) | `admin-config`; chọn ở `teacher-work-manage` |
| `settings` *(1 bản ghi)* | — | ✓ | ✓ | — | `siteName`, `academicYear`, `defaultMinWords`, `classes[]` | `admin-config`; `register` đọc danh sách lớp |

Tùy chọn (chưa đưa vào phạm vi): `notifications`, `activityLogs`.
