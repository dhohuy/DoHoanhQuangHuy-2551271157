# Phạm Vi MVP, Tiêu Chí Duyệt Đề & Chiến Lược Tối Đa Hóa Điểm Số (Mục 22 – 25)

## 1. Phạm Vi Sản Phẩm Tối Thiểu — MVP & Mở Rộng Có Chủ Đích (Mục 22)

### A. Nhóm BẮT BUỘC PHẢI CÓ (Cam kết đạt 100%)
- [ ] Đủ 4 vai trò (**Khách, Học sinh, Giáo viên, Quản trị viên**) và toàn bộ 16 màn hình bắt buộc + các trang dùng chung khép kín luồng (`login.html`, `profile.html`, `403.html`, `404.html`).
- [ ] Thanh điều hướng (Navigation) xuyên suốt theo vai trò; giao diện **Responsive** (Desktop, Tablet, Mobile).
- [ ] CRUD mô phỏng có ý nghĩa nghiệp vụ (áp dụng xóa mềm *Lưu trữ / Đóng / Hủy / Vô hiệu hóa*); đầy đủ **Tìm kiếm (Search) · Lọc (Filter) · Kiểm tra biểu mẫu (Form Validation)**.
- [ ] Dữ liệu qua Mock API (`db.json` — `JSON Server` + đồng bộ `LocalStorage`).
- [ ] Đủ **cả 4 cách truyền đạt kiến thức trực quan** của Mục 11 *(vượt ngưỡng tối thiểu 3 cách)*:
  1. Bản đồ tác phẩm & nhân vật tương tác SVG (`student-work-view.html`)
  2. Lập dàn ý từng bước & kéo thả luận điểm (`student-outline.html`)
  3. Quiz ôn tập kèm gợi ý & liên hệ tác phẩm (`student-quiz.html`)
  4. Chấm & phản hồi theo nhóm tiêu chí Rubric (`teacher-grading.html`)
- [ ] Minh chứng đầy đủ Trello/Notion + Git (`main`/`dev`/`feature/...` + PR) + Video OBS cho từng màn hình + năng lực **"làm lại được"**.

### B. Nhóm NÊN CÓ (Cam kết tích hợp 100% để bứt phá điểm tối đa)
- [ ] **Biểu đồ & Bảng điều khiển trực quan** (vẽ bằng CSS/SVG thuần dễ giải thích trên cả 3 Dashboard: Học sinh, Giáo viên, Admin).
- [ ] **Thông báo nổi (Toast Notifications)** phản hồi tức thì mọi thao tác CRUD/nộp bài/chấm điểm.
- [ ] **Trạng thái Rỗng / Đang tải / Lỗi** đầy đủ, có nút hành động khắc phục trực tiếp.
- [ ] **Component & Design Tokens dùng lại** (`:root` CSS Variables trong `css/style.css` + hàm tiện ích chung trong `js/main.js`).
- [ ] **Chế độ Tối / Sáng (Dark / Light Mode)** chuyển đổi mượt mà trên thanh Header, lưu tùy chọn vào `localStorage`.

### C. Nhóm CÓ THÌ TỐT (Chọn lọc tinh gọn, không gây phức tạp code)
- [ ] **Cá nhân hóa trải nghiệm đọc:** Nút điều chỉnh cỡ chữ văn bản (*Nhỏ / Vừa / Lớn*) khi học sinh đọc tác phẩm dài ở `student-work-view.html`.
- [ ] **Hoạt ảnh vi mô (Micro-animations):** Chuyển tiếp mượt mà khi mở thẻ nhân vật, kéo thanh điểm và hiện Toast (tôn trọng `prefers-reduced-motion`).
- *Lưu ý:* Phần AI nâng cao (Mục 12) đã lưu sẵn bản mẫu riêng, tạm không gộp vào luồng chính để giữ mã nguồn gọn sạch 100% cho phần bảo vệ.

---

## 2. Chuỗi Truy Vết Duyệt Đề 13 Mắt Xích (Mục 23)

Mỗi tính năng trong dự án đều đảm bảo truy vết liền mạch không đứt gãy qua đúng 13 mắt xích giảng viên kiểm tra:

