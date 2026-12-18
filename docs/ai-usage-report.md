# Khai Báo Công Cụ Hỗ Trợ AI (AI Usage Disclosure — Mục 21)

> **Dự án:** VănFlow — Hệ thống Học tập & Luyện viết Môn Ngữ văn THPT (`CSE122`)  
> **Nguyên tắc minh bạch:** Ghi nhận trung thực công cụ AI đã sử dụng, prompt chính, phần AI sinh, phần tự rà soát/sửa lỗi, quy trình kiểm chứng thực tế trên trình duyệt và ranh giới giữa tính năng Mock và tính năng Thật.

---

## 1. Công cụ hỗ trợ & nguồn tư liệu minh họa đã sử dụng
- **Google Antigravity (Gemini Agent):** Hỗ trợ phân tích yêu cầu 25 mục bài tập, thiết kế cấu trúc dữ liệu `db.json`, sinh khung mã HTML5/CSS3/Vanilla JS, viết kịch bản kiểm thử tự động trên Microsoft Edge Headless và tổng hợp tài liệu giải thích từng bước.
- **Bộ 50 ảnh bìa riêng biệt cho toàn bộ 50 tác phẩm (`assets/images/covers/work-01.jpg` → `work-50.jpg`, chuẩn `960×600` offline 100%):**
  - 100% là **bìa sách xuất bản thực tế** (NXB Văn học, NXB Kim Đồng — Tủ sách Văn học trong Nhà trường, Nhã Nam, Omega+, Bảo tàng Văn học Việt Nam, Standard Ebooks) và **tranh minh họa dựng lại / ảnh tư liệu lịch sử** tìm trực tiếp trên mạng, đã qua kiểm duyệt thị giác từng ảnh, loại bỏ ảnh dính watermark/slide bài tập và chuẩn hóa bố cục studio `960×600` không cắt mất chữ bìa sách (0 ảnh bìa phải vẽ AI thay thế).
- **Bộ 11 ảnh minh họa bối cảnh Gallery (`assets/images/gallery/*.jpg`, chuẩn `960×600` offline 100%):**
  - **3 tranh minh họa tả thực do AI (Nano Banana) dựng bối cảnh văn học Việt Nam:** `work-a-phu-spring-night.jpg` (*Đêm tình mùa xuân Hồng Ngài*), `work-chi-pheo-onion-porridge.jpg` (*Bát cháo hành Chí Phèo*), `work-chi-pheo-old-kiln.jpg` (*Cái lò gạch cũ*).
  - **8 ảnh chụp tư liệu di sản & thiên nhiên Việt Nam nguồn mở (Wikimedia Commons — giấy phép `CC BY` / `CC BY-SA`, cắt khung & chỉnh sắc giấy ấm cục bộ):** `work-a-phu-winter-rescue.jpg` (*Campfire and sparks*), `work-picked-wife-famine-meal.jpg` (*Millet congee bowl*), `work-picked-wife-red-flag.jpg` (*Yuanyang sunrise over terraced paddies*), `work-tay-tien-ma-river.jpg` (*Sông Mã — Mường Lát, Thanh Hóa*), `work-binh-ngo-imperial-scroll.jpg` (*Văn phòng tứ bảo — Bút lông & nghiên mực*), `work-tam-cam-lotus-pond.jpg` (*Collecting lotus flowers, Vietnam*), `work-waves-ocean-moon.jpg` (*The Wave In The Moonlight*), `work-truong-ba-chess.jpg` (*Chinese Chess Board macro*).
- **Công cụ kiểm thử & kiểm soát phiên bản thực tế:** `Microsoft Edge Headless` (kiểm tra DOM, Console, tương phản WCAG AA, tải ảnh `100%` và chụp PNG trên Desktop `1280px` & Mobile `390px`), `Git` / `GitHub Actions Pages`.

