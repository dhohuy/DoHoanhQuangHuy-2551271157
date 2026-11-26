# Kĩ Năng Truyền Đạt Kiến Thức & Lưu Trữ Phương Án AI (Mục 11 – 12)

## 1. Kĩ năng truyền đạt kiến thức — Điểm nhấn sáng tạo (Mục 11)

Bên cạnh CRUD thông thường, **VănFlow** truyền đạt kiến thức Ngữ văn trực quan qua 4 cơ chế cốt lõi (đã dựng bản mẫu chạy thử tại `docs/prototypes/ban-mau-muc-11.html`):

1. **Bản đồ tác phẩm & nhân vật tương tác (`student-work-view.html`):**
   - Sơ đồ SVG/DOM hiển thị nhân vật và mối quan hệ; di chuột hiện tooltip tóm tắt, click (hoặc `Tab` + `Enter`) mở thẻ chi tiết vai trò, tính cách, dẫn chứng; bấm dòng sự kiện làm sáng các nhân vật liên quan.
2. **Lập dàn ý từng bước trực quan (`student-outline.html`):**
   - Tách quá trình lập dàn ý thành 3 bước (*Mở bài → Thân bài → Kết bài*), hiển thị cây phân cấp *Luận điểm → Luận cứ/Dẫn chứng*, hỗ trợ kéo thả hoặc nút `↑`/`↓` sắp xếp mạch lập luận, chèn nhanh từ khung gợi ý của giáo viên và kiểm tra hợp lệ từng bước.
3. **Quiz ôn tập kèm gợi ý phân tích (`student-quiz.html`):**
   - Câu hỏi đố nhanh về nội dung, nhân vật, biện pháp nghệ thuật; có gợi ý mở rộng trước khi chọn và giải thích liên hệ trực tiếp về chi tiết tác phẩm ngay sau khi trả lời.
4. **Phản hồi viết chi tiết theo tiêu chí (`teacher-grading.html`):**
   - Chấm bài theo nhóm tiêu chí (*Nội dung, Kết cấu, Diễn đạt*) kèm dải màu đánh giá (*Cần cố gắng → Đạt → Khá → Tốt*), chip nhận xét nhanh và tự động chỉ ra **Điểm mạnh / Kỹ năng cần cải thiện ở bài sau** cho học sinh.

---

## 2. Ý tưởng AI mô phỏng ở Frontend — Tùy chọn nâng cao (Mục 12)

> **Trạng thái hiện tại:** Tạm để sau phần cốt lõi (MVP) theo quyết định của nhóm; toàn bộ đặc tả và bản mẫu chạy ổn định không cần mạng đã được lưu sẵn tại `docs/prototypes/ban-mau-muc-12.html` để tích hợp ngay khi cần nâng điểm cộng.

- **AI-1 — AI gợi ý dàn ý (`student-outline.html`):** Nhận diện dạng đề, tác phẩm, nhân vật (hỗ trợ cả tiếng Việt không dấu) để gợi ý khung luận điểm/luận cứ từ dữ liệu tác phẩm có sẵn.
- **AI-2 — AI chấm sơ bộ bài viết (`teacher-grading.html`):** Gợi ý điểm tham khảo theo tiêu chí (trần 90%) và phát hiện lỗi chính tả phổ biến, câu quá dài, lặp từ, dấu câu để giáo viên xác nhận/sửa trước khi công bố.
- **AI-3 — AI tóm tắt chủ đề/nhân vật (`student-work-view.html`):** Tóm tắt nhanh chủ đề, nhân vật chính và 3 mốc sự kiện đầu–giữa–cuối khi mở tác phẩm.
- **Chuẩn luồng trải nghiệm AI:** `Input → Validation → Processing → Result → Explanation → Accept/Edit/Reject → Save` (kèm xử lý đầy đủ các trạng thái *Thiếu dữ liệu / Chưa chắc chắn / Lỗi* với thao tác *Chỉnh sửa / Thử lại / Bỏ qua / Báo cáo / Dùng thủ công*).
