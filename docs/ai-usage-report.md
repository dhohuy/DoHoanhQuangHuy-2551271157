# Khai Báo Công Cụ Hỗ Trợ AI (AI Usage Disclosure — Mục 21)

> **Dự án:** VănFlow — Hệ thống Học tập & Luyện viết Môn Ngữ văn THPT (`CSE122`)  
> **Nguyên tắc minh bạch:** Ghi nhận trung thực công cụ AI đã sử dụng, prompt chính, phần AI sinh, phần tự rà soát/sửa lỗi, quy trình kiểm chứng thực tế trên trình duyệt và ranh giới giữa tính năng Mock và tính năng Thật.

---

## Phụ lục cho các đợt 3.1 và 3.2

**ChatGPT / Codex** đã hỗ trợ rà soát giao diện, viết và sửa mã, tạo học liệu, tài liệu, bộ kiểm thử Edge và bản thiết kế phục vụ báo cáo. Yêu cầu chính của nhóm là giữ kiến trúc tĩnh, sửa luồng nộp lại, cô lập dữ liệu, tăng độ phủ câu hỏi và tối ưu đọc trên di động. Mã và nội dung do AI hỗ trợ cần được nhóm đọc, kiểm chứng và giải thích trước khi nộp.

| Người phụ trách | Việc cần tự kiểm chứng | Minh chứng cá nhân |
| --- | --- | --- |
| Đỗ Hoành Quang Huy | Mở bài, so sánh câu hỏi với văn bản, thử tiến độ và khôi phục nháp | Chờ ghi phần tự làm và video |
| Trương Quốc Nhật | Đối chiếu dữ liệu đề, thay tiêu chí và thử chấm lại | Chờ ghi phần tự làm và video |
| Nguyễn Tường Thành Nam | Thử quyền, bàn phím, thiết lập chung và kiểm tra bản triển khai | Chờ ghi phần tự làm và video |

Đối chiếu bằng mã nguồn và kết quả thực tế. Chỉ bổ sung tên người thực hiện, ngày, liên kết commit và video sau khi có bằng chứng. Kiểm thử tự động trong hồ sơ trình duyệt tạm không thay thế buổi vấn đáp.

## 1. Công cụ hỗ trợ & nguồn tư liệu minh họa đã sử dụng
- **Google Antigravity (Gemini Agent):** Hỗ trợ phân tích yêu cầu 25 mục bài tập, thiết kế cấu trúc dữ liệu `db.json`, sinh khung mã HTML5/CSS3/Vanilla JS, viết kịch bản kiểm thử tự động trên Microsoft Edge Headless và tổng hợp tài liệu giải thích từng bước.
- **Bộ 50 bìa tác phẩm (`assets/images/covers/work-01.jpg`–`work-50.jpg`) kèm cơ chế bìa CSS/SVG dự phòng (`VF.renderBookCover()` trong `js/ui.js`):**
  - Hiển thị ảnh bìa các ấn bản sách của 50 tác phẩm SGK theo lựa chọn thẩm mỹ cuối cùng, đồng thời tích hợp sẵn bộ bìa sách CSS/SVG dự phòng đồng bộ bảng màu Bắc Âu Nord khi tác phẩm chưa có ảnh bìa (100% ngoại tuyến).
- **Kho toàn văn 50 tác phẩm SGK (`assets/data/sgk-full-texts.js` — 75.144 từ):**
  - Trích xuất trực tiếp từ 6 tập PDF SGK Ngữ văn 10–11–12 bằng OCR cục bộ (`mupdf` + `tesseract.js` tiếng Việt chạy ngoại tuyến) và hiệu đính sạch lỗi scan; tách tệp tĩnh độc lập khỏi `localStorage` để giữ hiệu năng mượt và chạy được khi mở trực tiếp `file://`.
- **Bộ 11 ảnh minh họa bối cảnh Gallery (`assets/images/gallery/*.jpg`, chuẩn `960×600` offline 100%):**
  - Hiển thị kèm hộp thoại phóng to Lightbox và hỗ trợ trường ghi nguồn ảnh tùy chọn (`credit`) khi có nguồn xác thực (không tự bịa nguồn).
- **Công cụ kiểm thử & kiểm soát phiên bản thực tế:** `Microsoft Edge Headless` (kiểm tra DOM, Console, tương phản WCAG 2.2 AA, chụp ảnh PNG kiểm duyệt thị giác trên Mobile `390×844`, Tablet `820×1180` và Desktop `1366×850` ở cả Light Mode & Dark Mode, kiểm thử mở trực tiếp `file://` và `JSON Server` thật), `Git` / `GitHub Actions Pages`.

