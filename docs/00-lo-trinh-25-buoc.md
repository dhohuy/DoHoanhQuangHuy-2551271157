# Lộ trình 25 bước — Bài tập lớn PhatTrienWeb

> [!NOTE]
> - **Học phần:** Phát triển ứng dụng Web cơ bản – `CSE122` (Nhóm 3 sinh viên)
> - **Sản phẩm:** **VănFlow** — Web Frontend nhiều trang, nhiều vai trò, CRUD, Responsive, tương tác JavaScript; dữ liệu qua **Mock API** (JSON Server / MockAPI / LocalStorage).
> - **Nguyên tắc cốt lõi:** Mỗi giao diện được duyệt = 1 video OBS giảng giải (**sinh viên giải mã và tự làm lại được**).

Lộ trình bên dưới ghi các bước chuẩn bị ban đầu. Dấu tích cho biết đã soạn phương án hoặc tài liệu, chưa xác nhận đã nộp minh chứng. Xem [kết quả 3.2.1](nghiem-thu-321.md) và [bảng kiểm 20 màn hình](screen-list.md).

## Giai đoạn 1: Định hình đề tài & Nghiệp vụ cốt lõi
- [x] **1.** Lĩnh vực — *Giáo dục THPT / Giảng dạy Ngữ văn*
- [x] **2.** Tóm tắt sản phẩm — *VănFlow: Hệ thống học liệu trực quan & ôn tập Ngữ văn (Frontend nhiều trang, nhiều vai trò, Mock API)*
- [x] **3.** Ngữ cảnh — *Giải quyết khó khăn đọc hiểu cấu trúc tác phẩm, quan hệ nhân vật, lập dàn ý nghị luận của HS & nhu cầu dạy trực quan, chấm bài của GV*
- [x] **4.** Phát biểu vấn đề — *`P1` Khó hình dung tác phẩm dài (học vẹt); `P2` Thiếu khung dàn ý nghị luận trực quan; `P3` GV chấm thủ công chậm, khó theo dõi tiến bộ; `P4` Thiếu kênh ôn tập & đố nhanh tự đánh giá*
- [x] **5.** Mục tiêu — *`O1` Hành trình rõ ràng; `O2` 4 vai trò (Khách 3, HS 5, GV 5, Admin 3); `O3` CRUD & trạng thái 6 nghiệp vụ; `O4` JS/DOM vẽ sơ đồ/cây, dàn ý từng bước, tìm kiếm, lọc, validation; `O5` Mock API/LocalStorage; `O6` >=3 ý tưởng AI mô phỏng FE; `O7` Trello/Jira/Notion + Git nhánh & PR*
- [x] **6.** Các vai trò — *Khách (xem công khai), Học sinh (đọc, sơ đồ NV, dàn ý, viết bài, xem phản hồi), Giáo viên (dựng học liệu, đề viết, chấm & phản hồi), Quản trị viên (tài khoản, chủ đề/tác phẩm, cấu hình, báo cáo)*
- [x] **7.** Hành trình người dùng tổng quát — *Luồng 7 bước khép kín: Khám phá/Đăng nhập $\rightarrow$ Nghiệp vụ theo vai trò $\rightarrow$ Xem trạng thái/phản hồi $\rightarrow$ (Tùy chọn) AI gợi ý $\rightarrow$ Chấp nhận/Sửa/Từ chối/Lưu $\rightarrow$ Vai trò vận hành duyệt/xử lý $\rightarrow$ Dashboard/Báo cáo/Hoàn tất*

## Giai đoạn 2: Nguyên tắc phạm vi, Giao diện, Dữ liệu & Điểm nhấn
- [x] **§ NGUYÊN TẮC PHẠM VI – BẮT BUỘC ÁP DỤNG** — *Đã lưu chi tiết tại `bang-kiem-ke-man-hinh.md`: Độ đầy đủ nghiệp vụ > số lượng giao diện; 16 tệp `.html` chính + tệp dùng chung; 10 trạng thái bắt buộc; DoD 11 mục; Lát cắt dọc end-to-end cho từng SV (merge nhánh `dev`); UX khi AI thất bại; Sẵn sàng sửa nhanh 5–10 phút khi bảo vệ*
- [x] **8.** Danh sách giao diện nền tảng bắt buộc — *Xác nhận 16 tệp (Khách 3, HS 5, GV 5, Admin 3), khớp bảng kiểm kê; đề xuất thêm màn hình dùng chung (chờ chốt)*
- [x] **9.** Chuẩn chi tiết cho TỪNG giao diện đã duyệt — *9 chuẩn/màn hình; quy tắc CRUD thay Xóa bằng Hủy/Lưu trữ/Vô hiệu hóa/Đóng; bảng chuẩn chi tiết 16 màn hình + vòng đời trạng thái thực thể*
- [x] **10.** Ma trận thực thể & CRUD gợi ý — *13 thực thể chính thức (9 theo đề + `studentOutlines`, `quizQuestions`, `topics`, `settings`); GV đăng ký → Chờ duyệt, Admin duyệt/từ chối — xem `ma-tran-thuc-the.md`*
- [x] **11.** KĨ NĂNG TRUYỀN ĐẠT KIẾN THỨC — *4 cách: Bản đồ NV tương tác (`student-work-view`), Dàn ý từng bước (`student-outline`), Quiz kèm gợi ý phân tích (`student-quiz`), Phản hồi theo tiêu chí (`teacher-grading`); đã dựng bản mẫu tương tác `ban-mau-muc-11.html` (Chí Phèo)*
- [-] **12.** (TÙY CHỌN NÂNG CAO) Ý TƯỞNG AI — *Tạm bỏ qua để tập trung phần cốt lõi trước (đã lưu sẵn bản nháp tham khảo `ban-mau-muc-12.html` nếu cần mở rộng sau)*
- [x] **13.** [Dữ liệu giả lập](05-du-lieu-gia-lap-api-muc-13.md) · 106 bản ghi gốc thuộc 14 nhóm trong `db.json`, bổ sung học liệu ở chế độ cục bộ.
- [x] **14.** GỢI Ý PROMPT CHO SINH VIÊN — *Đã thực thi & kiểm chứng prompt tạo `db.json` hợp lệ*

