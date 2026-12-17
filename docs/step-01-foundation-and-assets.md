# Bước 1 — Giải Thích Mã Nguồn: Nền Tảng Dự Án, Dữ Liệu Offline & Bộ SVG Văn Hóa Việt

> **Tệp tài liệu giải mã Bước 1** (`docs/step-01-foundation-and-assets.md`) — Giúp bạn hiểu rõ cách từng thành phần nền tảng của **VănFlow v2 (Theme Hoài Cổ & Truyền Thống)** được tổ chức, kiểm thử và đóng gói trước khi sang Bước 2.

---

## 1. Chiến Lược Sao Lưu & Cấu Trúc Thư Mục Sạch

- **Sao lưu an toàn phiên bản cũ:** Toàn bộ mã nguồn phiên bản v1 đã được lưu nguyên vẹn sang nhánh Git `backup/v1-legacy` trước khi dọn sạch `index.html`, `pages/`, `css/`, `js/` trên nhánh tính năng `feature/step-01-foundation-assets`. Toàn bộ 9 tệp đặc tả đã chốt (`docs/01-*` → `docs/09-*`), `design/` và `.github/pull_request_template.md` được giữ nguyên làm kim chỉ nam.
- **Quy ước đặt tên chuẩn `CSE122`:** Tất cả tệp và thư mục mới đều dùng **tiếng Anh viết thường nối gạch ngang (kebab-case)**, không dùng tên tệp tiếng Việt hay khoảng trắng để tương thích 100% trên Windows, Linux và GitHub Pages:

```text
PhatTrienWeb/
├── .gitignore                        # Chặn file rác OS (.DS_Store, Thumbs.db), .vscode/, node_modules/, *.zip
├── package.json                      # Metadata dự án & script chạy nhanh JSON Server / kiểm tra db.json
├── db.json                           # Cơ sở dữ liệu Mock API (14 thực thể, 104 bản ghi chuẩn JSON)
├── assets/
│   ├── data/
│   │   ├── seed-data.js              # Bản sao offline 100% gắn vào window.VANFLOW_SEED_DB
│   │   └── seed-db.json              # Bản dự phòng JSON nguyên bản từ db.json
│   ├── icons/heritage/               # 7 họa tiết & biểu trưng Văn hóa Việt (SVG thuần)
│   └── images/gallery/               # 11 tranh minh họa tác phẩm Ngữ văn THPT (SVG thuần)
├── css/                              # Sẵn sàng cho Bước 2 (tokens.css, style.css, animations.css, responsive.css)
├── js/modules/                       # Sẵn sàng cho Bước 2–5
├── pages/                            # Sẵn sàng cho Bước 3–5
└── docs/
    ├── 01..09-*.md                   # Hồ sơ đặc tả đã chốt
    └── step-01-foundation-and-assets.md
```

---

## 2. Giải Mã Tệp Cấu Hình `.gitignore` và `package.json`

### `.gitignore`
- Loại trừ các tệp hệ thống (`.DS_Store`, `Thumbs.db`, `desktop.ini`), cấu hình IDE (`.vscode/`, `.idea/`), thư mục phụ thuộc (`node_modules/`), tệp đóng gói tạm (`*.zip`, `*.tar.gz`) và biến môi trường (`.env`) theo đúng tiêu chuẩn chấm điểm `cse122-web-grading`.

### `package.json`
- Khai báo siêu dữ liệu dự án (`vanflow-cse122` v`2.0.0`, tác giả `DoHoanhQuangHuy (2551271157)`, liên kết kho mã nguồn và GitHub Pages chính thức).
- Định nghĩa 3 lệnh tiện ích:
  - `npm run mock-api`: Chạy `npx json-server --watch db.json --port 3000` khi máy có Node.js.
  - `npm run dev`: Chạy máy chủ tĩnh cục bộ kiểm thử nhanh.
  - `npm run verify:db`: Kiểm tra nhanh cú pháp và đếm số bản ghi từng bảng trong `db.json`.
- **Điểm quan trọng khi vấn đáp:** Dự án **không phụ thuộc `node_modules`** — người chấm có thể mở trực tiếp trên trình duyệt hoặc GitHub Pages mà không cần cài đặt bất kỳ gói npm nào.

---

## 3. Giải Mã Dữ Liệu `db.json` & Cơ Chế Offline 100% (`seed-data.js`)

