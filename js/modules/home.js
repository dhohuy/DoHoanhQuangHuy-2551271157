/* ==========================================================================
   VĂNFLOW — LOGIC TRANG CHỦ KHÁCH (js/modules/home.js -> index.html)
   Phụ trách chính: SV1 (Khách & Điều hướng phân luồng Văn 10/11/12)
   ========================================================================== */

(function (window, document) {
  'use strict';

  document.addEventListener('DOMContentLoaded', async () => {
    const params = new URLSearchParams(window.location.search);
    const initialGrade = params.get('grade') || 'all';
    const initialTrack = params.get('track') || 'all';

    await window.VF.initGuestLayout('index', {
      activeGrade: initialGrade !== 'all' ? initialGrade : '',
      activeTrack: initialTrack !== 'all' ? initialTrack : '',
    });

    const worksHost = document.getElementById('homeWorksGrid');
    const galleryHost = document.getElementById('homeGalleryGrid');
    const quoteHost = document.getElementById('homeFeaturedQuote');
    const resultMeta = document.getElementById('homeResultMeta');
    const gradeSel = document.getElementById('filterGrade');
    const trackSel = document.getElementById('filterTrack');
    const genreSel = document.getElementById('filterGenre');
    const searchInp = document.getElementById('filterSearch');
    const resetBtn = document.getElementById('btnResetFilters');

    if (gradeSel && initialGrade !== 'all') gradeSel.value = initialGrade;
    if (trackSel && initialTrack !== 'all') trackSel.value = initialTrack;

    let genres = [];
    let allGallery = [];

    async function loadDataAndRender() {
      window.VF.renderLoading(worksHost, 'Đang mở kho tác phẩm Ngữ văn THPT...');
      if (galleryHost) window.VF.renderLoading(galleryHost, 'Đang tải bộ sưu tập minh họa...');

      try {
        const [genreList, worksList, galleryList, quizList, nodeList] = await Promise.all([
          window.VF.api.getAll('genres', { delay: 60 }),
          window.VF.api.getAll('works', {
            filters: {
              gradeLevel: gradeSel.value,
              curriculumTrack: trackSel.value,
              genreId: genreSel.value,
            },
            search: searchInp.value,
            searchFields: ['title', 'author', 'theme', 'era', 'summary'],
            delay: 80,
          }),
          window.VF.api.getAll('galleryItems', { delay: 60 }),
          window.VF.api.getAll('quizQuestions', { ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('workNodes', { ignoreDemoState: true, delay: 0 }),
        ]);

        genres = genreList;
        allGallery = galleryList;

        // Điền danh sách thể loại một lần
        if (genreSel.options.length <= 1 && genres.length) {
          genres.forEach((g) => {
            const opt = document.createElement('option');
            opt.value = String(g.id);
            opt.textContent = g.name;
            genreSel.appendChild(opt);
          });
        }

        // Cập nhật 4 chỉ số tổng quan trang chủ
        const statWorks = document.getElementById('statWorksCount');
        const statNodes = document.getElementById('statNodesCount');
        const statGallery = document.getElementById('statGalleryCount');
        const statQuiz = document.getElementById('statQuizCount');
        if (statWorks) statWorks.textContent = String(worksList.length).padStart(2, '0');
        if (statNodes) statNodes.textContent = String(nodeList.length).padStart(2, '0');
        if (statGallery) statGallery.textContent = String(galleryList.length).padStart(2, '0');
        if (statQuiz) statQuiz.textContent = String(quizList.length).padStart(2, '0');

        const genreMap = new Map(genres.map((g) => [Number(g.id), g.name]));

        // Khối trích dẫn văn học nổi bật
        if (quoteHost) {
          const highlighted = worksList.find((w) => w.featuredQuote) || null;
          quoteHost.innerHTML = highlighted
            ? window.VF.renderBlockquote(highlighted.featuredQuote)
            : '';
        }

        // Danh sách tác phẩm
        if (resultMeta) {
          resultMeta.textContent = `Hiển thị ${worksList.length} tác phẩm phù hợp`;
        }

        if (!worksList.length) {
          window.VF.renderEmpty(
            worksHost,
            'Không tìm thấy tác phẩm phù hợp',
            'Thử nới lỏng bộ lọc Khối lớp, Chuyên đề hoặc từ khóa tìm kiếm để xem toàn bộ kho học liệu.',
            'Xem tất cả tác phẩm',
            () => {
              gradeSel.value = 'all';
              trackSel.value = 'all';
              genreSel.value = 'all';
              searchInp.value = '';
              loadDataAndRender();
            }
          );
        } else {
          const user = window.VF.auth.getCurrentUser();
          const detailPage = user && user.role === 'student' ? 'student-work-view.html' : 'visitor-preview.html';

          worksHost.innerHTML = `
            <div class="grid-3">
              ${worksList
                .map((w, idx) => {
                  const genreName = genreMap.get(Number(w.genreId)) || 'Ngữ văn THPT';
                  return `
                    <article class="card card--heritage vf-card-lift vf-reveal" style="--stagger-index:${idx}; display:flex; flex-direction:column;">
                      <div class="work-card__media">
                        <img class="work-card__cover" src="${window.VF.asset(w.coverImage)}" alt="Tranh minh họa tác phẩm ${window.VF.escapeHtml(w.title)}" loading="lazy">
                      </div>
                      <div class="flex-gap mb-2">
                        <span class="badge badge--primary">Văn ${window.VF.escapeHtml(w.gradeLevel)}</span>
                        <span class="badge badge--neutral">${window.VF.escapeHtml(w.curriculumTrack)}</span>
                        <span class="badge badge--warning">${window.VF.escapeHtml(genreName)}</span>
                      </div>
                      <h3 class="card__title" style="margin-bottom:4px;">${window.VF.escapeHtml(w.title)}</h3>
                      <p class="text-sm text-muted" style="margin:0 0 10px;">
                        Tác giả: <strong>${window.VF.escapeHtml(w.author)}</strong> · ${window.VF.escapeHtml(w.era)}
                      </p>
                      <p class="text-sm" style="margin:0 0 14px; flex:1;">${window.VF.escapeHtml(w.summary)}</p>
                      <div class="flex-between" style="padding-top:10px; border-top:1px solid var(--border-color);">
                        <a class="btn btn--primary btn--sm" href="${window.VF.url(detailPage)}?workId=${w.id}">
                          Đọc &amp; Xem bản đồ SVG
                        </a>
                        <a class="text-sm" href="${window.VF.url('visitor-preview.html')}?workId=${w.id}#gallerySection">Xem minh họa</a>
                      </div>
                    </article>
                  `;
                })
                .join('')}
            </div>
          `;
        }

        // Bộ sưu tập minh họa nổi bật (lấy tối đa 6 tranh khớp các tác phẩm đang hiển thị)
        if (galleryHost) {
          const visibleIds = new Set(worksList.map((w) => Number(w.id)));
          const filteredGallery = allGallery.filter((g) => visibleIds.has(Number(g.workId))).slice(0, 6);
          window.VF.renderGalleryGrid(
            galleryHost,
            filteredGallery,
            'Chưa có tranh minh họa nào cho nhóm tác phẩm đang lọc.'
          );
        }
      } catch (err) {
        window.VF.renderError(worksHost, err.message, loadDataAndRender);
        if (galleryHost) {
          window.VF.renderError(galleryHost, err.message, loadDataAndRender);
        }
      }
    }

    gradeSel.addEventListener('change', loadDataAndRender);
    trackSel.addEventListener('change', loadDataAndRender);
    genreSel.addEventListener('change', loadDataAndRender);
    searchInp.addEventListener('input', loadDataAndRender);
    resetBtn.addEventListener('click', () => {
      gradeSel.value = 'all';
      trackSel.value = 'all';
      genreSel.value = 'all';
      searchInp.value = '';
      window.history.replaceState({}, '', window.VF.url('index.html'));
      loadDataAndRender();
    });

    await loadDataAndRender();
  });
})(window, document);
