# Kiểm thử bản vá 3.2.1 — tương phản nút chính

**Phạm vi:** CSS dùng chung của nút chính (`.btn--primary`), không thay đổi dữ liệu hay luồng nghiệp vụ. Bản vá được chuẩn bị từ commit `262b0f6`.

## Sửa gì?

- Tách màu chữ tương tác khỏi màu chữ mặc định; chữ trắng vẫn được giữ ở trạng thái nghỉ.
- Chế độ tối: dùng chữ Nord Polar Night `#2e3440` khi hover/active, đồng nhất cả theme thủ công và theme theo hệ thống.
- Chuyển nền và chữ đồng thời ở chế độ tối để tránh mất tương phản khi chạy hiệu ứng; giữ hiệu ứng viền, bóng và nhấn nút.

## Kết quả kiểm tra cục bộ trước khi đẩy

Chromium 131 headless, trình duyệt tự động Playwright, máy chủ `scripts/preview.cjs`. Kiểm tra nút “Tạo tài khoản Học sinh” cuối trang chủ và nút “Đăng nhập hệ thống” trên trang đăng nhập, ở hai viewport 1366×900 và 390×844, cả bốn lựa chọn theme (sáng/tối thủ công và fallback CSS theo hệ điều hành).

| Theme | Nghỉ | Hover | Active | Sau khi nhả chuột |
|---|---:|---:|---:|---:|
| Sáng (cả hai cách) | 6,22:1 | 8,57:1 | 11,29:1 | 6,22:1 |
| Tối (cả hai cách) | 5,56:1 | 7,65:1 | 5,13:1 | 5,56:1 |

64 phép kiểm tra màu/trạng thái đã pass, ngưỡng 4,5:1 theo WCAG 2.2 AA. So sánh màu bằng computed style sau khi tương tác; không gửi form hay đăng nhập. Viewport hẹp là mô phỏng, không phải kiểm thử điện thoại thật.

`npm run check:data` và `git diff --check` cũng pass. Đây là kiểm thử tập trung cho bản vá 3.2.1, không thay thế kết quả nghiệp vụ và 208 lượt đo bố cục của [bản 3.2.1](nghiem-thu-321.md).

## Kiểm tra lại

1. `npm run preview`; mở trang chủ và trang đăng nhập.
2. Bật chế độ tối; kiểm tra nút ở trạng thái nghỉ, rê chuột, giữ chuột và nhả ngoài nút.
3. Lặp lại ở chế độ sáng, tùy chọn theme theo hệ điều hành và chiều rộng 390 px.
4. Dùng DevTools đo màu chữ/nền thực tế; giữ độ tương phản ít nhất 4,5:1.
