/* ==========================================================================
   VĂNFLOW — ĐỌC TÁC PHẨM, BẢN ĐỒ SVG & GALLERY HỌC SINH (student-work-view.js)
   Phụ trách chính: SV1 (Cách truyền đạt 1 — Mục 11 + Reading Mode + Gallery)
   ========================================================================== */

(function (window, document) {
  'use strict';

  document.addEventListener('DOMContentLoaded', async () => {
    const user = await window.VF.initRoleLayout({
      pageKey: 'student-work-view',
      allowedRoles: ['student'],
      title: 'Đọc tác phẩm & Bản đồ nhân vật SVG',
      subtitle: 'Khám phá toàn văn tác phẩm trong Chế độ Tập trung đọc, tương tác sơ đồ SVG và xem bộ sưu tập minh họa.',
    });
    if (!user) return;

    const gradeFilter = document.getElementById('swGradeFilter');
    const workSelect = document.getElementById('swWorkSelect');
    const host = document.getElementById('studentWorkHost');

    const params = new URLSearchParams(window.location.search);
    let currentWorkId = Number(params.get('workId')) || 1;
    let activeTab = params.get('tab') || 'map'; // Mặc định nổi bật Bản đồ SVG hoặc Reading
    if (!['read', 'map', 'gallery'].includes(activeTab)) activeTab = 'map';

    let cache = { works: [], genres: [], nodes: [], characters: [], gallery: [], outlines: [] };

    async function fetchAllData() {
      window.VF.renderLoading(host, 'Đang mở kho tác phẩm và dữ liệu bản đồ SVG...');
      try {
        const [works, genres, nodes, characters, gallery, outlines] = await Promise.all([
          window.VF.api.getAll('works', { delay: 70 }),
          window.VF.api.getAll('genres', { ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('workNodes', { ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('characters', { ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('galleryItems', { ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('outlines', { ignoreDemoState: true, delay: 0 }),
        ]);

        cache = { works, genres, nodes, characters, gallery, outlines };
        if (!works.length) {
          window.VF.renderEmpty(host, 'Chưa có tác phẩm nào', 'Kho tác phẩm đang trống hoặc chế độ giả lập Rỗng đang bật.');
          return;
        }
        syncSelectorAndRender();
      } catch (err) {
        window.VF.renderError(host, err.message, fetchAllData);
      }
    }

    function syncSelectorAndRender() {
      const selectedGrade = gradeFilter.value;
      const filteredWorks =
        selectedGrade === 'all'
          ? cache.works
          : cache.works.filter((w) => String(w.gradeLevel) === String(selectedGrade));

      if (!filteredWorks.length) {
        workSelect.innerHTML = '<option value="">Không có tác phẩm thuộc khối này</option>';
        window.VF.renderEmpty(host, 'Không có tác phẩm phù hợp', 'Chọn khối lớp khác để tiếp tục đọc.');
        return;
      }

      if (!filteredWorks.some((w) => Number(w.id) === currentWorkId)) {
        currentWorkId = Number(filteredWorks[0].id);
      }

      workSelect.innerHTML = filteredWorks
        .map(
          (w) =>
            `<option value="${w.id}" ${Number(w.id) === currentWorkId ? 'selected' : ''}>Văn ${w.gradeLevel} · ${window.VF.escapeHtml(w.title)} — ${window.VF.escapeHtml(w.author)}</option>`
        )
        .join('');

      renderWorkDetail(filteredWorks.find((w) => Number(w.id) === currentWorkId) || filteredWorks[0]);
    }

    function renderWorkDetail(work) {
      const genre = cache.genres.find((g) => Number(g.id) === Number(work.genreId));
      const workNodes = cache.nodes.filter((n) => Number(n.workId) === Number(work.id));
      const workChars = cache.characters.filter((c) => Number(c.workId) === Number(work.id));
      const workGallery = cache.gallery.filter((g) => Number(g.workId) === Number(work.id));
      const teacherOutlines = cache.outlines.filter(
        (o) => Number(o.workId) === Number(work.id) && o.status === 'published'
      );

      host.innerHTML = `
        <section class="card card--heritage mb-3 zen-hide">
          <div class="split-7-5" style="align-items:center;">
            <div>
              <div class="flex-gap mb-2">
                <span class="badge badge--primary">Văn ${window.VF.escapeHtml(work.gradeLevel)}</span>
                <span class="badge badge--neutral">${window.VF.escapeHtml(work.curriculumTrack)}</span>
                <span class="badge badge--warning">${window.VF.escapeHtml(genre ? genre.name : 'Ngữ văn')}</span>
                <span class="badge badge--success">${workNodes.length} mắt xích SVG</span>
              </div>
              <h2 style="font-size:1.65rem; margin-bottom:6px;">${window.VF.escapeHtml(work.title)}</h2>
              <p class="text-sm text-muted" style="margin:0 0 8px;">
                Tác giả: <strong>${window.VF.escapeHtml(work.author)}</strong> · Giai đoạn: ${window.VF.escapeHtml(work.era)}
              </p>
              <p style="margin:0 0 8px;"><strong>Chủ đề trọng tâm:</strong> ${window.VF.escapeHtml(work.theme)}</p>
              <p class="text-sm text-muted" style="margin:0 0 14px;">${window.VF.escapeHtml(work.summary)}</p>
              <div class="flex-gap">
                <a class="btn btn--primary btn--sm" href="${window.VF.url('student-outline.html')}?workId=${work.id}">🌿 Lập dàn ý tác phẩm này</a>
                <a class="btn btn--secondary btn--sm" href="${window.VF.url('student-quiz.html')}?workId=${work.id}">🎯 Ôn tập Quiz</a>
                <a class="btn btn--sm" href="${window.VF.url('student-writing.html')}">✍️ Mở đề nghị luận</a>
              </div>
            </div>
            <div>
              <img class="work-card__cover" style="margin-bottom:0;" src="${window.VF.asset(work.coverImage)}" alt="Bìa minh họa tác phẩm ${window.VF.escapeHtml(work.title)}">
            </div>
          </div>
          ${window.VF.renderBlockquote(work.featuredQuote)}
        </section>

        <div class="tabs zen-hide" role="tablist" aria-label="Chế độ học tác phẩm">
          <button type="button" class="tab-btn ${activeTab === 'map' ? 'is-active' : ''}" role="tab" aria-selected="${activeTab === 'map'}" data-sw-tab="map">
            🗺️ Bản đồ Tác phẩm &amp; Nhân vật SVG (${workNodes.length})
          </button>
          <button type="button" class="tab-btn ${activeTab === 'read' ? 'is-active' : ''}" role="tab" aria-selected="${activeTab === 'read'}" data-sw-tab="read">
            📖 Đọc văn bản (Reading Mode / Zen)
          </button>
          <button type="button" class="tab-btn ${activeTab === 'gallery' ? 'is-active' : ''}" role="tab" aria-selected="${activeTab === 'gallery'}" data-sw-tab="gallery">
            🖼️ Bộ sưu tập Minh họa (${workGallery.length})
          </button>
        </div>

        <section id="panelMap" class="zen-hide" ${activeTab === 'map' ? '' : 'hidden'}>
          <div class="flex-between mb-2">
            <h2 style="font-size:1.25rem; margin:0;">Bản đồ cấu trúc &amp; tuyến nhân vật tương tác</h2>
            <div id="swMapFilter"></div>
          </div>
          <div class="split-7-5 mb-3">
            <div class="card">
              <div id="swMapStage"></div>
            </div>
            <aside class="card card--heritage" aria-label="Phân tích chi tiết mắt xích">
              <div id="swMapDetail"></div>
            </aside>
          </div>

          <div class="card mb-3">
            <div class="card__header">
              <h3 class="card__title">Dòng sự kiện chính theo trình tự tác phẩm</h3>
              <span class="badge badge--warning">${workNodes.filter((n) => n.type === 'event').length} sự kiện trọng tâm</span>
            </div>
            ${
              workNodes.filter((n) => n.type === 'event').length
                ? `
              <ol style="margin:0; padding-left:20px;">
                ${workNodes
                  .filter((n) => n.type === 'event')
                  .sort((a, b) => (a.order || 0) - (b.order || 0))
                  .map(
                    (ev) => `
                  <li style="margin-bottom:8px;">
                    <strong>${window.VF.escapeHtml(ev.label)}</strong>
                    <div class="text-sm text-muted">${window.VF.escapeHtml(ev.detail)}</div>
                  </li>
                `
                  )
                  .join('')}
              </ol>
            `
                : '<p class="text-sm text-muted" style="margin:0;">Các mắt xích đã được biểu diễn trực tiếp trên Bản đồ SVG phía trên.</p>'
            }
          </div>

          <div class="card">
            <div class="card__header">
              <h3 class="card__title">Hồ sơ nhân vật tiêu biểu (${workChars.length})</h3>
              ${
                teacherOutlines.length
                  ? `<span class="badge badge--success">Có ${teacherOutlines.length} khung dàn ý gợi ý từ GV</span>`
                  : ''
              }
            </div>
            ${
              workChars.length
                ? `
              <div class="grid-2">
                ${workChars
                  .map(
                    (c) => `
                  <article class="outline-item" style="margin:0;">
                    <div class="flex-between mb-2">
                      <strong>${window.VF.escapeHtml(c.name)}</strong>
                      <span class="badge badge--primary">${window.VF.escapeHtml(c.role)}</span>
                    </div>
                    <p class="text-sm" style="margin:0 0 8px;">${window.VF.escapeHtml(c.detail)}</p>
                    <div class="flex-gap mb-2">
                      ${(c.traits || []).map((t) => `<span class="badge badge--neutral">${window.VF.escapeHtml(t)}</span>`).join('')}
                    </div>
                    <p class="text-sm text-muted" style="margin:0;"><strong>Quan hệ:</strong> ${window.VF.escapeHtml(c.relation)}</p>
                  </article>
                `
                  )
                  .join('')}
              </div>
            `
                : '<p class="text-sm text-muted" style="margin:0;">Tác phẩm thơ/chính luận tập trung vào mạch cảm xúc &amp; lập luận ở sơ đồ phía trên.</p>'
            }
          </div>
        </section>

        <section id="panelRead" ${activeTab === 'read' ? '' : 'hidden'}>
          <h2 class="sr-only">Văn bản tác phẩm trong Chế độ Tập trung đọc</h2>
          <div id="swReadingToolbar"></div>
          <article class="work-reader" aria-label="Nội dung tác phẩm ${window.VF.escapeHtml(work.title)}">${window.VF.escapeHtml(work.content)}</article>
        </section>

        <section id="panelGallery" class="zen-hide" ${activeTab === 'gallery' ? '' : 'hidden'}>
          <h2 class="mb-2" style="font-size:1.25rem;">Tranh minh họa bối cảnh &amp; chi tiết đắt giá</h2>
          <div id="swGalleryHost"></div>
        </section>
      `;

      // Gắn Reading Mode toolbar
      window.VF.reading.mountReadingToolbar(document.getElementById('swReadingToolbar'));

      // Gắn Bản đồ SVG tương tác dùng chung
      window.VanFlowSvgMap.mountInteractiveMap({
        stageEl: document.getElementById('swMapStage'),
        detailEl: document.getElementById('swMapDetail'),
        filterEl: document.getElementById('swMapFilter'),
        nodes: workNodes,
        characters: workChars,
        workTitle: work.title,
      });

      // Gắn Gallery minh họa
      window.VF.renderGalleryGrid(
        document.getElementById('swGalleryHost'),
        workGallery,
        'Chưa có tranh minh họa bổ sung cho tác phẩm này.'
      );

      // Chuyển tab mượt
      host.querySelectorAll('[data-sw-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeTab = btn.dataset.swTab;
          host.querySelectorAll('[data-sw-tab]').forEach((b) => {
            const on = b.dataset.swTab === activeTab;
            b.classList.toggle('is-active', on);
            b.setAttribute('aria-selected', String(on));
          });
          document.getElementById('panelMap').hidden = activeTab !== 'map';
          document.getElementById('panelRead').hidden = activeTab !== 'read';
          document.getElementById('panelGallery').hidden = activeTab !== 'gallery';
        });
      });
    }

    gradeFilter.addEventListener('change', syncSelectorAndRender);
    workSelect.addEventListener('change', () => {
      currentWorkId = Number(workSelect.value);
      window.history.replaceState({}, '', `${window.VF.url('student-work-view.html')}?workId=${currentWorkId}`);
      syncSelectorAndRender();
    });

    await fetchAllData();
  });
})(window, document);
