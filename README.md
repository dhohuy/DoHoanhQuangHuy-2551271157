# VănFlow (`cse122-vanflow`)

**Hệ thống hỗ trợ giảng dạy và học tập môn Ngữ văn THPT**  
Bài tập lớn học phần: **Phát triển ứng dụng Web cơ bản – CSE122**

---

## 1. Cấu trúc kho mã nguồn (Chuẩn Mục 20)

```text
PhatTrienWeb/
├── README.md
├── docs/
│   ├── project-proposal.md          # Đề cương dự án (Mục 01–07, 10–13)
│   ├── screen-list.md               # Bảng kiểm kê & chuẩn chi tiết màn hình (Mục 08–09)
│   ├── team-assignment.md           # Phân công 3 thành viên SV1/SV2/SV3 & ánh xạ tệp (Mục 15, 20)
│   ├── ai-usage-report.md           # Khai báo sử dụng công cụ AI đủ 8 mục (Mục 21)
│   └── 00..07-*.md, prototypes/     # Hồ sơ phân tích chi tiết từng bước & bản mẫu thử nghiệm
├── design/
│   ├── figma-link.txt               # Đường dẫn Figma/Canva chính thức của nhóm
│   ├── design-system-and-sitemap.md # Sơ đồ trang, User Flow, Style Guide & trạng thái Tải/Rỗng/Lỗi (Mục 19)
│   └── mockups/                     # Ảnh chụp wireframe & mockup xuất từ Figma/Canva
├── index.html                       # Trang chủ Khách (điểm vào gốc — đang chuẩn bị khởi tạo code)
├── pages/                           # Các màn hình theo 4 vai trò & trang dùng chung (.html)
├── assets/                          # images/, icons/, data/seed-db.json
├── css/                             # style.css, responsive.css
├── js/                              # main.js, api.js, modules/
└── db.json                          # Cơ sở dữ liệu Mock API (JSON Server — 13 thực thể, 78 bản ghi)
```

## 2. Chạy Mock API (JSON Server)
Khi máy đã cài Node.js, chạy lệnh sau tại thư mục gốc dự án:
```bash
npx json-server --watch db.json --port 3000
```
*(Nếu không bật JSON Server, tầng `js/api.js` sẽ tự động chuyển sang chế độ `LocalStorage` khởi tạo từ `db.json`).*
