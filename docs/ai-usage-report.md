# Báo Cáo Khai Báo Sử Dụng Công Cụ AI (AI Usage Disclosure — Mục 21)

> Tài liệu này minh bạch hóa toàn bộ quá trình sử dụng công cụ AI hỗ trợ trong học phần **Phát triển ứng dụng Web cơ bản – CSE122** cho dự án **VănFlow**, tuân thủ nguyên tắc học thuật: **Sinh viên nắm quyền kiểm soát thiết kế, hiểu rõ từng dòng mã nguồn và tự tay giải mã, chỉnh sửa, làm lại được trong Video OBS cũng như khi vấn đáp trực tiếp.**

---

## 1. Công cụ AI đã sử dụng
- **Trợ lý lập trình & phân tích hệ thống:** Google Antigravity (sử dụng mô hình ngôn ngữ lớn Gemini / Claude).
- **Mục đích sử dụng:** Hỗ trợ phân tích yêu cầu nghiệp vụ theo khung 25 mục của đề bài, chuẩn hóa cấu trúc dữ liệu mẫu môn Ngữ văn THPT (`db.json`), gợi ý khung giao diện HTML/CSS/JS thuần dễ đọc và rà soát checklist khả năng tiếp cận (Accessibility), Responsive, trạng thái biên.

---

## 2. Các Prompt chính đã sử dụng

1. **Prompt chuẩn hóa dữ liệu giả lập (`db.json` — Mục 13 & 14):**
   > *"Tạo file `db.json` (JSON Server) cho hệ thống VănFlow, gồm các entity `users`, `genres`, `works`, `workNodes`, `outlines`, `writingTasks`, `essaySubmissions`, `quizResults`, mỗi entity 5–8 bản ghi mẫu theo môn Ngữ văn THPT, có `id`, `timestamps`, và trường phù hợp nghiệp vụ. Xuất dạng JSON hợp lệ."*
2. **Prompt phân tích ma trận thực thể & vòng đời trạng thái (Mục 09 & 10):**
   > *"Đối chiếu 16 màn hình bắt buộc của VănFlow với ma trận thực thể để phát hiện các bảng dữ liệu còn thiếu và thiết kế cơ chế thay thao tác Xóa cứng bằng Lưu trữ / Đóng / Hủy / Vô hiệu hóa."*
3. **Prompt phác thảo điểm nhấn truyền đạt kiến thức trực quan (Mục 11):**
   > *"Xây dựng giao diện HTML/CSS/JS thuần minh họa 4 cách truyền đạt kiến thức môn Ngữ văn: sơ đồ quan hệ nhân vật bằng SVG có tooltip, lập dàn ý từng bước kéo thả luận điểm, quiz có gợi ý liên hệ tác phẩm và chấm bài theo tiêu chí Rubric."*
4. **Prompt tổ chức kiến trúc đa trang dễ giải thích theo 3 thành viên (Mục 15 & 20):**
   > *"Tổ chức mã nguồn theo đúng cây thư mục `pages/`, `css/style.css`, `css/responsive.css`, `js/api.js`, `js/main.js`, `js/modules/` sao cho tách biệt rõ 3 lát cắt dọc của SV1, SV2, SV3 và dễ chỉnh sửa trực tiếp trong 5–10 phút."*

---

## 3. Phần do AI hỗ trợ sinh ban đầu
- Khung tài liệu đặc tả hệ thống, sơ đồ quan hệ thực thể (Mermaid ER) và sơ đồ trang (Sitemap).
- Bộ dữ liệu mẫu ban đầu trong `db.json` (các tác phẩm *Vợ chồng A Phủ*, *Chí Phèo*, *Vợ nhặt*, *Tây Tiến*, *Sóng*, *Hồn Trương Ba, da hàng thịt*) kèm `id` và `timestamps`.
- Cấu trúc khung HTML ngữ nghĩa, hệ thống biến màu CSS (`:root` Design Tokens) và các hàm tiện ích cơ bản trong tầng giao tiếp dữ liệu `js/api.js`.

---

## 4. Phần nhóm sinh viên tự quyết định, chỉnh sửa và làm chủ
- **Quyết định nghiệp vụ thực tế:**
  - Bổ sung quy trình **Giáo viên đăng ký mới ở trạng thái `Chờ duyệt` (`pending`)** để Quản trị viên xét duyệt/từ chối nhằm khép kín hành trình liên thông vai trò ở Mục 07.
  - Bổ sung 4 thực thể thiết yếu (`studentOutlines`, `quizQuestions`, `topics`, `settings`) để toàn bộ 16 màn hình đều có nơi lưu trữ CRUD thực sự.
  - Chốt ưu tiên hoàn thiện 100% nghiệp vụ cốt lõi (MVP) thật chắc chắn trước, tách riêng phần AI nâng cao để tránh rủi ro lỗi không cần thiết.
- **Tự kiểm tra, tinh chỉnh giao diện & thực hành code:**
  - Thiết kế bản mô phỏng trên Figma/Canva, rà soát nội dung kiến thức Ngữ văn THPT cho chính xác với chương trình học.
  - Tự thực hiện các thay đổi trực tiếp trên mã nguồn (thêm bộ lọc, thêm trường kiểm tra hợp lệ, điều chỉnh lưới Responsive, quản lý nhánh Git/PR và quay Video OBS chứng minh năng lực tự dựng lại).

---

