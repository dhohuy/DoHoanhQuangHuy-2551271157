# VănFlow 3.2.1 · Kết quả kiểm thử cục bộ

**Phạm vi** · Kiểm tra trước khi phát hành, dựa trên [442a6f4](https://github.com/dhohuy/DoHoanhQuangHuy-2551271157/tree/442a6f4). Chạy trên Edge với hồ sơ riêng và kho mẫu localStorage. Xem [lịch sử triển khai GitHub Pages](https://github.com/dhohuy/DoHoanhQuangHuy-2551271157/actions/workflows/pages.yml).

[Mở trang chủ](../index.html) · [Tài khoản mẫu](../README.md) · [Kết quả từng màn hình](kiem-thu-giao-dien-321.csv) · [Bảng học liệu](hoc-lieu-32.md) · [Tra cứu mã khi vấn đáp](bao-ve.md)

## Lỗi ưu tiên và cách kiểm chứng

### Kiểm tra bản lưu cuối 3.2.1

- Đối chiếu [ba nguồn dữ liệu gốc](05-du-lieu-gia-lap-api-muc-13.md) và chạy `node scripts/check-data.cjs`. Kho gốc có 106 bản ghi, kho SGK có 482. Không có mã trùng hoặc liên kết thiếu trong các trường đã kiểm tra.
- Mở và lưu nguyên trạng 50 tác phẩm trong hồ sơ thử. Dữ liệu giữ nguyên. Sửa riêng phần tóm tắt của bốn tác phẩm và so sánh từng trường. Biểu mẫu từ chối lưu nếu bản ghi đã thay đổi ở phiên khác.
- Kiểm tra chủ đề đang sử dụng, đường nối bản đồ, điểm khi nộp lại và bản ghi cũ đã sửa. Mô phỏng trùng mã chủ đề và hết dung lượng lưu trữ. Kho 3.2.1 mẫu chưa tùy chỉnh sau nâng cấp có nội dung trùng khớp với kho mới.

### Những thay đổi trước đó

| Tình huống | Thay đổi | Kết quả quan sát |
| --- | --- | --- |
| Ngân hàng Quiz hiển thị đề viết. Mã đề có thể trùng mã câu của tác phẩm khác. | Nhận đúng thứ tự kết quả trong [loadAll](../js/modules/teacher-work-manage.js). Đọc lại câu, tác phẩm và trạng thái trước khi sửa hoặc lưu trữ. | Kho mới có 150 câu. Kho nâng cấp có thêm câu riêng của giáo viên giữ đủ 151 câu. Đối chiếu cả 50 tác phẩm. Thử lưu trữ sai tác phẩm hoặc đổi tác phẩm khi hộp thoại đang mở đều bị chặn. |
| Số bài đã nộp khác nhau giữa Hồ sơ và Tiến độ | Dùng cùng quy tắc xét lượt hiện tại của mỗi đề. Tách bài nháp và bài cần sửa. | Tài khoản học sinh mẫu có 2 bài đã nộp, 1 bản nháp và 1 bài cần sửa. |
| Học sinh mở tác phẩm chưa có đề | Giải thích lý do và dẫn đến bộ lọc **Có quiz và đề viết**. Tách thời gian tự luyện khỏi số từ bắt buộc. | Lớp 12A1 có 10 tác phẩm phù hợp. Lớp khác có 7 đề luyện chung trong dữ liệu mẫu. |
| Khó mở thẻ cuối ở màn hình hẹp, nút AI có thể che vùng nhập | Cho thẻ quản lý xuống hàng. Ẩn nút trợ lý khi nhập trên trang và trả lại tiêu điểm sau khi đóng trò chuyện. | Thử thẻ ở 360, 390 và 680 px. Thu vùng nhìn xuống 390 × 468 px khi nhập. Phím Esc đưa tiêu điểm về nút AI. |
| Học liệu còn ít ở một số tác phẩm | Bổ sung 4 nút bản đồ, 3 đề luyện chung, phân mức 36 câu cũ và biên tập 105 lựa chọn gây nhiễu. | Bản đồ Bình Ngô đại cáo và Tấm Cám có 3 nút mỗi bản đồ. Các đường nối không đi qua nút thứ ba. Mở bản đồ chưa làm hoàn thành bước học. |

## Kiểm thử trên trình duyệt

| Nhóm | Kết quả |
| --- | --- |
| Quản lý câu hỏi với kho mới | 18/18 phép kiểm tra đạt. Thêm, sửa và lưu trữ câu thử ở Tây Tiến. Học sinh thấy đúng thay đổi. Chí Phèo vẫn đủ 3 câu. |
| Quản lý câu hỏi với kho nâng cấp | 23/23 đạt. Tạo trước một câu ở Bình Ngô đại cáo trên 3.2.0 rồi dùng lại cùng kho khi chạy 3.2.1. Đối chiếu danh sách, mã câu, số nút và đề mở với dữ liệu thực từng tác phẩm. |
| Nâng cấp kho tùy chỉnh | Từ 3.2.0 đạt 22/22, từ 3.1 đạt 9/9. Kiểm tra trùng mã, bản sửa, bản lưu trữ, ghi chú, bài viết, lịch sử làm bài và tách tài khoản. Tải lại không nhân đôi dữ liệu. |
| Các thay đổi 3.2.1 | 30/30 đạt, gồm phiên bản tệp, phân mức, ba đề mới, hồ sơ, bộ lọc, bản đồ, tiêu điểm và bố cục hẹp. |
| Trang chủ trên di động | 32/32 kiểm tra đạt. Thử 9 chiều rộng từ 320 đến 768 px ở cả hai chủ đề, kiểm tra chữ trong bộ lọc, ảnh bìa, thẻ ôn thi và nút AI. Mở tranh, đổi vai và kiểm tra lại ở 1366 px. |
| Kiểm tra hồi quy | Bộ thao tác chung đạt 59/59. Đã chạy lại 15 kịch bản hành trình và 40 lượt kiểm tra đáp ứng trên 7 chiều rộng. Các nhóm có phần trùng nhau. |
| Hiển thị | 20 màn hình và 6 trạng thái bổ sung × 2 chủ đề × 4 chiều rộng 360, 390, 768 và 1366 px. Trong 208 lượt, mỗi lượt có một H1, không ghi nhận ảnh hỏng, tràn ngang toàn trang hay điều khiển vượt mép phải ngoài vùng cuộn riêng. |
| Khả năng tiếp cận | Kiểm tra cây trợ năng ở 390 và 1366 px. Trong 1.510 lượt xuất hiện của các điều khiển đã xét, không thấy mục thiếu tên truy cập. Cần thử thêm với trình đọc màn hình. |
| Môi trường | Mở trực tiếp từ đĩa, máy chủ gốc và tiền tố đường dẫn Pages giả lập. Thử dữ liệu rỗng, lỗi, chậm, bình thường và liên kết 404. |

## Diễn tập nhanh trong một hồ sơ riêng

1. Chạy `node scripts/check-data.cjs` rồi `node scripts/preview.cjs 8321` ở thư mục dự án. Mở [bản thử](http://127.0.0.1:8321/) hoặc [đường dẫn con](http://127.0.0.1:8321/DoHoanhQuangHuy-2551271157/). Giữ nguyên địa chỉ và hồ sơ khi đổi vai. Dùng dữ liệu mẫu để tránh tác động đến bài đã lưu.
2. **Khách** đọc thử một tác phẩm và mở trợ lý cục bộ. **Học sinh** chọn Vợ nhặt, đi qua đọc, bản đồ, phân tích, quiz, dàn ý, viết và tự đánh giá. Kiểm tra tiến độ dựa trên hoạt động thật.
3. **Giáo viên** mở bài vừa nộp, yêu cầu sửa. Học sinh sửa, nộp lại, tự đánh giá lượt mới rồi kiểm tra lịch sử. Giáo viên đối chiếu danh sách chờ chấm.
4. Trong **Ngân hàng Quiz**, chọn Tây Tiến, thêm một câu có dấu hiệu nhận biết riêng rồi sửa. Đổi sang học sinh kiểm tra 4 câu. Quay lại giáo viên, chỉ lưu trữ câu thử vừa thêm. Cả Tây Tiến và Chí Phèo phải còn 3 câu trên kho mới.
5. **Quản trị viên** thử duyệt giáo viên mẫu. Đổi lại học sinh và mở trang quản trị để kiểm tra 403. Dùng bàn phím mở, đóng hộp thoại và thử chuyển chủ đề.

## Phạm vi còn lại trước khi nộp

- Màn hình nhỏ được mô phỏng trên Edge. Cần thử bàn phím ảo và nút lưu trên điện thoại thật. Chưa gọi Gemini bằng khóa thật. Khách và học sinh tiếp tục dùng trợ lý cục bộ.
- Kho mẫu có 50 tác phẩm, 154 nút, 150 câu, 13 đề viết và 12 khung. Ba đề mới dùng hạn mẫu 31/05/2027 và tối thiểu 200 từ. Mức độ và đáp án cần được rà soát chuyên môn. Các đoạn OCR cần so với sách in.
- Bộ ảnh thiết kế, slide và PDF hiện thuộc 3.2.0. Video OBS, đóng góp của từng người và phần vấn đáp cần minh chứng riêng của nhóm. Các con số trên chỉ phản ánh kiểm thử cục bộ.
