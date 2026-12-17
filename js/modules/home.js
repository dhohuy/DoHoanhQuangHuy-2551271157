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
    const volumeSel = document.getElementById('filterVolume');
    const trackSel = document.getElementById('filterTrack');
    const genreSel = document.getElementById('filterGenre');
    const searchInp = document.getElementById('filterSearch');
    const resetBtn = document.getElementById('btnResetFilters');

    if (gradeSel && initialGrade !== 'all') gradeSel.value = initialGrade;
    if (trackSel && initialTrack !== 'all') trackSel.value = initialTrack;

    let genres = [];
    let allGallery = [];
    let visibleLimit = 12;

    async function loadDataAndRender() {
      window.VF.renderLoading(worksHost, 'Đang mở kho tác phẩm Ngữ văn THPT...');
      if (galleryHost) window.VF.renderLoading(galleryHost, 'Đang tải bộ sưu tập minh họa...');

      try {
        const [genreList, worksList, galleryList, quizList, nodeList] = await Promise.all([
          window.VF.api.getAll('genres', { delay: 60 }),
          window.VF.api.getAll('works', {
            filters: {
              gradeLevel: gradeSel.value,
              textbookVolume: volumeSel ? volumeSel.value : 'all',
              curriculumTrack: trackSel.value,
              genreId: genreSel.value,
            },
            search: searchInp.value,
            searchFields: ['title', 'author', 'theme', 'era', 'summary', 'textbookVolume'],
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

        // Danh sách tác phẩm (phân trang mượt 12 tác phẩm/lượt để tải nhanh)
        const shownList = worksList.slice(0, visibleLimit);
        if (resultMeta) {
          resultMeta.textContent = `Đang hiển thị ${shownList.length} / ${worksList.length} tác phẩm từ 6 tập SGK Ngữ văn THPT`;
        }

        if (!worksList.length) {
          window.VF.renderEmpty(
            worksHost,
            'Không tìm thấy tác phẩm phù hợp',
            'Thử nới lỏng bộ lọc Khối lớp, Tập SGK, Chuyên đề hoặc từ khóa tìm kiếm để xem toàn bộ kho học liệu.',
            'Xem tất cả tác phẩm',
            () => {
              gradeSel.value = 'all';
              if (volumeSel) volumeSel.value = 'all';
              trackSel.value = 'all';
              genreSel.value = 'all';
              searchInp.value = '';
              visibleLimit = 12;
              loadDataAndRender();
            }
          );
        } else {
          const user = window.VF.auth.getCurrentUser();
          const detailPage = user && user.role === 'student' ? 'student-work-view.html' : 'visitor-preview.html';

          worksHost.innerHTML = `
            <div class="grid-3">
              ${shownList
                .map((w, idx) => {
                  const genreName = genreMap.get(Number(w.genreId)) || 'Ngữ văn THPT';
                  const volShort = w.textbookVolume ? w.textbookVolume.replace('SGK Ngữ văn ', 'Văn ') : `Văn ${w.gradeLevel}`;
                  return `
                    <article class="card work-card vf-card-lift vf-reveal" style="--stagger-index:${idx % 6};">
                      <div class="work-card__media">
                        <img class="work-card__cover" src="${window.VF.asset(w.coverImage)}" alt="Tranh minh họa tác phẩm ${window.VF.escapeHtml(w.title)}" loading="lazy">
                        <span class="work-card__vol-pill">${window.VF.escapeHtml(volShort)}</span>
                      </div>
                      <div class="work-card__body">
                        <div class="flex-between mb-2">
                          <span class="badge badge--primary">${window.VF.escapeHtml(genreName)}</span>
                          <span class="text-sm text-muted">${window.VF.escapeHtml(w.weekInfo || ('Văn ' + w.gradeLevel))}</span>
                        </div>
                        <h3 class="card__title" style="margin-bottom:4px;">${window.VF.escapeHtml(w.title)}</h3>
                        <p class="text-sm text-muted" style="margin:0 0 8px;">
                          Tác giả: <strong>${window.VF.escapeHtml(w.author)}</strong>
                        </p>
                        <p class="text-sm text-muted work-card__clamp" style="margin:0 0 14px; flex:1;">${window.VF.escapeHtml(w.summary)}</p>
                        <div class="flex-between" style="padding-top:10px; border-top:1px solid var(--border-color);">
                          <a class="btn btn--primary btn--sm" href="${window.VF.url(detailPage)}?workId=${w.id}">
                            Học &amp; Bản đồ SVG
                          </a>
                          <a class="text-sm" style="font-weight:600;" href="${window.VF.url('visitor-preview.html')}?workId=${w.id}">Phân tích sâu →</a>
                        </div>
                      </div>
                    </article>
                  `;
                })
                .join('')}
            </div>
            ${
              worksList.length > shownList.length
                ? `
              <div class="flex-gap mt-3" style="justify-content:center;">
                <button type="button" id="btnLoadMoreWorks" class="btn btn--primary">
                  Xem thêm tác phẩm (+${Math.min(12, worksList.length - shownList.length)})
                </button>
                <button type="button" id="btnShowAllWorks" class="btn">
                  Mở toàn bộ ${worksList.length} tác phẩm
                </button>
              </div>
            `
                : ''
            }
          `;

          const moreBtn = document.getElementById('btnLoadMoreWorks');
          if (moreBtn) {
            moreBtn.addEventListener('click', () => {
              visibleLimit += 12;
              loadDataAndRender();
            });
          }
          const allBtn = document.getElementById('btnShowAllWorks');
          if (allBtn) {
            allBtn.addEventListener('click', () => {
              visibleLimit = worksList.length;
              loadDataAndRender();
            });
          }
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

    const onFilterChange = () => {
      visibleLimit = 12;
      loadDataAndRender();
    };
    gradeSel.addEventListener('change', onFilterChange);
    if (volumeSel) volumeSel.addEventListener('change', onFilterChange);
    trackSel.addEventListener('change', onFilterChange);
    genreSel.addEventListener('change', onFilterChange);
    searchInp.addEventListener('input', onFilterChange);
    resetBtn.addEventListener('click', () => {
      gradeSel.value = 'all';
      if (volumeSel) volumeSel.value = 'all';
      trackSel.value = 'all';
      genreSel.value = 'all';
      searchInp.value = '';
      visibleLimit = 12;
      window.history.replaceState({}, '', window.VF.url('index.html'));
      loadDataAndRender();
    });

    await loadDataAndRender();

    const toolkitHub = document.getElementById('homeToolkitHub');
    if (toolkitHub && window.VFToolkit) {
      window.VFToolkit.renderStudyToolkitHub(toolkitHub);
    }
  });
})(window, document);
