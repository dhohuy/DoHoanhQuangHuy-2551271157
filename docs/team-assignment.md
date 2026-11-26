# Phân Công Nhóm 3 Sinh Viên & Ánh Xạ Kho Mã Nguồn (Team Assignment)

Tài liệu này quy định ranh giới sở hữu theo **Lát cắt dọc (Vertical Slice)** giữa 3 thành viên dựa trên cấu trúc thư mục chuẩn của dự án (Mục 15 – 20).

---

## 1. Cấu Trúc Thư Mục Chuẩn Của Dự Án (Mục 20)

```text
PhatTrienWeb/
├── README.md
├── docs/                  # project-proposal.md, screen-list.md, team-assignment.md, ai-usage-report.md...
├── design/                # figma-link.txt, design-system-and-sitemap.md, mockups/
├── index.html             # Trang chủ Khách (điểm vào gốc của hệ thống)
├── pages/                 # Các màn hình theo vai trò & trang dùng chung (.html)
├── assets/                # images/, icons/, data/seed-db.json
├── css/                   # style.css, responsive.css (+ module CSS nếu tách nhỏ)
├── js/                    # main.js, api.js, modules/ (logic riêng từng màn hình)
└── db.json                # Cơ sở dữ liệu Mock API (JSON Server / LocalStorage)
```

---

## 2. Bảng Phân Chia 3 Gói Công Việc Độc Lập (`SV1` · `SV2` · `SV3`)

Mỗi sinh viên chịu trách nhiệm trọn vẹn chuỗi: **Mockup → HTML → CSS → JavaScript → Dữ liệu → Responsive → Nhánh Git → Commit → PR vào `dev` → Video OBS giảng giải ("hiểu và làm lại được")**.

| Thành viên | Tệp giao diện phụ trách (`HTML` + `js/modules/...`) | Trách nhiệm chéo toàn dự án |
| :--- | :--- | :--- |
| **SV1**<br/>*(Khách + Học sinh)* | • `index.html`<br/>• `pages/visitor-preview.html`<br/>• `pages/register.html`<br/>• `pages/student-dashboard.html`<br/>• `pages/student-work-view.html` *(Bản đồ SVG)*<br/>• `pages/student-outline.html` *(Dàn ý từng bước)*<br/>• `pages/student-writing.html`<br/>• `pages/student-quiz.html` | **Responsive & Giao diện dùng chung cơ bản:**<br/>Phụ trách chính `css/responsive.css`, đảm bảo hiển thị chuẩn trên Desktop, Tablet và Mobile cho toàn dự án. |
| **SV2**<br/>*(Giáo viên)* | • `pages/teacher-dashboard.html`<br/>• `pages/teacher-work-manage.html`<br/>• `pages/teacher-outline-build.html`<br/>• `pages/teacher-assignment.html`<br/>• `pages/teacher-grading.html` *(Rubric tiêu chí)* | **JavaScript / Dữ liệu / Mock API & Review PR:**<br/>Phụ trách chính `db.json`, `js/api.js` (CRUD + xóa mềm Archive + tính điểm trung bình), hàm kiểm tra hợp lệ biểu mẫu & review PR vào nhánh `dev`. |
| **SV3**<br/>*(Quản trị viên + Tích hợp)* | • `pages/admin-dashboard.html`<br/>• `pages/admin-user-management.html`<br/>• `pages/admin-config.html`<br/>• Trang dùng chung: `pages/login.html`, `pages/profile.html`, `pages/403.html`, `pages/404.html` | **Hệ thống thiết kế, Điều hướng, a11y & Phát hành:**<br/>Phụ trách chính `css/style.css` (Design Tokens, Component chuẩn), `js/main.js` (Header/Sidebar theo vai trò, phân quyền phiên đăng nhập), kiểm tra nhất quán & merge phát hành `main`. |

*(Danh sách chi tiết 24 mã công việc `TASK-01..TASK-24`, quy ước đặt tên nhánh Git, Conventional Commits và kịch bản bấm giờ 7 bước quay Video OBS xem tại `docs/07-github-trello-obs-muc-16-18.md`).*
