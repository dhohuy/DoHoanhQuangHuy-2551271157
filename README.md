# VănFlow (`cse122-vanflow`)

**Hệ thống hỗ trợ giảng dạy và học tập môn Ngữ văn THPT**  
Bài tập lớn học phần: **Phát triển ứng dụng Web cơ bản – CSE122** (Nhóm 3 sinh viên)

---

## 1. Giới thiệu nhanh

**VănFlow** biến việc dạy – học đọc hiểu tác phẩm văn học và viết văn nghị luận THPT thành trải nghiệm trực quan, liên thông xuyên suốt **4 vai trò** (*Khách · Học sinh · Giáo viên · Quản trị viên*) với **4 điểm nhấn truyền đạt kiến thức sáng tạo**:
1. **Bản đồ Nhân vật & Sự kiện tương tác SVG** (`pages/student-work-view.html`)
2. **Lập dàn ý từng bước & Kéo thả sắp xếp luận điểm** (`pages/student-outline.html`)
3. **Quiz ôn tập nhanh kèm Gợi ý & Giải thích liên hệ tác phẩm** (`pages/student-quiz.html`)
4. **Chấm bài theo nhóm tiêu chí Rubric & Tự động phân tích điểm mạnh/yếu** (`pages/teacher-grading.html`)

---

## 2. Cấu trúc kho mã nguồn (Chuẩn Mục 20)

```text
PhatTrienWeb/
├── index.html                           # 01. Trang chủ Khách (Điểm vào gốc)
├── pages/                               # 19 màn hình theo vai trò & trang dùng chung
│   ├── visitor-preview.html             # 02. Xem thử tác phẩm & bản đồ mẫu (Khách)
│   ├── register.html                    # 03. Đăng ký HS / GV chờ duyệt (Khách)
│   ├── student-dashboard.html           # 04. Bảng điều khiển Học sinh
│   ├── student-work-view.html           # 05. Khám phá tác phẩm & Bản đồ SVG (Học sinh)
│   ├── student-outline.html             # 06. Lập dàn ý theo bước & Kéo thả (Học sinh)
│   ├── student-writing.html             # 07. Làm bài viết & Xem phản hồi (Học sinh)
│   ├── student-quiz.html                # 08. Quiz ôn tập kèm gợi ý (Học sinh)
│   ├── teacher-dashboard.html           # 09. Bảng điều khiển Giáo viên
│   ├── teacher-work-manage.html         # 10. Quản lý tác phẩm, bản đồ & câu hỏi Quiz (GV)
│   ├── teacher-outline-build.html       # 11. Quản lý khung dàn ý gợi ý (Giáo viên)
│   ├── teacher-assignment.html          # 12. Giao & theo dõi bài tập viết (Giáo viên)
│   ├── teacher-grading.html             # 13. Chấm bài theo tiêu chí Rubric (Giáo viên)
│   ├── admin-dashboard.html             # 14. Bảng điều khiển Quản trị viên
│   ├── admin-user-management.html       # 15. Quản lý tài khoản & duyệt GV (Admin)
│   ├── admin-config.html                # 16. Cấu hình, thể loại & chủ đề (Admin)
│   └── login.html, profile.html, 403.html, 404.html  # 17–20. Trang dùng chung
├── css/
│   ├── style.css                        # Design Tokens (Sáng/Tối) & Component dùng chung
│   └── responsive.css                   # Responsive Tablet (1024px) & Mobile (768px)
├── js/
│   ├── api.js                           # Mock API kép (JSON Server + LocalStorage fallback)
│   ├── main.js                          # Điều hướng, phân quyền 4 vai trò, Toast, Validation
│   └── modules/                         # 18 module xử lý nghiệp vụ riêng cho từng màn hình
├── assets/
│   └── data/seed-data.js, seed-db.json  # Dữ liệu khởi tạo đồng bộ từ db.json
├── design/
│   ├── figma-link.txt                   # Link Figma/Canva của nhóm
│   ├── design-system-and-sitemap.md     # Sơ đồ trang, User Flow & Style Guide (Mục 19)
│   └── mockups/                         # Thư mục lưu ảnh xuất từ Figma/Canva
├── docs/
│   ├── cam-nang-giai-ma-van-dap.md      # ⭐ File giải thích chi tiết cách tạo từng trang & vấn đáp
│   ├── ban-giao-3-thanh-vien.md         # ⭐ File chia 3 gói công việc độc lập (SV1 · SV2 · SV3)
│   ├── project-proposal.md              # Đề cương dự án
│   ├── screen-list.md                   # Bảng kiểm kê màn hình & chuẩn chi tiết
│   ├── team-assignment.md               # Phân công nhóm & ánh xạ kho mã nguồn
│   ├── ai-usage-report.md               # Báo cáo khai báo sử dụng AI (AI Usage Disclosure)
│   └── 00..08-*.md, prototypes/         # Hồ sơ chi tiết toàn bộ 25 bước của bài tập lớn
└── db.json                              # CSDL Mock API chuẩn JSON Server (13 thực thể, 78 bản ghi)
```

---

## 3. Cách chạy dự án

### Cách 1: Chạy trực tiếp hoặc qua Live Server (Không cần cài đặt thêm)
- Mở thư mục `PhatTrienWeb` trong VS Code / Antigravity và chạy **Live Server** tại `index.html` (hoặc mở trực tiếp `index.html` trên trình duyệt Edge/Chrome).
- Hệ thống tự động nạp dữ liệu từ `db.json` / `seed-data.js` vào `LocalStorage` và hoạt động đầy đủ 100% tính năng CRUD xuyên 4 vai trò.

### Cách 2: Chạy cùng JSON Server (Khi máy đã cài Node.js LTS)
```bash
npx json-server --watch db.json --port 3000
```
Tầng `js/api.js` sẽ tự động nhận diện cổng `3000` và chuyển sang gọi REST API trực tiếp.

---

## 4. Tài khoản mẫu kiểm thử nhanh

| Vai trò | Email | Mật khẩu | Ghi chú |
| :--- | :--- | :--- | :--- |
| **Học sinh** | `nguyenvana@vanflow.edu.vn` | `password123` | Lớp `12A1`, đang hoạt động |
| **Giáo viên** | `tranthib@vanflow.edu.vn` | `password123` | Đang hoạt động |
| **Giáo viên mới** | `nguyenthuha@vanflow.edu.vn` | `password123` | Trạng thái `Chờ duyệt` |
| **Quản trị viên** | `admin@vanflow.edu.vn` | `admin123` | Toàn quyền hệ thống |