## 2. Các nhóm Prompt chính đã sử dụng
1. **Phân tích 25 mục bài tập & chốt phạm vi:** Yêu cầu đọc từng mục từ `01` đến `25`, lập bảng kiểm kê 20 màn hình, ma trận 14 thực thể CRUD và nguyên tắc xóa mềm.
2. **Chuyển đổi phong cách sang Modern Literary Editorial:** Tái thiết kế hệ màu giấy ngà (`#F5F0E7`/`#FCFAF6`), đỏ rượu vang (`#713C46`), xanh olive (`#74806A`), vàng giấy (`#B18A5B`) và Dark Mode độc lập (`#191817`/`#282522`/`#D48A95`) đạt WCAG 2.2 AA, dùng phông `Lora` + `Be Vietnam Pro` an toàn dấu tiếng Việt trên Windows.
3. **Nâng cấp chất lượng giao diện theo 6 giai đoạn (Phases 1–6) dựa trên biên bản đánh giá độc lập:**
   - **Giai đoạn 1 (Sửa lỗi logic trang chủ):** Tách số liệu tổng quan Hero khỏi dữ liệu lọc; thêm debounce `250 ms` khi tìm kiếm, giữ kết quả cũ không nháy spinner, bỏ qua phản hồi cũ (`stale`) và không vẽ lại Gallery; đồng bộ thẻ Khối lớp/Chuyên đề với bộ lọc, URL và tự cuộn mượt xuống kết quả.
   - **Giai đoạn 2 (Header & Điều hướng gọn):** Thu gọn Header Khách trên điện thoại xuống `≤ 72 px` kèm dải phân luồng cuộn ngang 1 hàng; gom bộ chuyển vai trò, giả lập trạng thái, Khôi phục dữ liệu (kèm xác nhận 2 bước) và nguồn dữ liệu vào hộp thoại `Công cụ demo`; làm gọn Topbar đã đăng nhập; bố trí nút AI và Lên đầu trang vào lề an toàn không che nút hay chân trang.
   - **Giai đoạn 3 (Bản đồ nhân vật SVG trên di động & tương tác cạnh):** Dựng bố cục dọc riêng dưới `640 px` với chữ hiển thị `≥ 12 px`; hiển thị quan hệ thành nhãn cạnh chọn được dọc đường cong Bézier có tự xuống dòng; tô sáng đường nối của nút đang chọn; bỏ ký tự `"·"` thừa và hiển thị hướng dẫn chạm trên thiết bị cảm ứng.
   - **Giai đoạn 4 (Nhận diện thị giác thống nhất):** Thay ảnh bìa lẫn lộn/dính watermark bằng bìa sách CSS/SVG Mẫu 2; dùng ấn triện `vanflow-seal.svg` tối giản màu rượu vang; thay bộ emoji rải rác bằng bộ biểu tượng SVG nội tuyến đồng nhất; tiết chế chữ in hoa/nhãn thừa/hiệu ứng xuất hiện; gắn liên kết thực và ghi chú yêu cầu đăng nhập cho 4 thẻ công cụ trang chủ.
   - **Giai đoạn 5 (Giảm mật độ hiển thị):** Thu gọn thẻ tác phẩm trên điện thoại thành bố cục bìa trái (giảm > 55% chiều dài trang chủ), đưa 12 biện pháp tu từ vào `<details>`, chuyển Gallery thành băng vuốt ngang; tách trang viết bài di động thành 4 tab (mặc định mở khung viết); rút gọn Dashboard Học sinh còn 3 đề gấp nhất kèm nút `Xem tất cả`; phân trang bảng tác phẩm Giáo viên (`12` dòng/trang, thao tác 1 hàng) và tự động chuyển bảng rộng thành thẻ xếp dọc trên điện thoại.
   - **Giai đoạn 6 (Hoàn thiện, tiếp cận & bảo mật):** Gỡ toàn bộ từ ngữ kỹ thuật/đề bài hiển thị (`LitCharts`, `Mục 11`, `RBAC`, `Mock API`), Việt hóa mọi trạng thái thô bằng `STATUS_CONFIG`; rút gọn thẻ tác phẩm phía Khách về 1 nút khi hai liên kết trùng trang; bổ sung đầy đủ dấu tiếng Việt cho tên mẫu (`Nguyễn Văn A`, `Trần Thị B`) trong `db.json` cùng hai tệp seed và đổi khóa lưu trữ đồng bộ ở `js/api.js` và `js/ai-chatbot.js`; căn đều chân thẻ, sửa ô trống lưới minh họa, nâng vùng bấm chấm slide lên `24×24 px`, hỗ trợ trường ghi nguồn ảnh tùy chọn; kiểm tra tương phản WCAG 2.2 AA, điều khiển bàn phím, chống XSS tin nhắn AI và chuyển khóa Gemini API sang header `x-goog-api-key`.
