# VănFlow (PhatTrienWeb)

**Hệ thống hỗ trợ giảng dạy và học tập môn Ngữ văn THPT**  
Bài tập lớn học phần: **Phát triển ứng dụng Web cơ bản – CSE122**

## Tổng quan dự án

- **Lĩnh vực:** Giáo dục trung học phổ thông / Giảng dạy Ngữ văn
- **Nhóm thực hiện:** 3 sinh viên
- **Loại sản phẩm:** Web Frontend nhiều trang (Multi-page), 4 vai trò (Khách, Học sinh, Giáo viên, Quản trị viên), đầy đủ thao tác CRUD & vòng đời trạng thái, giao diện Responsive và tương tác JavaScript.
- **Cơ sở dữ liệu giả lập:** Mock API (`JSON Server` / `MockAPI` / `LocalStorage`) — 13 thực thể chính thức.

## Hồ sơ phân tích & Bản mẫu đã lưu (`docs/`)

- `docs/00-lo-trinh-25-buoc.md` — Bảng theo dõi tiến độ toàn bộ 25 mục của đề bài
- `docs/01-tong-quan-muc-01-07.md` — Khung học phần CSE122 & Mục 01–07 (Lĩnh vực, Tóm tắt, Ngữ cảnh, Vấn đề, Mục tiêu, Vai trò, Hành trình người dùng)
- `docs/02-bang-kiem-ke-va-chuan-man-hinh-muc-08-09.md` — Nguyên tắc phạm vi, Bảng kiểm kê 16 màn hình bắt buộc + màn hình dùng chung, Chuẩn chi tiết từng màn hình, 10 trạng thái, DoD 11 mục
- `docs/03-ma-tran-thuc-the-muc-10.md` — Ma trận 13 thực thể & CRUD/Archive, sơ đồ quan hệ ER, ánh xạ Thực thể × Màn hình
- `docs/04-truyen-dat-kien-thuc-va-ai-muc-11-12.md` — Thiết kế 4 kỹ năng truyền đạt kiến thức (Mục 11) & lưu trữ phương án 3 tính năng AI mô phỏng (Mục 12)
- `docs/05-du-lieu-gia-lap-api-muc-13.md` — Chuẩn hóa Schema & kiến trúc Mock API kép (`JSON Server` + `LocalStorage` fallback)
- `docs/06-prompt-va-phan-cong-nhom-muc-14-15.md` — Prompt mẫu & Kế hoạch đóng gói tách 3 phần (`SV1`, `SV2`, `SV3`) bàn giao cho nhóm
- `docs/07-github-trello-obs-muc-16-18.md` — Quy trình nhánh GitHub (`main`/`dev`/`feature`), Bảng 24 Task Trello/Jira/Notion & Kịch bản 7 bước quay Video OBS
- `.github/pull_request_template.md` — Mẫu Pull Request kèm checklist DoD chuẩn học phần
- `data/db.json` — Cơ sở dữ liệu mẫu chính thức (13 thực thể × 5–8 bản ghi = 78 bản ghi, đầy đủ `id` và `timestamps`)
- `docs/prototypes/ban-mau-muc-11.html` — Bản mẫu tương tác 4 kỹ năng truyền đạt kiến thức (*Chí Phèo*)
- `docs/prototypes/ban-mau-muc-12.html` — Bản mẫu lưu trữ 3 tính năng AI mô phỏng ở Frontend kèm kiểm thử tự động