### 3.1. Tổng quan 14 thực thể (104 bản ghi)
Mọi bản ghi đều có khóa chính `id` (số nguyên), khóa ngoại tham chiếu chuẩn xác và cặp thời gian ISO `createdAt`, `updatedAt`:

| Thực thể | Số bản ghi | Vai trò nghiệp vụ & điểm nâng cấp v2 |
| :--- | :-: | :--- |
| `users` | **7** | Khớp mẫu Mục 13 (`Nguyen Van A`, `Tran Thi B` với `name`, `role`, `class`, `essayAvg`); phủ đủ 4 trạng thái `active`, `disabled`, `pending` (GV chờ duyệt), `rejected` (có lý do). |
| `genres` | **6** | Truyện ngắn, Thơ trữ tình, Kịch văn học, **Văn chính luận cổ**, **Truyện cổ tích dân gian**, và 1 thể loại `archived` để kiểm thử trạng thái Ẩn. |
| `topics` | **6** | Chủ đề chương trình phủ đủ từ văn học dân gian, trung đại đến hiện đại. |
| `works` | **8** | Phủ đủ **3 khối lớp chương trình mới** (`Văn 10`: *Bình Ngô đại cáo*, *Tấm Cám*; `Văn 11`: *Chí Phèo*, *Sóng* [draft]; `Văn 12`: *Vợ chồng A Phủ*, *Vợ nhặt*, *Tây Tiến*, *Hồn Trương Ba* [archived]) và **3 chuyên đề** (`Soạn bài`, `Đọc hiểu`, `Nghị luận văn học`). Bổ sung `coverImage` và `featuredQuote { text, source }` phục vụ trực tiếp khối **Blockquote** và **Gallery**. |
| `galleryItems` | **11** | Thực thể mới khớp Mục 02 (*"gallery minh họa"*), liên kết 1–1 với toàn bộ 11 tranh SVG trong `assets/images/gallery/` (0 tệp thừa), chia theo nhóm *Không gian nghệ thuật / Chi tiết đắt giá / Nhân vật*. |
| `characters` | **8** | Hồ sơ chi tiết nhân vật (tính cách, vai trò, mối quan hệ, trích dẫn đắt giá) phủ đủ 6 tác phẩm xuất bản. |
| `workNodes` | **16** | Khởi đầu đúng mẫu Mục 13 (`Mị`, `Đêm tình mùa xuân`); đảm bảo **100% cả 6 tác phẩm đã xuất bản** đều có dữ liệu vẽ sơ đồ SVG tương tác. |
| `outlines` | **6** | Khung dàn ý gợi ý của Giáo viên dùng đúng cấu trúc `sections[{ id, point, evidence }]`. |
| `studentOutlines` | **5** | Dàn ý cá nhân của Học sinh (đủ trạng thái `done` và `draft`). |
| `writingTasks` | **6** | Đề bài tập viết kèm thang Rubric 3 tiêu chí, đủ 4 trạng thái `open`, `closed`, `cancelled`, `archived`. |
| `essaySubmissions` | **6** | Bài nộp của Học sinh phủ đủ 5 trạng thái `graded`, `submitted` (chờ chấm), `draft`, `revision` (viết lại), `late`. |
| `quizQuestions` | **8** | Ngân hàng câu hỏi đố nhanh phủ cả Văn 10, 11, 12; mỗi câu đều có `hint` (gợi ý trước) và `explanation` (liên hệ tác phẩm). |
| `quizResults` | **5** | Lịch sử các lượt làm quiz bất biến. |
| `settings` | **6** | Tham số cấu hình toàn hệ thống (tên hệ thống, năm học, danh sách lớp, số từ tối thiểu, bật duyệt GV, theme mặc định). |

### 3.2. Vì sao cần song song cả `db.json` lẫn `assets/data/seed-data.js`?
- Khi chạy qua `JSON Server` (`http://localhost:3000`), tầng `api.js` (Bước 2) sẽ gọi HTTP REST trực tiếp tới `db.json`.
- Khi mở tĩnh bằng giao thức `file://` hoặc deploy lên **GitHub Pages** (nơi không có backend Node.js), `assets/data/seed-data.js` nạp sẵn cùng bộ dữ liệu ấy vào biến toàn cục `window.VANFLOW_SEED_DB`, giúp `api.js` khởi tạo `LocalStorage` tức thì — đảm bảo **offline 100%, không bị lỗi CORS và CRUD hoạt động thật**.

