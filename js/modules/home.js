/* ==========================================================================
   VĂNFLOW — LOGIC TRANG CHỦ KHÁCH (js/modules/home.js -> index.html)
   Phụ trách chính: Đỗ Hoành Quang Huy (Khách & Điều hướng phân luồng Văn 10/11/12)
   - Chỉ số tổng quan trên Hero luôn tính từ dữ liệu gốc chưa lọc.
   - Tìm kiếm có debounce 250 ms, giữ kết quả cũ khi đang tải, bỏ qua phản hồi
     cũ (stale) và không vẽ lại bộ sưu tập minh họa khi lọc danh sách tác phẩm.
   - Chọn thẻ Khối lớp / Chuyên đề đồng bộ bộ lọc, URL và cuộn mượt tới kết quả.
   ========================================================================== */

(function (window, document) {
  'use strict';

  document.addEventListener('DOMContentLoaded', async () => {
    const initialParams = new URLSearchParams(window.location.search);
    const initialGrade = initialParams.get('grade') || 'all';
    const initialTrack = initialParams.get('track') || 'all';
    const initialVolume = initialParams.get('volume') || 'all';
    const initialGenre = initialParams.get('genre') || 'all';
    const initialSort = initialParams.get('sort') || 'default';
    const initialSearch = initialParams.get('q') || initialParams.get('search') || '';
    const hasInitialFilterInUrl =
      initialParams.get('ready') === '1' ||
      initialGrade !== 'all' ||
      initialTrack !== 'all' ||
      initialVolume !== 'all' ||
      initialGenre !== 'all' ||
      initialSort !== 'default' ||
      initialSearch.trim() !== '';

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
    const sortSel = document.getElementById('filterSort');
    const searchInp = document.getElementById('filterSearch');
    const resetBtn = document.getElementById('btnResetFilters');

    let genreMap = new Map();
    let currentWorks = [];
    let visibleLimit = 12;
    let hasLoadedWorks = false;
    // Chỉ tải một lần, dùng chung cho mọi lượt lọc và phân trang.
    const readyFilter = document.getElementById('filterReady');
    let availability;
    let mappedWorks = new Set();
    function describeTools(workId) {
      if (!availability) return '';
      const tools = availability(workId);
      return `<p class="work-card__tools">${mappedWorks.has(Number(workId)) ? 'Bản đồ · ' : ''}${tools.quiz} · ${window.VF.escapeHtml(tools.task)}</p>`;
    }

    let worksRequestSeq = 0; // Đếm tuần tự để bỏ qua phản hồi API cũ hơn lượt lọc mới nhất
    let searchDebounceTimer = null;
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

    /** Cuộn tới khu vực Kho tác phẩm sau khi danh sách kết quả đã hiển thị */
    function scrollToCatalogResults() {
      const target =
        document.getElementById('homeCatalogSection') ||
        document.getElementById('homeCatalogTitle');
      if (!target) return;

      const header = document.querySelector('.guest-header');
      const isSticky = header && window.getComputedStyle(header).position === 'sticky';
      const headerOffset = isSticky ? Math.ceil(header.getBoundingClientRect().height) + 12 : 12;
      const top = Math.max(0, window.scrollY + target.getBoundingClientRect().top - headerOffset);
      const reducedMotion =
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      window.scrollTo({ top, behavior: reducedMotion ? 'auto' : 'smooth' });
    }

    /** Đồng bộ các thẻ Khối lớp / Chuyên đề trên header với bộ lọc hiện tại */
    function syncHeaderPills() {
      if (typeof window.VF.syncCurriculumPills === 'function') {
        window.VF.syncCurriculumPills(gradeSel ? gradeSel.value : '', trackSel ? trackSel.value : '');
      }
    }

    /** Đồng bộ giá trị bộ lọc hiện tại lên thanh địa chỉ URL (an toàn cả trên file://) */
    function syncUrlFromFilters(pushHistory = false) {
      const nextParams = new URLSearchParams();
      if (gradeSel && gradeSel.value !== 'all') nextParams.set('grade', gradeSel.value);
      if (volumeSel && volumeSel.value !== 'all') nextParams.set('volume', volumeSel.value);
      if (trackSel && trackSel.value !== 'all') nextParams.set('track', trackSel.value);
      if (genreSel && genreSel.value !== 'all') nextParams.set('genre', genreSel.value);
      if (readyFilter.checked) nextParams.set('ready', '1');
      if (sortSel && sortSel.value !== 'default') nextParams.set('sort', sortSel.value);
      const query = searchInp ? searchInp.value.trim() : '';
      if (query) nextParams.set('q', query);

      const base = window.VF.url('index.html');
      const qs = nextParams.toString();
      const nextUrl = qs ? `${base}?${qs}` : base;

      try {
        if (pushHistory) {
          window.history.pushState({ vfFilter: true }, '', nextUrl);
        } else {
          window.history.replaceState({ vfFilter: true }, '', nextUrl);
        }
      } catch (_) {
        // Trình duyệt có thể hạn chế history API khi mở trực tiếp bằng file://
      }
    }

    /** Nạp giá trị từ URLSearchParams vào các ô bộ lọc và thẻ phân luồng */
    function applyParamsToControls(urlParams) {
      const g = urlParams.get('grade') || 'all';
      const v = urlParams.get('volume') || 'all';
      const t = urlParams.get('track') || 'all';
      const gen = urlParams.get('genre') || 'all';
      const srt = urlParams.get('sort') || 'default';
      const q = urlParams.get('q') || urlParams.get('search') || '';

      if (gradeSel) gradeSel.value = g;
      if (volumeSel) volumeSel.value = v;
      if (trackSel) trackSel.value = t;
      if (genreSel) genreSel.value = gen;
      readyFilter.checked = urlParams.get('ready') === '1';
      if (sortSel) sortSel.value = srt;
      if (searchInp) searchInp.value = q;
      if (heroSearchInp) heroSearchInp.value = q;
      syncHeaderPills();
    }

    function cancelPendingSearch() {
      if (searchDebounceTimer) {
        window.clearTimeout(searchDebounceTimer);
        searchDebounceTimer = null;
      }
    }

    /** Dựng sân khấu Tác phẩm tiêu điểm trong Hero từ dữ liệu đầy đủ chưa lọc */
    function mountHeroShowcase(allWorks, gMap, nodeList) {
      if (!heroShowcaseBody || !allWorks.length) return;
      const user = window.VF.auth.getCurrentUser();
      const detailPage = user && user.role === 'student' ? 'student-work-view.html' : 'visitor-preview.html';

      const slides = SHOWCASE_PICKS.map((pick) => {
        const w = allWorks.find((x) => Number(x.id) === pick.workId);
        if (!w) return null;
        const nodeCount = nodeList.filter((n) => Number(n.workId) === Number(w.id)).length;
        const genreName = gMap.get(Number(w.genreId)) || 'Ngữ văn THPT';
        const volShort = w.textbookVolume ? w.textbookVolume.replace('SGK Ngữ văn ', 'Văn ') : `Văn ${w.gradeLevel}`;
        return { ...pick, work: w, nodeCount, genreName, volShort };
      }).filter(Boolean);

      if (!slides.length) return;

      function renderSlide() {
        const s = slides[showcaseIdx % slides.length];
        const w = s.work;
        const mediaHtml = w.coverImage
          ? `
            <div class="vf-folio__media">
              <img src="${window.VF.asset(w.coverImage)}" alt="Ảnh bìa tác phẩm ${window.VF.escapeHtml(w.title)} — ${window.VF.escapeHtml(w.author)}" decoding="async">
              <span class="vf-folio__vol">${window.VF.escapeHtml(s.volShort)}</span>
              <div class="vf-folio__caption">
                <div class="vf-folio__work-title">${window.VF.escapeHtml(w.title)}</div>
                <div class="vf-folio__work-author">${window.VF.escapeHtml(w.author)} · ${window.VF.escapeHtml(s.genreName)} · ${s.nodeCount} mắt xích SVG</div>
              </div>
            </div>
          `
          : window.VF.renderBookCover(
              { ...w, author: `${w.author} · ${s.nodeCount} mắt xích SVG` },
              s.genreName,
              { size: 'hero' }
            );
        heroShowcaseBody.innerHTML = `
          ${mediaHtml}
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
                `<button type="button" class="vf-folio__dot ${idx === showcaseIdx ? 'is-active' : ''}" ${idx === showcaseIdx ? 'aria-current="true"' : ''} aria-label="Xem tác phẩm ${window.VF.escapeHtml(item.work.title)}" data-hero-slide="${idx}"></button>`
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

    /** 1. Nạp dữ liệu tổng quan (chưa lọc) một lần duy nhất cho 4 chỉ số Hero, danh mục thể loại & Tác phẩm tiêu điểm */
    async function loadHeroOverviewOnce() {
      try {
        const [genreList, allWorksRaw, allNodesRaw, allGalleryRaw, allQuizRaw, tasks] = await Promise.all([
          window.VF.api.getAll('genres', { ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('works', { ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('workNodes', { ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('galleryItems', { ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('quizQuestions', { ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('writingTasks', { ignoreDemoState: true, delay: 0 }),
        ]);
        mappedWorks = new Set(allNodesRaw.map(n => Number(n.workId)));
        availability = window.VF.studyAvailability(allQuizRaw, tasks, window.VF.auth.getCurrentUser());
        document.querySelectorAll('[data-vf-flash-count]').forEach(el => {
          el.textContent = String(window.VANFLOW_TOOLKIT?.FLASHCARDS?.length || 0);
        });

        genreMap = new Map(genreList.map((g) => [Number(g.id), g.name]));

        // Điền danh sách thể loại vào bộ lọc một lần
        if (genreSel && genreSel.options.length <= 1 && genreList.length) {
          genreList.forEach((g) => {
            const opt = document.createElement('option');
            opt.value = String(g.id);
            opt.textContent = g.name;
            genreSel.appendChild(opt);
          });
        }

        // 4 chỉ số Hero luôn phản ánh kho học liệu đầy đủ, không đổi theo bộ lọc
        const statWorks = document.getElementById('statWorksCount');
        const statNodes = document.getElementById('statNodesCount');
        const statGallery = document.getElementById('statGalleryCount');
        const statQuiz = document.getElementById('statQuizCount');
        if (statWorks) statWorks.textContent = String(allWorksRaw.length).padStart(2, '0');
        if (statNodes) statNodes.textContent = String(allNodesRaw.length).padStart(2, '0');
        if (statGallery) statGallery.textContent = String(allGalleryRaw.length).padStart(2, '0');
        if (statQuiz) statQuiz.textContent = String(allQuizRaw.length).padStart(2, '0');

        mountHeroShowcase(allWorksRaw, genreMap, allNodesRaw);

        // Nếu đang đăng nhập Học sinh, đối chiếu lại tiến độ 7 bước từ dữ liệu thật trước khi vẽ thẻ Tiếp tục học
        const curUser = window.VF.auth.getCurrentUser();
        const isStudent = Boolean(curUser && curUser.role === 'student');
        if (isStudent && window.VFToolkit && typeof window.VFToolkit.syncDerivedProgress === 'function') {
          try {
            const [stOutlines, quizRes, subs] = await Promise.all([
              window.VF.api.getAll('studentOutlines', { ignoreDemoState: true, delay: 0 }),
              window.VF.api.getAll('quizResults', { ignoreDemoState: true, delay: 0 }),
              window.VF.api.getAll('essaySubmissions', { ignoreDemoState: true, delay: 0 }),
            ]);
            window.VFToolkit.syncDerivedProgress({
              outlines: stOutlines.filter((o) => Number(o.studentId) === Number(curUser.id)),
              quizResults: quizRes.filter((q) => Number(q.studentId) === Number(curUser.id)),
              submissions: subs.filter((s) => Number(s.studentId) === Number(curUser.id)),
              tasks,
            });
          } catch (_) {}
        }

        // Hiển thị thẻ "Tiếp tục học" với tiến độ X/7 bước và gợi ý bước tiếp theo chính xác
        const continueHost = document.getElementById('homeContinueHost');
        if (continueHost && window.VFToolkit && typeof window.VFToolkit.renderContinueLearningCard === 'function') {
          window.VFToolkit.renderContinueLearningCard(continueHost, {
            works: allWorksRaw,
            isStudent,
            allowDismiss: true,
          });
        }

        // Hiển thị dải tổng quan Hành trình học 7 bước một tác phẩm trên Trang chủ
        const journeyHost = document.getElementById('homeJourneyPreviewHost');
        if (journeyHost && window.VFToolkit && typeof window.VFToolkit.renderHomepageJourneyPreview === 'function') {
          const lastAct = window.VFToolkit.getLastStudyActivity ? window.VFToolkit.getLastStudyActivity() : null;
          window.VFToolkit.renderHomepageJourneyPreview(journeyHost, {
            workId: (lastAct && lastAct.workId) || 1,
          });
        }
      } catch (_) {
        // Giữ nguyên số liệu mặc định sẵn trong HTML nếu không đọc được dữ liệu gốc
      }
    }

    /** 2. Nạp Bộ sưu tập minh họa một lần duy nhất (không vẽ lại khi tìm kiếm hay lọc kho tác phẩm) */
    async function loadGalleryOnce() {
      if (!galleryHost) return;
      window.VF.renderLoading(galleryHost, 'Đang tải bộ sưu tập minh họa...', 'cards');
      try {
        const galleryList = await window.VF.api.getAll('galleryItems', { delay: 60 });
        window.VF.renderGalleryGrid(
          galleryHost,
          galleryList.slice(0, 6),
          'Chưa có tranh minh họa văn học nào để hiển thị.'
        );
      } catch (err) {
        window.VF.renderError(galleryHost, err.message, loadGalleryOnce);
      }
    }

    /** Vẽ lưới tác phẩm từ mảng currentWorks hiện có (không nháy spinner khi bấm Xem thêm) */
    function renderWorksGrid(animateInitial = false) {
      if (!worksHost) return;

      if (quoteHost) {
        const highlighted = currentWorks.find((w) => w.featuredQuote) || null;
        quoteHost.innerHTML = highlighted
          ? window.VF.renderBlockquote(highlighted.featuredQuote)
          : '';
      }

      const shownList = currentWorks.slice(0, visibleLimit);
      if (resultMeta) {
        resultMeta.textContent = `Đang hiển thị ${shownList.length} / ${currentWorks.length} tác phẩm từ 6 tập SGK Ngữ văn THPT`;
      }

      if (!currentWorks.length) {
        window.VF.renderEmpty(
          worksHost,
          'Không tìm thấy tác phẩm phù hợp',
          'Thử nới lỏng bộ lọc Khối lớp, Tập SGK, Chuyên đề hoặc từ khóa tìm kiếm để xem toàn bộ kho học liệu.',
          'Xem tất cả tác phẩm',
          () => {
            resetAllFilters();
          }
        );
        return;
      }

      const user = window.VF.auth.getCurrentUser();
      const isStudent = !!(user && user.role === 'student');
      const detailPage = isStudent ? 'student-work-view.html' : 'visitor-preview.html';

      worksHost.innerHTML = `
        <div class="grid-3">
          ${shownList
            .map((w) => {
              const genreName = genreMap.get(Number(w.genreId)) || 'Ngữ văn THPT';
              const volShort = w.textbookVolume
                ? String(w.textbookVolume).replace(/^SGK Ngữ văn\s*/i, 'Văn ').replace(/\s*—\s*/g, ' · ')
                : `Văn ${w.gradeLevel}`;
              const coverMediaHtml = w.coverImage
                ? `
                    <img class="work-card__cover" src="${window.VF.asset(w.coverImage)}" alt="Ảnh bìa tác phẩm ${window.VF.escapeHtml(w.title)}" loading="lazy" decoding="async">
                    <span class="work-card__vol-pill">${window.VF.escapeHtml(volShort)}</span>
                  `
                : window.VF.renderBookCover(w, genreName);
              // Khách chỉ nhận 1 nút mở trang đọc thử & bản đồ (tránh 2 nút trùng đích)
              const cardFooterHtml = isStudent
                ? `
                    <div class="work-card__footer">
                      <a class="btn btn--primary btn--sm" href="${window.VF.url(detailPage)}?workId=${w.id}&amp;tab=map">
                        Học &amp; Bản đồ SVG
                      </a>
                      <a class="text-sm" style="font-weight:600;" href="${window.VF.url(detailPage)}?workId=${w.id}&amp;tab=read">Đọc phân tích →</a>
                    </div>
                  `
                : `
                    <div class="work-card__footer work-card__footer--single">
                      <a class="btn btn--primary btn--sm" href="${window.VF.url(detailPage)}?workId=${w.id}">
                        Đọc &amp; Bản đồ SVG →
                      </a>
                    </div>
                  `;
              return `
                <article class="card work-card vf-card-lift">
                  <div class="work-card__media">
                    ${coverMediaHtml}
                  </div>
                  <div class="work-card__body">
                    <div class="work-card__meta-row">
                      <span>${window.VF.escapeHtml(genreName)}</span>
                      <span>${window.VF.escapeHtml(w.weekInfo || ('Văn ' + w.gradeLevel))}</span>
                    </div>
                    <h3 class="card__title" style="margin-bottom:4px;">${window.VF.escapeHtml(w.title)}</h3>
                    <p class="text-sm text-muted" style="margin:0 0 8px;">
                      Tác giả: <strong>${window.VF.escapeHtml(w.author)}</strong>
                    </p>
                    <p class="text-sm text-muted work-card__clamp" style="margin:0 0 14px; flex:1;">${window.VF.escapeHtml(w.summary)}</p>
                    ${describeTools(w.id)}
                    ${cardFooterHtml}
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
        ${
          currentWorks.length > shownList.length
            ? `
          <div class="flex-gap mt-3" style="justify-content:center;">
            <button type="button" id="btnLoadMoreWorks" class="btn btn--primary">
              Xem thêm tác phẩm (+${Math.min(12, currentWorks.length - shownList.length)})
            </button>
            <button type="button" id="btnShowAllWorks" class="btn">
              Mở toàn bộ ${currentWorks.length} tác phẩm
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
          renderWorksGrid(false);
        });
      }
      const allBtn = document.getElementById('btnShowAllWorks');
      if (allBtn) {
        allBtn.addEventListener('click', () => {
          visibleLimit = currentWorks.length;
          renderWorksGrid(false);
        });
      }
    }

    function sortWorksList(list) {
      const mode = sortSel ? sortSel.value : 'default';
      if (mode === 'default') return list;
      const copy = list.slice();
      if (mode === 'title-asc') {
        copy.sort((a, b) => String(a.title || '').localeCompare(String(b.title || ''), 'vi'));
      } else if (mode === 'author-asc') {
        copy.sort((a, b) => String(a.author || '').localeCompare(String(b.author || ''), 'vi'));
      } else if (mode === 'grade-desc') {
        copy.sort((a, b) => Number(b.gradeLevel || 0) - Number(a.gradeLevel || 0) || Number(a.id) - Number(b.id));
      } else if (mode === 'grade-asc') {
        copy.sort((a, b) => Number(a.gradeLevel || 0) - Number(b.gradeLevel || 0) || Number(a.id) - Number(b.id));
      }
      return copy;
    }

    /** 3. Tải danh sách tác phẩm theo bộ lọc: giữ kết quả cũ khi đang tải & bỏ qua phản hồi cũ */
    async function loadWorks() {
      const reqId = ++worksRequestSeq;
      const isInitialLoad = !hasLoadedWorks;

      if (isInitialLoad) {
        window.VF.renderLoading(worksHost, 'Đang mở kho tác phẩm Ngữ văn THPT...', 'cards');
      } else if (worksHost) {
        worksHost.classList.add('is-filtering');
        worksHost.setAttribute('aria-busy', 'true');
      }

      try {
        const worksList = await window.VF.api.getAll('works', {
          filters: {
            gradeLevel: gradeSel ? gradeSel.value : 'all',
            textbookVolume: volumeSel ? volumeSel.value : 'all',
            curriculumTrack: trackSel ? trackSel.value : 'all',
            genreId: genreSel ? genreSel.value : 'all',
          },
          search: searchInp ? searchInp.value : '',
          searchFields: ['title', 'author', 'theme', 'era', 'summary', 'textbookVolume'],
          delay: 80,
        });

        // Nếu đã có yêu cầu lọc mới hơn được gửi đi -> bỏ qua phản hồi cũ này
        if (reqId !== worksRequestSeq) return false;

        currentWorks = sortWorksList(readyFilter.checked ? worksList.filter(w => availability?.(w.id).ready) : worksList);
        hasLoadedWorks = true;
        renderWorksGrid(isInitialLoad);
        return true;
      } catch (err) {
        if (reqId !== worksRequestSeq) return false;
        hasLoadedWorks = true;
        currentWorks = [];
        if (resultMeta) resultMeta.textContent = 'Không thể tải danh sách tác phẩm.';
        window.VF.renderError(worksHost, err.message, loadWorks);
        return false;
      } finally {
        if (reqId === worksRequestSeq && worksHost) {
          worksHost.classList.remove('is-filtering');
          worksHost.removeAttribute('aria-busy');
        }
      }
    }

    /** Đặt lại toàn bộ bộ lọc, thẻ phân luồng và URL về mặc định */
    async function resetAllFilters() {
      cancelPendingSearch();
      if (gradeSel) gradeSel.value = 'all';
      if (volumeSel) volumeSel.value = 'all';
      if (trackSel) trackSel.value = 'all';
      if (genreSel) genreSel.value = 'all';
      readyFilter.checked = false;
      if (sortSel) sortSel.value = 'default';
      if (searchInp) searchInp.value = '';
      if (heroSearchInp) heroSearchInp.value = '';
      visibleLimit = 12;
      syncHeaderPills();
      syncUrlFromFilters(false);
      await loadWorks();
    }

    /** Áp dụng bộ lọc khi người dùng bấm thẻ Khối lớp / Chuyên đề ngay trên trang chủ */
    async function applyCurriculumPill({ grade = 'all', track = 'all' }) {
      cancelPendingSearch();
      if (gradeSel) gradeSel.value = grade;
      if (volumeSel) volumeSel.value = 'all';
      if (trackSel) trackSel.value = track;
      if (genreSel) genreSel.value = 'all';
      if (searchInp) searchInp.value = '';
      if (heroSearchInp) heroSearchInp.value = '';
      visibleLimit = 12;

      syncHeaderPills();
      syncUrlFromFilters(true);

      const rendered = await loadWorks();
      if (rendered) {
        window.requestAnimationFrame(() => scrollToCatalogResults());
      }
    }

    // Lắng nghe thay đổi từ các ô chọn bộ lọc (lọc ngay, đồng bộ URL & thẻ phân luồng)
    const onSelectFilterChange = () => {
      cancelPendingSearch();
      visibleLimit = 12;
      syncHeaderPills();
      syncUrlFromFilters(false);
      loadWorks();
    };

    readyFilter.addEventListener('change', onSelectFilterChange);
    if (gradeSel) gradeSel.addEventListener('change', onSelectFilterChange);
    if (volumeSel) volumeSel.addEventListener('change', onSelectFilterChange);
    if (trackSel) trackSel.addEventListener('change', onSelectFilterChange);
    if (genreSel) genreSel.addEventListener('change', onSelectFilterChange);
    if (sortSel) {
      sortSel.addEventListener('change', () => {
        visibleLimit = 12;
        syncUrlFromFilters(false);
        if (hasLoadedWorks && currentWorks.length) {
          loadWorks();
        } else {
          loadWorks();
        }
      });
    }

    // Ô tìm kiếm Kho tác phẩm: debounce 250 ms để không gọi lọc liên tục khi đang gõ
    if (searchInp) {
      searchInp.addEventListener('input', () => {
        cancelPendingSearch();
        searchDebounceTimer = window.setTimeout(() => {
          searchDebounceTimer = null;
          visibleLimit = 12;
          if (heroSearchInp) heroSearchInp.value = searchInp.value;
          syncUrlFromFilters(false);
          loadWorks();
        }, 250);
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', resetAllFilters);
    }

    // Bắt sự kiện bấm thẻ Khối lớp / Chuyên đề trên dải header để lọc mượt không tải lại trang
    document.addEventListener('click', (e) => {
      const pill = e.target.closest('.curriculum-pill[data-grade], .curriculum-pill[data-track]');
      if (!pill) return;
      // Giữ nguyên hành vi mở tab mới khi bấm Ctrl / Shift / Alt / nút chuột giữa
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;

      e.preventDefault();
      if (pill.dataset.grade) {
        applyCurriculumPill({ grade: pill.dataset.grade, track: 'all' });
      } else if (pill.dataset.track) {
        applyCurriculumPill({ grade: 'all', track: pill.dataset.track });
      }
    });

    // Đồng bộ lại khi người dùng bấm nút Back / Forward của trình duyệt
    window.addEventListener('popstate', async () => {
      cancelPendingSearch();
      applyParamsToControls(new URLSearchParams(window.location.search));
      visibleLimit = 12;
      await loadWorks();
    });

    // Ô tìm kiếm nhanh ở đầu trang Hero: áp dụng lọc xong rồi mới cuộn tới kết quả
    if (heroSearchForm && heroSearchInp) {
      heroSearchForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        cancelPendingSearch();
        const q = heroSearchInp.value.trim();
        if (searchInp) searchInp.value = q;
        if (gradeSel) gradeSel.value = 'all';
        if (volumeSel) volumeSel.value = 'all';
        if (trackSel) trackSel.value = 'all';
        if (genreSel) genreSel.value = 'all';
        visibleLimit = 12;
        syncHeaderPills();
        syncUrlFromFilters(false);
        const rendered = await loadWorks();
        if (rendered) {
          window.requestAnimationFrame(() => scrollToCatalogResults());
        }
      });
    }

    // Trình tự khởi tạo trang chủ:
    // 1. Nạp tổng quan Hero + danh mục thể loại (để option genreSel sẵn sàng trước khi đồng bộ URL)
    await loadHeroOverviewOnce();
    applyParamsToControls(initialParams);

    // 2. Chạy song song tải danh sách tác phẩm theo bộ lọc ban đầu và tải bộ sưu tập minh họa (1 lần)
    const worksPromise = loadWorks();
    const galleryPromise = loadGalleryOnce();

    const toolkitHub = document.getElementById('homeToolkitHub');
    if (toolkitHub && window.VFToolkit) {
      window.VFToolkit.renderStudyToolkitHub(toolkitHub);
    }

    // Cập nhật ghi chú quyền truy cập trên 4 thẻ công cụ và CTA cuối trang nếu người dùng đã đăng nhập
    const signedUser = window.VF.auth.getCurrentUser();
    if (signedUser) {
      document.querySelectorAll('[data-tool-auth]').forEach((el) => {
        if (el.dataset.toolAuth === signedUser.role) {
          el.textContent = 'Đã đăng nhập · Sẵn sàng mở ngay';
        }
      });
      const ctaActions = document.getElementById('homeFinalCtaActions');
      const roleHome = window.VF.ROLE_HOME && window.VF.ROLE_HOME[signedUser.role];
      if (ctaActions && roleHome) {
        ctaActions.innerHTML = `
          <a class="btn btn--primary" href="${window.VF.url(roleHome)}">Vào không gian ${window.VF.escapeHtml(signedUser.name)} →</a>
          <a class="btn" href="${window.VF.url('visitor-preview.html')}?workId=1">Đọc thử tác phẩm mẫu</a>
        `;
      }
    }

    const initialRendered = await worksPromise;
    await galleryPromise;

    // Nếu người dùng đi từ trang khác vào qua thẻ Khối lớp / Chuyên đề (?grade= / ?track=),
    // đợi kết quả vẽ xong rồi cuộn xuống thẳng Kho tác phẩm.
    if (hasInitialFilterInUrl && initialRendered) {
      window.requestAnimationFrame(() => scrollToCatalogResults());
    }
  });
})(window, document);
