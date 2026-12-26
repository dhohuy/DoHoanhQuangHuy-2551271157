# VănFlow — Hệ thống Học tập & Luyện viết Môn Ngữ văn THPT (`CSE122`)

> **Bài tập lớn học phần:** CSE122 — Phát triển ứng dụng Web cơ bản (Trường Đại học Thủy lợi)  
> **[Nhóm thực hiện](docs/team-assignment.md)** · Đỗ Hoành Quang Huy, Trương Quốc Nhật và Nguyễn Tường Thành Nam<br>
> **Kho mã nguồn GitHub:** https://github.com/dhohuy/DoHoanhQuangHuy-2551271157  
> **Trang chạy trực tuyến (GitHub Pages):** https://dhohuy.github.io/DoHoanhQuangHuy-2551271157/  
> **Chủ đề thiết kế (v3.0):** **Modern Literary Editorial — Tạp chí Văn học Hiện đại** — Giấy ngà tự nhiên `#F5F0E7` / `#FCFAF6`, đỏ rượu vang `#713C46`, mực đen ấm `#292724` / `#4B4640`, xanh olive `#74806A`, vàng giấy `#B18A5B`, cùng Chế độ Tối phòng đọc đêm độc lập `#191817` / `#282522` / `#D48A95` (đạt tương phản WCAG 2.2 AA `>= 5.05:1`).

---

## 1. Giới thiệu, 4 Điểm nhấn Sư phạm (Mục 11) & Nâng cấp Ôn thi THPT Chuyên sâu (v2.0)

**VănFlow** được thiết kế cho 4 vai trò liên thông dữ liệu (**Khách · Học sinh · Giáo viên · Quản trị viên**) với đầy đủ **20 màn hình chuẩn hóa** (`16` màn hình bắt buộc Mục 08 + `4` màn hình thiết yếu `login`, `profile`, `403`, `404`), chạy **offline 100%** qua `LocalStorage` đồng bộ từ `db.json` kèm gói học liệu mở rộng **đủ 50 tác phẩm từ 6 tập SGK Ngữ văn 10–11–12** (`assets/data/sgk-curriculum-pack.js`, **144 mắt xích Bản đồ SVG**, **24 câu Quiz**, **36 Flashcards lật 3D**, **11 tranh minh họa chân thực**).

1. **Bản đồ Tác phẩm & Nhân vật tương tác SVG + Thanh tìm kiếm bài học tức thì (`student-work-view.html`, `visitor-preview.html`):** Tìm kiếm tiếng Việt không dấu theo tên tác phẩm, tác giả, nhân vật, chủ đề (hỗ trợ phím `/`, `↑/↓`, `Enter`, lọc 6 tập SGK); hiển thị sơ đồ SVG tương tác, **Chế độ Tập trung đọc & Close Reading phân tích sâu kiểu LitCharts**, **So sánh 2 tác phẩm song song 6 tiêu chí**, **Luyện Đọc hiểu 4,0 điểm ngoài SGK (5 câu chuẩn THPT 2025–2026)**, **Từ điển 12 biện pháp tu từ**, và **Bộ sưu tập tranh minh họa chân thực + Lightbox**.
2. **Lập dàn ý 3 bước trực quan kéo-thả (`student-outline.html`):** Stepper 3 bước, nạp nhanh khung gợi ý của Giáo viên, kéo-thả sắp xếp cây luận điểm — dẫn chứng (kèm nút `↑`/`↓` chuẩn tiếp cận), xem trước cây dàn ý và lưu trữ mềm.
3. **Phòng thi Viết bấm giờ 120 phút & Trợ lý Viết (`student-writing.html`):** Đồng hồ đếm ngược `20 / 60 / 120 phút`, 4 chỉ số bài viết thời gian thực, **Trình rà soát bài viết cục bộ (Writing Coach)** và **Ngăn kéo Trợ lý Viết** chèn 1-click nhận định lý luận văn học, dẫn chứng NLXH, công thức mở/kết bài.
4. **Quiz ôn tập kèm 36 Flashcards lật 3D (`student-quiz.html`):** Cho phép mở gợi ý trước khi chọn đáp án, chấm tức thì kèm giải thích gắn chi tiết nghệ thuật, chuyển mượt sang chế độ thẻ ghi nhớ 3D.
5. **Chấm bài theo tiêu chí Rubric tự phân tích (`teacher-grading.html`):** Thanh trượt + ô điểm bước `0.25` tự cộng tổng thang 10, tự sinh biểu đồ nhận diện điểm mạnh / điểm yếu, chèn gợi ý nhận xét, bắt buộc giải thích khi chọn *Yêu cầu viết lại (`revision`)* và tự tính lại điểm viết trung bình (`essayAvg`) của Học sinh.
6. **Chatbot Gia sư AI VănFlow góc phải dưới kết nối trực tiếp Google Gemini (`js/ai-chatbot.js`):** Thu gọn thành nút nổi **✨ Hỏi AI Gemini**, mở cửa sổ hỏi đáp nhỏ nhận diện ngữ cảnh trang hiện tại, hỗ trợ chèn gợi ý trực tiếp vào bài viết, tự động dò model mới nhất (`gemini-3.8-flash` qua `ListModels`) bằng API Key do người dùng tự lưu cục bộ trên trình duyệt (`localStorage`, không lộ khóa trong repo), kèm **Trợ lý Ngữ văn cục bộ** hoạt động 100% khi chưa nhập Key.

