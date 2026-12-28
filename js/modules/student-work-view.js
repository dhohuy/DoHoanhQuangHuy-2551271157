/* Tra cứu khi vấn đáp · Tìm theo tên hàm trong docs/bao-ve.md
   getFilteredWorks → selectWorkById → refreshStudyPath → switchWorkTab */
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

    const narrowReader = window.matchMedia('(max-width: 768px)');
    narrowReader.addEventListener('change', event => {
      if (!event.matches) return;
      document.querySelectorAll('#swOverview, #swCloseReadHost .vf-read-guide').forEach(el => el.open = false);
    });

    const readyFilter = document.getElementById('swReady');
    const gradeFilter = document.getElementById('swGradeFilter');
    const searchWrap = document.getElementById('swSearchWrap');
    const searchInput = document.getElementById('swWorkSearch');
    const searchClear = document.getElementById('swSearchClear');
    const searchCount = document.getElementById('swSearchCount');
    const searchLive = document.getElementById('swSearchLive');
    const searchDropdown = document.getElementById('swSearchDropdown');
    const host = document.getElementById('studentWorkHost');

    const params = new URLSearchParams(window.location.search);
    let currentWorkId = Number(params.get('workId')) || 1;
    let activeTab = params.get('tab') || 'read'; // Bước 1 Đọc tác phẩm mặc định (không tự đánh dấu xong khi mở)
    if (!['read', 'map', 'analysis', 'gallery', 'compare', 'toolkit'].includes(activeTab)) activeTab = 'read';

    let cache = { works: [], genres: [], nodes: [], characters: [], gallery: [], outlines: [] };
    let searchQuery = '';
    // Mỗi nháp có khóa riêng. Chụp dữ liệu ngay khi gõ, trước khi giao diện thay đổi.
    const analysisBuffers = new Map();
    let pendingAnalysisSave = null;
    let analysisTimer = null;
    function flushAnalysis() {
      clearTimeout(analysisTimer);
      analysisTimer = null;
      const save = pendingAnalysisSave;
      pendingAnalysisSave = null;
      if (save) save();
    }
    window.addEventListener('pagehide', flushAnalysis);
    document.addEventListener('visibilitychange', () => { if (document.hidden) flushAnalysis(); });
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
        if (!volMatch || (readyFilter.checked && !cache.availability(w.id).ready)) return false;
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

    let lastRenderedSignature = '';

    function announceSearch(text) {
      if (!searchLive) return;
      searchLive.textContent = text;
    }

    /** Cập nhật mục đang nổi bật & aria-activedescendant tại chỗ (KHÔNG dựng lại DOM danh sách) */
    function syncActiveOption(nextIdx, options = {}) {
      const opts = options || {};
      const nodes = Array.from(searchDropdown.querySelectorAll('[role="option"]'));
      if (!nodes.length || nextIdx < 0 || nextIdx >= nodes.length) {
        highlightedIdx = -1;
        searchInput.removeAttribute('aria-activedescendant');
        nodes.forEach((el) => {
          el.classList.remove('is-highlighted');
          el.setAttribute('aria-selected', 'false');
        });
        return;
      }

      highlightedIdx = nextIdx;
      let activeEl = null;
      nodes.forEach((el, idx) => {
        const isActive = idx === highlightedIdx;
        el.classList.toggle('is-highlighted', isActive);
        el.setAttribute('aria-selected', String(isActive));
        if (isActive) activeEl = el;
      });

      if (activeEl && activeEl.id) {
        searchInput.setAttribute('aria-activedescendant', activeEl.id);
        if (opts.scroll && typeof activeEl.scrollIntoView === 'function') {
          activeEl.scrollIntoView({ block: 'nearest' });
        }
        if (opts.announce) {
          const item = lastFiltered[highlightedIdx];
          if (item) {
            announceSearch(
              `${item.title} — ${item.author} (mục ${highlightedIdx + 1} trên ${lastFiltered.length})`
            );
          }
        }
      } else {
        searchInput.removeAttribute('aria-activedescendant');
      }
    }

    function openDropdown(announceCount = true) {
      renderSearchDropdown();
      searchDropdown.hidden = false;
      searchInput.setAttribute('aria-expanded', 'true');
      if (lastFiltered.length) {
        const initIdx =
          highlightedIdx >= 0 && highlightedIdx < lastFiltered.length
            ? highlightedIdx
            : Math.max(0, lastFiltered.findIndex((w) => Number(w.id) === currentWorkId));
        syncActiveOption(initIdx, { scroll: false, announce: false });
        if (announceCount) {
          const curItem = lastFiltered[highlightedIdx];
          announceSearch(
            searchQuery.trim()
              ? `Tìm thấy ${lastFiltered.length} bài học phù hợp.${curItem ? ` Đang chọn ${curItem.title}.` : ''}`
              : `Hiển thị ${lastFiltered.length} bài học.${curItem ? ` Đang chọn ${curItem.title}.` : ''}`
          );
        }
      } else {
        searchInput.removeAttribute('aria-activedescendant');
        if (announceCount) {
          announceSearch(`Không tìm thấy bài học nào khớp với "${searchQuery.trim()}".`);
        }
      }
    }

    function closeDropdown() {
      searchDropdown.hidden = true;
      searchInput.setAttribute('aria-expanded', 'false');
      searchInput.removeAttribute('aria-activedescendant');
      highlightedIdx = -1;
    }

    function selectWorkById(workId) {
      const target = cache.works.find((w) => Number(w.id) === Number(workId));
      if (!target) return;
      currentWorkId = Number(target.id);
      searchQuery = '';
      searchInput.value = '';
      searchInput.placeholder = `Đang xem: ${target.title} — Gõ để tìm bài học khác...`;
      searchClear.hidden = true;
      lastRenderedSignature = '';
      closeDropdown();
      updateSearchCount();
      announceSearch(`Đã mở tác phẩm ${target.title} — ${target.author}.`);
      renderWorkDetail(target);
    }

    function updateSearchCount() {
      lastFiltered = getFilteredWorks();
      searchCount.textContent = searchQuery.trim()
        ? `${lastFiltered.length} kết quả`
        : `${lastFiltered.length} bài`;
    }

    function renderSearchDropdown(force = false) {
      lastFiltered = getFilteredWorks();
      updateSearchCount();

      const sig = `${gradeFilter.value}|${searchQuery.trim()}|${currentWorkId}|${lastFiltered.map((w) => w.id).join(',')}`;
      if (!force && sig === lastRenderedSignature && searchDropdown.childElementCount > 0) {
        return;
      }
      lastRenderedSignature = sig;

      if (!lastFiltered.length) {
        searchInput.removeAttribute('aria-activedescendant');
        searchDropdown.innerHTML = `
          <div class="work-search-empty" role="status">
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
              id="swOpt-${w.id}"
              role="option"
              aria-selected="${isHi}"
              class="work-search-item ${isCurrent ? 'is-current' : ''} ${isHi ? 'is-highlighted' : ''}"
              data-pick-work="${w.id}"
              data-idx="${idx}"
            >
              <div style="min-width:0; flex:1;">
                <div class="work-search-item__title">${highlightText(w.title, searchQuery)}</div>
                <div class="work-search-item__meta">
                  ${highlightText(w.author, searchQuery)} · ${window.VF.escapeHtml(cache.availability(w.id).quiz)} · ${window.VF.escapeHtml(cache.availability(w.id).task)}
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
        <div class="work-search-dropdown__head" aria-hidden="true">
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
        btn.addEventListener('mouseenter', () => {
          syncActiveOption(Number(btn.dataset.idx), { scroll: false, announce: false });
        });
      });
    }

    async function fetchAllData() {
      window.VF.renderLoading(host, 'Đang mở kho tác phẩm và dữ liệu bản đồ SVG...');
      try {
        const [works, genres, nodes, characters, gallery, outlines, stOutlines, quizRes, subs, tasks, questions] = await Promise.all([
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
          window.VF.api.getAll('quizQuestions', { ignoreDemoState: true, delay: 0 }),
        ]);

        if (window.VFToolkit && typeof window.VFToolkit.syncDerivedProgress === 'function') {
          window.VFToolkit.syncDerivedProgress({
            outlines: stOutlines.filter((o) => Number(o.studentId) === Number(user.id)),
            quizResults: quizRes.filter((q) => Number(q.studentId) === Number(user.id)),
            submissions: subs.filter((s) => Number(s.studentId) === Number(user.id)),
            tasks,
          });
        }

        cache = { works, genres, nodes, characters, gallery, outlines, availability: window.VF.studyAvailability(questions, tasks, user) };
        if (!works.length) {
          window.VF.renderEmpty(host, 'Chưa có tác phẩm nào', 'Kho tác phẩm đang trống hoặc chế độ giả lập Rỗng đang bật.');
          return;
        }
        if (params.has('workId') && !works.some(w => Number(w.id) === Number(params.get('workId')))) {
          window.VF.renderEmpty(host, 'Không tìm thấy tác phẩm', 'Hãy chọn lại từ kho học liệu.', 'Mở kho tác phẩm',
            () => { location.href = window.VF.url('index.html') + '#homeCatalogSection'; });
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
      document.getElementById('swCloseReadHost')?._vfReadCleanup?.();
      flushAnalysis();
      const currentUrl = new URL(window.location.href);
      currentUrl.searchParams.set('workId', String(work.id));
      currentUrl.searchParams.set('tab', activeTab);
      try { window.history.replaceState({}, '', currentUrl); } catch (_) {}
      const genre = cache.genres.find((g) => Number(g.id) === Number(work.genreId));
      const workNodes = cache.nodes.filter((n) => Number(n.workId) === Number(work.id));
      const workChars = cache.characters.filter((c) => Number(c.workId) === Number(work.id));
      const workGallery = cache.gallery.filter((g) => Number(g.workId) === Number(work.id));
      const teacherOutlines = cache.outlines.filter(
        (o) => Number(o.workId) === Number(work.id) && o.status === 'published'
      );
      const savedAnalysisCount = window.VFToolkit
        ? window.VFToolkit.getWorkArtifacts(work.id, { artifactType: 'analysis_worksheet' }).length
        : 0;

      host.innerHTML = `
        <div id="swStudyPathHost" class="zen-hide"></div>
        ${cache.availability(work.id).hasOpenTask ? '' : `
          <aside class="card mb-3 zen-hide vf-writing-notice">
            <strong>Chưa có đề viết đang mở cho bạn</strong>
            <p class="text-sm">Bạn vẫn có thể đọc, làm quiz và lập dàn ý. Bài đã nộp và yêu cầu sửa vẫn xem được trong mục Luyện viết.</p>
            <a class="btn btn--sm" href="${window.VF.url('index.html')}?ready=1">Tìm tác phẩm có quiz và đề mở</a>
          </aside>`}
        <details class="card card--heritage mb-3 zen-hide vf-fold" id="swOverview" ${activeTab === 'read' && !narrowReader.matches ? 'open' : ''}>
          <summary>Thông tin tác phẩm · ${window.VF.escapeHtml(work.title)}</summary>
          <div class="split-7-5" style="align-items:center;">
            <div>
              <div class="flex-gap mb-2">
                <span class="badge badge--primary">${window.VF.escapeHtml(work.textbookVolume || ('Văn ' + work.gradeLevel))}</span>
                ${work.weekInfo ? `<span class="badge badge--neutral">${window.VF.escapeHtml(work.weekInfo)}</span>` : ''}
                <span class="badge badge--warning">${window.VF.escapeHtml(genre ? genre.name : 'Ngữ văn')}</span>
                <span class="badge badge--success">${workNodes.length} mắt xích SVG</span>
                <span class="badge badge--neutral">${window.VF.escapeHtml(cache.availability(work.id).quiz)}</span>
                <span class="badge badge--neutral">${window.VF.escapeHtml(cache.availability(work.id).task)}</span>
              </div>
              <h2 style="font-size:1.65rem; margin-bottom:6px;">${window.VF.escapeHtml(work.title)}</h2>
              <p class="text-sm text-muted" style="margin:0 0 8px;">
                Tác giả: <strong>${window.VF.escapeHtml(work.author)}</strong> · Giai đoạn: ${window.VF.escapeHtml(work.era)}
              </p>
              <p style="margin:0 0 8px;"><strong>Chủ đề trọng tâm:</strong> ${window.VF.escapeHtml(work.theme)}</p>
              <p class="text-sm text-muted" style="margin:0 0 14px;">${window.VF.escapeHtml(work.summary)}</p>
              <div class="flex-gap">
                <a class="btn btn--sm" href="${window.VF.url('student-quiz.html')}?workId=${work.id}">${window.VF.icon('target')} Bước 4: Làm Quiz</a>
                <a class="btn btn--secondary btn--sm" href="${window.VF.url('student-outline.html')}?workId=${work.id}">${window.VF.icon('list')} Bước 5: Lập dàn ý</a>
                <a class="btn btn--sm" href="${window.VF.url('student-writing.html')}?workId=${work.id}">${window.VF.icon('pen')} Bước 6: Luyện viết</a>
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
        </details>


        <div class="tabs zen-hide" role="tablist" aria-label="Chế độ học tác phẩm">
          <button type="button" id="swTab-read" class="tab-btn ${activeTab === 'read' ? 'is-active' : ''}" role="tab" aria-selected="${activeTab === 'read'}" aria-controls="panelRead" tabindex="${activeTab === 'read' ? '0' : '-1'}" data-sw-tab="read">
            ${window.VF.icon('book')} 1. Đọc tác phẩm &amp; Zen
          </button>
          <button type="button" id="swTab-map" class="tab-btn ${activeTab === 'map' ? 'is-active' : ''}" role="tab" aria-selected="${activeTab === 'map'}" aria-controls="panelMap" tabindex="${activeTab === 'map' ? '0' : '-1'}" data-sw-tab="map">
            ${window.VF.icon('map')} 2. Bản đồ SVG (${workNodes.length})
          </button>
          <button type="button" id="swTab-analysis" class="tab-btn ${activeTab === 'analysis' ? 'is-active' : ''}" role="tab" aria-selected="${activeTab === 'analysis'}" aria-controls="panelAnalysis" tabindex="${activeTab === 'analysis' ? '0' : '-1'}" data-sw-tab="analysis">
            ${window.VF.icon('chart')} 3. Phân tích (<span id="swAnalysisTabCount">${savedAnalysisCount}</span>)
          </button>
          <button type="button" id="swTab-compare" class="tab-btn ${activeTab === 'compare' ? 'is-active' : ''}" role="tab" aria-selected="${activeTab === 'compare'}" aria-controls="panelCompare" tabindex="${activeTab === 'compare' ? '0' : '-1'}" data-sw-tab="compare">
            ${window.VF.icon('scale')} So sánh 2 tác phẩm
          </button>
          <button type="button" id="swTab-toolkit" class="tab-btn ${activeTab === 'toolkit' ? 'is-active' : ''}" role="tab" aria-selected="${activeTab === 'toolkit'}" aria-controls="panelToolkit" tabindex="${activeTab === 'toolkit' ? '0' : '-1'}" data-sw-tab="toolkit">
            ${window.VF.icon('pen')} Đọc hiểu ${window.VF.escapeHtml((window.VF.EXAM_CONFIG && window.VF.EXAM_CONFIG.readingScore) || '4,0')}đ &amp; Tu từ
          </button>
          <button type="button" id="swTab-gallery" class="tab-btn ${activeTab === 'gallery' ? 'is-active' : ''}" role="tab" aria-selected="${activeTab === 'gallery'}" aria-controls="panelGallery" tabindex="${activeTab === 'gallery' ? '0' : '-1'}" data-sw-tab="gallery">
            ${window.VF.icon('image')} Minh họa (${workGallery.length})
          </button>
        </div>

        <section id="panelRead" role="tabpanel" aria-labelledby="swTab-read" ${activeTab === 'read' ? '' : 'hidden'}>
          <h2 class="sr-only">Bước 1: Văn bản tác phẩm trong Chế độ Đọc phân tích sâu và Tập trung đọc</h2>
          <div id="swCloseReadHost"></div>
        </section>

        <section id="panelMap" class="zen-hide" role="tabpanel" aria-labelledby="swTab-map" ${activeTab === 'map' ? '' : 'hidden'}>
          <div id="swMapProgressStrip" class="mb-2"></div>
          <div class="flex-between mb-2">
            <h2 style="font-size:1.25rem; margin:0;">Bước 2: Bản đồ cấu trúc &amp; tuyến nhân vật tương tác</h2>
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
                : !workNodes.length ? '<p>Chưa có sự kiện được thêm vào bản đồ.</p>' : '<p class="text-sm text-muted" style="margin:0;">Các mắt xích đã được biểu diễn trực tiếp trên Bản đồ SVG phía trên.</p>'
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
                : !workNodes.length ? '<p>Chưa có hồ sơ nhân vật.</p>' : '<p class="text-sm text-muted" style="margin:0;">Tác phẩm thơ/chính luận tập trung vào mạch cảm xúc &amp; lập luận ở sơ đồ phía trên.</p>'
            }
          </div>
        </section>

        <section id="panelAnalysis" class="zen-hide" role="tabpanel" aria-labelledby="swTab-analysis" ${activeTab === 'analysis' ? '' : 'hidden'}>
          <h2 class="sr-only">Bước 3: Không gian Phân tích tác phẩm và Phiếu phân tích có hướng dẫn</h2>
          <div id="swAnalysisWorkspaceHost"></div>
        </section>

        <section id="panelCompare" class="zen-hide" role="tabpanel" aria-labelledby="swTab-compare" ${activeTab === 'compare' ? '' : 'hidden'}>
          <h2 class="sr-only">So sánh song song 2 tác phẩm Ngữ văn THPT</h2>
          <div id="swCompareHost"></div>
        </section>

        <section id="panelToolkit" class="zen-hide" role="tabpanel" aria-labelledby="swTab-toolkit" ${activeTab === 'toolkit' ? '' : 'hidden'}>
          <h2 class="sr-only">Từ điển Biện pháp tu từ và luyện Đọc hiểu 4 điểm ngoài SGK</h2>
          <div id="swToolkitHost"></div>
        </section>

        <section id="panelGallery" class="zen-hide" role="tabpanel" aria-labelledby="swTab-gallery" ${activeTab === 'gallery' ? '' : 'hidden'}>
          <h2 class="mb-2" style="font-size:1.25rem;">Tranh minh họa bối cảnh &amp; chi tiết đắt giá</h2>
          <div id="swGalleryHost"></div>
        </section>
      `;

      // Thanh tiến độ khám phá Bước 2 (Bản đồ SVG)
      function renderMapProgressStrip() {
        const stripEl = document.getElementById('swMapProgressStrip');
        if (!stripEl || !window.VFToolkit) return;
        const prog = window.VFToolkit.getWorkProgress(work.id);
        const exp = (prog.journey && prog.journey.mapExploration) || { characters: [], events: [], relations: [] };
        const totalExplored = exp.characters.length + exp.events.length + exp.relations.length;
        const isMapDone = Boolean(prog.record.map);
        stripEl.innerHTML = `
          <div class="card card--heritage vf-stage-confirm-bar" style="margin:0;">
            <div class="flex-between" style="flex-wrap:wrap; gap:10px;">
              <div>
                <div class="flex-gap mb-1">
                  <span class="badge ${isMapDone ? 'badge--success' : 'badge--primary'}">Bước 2 / 7 · Khám phá bản đồ</span>
                  <span class="badge badge--neutral">Nhân vật: ${exp.characters.length}</span>
                  <span class="badge badge--neutral">Sự kiện: ${exp.events.length}</span>
                  <span class="badge badge--neutral">Mối liên hệ: ${exp.relations.length}</span>
                </div>
                <p class="text-sm text-muted" style="margin:0;">
                  ${
                    !workNodes.length ? 'Chưa có bản đồ cho tác phẩm này. Bạn có thể sang phần phân tích và quay lại khi có học liệu.' : isMapDone
                      ? 'Bạn đã hoàn thành phần khám phá bản đồ. Có thể lưu thêm điểm nhấn rồi sang Bước 3.'
                      : 'Khám phá một mắt xích rồi xác nhận. Với truyện, bạn cũng có thể khám phá cả nhân vật và sự kiện để hoàn thành.'
                  }
                </p>
              </div>
              <div class="flex-gap">
                ${
                  !isMapDone && workNodes.length
                    ? `<button type="button" id="swBtnConfirmMap" class="btn btn--secondary btn--sm" ${totalExplored < 1 ? 'disabled title="Hãy nhấp khám phá ít nhất 1 mắt xích trên bản đồ trước"' : ''}>✓ Xác nhận đã khám phá</button>`
                    : ''
                }
                <button type="button" id="swBtnGoAnalysis" class="btn btn--primary btn--sm">Bước 3: Phân tích tác phẩm →</button>
              </div>
            </div>
          </div>
        `;
        const cfmBtn = document.getElementById('swBtnConfirmMap');
        if (cfmBtn) {
          cfmBtn.addEventListener('click', () => {
            const res = window.VFToolkit.confirmMapExploration(work.id, { title: work.title, author: work.author });
            window.VF.toast(res.message, res.ok ? 'success' : 'error');
            renderMapProgressStrip();
            refreshStudyPath();
          });
        }
        const goAnBtn = document.getElementById('swBtnGoAnalysis');
        if (goAnBtn) {
          goAnBtn.addEventListener('click', () => switchWorkTab('analysis'));
        }
      }

      // Bước 3: Không gian Phân tích tác phẩm (tái sử dụng dữ liệu Close Reading, Bản đồ & Ghi chú Bước 1)
      let activeAnalysisSection = 'theme';
      let editingWorksheetId = null;
      const analysisDraftKey = `vanflow_analysis_draft_v3_${user.id}_${work.id}`;

      function draftKey(id = editingWorksheetId) {
        return id ? analysisDraftKey + '_edit_' + id : analysisDraftKey;
      }

      function readAnalysisDraft() {
        const key = draftKey();
        if (analysisBuffers.has(key)) return analysisBuffers.get(key);
        try {
          const data = JSON.parse(localStorage.getItem(key) || 'null');
          return data && typeof data === 'object' && !Array.isArray(data) ? data : null;
        } catch (_) { return null; }
      }

      function writeAnalysisDraft(data) {
        const key = draftKey();
        const pill = document.getElementById('anAutosavePill');
        analysisBuffers.set(key, data);
        if (pill) pill.textContent = 'Đang lưu nháp…';
        clearTimeout(analysisTimer);
        pendingAnalysisSave = () => {
          try {
            localStorage.setItem(key, JSON.stringify(data));
            analysisBuffers.delete(key);
            if (pill) pill.textContent = 'Đã lưu nháp trên máy';
          } catch (_) {
            if (pill) pill.textContent = 'Chưa lưu được. Hãy sao chép nội dung trước khi rời trang.';
          }
        };
        analysisTimer = setTimeout(flushAnalysis, 350);
      }

      function clearAnalysisDraft(id = editingWorksheetId) {
        const key = draftKey(id);
        analysisBuffers.delete(key);
        try { localStorage.removeItem(key); } catch (_) {}
      }

      function renderAnalysisWorkspace() {
        flushAnalysis();
        const wsHost = document.getElementById('swAnalysisWorkspaceHost');
        if (!wsHost || !window.VFToolkit) return;

        const tk = window.VANFLOW_TOOLKIT || {};
        const closeNotes = (tk.CLOSE_READING && tk.CLOSE_READING[Number(work.id)]) || [];
        const profile = (tk.WORK_COMPARE_PROFILES && tk.WORK_COMPARE_PROFILES[Number(work.id)]) || {};
        const savedWorksheets = window.VFToolkit.getWorkArtifacts(work.id, { artifactType: 'analysis_worksheet' });
        const mapInsights = window.VFToolkit.getWorkArtifacts(work.id, { artifactType: 'map_insight' });
        const savedQuotes = window.VFToolkit.getWorkArtifacts(work.id, { artifactType: 'quotation' });
        const readingNotes = window.VFToolkit.loadState().bookmarks.filter(
          (b) => b && b.id && b.id.startsWith(`pnote-${work.id}-`)
        );
        const prog = window.VFToolkit.getWorkProgress(work.id);
        const isStage3Done = Boolean(prog.record.analysis);
        const tabCountEl = document.getElementById('swAnalysisTabCount');
        if (tabCountEl) tabCountEl.textContent = String(savedWorksheets.length);

        const editingItem = editingWorksheetId
          ? savedWorksheets.find((a) => a.artifactId === editingWorksheetId)
          : null;
        if (!editingItem) editingWorksheetId = null;
        const draft = readAnalysisDraft();
        const data = draft || editingItem?.data || {};
        const formVals = {
          category: data.category || activeAnalysisSection,
          mainIdea: data.mainIdea || '',
          evidence: data.evidence || '',
          explanation: data.explanation || '',
          significance: data.significance || '',
          relatedEntity: data.relatedEntity || '',
          reflection: data.reflection || '',
        };
        const draftNotice = analysisBuffers.has(draftKey()) ? 'Nháp chỉ còn trong trang này. Hãy sao chép trước khi thoát.'
          : draft ? 'Đã khôi phục nháp trên máy' : 'Tự lưu nháp khi gõ';

        const relatedSuggestions = [
          ...workChars.map((c) => c.name),
          ...workNodes.map((n) => n.label),
        ].filter(Boolean);

        // Dựng nội dung từng mục phân tích A–E tái sử dụng học liệu hiện có
        let sectionGuideHtml = '';
        if (activeAnalysisSection === 'theme') {
          sectionGuideHtml = `
            <div class="outline-item" style="margin:0;">
              <h4 style="margin:0 0 8px; font-size:1.02rem;">A. Chủ đề chính &amp; Giá trị tư tưởng</h4>
              <p class="text-sm" style="margin:0 0 8px;"><strong>Chủ đề trung tâm:</strong> ${window.VF.escapeHtml(work.theme || '—')}</p>
              <p class="text-sm" style="margin:0 0 8px;"><strong>Giá trị hiện thực:</strong> ${window.VF.escapeHtml(profile.realism || work.summary || 'Phản ánh chân thực bối cảnh đời sống và xã hội trong tác phẩm.')}</p>
              <p class="text-sm" style="margin:0 0 10px;"><strong>Giá trị nhân đạo:</strong> ${window.VF.escapeHtml(profile.humanism || 'Khẳng định phẩm chất, tình thương và khát vọng sống cao đẹp của con người.')}</p>
              <button type="button" class="btn btn--sm" data-an-fill-idea="${window.VF.escapeHtml(work.theme || '')}" data-an-fill-cat="theme">+ Đưa chủ đề vào Phiếu phân tích</button>
            </div>
          `;
        } else if (activeAnalysisSection === 'characters') {
          sectionGuideHtml = `
            <div style="display:grid; gap:10px;">
              ${
                workChars.length
                  ? workChars
                      .map(
                        (c) => `
                    <div class="outline-item" style="margin:0;">
                      <div class="flex-between mb-1">
                        <strong>${window.VF.escapeHtml(c.name)}</strong>
                        <span class="badge badge--primary">${window.VF.escapeHtml(c.role)}</span>
                      </div>
                      <p class="text-sm" style="margin:0 0 6px;">${window.VF.escapeHtml(c.detail)}</p>
                      <p class="text-sm text-muted" style="margin:0 0 8px;"><strong>Quan hệ:</strong> ${window.VF.escapeHtml(c.relation)}</p>
                      <button type="button" class="btn btn--sm" data-an-fill-entity="${window.VF.escapeHtml(c.name)}" data-an-fill-idea="${window.VF.escapeHtml('Phân tích diễn biến tâm lý và phẩm chất nhân vật ' + c.name)}" data-an-fill-ev="${window.VF.escapeHtml(c.quote || c.detail)}" data-an-fill-cat="characters">+ Dùng nhân vật này cho Phiếu phân tích</button>
                    </div>
                  `
                      )
                      .join('')
                  : '<p class="text-sm text-muted" style="margin:0;">Tác phẩm thơ/chính luận tập trung vào hình tượng trữ tình — hãy phân tích hình tượng trung tâm trong phiếu bên cạnh.</p>'
              }
              ${
                mapInsights.length
                  ? `
                <div class="outline-item" style="margin:0; border-left-color:var(--color-secondary);">
                  <strong class="text-sm">Điểm nhấn bạn đã lưu từ Bước 2 (Bản đồ SVG):</strong>
                  <ul style="margin:6px 0 0; padding-left:18px;" class="text-sm">
                    ${mapInsights
                      .map(
                        (m) => `
                      <li style="margin-bottom:6px;">
                        ${window.VF.escapeHtml(m.content)}
                        <button type="button" class="btn btn--sm" style="margin-left:6px;" data-an-fill-ev="${window.VF.escapeHtml(m.content)}" data-an-fill-entity="${window.VF.escapeHtml((m.data && m.data.label) || '')}" data-an-fill-cat="characters">+ Chèn</button>
                      </li>
                    `
                      )
                      .join('')}
                  </ul>
                </div>
              `
                  : ''
              }
            </div>
          `;
        } else if (activeAnalysisSection === 'events') {
          const evNodes = workNodes.filter((n) => n.type === 'event').sort((a, b) => (a.order || 0) - (b.order || 0));
          sectionGuideHtml = evNodes.length
            ? `
              <div style="display:grid; gap:10px;">
                ${evNodes
                  .map(
                    (ev, idx) => `
                  <div class="outline-item" style="margin:0;">
                    <div class="flex-between mb-1">
                      <strong>${idx + 1}. ${window.VF.escapeHtml(ev.label)}</strong>
                      <span class="badge badge--warning">Sự kiện #${idx + 1}</span>
                    </div>
                    <p class="text-sm text-muted" style="margin:0 0 8px;">${window.VF.escapeHtml(ev.detail)}</p>
                    <button type="button" class="btn btn--sm" data-an-fill-entity="${window.VF.escapeHtml(ev.label)}" data-an-fill-idea="${window.VF.escapeHtml('Ý nghĩa bước ngoặt: ' + ev.label)}" data-an-fill-ev="${window.VF.escapeHtml(ev.detail)}" data-an-fill-cat="events">+ Chọn sự kiện này để phân tích</button>
                  </div>
                `
                  )
                  .join('')}
              </div>
            `
            : '<p class="text-sm text-muted" style="margin:0;">Hãy ghi nhận mạch cảm xúc hoặc tình huống chính của tác phẩm vào phiếu phân tích bên cạnh.</p>';
        } else if (activeAnalysisSection === 'techniques') {
          sectionGuideHtml = `
            <div style="display:grid; gap:10px;">
              ${
                profile.style || profile.symbol
                  ? `
                <div class="outline-item" style="margin:0;">
                  <p class="text-sm" style="margin:0 0 6px;"><strong>Bút pháp &amp; Giọng điệu:</strong> ${window.VF.escapeHtml(profile.style || '—')}</p>
                  <p class="text-sm" style="margin:0 0 8px;"><strong>Biểu tượng / Chi tiết đặc sắc:</strong> ${window.VF.escapeHtml(profile.symbol || '—')}</p>
                  <button type="button" class="btn btn--sm" data-an-fill-idea="${window.VF.escapeHtml('Đặc sắc nghệ thuật: ' + (profile.style || ''))}" data-an-fill-ev="${window.VF.escapeHtml(profile.symbol || '')}" data-an-fill-cat="techniques">+ Chuyển sang Phiếu phân tích</button>
                </div>
              `
                  : ''
              }
              ${
                closeNotes.length
                  ? closeNotes
                      .map(
                        (cn) => `
                    <div class="outline-item" style="margin:0;">
                      <div class="flex-between mb-1">
                        <strong>${window.VF.escapeHtml(cn.device)}</strong>
                        <span class="badge badge--primary">Đọc phân tích sâu</span>
                      </div>
                      <p class="text-sm" style="margin:0 0 4px; color:var(--color-primary);">“${window.VF.escapeHtml(cn.phrase)}”</p>
                      <p class="text-sm text-muted" style="margin:0 0 8px;">${window.VF.escapeHtml(cn.analysis)}</p>
                      <button type="button" class="btn btn--sm" data-an-fill-idea="${window.VF.escapeHtml('Tác dụng của ' + cn.device)}" data-an-fill-ev="${window.VF.escapeHtml('“' + cn.phrase + '”')}" data-an-fill-exp="${window.VF.escapeHtml(cn.analysis)}" data-an-fill-cat="techniques">+ Mang vào Phiếu phân tích</button>
                    </div>
                  `
                      )
                      .join('')
                  : '<p class="text-sm text-muted" style="margin:0;">Hãy phân tích ngôi kể, điểm nhìn, hình ảnh, ngôn ngữ và kết cấu của tác phẩm trong phiếu bên cạnh.</p>'
              }
            </div>
          `;
        } else {
          // Section E: Evidence & quotations from Stage 1 + work featuredQuote
          sectionGuideHtml = `
            <div style="display:grid; gap:10px;">
              ${
                work.featuredQuote && work.featuredQuote.text
                  ? `
                <div class="outline-item" style="margin:0;">
                  <div class="text-sm" style="font-style:italic; color:var(--text-heading); margin-bottom:6px;">“${window.VF.escapeHtml(work.featuredQuote.text)}”</div>
                  <button type="button" class="btn btn--sm" data-an-fill-ev="${window.VF.escapeHtml(work.featuredQuote.text)}" data-an-fill-cat="evidence">+ Dùng trích dẫn tiêu biểu này</button>
                </div>
              `
                  : ''
              }
              ${savedQuotes
                .map(
                  (q) => `
                <div class="outline-item" style="margin:0;">
                  <span class="badge badge--success mb-1">Trích dẫn đã lưu ở Bước 1</span>
                  <div class="text-sm" style="font-style:italic; margin-bottom:6px;">“${window.VF.escapeHtml(q.content)}”</div>
                  <button type="button" class="btn btn--sm" data-an-fill-ev="${window.VF.escapeHtml(q.content)}" data-an-fill-cat="evidence">+ Chèn làm dẫn chứng</button>
                </div>
              `
                )
                .join('')}
              ${readingNotes
                .map(
                  (n) => `
                <div class="outline-item" style="margin:0;">
                  <span class="badge badge--neutral mb-1">Ghi chú đọc cá nhân</span>
                  <div class="text-sm" style="margin-bottom:6px;">${window.VF.escapeHtml(n.content)}</div>
                  <button type="button" class="btn btn--sm" data-an-fill-exp="${window.VF.escapeHtml(n.content)}" data-an-fill-cat="evidence">+ Dùng làm ý lý giải</button>
                </div>
              `
                )
                .join('')}
              ${
                !savedQuotes.length && !readingNotes.length
                  ? '<p class="text-sm text-muted" style="margin:0;">Bạn chưa lưu trích dẫn/ghi chú riêng ở Bước 1. Có thể quay lại Bước 1 hoặc nhập thẳng trích dẫn vào Phiếu phân tích bên cạnh.</p>'
                  : ''
              }
            </div>
          `;
        }

        wsHost.innerHTML = `
          <div class="card card--heritage mb-3">
            <div class="flex-between" style="flex-wrap:wrap; gap:12px;">
              <div>
                <div class="flex-gap mb-1">
                  <span class="badge ${isStage3Done ? 'badge--success' : 'badge--primary'}">Bước 3 / 7 · Không gian Phân tích tác phẩm</span>
                  <span class="badge badge--neutral">${savedWorksheets.length} phiếu phân tích đã lưu</span>
                  <span class="badge badge--neutral">${readingNotes.length + savedQuotes.length + mapInsights.length} học liệu từ Bước 1–2</span>
                </div>
                <p class="text-sm text-muted" style="margin:0;">
                  ${
                    isStage3Done
                      ? 'Bạn đã hoàn thành Bước 3! Toàn bộ phiếu phân tích dưới đây đã sẵn sàng để mang sang Bước 5 (Lập dàn ý) và Bước 6 (Luyện viết).'
                      : 'Tái sử dụng ghi chú Bước 1 & điểm nhấn Bản đồ Bước 2 để lập tối thiểu 1 Phiếu phân tích có cấu trúc — lưu thành công sẽ hoàn thành Bước 3.'
                  }
                </p>
              </div>
              <div class="flex-gap">
                <a class="btn btn--primary btn--sm" href="${window.VF.url('student-quiz.html')}?workId=${work.id}">Bước 4: Làm Quiz →</a>
                <a class="btn btn--secondary btn--sm" href="${window.VF.url('student-outline.html')}?workId=${work.id}">Mang sang Bước 5: Dàn ý →</a>
              </div>
            </div>
          </div>

          <div class="split-7-5 mb-3" style="align-items:start;">
            <div class="card">
              <div class="card__header">
                <h3 class="card__title">Học liệu phân tích theo 5 phương diện (A → E)</h3>
              </div>
              <div class="flex-gap mb-3" role="group" aria-label="Chọn 5 mục phân tích tác phẩm">
                ${window.VFToolkit.ANALYSIS_CATEGORIES.map(
                  (c) => `
                  <button type="button" class="chip-btn ${activeAnalysisSection === c.key ? 'is-active' : ''}" data-an-sec="${c.key}" aria-pressed="${activeAnalysisSection === c.key}">
                    ${window.VF.escapeHtml(c.label)}
                  </button>
                `
                ).join('')}
              </div>
              ${sectionGuideHtml}
            </div>

            <div class="card card--heritage">
              <div class="flex-between mb-2">
                <h3 class="card__title">${editingItem ? 'Chỉnh sửa Phiếu phân tích' : 'Phiếu phân tích có hướng dẫn'}</h3>
                <span class="vf-autosave-pill" id="anAutosavePill" role="status">${draftNotice}</span>
                ${editingItem ? '<button type="button" id="btnAnCancelEdit" class="btn btn--sm">Hủy sửa</button>' : ''}
              </div>
              <div id="anErrorBox" class="vf-inline-alert vf-inline-alert--error mb-2" role="alert" hidden></div>

              <form id="vfAnalysisForm" novalidate>
                <div class="grid-2">
                  <div class="form-group">
                    <label class="form-label" for="anCategory">Mục phân tích</label>
                    <select id="anCategory" class="form-control">
                      ${window.VFToolkit.ANALYSIS_CATEGORIES.map(
                        (c) =>
                          `<option value="${c.key}" ${formVals.category === c.key ? 'selected' : ''}>${window.VF.escapeHtml(c.label)}</option>`
                      ).join('')}
                    </select>
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="anRelated">Nhân vật / Sự kiện liên quan</label>
                    <input id="anRelated" class="form-control" list="anRelatedList" type="text" value="${window.VF.escapeHtml(formVals.relatedEntity)}" placeholder="VD: Mị, Đêm tình mùa xuân...">
                    <datalist id="anRelatedList">
                      ${relatedSuggestions.map((s) => `<option value="${window.VF.escapeHtml(s)}"></option>`).join('')}
                    </datalist>
                  </div>
                </div>

                <div class="form-group">
                  <label class="form-label" for="anMainIdea">Ý chính / Luận điểm phân tích *</label>
                  <input id="anMainIdea" class="form-control" type="text" value="${window.VF.escapeHtml(formVals.mainIdea)}" placeholder="Nêu rõ luận điểm ngắn gọn, sắc nét về tác phẩm..." required>
                </div>

                <div class="form-group">
                  <label class="form-label" for="anEvidence">Dẫn chứng &amp; Trích dẫn minh họa</label>
                  <textarea id="anEvidence" class="form-control" rows="2" placeholder="Trích câu văn/câu thơ hoặc chi tiết nghệ thuật đắt giá...">${window.VF.escapeHtml(formVals.evidence)}</textarea>
                </div>

                <div class="form-group">
                  <label class="form-label" for="anExplanation">Lý giải &amp; Phân tích của riêng bạn *</label>
                  <textarea id="anExplanation" class="form-control" rows="3" placeholder="Cắt nghĩa vì sao chi tiết/nghệ thuật này hay và góp phần làm nổi bật chủ đề...">${window.VF.escapeHtml(formVals.explanation)}</textarea>
                </div>

                <div class="grid-2">
                  <div class="form-group">
                    <label class="form-label" for="anSignificance">Ý nghĩa nghệ thuật &amp; tư tưởng</label>
                    <input id="anSignificance" class="form-control" type="text" value="${window.VF.escapeHtml(formVals.significance)}" placeholder="Khẳng định giá trị nhân đạo / tài năng tác giả...">
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="anReflection">Liên hệ / Suy ngẫm cá nhân</label>
                    <input id="anReflection" class="form-control" type="text" value="${window.VF.escapeHtml(formVals.reflection)}" placeholder="Bài học hoặc góc nhìn mở rộng...">
                  </div>
                </div>

                <div class="flex-between mt-2">
                  <span class="text-sm text-muted">Phiếu đã lưu có thể chọn nhập thẳng vào Bước 5 (Dàn ý).</span>
                  <button type="submit" id="btnSaveAnalysisWs" class="btn btn--primary btn--sm">
                    ${editingItem ? '✓ Cập nhật phiếu phân tích' : '✓ Lưu phiếu phân tích'}
                  </button>
                </div>
              </form>
            </div>
          </div>

          <section class="card" aria-labelledby="savedAnalysisHeading">
            <div class="card__header">
              <h3 id="savedAnalysisHeading" class="card__title">Phiếu phân tích bạn đã lưu cho “${window.VF.escapeHtml(work.title)}” (${savedWorksheets.length})</h3>
              <a class="btn btn--sm" href="${window.VF.url('student-outline.html')}?workId=${work.id}">Nhập sang Lập dàn ý →</a>
            </div>
            ${
              savedWorksheets.length
                ? `
              <div class="grid-2">
                ${savedWorksheets
                  .map((a) => {
                    const d = a.data || {};
                    const catObj = window.VFToolkit.ANALYSIS_CATEGORIES.find((c) => c.key === d.category);
                    return `
                      <article class="outline-item" style="margin:0;">
                        <div class="flex-between mb-1">
                          <span class="badge badge--primary">${window.VF.escapeHtml(catObj ? catObj.short : 'Phân tích')}</span>
                          ${d.relatedEntity ? `<span class="badge badge--neutral">${window.VF.escapeHtml(d.relatedEntity)}</span>` : ''}
                        </div>
                        <strong style="display:block; margin-bottom:6px;">${window.VF.escapeHtml(d.mainIdea || a.title)}</strong>
                        ${d.evidence ? `<p class="text-sm" style="margin:0 0 6px; font-style:italic; color:var(--color-primary);">“${window.VF.escapeHtml(d.evidence)}”</p>` : ''}
                        ${d.explanation ? `<p class="text-sm" style="margin:0 0 6px;">${window.VF.escapeHtml(d.explanation)}</p>` : ''}
                        ${d.significance ? `<p class="text-sm text-muted" style="margin:0 0 6px;"><strong>Ý nghĩa:</strong> ${window.VF.escapeHtml(d.significance)}</p>` : ''}
                        ${d.reflection ? `<p class="text-sm text-muted" style="margin:0 0 8px;"><strong>Liên hệ:</strong> ${window.VF.escapeHtml(d.reflection)}</p>` : ''}
                        <div class="flex-gap">
                          <button type="button" class="btn btn--sm" data-an-edit="${window.VF.escapeHtml(a.artifactId)}">Chỉnh sửa</button>
                          <button type="button" class="btn btn--sm" data-an-copy="${window.VF.escapeHtml(a.content)}">Sao chép</button>
                          <button type="button" class="btn btn--danger btn--sm" data-an-del="${window.VF.escapeHtml(a.artifactId)}">Xóa</button>
                        </div>
                      </article>
                    `;
                  })
                  .join('')}
              </div>
            `
                : '<p class="text-sm text-muted" style="margin:0;">Chưa có phiếu phân tích nào được lưu. Hãy chọn 1 mục ở cột bên trái hoặc điền vào Phiếu phân tích có hướng dẫn để hoàn thành Bước 3!</p>'
            }
          </section>
        `;

        // Gắn sự kiện cho 5 mục phân tích và nút chèn nhanh từ học liệu sang biểu mẫu
        wsHost.querySelectorAll('[data-an-sec]').forEach((b) => {
          b.addEventListener('click', () => {
            activeAnalysisSection = b.dataset.anSec;
            renderAnalysisWorkspace();
            wsHost.querySelector('[data-an-sec].is-active')?.focus({ preventScroll: true });
          });
        });

        const getFormSnapshot = () => ({
          category: (document.getElementById('anCategory') || {}).value || activeAnalysisSection,
          relatedEntity: (document.getElementById('anRelated') || {}).value || '',
          mainIdea: (document.getElementById('anMainIdea') || {}).value || '',
          evidence: (document.getElementById('anEvidence') || {}).value || '',
          explanation: (document.getElementById('anExplanation') || {}).value || '',
          significance: (document.getElementById('anSignificance') || {}).value || '',
          reflection: (document.getElementById('anReflection') || {}).value || '',
        });

        wsHost.querySelectorAll('[data-an-fill-cat]').forEach((b) => {
          b.addEventListener('click', () => {
            const catEl = document.getElementById('anCategory');
            const ideaEl = document.getElementById('anMainIdea');
            const evEl = document.getElementById('anEvidence');
            const expEl = document.getElementById('anExplanation');
            const relEl = document.getElementById('anRelated');
            if (catEl && b.dataset.anFillCat) catEl.value = b.dataset.anFillCat;
            if (ideaEl && b.dataset.anFillIdea && !ideaEl.value.trim()) ideaEl.value = b.dataset.anFillIdea;
            if (evEl && b.dataset.anFillEv) {
              evEl.value = evEl.value.trim() ? `${evEl.value.trim()}\n${b.dataset.anFillEv}` : b.dataset.anFillEv;
            }
            if (expEl && b.dataset.anFillExp && !expEl.value.trim()) expEl.value = b.dataset.anFillExp;
            if (relEl && b.dataset.anFillEntity) relEl.value = b.dataset.anFillEntity;
            writeAnalysisDraft(getFormSnapshot());
            window.VF.toast('Đã đưa học liệu vào Phiếu phân tích — hãy bổ sung suy nghĩ riêng rồi bấm Lưu!', 'info');
            if (ideaEl) ideaEl.focus();
          });
        });

        const formEl = document.getElementById('vfAnalysisForm');
        if (formEl) {
          formEl.addEventListener('input', () => writeAnalysisDraft(getFormSnapshot()));

          formEl.addEventListener('submit', (e) => {
            e.preventDefault();
            const errBox = document.getElementById('anErrorBox');
            if (errBox) errBox.hidden = true;
            flushAnalysis();
            const snap = getFormSnapshot();
            const res = window.VFToolkit.saveAnalysisWorksheet(
              work.id,
              { ...snap, artifactId: editingWorksheetId || undefined },
              { title: work.title, author: work.author }
            );
            if (!res.ok) {
              if (errBox) {
                errBox.textContent = res.message || 'Không thể lưu phiếu phân tích.';
                errBox.hidden = false;
              }
              window.VF.toast(res.message || 'Không thể lưu phiếu phân tích.', 'error');
              return;
            }
            clearAnalysisDraft();
            editingWorksheetId = null;
            window.VF.toast(res.message, 'success');
            renderAnalysisWorkspace();
            refreshStudyPath();
          });
        }

        const cancelEditBtn = document.getElementById('btnAnCancelEdit');
        if (cancelEditBtn) {
          cancelEditBtn.addEventListener('click', () => {
            flushAnalysis();
            clearAnalysisDraft();
            editingWorksheetId = null;
            renderAnalysisWorkspace();
          });
        }

        wsHost.querySelectorAll('[data-an-edit]').forEach((b) => {
          b.addEventListener('click', () => {
            editingWorksheetId = b.dataset.anEdit;
            renderAnalysisWorkspace();
          });
        });

        wsHost.querySelectorAll('[data-an-copy]').forEach((b) => {
          b.addEventListener('click', () => window.VFToolkit.copyText(b.dataset.anCopy, 'Đã sao chép nội dung phiếu phân tích!'));
        });

        wsHost.querySelectorAll('[data-an-del]').forEach((b) => {
          b.addEventListener('click', async () => {
            const ok = await window.VF.confirmDialog({
              title: 'Xóa phiếu phân tích này?',
              message: 'Phiếu phân tích sẽ bị xóa khỏi học liệu tác phẩm. Nếu xóa hết phiếu, Bước 3 sẽ quay về trạng thái chưa hoàn thành.',
              confirmLabel: 'Xóa phiếu',
              cancelLabel: 'Giữ lại',
              danger: true,
            });
            if (!ok) return;
            flushAnalysis();
            if (!window.VFToolkit.deleteAnalysisWorksheet(b.dataset.anDel).ok) return;
            clearAnalysisDraft(b.dataset.anDel);
            if (editingWorksheetId === b.dataset.anDel) editingWorksheetId = null;
            window.VF.toast('Đã xóa phiếu phân tích.', 'info');
            renderAnalysisWorkspace();
            refreshStudyPath();
          });
        });
      }

      function refreshStudyPath() {
        const spHost = document.getElementById('swStudyPathHost');
        if (!spHost || !window.VFToolkit) return;
        const stepForTab = activeTab === 'read' ? 'read' : activeTab === 'map' ? 'map' : activeTab === 'analysis' ? 'analysis' : 'read';
        window.VFToolkit.renderWorkStudyPath(spHost, work, {
          activeStep: stepForTab,
          isStudent: true,
          inPageSteps: ['read', 'map', 'analysis'],
          onSelectInPageStep: (stepKey) => switchWorkTab(stepKey),
        });
      }

      // Chuyển tab mượt (KHÔNG tự đánh dấu hoàn thành Bước 1 khi mở tab Đọc!)
      function switchWorkTab(nextTab) {
        flushAnalysis();
        activeTab = nextTab;
        const overview = document.getElementById('swOverview');
        if (overview) overview.open = false;
        const tab = document.getElementById('swTab-' + nextTab);
        if (tab) {
          tab.focus({ preventScroll: true });
          requestAnimationFrame(() => {
            if (tab === document.activeElement && activeTab === nextTab) {
              tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
            }
          });
        }
        host.querySelectorAll('[data-sw-tab]').forEach((b) => {
          const on = b.dataset.swTab === activeTab;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-selected', String(on));
          b.setAttribute('tabindex', on ? '0' : '-1');
        });
        document.getElementById('panelRead').hidden = activeTab !== 'read';
        document.getElementById('panelMap').hidden = activeTab !== 'map';
        document.getElementById('panelAnalysis').hidden = activeTab !== 'analysis';
        document.getElementById('panelCompare').hidden = activeTab !== 'compare';
        document.getElementById('panelToolkit').hidden = activeTab !== 'toolkit';
        document.getElementById('panelGallery').hidden = activeTab !== 'gallery';

        try {
          window.history.replaceState({}, '', `${window.VF.url('student-work-view.html')}?workId=${work.id}&tab=${activeTab}`);
        } catch (_) {}

        if (window.VFToolkit && ['read', 'map', 'analysis'].includes(activeTab)) {
          if (activeTab === 'read') {
            window.VFToolkit.recordReadingProgress(work.id, {}, { title: work.title, author: work.author });
          } else {
            window.VFToolkit.recordStudyActivity({ workId: work.id, title: work.title, author: work.author, stepKey: activeTab });
          }
          if (activeTab === 'analysis') renderAnalysisWorkspace();
          if (activeTab === 'map') renderMapProgressStrip();
          refreshStudyPath();
        }
      }

      // Gắn Close Reading (Bước 1), So sánh, Công cụ & Không gian Phân tích (Bước 3)
      if (window.VFToolkit) {
        window.VFToolkit.renderCloseReading(document.getElementById('swCloseReadHost'), work, {
          isStudent: true,
          onProgressChange: () => {
            refreshStudyPath();
            renderAnalysisWorkspace();
          },
          onNextStage: (nextKey, quotation) => {
            switchWorkTab(nextKey);
            if (nextKey !== 'analysis' || !quotation) return;
            const evidence = document.getElementById('anEvidence');
            if (evidence && !evidence.value.includes(quotation)) {
              evidence.value = [evidence.value.trim(), quotation].filter(Boolean).join('\n');
              evidence.dispatchEvent(new Event('input', { bubbles: true }));
            }
            if (evidence) {
              evidence.focus({ preventScroll: true });
              evidence.scrollIntoView({ block: 'center', behavior: 'instant' });
            }
          },
        });
        window.VFToolkit.renderCompareWorks(document.getElementById('swCompareHost'), cache.works, work.id);
        window.VFToolkit.renderStudyToolkitHub(document.getElementById('swToolkitHost'));
        renderAnalysisWorkspace();
        renderMapProgressStrip();
      }

      // Gắn Bản đồ SVG tương tác dùng chung (Bước 2: ghi nhận khám phá thực chất + lưu nhận xét sang Bước 3)
      window.VanFlowSvgMap.mountInteractiveMap({
        stageEl: document.getElementById('swMapStage'),
        detailEl: document.getElementById('swMapDetail'),
        filterEl: document.getElementById('swMapFilter'),
        nodes: workNodes,
        characters: workChars,
        workTitle: work.title,
        onExplore: (ev) => {
          if (!window.VFToolkit) return;
          const res = window.VFToolkit.recordMapExploration(work.id, ev, { title: work.title, author: work.author });
          if (res.justCompleted) {
            window.VF.toast('Tuyệt vời! Bạn đã khám phá đủ mắt xích và hoàn thành Bước 2 — Bản đồ SVG!', 'success');
          }
          renderMapProgressStrip();
          refreshStudyPath();
        },
        onSaveInsight: (payload) => {
          if (!window.VFToolkit) return;
          const res = window.VFToolkit.saveMapInsight(work.id, payload, { title: work.title, author: work.author });
          if (res.ok) {
            window.VF.toast(`Đã lưu điểm nhấn "${payload.label}" sang Bước 3 (Phân tích)!`, 'success');
            renderAnalysisWorkspace();
            refreshStudyPath();
          }
        },
      });

      // Gắn Gallery minh họa
      window.VF.renderGalleryGrid(
        document.getElementById('swGalleryHost'),
        workGallery,
        'Chưa có tranh minh họa bổ sung cho tác phẩm này.'
      );

      // Ghi nhận hoạt động học hiện tại (CHỈ ghi in_progress, TUYỆT ĐỐI KHÔNG tự đánh dấu xong Bước 1!)
      if (window.VFToolkit) {
        if (activeTab === 'read') {
          window.VFToolkit.recordReadingProgress(work.id, {}, { title: work.title, author: work.author });
        } else {
          window.VFToolkit.recordStudyActivity({
            workId: work.id,
            title: work.title,
            author: work.author,
            stepKey: ['map', 'analysis'].includes(activeTab) ? activeTab : 'read',
          });
        }
        refreshStudyPath();
      }

      // Chuyển tab mượt & kích hoạt điều hướng bàn phím ngay lập tức
      host.querySelectorAll('[data-sw-tab]').forEach((btn) => {
        btn.addEventListener('click', () => switchWorkTab(btn.dataset.swTab));
      });
      window.VF.enhanceTablist(host.querySelector('[role="tablist"]'));
    }

    readyFilter.addEventListener('change', () => gradeFilter.dispatchEvent(new Event('change')));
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
        if (searchDropdown.hidden) {
          openDropdown(false);
          if (lastFiltered.length) syncActiveOption(0, { scroll: true, announce: true });
        } else if (lastFiltered.length) {
          const nextIdx = highlightedIdx < 0 ? 0 : (highlightedIdx + 1) % lastFiltered.length;
          syncActiveOption(nextIdx, { scroll: true, announce: true });
        }
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (searchDropdown.hidden) {
          openDropdown(false);
          if (lastFiltered.length) syncActiveOption(lastFiltered.length - 1, { scroll: true, announce: true });
        } else if (lastFiltered.length) {
          const nextIdx = highlightedIdx <= 0 ? lastFiltered.length - 1 : highlightedIdx - 1;
          syncActiveOption(nextIdx, { scroll: true, announce: true });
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
