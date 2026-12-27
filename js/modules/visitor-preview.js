/* ==========================================================================
   VĂNFLOW — LOGIC TRANG ĐỌC THỬ & BẢN ĐỒ MẪU KHÁCH (js/modules/visitor-preview.js)
   Phụ trách chính: Đỗ Hoành Quang Huy (Đọc thử tác phẩm, Reading Mode, Bản đồ SVG mẫu, Gallery)
   ========================================================================== */

(function (window, document) {
  'use strict';

  document.addEventListener('DOMContentLoaded', async () => {
    await window.VF.initGuestLayout('visitor-preview');

    const workSelector = document.getElementById('previewWorkSelect');
    const contentHost = document.getElementById('previewMainHost');
    const params = new URLSearchParams(window.location.search);
    let currentWorkId = Number(params.get('workId')) || 1;

    async function loadPreview() {
      window.VF.renderLoading(contentHost, 'Đang mở bản đọc thử và sơ đồ nhân vật...');

      try {
        const [works, genres, nodes, characters, galleryItems] = await Promise.all([
          window.VF.api.getAll('works', { delay: 70 }),
          window.VF.api.getAll('genres', { ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('workNodes', { ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('characters', { ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('galleryItems', { ignoreDemoState: true, delay: 0 }),
        ]);

        if (!works.length) {
          window.VF.renderEmpty(
            contentHost,
            'Không có tác phẩm đọc thử',
            'Kho học liệu đang trống (hoặc chế độ giả lập Rỗng đang bật).',
            'Về Trang chủ',
            () => {
              window.location.href = window.VF.url('index.html');
            }
          );
          return;
        }

        // Nạp danh sách chọn tác phẩm
        workSelector.innerHTML = works
          .map(
            (w) =>
              `<option value="${w.id}" ${Number(w.id) === currentWorkId ? 'selected' : ''}>Văn ${w.gradeLevel} — ${window.VF.escapeHtml(w.title)} (${window.VF.escapeHtml(w.author)})</option>`
          )
          .join('');

        const work = works.find((w) => Number(w.id) === currentWorkId) || works[0];
        currentWorkId = Number(work.id);
        workSelector.value = String(currentWorkId);

        const genre = genres.find((g) => Number(g.id) === Number(work.genreId));
        const workNodes = nodes.filter((n) => Number(n.workId) === currentWorkId);
        const workChars = characters.filter((c) => Number(c.workId) === currentWorkId);
        const workGallery = galleryItems.filter((g) => Number(g.workId) === currentWorkId);

        document.getElementById('previewCloseReadHost')?._vfReadCleanup?.();
        contentHost.innerHTML = `
          <section class="card card--heritage mb-3 zen-hide">
            <div class="split-7-5" style="align-items:center;">
              <div>
                <div class="flex-gap mb-2">
                  <span class="badge badge--primary">${window.VF.escapeHtml(work.textbookVolume || ('Văn ' + work.gradeLevel))}</span>
                  ${work.weekInfo ? `<span class="badge badge--neutral">${window.VF.escapeHtml(work.weekInfo)}</span>` : ''}
                  <span class="badge badge--warning">${window.VF.escapeHtml(genre ? genre.name : 'Ngữ văn')}</span>
                </div>
                <h2 style="font-size:1.65rem; margin-bottom:6px;">${window.VF.escapeHtml(work.title)}</h2>
                <p class="text-muted" style="margin:0 0 10px;">
                  Tác giả: <strong>${window.VF.escapeHtml(work.author)}</strong> · Giai đoạn: ${window.VF.escapeHtml(work.era)}
                </p>
                <p style="margin:0 0 10px;"><strong>Chủ đề tư tưởng:</strong> ${window.VF.escapeHtml(work.theme)}</p>
                <p class="text-sm text-muted" style="margin:0;">${window.VF.escapeHtml(work.summary)}</p>
              </div>
              <div>
                ${
                  work.coverImage
                    ? `<img class="work-card__cover" style="margin-bottom:0;" src="${window.VF.asset(work.coverImage)}" alt="Ảnh bìa tác phẩm ${window.VF.escapeHtml(work.title)}">`
                    : window.VF.renderBookCover(work, genre ? genre.name : 'Ngữ văn THPT', { size: 'detail' })
                }
              </div>
            </div>
            ${window.VF.renderBlockquote(work.featuredQuote)}
          </section>

          <div id="previewStudyPathHost" class="zen-hide"></div>

          <section class="mb-3" aria-labelledby="previewReadHeading">
            <h2 id="previewReadHeading" class="mb-2">1. Toàn văn tác phẩm &amp; Đọc phân tích sâu (Chế độ tập trung)</h2>
            <div id="previewCloseReadHost"></div>
          </section>

          <section class="mb-3 zen-hide" aria-labelledby="previewMapHeading">
            <div class="flex-between mb-2">
              <h2 id="previewMapHeading" style="margin:0;">2. Bản đồ Tác phẩm &amp; Nhân vật tương tác mẫu (SVG)</h2>
              <div id="previewMapFilter"></div>
            </div>
            <div class="split-7-5">
              <div class="card">
                <div id="previewMapStage"></div>
              </div>
              <aside class="card card--heritage" aria-label="Chi tiết mắt xích đang chọn">
                <div id="previewMapDetail"></div>
                <div style="margin-top:16px; padding-top:14px; border-top:1px solid var(--border-color);">
                  <p class="text-sm text-muted" style="margin:0 0 10px;">
                    <strong>Chế độ Khách (Xem thử):</strong> Ghi chú của khách được lưu riêng trong trình duyệt. Đăng nhập với vai trò học sinh để theo dõi tiến độ, làm quiz và nộp bài.
                  </p>
                  <div class="flex-gap">
                    <a class="btn btn--primary btn--sm" href="${window.VF.url('register.html')}">Đăng ký Học sinh miễn phí</a>
                    <a class="btn btn--sm" href="${window.VF.url('login.html')}">Đăng nhập ngay</a>
                  </div>
                </div>
              </aside>
            </div>
          </section>

          <section id="gallerySection" class="mb-3 zen-hide" aria-labelledby="previewGalleryHeading">
            <h2 id="previewGalleryHeading" class="mb-2">3. Bộ sưu tập Minh họa Chi tiết Đắt giá</h2>
            <div id="previewGalleryHost"></div>
          </section>

          <section id="rubricPreviewSection" class="card card--heritage zen-hide" aria-labelledby="previewRubricHeading">
            <div class="flex-between mb-2">
              <div>
                <span class="badge badge--primary mb-1">Xem thử công khai · Khách &amp; Học sinh</span>
                <h2 id="previewRubricHeading" class="card__title" style="font-size:1.3rem;">4. Mô phỏng Đánh giá Bài nghị luận theo Tiêu chí Rubric (10 điểm)</h2>
                <p class="text-sm text-muted" style="margin:4px 0 0;">
                  Kéo thử 3 thanh tiêu chí bên dưới để hiểu cách bài nghị luận văn học được chấm điểm và phân tích điểm mạnh/yếu trên VănFlow.
                </p>
              </div>
              <div style="text-align:right;">
                <div class="text-sm text-muted">Điểm mô phỏng</div>
                <div id="pubRubricTotal" style="font-family:var(--font-serif); font-size:1.75rem; font-weight:700; color:var(--color-primary);">8.25 / 10</div>
              </div>
            </div>

            <div class="split-7-5" style="align-items:start;">
              <div>
                <div class="outline-item" style="margin-bottom:10px; padding:11px 14px;">
                  <div class="flex-between mb-1">
                    <label class="form-label" for="pubRbContent" style="margin:0;">Nội dung &amp; Dẫn chứng (Tối đa 4,0đ)</label>
                    <strong id="pubRbContentVal">3.50 / 4đ</strong>
                  </div>
                  <input id="pubRbContent" type="range" min="0" max="4" step="0.25" value="3.5" style="width:100%; accent-color:var(--color-primary);">
                </div>
                <div class="outline-item" style="margin-bottom:10px; padding:11px 14px;">
                  <div class="flex-between mb-1">
                    <label class="form-label" for="pubRbStructure" style="margin:0;">Kết cấu &amp; Lập luận (Tối đa 3,0đ)</label>
                    <strong id="pubRbStructureVal">2.50 / 3đ</strong>
                  </div>
                  <input id="pubRbStructure" type="range" min="0" max="3" step="0.25" value="2.5" style="width:100%; accent-color:var(--color-secondary);">
                </div>
                <div class="outline-item" style="margin-bottom:10px; padding:11px 14px;">
                  <div class="flex-between mb-1">
                    <label class="form-label" for="pubRbStyle" style="margin:0;">Diễn đạt &amp; Sáng tạo (Tối đa 3,0đ)</label>
                    <strong id="pubRbStyleVal">2.25 / 3đ</strong>
                  </div>
                  <input id="pubRbStyle" type="range" min="0" max="3" step="0.25" value="2.25" style="width:100%; accent-color:var(--color-accent);">
                </div>
              </div>

              <div class="card" style="background:var(--bg-subtle); margin:0;">
                <div id="pubRubricSummary"></div>
                <p class="text-sm text-muted mt-2" style="margin-bottom:10px;">
                  <strong>Lưu ý phân quyền:</strong> Đây là bản xem thử tương tác công khai. Chức năng chấm và lưu điểm chính thức cho lớp học chỉ mở cho tài khoản <strong>Giáo viên</strong>.
                </p>
                <div class="flex-gap">
                  <a class="btn btn--primary btn--sm" href="${window.VF.url('student-writing.html')}?workId=${work.id}">Học sinh luyện viết →</a>
                  <a class="btn btn--sm" href="${window.VF.url('teacher-grading.html')}">Không gian chấm bài GV</a>
                </div>
              </div>
            </div>

            <details class="rubric-guide">
              <summary>Xem thang mô tả 4 mức độ chấm bài nghị luận (10 điểm) <span>▾</span></summary>
              <div class="rubric-guide__grid">
                <div class="rubric-guide__cell"><strong>Giỏi (8,0 – 10đ)</strong>Đủ luận điểm sâu sắc, dẫn chứng chọn lọc chuẩn xác, phân tích tinh tế nghệ thuật và giàu cảm xúc.</div>
                <div class="rubric-guide__cell"><strong>Khá (6,5 – 7,75đ)</strong>Bố cục 3 phần rõ ràng, đúng trọng tâm tác phẩm, có dẫn chứng tiêu biểu và lập luận mạch lạc.</div>
                <div class="rubric-guide__cell"><strong>Đạt (5,0 – 6,25đ)</strong>Đáp ứng ý cơ bản nhưng còn thiên về kể lại cốt truyện, cần đào sâu chi tiết nghệ thuật.</div>
                <div class="rubric-guide__cell"><strong>Cần bổ sung (&lt; 5,0đ)</strong>Bài ngắn, thiếu dẫn chứng văn bản hoặc thiếu liên kết — nên rà lại dàn ý và viết lại.</div>
              </div>
            </details>
          </section>
        `;

        // Gắn tương tác trực tiếp cho Bản xem thử Rubric công khai
        const pubSliders = [
          { id: 'pubRbContent', valId: 'pubRbContentVal', name: 'Nội dung & Dẫn chứng', max: 4 },
          { id: 'pubRbStructure', valId: 'pubRbStructureVal', name: 'Kết cấu & Lập luận', max: 3 },
          { id: 'pubRbStyle', valId: 'pubRbStyleVal', name: 'Diễn đạt & Sáng tạo', max: 3 },
        ];
        function refreshPublicRubric() {
          const scores = pubSliders.map((s) => {
            const el = document.getElementById(s.id);
            const v = el ? Number(el.value) : 0;
            const out = document.getElementById(s.valId);
            if (out) out.textContent = `${v.toFixed(2)} / ${s.max}đ`;
            return { ...s, value: v };
          });
          const total = scores.reduce((sum, r) => sum + r.value, 0);
          const totalEl = document.getElementById('pubRubricTotal');
          if (totalEl) totalEl.textContent = `${total.toFixed(2)} / 10`;
          const level = total >= 8 ? { t: 'Mức Giỏi', c: 'badge--success' }
            : total >= 6.5 ? { t: 'Mức Khá', c: 'badge--primary' }
            : total >= 5 ? { t: 'Mức Đạt', c: 'badge--warning' }
            : { t: 'Cần bổ sung', c: 'badge--danger' };
          const strongest = scores.slice().sort((a, b) => (b.value / b.max) - (a.value / a.max))[0];
          const weakest = scores.slice().sort((a, b) => (a.value / a.max) - (b.value / b.max))[0];
          const sumHost = document.getElementById('pubRubricSummary');
          if (sumHost) {
            sumHost.innerHTML = `
              <div class="flex-between mb-2">
                <strong>Phân rã theo tiêu chí</strong>
                <span class="badge ${level.c}">${level.t}</span>
              </div>
              ${window.VF.renderBarList(scores.map((r) => ({
                label: r.name,
                value: r.value,
                max: r.max,
                display: `${r.value.toFixed(2)}/${r.max}đ (${Math.round((r.value / r.max) * 100)}%)`,
              })))}
              <p class="text-sm" style="margin:8px 0 0;">
                <strong>Nhận diện nhanh:</strong> Tốt nhất ở <em>${window.VF.escapeHtml(strongest.name)}</em> (${Math.round((strongest.value / strongest.max) * 100)}%); nên ưu tiên nâng thêm <em>${window.VF.escapeHtml(weakest.name)}</em> (${Math.round((weakest.value / weakest.max) * 100)}%).
              </p>
            `;
          }
        }
        pubSliders.forEach((s) => {
          const el = document.getElementById(s.id);
          if (el) el.addEventListener('input', refreshPublicRubric);
        });
        refreshPublicRubric();

        if (window.VFToolkit) {
          const curUser = window.VF.auth.getCurrentUser();
          const isStudent = Boolean(curUser && curUser.role === 'student');
          const renderPreviewPath = (activeKey = 'read') => {
            window.VFToolkit.renderWorkStudyPath(document.getElementById('previewStudyPathHost'), work, {
              activeStep: activeKey,
              isStudent,
            });
          };
          // Mở trang đọc thử CHỈ ghi nhận hoạt động đọc (in_progress), KHÔNG tự đánh dấu hoàn thành Bước 1!
          window.VFToolkit.recordReadingProgress(work.id, {}, { title: work.title, author: work.author });
          window.VFToolkit.renderCloseReading(document.getElementById('previewCloseReadHost'), work, {
            isStudent,
            onProgressChange: () => renderPreviewPath('read'),
          });
          window.VanFlowSvgMap.mountInteractiveMap({
            stageEl: document.getElementById('previewMapStage'),
            detailEl: document.getElementById('previewMapDetail'),
            filterEl: document.getElementById('previewMapFilter'),
            nodes: workNodes,
            characters: workChars,
            workTitle: work.title,
            onExplore: (ev) => {
              const res = window.VFToolkit.recordMapExploration(work.id, ev, { title: work.title, author: work.author });
              if (res.justCompleted) {
                window.VF.toast('Tuyệt vời! Bạn đã khám phá đủ mắt xích và hoàn thành Bước 2 — Bản đồ SVG!', 'success');
              }
              renderPreviewPath('map');
            },
          });
          renderPreviewPath(window.location.hash === '#previewMapHeading' ? 'map' : 'read');
        } else {
          window.VanFlowSvgMap.mountInteractiveMap({
            stageEl: document.getElementById('previewMapStage'),
            detailEl: document.getElementById('previewMapDetail'),
            filterEl: document.getElementById('previewMapFilter'),
            nodes: workNodes,
            characters: workChars,
            workTitle: work.title,
          });
        }

        window.VF.renderGalleryGrid(
          document.getElementById('previewGalleryHost'),
          workGallery,
          'Tác phẩm này chưa có tranh minh họa bổ sung.'
        );
      } catch (err) {
        window.VF.renderError(contentHost, err.message, loadPreview);
      }
    }

    workSelector.addEventListener('change', () => {
      currentWorkId = Number(workSelector.value);
      const nextUrl = `${window.VF.url('visitor-preview.html')}?workId=${currentWorkId}`;
      window.history.replaceState({}, '', nextUrl);
      loadPreview();
    });

    await loadPreview();
  });
})(window, document);