4. **Hoàn thiện tính năng học tập mở rộng, toàn văn 50 bài SGK & Chủ đề Bắc Âu Nord:**
   - Bổ sung **Lộ trình học 5 bước** cho từng tác phẩm (`Đọc → Bản đồ → Dàn ý → Quiz → Viết`) lưu tiến độ cục bộ và thẻ **Tiếp tục bài đang học dở** trên Trang chủ & Dashboard Học sinh.
   - Nạp **toàn văn 50/50 tác phẩm SGK (75.144 từ)** vào `assets/data/sgk-full-texts.js`, đồng bộ `21/21` chú giải Đọc phân tích sâu khớp nguyên văn, sửa lỗi đoạn tô sáng bị ngắt dòng bằng `<span role="button" tabindex="0">` + `box-decoration-break: clone`.
   - Áp dụng đồng bộ bảng màu **Bắc Âu Nord (Frost × Aurora)** trên cả 20 màn hình (Chế độ Sáng Snow Storm `#F3F6FA` / `#356396` / `#2D7F85` / `#BD5342` và Chế độ Tối Polar Night `#242933` / `#88C0D0` / `#A3BE8C` / `#E0967E`, đạt chuẩn tương phản WCAG 2.2 AA với `0` lỗi).
5. **Đợt tổng kiểm toán & nâng cấp toàn diện Frontend (Master Audit — v2.15):**
   - **Điều hướng, tải mượt & hộp thoại an toàn:** Chuẩn hóa `VF.confirmDialog()` dùng thẻ `<dialog>` (tự khóa cuộn nền, focus nút Hủy mặc định) cho toàn bộ thao tác lưu trữ/xóa/hủy/vô hiệu hóa; nâng cấp `VF.renderLoading()` sang Shimmer Skeleton sắc Nord; bổ sung Breadcrumb trên các trang vai trò, Đọc thử, Đăng nhập và Đăng ký; gắn `aria-invalid`/`aria-describedby` khi kiểm tra biểu mẫu; công khai minh bạch cơ chế mô phỏng `localStorage`.
   - **Trang chủ & Thư viện:** Thêm bộ sắp xếp tác phẩm (`#filterSort` đồng bộ `?sort=`), mục hướng dẫn bắt đầu 3 bước, khối kêu gọi hành động cuối trang (CTA), và tối ưu `fetchpriority="high"` / `decoding="async"`.
   - **Nâng cấp toàn bộ công cụ học tập:** Bản đồ SVG thêm thanh phóng to/thu nhỏ (`75%–160%`), phím mũi tên và dải *Mạch sự kiện*; Lập dàn ý thêm Hoàn tác/Làm lại (`Ctrl+Z`/`Ctrl+Y`), tự lưu nháp cục bộ, phím `Alt+↑/↓` và `aria-live`; Quiz thêm điểm chạy trực tiếp, Trộn đề, phím tắt `A–D`/`H`/`Enter`, lọc câu sai & nút *Ôn lại câu làm sai*; Flashcards kích hoạt phím `Space`/`←`/`→`/`M` và vuốt cảm ứng; Luyện Đọc hiểu ngoài SGK sửa triệt để lỗi xóa câu trả lời khi mở Barem, lưu nháp theo từng câu và thêm đồng hồ 25 phút; Phòng viết thêm tự lưu nháp + khôi phục an toàn và thang mô tả 4 mức Rubric minh bạch.
   - **Kiểm chứng 7 mốc màn hình:** Xác minh toàn bộ `20/20` trang (`0` lỗi Console, `0` ảnh hỏng, `0` tràn ngang) trên cả 7 mốc (`360`, `390`, `430`, `768`, `1024`, `1366`, `1920 px`), cả Sáng/Tối, WCAG 2.2 AA (`5.24:1`–`14.58:1`) và chế độ ngoại tuyến `file://`.

