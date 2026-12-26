/* ==========================================================================
   VĂNFLOW — ĐỌC TÁC PHẨM, BẢN ĐỒ SVG & GALLERY HỌC SINH (student-work-view.js)
   Phụ trách chính: Đỗ Hoành Quang Huy (Cách truyền đạt 1 — Mục 11 + Reading Mode + Gallery)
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
    const searchWrap = document.getElementById('swSearchWrap');
    const searchInput = document.getElementById('swWorkSearch');
    const searchClear = document.getElementById('swSearchClear');
    const searchCount = document.getElementById('swSearchCount');
    const searchDropdown = document.getElementById('swSearchDropdown');
    const host = document.getElementById('studentWorkHost');

    const params = new URLSearchParams(window.location.search);
    let currentWorkId = Number(params.get('workId')) || 1;
    let activeTab = params.get('tab') || 'map'; // Mặc định nổi bật Bản đồ SVG hoặc Reading
    if (!['read', 'map', 'gallery', 'compare', 'toolkit'].includes(activeTab)) activeTab = 'map';

    let cache = { works: [], genres: [], nodes: [], characters: [], gallery: [], outlines: [] };
    let searchQuery = '';
    let highlightedIdx = -1;
    let lastFiltered = [];

    function normalizeVN(str) {
      return String(str || '')
        .replace(/[đĐ]/g, 'd')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
    }

    function highlightText(raw, query) {
      const safe = window.VF.escapeHtml(raw);
      const q = String(query || '').trim();
      if (!q || q.length < 2) return safe;
      const idx = normalizeVN(raw).indexOf(normalizeVN(q));
      if (idx < 0) return safe;
      const before = window.VF.escapeHtml(raw.slice(0, idx));
      const match = window.VF.escapeHtml(raw.slice(idx, idx + q.length));
      const after = window.VF.escapeHtml(raw.slice(idx + q.length));
      return `${before}<mark>${match}</mark>${after}`;
    }

    function getFilteredWorks() {
      const selectedGrade = gradeFilter.value;
      const qNorm = normalizeVN(searchQuery);

      return cache.works.filter((w) => {
        const volMatch =
          selectedGrade === 'all' ||
          String(w.textbookVolume) === String(selectedGrade) ||
          String(w.gradeLevel) === String(selectedGrade);
        if (!volMatch) return false;
        if (!qNorm) return true;

        const workNodesTxt = cache.nodes
          .filter((n) => Number(n.workId) === Number(w.id))
          .map((n) => n.label)
          .join(' ');
        const workCharsTxt = cache.characters
          .filter((c) => Number(c.workId) === Number(w.id))
          .map((c) => c.name)
          .join(' ');
        const haystack = normalizeVN(
          `${w.title} ${w.author} ${w.theme || ''} ${w.era || ''} ${w.textbookVolume || ''} van ${w.gradeLevel} ${workNodesTxt} ${workCharsTxt}`
        );
        return qNorm.split(/\s+/).every((tok) => haystack.includes(tok));
      });
    }

    function openDropdown() {
      renderSearchDropdown();
      searchDropdown.hidden = false;
      searchInput.setAttribute('aria-expanded', 'true');
    }

    function closeDropdown() {
      searchDropdown.hidden = true;
      searchInput.setAttribute('aria-expanded', 'false');
      highlightedIdx = -1;
    }

    function selectWorkById(workId) {
      const target = cache.works.find((w) => Number(w.id) === Number(workId));
      if (!target) return;
      currentWorkId = Number(target.id);
      window.history.replaceState({}, '', `${window.VF.url('student-work-view.html')}?workId=${currentWorkId}`);
      searchQuery = '';
      searchInput.value = '';
      searchInput.placeholder = `Đang xem: ${target.title} — Gõ để tìm bài học khác...`;
      searchClear.hidden = true;
      closeDropdown();
      updateSearchCount();
      renderWorkDetail(target);
    }

    function updateSearchCount() {
      lastFiltered = getFilteredWorks();
      searchCount.textContent = searchQuery.trim()
        ? `${lastFiltered.length} kết quả`
        : `${lastFiltered.length} bài`;
    }

    function renderSearchDropdown() {
      lastFiltered = getFilteredWorks();
      updateSearchCount();

      if (!lastFiltered.length) {
        searchDropdown.innerHTML = `
          <div class="work-search-empty">
            Không tìm thấy bài học nào khớp với <strong>"${window.VF.escapeHtml(searchQuery)}"</strong>.<br>
            Thử gõ không dấu (VD: <em>vo nhat</em>, <em>chi pheo</em>, <em>tay tien</em>, <em>to hoai</em>) hoặc chọn <strong>Tất cả 6 tập SGK</strong>.
          </div>
        `;
        return;
      }

      if (highlightedIdx >= lastFiltered.length) highlightedIdx = 0;

      const itemsHtml = lastFiltered
        .map((w, idx) => {
          const isCurrent = Number(w.id) === currentWorkId;
          const isHi = idx === highlightedIdx;
          const shortVol = (w.textbookVolume || `Văn ${w.gradeLevel}`).replace('SGK Ngữ văn ', 'Văn ');
          return `
            <button
              type="button"
              role="option"
              aria-selected="${isCurrent}"
              class="work-search-item ${isCurrent ? 'is-current' : ''} ${isHi ? 'is-highlighted' : ''}"
              data-pick-work="${w.id}"
              data-idx="${idx}"
            >
              <div style="min-width:0; flex:1;">
                <div class="work-search-item__title">${highlightText(w.title, searchQuery)}</div>
                <div class="work-search-item__meta">
                  ${highlightText(w.author, searchQuery)} · ${highlightText(w.theme || w.era || '', searchQuery)}
                </div>
              </div>
              <div class="work-search-item__badges">
                <span class="badge badge--neutral">${window.VF.escapeHtml(shortVol)}</span>
                ${isCurrent ? '<span class="badge badge--primary">✓ Đang học</span>' : ''}
              </div>
            </button>
          `;
        })
        .join('');

      searchDropdown.innerHTML = `
        <div class="work-search-dropdown__head">
          <span>${searchQuery.trim() ? `Tìm thấy ${lastFiltered.length} bài học phù hợp` : `Danh sách ${lastFiltered.length} bài học (nhấp chọn để mở ngay)`}</span>
          <span>↑↓ di chuyển · Enter mở</span>
        </div>
        ${itemsHtml}
      `;

      searchDropdown.querySelectorAll('[data-pick-work]').forEach((btn) => {
        btn.addEventListener('mousedown', (e) => {
          e.preventDefault(); // Chọn mượt trước khi blur
          selectWorkById(btn.dataset.pickWork);
        });
      });
    }

    async function fetchAllData() {
      window.VF.renderLoading(host, 'Đang mở kho tác phẩm và dữ liệu bản đồ SVG...');
      try {
        const [works, genres, nodes, characters, gallery, outlines, stOutlines, quizRes, subs, tasks] = await Promise.all([
          window.VF.api.getAll('works', { delay: 70 }),
          window.VF.api.getAll('genres', { ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('workNodes', { ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('characters', { ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('galleryItems', { ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('outlines', { ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('studentOutlines', { ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('quizResults', { ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('essaySubmissions', { ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('writingTasks', { ignoreDemoState: true, delay: 0 }),
        ]);

        if (window.VFToolkit && typeof window.VFToolkit.syncDerivedProgress === 'function') {
          window.VFToolkit.syncDerivedProgress({
            outlines: stOutlines.filter((o) => Number(o.studentId) === Number(user.id)),
            quizResults: quizRes.filter((q) => Number(q.studentId) === Number(user.id)),
            submissions: subs.filter((s) => Number(s.studentId) === Number(user.id)),
            tasks,
          });
        }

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
      const filteredWorks = getFilteredWorks();
      updateSearchCount();

      if (!filteredWorks.length) {
        window.VF.renderEmpty(host, 'Không có tác phẩm phù hợp', 'Chọn tập SGK khác hoặc xóa từ khóa tìm kiếm để tiếp tục đọc.');
        return;
      }

      if (!filteredWorks.some((w) => Number(w.id) === currentWorkId)) {
        currentWorkId = Number(filteredWorks[0].id);
      }

      const activeWork = filteredWorks.find((w) => Number(w.id) === currentWorkId) || filteredWorks[0];
      if (searchInput && !searchQuery) {
        searchInput.placeholder = `Đang xem: ${activeWork.title} — Gõ để tìm bài học khác...`;
      }
      renderWorkDetail(activeWork);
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
                <span class="badge badge--primary">${window.VF.escapeHtml(work.textbookVolume || ('Văn ' + work.gradeLevel))}</span>
                ${work.weekInfo ? `<span class="badge badge--neutral">${window.VF.escapeHtml(work.weekInfo)}</span>` : ''}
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
                <a class="btn btn--primary btn--sm" href="${window.VF.url('student-outline.html')}?workId=${work.id}">${window.VF.icon('list')} Lập dàn ý tác phẩm này</a>
                <a class="btn btn--secondary btn--sm" href="${window.VF.url('student-quiz.html')}?workId=${work.id}">${window.VF.icon('target')} Ôn tập Quiz</a>
                <a class="btn btn--sm" href="${window.VF.url('student-writing.html')}">${window.VF.icon('pen')} Mở đề nghị luận</a>
              </div>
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

        <div id="swStudyPathHost" class="zen-hide"></div>

        <div class="tabs zen-hide" role="tablist" aria-label="Chế độ học tác phẩm">
          <button type="button" class="tab-btn ${activeTab === 'map' ? 'is-active' : ''}" role="tab" aria-selected="${activeTab === 'map'}" data-sw-tab="map">
            ${window.VF.icon('map')} Bản đồ SVG (${workNodes.length})
          </button>
          <button type="button" class="tab-btn ${activeTab === 'read' ? 'is-active' : ''}" role="tab" aria-selected="${activeTab === 'read'}" data-sw-tab="read">
            ${window.VF.icon('book')} Đọc phân tích sâu &amp; Zen
          </button>
          <button type="button" class="tab-btn ${activeTab === 'compare' ? 'is-active' : ''}" role="tab" aria-selected="${activeTab === 'compare'}" data-sw-tab="compare">
            ${window.VF.icon('scale')} So sánh 2 tác phẩm
          </button>
          <button type="button" class="tab-btn ${activeTab === 'toolkit' ? 'is-active' : ''}" role="tab" aria-selected="${activeTab === 'toolkit'}" data-sw-tab="toolkit">
            ${window.VF.icon('pen')} Đọc hiểu 4đ &amp; Tu từ
          </button>
          <button type="button" class="tab-btn ${activeTab === 'gallery' ? 'is-active' : ''}" role="tab" aria-selected="${activeTab === 'gallery'}" data-sw-tab="gallery">
            ${window.VF.icon('image')} Minh họa (${workGallery.length})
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
          <h2 class="sr-only">Văn bản tác phẩm trong Chế độ Đọc phân tích sâu và Tập trung đọc</h2>
          <div id="swCloseReadHost"></div>
        </section>

        <section id="panelCompare" class="zen-hide" ${activeTab === 'compare' ? '' : 'hidden'}>
          <h2 class="sr-only">So sánh song song 2 tác phẩm Ngữ văn THPT</h2>
          <div id="swCompareHost"></div>
        </section>

        <section id="panelToolkit" class="zen-hide" ${activeTab === 'toolkit' ? '' : 'hidden'}>
          <h2 class="sr-only">Từ điển Biện pháp tu từ và luyện Đọc hiểu 4 điểm ngoài SGK</h2>
          <div id="swToolkitHost"></div>
        </section>

        <section id="panelGallery" class="zen-hide" ${activeTab === 'gallery' ? '' : 'hidden'}>
          <h2 class="mb-2" style="font-size:1.25rem;">Tranh minh họa bối cảnh &amp; chi tiết đắt giá</h2>
          <div id="swGalleryHost"></div>
        </section>
      `;

      // Gắn Close Reading (Genius + LitCharts) & Reading Mode toolbar
      if (window.VFToolkit) {
        window.VFToolkit.renderCloseReading(document.getElementById('swCloseReadHost'), work);
        window.VFToolkit.renderCompareWorks(document.getElementById('swCompareHost'), cache.works, work.id);
        window.VFToolkit.renderStudyToolkitHub(document.getElementById('swToolkitHost'));
      }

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

      // Gắn Lộ trình học 5 bước theo tác phẩm + ghi nhận bài đang học dở
      function switchWorkTab(nextTab) {
        activeTab = nextTab;
        host.querySelectorAll('[data-sw-tab]').forEach((b) => {
          const on = b.dataset.swTab === activeTab;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-selected', String(on));
        });
        document.getElementById('panelMap').hidden = activeTab !== 'map';
        document.getElementById('panelRead').hidden = activeTab !== 'read';
        document.getElementById('panelCompare').hidden = activeTab !== 'compare';
        document.getElementById('panelToolkit').hidden = activeTab !== 'toolkit';
        document.getElementById('panelGallery').hidden = activeTab !== 'gallery';

        if (window.VFToolkit && (activeTab === 'read' || activeTab === 'map')) {
          if (activeTab === 'read') {
            window.VFToolkit.markWorkStep(work.id, 'read', true, { title: work.title, author: work.author });
          } else {
            window.VFToolkit.recordStudyActivity({ workId: work.id, title: work.title, author: work.author, stepKey: 'map' });
          }
          refreshStudyPath();
        }
      }

      function refreshStudyPath() {
        const spHost = document.getElementById('swStudyPathHost');
        if (!spHost || !window.VFToolkit) return;
        window.VFToolkit.renderWorkStudyPath(spHost, work, {
          activeStep: activeTab === 'read' ? 'read' : 'map',
          isStudent: true,
          onSelectInPageStep: (stepKey) => switchWorkTab(stepKey),
        });
      }

      if (window.VFToolkit) {
        if (activeTab === 'read') {
          window.VFToolkit.markWorkStep(work.id, 'read', true, { title: work.title, author: work.author });
        } else {
          window.VFToolkit.recordStudyActivity({ workId: work.id, title: work.title, author: work.author, stepKey: 'map' });
        }
        refreshStudyPath();

        // Tự động đánh dấu hoàn thành bước "Bản đồ" khi học sinh tương tác chọn mắt xích trên SVG
        const mapStageEl = document.getElementById('swMapStage');
        if (mapStageEl) {
          mapStageEl.addEventListener('click', (e) => {
            if (e.target.closest('.map-node, .map-edge-label')) {
              window.VFToolkit.markWorkStep(work.id, 'map', true, { title: work.title, author: work.author });
              refreshStudyPath();
            }
          });
        }
      }

      // Chuyển tab mượt
      host.querySelectorAll('[data-sw-tab]').forEach((btn) => {
        btn.addEventListener('click', () => switchWorkTab(btn.dataset.swTab));
      });
    }

    gradeFilter.addEventListener('change', () => {
      highlightedIdx = 0;
      updateSearchCount();
      if (searchQuery.trim()) {
        openDropdown();
      } else {
        syncSelectorAndRender();
        openDropdown();
      }
    });

    searchInput.addEventListener('focus', () => {
      openDropdown();
    });

    searchInput.addEventListener('input', () => {
      searchQuery = searchInput.value;
      searchClear.hidden = !searchQuery.length;
      highlightedIdx = 0;
      openDropdown();
    });

    searchClear.addEventListener('click', () => {
      searchQuery = '';
      searchInput.value = '';
      searchClear.hidden = true;
      highlightedIdx = -1;
      openDropdown();
      searchInput.focus();
    });

    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeDropdown();
        searchInput.blur();
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (searchDropdown.hidden) openDropdown();
        if (lastFiltered.length) {
          highlightedIdx = (highlightedIdx + 1) % lastFiltered.length;
          renderSearchDropdown();
          const el = searchDropdown.querySelector(`[data-idx="${highlightedIdx}"]`);
          if (el) el.scrollIntoView({ block: 'nearest' });
        }
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (lastFiltered.length) {
          highlightedIdx = highlightedIdx <= 0 ? lastFiltered.length - 1 : highlightedIdx - 1;
          renderSearchDropdown();
          const el = searchDropdown.querySelector(`[data-idx="${highlightedIdx}"]`);
          if (el) el.scrollIntoView({ block: 'nearest' });
        }
        return;
      }
      if (e.key === 'Enter') {
        if (!searchDropdown.hidden && lastFiltered.length) {
          e.preventDefault();
          const pick = lastFiltered[highlightedIdx >= 0 ? highlightedIdx : 0];
          if (pick) selectWorkById(pick.id);
        }
      }
    });

    document.addEventListener('click', (e) => {
      if (searchWrap && !searchWrap.contains(e.target) && e.target !== gradeFilter) {
        closeDropdown();
      }
    });

    // Phím tắt "/" để nhảy nhanh vào thanh tìm kiếm bài học
    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) {
        e.preventDefault();
        searchInput.focus();
        openDropdown();
      }
    });

    await fetchAllData();
  });
})(window, document);
