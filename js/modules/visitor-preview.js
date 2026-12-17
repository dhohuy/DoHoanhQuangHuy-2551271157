/* ==========================================================================
   VĂNFLOW — LOGIC TRANG ĐỌC THỬ & BẢN ĐỒ MẪU KHÁCH (js/modules/visitor-preview.js)
   Phụ trách chính: SV1 (Đọc thử tác phẩm, Reading Mode, Bản đồ SVG mẫu, Gallery)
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

        contentHost.innerHTML = `
          <section class="card card--heritage mb-3 zen-hide">
            <div class="split-7-5" style="align-items:center;">
              <div>
                <div class="flex-gap mb-2">
                  <span class="badge badge--primary">Văn ${window.VF.escapeHtml(work.gradeLevel)}</span>
                  <span class="badge badge--neutral">${window.VF.escapeHtml(work.curriculumTrack)}</span>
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
                <img class="work-card__cover" style="margin-bottom:0;" src="${window.VF.asset(work.coverImage)}" alt="Bìa minh họa tác phẩm ${window.VF.escapeHtml(work.title)}">
              </div>
            </div>
            ${window.VF.renderBlockquote(work.featuredQuote)}
          </section>

          <section class="mb-3" aria-labelledby="previewReadHeading">
            <h2 id="previewReadHeading" class="mb-2">1. Trích đoạn &amp; Chế độ Tập trung đọc (Reading Mode)</h2>
            <div id="previewReadingToolbar"></div>
            <article class="work-reader" aria-label="Nội dung trích đoạn tác phẩm">${window.VF.escapeHtml(work.content)}</article>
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
                    <strong>Chế độ Khách (Xem thử):</strong> Đăng nhập tài khoản Học sinh để lập dàn ý kéo-thả, làm Quiz có giải thích và nộp bài nghị luận.
                  </p>
                  <div class="flex-gap">
                    <a class="btn btn--primary btn--sm" href="${window.VF.url('register.html')}">Đăng ký Học sinh miễn phí</a>
                    <a class="btn btn--sm" href="${window.VF.url('login.html')}">Đăng nhập ngay</a>
                  </div>
                </div>
              </aside>
            </div>
          </section>

          <section id="gallerySection" class="zen-hide" aria-labelledby="previewGalleryHeading">
            <h2 id="previewGalleryHeading" class="mb-2">3. Bộ sưu tập Minh họa Chi tiết Đắt giá</h2>
            <div id="previewGalleryHost"></div>
          </section>
        `;

        window.VF.reading.mountReadingToolbar(document.getElementById('previewReadingToolbar'));

        window.VanFlowSvgMap.mountInteractiveMap({
          stageEl: document.getElementById('previewMapStage'),
          detailEl: document.getElementById('previewMapDetail'),
          filterEl: document.getElementById('previewMapFilter'),
          nodes: workNodes,
          characters: workChars,
          workTitle: work.title,
        });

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