## 3. Phân định phần AI hỗ trợ sinh & phần rà soát, tự chỉnh sửa
- **Phần AI sinh khung ban đầu:** Bộ 7 họa tiết SVG di sản và 3 tranh minh họa tả thực AI (kết hợp 8 ảnh tư liệu Wikimedia Commons được cắt khung & chỉnh sắc giấy ấm đồng bộ), 4 tệp CSS thiết kế, 3 tệp JS lõi (`api.js`, `auth.js`, `ui.js`), 20 trang HTML và 16 mô-đun `js/modules/*.js`.
- **Phần sinh viên quyết định nghiệp vụ & chỉnh sửa kiểm soát:**
  - Chốt 4 quyết định phạm vi: tự dựng đủ 3 gói rồi chia bàn giao cho Đỗ Hoành Quang Huy, Trương Quốc Nhật và Nguyễn Tường Thành Nam, giữ đúng 20 màn hình tối ưu quay OBS, bổ sung Gallery minh họa, và **tạm hoãn phần AI Mục 12** để tập trung 100% MVP ổn định.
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
| 9 | Header Khách trên `390×844` cao `361 px` (43% màn hình), nút nổi AI che nút nội dung & chân trang, nút Reset xóa dữ liệu không hỏi xác nhận | Kiểm thử đa kích thước & biên bản đánh giá độc lập | Rút Header di động còn `55 px` (`≤ 72 px`), đưa công cụ kiểm thử vào hộp thoại `Công cụ demo` có xác nhận 2 bước trước khi khôi phục, chừa lề phải & đáy an toàn (`0` chồng lấn) |
| 10 | Bản đồ SVG trên điện thoại bị thu nhỏ chữ còn `~5 px`, khung quan hệ đè đường nối và bị cắt mép | Kiểm thử Edge Headless `390×844` & ảnh chụp PNG | Dựng bố cục dọc riêng dưới `640 px` (chữ hiển thị `≥ 12,5 px`), đặt nhãn cạnh trên đường cong Bézier có xuống dòng và tô sáng liên kết nút chọn |
| 11 | Gõ tìm kiếm trang chủ làm sập danh sách thành spinner gây giật; số liệu tổng quan Hero đổi theo bộ lọc; lưới Gallery `auto-fit` sinh 2 ô trống trên `1366 px` | Kiểm thử tương tác & ảnh chụp PNG `1366×850` | Tách dữ liệu tổng quan chưa lọc, thêm debounce `250 ms` + giữ kết quả cũ + chống phản hồi cũ; cố định lưới Gallery theo số lượng phần tử (`3` cột Desktop, `2` cột Tablet, băng vuốt Mobile) |
| 12 | Khóa Gemini API truyền qua tham số `?key=` trên URL; trạng thái thô (`pending`, `published`) lọt ra nhật ký Quản trị; chấm chuyển slide chỉ `6 px` | Rà soát mã nguồn & kiểm thử tiếp cận Phase 6 | Chuyển khóa sang header `x-goog-api-key` trên cả `ListModels` và `generateContent`; dùng `VF.statusLabel()` từ `STATUS_CONFIG`; nâng vùng bấm chấm slide lên `24×24 px` |
| 13 | Các đoạn tô sáng Đọc phân tích sâu nhiều dòng bị trình duyệt Chromium ép thành khung khối gây ngắt dòng tách rời câu văn | Kiểm tra ảnh chụp màn hình điện thoại trên bài *Chí Phèo* | Chuyển `.cr-highlight` từ `<button>` sang `<span role="button" tabindex="0">` kèm `box-decoration-break: clone` và hỗ trợ phím `Enter`/`Space` |
| 14 | Mở Barem đáp án ở mục Luyện Đọc hiểu ngoài SGK làm mất sạch nội dung học sinh đã gõ; Flashcards chưa nhận phím `Space`/`←`/`→` toàn vùng; URL logo bị lặp `?v=` | Kiểm toán mã nguồn v2.15 & kiểm thử E2E Edge Headless | Lưu nháp từng câu vào `localStorage` và bật/tắt Barem tại chỗ; thêm phím tắt & vuốt cảm ứng Flashcards; chuẩn hóa URL logo, thêm `[hidden] { display: none !important; }` và nâng chữ Bản đồ SVG trên mốc `360 px` lên `≥ 12,4 px` |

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

## 8. VănFlow 3.2.1

Codex hỗ trợ tìm và sửa lỗi quản lý câu hỏi, thống nhất thống kê bài nộp, điều chỉnh giao diện nhỏ và kiểm thử nâng cấp kho cục bộ. Sau khi nhóm cung cấp ảnh từ điện thoại, Codex điều chỉnh bộ lọc, ảnh bìa, các mục ôn thi và vị trí nút trợ lý trên trang chủ. Codex cũng soạn ba đề luyện, bổ sung bốn nút bản đồ, phân mức 36 câu cũ và biên tập phương án nhiễu ở 35 câu vận dụng. Nhóm cần tự đọc, so với bản in và giải thích các thay đổi khi bảo vệ.

Xem [phạm vi kiểm thử](nghiem-thu-321.md) và [bảng học liệu](hoc-lieu-32.md). Các lượt thử trợ lý dùng phản hồi cục bộ hoặc giả lập, không gửi khóa Gemini thật. Khách và học sinh chỉ dùng trợ lý cục bộ.
