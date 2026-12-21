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
    const heroSearchForm = document.getElementById('heroQuickSearchForm');
    const heroSearchInp = document.getElementById('heroQuickSearch');
    const heroShowcaseBody = document.getElementById('heroShowcaseBody');
    const heroShowcaseDots = document.getElementById('heroShowcaseDots');
    const heroPrevBtn = document.getElementById('heroPrevWork');
    const heroNextBtn = document.getElementById('heroNextWork');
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
    let showcaseIdx = 0;
    let showcaseInitialized = false;

    const SHOWCASE_PICKS = [
      {
        workId: 1,
        highlight: 'Mị trẻ lắm. Mị vẫn còn trẻ. Mị muốn đi chơi.',
        quoteTail: ' Bao nhiêu người có chồng cũng đi chơi ngày Tết.',
        note: 'Điệp từ & nhịp câu ngắn dồn dập đánh thức sức sống tiềm tàng của Mị trong đêm tình mùa xuân Hồng Ngài.',
      },
      {
        workId: 4,
        highlight: 'Sông Mã xa rồi Tây Tiến ơi! Nhớ về rừng núi nhớ chơi vơi.',
        quoteTail: '',
        note: 'Vần “ơi” mở âm điệu hoài niệm da diết, mở ra bức tượng đài bi tráng và hào hoa của người lính Tây Tiến.',
      },
      {
        workId: 31,
        highlight: 'Một cảnh tượng xưa nay chưa từng có',
        quoteTail: ' — người tử tù cổ đeo gông, chân vướng xiềng đang dậm tô nét chữ trên lụa bạch.',
        note: 'Nghệ thuật tương phản ánh sáng – bóng tối tôn vinh chiến thắng tuyệt đối của cái Đẹp và thiên lương cao khiết.',
      },
      {
        workId: 48,
        highlight: 'Một bức tranh mực tàu của một danh họa thời cổ',
        quoteTail: ' — nhưng phía sau vẻ toàn bích lại là hiện thực lam lũ đầy nghịch lý.',
        note: 'Tình huống nhận thức hai phát hiện tương phản đặt ra thông điệp sâu sắc về cái nhìn đa diện giữa Nghệ thuật và Cuộc đời.',
      },
    ];

    function mountHeroShowcase(allWorks, genreMap, nodeList) {
      if (!heroShowcaseBody || !allWorks.length) return;
      const user = window.VF.auth.getCurrentUser();
      const detailPage = user && user.role === 'student' ? 'student-work-view.html' : 'visitor-preview.html';

      const slides = SHOWCASE_PICKS.map((pick) => {
        const w = allWorks.find((x) => Number(x.id) === pick.workId);
        if (!w) return null;
        const nodeCount = nodeList.filter((n) => Number(n.workId) === Number(w.id)).length;
        const genreName = genreMap.get(Number(w.genreId)) || 'Ngữ văn THPT';
        const volShort = w.textbookVolume ? w.textbookVolume.replace('SGK Ngữ văn ', 'Văn ') : `Văn ${w.gradeLevel}`;
        return { ...pick, work: w, nodeCount, genreName, volShort };
      }).filter(Boolean);

      if (!slides.length) return;

      function renderSlide() {
        const s = slides[showcaseIdx % slides.length];
        const w = s.work;
        heroShowcaseBody.innerHTML = `
          <div class="vf-folio__media">
            <img src="${window.VF.asset(w.coverImage)}" alt="Ảnh bìa tác phẩm ${window.VF.escapeHtml(w.title)} — ${window.VF.escapeHtml(w.author)}">
            <span class="vf-folio__vol">${window.VF.escapeHtml(s.volShort)}</span>
            <div class="vf-folio__caption">
              <div class="vf-folio__work-title">${window.VF.escapeHtml(w.title)}</div>
              <div class="vf-folio__work-author">${window.VF.escapeHtml(w.author)} · ${window.VF.escapeHtml(s.genreName)} · ${s.nodeCount} mắt xích SVG</div>
            </div>
          </div>
          <div class="vf-folio__excerpt">
            <p class="vf-folio__quote">
              “<mark class="vf-folio__mark">${window.VF.escapeHtml(s.highlight)}</mark>${window.VF.escapeHtml(s.quoteTail)}”
            </p>
            <div class="vf-folio__note">
              <strong>Phân tích sâu:</strong> ${window.VF.escapeHtml(s.note)}
            </div>
          </div>
          <div class="vf-folio__footer">
            <a class="vf-folio__cta" href="${window.VF.url(detailPage)}?workId=${w.id}">Đọc phân tích &amp; Bản đồ SVG →</a>
            <a class="vf-folio__subcta" href="${window.VF.url('student-outline.html')}?workId=${w.id}">Lập dàn ý</a>
          </div>
        `;

        if (heroShowcaseDots) {
          heroShowcaseDots.innerHTML = slides
            .map(
              (item, idx) =>
                `<button type="button" class="vf-folio__dot ${idx === showcaseIdx ? 'is-active' : ''}" role="tab" aria-selected="${idx === showcaseIdx}" aria-label="Xem tác phẩm ${window.VF.escapeHtml(item.work.title)}" data-hero-slide="${idx}"></button>`
            )
            .join('');
          heroShowcaseDots.querySelectorAll('[data-hero-slide]').forEach((dot) => {
            dot.addEventListener('click', () => {
              showcaseIdx = Number(dot.dataset.heroSlide);
              renderSlide();
            });
          });
        }
      }

      if (!showcaseInitialized) {
        showcaseInitialized = true;
        if (heroPrevBtn) {
          heroPrevBtn.addEventListener('click', () => {
            showcaseIdx = (showcaseIdx - 1 + slides.length) % slides.length;
            renderSlide();
          });
        }
        if (heroNextBtn) {
          heroNextBtn.addEventListener('click', () => {
            showcaseIdx = (showcaseIdx + 1) % slides.length;
            renderSlide();
          });
        }
      }

      renderSlide();
    }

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

        // Nạp sân khấu Tác phẩm tiêu điểm trong Hero (từ kho đầy đủ 50 tác phẩm)
        if (!showcaseInitialized) {
          const allWorksRaw = await window.VF.api.getAll('works', { ignoreDemoState: true, delay: 0 });
          mountHeroShowcase(allWorksRaw, genreMap, nodeList);
        }

        // Khối trích dẫn văn học nổi bật (nếu tồn tại)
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

    if (heroSearchForm && heroSearchInp) {
      heroSearchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const q = heroSearchInp.value.trim();
        searchInp.value = q;
        gradeSel.value = 'all';
        if (volumeSel) volumeSel.value = 'all';
        trackSel.value = 'all';
        genreSel.value = 'all';
        visibleLimit = 12;
        loadDataAndRender();
        const catalogEl = document.getElementById('homeCatalogTitle');
        if (catalogEl) catalogEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    await loadDataAndRender();

    const toolkitHub = document.getElementById('homeToolkitHub');
    if (toolkitHub && window.VFToolkit) {
      window.VFToolkit.renderStudyToolkitHub(toolkitHub);
    }
  });
})(window, document);