## 2. Các nhóm Prompt chính đã sử dụng
1. **Phân tích 25 mục bài tập & chốt phạm vi:** Yêu cầu đọc từng mục từ `01` đến `25`, lập bảng kiểm kê 20 màn hình, ma trận 14 thực thể CRUD và nguyên tắc xóa mềm.
2. **Thiết kế Theme "Hoài Cổ & Truyền Thống":** Yêu cầu xây dựng bảng màu giấy dó/gỗ trầm/đỏ son, Dark Mode gỗ mun, phông chữ `Lora` + `Be Vietnam Pro` an toàn dấu tiếng Việt Windows (không dùng `Georgia`), tách riêng `css/animations.css`.
3. **Xây dựng theo 7 bước có kiểm soát:** Yêu cầu làm từng bước tuần tự, viết tài liệu giải thích mã nguồn `docs/step-0N-*.md` sau mỗi bước và chạy kiểm thử đa vòng trên Edge Headless trước khi sang bước tiếp theo.

## 3. Phân định phần AI hỗ trợ sinh & phần rà soát, tự chỉnh sửa
- **Phần AI sinh khung ban đầu:** Bộ 7 họa tiết SVG di sản và 3 tranh minh họa tả thực AI (kết hợp 8 ảnh tư liệu Wikimedia Commons được cắt khung & chỉnh sắc giấy ấm đồng bộ), 4 tệp CSS thiết kế, 3 tệp JS lõi (`api.js`, `auth.js`, `ui.js`), 20 trang HTML và 16 mô-đun `js/modules/*.js`.
- **Phần sinh viên quyết định nghiệp vụ & chỉnh sửa kiểm soát:**
  - Chốt 4 quyết định phạm vi: tự dựng đủ 3 gói rồi chia bàn giao cho `SV1`/`SV2`/`SV3`, giữ đúng 20 màn hình tối ưu quay OBS, bổ sung Gallery minh họa, và **tạm hoãn phần AI Mục 12** để tập trung 100% MVP ổn định.
  - Chốt nghiệp vụ **Giáo viên đăng ký ở trạng thái `pending` chờ Quản trị viên duyệt** (và bắt buộc nhập lý do khi từ chối).
  - Yêu cầu **tách riêng `css/animations.css`** để tinh chỉnh hiệu ứng độc lập.

## 4. Lỗi thực tế gặp phải & Cách đã phát hiện, khắc phục
| STT | Lỗi phát hiện khi kiểm thử | Cách phát hiện | Giải pháp khắc phục |
| :---: | :--- | :--- | :--- |
| 1 | Nút `Đăng nhập` trong `.guest-nav` bị sai độ ưu tiên màu chữ | Rà mã & đo tương phản Edge Headless | Đổi selector thành `.guest-nav a:not(.btn)` |
| 2 | `.badge--primary` trong Dark Mode chỉ đạt `4.27:1` (< `4.5:1`) | Đo WCAG 2.1 từ `getComputedStyle` | Điều chỉnh `--color-primary` Dark Mode thành `#ea8c73` (đạt `5.03:1`) |
| 3 | Tự gọi `localhost:3000` gây lỗi Console `ERR_CONNECTION_REFUSED` khi không chạy Node.js | Chạy Edge Headless trên server tĩnh | Ưu tiên `LocalStorage` mặc định; chỉ gọi `JSON Server` khi bật `?api=json-server` |
| 4 | `VF.renderBlockquote` in `[object Object]` khi nhận `work.featuredQuote` | Kiểm tra ảnh chụp PNG Bước 2 | Nâng cấp hàm nhận cả Object `{ text, source }` lẫn 2 tham số chuỗi |
| 5 | Nút `☰ Menu` vẫn hiện trên Desktop `1280px` ở `profile.html` | Kiểm tra ảnh chụp PNG Bước 3 | Nâng độ ưu tiên `.btn.mobile-menu-btn { display: none }` trên Desktop |
| 6 | Thanh Header Khách xuống 2 dòng ở `1280px` và tràn nút trên `390px` | Kiểm tra ảnh chụp PNG 1280px & 390px | Tinh chỉnh padding Desktop về 1 dòng và sắp `.toolbar-utilities` dạng lưới `2×2` trên `<= 480px` |
| 7 | Google ngừng hỗ trợ model `gemini-2.0-flash` trên API mới | Kiểm thử thực tế nút `Lưu & Kiểm tra` trên trình duyệt | Cập nhật mặc định sang `gemini-3.8-flash`, thêm cơ chế tự dò model sống qua `ListModels` và tự động fallback |
| 8 | Thanh chọn 50 tác phẩm bằng `<select>` khó tìm nhanh; dropdown tìm kiếm hơi trong suốt bị lộ chữ nền | Kiểm tra trải nghiệm thực tế & ảnh chụp PNG `student-work-view` | Thay bằng thanh Live Search không dấu tiếng Việt, nền dropdown đặc 100%, hỗ trợ phím `/` và `↑/↓/Enter` |

