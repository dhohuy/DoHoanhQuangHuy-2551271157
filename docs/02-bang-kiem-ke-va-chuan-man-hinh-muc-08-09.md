# Nguyên Tắc Phạm Vi & Bảng Kiểm Kê Màn Hình — VănFlow (`CSE122`)

> [!IMPORTANT]
> **Nguyên tắc tối thượng:** *"3 giao diện/vai trò" chỉ là ngưỡng tối thiểu chống làm ít, KHÔNG phải mục tiêu.* Phải xây dựng **toàn bộ màn hình cần thiết** để nghiệp vụ chạy thông suốt từ đầu đến cuối (**Độ đầy đủ của nghiệp vụ > Số lượng giao diện**).

---

## 1. Bảng Kiểm Kê 16 Màn Hình Nền Tảng Bắt Buộc (Đã đối chiếu Mục 08 ✅)

> [!NOTE]
> Mục 08 xác nhận đúng 16 tệp: **Khách 3 · Học sinh 5 · Giáo viên 5 · Quản trị viên 3**. Chức năng chính theo đề được bổ sung chi tiết: trang chủ phải có **thể loại**; khám phá tác phẩm phải là bản đồ **tương tác**; lập dàn ý phải đi **theo bước**.

| STT | Vai trò | Mục tiêu | Nhiệm vụ / Chức năng chính | Màn hình | Tệp chuẩn | CRUD / Trạng thái | Phụ trách gợi ý |
| :-: | :--- | :--- | :--- | :--- | :--- | :---: | :---: |
| 1 | **Khách** | Giới thiệu khóa Ngữ văn | Giới thiệu khóa Ngữ văn, **thể loại**, tác phẩm nổi bật | Trang chủ Khách | `index.html` | `R` | Đỗ Hoành Quang Huy |
| 2 | **Khách** | Xem thử nội dung học liệu | Đọc thử một tác phẩm + bản đồ nhân vật mẫu | Preview tác phẩm mẫu | `visitor-preview.html` | `R` | Đỗ Hoành Quang Huy |
| 3 | **Khách** | Đăng ký tài khoản | Tạo tài khoản học sinh/giáo viên | Đăng ký | `register.html` | `C` | Đỗ Hoành Quang Huy |
| 4 | **Học sinh** | Nắm tiến độ học tập | Xem tác phẩm đã đọc, bài viết, điểm | Dashboard | `student-dashboard.html` | `R` | Đỗ Hoành Quang Huy |
| 5 | **Học sinh** | Đọc & phân tích tác phẩm | Đọc văn bản, xem bản đồ nhân vật/sự kiện **tương tác** | Khám phá tác phẩm | `student-work-view.html` | `R` | Đỗ Hoành Quang Huy |
| 6 | **Học sinh** | Lập dàn ý bài văn | Xây dàn ý các luận điểm/luận cứ **theo bước**, sắp xếp trực quan | Lập dàn ý | `student-outline.html` | `C/R/U` | Đỗ Hoành Quang Huy |
| 7 | **Học sinh** | Làm bài viết & nộp | Viết bài theo đề, nộp, xem điểm/phản hồi | Làm bài viết | `student-writing.html` | `C/R` | Đỗ Hoành Quang Huy |
| 8 | **Học sinh** | Ôn tập tác phẩm | Trả lời câu hỏi đố nhanh & xem gợi ý | Quiz ôn tập | `student-quiz.html` | `C/R` | Đỗ Hoành Quang Huy |
| 9 | **Giáo viên** | Tổng quan lớp học | Xem danh sách HS, điểm viết, hoạt động | Dashboard GV | `teacher-dashboard.html` | `R` | Trương Quốc Nhật |
| 10 | **Giáo viên** | Dựng tác phẩm & bản đồ | Nhập văn bản, xây bản đồ nhân vật/sự kiện | Quản lý tác phẩm | `teacher-work-manage.html` | `C/R/U/D` | Trương Quốc Nhật |
| 11 | **Giáo viên** | Dựng gợi ý dàn ý | Tạo đề + khung dàn ý gợi ý cho bài văn | Quản lý dàn ý | `teacher-outline-build.html` | `C/R/U/D` | Trương Quốc Nhật |
| 12 | **Giáo viên** | Giao & theo dõi bài viết | Giao đề, hạn nộp, xem trạng thái nộp | Giao bài viết | `teacher-assignment.html` | `C/R/U` | Trương Quốc Nhật |
| 13 | **Giáo viên** | Chấm & phản hồi | Chấm bài viết, để nhận xét, ghi điểm | Chấm bài viết | `teacher-grading.html` | `R/U` | Trương Quốc Nhật |
| 14 | **Quản trị viên** | Quản trị hệ thống | Xem người dùng, tác phẩm, hoạt động | Dashboard Admin | `admin-dashboard.html` | `R` | Nguyễn Tường Thành Nam |
| 15 | **Quản trị viên** | Quản lý tài khoản | Tạo/vô hiệu hóa tài khoản, gán vai trò, lớp | Quản lý tài khoản | `admin-user-management.html` | `C/R/U/D` | Nguyễn Tường Thành Nam |
| 16 | **Quản trị viên** | Cấu hình & chủ đề | Quản lý thể loại, chủ đề chương trình | Cấu hình | `admin-config.html` | `C/R/U` | Nguyễn Tường Thành Nam |