```text
Ngữ cảnh (Mục 03)
  → Vấn đề P1–P4 (Mục 04)
    → Mục tiêu O1–O7 (Mục 05)
      → Vai trò (Mục 06)
        → Màn hình trong bảng kiểm kê (Mục 08–09)
          → Bản mô phỏng Figma/Canva (Mục 19)
            → Mã công việc TASK-XX trên Trello/Notion (Mục 17)
              → Nhánh Git feature/TASK-XX-... (Mục 16)
                → Conventional Commit (Mục 16)
                  → Pull Request vào nhánh dev (Mục 16)
                    → Video OBS giảng giải HoVaTen-XX-*.mp4 (Mục 18)
                      → Thao tác sửa & làm lại trực tiếp (Mục 18)
                        → Sản phẩm hoàn chỉnh
```

---

## 3. Phân Tích Thang Điểm & Chiến Lược Đạt Điểm Cao Nhất (Mục 24)

| Tiêu chí chấm điểm | Trọng số | Chiến lược thực thi trong VănFlow |
| :--- | :-: | :--- |
| **1. Tính đầy đủ nghiệp vụ + Chất lượng Frontend** | **30%** | Xây dựng trọn vẹn 4 vai trò liên thông dữ liệu thật trên `db.json` (GV tạo đề/tác phẩm → HS thấy ngay để làm bài → GV chấm → HS thấy điểm & biểu đồ cập nhật; Admin duyệt GV mới). Tích hợp trọn bộ mục *Nên có* (Dark/Light mode, Toast, Biểu đồ, 10 trạng thái, Responsive chuẩn). |
| **2. Cách truyền đạt kiến thức trực quan (Mục 11)** | **25%** | Đầu tư chiều sâu sư phạm môn Ngữ văn vào 4 màn hình trọng tâm (`student-work-view`, `student-outline`, `student-quiz`, `teacher-grading`) để giảng viên thấy rõ sự khác biệt so với một web CRUD bảng biểu thông thường. |
| **3. Video OBS giảng giải + Khả năng làm lại khi bảo vệ** | **30%** | Viết Vanilla HTML/CSS/JS cấu trúc đồng nhất ở mọi trang, chú thích tiếng Việt rõ từng đoạn, không dùng thư viện "hộp đen". Đóng gói kèm cẩm nang giải thích + bài tập sửa 5 phút riêng cho Đỗ Hoành Quang Huy, Trương Quốc Nhật và Nguyễn Tường Thành Nam. |
| **4. Git/GitHub + Trello + AI Usage Disclosure** | **15%** | Giữ trọn 15% điểm quy trình nhờ hệ thống nhánh `main`/`dev`/`feature`, lịch sử Conventional Commits sạch từ đầu, PR template, bảng 24 Task sẵn sàng và `docs/ai-usage-report.md` minh bạch đủ 8 mục. |

---

## 4. Chuẩn Đầu Ra Mong Đợi (Mục 25)

Sau khi hoàn thành Bài tập lớn **VănFlow**, mỗi thành viên trong nhóm chứng minh được trọn vẹn 11 năng lực đầu ra của học phần `CSE122`:
1. Phân tích bài toán thực tế và phát biểu vấn đề rõ ràng (`P1`–`P4`).
2. Phân rã hệ thống thành các vai trò liên thông và danh mục màn hình chuẩn xác (`O1`–`O2`).
3. Thiết kế UI/UX tiền khởi tạo trên Figma/Canva (Sitemap, Wireframe, Component Guide, trạng thái biên).
4. Hiện thực hóa bằng **HTML5 ngữ nghĩa (Semantic HTML)**.
5. Xây dựng giao diện thẩm mỹ bằng **CSS chuẩn mực + Responsive đa thiết bị** (kèm chế độ Sáng/Tối).
6. Lập trình **JavaScript xử lý DOM, sự kiện và kiểm tra hợp lệ biểu mẫu (Form Validation)**.
7. Tổ chức và giao tiếp dữ liệu qua **JSON / Mock API** (`db.json`, CRUD & xóa mềm `Archive`).
8. **Sáng tạo cách truyền đạt kiến thức môn Ngữ văn** trực quan, sinh động (Bản đồ SVG, Dàn ý từng bước, Quiz có gợi ý, Rubric tiêu chí).
9. Sử dụng **Git/GitHub** đúng quy trình nhánh, Pull Request và Conventional Commits.
10. Phối hợp làm việc nhóm hiệu quả giữa Đỗ Hoành Quang Huy, Trương Quốc Nhật và Nguyễn Tường Thành Nam.
11. **Giảng giải mạch lạc và tự tay làm lại được sản phẩm** trên Video OBS cũng như khi vấn đáp trực tiếp.