---

## 2. Ảnh chụp giao diện thực tế (Desktop 1280px & Mobile 390px)

| Trang chủ — Chế độ Sáng (Giấy ngà & Đỏ rượu vang `1280px`) | Trang chủ — Chế độ Tối (Phòng đọc đêm `1280px`) |
| :---: | :---: |
| ![Trang chủ VănFlow Light Mode 1280px](docs/screenshots/home-desktop-1280.png) | ![Trang chủ VănFlow Dark Mode 1280px](docs/screenshots/home-dark-1280.png) |

| Đọc tác phẩm & Bản đồ SVG (`student-work-view`) | Chấm bài Rubric tự phân tích (`teacher-grading`) |
| :---: | :---: |
| ![Bản đồ SVG và Reading Mode](docs/screenshots/student-work-view-1280.png) | ![Chấm bài Rubric Giáo viên](docs/screenshots/teacher-grading-1280.png) |

| Quản lý tài khoản & Duyệt Giáo viên (`admin-user-management`) | Giao diện Điện thoại chuẩn `390px` (0 tràn ngang) |
| :---: | :---: |
| ![Quản trị và Phê duyệt Giáo viên](docs/screenshots/admin-users-1280.png) | ![Trang chủ Mobile 390px](docs/screenshots/home-mobile-390.png) |

---

## 3. Danh mục trọn bộ 20 màn hình

- **Khách & Dùng chung (7 trang):** `index.html`, `pages/visitor-preview.html`, `pages/login.html`, `pages/register.html`, `pages/profile.html`, `pages/403.html`, `pages/404.html`.
- **Học sinh (5 trang):** `pages/student-dashboard.html`, `pages/student-work-view.html`, `pages/student-outline.html`, `pages/student-writing.html`, `pages/student-quiz.html`.
- **Giáo viên (5 trang):** `pages/teacher-dashboard.html`, `pages/teacher-work-manage.html`, `pages/teacher-outline-build.html`, `pages/teacher-assignment.html`, `pages/teacher-grading.html`.
- **Quản trị viên (3 trang):** `pages/admin-dashboard.html`, `pages/admin-user-management.html`, `pages/admin-config.html`.

---

## 4. Hướng dẫn chạy nhanh & Tài khoản kiểm thử

### Cách 1: Chạy trực tiếp offline 100% (không cần cài Node.js)
Mở trực tiếp `index.html` bằng trình duyệt (Edge/Chrome) hoặc chạy bằng Live Server. Toàn bộ `14` thực thể dữ liệu (`104` bản ghi mẫu) tự nạp vào `LocalStorage` từ `assets/data/seed-data.js` (đồng bộ 100% với `db.json`).

### Cách 2: Kết nối Mock API `JSON Server` (tùy chọn khi máy có Node.js)
```bash
npm install
npm run api
```
Sau đó mở trang kèm tham số `?api=json-server` (ví dụ `index.html?api=json-server`).

### Tài khoản mẫu đăng nhập (`pages/login.html` có nút điền nhanh 1 lần bấm)

| Vai trò | Email | Mật khẩu | Trạng thái |
| :--- | :--- | :--- | :--- |
| Học sinh (12A1) | `nguyenvana@vanflow.edu.vn` | `password123` | `active` |
| Giáo viên (12A1) | `tranthib@vanflow.edu.vn` | `password123` | `active` |
| Quản trị viên | `admin@vanflow.edu.vn` | `admin123` | `active` |
| Giáo viên chờ duyệt | `nguyenthuha@vanflow.edu.vn` | `password123` | `pending` (chặn đăng nhập) |
| Giáo viên bị từ chối | `doquanghuy@vanflow.edu.vn` | `password123` | `rejected` (hiển thị lý do) |
| Học sinh bị khóa | `phamhoangnam@vanflow.edu.vn` | `password123` | `disabled` (chặn đăng nhập) |

> **Mẹo kiểm thử nhanh:** Thanh tiện ích góc trên phải ở mọi trang cho phép chuyển nhanh vai trò (`Khách / Học sinh / Giáo viên / Quản trị viên`), giả lập trạng thái Mock API (`Bình thường / Rỗng / Lỗi`), khôi phục `db.json` (`↺ Reset`) và chuyển chế độ Sáng/Tối.

---

## 5. Tài liệu kỹ thuật, Phân công nhóm & Vấn đáp

- [Bảng kiểm kê 20 màn hình](docs/screen-list.md)
- [Phân công công việc và kịch bản quay OBS](docs/team-assignment.md)
- [Cẩm nang giải thích mã nguồn & Trả lời vấn đáp](docs/oral-defense-guide.md)
- [Khai báo sử dụng công cụ AI (Mục 21)](docs/ai-usage-report.md)
- [Ghi chú Wireframe & Thiết kế Theme Hoài Cổ](docs/wireframe-notes.md)
- Giải thích mã nguồn theo từng bước xây dựng: `docs/step-01-foundation-and-assets.md` → `docs/step-08-pro-redesign-sgk-gemini-chatbot.md`.
- Tệp hiệu ứng tách riêng (dễ tinh chỉnh thẩm mỹ độc lập): `css/animations.css`.
- Tệp Chatbot AI Gemini độc lập (dễ bật/tắt & giải thích): `css/chatbot.css`, `js/ai-chatbot.js`.