## 2. Nhóm Màn Hình Dùng Chung (Bổ sung để khép kín 100% luồng nghiệp vụ)

Các tệp dùng chung cần xem xét đưa vào bảng kiểm kê chính thức (đặc biệt giúp khép kín luồng xác thực, phân quyền và cân bằng khối lượng công việc cho **Nguyễn Tường Thành Nam**):
- **Xác thực:** `login.html` *(bắt buộc để đăng nhập 4 vai trò)*, `forgot-password.html` *(khôi phục mật khẩu)* — cùng `index.html`, `register.html` đã có ở bảng trên.
- **Tài khoản & Hệ thống:** `profile.html` *(hồ sơ cá nhân)*, `settings.html` *(cài đặt giao diện/đọc)*, `notifications.html` *(thông báo giao bài/chấm bài xuyên vai trò)*.
- **Bảo vệ phân quyền & Điều hướng lỗi:** `403.html` *(chặn truy cập trái vai trò)*, `404.html` *(không tìm thấy trang/tác phẩm)*.

---

## 2b. Chuẩn Chi Tiết Cho TỪNG Giao Diện (Mục 09 ✅)

### 9 chuẩn bắt buộc mỗi màn hình
1. Tệp HTML **đúng tên** như bảng kiểm kê
2. **Điều hướng nhất quán** (header/sidebar chung theo vai trò, đánh dấu trang hiện tại)
3. **Nội dung chính** rõ loại: card / list / table / form / dashboard / mô phỏng học liệu
4. Trạng thái **tải / rỗng / lỗi**
5. **Responsive**
6. **Tương tác JS có ý nghĩa** (phục vụ nghiệp vụ, không trang trí)
7. **Kiểm tra hợp lệ** (validation)
8. Dữ liệu **mock API**
9. *(Nếu có AI)* Luồng **Nhập → Xử lý → Kết quả → Giải thích → Người dùng kiểm soát**

### Quy tắc CRUD
`C` = Tạo · `R` = Đọc · `U` = Sửa · `D` = Xóa. **Với dữ liệu nghiệp vụ, thay Xóa bằng Hủy / Lưu trữ / Vô hiệu hóa / Đóng** khi hợp lý (để không mất lịch sử bài nộp, điểm, tham chiếu).

### Vòng đời trạng thái các thực thể nghiệp vụ

| Thực thể | Trạng thái | Thay cho "Xóa" |
| :--- | :--- | :--- |
| Tác phẩm | `Nháp` → `Đã xuất bản` → `Lưu trữ` | **Lưu trữ** (đang được HS/quiz tham chiếu) |
| Khung dàn ý gợi ý (GV) | `Nháp` → `Đã công bố` → `Lưu trữ` | Xóa thật khi còn Nháp · **Lưu trữ** khi đã công bố |
| Đề bài viết | `Đang mở` → `Đã đóng` · `Đã hủy` | **Đóng** (hết nhận bài) / **Hủy** (giao nhầm) |
| Bài nộp (HS) | `Nháp` → `Chờ chấm` → `Đã chấm` · `Yêu cầu viết lại` · `Quá hạn` | Không xóa |
| Dàn ý (HS) | `Nháp` → `Hoàn thành` | Không xóa (CRUD = C/R/U) |
| Tài khoản | HS: `Hoạt động` · `Vô hiệu hóa` — GV: `Chờ duyệt` → `Hoạt động` / `Bị từ chối` · `Vô hiệu hóa` ✅ | **Vô hiệu hóa** (giữ lịch sử) |
| Thể loại / Chủ đề | `Hiển thị` · `Ẩn` | **Ẩn** |

### Bảng chuẩn chi tiết 16 màn hình

