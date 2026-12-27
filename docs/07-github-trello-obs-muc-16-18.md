# Quy Trình GitHub, Bảng Công Việc & Kịch Bản Video OBS (Mục 16 – 18)

## 1. Quy Chuẩn Kho Mã Nguồn GitHub (Mục 16)

[Nhóm thực hiện](team-assignment.md) gồm Đỗ Hoành Quang Huy, Trương Quốc Nhật và Nguyễn Tường Thành Nam.

- **Kho mã nguồn** [dhohuy/DoHoanhQuangHuy-2551271157](https://github.com/dhohuy/DoHoanhQuangHuy-2551271157)
- **Cấu trúc 3 tầng nhánh bắt buộc:**
  - `main`: Nhánh ổn định cuối cùng để nộp bài & phát hành (chỉ merge từ `dev` sau khi đã kiểm thử).
  - `dev`: Nhánh tích hợp chung của cả 3 thành viên (mọi Pull Request tính năng đều nhắm vào `dev`).
  - `feature/TASK-XX-<mo-ta-ngan>`: Nhánh làm việc riêng cho từng task/màn hình.
- **Quy trình 10 bước chuẩn:**
  `Nhận task` → `Tạo nhánh feature/... từ dev` → `Code` → `Commit chuẩn` → `Push` → `Tạo PR vào dev` → `Trương Quốc Nhật điều phối việc rà soát mã` → `Merge vào dev` → `Test tích hợp` → `Merge sang main`.
- **Quy tắc đặt tên Commit (Conventional Commits):**
  - Hợp lệ:
    - `feat(work-view): dung ban do nhan vat tuong tac SVG`
    - `fix(grading): bat buoc nhap nhan xet khi diem duoi 5`
    - `style(responsive): chinh bo cuc 1 cot tren man hinh di dong`
    - `refactor(api): tach ham luu tru mem archive bang PATCH`
    - `docs(readme): cap nhat bang kiem ke va link video OBS`
  - **Tuyệt đối tránh (bị trừ điểm/loại):** `update`, `done`, `final`, `fix code`, `abc`, hoặc spam nhiều commit rác liên tiếp.

---

## 2. Bảng Công Việc Trello / Jira / Notion Sẵn Sàng Sử Dụng (Mục 17)

### Cấu trúc 5 cột trên Board
`TỒN ĐỌNG (Backlog)` → `CẦN LÀM (To Do)` → `ĐANG LÀM (In Progress)` → `CHỜ DUYỆT (In Review / PR)` → `HOÀN THÀNH (Done)`

### Phân công 24 công việc cho Đỗ Hoành Quang Huy, Trương Quốc Nhật và Nguyễn Tường Thành Nam

| Mã Task | Hạng mục / Tệp giao diện | Phụ trách | Nhánh Git (`feature/...`) | Mẫu Commit gợi ý | Tên Video OBS (nếu là màn hình) |
| :--- | :--- | :-: | :--- | :--- | :--- |
| `TASK-01` | Thiết kế Mockup Figma/Canva toàn hệ thống & Design Tokens | Cả nhóm (Nguyễn Tường Thành Nam điều phối) | `feature/TASK-01-design-tokens` | `style(core): khoi tao bien mau sac va font chu VanFlow` | *(Minh chứng mở đầu mỗi video)* |
| `TASK-02` | Khởi tạo `data/db.json` & tầng Mock API `api.js` | Trương Quốc Nhật | `feature/TASK-02-mock-api` | `feat(api): xay dung tang du lieu kep JSON Server va LocalStorage` | *(Giải thích kèm màn hình GV)* |
| `TASK-03` | Khung điều hướng chung, phân quyền `auth.js` & trang dùng chung (`login.html`, `403.html`, `404.html`, `profile.html`) | Nguyễn Tường Thành Nam | `feature/TASK-03-shared-auth-layout` | `feat(auth): dung trang dang nhap 4 vai tro va bao ve tuyen duong` | `NguyenTuongThanhNam-04-login.mp4` *(nếu tính riêng)* |
| `TASK-04` | Trang chủ Khách — `index.html` | Đỗ Hoành Quang Huy | `feature/TASK-04-guest-home` | `feat(guest): dung trang chu gioi thieu the loai va tac pham noi bat` | `DoHoanhQuangHuy-01-index.mp4` |
| `TASK-05` | Xem thử học liệu công khai — `visitor-preview.html` | Đỗ Hoành Quang Huy | `feature/TASK-05-visitor-preview` | `feat(guest): dung trang doc thu tac pham va ban do nhan vat mau` | `DoHoanhQuangHuy-02-visitor-preview.mp4` |
| `TASK-06` | Đăng ký tài khoản HS/GV — `register.html` | Đỗ Hoành Quang Huy | `feature/TASK-06-register` | `feat(auth): dung bieu mau dang ky va luong cho duyet giao vien` | `DoHoanhQuangHuy-03-register.mp4` |
| `TASK-07` | Bảng điều khiển Học sinh — `student-dashboard.html` | Đỗ Hoành Quang Huy | `feature/TASK-07-student-dashboard` | `feat(student): dung dashboard theo doi tien do doc va diem viet` | `DoHoanhQuangHuy-04-student-dashboard.mp4` |
| `TASK-08` | Khám phá tác phẩm & Bản đồ SVG tương tác — `student-work-view.html` | Đỗ Hoành Quang Huy | `feature/TASK-08-student-work-view` | `feat(student): ve so do nhan vat va su kien tuong tac bang SVG` | `DoHoanhQuangHuy-05-student-work-view.mp4` |
| `TASK-09` | Lập dàn ý từng bước — `student-outline.html` | Đỗ Hoành Quang Huy | `feature/TASK-09-student-outline` | `feat(student): dung cong cu lap dan y theo buoc va keo tha luan diem` | `DoHoanhQuangHuy-06-student-outline.mp4` |
| `TASK-10` | Làm bài viết & xem phản hồi — `student-writing.html` | Đỗ Hoành Quang Huy | `feature/TASK-10-student-writing` | `feat(student): dung trinh soan bai viet dem tu va xem diem rubric` | `DoHoanhQuangHuy-07-student-writing.mp4` |
| `TASK-11` | Quiz ôn tập kèm gợi ý phân tích — `student-quiz.html` | Đỗ Hoành Quang Huy | `feature/TASK-11-student-quiz` | `feat(student): dung quiz do nhanh kem goi y va lien he tac pham` | `DoHoanhQuangHuy-08-student-quiz.mp4` |
| `TASK-12` | Bảng điều khiển Giáo viên — `teacher-dashboard.html` | Trương Quốc Nhật | `feature/TASK-12-teacher-dashboard` | `feat(teacher): dung dashboard thong ke lop hoc va bai cho cham` | `TruongQuocNhat-01-teacher-dashboard.mp4` |
| `TASK-13` | Quản lý tác phẩm, nhân vật & bản đồ — `teacher-work-manage.html` | Trương Quốc Nhật | `feature/TASK-13-teacher-work-manage` | `feat(teacher): hoan thien CRUD tac pham, ban do va ngan hang quiz` | `TruongQuocNhat-02-teacher-work-manage.mp4` |
| `TASK-14` | Xây dựng khung dàn ý gợi ý — `teacher-outline-build.html` | Trương Quốc Nhật | `feature/TASK-14-teacher-outline-build` | `feat(teacher): dung trinh tao khung dan y mau nhieu cap` | `TruongQuocNhat-03-teacher-outline-build.mp4` |
| `TASK-15` | Giao & theo dõi bài tập viết — `teacher-assignment.html` | Trương Quốc Nhật | `feature/TASK-15-teacher-assignment` | `feat(teacher): dung chuc nang giao de van theo lop va han nop` | `TruongQuocNhat-04-teacher-assignment.mp4` |
| `TASK-16` | Chấm bài & phản hồi theo tiêu chí — `teacher-grading.html` | Trương Quốc Nhật | `feature/TASK-16-teacher-grading` | `feat(teacher): dung bang cham diem theo tieu chi va nhan xet nhanh` | `TruongQuocNhat-05-teacher-grading.mp4` |
| `TASK-17` | Bảng điều khiển Quản trị viên — `admin-dashboard.html` | Nguyễn Tường Thành Nam | `feature/TASK-17-admin-dashboard` | `feat(admin): dung dashboard thong ke nguoi dung va hoat dong he thong` | `NguyenTuongThanhNam-01-admin-dashboard.mp4` |
| `TASK-18` | Quản lý tài khoản & duyệt GV — `admin-user-management.html` | Nguyễn Tường Thành Nam | `feature/TASK-18-admin-users` | `feat(admin): dung quan ly tai khoan, gan lop va duyet giao vien` | `NguyenTuongThanhNam-02-admin-user-management.mp4` |
| `TASK-19` | Cấu hình hệ thống, thể loại & chủ đề — `admin-config.html` | Nguyễn Tường Thành Nam | `feature/TASK-19-admin-config` | `feat(admin): dung quan ly the loai, chu de va cau hinh nam hoc` | `NguyenTuongThanhNam-03-admin-config.mp4` |
| `TASK-20` | Chuẩn hóa Responsive đa thiết bị (Mobile / Tablet / Desktop) | Đỗ Hoành Quang Huy | `feature/TASK-20-responsive-polish` | `style(responsive): toi uu hien thi bang va so do tren mobile` | *(Kiểm chứng trong từng video)* |
| `TASK-21` | Kiểm thử đa trình duyệt, Accessibility & 10 trạng thái biên | Nguyễn Tường Thành Nam | `feature/TASK-21-qa-a11y` | `fix(a11y): bo sung nhan aria va kiem tra trang thai rong toan he thong` | *(Báo cáo kiểm thử)* |
| `TASK-22` | *(Tùy chọn mở rộng)* Tích hợp AI mô phỏng ở Frontend | Cả nhóm | `feature/TASK-22-ai-assistant` | `feat(ai): tich hop goi y dan y va cham so bo co kiem soat` | *(Nếu bật tính năng AI)* |
| `TASK-23` | Quay đầy đủ bộ Video OBS giảng giải cho từng màn hình | Cả nhóm | — | `docs(obs): cap nhat danh sach link video minh chung OBS` | Toàn bộ tệp `.mp4` theo danh mục |
| `TASK-24` | Tổng hợp `README.md`, AI Usage Disclosure & Merge `dev` → `main` | Nguyễn Tường Thành Nam | `release/v1.0` | `docs(release): hoan thien tai lieu nop bai va khai bao su dung AI` | — |

*(Mỗi thẻ trên Trello/Jira/Notion nhớ điền đủ 7 trường: **Mã task · Tệp/Giao diện · Người phụ trách · Deadline · Nhánh · Link PR/Commit · Link Video OBS**).*

---

## 3. Kịch Bản Chuẩn 7 Bước Quay Video OBS Cho Mỗi Màn Hình (Mục 18)

> **Quy tắc bắt buộc:** `1 màn hình đã duyệt = 1 video OBS riêng`, bật **webcam thấy rõ khuôn mặt + micro rõ giọng** xuyên suốt, đặt tên đúng chuẩn `HoVaTen-<thứ tự>-<tên-tệp>.mp4` (ví dụ: `DoHoanhQuangHuy-05-student-work-view.mp4`).

### Khung bấm giờ gợi ý (5 – 7 phút / video)
1. **Mở đầu & Xác thực (0:00 – 0:30):** Chào giảng viên, giới thiệu họ tên của người trình bày (Đỗ Hoành Quang Huy, Trương Quốc Nhật hoặc Nguyễn Tường Thành Nam), tên màn hình đang thuyết trình (ví dụ `student-work-view.html`), mã `TASK-XX` trên Trello/Notion.
2. **Mở Mockup Figma/Canva (0:30 – 1:15):** Mở thiết kế của màn hình đó, giải thích ngắn gọn lý do chọn bố cục (ví dụ chia 2 cột để học sinh vừa nhìn sơ đồ nhân vật bên trái vừa đọc thẻ phân tích bên phải mà không phải cuộn trang).
3. **Mở đúng bộ tệp HTML / CSS / JS trong IDE (1:15 – 2:00):** Chỉ rõ cấu trúc tệp nguồn của màn hình đó và nơi kết nối tới `api.js` / `db.json`.
4. **Giải thích Layout + Logic nghiệp vụ + UI (2:00 – 3:30):**
   - HTML: Các vùng ngữ nghĩa chính (`header`, `main`, `section`, `dialog`).
   - CSS: Cách chia Grid/Flexbox và đoạn `@media` xử lý Responsive.
   - JS: Luồng `Tải dữ liệu từ Mock API` → `Xử lý trạng thái Tải/Rỗng/Lỗi` → `Render ra DOM` → `Bắt sự kiện người dùng & Validation`.
5. **Thực hiện 1 thay đổi nhỏ tại chỗ & chạy thử (3:30 – 4:45):**
   - Thực hiện trực tiếp một chỉnh sửa (ví dụ: thêm 1 tiêu chí lọc, đổi màu badge trạng thái, thêm 1 trường dữ liệu kèm kiểm tra rỗng), lưu file và F5 trình duyệt chứng minh kết quả đổi ngay lập tức.
6. **Commit & Push lên GitHub đúng chuẩn (4:45 – 5:30):**
   - Mở Terminal gõ trực tiếp, đọc rõ tên nhánh `feature/TASK-XX-...` và lệnh commit chuẩn:
     `git add ...` → `git commit -m "feat(...): ..."` → `git push`.
7. **Làm lại trực tiếp 1 thao tác cốt lõi (5:30 – 6:30):**
   - Tạm ẩn/xóa một hàm nhỏ (khoảng 6–10 dòng, ví dụ hàm lọc tìm kiếm hoặc hàm kiểm tra hợp lệ form) rồi tự tay viết lại từ đầu và chạy kiểm chứng để chứng minh **hiểu bản chất và tự làm lại được 100%**.
