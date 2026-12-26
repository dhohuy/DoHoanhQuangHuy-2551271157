# Giải thích chi tiết Bước 7 — Cấu hình GitHub Actions Pages & Triển khai Trực tuyến

> **Dự án:** VănFlow — Ngữ văn THPT (`CSE122`)  
> **Kho mã nguồn:** https://github.com/dhohuy/DoHoanhQuangHuy-2551271157  
> **Liên kết trực tuyến (GitHub Pages):** https://dhohuy.github.io/DoHoanhQuangHuy-2551271157/  
> **Nhánh triển khai:** `dev` → hợp nhất vào `main` → kích hoạt GitHub Actions tự động xuất bản

---

## 1. Cấu trúc tệp triển khai GitHub Pages

1. **`.nojekyll`:**
   - Tệp đánh dấu ở thư mục gốc giúp GitHub Pages bỏ qua bộ xử lý Jekyll, phục vụ trực tiếp toàn bộ tệp tĩnh (`index.html`, `pages/*.html`, `css/*.css`, `js/**/*.js`, `assets/**/*.svg`, `db.json`, `docs/screenshots/*.png`) mà không bỏ sót hoặc sửa đổi đường dẫn.
2. **`.github/workflows/pages.yml`:**
   - Quy trình CI/CD chính thức của GitHub Actions kích hoạt tự động mỗi khi có `push` lên nhánh `main` (hoặc chạy tay qua `workflow_dispatch`).
   - Sử dụng bộ action chuẩn mới nhất: `actions/checkout@v4`, `actions/configure-pages@v5`, `actions/upload-pages-artifact@v3` (`path: "."`), `actions/deploy-pages@v4` với quyền tối thiểu (`contents: read`, `pages: write`, `id-token: write`).

---

## 2. Quy trình hợp nhất nhánh & Đẩy lên GitHub an toàn

1. Hợp nhất nhánh `feature/step-07-github-pages-deploy` vào `dev` (`git merge --no-ff`).
2. Hợp nhất `dev` vào `main` và nối lịch sử khởi tạo `origin/main` (`--allow-unrelated-histories -X ours`) để **không bao giờ phải dùng `force push`**.
3. Đồng bộ các nhánh bàn giao của Đỗ Hoành Quang Huy, Trương Quốc Nhật và Nguyễn Tường Thành Nam theo phiên bản đã kiểm thử. Xem [tên nhánh gợi ý](team-assignment.md) và đối chiếu với `git branch -a` trước khi chuyển nhánh.
4. Đẩy lên GitHub (`git push -u origin main dev`).

---

## 3. Lưu ý bật GitHub Pages Source (nếu kho mới tạo lần đầu)
- Trong **GitHub Repo → Settings → Pages → Build and deployment → Source**: chọn **`GitHub Actions`** (khuyên dùng cho `.github/workflows/pages.yml`) hoặc **`Deploy from a branch` (`main` / `/ (root)`)**.
- Mọi đường dẫn trong dự án VănFlow đều sử dụng đường dẫn tương đối (`VF.url()`, `VF.asset()`), nên chạy chính xác 100% dưới tiền tố thư mục con `/DoHoanhQuangHuy-2551271157/` trên GitHub Pages cũng như khi mở trực tiếp `file://` hoặc `http://127.0.0.1:8080/`.