| # | Tệp | Nội dung chính | Tương tác JS có ý nghĩa | Validation | Trạng thái cần thể hiện |
| :-: | :--- | :--- | :--- | :--- | :--- |
| 1 | `index.html` | Card thể loại + card tác phẩm nổi bật | Lọc tác phẩm theo tab thể loại, tìm kiếm | Từ khóa trim, ≥ 2 ký tự | Tải · Rỗng · Lỗi |
| 2 | `visitor-preview.html` | Mô phỏng học liệu (trích đoạn + bản đồ NV mẫu) | Bấm nút nhân vật → xem chi tiết; bấm tính năng cá nhân → mời đăng ký | — | Tải · Lỗi (không tìm thấy tác phẩm) |
| 3 | `register.html` | Form | Chọn vai trò → hiện trường riêng (Lớp cho HS lấy từ `settings.classes` / Trường-tổ cho GV); hiện/ẩn mật khẩu | Email đúng định dạng & chưa tồn tại, mật khẩu ≥ 8, khớp xác nhận | Thành công · Lỗi · Vô hiệu hóa nút khi đang gửi · **GV: Chờ duyệt** |
| 4 | `student-dashboard.html` | Dashboard (thẻ thống kê + bài cần làm + điểm gần đây) | Tính % tiến độ, lọc bài viết theo trạng thái | — | Tải · Rỗng ("chưa có bài") |
| 5 | `student-work-view.html` | Mô phỏng học liệu | Sơ đồ nhân vật/sự kiện tương tác (DOM + SVG), tab Văn bản / Bản đồ / Dòng sự kiện, tìm & lọc tác phẩm | — | Tải · Rỗng · Lỗi |
| 6 | `student-outline.html` | Form theo bước + cây dàn ý | Stepper Mở bài → Luận điểm → Luận cứ/Dẫn chứng → Kết bài; thêm/xóa/sắp xếp luận điểm; xem khung gợi ý GV; tự lưu nháp | Không để trống, mỗi luận điểm ≥ 1 luận cứ, giới hạn ký tự | Nháp · Hoàn thành · Thành công/Lỗi khi lưu |
| 7 | `student-writing.html` | Form soạn bài + list đề | Đếm số từ, lưu nháp, đếm ngược hạn nộp, xác nhận trước khi nộp, xem điểm/phản hồi | Số từ tối thiểu; quá hạn → khóa nút nộp | Nháp · Chờ chấm · Đã chấm · Yêu cầu viết lại · Quá hạn |
| 8 | `student-quiz.html` | Form trắc nghiệm | Chấm tức thì, hiện giải thích & gợi ý, đồng hồ, lưu lịch sử lượt làm | Cảnh báo câu chưa trả lời trước khi nộp | Tải · Rỗng · Hoàn thành |
| 9 | `teacher-dashboard.html` | Dashboard + table | Lọc theo lớp, sắp xếp điểm, nổi bật bài chờ chấm | — | Tải · Rỗng |
| 10 | `teacher-work-manage.html` | Table + form + trình dựng bản đồ | Thêm/sửa nút nhân vật & quan hệ, xem trước bản đồ, tìm/lọc | Tiêu đề, tác giả, thể loại bắt buộc; không trùng tên NV; quan hệ không trỏ về chính nó | Nháp · Đã xuất bản · Lưu trữ |
| 11 | `teacher-outline-build.html` | Form cây nhiều cấp + list | Dựng khung gợi ý nhiều cấp, nhân bản khung | Đề bắt buộc, ≥ 1 luận điểm | Nháp · Đã công bố · Lưu trữ |
| 12 | `teacher-assignment.html` | Table + form | Chọn lớp & khung dàn ý, chọn hạn nộp, thống kê đã nộp/chưa nộp | Hạn nộp > hiện tại, chọn ≥ 1 lớp | Đang mở · Đã đóng · Đã hủy |
| 13 | `teacher-grading.html` | List bài nộp + panel chấm | Rubric tự cộng điểm, nhận xét theo đoạn, lọc "chờ chấm" | Điểm 0–10 (bước 0.25); bắt buộc nhận xét khi yêu cầu viết lại | Chờ chấm · Đã chấm · Yêu cầu viết lại |
| 14 | `admin-dashboard.html` | Dashboard | Thống kê, biểu đồ CSS/SVG thuần, dữ liệu cập nhật gần đây lọc theo ngày | Khoảng ngày hợp lệ | Tải · Rỗng · Lỗi |
| 15 | `admin-user-management.html` | Table + modal | Tìm/lọc theo vai trò-trạng thái, tạo/sửa, gán lớp, **duyệt / từ chối GV** (từ chối bắt buộc ghi lý do) | Email duy nhất, vai trò bắt buộc; không tự vô hiệu hóa chính mình | Hoạt động · Vô hiệu hóa · **Chờ duyệt · Bị từ chối** |
| 16 | `admin-config.html` | List/table + form | Thêm/sửa **thể loại (`genres`) & chủ đề (`topics`)**, sắp xếp thứ tự; sửa **cấu hình (`settings`)**: năm học, danh sách lớp, số từ tối thiểu mặc định | Tên không trùng, không rỗng; số từ > 0 | Hiển thị · Ẩn |

