# Tổng Quan Đề Tài & Nghiệp Vụ Cốt Lõi (Mục 01 – 07)

## Khung Ràng Buộc Học Phần
- **Học phần:** Phát triển ứng dụng Web cơ bản – `CSE122`
- **[Nhóm thực hiện](team-assignment.md)**
  - Đỗ Hoành Quang Huy · 2551271157 · Nhóm trưởng
  - Trương Quốc Nhật · 2551271194
  - Nguyễn Tường Thành Nam · 2551271187
- **Loại sản phẩm:** Web Frontend nhiều trang (Multi-page), nhiều vai trò (Multi-role), CRUD, Responsive, tương tác JavaScript; AI là tùy chọn nâng cao.
- **CSDL:** Xây dựng qua **Mock API** (`JSON Server` / `MockAPI` / `LocalStorage`).
- **Nguyên tắc minh chứng:** Mỗi giao diện thực tế đã được duyệt trong bảng kiểm kê màn hình = 1 video OBS giảng giải, trong đó sinh viên phải **giải mã và làm lại được** những gì đã dựng.

---

## Mục 01 — Lĩnh vực
**Giáo dục trung học phổ thông / Giảng dạy Ngữ văn**
- Ngôn ngữ thiết kế định hướng: *Editorial EdTech* (giàu tính văn chương, nền dịu mắt để đọc văn bản dài, kết hợp font chữ Serif cho tiêu đề/trích dẫn và Sans-serif cho giao diện điều khiển).

## Mục 02 — Tóm tắt sản phẩm
**VănFlow – Hệ thống hỗ trợ giảng dạy và học tập môn Ngữ văn**
- **Phía Giáo viên:** Dựng học liệu trực quan (bản đồ tác phẩm, gợi ý dàn ý, phân tích nhân vật, gallery minh họa) và chấm/phản hồi bài viết.
- **Phía Học sinh:** Tiếp thu tác phẩm dễ hiểu, sinh động qua bản đồ tư duy, dàn ý tương tác và quiz ôn tập.
- Tập trung phát triển **Frontend nhiều trang, nhiều vai trò**, dữ liệu qua Mock API.

## Mục 03 — Ngữ cảnh
Ngữ văn THPT yêu cầu đọc hiểu tác phẩm văn học và viết văn nghị luận:
- Học sinh thường gặp khó khi nắm cấu trúc tác phẩm, mối quan hệ nhân vật và triển khai dàn ý.
- Giáo viên cần kênh trực quan để dạy phân tích tác phẩm và chấm bài viết hiệu quả.
- Nhu cầu trọng tâm: **Bản đồ tác phẩm**, **Dàn ý trực quan** và **Phản hồi viết**.

---

## Mục 04 — Phát biểu vấn đề (`P1` – `P4`)
- **P1.** Học sinh khó hình dung tuyến nhân vật, sự kiện và chủ đề của tác phẩm dài, dẫn đến học thuộc lòng.
- **P2.** Việc lập dàn ý văn nghị luận phức tạp, học sinh thiếu khung gợi ý trực quan để triển khai.
- **P3.** Giáo viên chấm bài viết thủ công, phản hồi chậm, khó theo dõi sự tiến bộ viết của từng học sinh.
- **P4.** Học sinh thiếu kênh ôn tập tác phẩm có gợi ý phân tích và câu hỏi đố nhanh để tự đánh giá.

## Mục 05 — Mục tiêu (`O1` – `O7`)
- **O1.** Biến bài toán dạy-học Ngữ văn thành sản phẩm Frontend có hành trình người dùng rõ ràng.
- **O2.** Thiết kế đầy đủ giao diện cho từng vai trò (**Khách 3, Học sinh 5, Giáo viên 5, Admin 3**).
- **O3.** Thể hiện CRUD/trạng thái nghiệp vụ: tác phẩm, bản đồ nhân vật, dàn ý, bài tập viết, nộp bài, chấm phản hồi.
- **O4.** Dùng JavaScript/DOM cho vẽ sơ đồ/cây tương tác, gợi ý dàn ý từng bước, tìm kiếm, lọc, validation.
- **O5.** Xây dựng dữ liệu qua Mock API / LocalStorage / MockAPI.
- **O6.** Đề xuất tối thiểu 3 ý tưởng AI mô phỏng ở Frontend (tùy chọn nâng cao, không bắt buộc).
- **O7.** Tổ chức làm việc nhóm bằng Trello/Jira/Notion và Git/GitHub theo nhánh + PR.

---

## Mục 06 — Các vai trò

| Vai trò | Trách nhiệm chính |
| :--- | :--- |
| **Khách** | Xem giới thiệu khóa học, xem bản đồ tác phẩm mẫu công khai |
| **Học sinh** | Đọc tác phẩm, xem bản đồ nhân vật, lập dàn ý, làm bài viết, xem phản hồi |
| **Giáo viên** | Dựng tác phẩm, bản đồ nhân vật, gợi ý dàn ý, bài tập viết; chấm & phản hồi *(đăng ký mới ở trạng thái `Chờ duyệt`)* |
| **Quản trị viên** | Quản lý tài khoản (bao gồm duyệt/từ chối Giáo viên), chủ đề/tác phẩm, cấu hình, báo cáo |

## Mục 07 — Hành trình người dùng tổng quát

```text
Khám phá / đăng nhập
↓
Thực hiện nghiệp vụ chính theo vai trò
↓
Xem trạng thái / dữ liệu / phản hồi
↓
(Tùy chọn) AI hỗ trợ phân tích, gợi ý hoặc tạo nội dung
↓
Người dùng Chấp nhận / Sửa / Từ chối / Lưu
↓
Vai trò vận hành duyệt / xử lý
↓
Bảng điều khiển / báo cáo / hoàn tất
```