## 5. Cách kiểm chứng & Minh chứng chất lượng
- **Kiểm tra tĩnh:** Xác minh toàn bộ `20/20` tệp HTML có `0` liên kết/tài nguyên tương đối bị gãy (`brokenRefs = 0`), `db.json` đồng bộ 100% với `seed-data.js`.
- **Kiểm thử trình duyệt tự động:** Chạy bộ kiểm thử trên **Microsoft Edge Headless** cho cả **20 trang × 2 mốc màn hình (`1280px` & `390px`) = 40 lượt dựng trang**, kết hợp kiểm thử luồng CRUD, kéo-thả dàn ý, nộp bài, chấm Rubric `recalcStudentEssayAvg`, duyệt/từ chối Giáo viên và chặn phân quyền `403`.
- **Kiểm tra thị giác:** Đọc và rà từng ảnh chụp PNG ở mỗi bước để chỉnh kịp thời các lỗi thẩm mỹ.

## 6. Tính năng Chạy thật (Client-side) vs Tính năng Mô phỏng (Mock)
| Hạng mục | Thực hiện thật trên Frontend | Mô phỏng (Mock — không cần Backend/DB thật) |
| :--- | :--- | :--- |
| Giao diện, Responsive, Dark/Light, Reading Mode, Zen Mode | Chạy thật 100% bằng CSS Variables & DOM | — |
| Bản đồ SVG, Lập dàn ý kéo-thả 3 bước, Đếm từ, Quiz, Chấm Rubric & tính `essayAvg` | Logic JavaScript & lưu trữ bền vững trên `LocalStorage` chạy thật 100% | Dữ liệu khởi tạo từ `db.json` / `seed-data.js` (hoặc `JSON Server` cục bộ) |
| Xác thực 4 vai trò, Route Guard `403`, Duyệt/Từ chối Giáo viên | Luồng kiểm tra quyền & trạng thái chạy thật ở client | Lưu phiên trên `localStorage`, không dùng JWT/OAuth máy chủ |
| Tính năng AI nâng cao (Mục 12 — Chatbot Gia sư Gemini) | Chatbot nổi góc phải dưới (`js/ai-chatbot.js`) gọi **trực tiếp Google Gemini REST API** (`gemini-3.8-flash` + tự dò `ListModels`) khi người dùng nhập API Key cá nhân (chỉ lưu cục bộ trong `localStorage`, không lưu cứng trong repo) | Tự động dự phòng sang **Trợ lý Ngữ văn cục bộ** (tra 50 tác phẩm SGK, 12 tu từ, đề thi 2025–2026, rà soát bài viết) khi chưa nhập API Key |

## 7. Điều học được qua dự án
- Hiểu rõ vai trò của kiến trúc tách lớp (Design Tokens → Layout → Isolated Animations → Responsive; Data API → Auth Guard → Shared UI → Page Modules).
- Rút kinh nghiệm quan trọng về kiểm thử trực quan bằng ảnh chụp PNG và đo tương phản tự động (giúp phát hiện lỗi specificity, lỗi tràn ngang `390px`, lỗi đối tượng `featuredQuote` trước khi nộp bài).
