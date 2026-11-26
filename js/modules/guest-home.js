/* ==========================================================================
   MODULE MÀN HÌNH 01: TRANG CHỦ KHÁCH (js/modules/guest-home.js)
   Tệp HTML: index.html | Vai trò: Khách | CRUD: R | Phụ trách: SV1
   ========================================================================== */

(function () {
  'use strict';

  const state = {
    genres: [],
    works: [],
    selectedGenreId: 'all',
    selectedGrade: 'all',
    keyword: '',
  };

  const worksContainer = document.getElementById('worksContainer');
  const genreTabs = document.getElementById('genreTabs');
  const searchForm = document.getElementById('searchForm');
  const keywordInput = document.getElementById('keywordInput');
  const gradeFilter = document.getElementById('gradeFilter');
  const clearFilterBtn = document.getElementById('clearFilterBtn');

  async function loadPageData() {
    VF.renderLoading(worksContainer, 'Đang tải danh mục thể loại và tác phẩm nổi bật...');
    try {
      const [genres, works, outlines, quizzes] = await Promise.all([
        VanFlowAPI.getAll('genres', { filters: { status: 'visible' }, sortBy: 'order' }),
        VanFlowAPI.getAll('works', { filters: { status: 'published' } }),
        VanFlowAPI.getAll('outlines', { filters: { status: 'published' }, ignoreDemoState: true }),
        VanFlowAPI.getAll('quizQuestions', { ignoreDemoState: true }),
      ]);

      state.genres = genres;
      state.works = works;

      document.getElementById('statWorks').textContent = works.length;
      document.getElementById('statGenres').textContent = genres.length;
      document.getElementById('statOutlines').textContent = outlines.length;
      document.getElementById('statQuizzes').textContent = quizzes.length;

      renderGenreTabs();
      renderWorks();
    } catch (err) {
      VF.renderError(worksContainer, err.message, loadPageData);
    }
  }

  function renderGenreTabs() {
    const tabsHtml = [
      `<button type="button" role="tab" class="tab-btn ${state.selectedGenreId === 'all' ? 'is-active' : ''}" data-genre="all">
        Tất cả thể loại (${state.works.length})
      </button>`,
      ...state.genres.map((g) => {
        const count = state.works.filter((w) => Number(w.genreId) === Number(g.id)).length;
        const active = String(state.selectedGenreId) === String(g.id);
        return `<button type="button" role="tab" class="tab-btn ${active ? 'is-active' : ''}" data-genre="${g.id}" title="${VF.escapeHtml(g.description || '')}">
          ${VF.escapeHtml(g.name)} (${count})
        </button>`;
      }),
    ].join('');
    genreTabs.innerHTML = tabsHtml;
  }

  function getFilteredWorks() {
    return state.works.filter((w) => {
      const matchGenre = state.selectedGenreId === 'all' || String(w.genreId) === String(state.selectedGenreId);
      const matchGrade = state.selectedGrade === 'all' || String(w.gradeLevel) === String(state.selectedGrade);
      const kw = state.keyword.toLowerCase();
      const matchKw =
        !kw ||
        String(w.title).toLowerCase().includes(kw) ||
        String(w.author).toLowerCase().includes(kw) ||
        String(w.theme).toLowerCase().includes(kw);
      return matchGenre && matchGrade && matchKw;
    });
  }

  function renderWorks() {
    const filtered = getFilteredWorks();
    if (!filtered.length) {
      VF.renderEmpty(
        worksContainer,
        'Không tìm thấy tác phẩm phù hợp',
        'Thử chọn lại thể loại khác hoặc xóa bộ lọc tìm kiếm để xem toàn bộ tác phẩm.',
        'Xóa bộ lọc',
        resetFilters
      );
      return;
    }

    const genreMap = Object.fromEntries(state.genres.map((g) => [g.id, g.name]));
    worksContainer.innerHTML = `
      <div class="grid-3">
        ${filtered
          .map(
            (w) => `
          <article class="card" style="display:flex; flex-direction:column; justify-content:space-between;">
            <div>
              <div class="flex-between mb-2">
                <span class="badge badge--primary">${VF.escapeHtml(genreMap[w.genreId] || 'Văn học')}</span>
                <span class="text-sm text-muted">Lớp ${VF.escapeHtml(w.gradeLevel || 12)}</span>
              </div>
              <h3 class="card__title" style="font-size:1.25rem; margin-bottom:4px;">${VF.escapeHtml(w.title)}</h3>
              <p class="text-sm text-muted" style="margin-top:0;">Tác giả: <strong>${VF.escapeHtml(w.author)}</strong></p>
              <p class="text-sm">${VF.escapeHtml(w.summary || w.content.slice(0, 130) + '...')}</p>
              <p class="text-sm text-muted"><strong>Chủ đề:</strong> ${VF.escapeHtml(w.theme)}</p>
            </div>
            <div class="flex-gap mt-2">
              <a class="btn btn--primary btn--sm" href="${VF.url(`visitor-preview.html?workId=${w.id}`)}">Đọc thử &amp; Xem bản đồ</a>
              ${w.featured ? '<span class="badge badge--warning">★ Tiêu biểu</span>' : ''}
            </div>
          </article>`
          )
          .join('')}
      </div>
    `;
  }

  function resetFilters() {
    state.selectedGenreId = 'all';
    state.selectedGrade = 'all';
    state.keyword = '';
    keywordInput.value = '';
    gradeFilter.value = 'all';
    VF.clearFormErrors(searchForm);
    renderGenreTabs();
    renderWorks();
  }

  genreTabs.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-genre]');
    if (!btn) return;
    state.selectedGenreId = btn.dataset.genre;
    renderGenreTabs();
    renderWorks();
  });

  searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const check = VF.validateForm(searchForm, [
      {
        name: 'keyword',
        label: 'Từ khóa tìm kiếm',
        custom: (val) => (val.length === 1 ? 'Vui lòng nhập tối thiểu 2 ký tự để tìm kiếm chính xác.' : ''),
      },
    ]);
    if (!check.valid) return;
    state.keyword = check.data.keyword;
    state.selectedGrade = gradeFilter.value;
    renderWorks();
  });

  gradeFilter.addEventListener('change', () => {
    state.selectedGrade = gradeFilter.value;
    renderWorks();
  });

  clearFilterBtn.addEventListener('click', resetFilters);

  VF.initGuestLayout('index').then(loadPageData);
})();
