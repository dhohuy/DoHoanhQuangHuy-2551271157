# VănFlow 3.2.0, nghiệm thu bản cục bộ

Bản xem trước phát triển từ [mốc 3f842db](https://github.com/dhohuy/DoHoanhQuangHuy-2551271157/tree/3f842db). Khi kiểm tra không đăng nhập, kho công khai, trang commit và [GitHub Pages](https://dhohuy.github.io/DoHoanhQuangHuy-2551271157/) đều trả HTTP 200. Đây là kết quả kiểm thử trước khi phát hành 3.2.0. Kiểm tra phiên bản đang phục vụ tại [package.json trên Pages](https://dhohuy.github.io/DoHoanhQuangHuy-2551271157/package.json).

## Kết quả kiểm thử

Kiểm thử tự động chạy trên Edge trong hồ sơ tạm với dữ liệu mô phỏng mặc định. Không dùng tài khoản thật hay gọi Gemini. Các nhóm kiểm tra có phần trùng nhau nên không cộng thành tổng số ca độc lập.

| Hạng mục | Kết quả |
| --- | --- |
| Dữ liệu mẫu | Lệnh `node scripts/check-data.cjs` xác nhận 50 tác phẩm, 150 mắt xích, 150 câu hỏi, 10 đề viết trong đó 7 đề mở, 12 khung dàn ý. Mỗi tác phẩm có 3 câu trong kho mới. |
| Nâng cấp | Kiểm tra kho cũ có ghi chú, bài nộp và câu hỏi giáo viên trùng mã. Câu thêm nhận mã mới khi cần. Tải lại không nhân đôi dữ liệu. Không ép kho tùy biến về 150 câu. |
| Giao diện | [208 lượt đo](kiem-thu-giao-dien.csv) gồm 20 trang và 6 biến thể ở 360, 390, 768, 1366 px trong 2 chủ đề. Mỗi lượt có một H1 hiển thị, không thấy ảnh lỗi, tràn ngang toàn trang hoặc nút vượt mép phải ngoài vùng cuộn. |
| Sáu biến thể | Bản đồ, phân tích, tự đánh giá của Vợ nhặt và các màn hình trắc nghiệm, viết, tự đánh giá của Một người Hà Nội. Kiểm tra thêm trạng thái trống, tải chậm, lỗi và bình thường ở bảng học sinh. |
| Tên điều khiển | Kiểm tra cây trợ năng của Edge ở 390 và 1366 px trên 20 trang. 1.486 lượt xuất hiện của các loại nút, liên kết, trường nhập và lựa chọn được quét đều có tên. Kết quả chỉ áp dụng cho trạng thái đã mở, chưa đủ để chứng nhận WCAG. |
| Đọc và thao tác | Thử mục lục, lưu vị trí đọc, tải lại, lưu trích dẫn, chống trùng, khôi phục sau lỗi, Tab, Enter, Esc, trả tiêu điểm và giảm chuyển động. Kiểm tra thu hẹp vùng viết để mô phỏng bàn phím và khôi phục trợ lý. |
| Hành trình | Đạt 15 kịch bản hồi quy, 40 lượt kiểm tra bố cục bổ sung và không ghi nhận ngoại lệ trong bộ này. Vợ nhặt đi từ 0/7 đến 7/7 trên dữ liệu thử. Bài tổng hợp không tự hoàn tất trắc nghiệm riêng. Điểm dùng để so sánh ở bước 7 là điểm mô phỏng. |
| Chấm và nộp lại | 12 kiểm tra luồng học sinh và giáo viên đạt. Sau yêu cầu sửa, học sinh nộp lại, phiếu cũ vẫn nằm trong lịch sử, bước 7 chờ phiếu mới, lượt trước khóa chấm. Có thử cả trường hợp nộp mới trong lúc giáo viên đang mở bài cũ. |
| Quản trị và tài khoản | Đối chiếu số lượng theo bộ lọc, ngày không hợp lệ, phân trang và giới hạn từ. Đổi tài khoản để kiểm tra nháp học sinh, Sổ tay và nhận xét tạm của giáo viên. |
| Đường dẫn | Kiểm tra 128 tệp tĩnh ở gốc và 128 tệp dưới đường dẫn con mô phỏng Pages. Chín lượt kiểm tra điều hướng qua tệp trên đĩa, máy chủ và thư mục con đạt. Kiểm tra trang 404 và trường hợp sai vai trò. |

Lần chạy hồi quy đầu dừng sau 40 câu vì kịch bản cũ giới hạn vòng lặp. Đã thay giới hạn trong bộ thử bằng số câu đang hoạt động, chạy lại đầy đủ và xác nhận kết quả. Giới hạn này chỉ có trong mã kiểm thử.

## Kịch bản kiểm tra trực tiếp

1. Dùng một hồ sơ riêng, chạy `node scripts/preview.cjs 8310` và mở [trang chủ](http://127.0.0.1:8310/). Thử tìm Vợ nhặt bằng tài khoản khách. Đăng nhập nhanh bằng học sinh 12A1 theo [README](../README.md).
2. Kiểm tra trạng thái ban đầu. Nếu cần bắt đầu từ 0/7, dùng tài khoản thử mới chưa có kết quả. Đọc, xem bản đồ và phân tích, làm trắc nghiệm riêng, lưu dàn ý, viết và nộp. Đừng đánh dấu thay cho kết quả thực.
3. Đổi sang giáo viên 12A1 trong cùng hồ sơ. Trả bài với yêu cầu sửa và nhận xét ít nhất 10 ký tự. Đăng nhập lại học sinh, sửa và nộp lượt mới.
4. Kiểm tra lịch sử, chấm lượt mới nhất bằng giáo viên, trở lại học sinh để tự đánh giá và đối chiếu. Nếu chưa đủ bảy bước, mở hành trình để tìm hoạt động còn thiếu.
5. Chuyển sang quản trị, chọn số lượng tài khoản và đối chiếu với kết quả lọc. Kiểm tra lại Sổ tay khi đổi người dùng. Thực hiện [bài vấn đáp](bao-ve.md) và [diễn tập theo slide](dien-tap-32.md).

## Việc nhóm còn cần xác nhận trước khi nộp

- [ ] Thử trên điện thoại và máy tính bảng thật, chú ý bàn phím khi viết và vùng chạm nhỏ. Kiểm tra thêm với trình đọc màn hình.
- [ ] So văn bản OCR với sách, kiểm tra nội dung 114 câu mới và đáp án theo [bảng học liệu](hoc-lieu-32.md). Kiểm tra nguồn và quyền sử dụng tư liệu trước khi phát hành.
- [ ] Ghi phần việc từng người tự làm, gắn commit cá nhân và video OBS có thật.
- [x] Kiểm tra [bảng Trello công khai](https://trello.com/b/CqSurlXA) khi không đăng nhập.
- [ ] Nhập [bộ thiết kế](../design/README.md) và [slide](../design/bao-cao.pptx) vào công cụ nhóm dùng nếu cần chia sẻ trực tuyến. Rà lại phông chữ, ảnh và quyền xem sau khi nhập.
- [ ] Diễn tập đổi vai trong cùng hồ sơ. Xác nhận bản dùng để nộp. Xác nhận đúng phiên bản trên máy trình chiếu.

Mở từ đĩa có thể bị trình duyệt giới hạn lưu trữ giữa các tệp. Để trình diễn đổi vai, nên giữ nguyên địa chỉ máy chủ và hồ sơ. Không dùng dữ liệu cá nhân thật vì phân quyền đang mô phỏng phía trình duyệt.
