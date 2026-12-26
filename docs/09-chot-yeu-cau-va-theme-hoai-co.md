# Bản Chốt Yêu Cầu Cuối Cùng & Đặc Tả Theme "Hoài Cổ & Truyền Thống" (Vietnamese Heritage)

> **Trạng thái:** Đã lưu đầy đủ toàn bộ quyết định và đặc tả thẩm mỹ. **Chờ lệnh chỉ thị bắt đầu của người dùng** (khi hạn mức hồi lại) để áp dụng đồng bộ lên toàn bộ 20 màn hình, Gallery minh họa và Cẩm nang vấn đáp.

---

## 1. Bốn Quyết Định Phạm Vi Đã Chốt
1. **Phân công** — Đỗ Hoành Quang Huy xây dựng bản ban đầu rồi bàn giao phần giáo viên cho Trương Quốc Nhật và phần quản trị, giao diện dùng chung cho Nguyễn Tường Thành Nam.
2. **Phạm vi màn hình (20 trang):** Giữ đúng **16 trang bắt buộc + 4 trang thiết yếu** (`login.html`, `profile.html`, `403.html`, `404.html`) — khép kín 100% luồng nghiệp vụ mà tối ưu số lượng video OBS phải quay.
3. **Mức độ học liệu & UI:** Bổ sung **Gallery minh họa trực quan** cho từng tác phẩm (khớp chi tiết Mục 02) và trau chuốt sâu giao diện theo đúng Theme Văn học Việt Nam dưới đây.
4. **Chiến lược AI:** Tập trung **100% hoàn thiện MVP cốt lõi thật xuất sắc trước**; khi nào hoàn toàn ổn định mới xét tích hợp thêm AI sau.

---

## 2. Đặc Tả Theme Chính Thức: "Hoài Cổ & Truyền Thống (Vietnamese Heritage)"

### 2.1. Họa tiết Văn hóa Việt (Subtle SVG Watermarks)
- Lồng ghép tinh tế họa tiết SVG nét mảnh độ mờ thấp (`opacity: 0.04 – 0.08`): **hoa sen cách điệu, vân giấy dó, nhành tre trúc, vệt mực tàu** ở nền Hero, góc thẻ tác phẩm, đường phân cách chương mục và hộp trích dẫn.

### 2.2. Bảng màu Mộc mạc & Ấm áp (Warm Heritage Palette)
- **Chế độ Sáng (Giấy sách cổ / Giấy dó):**
  - Nền trang chính (`--bg-page`): Vàng be giấy sách cũ `#F5EFE0`
  - Bề mặt thẻ / trang đọc (`--bg-surface`): Trắng ngà `#FCF9F2`
  - Bề mặt phụ (`--bg-subtle`): Kem trầm `#EBE1CE`
  - Màu chủ đạo (`--color-primary`): **Đỏ đất / Đỏ son trầm** `#8C2D19` (Hover: `#6E2010`)
  - Màu phụ trợ & Sidebar (`--bg-sidebar` / `--color-secondary`): **Nâu gỗ trầm** `#3B261D` / `#5C3D2E`
  - Màu chữ chính (`--text-main`): Mực tàu ấm `#261C15` · Chữ phụ: `#6B584C`
- **Chế độ Tối (Dark Mode bảo vệ mắt ban đêm):**
  - Nền gỗ mun trầm `#1A1412`, bề mặt `#261E1A`, chữ trắng ngà `#EFE6D5`, điểm nhấn đỏ đất sáng `#D96B52` & vàng trầm `#D4A359`.

### 2.3. Hệ thống Phông chữ Đồng bộ — Chuẩn Tiếng Việt 100%
- Chỉ dùng **đúng 1 cặp phông chữ đồng bộ xuyên suốt** (nhúng Google Fonts `subset=vietnamese` kèm fallback an toàn, tuyệt đối không pha tạp nhiều font gây rối mắt hay lỗi dấu):
  - **Tiêu đề & Thơ/Trích dẫn (`--font-serif`):** `'Lora'` (cổ điển, nét văn chương mềm mại, hỗ trợ dấu tiếng Việt tuyệt đẹp).
  - **Nội dung & Điều khiển (`--font-sans`):** `'Be Vietnam Pro'` (thiết kế chuyên biệt cho tiếng Việt, cực kỳ rõ nét trên cả điện thoại và máy tính; riêng vùng đọc văn bản dài có thể bật `'Noto Serif'` / `'Lora'` đồng bộ).

### 2.4. Phân luồng Menu Trực quan theo Chương trình Ngữ văn Mới
- Thanh điều hướng phân chia trực quan theo:
  - **Khối lớp:** `Văn 10` · `Văn 11` · `Văn 12` (Chương trình GDPT mới)
  - **Chuyên đề:** `Soạn bài & Tác phẩm` · `Đọc hiểu & Bản đồ` · `Nghị luận văn học (Dàn ý & Viết bài)` · `Ôn tập Quiz`.

### 2.5. Chế độ Tập trung Đọc (Reading / Zen Mode) & Khối Trích dẫn (Blockquote)
- **Chế độ Tập trung Đọc (Reading Mode):** Thanh công cụ đọc gắn ngay đầu bài tác phẩm cho phép:
  1. Bật/tắt **Chế độ Tập trung** (thu gọn cột phụ, mở rộng trang giấy dó ở trung tâm).
  2. Bật/tắt nhanh **Sáng (Giấy dó) / Tối (Đọc đêm)**.
  3. Tăng/giảm cỡ chữ trực tiếp (`A-` / `A` / `A+`) và độ giãn dòng.
- **Thiết kế Khối Trích dẫn (`blockquote.literary-quote`):**
  - Đóng khung các đoạn thơ, câu văn đắt giá và nhận định lý luận văn học với **dấu ngoặc kép `“` cỡ lớn cách điệu mờ**, đường viền trái **đỏ đất `#8C2D19`**, nền trắng ngà vân giấy nhẹ và dòng ghi nguồn tác giả nghiêng tinh tế bên dưới.