## 5. Các lỗi / hạn chế gặp phải khi dùng AI & cách khắc phục
1. **Lệch tên trường giữa suy luận ban đầu và mẫu đề bài:**
   - *Vấn đề:* Ở bước phân tích thực thể sớm (Mục 10), AI gợi ý tên trường `fullName`, `className` và `points[]`, nhưng sang Mục 13 đề bài quy định mẫu `name`, `class`, `essayAvg` và `sections[{ id, point, evidence }]`.
   - *Khắc phục:* Nhóm đối chiếu trực tiếp từng trường với ảnh đề bài Mục 13 và chuẩn hóa lại toàn bộ `db.json` để khớp 100% với mẫu của học phần.
2. **Đường dẫn tệp khi chưa có cấu trúc kho mã nguồn:**
   - *Vấn đề:* Ban đầu `db.json` được đặt tạm trong `data/db.json`, trong khi cấu trúc chuẩn ở Mục 20 đặt `db.json` ngay tại thư mục gốc và tách các trang con vào `pages/`.
   - *Khắc phục:* Di chuyển `db.json` ra thư mục gốc dự án và giữ thêm bản sao khởi tạo tại `assets/data/seed-db.json` để vừa đúng chuẩn `JSON Server`, vừa có dữ liệu khôi phục an toàn.
3. **Môi trường máy cá nhân chưa cài sẵn Node.js:**
   - *Vấn đề:* Khi máy chưa có Node.js thì lệnh `npx json-server` chưa chạy được ngay.
   - *Khắc phục:* Thiết kế `js/api.js` hoạt động ở chế độ kép — ưu tiên gọi REST API `JSON Server` (`http://localhost:3000`) khi bật server, đồng thời tự động chuyển sang `LocalStorage` khởi tạo từ `db.json` khi chạy tĩnh bằng Live Server hoặc GitHub Pages.

---

## 6. Cách kiểm chứng kết quả & Đảm bảo "Làm lại được"
- **Kiểm tra dữ liệu:** Dùng script kiểm tra cú pháp JSON hợp lệ, xác minh đủ số lượng 5–8 bản ghi/thực thể và đầy đủ khóa ngoại (`workId`, `genreId`, `taskId`, `studentId`).
- **Kiểm tra giao diện & trạng thái:** Lần lượt kiểm thử đủ 4 vai trò (*Khách, Học sinh, Giáo viên, Admin*), kiểm tra các kích thước màn hình (`1440px`, `768px`, `375px`), thử nghiệm cố tình nhập sai biểu mẫu (validation) và kiểm tra đủ các trạng thái *Đang tải, Rỗng, Lỗi, Chờ duyệt, Lưu trữ*.
- **Đảm bảo năng lực tự làm lại:** Mã nguồn chỉ dùng HTML5, CSS3 (Flexbox/Grid/Variables) và Vanilla JavaScript tách hàm nhỏ theo đúng quy trình 4 bước (`Lấy dữ liệu → Kiểm tra trạng thái → Render HTML → Gắn sự kiện`), không dùng framework phức tạp để mọi thành viên đều đọc hiểu và gõ lại được trực tiếp.

---

## 7. Những điều nhóm học được qua quá trình làm việc
- Cách chuyển hóa một bài toán thực tế ngành Giáo dục (dạy và học Ngữ văn) thành kiến trúc dữ liệu liên thông giữa nhiều vai trò thay vì các trang tĩnh rời rạc.
- Tầm quan trọng của nguyên tắc **xóa mềm (`Archive` / `Vô hiệu hóa` / `Đóng`)** trong hệ thống thực tế để bảo toàn toàn vẹn lịch sử điểm số và bài nộp.
- Cách viết prompt có ràng buộc cụ thể (nêu rõ tên thực thể, số bản ghi, quy tắc không xóa cứng, cấu trúc tệp) giúp kết quả chính xác hơn nhiều so với prompt chung chung, đồng thời luôn phải kiểm chứng chéo với yêu cầu đề bài.

---

## 8. Phân biệt rõ Tính năng Giả lập (Mock) vs Tính năng Hoạt động Thật (Real)

| Hạng mục | Phần hoạt động thật 100% ở Frontend | Phần giả lập (Mock) theo phạm vi môn CSE122 |
| :--- | :--- | :--- |
| **Giao diện & Responsive** | HTML5 ngữ nghĩa, CSS Grid/Flexbox, tương thích Desktop/Tablet/Mobile, điều hướng bàn phím & khả năng tiếp cận cơ bản. | — |
| **Tương tác học liệu Ngữ văn** | Vẽ sơ đồ nhân vật/sự kiện bằng SVG từ dữ liệu động, lập dàn ý theo bước + kéo thả sắp xếp, đếm từ bài viết, chấm Quiz tức thì, tính tổng điểm theo thanh kéo Rubric. | — |
| **CRUD & Ràng buộc dữ liệu** | Tạo mới, đọc, tìm kiếm, lọc đa tiêu chí, cập nhật, lưu trữ mềm (`Archive`), kiểm tra hợp lệ biểu mẫu (Form Validation) chi tiết. | Lưu trữ qua **Mock API (`JSON Server` / `LocalStorage`)** từ `db.json` thay vì hệ quản trị CSDL Backend thực tế (SQL/NoSQL). |
| **Xác thực & Phân quyền** | Kiểm tra đăng nhập, phân luồng điều hướng 4 vai trò, chặn truy cập trái quyền (`403.html`), luồng Admin duyệt Giáo viên. | Phiên đăng nhập lưu tại trình duyệt (`localStorage`), mật khẩu đối chiếu bản mẫu phục vụ học tập (chưa mã hóa JWT/Bcrypt phía Server). |
| **Tính năng AI *(nếu bật bản mở rộng)*** | Luồng kiểm soát đầy đủ (`Input → Validation → Processing → Result → Explanation → Accept/Edit/Reject → Save`). | Xử lý bằng **tập quy tắc JavaScript + dữ liệu JSON** tại trình duyệt thay vì gọi API LLM trả phí bên ngoài. |
