# VănFlow — Hệ thống Học tập & Luyện viết Môn Ngữ văn THPT (`CSE122`)

> **Bài tập lớn học phần:** CSE122 — Phát triển ứng dụng Web cơ bản (Trường Đại học Thủy lợi)  
> **Sinh viên thực hiện chính:** **DoHoanhQuangHuy (2551271157)**  
> **Kho mã nguồn GitHub:** https://github.com/dhohuy/DoHoanhQuangHuy-2551271157  
> **Trang chạy trực tuyến (GitHub Pages):** https://dhohuy.github.io/DoHoanhQuangHuy-2551271157/  
> **Chủ đề thiết kế:** **Hoài Cổ & Truyền Thống (Vietnamese Heritage)** — Giấy sách cũ `#F5EFE0`, giấy dó `#FCF9F2`, đỏ son trầm `#8C2D19`, nâu gỗ `#3B261D`, Chế độ đọc đêm gỗ mun `#1A1412` (đạt tương phản WCAG AA `>= 4.5:1`).

---

## 1. Giới thiệu & 4 Điểm nhấn Sáng tạo Sư phạm (Mục 11)

**VănFlow** được thiết kế cho 4 vai trò liên thông dữ liệu (**Khách · Học sinh · Giáo viên · Quản trị viên**) với đầy đủ **20 màn hình chuẩn hóa** (`16` màn hình bắt buộc Mục 08 + `4` màn hình thiết yếu `login`, `profile`, `403`, `404`), chạy **offline 100%** qua `LocalStorage` đồng bộ từ `db.json` (và sẵn sàng kết nối `JSON Server` qua `?api=json-server`).

1. **Bản đồ Tác phẩm & Nhân vật tương tác SVG (`student-work-view.html`, `visitor-preview.html`):** Hiển thị trực quan tuyến nhân vật, sự kiện, mối liên hệ bằng SVG thuần kèm tooltip, lọc loại nút, dòng sự kiện trình tự, hồ sơ nhân vật, **Chế độ Tập trung đọc (Reading Mode `A−`/`A`/`A+` · Zen Mode `Esc` · Đọc đêm)** và **Bộ sưu tập tranh minh họa SVG + Lightbox**.
2. **Lập dàn ý 3 bước trực quan kéo-thả (`student-outline.html`):** Stepper 3 bước, nạp nhanh khung gợi ý của Giáo viên, kéo-thả sắp xếp cây luận điểm — dẫn chứng (kèm nút `↑`/`↓` chuẩn tiếp cận), xem trước cây dàn ý và lưu trữ mềm.
3. **Quiz ôn tập kèm gợi ý tư duy & giải thích liên hệ (`student-quiz.html`):** Cho phép mở gợi ý trước khi chọn đáp án, chấm tức thì kèm giải thích gắn chi tiết nghệ thuật trong tác phẩm và tự động lưu lịch sử điểm.
4. **Chấm bài theo tiêu chí Rubric tự phân tích (`teacher-grading.html`):** Thanh trượt + ô điểm bước `0.25` tự cộng tổng thang 10, tự sinh biểu đồ nhận diện điểm mạnh / điểm yếu, chèn gợi ý nhận xét, bắt buộc giải thích khi chọn *Yêu cầu viết lại (`revision`)* và tự tính lại điểm viết trung bình (`essayAvg`) của Học sinh.

---

## 2. Ảnh chụp giao diện thực tế (Desktop 1280px & Mobile 390px)

| Trang chủ — Chế độ Sáng (Giấy dó `1280px`) | Trang chủ — Chế độ Tối (Đọc đêm `1280px`) |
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
- [Phân công 3 thành viên (SV1 · SV2 · SV3) & Kịch bản OBS](docs/team-assignment.md)
- [Cẩm nang giải thích mã nguồn & Trả lời vấn đáp](docs/oral-defense-guide.md)
- [Khai báo sử dụng công cụ AI (Mục 21)](docs/ai-usage-report.md)
- [Ghi chú Wireframe & Thiết kế Theme Hoài Cổ](docs/wireframe-notes.md)
- Giải thích mã nguồn theo từng bước xây dựng: `docs/step-01-foundation-and-assets.md` → `docs/step-07-github-pages-deployment.md`.
- Tệp hiệu ứng tách riêng (dễ tinh chỉnh thẩm mỹ độc lập): `css/animations.css`.