---

## 3. Bao Phủ 10 Trạng Thái Bắt Buộc

Mọi màn hình trong hệ thống phải xử lý đầy đủ các trạng thái hợp lý thay vì chỉ dựng trường hợp lý tưởng:
1. **Trạng thái hệ thống / Tương tác (5):** `Đang tải` (Loading) · `Rỗng` (Empty) · `Thành công` (Success) · `Lỗi` (Error) · `Vô hiệu hóa` (Disabled).
2. **Trạng thái vòng đời nghiệp vụ (5):** `Đang chờ` (Pending) · `Bị từ chối` (Rejected) · `Hoàn thành` (Completed) · `Đã hủy` (Cancelled) · `Lưu trữ` (Archived).

---

## 4. Định Nghĩa Hoàn Thành Mỗi Màn Hình (11 Tiêu Chí DoD) & Lát Cắt Dọc

```mermaid
flowchart LR
    A["Bản mô phỏng<br/>(Figma/Canva)"] --> B["HTML<br/>ngữ nghĩa"]
    B --> C["CSS +<br/>Responsive"]
    C --> D["Tương tác JS +<br/>Validation"]
    D --> E["Dữ liệu Mock API +<br/>Trạng thái Rỗng/Tải/Lỗi"]
    E --> F["Nhánh Git -> Commit<br/>-> PR merge dev"]
    F --> G["Video OBS giảng giải<br/>('Làm lại được')"]
```

Checklist bắt buộc cho **mỗi màn hình**:
- [ ] Bản mô phỏng Figma/Canva
- [ ] HTML ngữ nghĩa
- [ ] CSS hoàn chỉnh + Responsive
- [ ] Tương tác JavaScript
- [ ] Kiểm tra hợp lệ biểu mẫu (Form Validation)
- [ ] Dữ liệu mock API / JSON
- [ ] Trạng thái rỗng + tải/lỗi khi hợp lý
- [ ] Khả năng tiếp cận cơ bản (Accessibility)
- [ ] PR đã review, merge vào nhánh `dev`
- [ ] Video OBS giảng giải + chứng minh **"làm lại được"**
- [ ] `README.md` / bảng kiểm kê cập nhật

---

## 5. Quy Tắc AI Khi Thất Bại & Chiến Lược Bảo Vệ Sửa Nhanh 5–10 Phút

> [!TIP]
> **Thiết kế code sẵn sàng cho bài test sửa trực tiếp 5–10 phút của giảng viên:**
> - **Thêm filter:** Viết hàm `filterItems(items, criteria)` tách rời, chỉ cần thêm 1 thẻ `<select>` + 1 dòng điều kiện lọc.
> - **Đổi Table $\leftrightarrow$ Card:** Tách hàm `renderRow(item)` và `renderCard(item)` độc lập trên cùng mảng dữ liệu.
> - **Thêm field + validation:** Gom quy tắc kiểm tra vào hàm `validateForm(data)` tường minh, dễ đọc và thêm trường mới trong 2 phút.
> - **Xử lý API rỗng:** Dựng sẵn component `renderEmptyState(container, message, actionBtn)` dùng chung toàn dự án.
> - **Đổi Responsive:** Quy hoạch rõ `@media (max-width: 1024px)` và `@media (max-width: 768px)` ở cuối mỗi tệp CSS.
> - **Thêm trạng thái mới:** Quản lý tập trung qua đối tượng `STATUS_CONFIG` và bộ class `.badge--*`.

- **Trải nghiệm khi AI thất bại (nếu triển khai AI nâng cao):** Bắt buộc thiết kế đủ 3 tình huống biên (*Không đủ dữ liệu*, *Không chắc chắn*, *Lỗi xử lý*) kèm đủ 5 hành động cứu hộ cho người dùng: **`Chỉnh sửa` · `Thử lại` · `Bỏ qua` · `Báo cáo` · `Dùng thủ công`**.