## Giai đoạn 3: Tổ chức nhóm, Quản lý dự án & Minh chứng (Kết hợp phần bạn tự thực hiện)
- [x] **15.** [Phân công nhóm](06-prompt-va-phan-cong-nhom-muc-14-15.md) — Đỗ Hoành Quang Huy phụ trách khách, học sinh và giao diện đáp ứng. Trương Quốc Nhật phụ trách giáo viên và Mock API. Nguyễn Tường Thành Nam phụ trách quản trị, điều hướng và các trang dùng chung.
- [x] **16.** Kho mã nguồn GitHub — *Đã chuẩn hóa nhánh `main` & `dev`, tạo `.github/pull_request_template.md`, áp dụng Conventional Commits (`feat:`, `fix:`, `style:`, `refactor:`, `docs:`)*
- [x] **17.** Bảng công việc Trello / Jira / Notion — *Đã lập sẵn bảng 24 Task (`TASK-01`–`TASK-24`) đủ 5 cột, 7 trường cho Đỗ Hoành Quang Huy, Trương Quốc Nhật và Nguyễn Tường Thành Nam tại `docs/07-github-trello-obs-muc-16-18.md`*
- [ ] **18.** Đã có kịch bản. Cần video OBS giảng giải, sửa tại chỗ và làm lại cho từng màn hình.
- [x] **19.** Figma / Canva — *Đã lập Sitemap, User Flow, Mini Component Guide, chuẩn Responsive & 3 trạng thái Tải/Rỗng/Lỗi tại `design/design-system-and-sitemap.md` + khung `design/figma-link.txt`*
- [x] **20.** Cấu trúc kho mã nguồn gợi ý — *Đã dựng đúng 100% cây thư mục chuẩn (`docs/`, `design/`, `pages/`, `assets/`, `css/`, `js/modules/`, `db.json` tại gốc dự án)*
- [x] **21.** Khai báo công cụ hỗ trợ (AI Usage Disclosure) — *Đã hoàn thiện đầy đủ 8 mục bắt buộc tại `docs/ai-usage-report.md`*

## Giai đoạn 4: Kiểm soát MVP & Đối chiếu thang điểm đầu ra
- [x] **22.** Phạm vi sản phẩm tối thiểu (MVP) — *Cam kết 100% mục Bắt buộc + 100% mục Nên có (Biểu đồ Dashboard, Toast, Rỗng/Tải/Lỗi, Component & Token, Chế độ Tối/Sáng) + cỡ chữ đọc cá nhân hóa*
- [x] **23.** Tiêu chí duyệt đề — *Chuỗi 13 mắt xích: Ngữ cảnh → Vấn đề → Mục tiêu → Vai trò → Màn hình → Bản mô phỏng → Công việc → Nhánh → Commit → PR → Video OBS → Làm lại được → Sản phẩm*
- [x] **24.** Đánh giá – Thang điểm gợi ý — *Nghiệp vụ & FE (30%) + Truyền đạt trực quan Mục 11 (25%) + Video OBS & Làm lại (30%) + Git/Trello/AI Disclosure (15%)*
- [x] **25.** Chuẩn đầu ra mong đợi — *Chứng minh trọn vẹn: Phân tích vấn đề → Chia vai trò/màn hình → Thiết kế UI/UX → HTML semantic → CSS + Responsive → JS DOM/sự kiện/biểu mẫu → JSON/Mock API → Sáng tạo truyền đạt kiến thức → Git/GitHub & Teamwork → Giảng giải & làm lại được sản phẩm*
