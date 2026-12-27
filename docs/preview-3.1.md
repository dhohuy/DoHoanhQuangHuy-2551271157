# VănFlow 3.1.0 · Thay đổi và kết quả kiểm thử

Phiên bản 3.1.0 tiếp nối v3.0.0 của dự án CSE122. Mở [trang chủ](../index.html) hoặc dùng máy chủ tĩnh. Dữ liệu thử đặt trong hồ sơ trình duyệt. Dùng cùng một địa chỉ gốc khi chuyển vai trò. Khi mở trên [GitHub Pages](https://dhohuy.github.io/DoHoanhQuangHuy-2551271157/), trình duyệt dùng kho dữ liệu riêng của địa chỉ đó.

Nếu máy chủ cục bộ đã dừng, có thể mở trực tiếp `index.html` sau khi giải nén. Để quay lại dữ liệu đã lưu ở địa chỉ HTTP, chạy `node scripts/preview.cjs` rồi mở [bản cục bộ](http://127.0.0.1:8310/) bằng cùng hồ sơ trình duyệt.

[Nhóm thực hiện](team-assignment.md) gồm Đỗ Hoành Quang Huy, Trương Quốc Nhật và Nguyễn Tường Thành Nam.

## Sáu thay đổi A–F và cách trình diễn

| Mục | Cách kiểm tra | Kết quả mong đợi |
| --- | --- | --- |
| A · Tự đánh giá | Nộp bài, lưu phiếu đủ 8 tiêu chí. Giáo viên yêu cầu sửa. Học sinh nộp lại rồi mở bước 7. | Có thể xem phiếu cũ trong lịch sử. Phiếu của lượt mới để trống. Chỉ khi lưu thành công phiếu mới, bước 7 mới hoàn tất. |
| B · Hàng đợi | Mở [tổng quan lớp](../pages/teacher-dashboard.html?class=12A1) rồi chọn bài chờ chấm. Bật hiển thị lịch sử ở bộ lọc tất cả trạng thái. | Với dữ liệu ban đầu, lớp 12A1 có 1 bài chờ chấm. Bài của tài khoản bị khóa chỉ để xem. Việc nộp trễ vẫn hiển thị sau khi có điểm. Đếm lại số từ khi đọc bài cũ, giữ nguyên văn bản. |
| C · Học liệu | Chọn [Có quiz và đề viết](../index.html?ready=1) rồi đối chiếu với bộ lọc trong phòng đọc. | Lớp 12A1 có 7 tác phẩm phù hợp, các lớp khác có 4 tác phẩm luyện chung. Mỗi tác phẩm này có 3 câu riêng, kèm gợi ý và giải thích. |
| D · Việc tiếp theo | Mở [trang học sinh](../pages/student-dashboard.html) rồi chọn **Xem 7 bước**. | Nút chính ưu tiên sửa bài, viết tiếp nháp rồi mới đến bước học đang dở. Tài khoản mẫu mở đúng đề Tây Tiến và nhận xét. |
| E · Chấm bài | Trong [phòng chấm](../pages/teacher-grading.html), thu gọn hàng đợi. Trên điện thoại, chọn một bài và chuyển giữa **Bài làm** và **Chấm điểm**. | Màn hình rộng đặt bài và tiêu chí cạnh nhau. Điểm nháp, nhận xét và vị trí đọc được giữ khi chuyển phần. Nếu có lượt mới, biểu mẫu cũ bị chặn lưu. |
| F · Quản trị | Sửa một tác phẩm hai lần rồi mở [Dữ liệu cập nhật gần đây](../pages/admin-dashboard.html) và lọc theo tác phẩm. | Một dòng hiển thị lần cập nhật cuối của tác phẩm. Tên tác giả thuộc phần chi tiết. Bộ lọc tác phẩm đã xuất bản khớp chỉ số tổng quan. |

Dùng hồ sơ trình duyệt riêng khi muốn thử từ dữ liệu mẫu ban đầu. Hai bài Tây Tiến mẫu đã được bổ sung nội dung cho đủ 150 từ. Kho đã có trên máy giữ nguyên bài viết cũ và được bổ sung các câu hỏi còn thiếu một lần.

## Những thay đổi trước đợt A–F

- **Đọc và phân tích** — Chọn ít nhất 6 ký tự trong văn bản, chọn Lưu trích dẫn hoặc Lưu và phân tích. Lựa chọn thứ hai thêm dẫn chứng vào phiếu hiện tại. Hoàn thành bước 3 vẫn cần lưu phiếu hợp lệ. Nháp phiếu mới và nháp chỉnh sửa được giữ tách biệt.
- **Dàn ý** — Mỗi tác phẩm và mỗi dàn ý đã lưu có vùng nháp riêng. Chuyển tác phẩm cập nhật địa chỉ và đặt lại lịch sử hoàn tác cho đúng bài. Nút Đặt lại giữ tác phẩm đang chọn. Khi gặp liên kết sai, trang mời người dùng chọn lại. Chuyển từ bản cũ, nháp ban đầu chỉ được di chuyển khi khớp đúng tác phẩm và dàn ý.
- **Hồ sơ** — Đổi họ tên giữ nguyên lớp. Mật khẩu hiện tại được đối chiếu qua hàm xác thực mô phỏng. Kiểm thử đổi mật khẩu dùng hồ sơ trình duyệt tạm.
- **Giáo viên** — Chọn bài trên điện thoại thu gọn hàng đợi. Đổi bài trả tiêu điểm về bài đang chọn. Nháp điểm và nhận xét theo giáo viên, lượt nộp và phiên thẻ trình duyệt. Đăng xuất hoặc đóng thẻ kết thúc phiên nháp chấm bài. Nếu có lượt nộp mới, hệ thống chặn việc ghi đè từ biểu mẫu cũ.
- **Quản trị** — Các thẻ chỉ số mở đúng danh sách, có lọc ngày và phân trang. Số lượt nộp không tính bản nháp hoặc bài lưu trữ. Số từ tối thiểu là số nguyên từ 50 đến 2.000. Khai báo trùng lớp được gộp lại.
- **Dữ liệu** — Đề Tây Tiến không còn dùng nhầm khung của Vợ chồng A Phủ. Kiểm tra dữ liệu bằng `node scripts/check-data.cjs`. Máy chủ tĩnh cục bộ tùy chọn chỉ lắng nghe tại 127.0.0.1, không yêu cầu cài thêm gói.

## Kiểm tra nhanh trước khi trình bày

| Mở với vai trò phù hợp | Thao tác và kết quả cần thấy |
| --- | --- |
| [Học sinh · Tây Tiến](../pages/student-writing.html?taskId=4) | Lưu nháp hai lần và tải lại. Vẫn sửa, nộp lại được dù đề đã đóng. Giáo viên xem được cả lượt mới và nhận xét cũ. |
| [Học sinh · Một người Hà Nội](../pages/student-writing.html?workId=50&step=self-review) | Khi chưa có đề, tên tác phẩm và URL được giữ nguyên. Không hiện điểm của tác phẩm khác. |
| [Học sinh · Quiz chưa có câu riêng](../pages/student-quiz.html?workId=50) | Học sinh chủ động chọn quiz tổng hợp. Lượt tổng hợp không hoàn tất bước 4 của tác phẩm. |
| [Học sinh · Vợ nhặt](../pages/student-writing.html?workId=3&step=self-review) | Chọn mức điểm, nhập nhận xét, quay lại bước 6 rồi mở lại bước 7. Tải lại trang vẫn có nháp riêng. Chỉ bản tự đánh giá lưu thành công mới cập nhật tiến độ. |
| [Học sinh · Phòng viết](../pages/student-writing.html?workId=3) | Chọn Tập trung để mở rộng ô viết. Nhấn Esc để quay lại. Kiểm tra số từ và hạn nộp trước khi gửi. |
| [Học sinh · Đọc](../pages/student-work-view.html?workId=3&tab=read) | Cuộn sâu, tải lại hai lần, chọn khôi phục. Mở bản đồ, thử các mắt xích và chuyển sang phân tích. |
| [Giáo viên · Chấm bài](../pages/teacher-grading.html) | Bài chờ chấm bắt đầu với điểm trống. Điền đủ tiêu chí theo bước 0,25. Chọn yêu cầu sửa cần kèm nhận xét. |
| [Quản trị viên · Cấu hình](../pages/admin-config.html) | Chọn ẩn một mục để xem số tác phẩm liên quan. Nhấn Esc để hủy. |

## Giao diện và dữ liệu

- Giao diện giữ bảng màu Nord và hai chế độ sáng, tối. Thanh hành trình thu gọn trên màn hẹp. Nút AI nằm ở góc dưới bên phải. Chọn nút để mở Trợ lý Ngữ văn, nhấn Esc hoặc nút thu nhỏ để quay lại trang.
- Các tab, menu, hộp thoại và vùng mở rộng có chuyển động ngắn. Khi người dùng chọn giảm chuyển động, giao diện bỏ hiệu ứng không cần thiết. Menu trả tiêu điểm về nút mở khi đóng.
- Đề 101–104 có nhãn Luyện chung. Hàng đợi chấm theo đề dùng phạm vi học sinh tương ứng. Việc ghi nháp bài sửa tách riêng khỏi lần nộp đã chấm.
- Sổ tay tiếp tục dùng Schema v3 và LearningArtifacts theo tài khoản. Nháp tự đánh giá có khóa riêng theo người học, tác phẩm, đề và lượt nộp. Kho cũ được bổ sung học liệu có kiểm tra trùng. Kho mã nguồn không chứa khóa Gemini.
- Bộ mẫu gồm 50 tác phẩm, 150 nút bản đồ, 36 câu hỏi cho 22 tác phẩm, 36 thẻ ghi nhớ và 7 đề mở. Có 28 tác phẩm chưa có quiz riêng và 15 tác phẩm chỉ có một câu. Quiz tổng hợp không cộng bước 4 cho từng tác phẩm.

## Phạm vi kiểm thử

| Nhóm | Kết quả trên máy cục bộ |
| --- | --- |
| Nâng cấp từ phiên bản trên GitHub | 8/8 kiểm tra đạt với hồ sơ tạm khi chuyển từ commit `405b509` sang 3.1.0. Nội dung bài viết và phiên đăng nhập được giữ lại. Nếu Sổ tay dùng chung cũ chưa có thông tin chủ sở hữu, học sinh đăng nhập đúng tài khoản rồi chọn **Nhập vào tài khoản này** trên trang tiến độ. |
| Sáu mục A–F | 40/40 kiểm tra đạt trên Edge, gồm đổi tài khoản, đổi đề, lịch sử 8 tiêu chí, dữ liệu cũ có câu hỏi trùng mã, lọc lớp, điều khiển bằng bàn phím và chấm bài 3.168 từ. |
| Nộp lại bài Chí Phèo | 12/12 kiểm tra đạt. Học sinh lưu phiếu, giáo viên yêu cầu sửa, học sinh bổ sung dẫn chứng, nộp lại và tự đánh giá lần hai. Tải lại vẫn còn cả hai phiếu và lượt cũ chỉ cho xem. Đã thử thêm các chiều rộng 1.024, 1.025, 1.100, 1.200 và 1.440 px. |
| Bộ kiểm thử bàn giao | 15 kịch bản và 40 lượt kiểm tra đáp ứng đạt, gồm hành trình Vợ nhặt từ 0/7 đến 7/7. |
| Trợ lý ở góc dưới bên phải | 45 lượt mở và đóng trên Edge, gồm 20 màn hình ở hai kích thước và 5 lượt bổ sung. 14 phép kiểm tra khác bao gồm trả lời cục bộ, phím Esc, giảm chuyển động, thu nhỏ khung nhìn khi nhập, cài đặt và giới hạn theo vai trò. |
| Kiểm tra bổ sung | 130/130 phép kiểm tra đạt. Có 59 phép kiểm tra từ lượt trước, 29 về hồ sơ và bài làm, 11 về đọc và trích dẫn, 13 về giáo viên, 18 về quản trị. Các nhóm kiểm tra gồm ba lỗi ưu tiên, nháp giữa các tài khoản, nộp đúng hạn và trễ hạn, dữ liệu cũ, bộ nhớ đầy, điều hướng, phân quyền, bàn phím và giảm chuyển động. |
| Bố cục | 20 màn hình chính và 6 trạng thái bổ sung × 4 kích thước × 2 chủ đề, tổng cộng 208 lượt. Không ghi nhận tràn ngang tài liệu, ảnh hỏng hoặc lỗi JavaScript trong các lượt đo. |
| Điều kiện chạy | Microsoft Edge không giao diện, hồ sơ tạm, chặn HTTPS bên ngoài để thử phông dự phòng. Các khung nhìn là 1366 × 768, 768 × 1024, 390 × 844 và 360 × 800. |
| Đường dẫn | Mở trang chủ và bản đồ từ đĩa và từ đường dẫn con mô phỏng. Đối chiếu nội dung 128 tệp tĩnh ở cả gốc HTTP và đường dẫn con. Thử URL sai ở cả hai vị trí. Kiểm tra các trạng thái rỗng, lỗi, tải chậm và bình thường. |
| Đối chiếu | Đã đối chiếu 172 tệp của bản bàn giao cục bộ với gói v3.0.0 trước khi phát hành. Bảng màu Nord trong css/tokens.css giữ nguyên. |

Kết quả áp dụng cho bản chạy tĩnh cục bộ. Chưa thử trên điện thoại thật, mọi trình duyệt, JSON Server, dịch vụ Gemini trực tuyến hoặc GitHub Pages đang chạy. Kiểm thử không bao phủ tất cả các tổ hợp thao tác cho 50 tác phẩm và không phải chứng nhận WCAG. Chỉ dùng dữ liệu mô phỏng khi đăng nhập.
