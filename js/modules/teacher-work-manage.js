/* ==========================================================================
   VĂNFLOW — QUẢN LÝ TÁC PHẨM, BẢN ĐỒ SVG, GALLERY & QUIZ (teacher-work-manage.js)
   Phụ trách chính: Trương Quốc Nhật (teacher-work-manage.html · CRUD & Lưu trữ mềm 4 thực thể)
   ========================================================================== */

(function (window, document) {
  'use strict';

  const GALLERY_ART_OPTIONS = [
    { path: 'assets/images/gallery/work-a-phu-spring-night.jpg', label: 'Vợ chồng A Phủ — Đêm tình mùa xuân' },
    { path: 'assets/images/gallery/work-a-phu-winter-rescue.jpg', label: 'Vợ chồng A Phủ — Đêm đông ngọn lửa' },
    { path: 'assets/images/gallery/work-chi-pheo-onion-porridge.jpg', label: 'Chí Phèo — Bát cháo hành' },
    { path: 'assets/images/gallery/work-chi-pheo-old-kiln.jpg', label: 'Chí Phèo — Cái lò gạch cũ' },
    { path: 'assets/images/gallery/work-picked-wife-famine-meal.jpg', label: 'Vợ nhặt — Bát chè khoán ngày đói' },
    { path: 'assets/images/gallery/work-picked-wife-red-flag.jpg', label: 'Vợ nhặt — Ánh bình minh đổi đời' },
    { path: 'assets/images/gallery/work-tay-tien-ma-river.jpg', label: 'Tây Tiến — Sông Mã Mường Lát' },
    { path: 'assets/images/gallery/work-binh-ngo-imperial-scroll.jpg', label: 'Bình Ngô đại cáo — Thư pháp & nghiên mực' },
    { path: 'assets/images/gallery/work-tam-cam-lotus-pond.jpg', label: 'Tấm Cám — Đầm sen quê Việt' },
    { path: 'assets/images/gallery/work-waves-ocean-moon.jpg', label: 'Sóng — Con sóng dưới ánh trăng' },
    { path: 'assets/images/gallery/work-truong-ba-chess.jpg', label: 'Hồn Trương Ba — Bàn cờ tướng gỗ' },
  ];

  document.addEventListener('DOMContentLoaded', async () => {
    const user = await window.VF.initRoleLayout({
      pageKey: 'teacher-work-manage',
      allowedRoles: ['teacher'],
      title: 'Quản lý Tác phẩm, Bản đồ SVG & Học liệu',
      subtitle: 'Biên soạn tác phẩm THPT, dựng sơ đồ nhân vật/sự kiện SVG trực tiếp, quản lý tranh minh họa Gallery và ngân hàng Quiz.',
    });
    if (!user) return;

    const host = document.getElementById('workManageHost');
    let activeTab = 'works'; // 'works' | 'map' | 'gallery' | 'quiz'
    let selectedWorkId = 1;
    let editingWorkId = null;
    let editingNodeId = null;
    let editingQuizId = null;
    let searchKeyword = '';
    let statusFilterVal = 'all';
    let workPage = 1;
    const WORKS_PER_PAGE = 12; // Phân trang 12 tác phẩm/trang (gọn trong khung 10–15 dòng)

    let cache = { works: [], genres: [], topics: [], nodes: [], characters: [], gallery: [], quizzes: [], tasks: [] };

    async function loadAll() {
      window.VF.renderLoading(host, 'Đang tải kho tác phẩm, nút bản đồ SVG và ngân hàng Quiz...');
      try {
        const [works, genres, topics, nodes, characters, gallery, tasks, quizzes] = await Promise.all([
          window.VF.api.getAll('works', { includeArchived: true, delay: 70 }),
          window.VF.api.getAll('genres', { ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('topics', { includeArchived: true, ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('workNodes', { includeArchived: true, ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('characters', { includeArchived: true, ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('galleryItems', { includeArchived: true, ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('writingTasks', { ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('quizQuestions', { includeArchived: true, ignoreDemoState: true, delay: 0 }),
        ]);

        cache = { works, genres, topics, nodes, characters, gallery, quizzes, tasks };

        if (!works.length && window.VF.api.getDemoState() === 'empty') {
          window.VF.renderEmpty(host, 'Kho tác phẩm đang trống', 'Đang bật chế độ Giả lập Rỗng.');
          return;
        }

        if (works.length && !works.some((w) => Number(w.id) === Number(selectedWorkId))) {
          selectedWorkId = Number(works[0].id);
        }

        renderShell();
      } catch (err) {
        window.VF.renderError(host, err.message, loadAll);
      }
    }

    function renderWorkSelectorHtml(idAttr) {
      return `
        <select id="${idAttr}" class="form-control" style="max-width:360px;">
          ${cache.works
            .map(
              (w) =>
                `<option value="${w.id}" ${Number(w.id) === Number(selectedWorkId) ? 'selected' : ''}>Văn ${w.gradeLevel} · ${window.VF.escapeHtml(w.title)} (${window.VF.escapeHtml(w.author)})</option>`
            )
            .join('')}
        </select>
      `;
    }

    function renderShell() {
      const tabIdMap = { works: 'wmTabWorks', map: 'wmTabMap', gallery: 'wmTabGallery', quiz: 'wmTabQuiz' };
      host.innerHTML = `
        <div class="tabs" role="tablist" aria-label="Phân mục quản lý học liệu">
          <button type="button" id="wmTabWorks" class="tab-btn ${activeTab === 'works' ? 'is-active' : ''}" role="tab" aria-selected="${activeTab === 'works'}" aria-controls="wmPanelBody" tabindex="${activeTab === 'works' ? '0' : '-1'}" data-wm-tab="works">
            ${window.VF.icon('book')} Tác phẩm (${cache.works.length})
          </button>
          <button type="button" id="wmTabMap" class="tab-btn ${activeTab === 'map' ? 'is-active' : ''}" role="tab" aria-selected="${activeTab === 'map'}" aria-controls="wmPanelBody" tabindex="${activeTab === 'map' ? '0' : '-1'}" data-wm-tab="map">
            ${window.VF.icon('map')} Bản đồ SVG &amp; Nhân vật (${cache.nodes.filter((n) => n.status !== 'archived').length})
          </button>
          <button type="button" id="wmTabGallery" class="tab-btn ${activeTab === 'gallery' ? 'is-active' : ''}" role="tab" aria-selected="${activeTab === 'gallery'}" aria-controls="wmPanelBody" tabindex="${activeTab === 'gallery' ? '0' : '-1'}" data-wm-tab="gallery">
            ${window.VF.icon('image')} Tranh minh họa Gallery (${cache.gallery.filter((g) => g.status !== 'archived').length})
          </button>
          <button type="button" id="wmTabQuiz" class="tab-btn ${activeTab === 'quiz' ? 'is-active' : ''}" role="tab" aria-selected="${activeTab === 'quiz'}" aria-controls="wmPanelBody" tabindex="${activeTab === 'quiz' ? '0' : '-1'}" data-wm-tab="quiz">
            ${window.VF.icon('target')} Ngân hàng Quiz (${cache.quizzes.filter((q) => q.status !== 'archived').length})
          </button>
        </div>
        <div id="wmPanelBody" role="tabpanel" aria-labelledby="${tabIdMap[activeTab] || 'wmTabWorks'}"></div>
      `;

      host.querySelectorAll('[data-wm-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeTab = btn.dataset.wmTab;
          editingQuizId = null;
          renderShell();
        });
      });
      window.VF.enhanceTablist(host.querySelector('[role="tablist"]'));

      const body = document.getElementById('wmPanelBody');
      if (activeTab === 'works') renderWorksTab(body);
      else if (activeTab === 'map') renderMapTab(body);
      else if (activeTab === 'gallery') renderGalleryTab(body);
      else renderQuizTab(body);
    }

    /* ---------------- TAB 1: QUẢN LÝ TÁC PHẨM ---------------- */
    function workToolCounts(id) {
      const belongs = row => Number(row.workId) === Number(id) && row.status !== 'archived';
      const nodes = cache.nodes.filter(belongs).length;
      const questions = cache.quizzes.filter(belongs).length;
      const tasks = cache.tasks.filter(t => belongs(t) && t.status === 'open').length;
      return `${nodes} nút bản đồ · ${questions} câu hỏi · ${tasks} đề mở`;
    }

    function renderWorksTab(body) {
      const genreMap = new Map(cache.genres.map((g) => [Number(g.id), g.name]));
      const editing = editingWorkId ? cache.works.find((w) => Number(w.id) === Number(editingWorkId)) : null;
      const coverOptions = [{ path: '', label: 'Bìa theo tên tác phẩm' }, ...GALLERY_ART_OPTIONS];
      if (editing?.coverImage && !coverOptions.some(opt => opt.path === editing.coverImage)) {
        coverOptions.unshift({ path: editing.coverImage, label: 'Giữ bìa hiện tại' });
      }

      const filtered = cache.works.filter((w) => {
        const matchStatus = statusFilterVal === 'all' || w.status === statusFilterVal;
        const q = searchKeyword.trim().toLowerCase();
        const matchSearch =
          !q ||
          String(w.title || '').toLowerCase().includes(q) ||
          String(w.author || '').toLowerCase().includes(q) ||
          String(w.theme || '').toLowerCase().includes(q);
        return matchStatus && matchSearch;
      });

      const totalFiltered = filtered.length;
      const totalPages = Math.max(1, Math.ceil(totalFiltered / WORKS_PER_PAGE));
      if (workPage > totalPages) workPage = totalPages;
      if (workPage < 1) workPage = 1;
      const startIdx = (workPage - 1) * WORKS_PER_PAGE;
      const pageRows = filtered.slice(startIdx, startIdx + WORKS_PER_PAGE);

      body.innerHTML = `
        <div class="split-7-5">
          <section class="card" aria-labelledby="wmWorksListTitle">
            <div class="card__header">
              <h2 id="wmWorksListTitle" class="card__title">Danh mục Tác phẩm (${totalFiltered})</h2>
              <button type="button" id="btnResetWorkForm" class="btn btn--primary btn--sm">+ Thêm tác phẩm mới</button>
            </div>
            <div class="filter-bar">
              <label class="sr-only" for="wmSearchInput">Tìm tác phẩm</label>
              <input id="wmSearchInput" class="form-control" type="search" value="${window.VF.escapeHtml(searchKeyword)}" placeholder="Tìm tên tác phẩm, tác giả, chủ đề..." style="flex:1; min-width:180px;">
              <label class="sr-only" for="wmStatusFilter">Lọc trạng thái</label>
              <select id="wmStatusFilter" class="form-control" style="width:auto;">
                <option value="all" ${statusFilterVal === 'all' ? 'selected' : ''}>Mọi trạng thái</option>
                <option value="published" ${statusFilterVal === 'published' ? 'selected' : ''}>Đã xuất bản</option>
                <option value="draft" ${statusFilterVal === 'draft' ? 'selected' : ''}>Bản nháp</option>
                <option value="archived" ${statusFilterVal === 'archived' ? 'selected' : ''}>Đã lưu trữ</option>
              </select>
            </div>
            ${
              pageRows.length
                ? `
              <div class="table-wrap">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Tác phẩm</th>
                      <th>Khối / Thể loại</th>
                      <th>Trạng thái</th>
                      <th>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${pageRows
                      .map(
                        (w) => `
                      <tr>
                        <td data-label="Tác phẩm">
                          <strong>${window.VF.escapeHtml(w.title)}</strong>
                          <div class="text-sm">${workToolCounts(w.id)}</div>
                          <div class="text-sm text-muted">${window.VF.escapeHtml(w.author)} · ${window.VF.escapeHtml(w.curriculumTrack || 'Đọc hiểu')}</div>
                        </td>
                        <td data-label="Khối / Thể loại">
                          <span class="badge badge--primary">Văn ${w.gradeLevel}</span>
                          <div class="text-sm text-muted mt-1">${window.VF.escapeHtml(genreMap.get(Number(w.genreId)) || '—')}</div>
                        </td>
                        <td data-label="Trạng thái">${window.VF.statusBadge(w.status)}</td>
                        <td data-label="Thao tác">
                          <div class="table-actions">
                            <button type="button" class="btn btn--sm" data-edit-work="${w.id}">Sửa</button>
                            <button type="button" class="btn btn--sm" data-open-map="${w.id}">Bản đồ</button>
                            ${
                              w.status === 'archived'
                                ? `<button type="button" class="btn btn--secondary btn--sm" data-restore-work="${w.id}">Khôi phục</button>`
                                : `<button type="button" class="btn btn--danger btn--sm" data-archive-work="${w.id}">Lưu trữ</button>`
                            }
                          </div>
                        </td>
                      </tr>
                    `
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>
              <div class="table-pagination" role="navigation" aria-label="Phân trang danh mục tác phẩm">
                <span class="text-sm text-muted">Hiển thị ${startIdx + 1}–${startIdx + pageRows.length} / ${totalFiltered} tác phẩm</span>
                ${
                  totalPages > 1
                    ? `
                  <div class="table-pagination__btns">
                    <button type="button" class="btn btn--sm" data-work-page="${workPage - 1}" ${workPage <= 1 ? 'disabled' : ''}>‹ Trước</button>
                    ${Array.from({ length: totalPages }, (_, i) => i + 1)
                      .map(
                        (p) =>
                          `<button type="button" class="btn btn--sm ${p === workPage ? 'btn--primary' : ''}" data-work-page="${p}" ${p === workPage ? 'aria-current="page"' : ''}>${p}</button>`
                      )
                      .join('')}
                    <button type="button" class="btn btn--sm" data-work-page="${workPage + 1}" ${workPage >= totalPages ? 'disabled' : ''}>Sau ›</button>
                  </div>
                `
                    : ''
                }
              </div>
            `
                : '<p class="text-sm text-muted">Không tìm thấy tác phẩm nào khớp điều kiện lọc.</p>'
            }
          </section>

          <section class="card card--heritage" aria-labelledby="wmWorkFormTitle">
            <h2 id="wmWorkFormTitle" class="card__title mb-2">${editing ? 'Chỉnh sửa: ' + window.VF.escapeHtml(editing.title) : 'Biên soạn Tác phẩm mới'}</h2>
            <form id="workForm" novalidate>
              <div class="form-group">
                <label class="form-label" for="wfTitle">Tên tác phẩm</label>
                <input id="wfTitle" name="title" class="form-control" type="text" value="${window.VF.escapeHtml(editing ? editing.title : '')}" placeholder="Ví dụ: Chiếc thuyền ngoài xa" required>
              </div>
              <div class="grid-2">
                <div class="form-group">
                  <label class="form-label" for="wfAuthor">Tác giả</label>
                  <input id="wfAuthor" name="author" class="form-control" type="text" value="${window.VF.escapeHtml(editing ? editing.author : '')}" placeholder="Nguyễn Minh Châu" required>
                </div>
                <div class="form-group">
                  <label class="form-label" for="wfGenre">Thể loại</label>
                  <select id="wfGenre" name="genreId" class="form-control">
                ${editing && !genreMap.has(Number(editing.genreId)) ? `<option value="${Number(editing.genreId)}" selected>Giữ thể loại đang ẩn</option>` : ''}
                    ${cache.genres
                      .map(
                        (g) =>
                          `<option value="${g.id}" ${editing && Number(editing.genreId) === Number(g.id) ? 'selected' : ''}>${window.VF.escapeHtml(g.name)}</option>`
                      )
                      .join('')}
                  </select>
                </div>
              </div>
              <div class="grid-3">
                <div class="form-group">
                  <label class="form-label" for="wfGrade">Khối lớp</label>
                  <select id="wfGrade" name="gradeLevel" class="form-control">
                    ${[10, 11, 12]
                      .map((g) => `<option value="${g}" ${editing && Number(editing.gradeLevel) === g ? 'selected' : ''}>Văn ${g}</option>`)
                      .join('')}
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label" for="wfTrack">Chuyên đề</label>
                  <select id="wfTrack" name="curriculumTrack" class="form-control">
                    ${['Soạn bài', 'Đọc hiểu', 'Nghị luận văn học']
                      .map((tr) => `<option value="${tr}" ${editing && editing.curriculumTrack === tr ? 'selected' : ''}>${tr}</option>`)
                      .join('')}
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label" for="wfStatus">Trạng thái</label>
                  <select id="wfStatus" name="status" class="form-control">
                    <option value="published" ${!editing || editing.status === 'published' ? 'selected' : ''}>Đã xuất bản</option>
                    <option value="draft" ${editing && editing.status === 'draft' ? 'selected' : ''}>Bản nháp</option>
                  </select>
                </div>
              </div>
              <div class="form-group">
              <label class="form-label" for="wfTopic">Chủ đề chương trình</label>
              <select id="wfTopic" name="topicId" class="form-control" aria-describedby="wfTopicHint"></select>
              <p id="wfTopicHint" class="text-sm text-muted" style="margin:5px 0 0;" aria-live="polite"></p>
            </div>
            <div class="form-group">
              <label class="form-label" for="wfCover">Ảnh bìa tác phẩm</label>
                <select id="wfCover" name="coverImage" class="form-control">
                ${coverOptions.map(
                    (opt) =>
                    `<option value="${window.VF.escapeHtml(opt.path)}" ${editing && editing.coverImage === opt.path ? 'selected' : ''}>${window.VF.escapeHtml(opt.label)}</option>`
                  ).join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="wfTheme">Chủ đề tư tưởng</label>
                <input id="wfTheme" name="theme" class="form-control" type="text" value="${window.VF.escapeHtml(editing ? editing.theme : '')}" placeholder="Ví dụ: Vẻ đẹp khuất lấp sau hiện thực đời thường" required>
              </div>
              <div class="form-group">
                <label class="form-label" for="wfQuote">Trích dẫn đắt giá (Blockquote)</label>
                <input id="wfQuote" name="quoteText" class="form-control" type="text" value="${window.VF.escapeHtml(editing && editing.featuredQuote ? editing.featuredQuote.text : '')}" placeholder="Câu văn hoặc đoạn thơ tiêu biểu...">
              </div>
              <div class="form-group">
                <label class="form-label" for="wfSummary">Tóm tắt ngắn</label>
                <textarea id="wfSummary" name="summary" class="form-control" style="min-height:66px;" required>${window.VF.escapeHtml(editing ? editing.summary : '')}</textarea>
              </div>
              <div class="form-group">
                <label class="form-label" for="wfContent">Nội dung văn bản đọc</label>
                <textarea id="wfContent" name="content" class="form-control" style="min-height:110px;" required>${window.VF.escapeHtml(editing ? (!editing.isCustomContent && window.VANFLOW_FULL_TEXTS && window.VANFLOW_FULL_TEXTS[String(editing.id)] ? window.VANFLOW_FULL_TEXTS[String(editing.id)] : editing.content) : '')}</textarea>
              </div>
              <div class="flex-gap">
                ${editing ? '<button type="button" id="btnCancelWorkEdit" class="btn btn--sm">Hủy sửa</button>' : ''}
                <button type="submit" class="btn btn--primary">${editing ? 'Lưu cập nhật tác phẩm' : 'Tạo tác phẩm mới'}</button>
              </div>
            </form>
          </section>
        </div>
      `;

      document.getElementById('wmSearchInput').addEventListener('input', (e) => {
        const pos = e.target.selectionStart;
        searchKeyword = e.target.value;
        workPage = 1;
        renderWorksTab(body);
        const inp = document.getElementById('wmSearchInput');
        if (inp) {
          inp.focus();
          if (typeof pos === 'number') inp.setSelectionRange(pos, pos);
        }
      });
      document.getElementById('wmStatusFilter').addEventListener('change', (e) => {
        statusFilterVal = e.target.value;
        workPage = 1;
        renderWorksTab(body);
      });
      body.querySelectorAll('[data-work-page]').forEach((b) => {
        b.addEventListener('click', () => {
          workPage = Number(b.dataset.workPage);
          renderWorksTab(body);
        });
      });
      document.getElementById('btnResetWorkForm').addEventListener('click', () => {
        editingWorkId = null;
        renderWorksTab(body);
      });
      const cancelBtn = document.getElementById('btnCancelWorkEdit');
      if (cancelBtn) cancelBtn.addEventListener('click', () => { editingWorkId = null; renderWorksTab(body); });

      body.querySelectorAll('[data-edit-work]').forEach((b) =>
        b.addEventListener('click', () => { editingWorkId = Number(b.dataset.editWork); renderWorksTab(body); })
      );
      body.querySelectorAll('[data-open-map]').forEach((b) =>
        b.addEventListener('click', () => {
          selectedWorkId = Number(b.dataset.openMap);
          activeTab = 'map';
          renderShell();
        })
      );
      body.querySelectorAll('[data-archive-work]').forEach((b) =>
        b.addEventListener('click', async () => {
          const id = Number(b.dataset.archiveWork);
          const target = cache.works.find((w) => Number(w.id) === id);
          const ok = await window.VF.confirmDialog({
            title: 'Lưu trữ mềm tác phẩm?',
            message: `Tác phẩm "${target ? target.title : '#' + id}" sẽ tạm ẩn khỏi danh mục hiển thị (dữ liệu liên kết vẫn được bảo toàn để khôi phục).`,
            confirmLabel: 'Lưu trữ',
            cancelLabel: 'Hủy',
            danger: true,
          });
          if (!ok) return;
          await window.VF.api.archive('works', id, 'archived');
          window.VF.toast('Đã lưu trữ mềm tác phẩm (giữ nguyên dữ liệu liên kết)!', 'success');
          await loadAll();
        })
      );
      body.querySelectorAll('[data-restore-work]').forEach((b) =>
        b.addEventListener('click', async () => {
          await window.VF.api.update('works', Number(b.dataset.restoreWork), { status: 'published' });
          window.VF.toast('Đã khôi phục tác phẩm sang trạng thái Xuất bản!', 'success');
          await loadAll();
        })
      );

      const workForm = document.getElementById('workForm');
      const fields = workForm.elements;
      if (editing?.status === 'archived') {
        fields.status.add(new Option('Đang lưu trữ', 'archived', true, true));
      }

      // Giữ nguyên liên kết cũ khi chỉ sửa tên, tác giả hoặc lời giới thiệu.
      function showTopicHint() {
        const selected = fields.topicId.selectedOptions[0];
        const hint = document.getElementById('wfTopicHint');
        hint.textContent = selected.dataset.legacy ||
          (fields.topicId.options.length === 1 ? 'Chưa có chủ đề cho thể loại này.' : '');
        hint.hidden = !hint.textContent;
      }
      function fillTopics() {
        const genreId = Number(fields.genreId.value);
        const topics = cache.topics.filter(t => Number(t.genreId) === genreId && t.status !== 'archived');
        const current = genreId === Number(editing?.genreId) ? editing.topicId : null;
        fields.topicId.replaceChildren(new Option('Chưa gắn chủ đề', ''));
        for (const item of topics) fields.topicId.add(new Option(item.name, item.id));
        if (current != null) {
          if (!topics.some(t => Number(t.id) === Number(current))) {
            const old = cache.topics.find(t => Number(t.id) === Number(current));
            const option = new Option('Giữ chủ đề hiện tại', current);
            option.dataset.legacy = '“' + (old?.name || '#' + current) + '” ' +
              (old && old.status !== 'archived' ? 'thuộc thể loại khác.' : 'không còn trong danh mục đang dùng.');
            fields.topicId.add(option);
          }
          fields.topicId.value = String(current);
        }
        showTopicHint();
      }
      fillTopics();
      fields.genreId.addEventListener('change', fillTopics);
      fields.topicId.addEventListener('change', showTopicHint);
      const original = new FormData(workForm);

      workForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const form = e.target;
        const submitted = new FormData(form);
        const changed = key => !editing || submitted.get(key) !== original.get(key);
        if (editing && !Array.from(original.keys()).some(changed)) {
          window.VF.toast('Tác phẩm chưa có thay đổi.', 'info');
          return;
        }
        const check = window.VF.validateForm(form, [
          { name: 'title', label: 'Tên tác phẩm', required: true, minLength: 2 },
          { name: 'author', label: 'Tác giả', required: true, minLength: 2 },
          { name: 'theme', label: 'Chủ đề tư tưởng', required: true, minLength: 4 },
          { name: 'summary', label: 'Tóm tắt ngắn', required: true, minLength: 10 },
          { name: 'content', label: 'Nội dung văn bản', required: true, minLength: 20 },
        ]);
        if (!check.valid) return;

        const values = {
          genreId: Number(fields.genreId.value),
          topicId: fields.topicId.value ? Number(fields.topicId.value) : null,
          title: check.data.title,
          author: check.data.author,
          gradeLevel: Number(fields.gradeLevel.value),
          curriculumTrack: fields.curriculumTrack.value,
          coverImage: fields.coverImage.value,
          summary: check.data.summary,
          theme: check.data.theme,
          status: fields.status.value,
        };
        // Văn bản SGK trong ô đọc có thể dài hơn bản tóm tắt trong kho.
        // Chỉ đánh dấu là bản tự soạn khi giáo viên trực tiếp sửa văn bản.
        const payload = editing ? {} : { createdBy: user.id, featured: false, era: 'Văn học Việt Nam THPT' };
        for (const key of Object.keys(values)) {
          if (changed(key)) payload[key] = values[key];
        }
        if (changed('content')) {
          payload.content = check.data.content;
          payload.isCustomContent = true;
        }
        if (changed('quoteText')) {
          const text = fields.quoteText.value.trim();
          payload.featuredQuote = text ? { text, source: `${check.data.author} — ${check.data.title}` } : null;
        }

        const submitBtn = form.querySelector('button[type="submit"]');
        await window.VF.withSubmitGuard(
          submitBtn,
          async () => {
            if (values.topicId && (changed('topicId') || changed('genreId'))) {
              const topic = await window.VF.api.getById('topics', values.topicId);
              if (!topic || topic.status !== 'visible' || Number(topic.genreId) !== values.genreId) {
                window.VF.toast('Chủ đề đã thay đổi. Hãy tải lại danh mục trước khi lưu.', 'warning');
                return;
              }
            }
            if (editing) {
              const current = await window.VF.api.getById('works', editing.id);
              if (!current || current.updatedAt !== editing.updatedAt || current.status !== editing.status ||
                  editingWorkId !== Number(editing.id) || !form.isConnected) {
                window.VF.toast('Tác phẩm đã thay đổi. Hãy tải lại để kiểm tra trước khi lưu.', 'warning');
                return;
              }
              await window.VF.api.update('works', editing.id, payload);
              window.VF.toast('Đã cập nhật tác phẩm thành công!', 'success');
            } else {
              const created = await window.VF.api.create('works', payload);
              selectedWorkId = created.id;
              window.VF.toast('Đã thêm tác phẩm mới vào kho Ngữ văn!', 'success');
            }
            editingWorkId = null;
            await loadAll();
          },
          { loadingText: 'Đang lưu tác phẩm...', fallbackMessage: 'Không thể lưu tác phẩm. Dữ liệu bạn nhập vẫn được giữ nguyên.' }
        );
      });
    }

    /* ---------------- TAB 2: BẢN ĐỒ SVG & NHÂN VẬT ---------------- */
    function renderMapTab(body) {
      const work = cache.works.find((w) => Number(w.id) === Number(selectedWorkId)) || cache.works[0];
      const workNodes = cache.nodes.filter((n) => Number(n.workId) === Number(work.id) && n.status !== 'archived');
      const workChars = cache.characters.filter((c) => Number(c.workId) === Number(work.id) && c.status !== 'archived');
      const editNode = editingNodeId ? workNodes.find((n) => Number(n.id) === Number(editingNodeId)) : null;
      if (!editNode) editingNodeId = null;
      const endpoints = workNodes.filter(n => n.id !== editNode?.id);

      body.innerHTML = `
        <div class="filter-bar">
          <label class="form-label" for="wmMapWorkSel" style="margin:0;">Tác phẩm dựng bản đồ:</label>
          ${renderWorkSelectorHtml('wmMapWorkSel')}
          <span class="badge badge--success">${workNodes.length} mắt xích SVG · ${workChars.length} nhân vật</span>
        </div>

        <div class="split-7-5 mb-3">
          <section class="card" aria-labelledby="wmMapPreviewTitle">
            <h2 id="wmMapPreviewTitle" class="card__title mb-2">Xem trước Bản đồ SVG trực tiếp</h2>
            <div id="wmLiveMapStage"></div>
            <div id="wmLiveMapDetail" class="mt-2" style="padding-top:12px; border-top:1px solid var(--border-color);"></div>
          </section>

          <section class="card card--heritage" aria-labelledby="wmNodeFormTitle">
            <h2 id="wmNodeFormTitle" class="card__title mb-2">${editNode ? 'Sửa mắt xích #' + editNode.id : 'Thêm mắt xích Bản đồ SVG'}</h2>
            <form id="nodeForm" novalidate>
              <div class="grid-2">
                <div class="form-group">
                  <label class="form-label" for="nfType">Loại mắt xích</label>
                  <select id="nfType" name="type" class="form-control">
                    <option value="character" ${editNode && editNode.type === 'character' ? 'selected' : ''}>Nhân vật</option>
                    <option value="event" ${!editNode || editNode.type === 'event' ? 'selected' : ''}>Sự kiện</option>
                    <option value="relation" ${editNode && editNode.type === 'relation' ? 'selected' : ''}>Mối liên hệ</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label" for="nfOrder">Thứ tự mạch truyện</label>
                  <input id="nfOrder" name="order" class="form-control" type="number" min="1" value="${editNode ? editNode.order : workNodes.length + 1}">
                </div>
              </div>
              <div class="form-group">
                <label class="form-label" for="nfLabel">Nhãn hiển thị trên bản đồ</label>
                <input id="nfLabel" name="label" class="form-control" type="text" value="${window.VF.escapeHtml(editNode ? editNode.label : '')}" placeholder="Ví dụ: Cuộc gặp gỡ định mệnh" required>
              </div>
              <div class="form-group">
                <label class="form-label" for="nfDetail">Phân tích chi tiết (hiện khi HS nhấp vào nút)</label>
                <textarea id="nfDetail" name="detail" class="form-control" style="min-height:76px;" required>${window.VF.escapeHtml(editNode ? editNode.detail : '')}</textarea>
              </div>
              <div class="grid-2">
                <div class="form-group">
                  <label class="form-label" for="nfX">Tọa độ X (80–600)</label>
                  <input id="nfX" name="x" class="form-control" type="number" min="60" max="620" value="${editNode ? editNode.x : 340}">
                </div>
                <div class="form-group">
                  <label class="form-label" for="nfY">Tọa độ Y (60–290)</label>
                  <input id="nfY" name="y" class="form-control" type="number" min="50" max="300" value="${editNode ? editNode.y : 175}">
                </div>
              </div>
              <div id="relationLinkFields" ${editNode && editNode.type === 'relation' ? '' : 'hidden'}>
                <div class="grid-2">
                  <div class="form-group">
                    <label class="form-label" for="nfFrom">Nối từ nút</label>
                    <select id="nfFrom" name="fromNodeId" class="form-control">
                      ${endpoints.map((n) => `<option value="${n.id}" ${editNode && Number(editNode.fromNodeId) === Number(n.id) ? 'selected' : ''}>${window.VF.escapeHtml(n.label)}</option>`).join('')}
                    </select>
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="nfTo">Đến nút</label>
                    <select id="nfTo" name="toNodeId" class="form-control">
                      <option value="">Tự nối theo bố cục bản đồ</option>
                      ${endpoints.map((n) => `<option value="${n.id}" ${editNode && Number(editNode.toNodeId) === Number(n.id) ? 'selected' : ''}>${window.VF.escapeHtml(n.label)}</option>`).join('')}
                    </select>
                  </div>
                </div>
              </div>
              <div class="flex-gap">
                ${editNode ? '<button type="button" id="btnCancelNodeEdit" class="btn btn--sm">Hủy</button>' : ''}
                <button type="submit" class="btn btn--primary btn--sm">${editNode ? 'Lưu mắt xích' : '+ Thêm vào bản đồ'}</button>
              </div>
            </form>
          </section>
        </div>

        <div class="grid-2">
          <section class="card" aria-labelledby="wmNodesTableTitle">
            <h3 id="wmNodesTableTitle" class="card__title mb-2">Danh sách mắt xích bản đồ (${workNodes.length})</h3>
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th>#</th><th>Nhãn</th><th>Loại</th><th>Tọa độ</th><th>Thao tác</th></tr></thead>
                <tbody>
                  ${workNodes
                    .map(
                      (n) => `
                    <tr>
                      <td>${n.order || n.id}</td>
                      <td><strong>${window.VF.escapeHtml(n.label)}</strong></td>
                      <td><span class="badge badge--neutral">${window.VF.escapeHtml(n.type === 'character' ? 'Nhân vật' : n.type === 'event' ? 'Sự kiện' : n.type === 'relation' ? 'Mối liên hệ' : n.type)}</span></td>
                      <td>(${n.x}, ${n.y})</td>
                      <td>
                        <div class="flex-gap">
                          <button type="button" class="btn btn--sm" data-edit-node="${n.id}">Sửa</button>
                          <button type="button" class="btn btn--danger btn--sm" data-arch-node="${n.id}">Lưu trữ</button>
                        </div>
                      </td>
                    </tr>
                  `
                    )
                    .join('')}
                </tbody>
              </table>
            </div>
          </section>

          <section class="card" aria-labelledby="wmCharFormTitle">
            <h3 id="wmCharFormTitle" class="card__title mb-2">Hồ sơ Nhân vật của tác phẩm (${workChars.length})</h3>
            <form id="charForm" class="mb-2" novalidate>
              <div class="grid-2">
                <div class="form-group">
                  <label class="form-label" for="cfName">Tên nhân vật</label>
                  <input id="cfName" name="name" class="form-control" type="text" placeholder="Ví dụ: Thống lí Pá Tra" required>
                </div>
                <div class="form-group">
                  <label class="form-label" for="cfRole">Vai trò</label>
                  <input id="cfRole" name="role" class="form-control" type="text" placeholder="Nhân vật phản diện" required>
                </div>
              </div>
              <div class="form-group">
                <label class="form-label" for="cfRelation">Mối quan hệ chính</label>
                <input id="cfRelation" name="relation" class="form-control" type="text" placeholder="Cha A Sử, kẻ bắt Mị làm con dâu gạt nợ" required>
              </div>
              <button type="submit" class="btn btn--secondary btn--sm">+ Thêm hồ sơ nhân vật</button>
            </form>
            ${workChars
              .map(
                (c) => `
              <div class="outline-item flex-between" style="padding:10px 12px;">
                <div>
                  <strong>${window.VF.escapeHtml(c.name)}</strong> <span class="badge badge--neutral">${window.VF.escapeHtml(c.role)}</span>
                  <div class="text-sm text-muted">${window.VF.escapeHtml(c.relation)}</div>
                </div>
                <button type="button" class="btn btn--danger btn--sm" data-arch-char="${c.id}">Lưu trữ</button>
              </div>
            `
              )
              .join('')}
          </section>
        </div>
      `;

      window.VanFlowSvgMap.mountInteractiveMap({
        stageEl: document.getElementById('wmLiveMapStage'),
        detailEl: document.getElementById('wmLiveMapDetail'),
        nodes: workNodes,
        characters: workChars,
        workTitle: work.title,
      });

      document.getElementById('wmMapWorkSel').addEventListener('change', (e) => {
        selectedWorkId = Number(e.target.value);
        editingNodeId = null;
        renderMapTab(body);
      });

      const nfType = document.getElementById('nfType');
      const relFields = document.getElementById('relationLinkFields');
      nfType.addEventListener('change', () => {
        relFields.hidden = nfType.value !== 'relation';
      });

      const cancelN = document.getElementById('btnCancelNodeEdit');
      if (cancelN) cancelN.addEventListener('click', () => { editingNodeId = null; renderMapTab(body); });

      body.querySelectorAll('[data-edit-node]').forEach((b) =>
        b.addEventListener('click', () => { editingNodeId = Number(b.dataset.editNode); renderMapTab(body); })
      );
      body.querySelectorAll('[data-arch-node]').forEach((b) =>
        b.addEventListener('click', async () => {
          const ok = await window.VF.confirmDialog({
            title: 'Lưu trữ mắt xích bản đồ SVG?',
            message: 'Mắt xích này sẽ được ẩn khỏi sơ đồ tương tác hiện tại.',
            confirmLabel: 'Lưu trữ',
            cancelLabel: 'Hủy',
            danger: true,
          });
          if (!ok) return;
          await window.VF.api.archive('workNodes', Number(b.dataset.archNode), 'archived');
          window.VF.toast('Đã lưu trữ mắt xích bản đồ!', 'success');
          await loadAll();
        })
      );
      body.querySelectorAll('[data-arch-char]').forEach((b) =>
        b.addEventListener('click', async () => {
          const ok = await window.VF.confirmDialog({
            title: 'Lưu trữ hồ sơ nhân vật?',
            message: 'Hồ sơ nhân vật này sẽ tạm ẩn khỏi danh sách nhân vật của tác phẩm.',
            confirmLabel: 'Lưu trữ',
            cancelLabel: 'Hủy',
            danger: true,
          });
          if (!ok) return;
          await window.VF.api.archive('characters', Number(b.dataset.archChar), 'archived');
          window.VF.toast('Đã lưu trữ hồ sơ nhân vật!', 'success');
          await loadAll();
        })
      );

      document.getElementById('nodeForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const form = e.target;
        const isRel = form.elements.type.value === 'relation';
        const check = window.VF.validateForm(form, [
          { name: 'label', label: 'Nhãn mắt xích', required: true, minLength: 2 },
          { name: 'detail', label: 'Phân tích chi tiết', required: true, minLength: 8 },
          { name: 'x', label: 'Tọa độ X', required: true, min: 60, max: 620 },
          { name: 'y', label: 'Tọa độ Y', required: true, min: 50, max: 300 },
        ]);
        if (!check.valid) return;

        if (isRel && form.elements.fromNodeId && form.elements.toNodeId) {
          if (form.elements.fromNodeId.value === form.elements.toNodeId.value) {
            window.VF.showFieldError(form.elements.toNodeId, 'Quan hệ không được nối một nút về chính nó.');
            return;
          }
        }

        const payload = {
          workId: Number(work.id),
          type: form.elements.type.value,
          label: check.data.label,
          detail: check.data.detail,
          order: Number(form.elements.order.value) || workNodes.length + 1,
          x: Number(check.data.x),
          y: Number(check.data.y),
          status: 'active',
        };
        // Sửa nhãn hoặc tọa độ sự kiện không được xóa đường nối có sẵn.
        if (isRel) {
          payload.fromNodeId = Number(form.elements.fromNodeId.value);
          payload.toNodeId = Number(form.elements.toNodeId.value) || null;
        } else if (editNode?.type === 'relation') {
          payload.fromNodeId = null;
          payload.toNodeId = null;
        }

        const submitBtn = form.querySelector('button[type="submit"]');
        await window.VF.withSubmitGuard(
          submitBtn,
          async () => {
            if (!form.isConnected || Number(selectedWorkId) !== Number(work.id)) return;
            if (editNode) {
              const current = await window.VF.api.getById('workNodes', editNode.id);
              if (!current || current.workId !== work.id || current.status === 'archived' ||
                  current.updatedAt !== editNode.updatedAt || !form.isConnected) {
                window.VF.toast('Mắt xích đã thay đổi. Hãy tải lại bản đồ trước khi lưu.', 'warning');
                return;
              }
              await window.VF.api.update('workNodes', editNode.id, payload);
              window.VF.toast('Đã cập nhật mắt xích trên Bản đồ SVG!', 'success');
            } else {
              await window.VF.api.create('workNodes', payload);
              window.VF.toast('Đã thêm mắt xích mới lên Bản đồ SVG!', 'success');
            }
            editingNodeId = null;
            await loadAll();
          },
          { loadingText: 'Đang lưu mắt xích...' }
        );
      });

      document.getElementById('charForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const form = e.target;
        const check = window.VF.validateForm(form, [
          {
            name: 'name',
            label: 'Tên nhân vật',
            required: true,
            minLength: 2,
            custom: (val) =>
              workChars.some((c) => c.name.toLowerCase() === val.toLowerCase())
                ? 'Nhân vật này đã tồn tại trong tác phẩm.'
                : '',
          },
          { name: 'role', label: 'Vai trò', required: true, minLength: 2 },
          { name: 'relation', label: 'Mối quan hệ', required: true, minLength: 4 },
        ]);
        if (!check.valid) return;

        await window.VF.api.create('characters', {
          workId: Number(work.id),
          name: check.data.name,
          role: check.data.role,
          traits: ['Nhân vật tiêu biểu'],
          relation: check.data.relation,
          detail: check.data.relation,
          quote: '',
          status: 'active',
        });
        window.VF.toast(`Đã thêm hồ sơ nhân vật "${check.data.name}"!`, 'success');
        await loadAll();
      });
    }

    /* ---------------- TAB 3: BỘ SƯU TẬP MINH HỌA GALLERY ---------------- */
    function renderGalleryTab(body) {
      const work = cache.works.find((w) => Number(w.id) === Number(selectedWorkId)) || cache.works[0];
      const items = cache.gallery.filter((g) => Number(g.workId) === Number(work.id) && g.status !== 'archived');

      body.innerHTML = `
        <div class="filter-bar">
          <label class="form-label" for="wmGalWorkSel" style="margin:0;">Tác phẩm:</label>
          ${renderWorkSelectorHtml('wmGalWorkSel')}
          <span class="badge badge--primary">${items.length} tranh minh họa</span>
        </div>

        <div class="split-7-5">
          <section class="card" aria-labelledby="wmGalListTitle">
            <h2 id="wmGalListTitle" class="card__title mb-2">Tranh minh họa của "${window.VF.escapeHtml(work.title)}"</h2>
            <div id="wmGalGrid"></div>
          </section>

          <section class="card card--heritage" aria-labelledby="wmGalFormTitle">
            <h2 id="wmGalFormTitle" class="card__title mb-2">Thêm tranh minh họa vào Gallery</h2>
            <form id="galleryForm" novalidate>
              <div class="form-group">
                <label class="form-label" for="gfTitle">Tiêu đề tranh</label>
                <input id="gfTitle" name="title" class="form-control" type="text" placeholder="Ví dụ: Tiếng sáo gọi bạn đêm xuân" required>
              </div>
              <div class="form-group">
                <label class="form-label" for="gfCat">Phân loại</label>
                <select id="gfCat" name="category" class="form-control">
                  <option value="Không gian nghệ thuật">Không gian nghệ thuật</option>
                  <option value="Chi tiết đắt giá">Chi tiết đắt giá</option>
                  <option value="Bối cảnh lịch sử">Bối cảnh lịch sử</option>
                  <option value="Biểu tượng văn học">Biểu tượng văn học</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="gfImg">Chọn tệp minh họa có sẵn</label>
                <select id="gfImg" name="image" class="form-control">
                  ${GALLERY_ART_OPTIONS.map((o) => `<option value="${o.path}">${window.VF.escapeHtml(o.label)}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="gfCap">Chú thích phân tích nghệ thuật</label>
                <textarea id="gfCap" name="caption" class="form-control" style="min-height:80px;" required></textarea>
              </div>
              <div class="form-group">
                <label class="form-label" for="gfCredit">Nguồn ảnh / Ghi công (tùy chọn)</label>
                <input id="gfCredit" name="credit" class="form-control" type="text" placeholder="Để trống nếu chưa có nguồn xác thực">
              </div>
              <button type="submit" class="btn btn--primary btn--sm">+ Thêm vào bộ sưu tập</button>
            </form>
          </section>
        </div>
      `;

      window.VF.renderGalleryGrid(document.getElementById('wmGalGrid'), items);

      document.getElementById('wmGalWorkSel').addEventListener('change', (e) => {
        selectedWorkId = Number(e.target.value);
        renderGalleryTab(body);
      });

      document.getElementById('galleryForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const form = e.target;
        const check = window.VF.validateForm(form, [
          { name: 'title', label: 'Tiêu đề tranh', required: true, minLength: 4 },
          { name: 'caption', label: 'Chú thích phân tích', required: true, minLength: 10 },
        ]);
        if (!check.valid) return;

        const creditVal = form.elements.credit ? form.elements.credit.value.trim() : '';
        const newGalleryRecord = {
          workId: Number(work.id),
          title: check.data.title,
          category: form.elements.category.value,
          image: form.elements.image.value,
          caption: check.data.caption,
          order: items.length + 1,
          status: 'active',
        };
        if (creditVal) newGalleryRecord.credit = creditVal;
        await window.VF.api.create('galleryItems', newGalleryRecord);
        window.VF.toast('Đã bổ sung tranh minh họa mới!', 'success');
        await loadAll();
      });
    }

    /* ---------------- TAB 4: NGÂN HÀNG CÂU HỎI QUIZ ---------------- */
    // Đề viết và câu hỏi có thể trùng mã. Chỉ thao tác trên câu của đúng tác phẩm.
    async function checkQuizTarget(question, workId) {
      try {
        const current = question && await window.VF.api.getById('quizQuestions', question.id);
        if (current && current.status !== 'archived' && Number(current.workId) === Number(workId)
            && Number(selectedWorkId) === Number(workId) && activeTab === 'quiz'
            && current.updatedAt === question.updatedAt && current.question === question.question) {
          return true;
        }
        window.VF.toast('Câu hỏi đã thay đổi hoặc không thuộc tác phẩm này. Hãy kiểm tra lại danh sách.', 'warning');
        editingQuizId = null;
        await loadAll();
      } catch (err) {
        window.VF.toast('Không thể kiểm tra câu hỏi. Vui lòng thử lại.', 'error');
      }
      return false;
    }

    function renderQuizTab(body) {
      const work = cache.works.find((w) => Number(w.id) === Number(selectedWorkId)) || cache.works[0];
      const qList = cache.quizzes.filter((q) => Number(q.workId) === Number(work.id) && q.status !== 'archived');
      const editQ = editingQuizId ? qList.find((q) => Number(q.id) === Number(editingQuizId)) : null;
      if (!editQ) editingQuizId = null;

      body.innerHTML = `
        <div class="filter-bar">
          <label class="form-label" for="wmQuizWorkSel" style="margin:0;">Tác phẩm:</label>
          ${renderWorkSelectorHtml('wmQuizWorkSel')}
          <span class="badge badge--success">${qList.length} câu hỏi Quiz</span>
        </div>

        <div class="split-7-5">
          <section class="card" aria-labelledby="wmQuizListTitle">
            <h2 id="wmQuizListTitle" class="card__title mb-2">Ngân hàng câu hỏi của "${window.VF.escapeHtml(work.title)}"</h2>
            ${
              qList.length
                ? qList
                    .map(
                      (q, idx) => `
                  <article class="outline-item">
                    <div class="flex-between mb-2">
                      <strong>Câu ${idx + 1}: ${window.VF.escapeHtml(q.question)}</strong>
                      <div class="flex-gap">
                        <button type="button" class="btn btn--sm" data-edit-quiz="${q.id}">Sửa</button>
                        <button type="button" class="btn btn--danger btn--sm" data-arch-quiz="${q.id}">Lưu trữ</button>
                      </div>
                    </div>
                    <p class="text-sm" style="margin:0 0 4px;">
                      <strong>Đáp án đúng:</strong> ${window.VF.escapeHtml((q.options || [])[q.correctIndex] || '')}
                    </p>
                    <p class="text-sm text-muted" style="margin:0;"><strong>Giải thích:</strong> ${window.VF.escapeHtml(q.explanation)}</p>
                  </article>
                `
                    )
                    .join('')
                : '<p class="text-sm text-muted">Tác phẩm này chưa có câu hỏi Quiz nào.</p>'
            }
          </section>

          <section class="card card--heritage" aria-labelledby="wmQuizFormTitle">
            <h2 id="wmQuizFormTitle" class="card__title mb-2">${editQ ? 'Chỉnh sửa câu hỏi #' + editQ.id : 'Soạn câu hỏi Quiz mới'}</h2>
            <form id="quizForm" novalidate>
              <div class="form-group">
                <label class="form-label" for="qfQuestion">Nội dung câu hỏi</label>
                <textarea id="qfQuestion" name="question" class="form-control" style="min-height:70px;" required>${window.VF.escapeHtml(editQ ? editQ.question : '')}</textarea>
              </div>
              ${[0, 1, 2, 3]
                .map(
                  (i) => `
                <div class="form-group">
                  <label class="form-label" for="qfOpt${i}">Phương án ${['A', 'B', 'C', 'D'][i]}</label>
                  <input id="qfOpt${i}" name="opt${i}" class="form-control" type="text" value="${window.VF.escapeHtml(editQ && editQ.options ? editQ.options[i] || '' : '')}" required>
                </div>
              `
                )
                .join('')}
              <div class="form-group">
                <label class="form-label" for="qfCorrect">Đáp án đúng</label>
                <select id="qfCorrect" name="correctIndex" class="form-control">
                  ${[0, 1, 2, 3]
                    .map(
                      (i) =>
                        `<option value="${i}" ${editQ && Number(editQ.correctIndex) === i ? 'selected' : ''}>Phương án ${['A', 'B', 'C', 'D'][i]}</option>`
                    )
                    .join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="qfHint">Gợi ý tư duy (hiện trước khi chọn)</label>
                <input id="qfHint" name="hint" class="form-control" type="text" value="${window.VF.escapeHtml(editQ ? editQ.hint : '')}" required>
              </div>
              <div class="form-group">
                <label class="form-label" for="qfExpl">Giải thích &amp; Liên hệ tác phẩm</label>
                <textarea id="qfExpl" name="explanation" class="form-control" style="min-height:70px;" required>${window.VF.escapeHtml(editQ ? editQ.explanation : '')}</textarea>
              </div>
              <div class="flex-gap">
                ${editQ ? '<button type="button" id="btnCancelQuizEdit" class="btn btn--sm">Hủy</button>' : ''}
                <button type="submit" class="btn btn--primary btn--sm">${editQ ? 'Lưu câu hỏi' : '+ Thêm câu hỏi Quiz'}</button>
              </div>
            </form>
          </section>
        </div>
      `;

      document.getElementById('wmQuizWorkSel').addEventListener('change', (e) => {
        selectedWorkId = Number(e.target.value);
        editingQuizId = null;
        renderQuizTab(body);
      });
      const cancelQ = document.getElementById('btnCancelQuizEdit');
      if (cancelQ) cancelQ.addEventListener('click', () => { editingQuizId = null; renderQuizTab(body); });

      body.querySelectorAll('[data-edit-quiz]').forEach((b) =>
        b.addEventListener('click', async () => {
          const q = qList.find(item => Number(item.id) === Number(b.dataset.editQuiz));
          if (!await checkQuizTarget(q, work.id)) return;
          editingQuizId = Number(q.id);
          renderQuizTab(body);
          document.getElementById('qfQuestion').focus();
        })
      );
      body.querySelectorAll('[data-arch-quiz]').forEach((b) =>
        b.addEventListener('click', async () => {
          const q = qList.find(item => Number(item.id) === Number(b.dataset.archQuiz));
          if (!await checkQuizTarget(q, work.id)) return;
          const ok = await window.VF.confirmDialog({
            title: 'Lưu trữ câu hỏi Quiz?',
            message: 'Tác phẩm “' + work.title + '” · ' + q.question + ' Câu này sẽ không còn trong lượt ôn mới.',
            confirmLabel: 'Lưu trữ',
            cancelLabel: 'Hủy',
            danger: true,
          });
          if (!ok || !await checkQuizTarget(q, work.id)) return;
          try {
            await window.VF.api.archive('quizQuestions', Number(q.id), 'archived');
          } catch (err) {
            window.VF.toast('Chưa lưu trữ được câu hỏi. Vui lòng thử lại.', 'error');
            return;
          }
          editingQuizId = null;
          window.VF.toast('Đã lưu trữ câu hỏi Quiz!', 'success');
          await loadAll();
        })
      );

      document.getElementById('quizForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const form = e.target;
        const check = window.VF.validateForm(form, [
          { name: 'question', label: 'Câu hỏi', required: true, minLength: 8 },
          { name: 'opt0', label: 'Phương án A', required: true },
          { name: 'opt1', label: 'Phương án B', required: true },
          { name: 'opt2', label: 'Phương án C', required: true },
          { name: 'opt3', label: 'Phương án D', required: true },
          { name: 'hint', label: 'Gợi ý tư duy', required: true, minLength: 5 },
          { name: 'explanation', label: 'Giải thích phân tích', required: true, minLength: 8 },
        ]);
        if (!check.valid) return;

        const payload = {
          workId: Number(work.id),
          question: check.data.question,
          options: [check.data.opt0, check.data.opt1, check.data.opt2, check.data.opt3],
          correctIndex: Number(form.elements.correctIndex.value),
          hint: check.data.hint,
          explanation: check.data.explanation,
          status: 'active',
        };

        const submitBtn = form.querySelector('button[type="submit"]');
        await window.VF.withSubmitGuard(
          submitBtn,
          async () => {
            if (editQ) {
              if (!await checkQuizTarget(editQ, work.id)) return;
              await window.VF.api.update('quizQuestions', editQ.id, payload);
              window.VF.toast('Đã cập nhật câu hỏi Quiz!', 'success');
            } else {
              await window.VF.api.create('quizQuestions', payload);
              window.VF.toast('Đã thêm câu hỏi Quiz mới!', 'success');
            }
            editingQuizId = null;
            await loadAll();
          },
          { loadingText: 'Đang lưu câu hỏi...' }
        );
      });
    }

    await loadAll();
  });
})(window, document);
