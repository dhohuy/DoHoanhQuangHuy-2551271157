# VănFlow v2.18 — Ghi chú Bảo mật, Tuân thủ Điều khoản & Toàn vẹn Dữ liệu

## 1. Tuân thủ Điều khoản Gemini API (Vấn đề chặn phát hành cho học sinh <18 tuổi)

- **Bối cảnh:** VănFlow phục vụ học sinh THPT Việt Nam (đa số từ 15 đến 18 tuổi, bao gồm người học dưới 18 tuổi).
- **Ràng buộc pháp lý:** Điều khoản dịch vụ bổ sung của Google Gemini API quy định hạn chế sử dụng API trong các ứng dụng hướng tới hoặc có khả năng được người dưới 18 tuổi truy cập. Việc để học sinh tự dán API Key, xác nhận tuổi đơn giản ở trình duyệt hoặc hộp thoại đồng ý phụ huynh **không** tự động tháo gỡ ràng buộc này.
- **Biện pháp đã triển khai trong mã nguồn (`js/ai-chatbot.js`):**
  1. Tách riêng tầng giao diện Chatbot khỏi tầng nhà cung cấp AI (`AIProviderRegistry`).
  2. Khóa cứng kết nối Google Gemini API đối với vai trò `student` và `guest` ở cả giao diện lẫn lớp gọi mạng (`checkGeminiCompliance()`).
  3. Cung cấp sẵn khe cắm `external-compliant` (trạng thái chưa cấu hình minh bạch, không giả lập endpoint/khóa) để nhà trường/đội phát triển tích hợp nhà cung cấp AI có điều khoản phù hợp với người học phổ thông.
  4. Luôn duy trì đầy đủ Trợ lý Ngữ văn ngoại tuyến (`local-literature`) không gửi bất kỳ dữ liệu nào ra ngoài.
  5. Chế độ kiểm thử nội bộ Gemini (`gemini-staff-testing`) chỉ cho phép Giáo viên/Quản trị viên (18+) chủ động bật trong phiên kiểm thử, có lọc thông tin định danh cá nhân (PII), khám phá mô hình phân trang, kiểm tra truy cập thực tế, phân loại lỗi chi tiết và không tự ý đổi mô hình mặc định mà không thông báo.

## 2. Ranh giới Xác thực & Phân quyền (Demo Frontend so với Production)

- **Giới hạn hiện tại (Web tĩnh / CSE122):**
  - Tài khoản mẫu (`@vanflow.edu.vn`) chỉ dùng cho trình diễn và kiểm thử giao diện; người dùng không được sử dụng mật khẩu cá nhân thật.
  - Phiên đăng nhập và kiểm tra vai trò (`js/auth.js`) hoạt động trên `localStorage` để mô phỏng nghiệp vụ phía trình duyệt, **không phải ranh giới bảo mật thực tế**.
  - Tầng `js/api.js` đã loại bỏ trường `password` khỏi dữ liệu trả về qua `getAll('users')` và `getById('users')`, đồng thời dọn sạch dữ liệu phiên tạm (`sessionStorage`) mỗi khi đăng xuất hoặc đổi vai trò.
- **Yêu cầu bắt buộc khi triển khai Production có Backend:**
  1. Xác thực hoàn toàn phía máy chủ với phiên `HttpOnly`, `Secure`, `SameSite=Lax/Strict`.
  2. Băm mật khẩu phía máy chủ bằng `Argon2id` hoặc `bcrypt` (không dựa vào băm mật khẩu ở trình duyệt).
  3. Kiểm tra phân quyền RBAC trên mọi API endpoint quản trị/giáo viên phía máy chủ, không tin tưởng vai trò lưu ở `localStorage`.
  4. Tuyệt đối không trả trường mật khẩu hoặc chuỗi băm mật khẩu về trình duyệt.

## 3. Toàn vẹn Tiến độ Học tập, Chuẩn hóa Bài nộp & Di chuyển Dữ liệu Cũ

- **Tiến độ học tập (`js/toolkit-ui.js`, Schema v2):**
  - Tách biệt rõ hai nguồn hoàn thành: `manual` (người học tự đánh dấu) và `derived` (tính tự động từ dàn ý `status === 'done'`, Quiz tác phẩm riêng và bản ghi bài viết mới nhất thuộc `submitted` / `late` / `graded`).
  - Bản nháp (`draft`), yêu cầu viết lại (`revision`) và bản lưu trữ (`archived`) không bao giờ được tính hoàn thành.
  - Bản ghi tiến độ cũ dạng chuỗi thời gian trần cho `outline`/`quiz`/`write` được cách ly vào `legacy` và tính lại chính xác theo quy tắc mới mà vẫn bảo toàn 100% các bước đánh dấu thủ công (`manual`).
- **Chuẩn hóa bài nộp (`VF.submissions` trong `js/ui.js`):**
  - Chọn duy nhất bản ghi mới nhất theo `(updatedAt, submittedAt, createdAt)` với tie-breaker tất định theo `id` cho mỗi cặp `(taskId, studentId)`.
  - Thống kê Giáo viên phân biệt rõ **số học sinh duy nhất đã nộp**, **tổng lượt nộp** và **số bài đã chấm**, đồng thời bảo toàn lịch sử các lần nộp cũ để Giáo viên tra cứu trong màn hình chấm Rubric.
- **Di chuyển dữ liệu cũ an toàn:**
  - Chỉ tự động di chuyển `vanflow_study_notebook_v1` khi tệp cũ gắn đúng `ownerScope` khớp tài khoản đã đăng nhập.
  - Dữ liệu cũ không rõ chủ sở hữu không bao giờ bị tự gán cho phiên Khách (`guest`) hay tài khoản ngẫu nhiên; bản gốc được giữ nguyên cho tới khi thao tác ghi mới xác nhận thành công hoặc người dùng chủ động nhập/xóa.
  - Hỗ trợ sao lưu JSON hỏng sang khóa dự phòng riêng, phản hồi lỗi lưu khi đầy bộ nhớ và xuất/nhập tệp sao lưu Sổ tay `.json`.
