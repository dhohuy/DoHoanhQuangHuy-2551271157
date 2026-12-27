# Đề Cương Dự Án (Project Proposal) — VănFlow

- **Học phần:** Phát triển ứng dụng Web cơ bản – `CSE122`
- **Tên sản phẩm:** **VănFlow** — Hệ thống hỗ trợ giảng dạy và học tập môn Ngữ văn THPT
- **[Nhóm thực hiện](team-assignment.md)**
  - Đỗ Hoành Quang Huy · 2551271157 · Nhóm trưởng
  - Trương Quốc Nhật · 2551271194
  - Nguyễn Tường Thành Nam · 2551271187
- **Loại sản phẩm:** Web Frontend nhiều trang (Multi-page), 4 vai trò, CRUD đầy đủ, Responsive, tương tác JavaScript chuyên sâu; CSDL qua Mock API (`db.json` — JSON Server / LocalStorage).

---

## 1. Lĩnh vực & Ngữ cảnh
- **Lĩnh vực:** Giáo dục trung học phổ thông / Giảng dạy Ngữ văn.
- **Ngữ cảnh thực tế:** Môn Ngữ văn THPT đòi hỏi năng lực đọc hiểu sâu cấu trúc tác phẩm và tư duy lập luận khi viết văn nghị luận. Tuy nhiên, cách học văn bản thuần túy tuyến tính dễ khiến học sinh học vẹt, rối mối quan hệ nhân vật và lúng túng khi triển khai dàn ý; trong khi giáo viên thiếu công cụ trực quan hóa bài giảng và mất nhiều thời gian chấm, theo dõi tiến bộ viết của từng em.

## 2. Phát biểu vấn đề (`P1` – `P4`)
- **P1:** Học sinh khó hình dung tuyến nhân vật, sự kiện và chủ đề của tác phẩm dài, dẫn đến học thuộc lòng.
- **P2:** Việc lập dàn ý văn nghị luận phức tạp, học sinh thiếu khung gợi ý trực quan để triển khai.
- **P3:** Giáo viên chấm bài viết thủ công, phản hồi chậm, khó theo dõi sự tiến bộ viết của từng học sinh.
- **P4:** Học sinh thiếu kênh ôn tập tác phẩm có gợi ý phân tích và câu hỏi đố nhanh để tự đánh giá.

## 3. Mục tiêu dự án (`O1` – `O7`)
- **O1:** Biến bài toán dạy–học Ngữ văn thành sản phẩm Frontend có hành trình người dùng rõ ràng.
- **O2:** Thiết kế đầy đủ giao diện cho từng vai trò (**Khách: 3, Học sinh: 5, Giáo viên: 5, Quản trị viên: 3** + các trang dùng chung khép kín luồng).
- **O3:** Thể hiện CRUD và vòng đời trạng thái nghiệp vụ (thay xóa cứng bằng *Lưu trữ / Đóng / Hủy / Vô hiệu hóa* khi hợp lý): tác phẩm, bản đồ nhân vật, dàn ý, bài tập viết, nộp bài, chấm phản hồi.
- **O4:** Ứng dụng JavaScript/DOM vào vẽ sơ đồ/cây tương tác SVG, gợi ý dàn ý từng bước, tìm kiếm, lọc đa tiêu chí và kiểm tra hợp lệ biểu mẫu (validation).
- **O5:** Xây dựng dữ liệu qua Mock API (`db.json` dùng cho JSON Server kết hợp cơ chế tự động đồng bộ LocalStorage).
- **O6:** Định hướng mở rộng AI mô phỏng ở Frontend theo luồng người dùng kiểm soát *(tùy chọn nâng cao sau khi hoàn tất MVP)*.
- **O7:** Tổ chức làm việc nhóm chuyên nghiệp qua Trello/Jira/Notion và Git/GitHub (`main` / `dev` / `feature/...` + Pull Request + Conventional Commits).

## 4. Bốn vai trò & Điểm nhấn truyền đạt kiến thức
- **4 vai trò liên thông:**
  1. **Khách:** Khám phá khóa học, thể loại, đọc thử tác phẩm & bản đồ nhân vật mẫu công khai, đăng ký tài khoản.
  2. **Học sinh:** Theo dõi tiến độ, đọc văn bản kết hợp bản đồ tương tác, lập dàn ý theo bước, làm & nộp bài viết, ôn tập qua Quiz, xem phản hồi theo tiêu chí.
  3. **Giáo viên:** *(Tài khoản đăng ký mới qua bước Admin duyệt)* Quản lý tác phẩm & dựng bản đồ nhân vật/sự kiện, tạo khung dàn ý gợi ý, giao bài theo lớp/hạn nộp, chấm bài theo thang tiêu chí (Rubric).
  4. **Quản trị viên:** Thống kê toàn hệ thống, quản lý & duyệt tài khoản, cấu hình năm học/lớp/thể loại/chủ đề.
- **4 điểm nhấn truyền đạt kiến thức môn Văn:**
  1. Bản đồ tác phẩm & nhân vật tương tác SVG (`student-work-view.html`)
  2. Lập dàn ý từng bước & cây luận điểm kéo thả (`student-outline.html`)
  3. Quiz ôn tập kèm gợi ý và giải thích liên hệ chi tiết tác phẩm (`student-quiz.html`)
  4. Chấm & phản hồi chi tiết theo nhóm tiêu chí kèm phân tích điểm mạnh/yếu (`teacher-grading.html`)

*(Chi tiết ma trận 13 thực thể xem tại `docs/03-ma-tran-thuc-the-muc-10.md` và danh mục màn hình xem tại `docs/screen-list.md`).*