---

## 4. Giải Mã Bộ 18 Tệp SVG Văn Hóa Việt & Gallery Minh Họa

Tất cả 18 tệp SVG đều viết thuần vector bằng mã XML chuẩn (`xmlns="http://www.w3.org/2000/svg"`, `role="img"`, `aria-label="..."`), dung lượng siêu nhẹ (~1–3 KB/tệp) và hiển thị sắc nét trên mọi độ phân giải:

### 4.1. Bộ 7 họa tiết di sản (`assets/icons/heritage/`)
1. `vanflow-seal.svg`: Ấn triện đỏ đất (`#A6361F → #762111`) viền vàng đồng (`#C89B3C`), kết hợp cánh sen trên đầu chữ **V** thư pháp và gợn sóng *Flow*.
2. `lotus-watermark.svg`: Đóa hoa sen 3 tầng cánh nét mảnh dùng làm watermark mờ nền trang và khu vực giới thiệu.
3. `bamboo-watermark.svg`: Nhành tre trúc có đốt nâu gỗ (`#3B261D`) và lá xanh trầm (`#4A5D4E`) tạo nhịp điệu thanh tao.
4. `do-paper-texture.svg`: Mẫu lặp (tile `160×160`) mô phỏng sợi xơ vỏ dó và hạt chấm giấy cổ trên nền `#F5EFE0`.
5. `ink-wash-stroke.svg`: Vệt bút lông mực tàu pha sắc đỏ đất chuyển mờ hai đầu (`linearGradient`) dùng làm thanh phân cách chương mục.
6. `corner-ornament.svg`: Hoa văn góc khung cổ điển trang trí thẻ trích dẫn và hộp tác phẩm.
7. `quote-mark.svg`: Dấu ngoặc kép cỡ lớn sắc đỏ đất (`#8C2D19`) đóng khung khối Blockquote văn học.

### 4.2. Bộ 11 tranh minh họa Gallery (`assets/images/gallery/`, khung `640×400`)
- Dùng bảng màu thống nhất của Theme Hoài Cổ (`#F5EFE0`, `#FCF9F2`, `#8C2D19`, `#3B261D`, `#C89B3C`, `#4A5D4E`) kết hợp `linearGradient` và `radialGradient` tạo chiều sâu ánh trăng, ngọn lửa, đèn dầu và làn sương.
- **Quy tắc phông chữ Windows Tiếng Việt (tránh trừ điểm `cse122-web-grading`):** Toàn bộ chữ chú thích bên trong SVG sử dụng `font-family="Cambria, 'Times New Roman', serif"` và `Arial, Helvetica, sans-serif` — **tuyệt đối không đặt `Georgia` lên đầu** để mọi dấu kép tiếng Việt (`ố, ồ, ằ, ầ, ữ, ệ`) hiển thị thẳng hàng, không bị lệch dấu trên Windows.

---

## 5. Kết Quả Kiểm Thử Tự Động Bước 1 (Edge Headless & Kiểm Tra Toàn Vẹn)

1. **Kiểm tra dữ liệu & khóa ngoại:** 14/14 thực thể (104 bản ghi) hợp lệ 100% JSON, đầy đủ `id` và `timestamps`, 0 lỗi khóa ngoại, 18/18 tệp SVG hợp lệ chuẩn XML, 0 tệp SVG dư thừa.
2. **Kiểm thử Microsoft Edge Headless (Desktop `1280px` & Mobile `390px`):**
   - `seedMatchesDb`: `true` (`seed-data.js` khớp tuyệt đối 100% với `db.json`).
   - `lsCrudOk`: `true` (đọc/ghi/cập nhật `LocalStorage` hoạt động ổn định).
   - `imagesLoaded`: `18 / 18` (`100%`, `brokenImgs: []`, mọi ảnh đều có `naturalWidth > 0`).
   - `overflowX`: `false` (không tràn ngang).
   - `consoleErrors`: `[]` (**0 lỗi**).
   - **Kiểm tra thị giác trực tiếp trên ảnh chụp PNG:** Toàn bộ 7 họa tiết di sản, 11 tranh minh họa Gallery và dấu tiếng Việt hiển thị sắc nét, đúng bảng màu Hoài Cổ.
