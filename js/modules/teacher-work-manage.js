/* ==========================================================================
   MODULE MÀN HÌNH 10: QUẢN LÝ TÁC PHẨM, BẢN ĐỒ NHÂN VẬT & CÂU HỎI QUIZ
   (js/modules/teacher-work-manage.js)
   Tệp HTML: pages/teacher-work-manage.html | Vai trò: Giáo viên | CRUD: C/R/U/Archive | SV2
   ========================================================================== */

(function () {
  'use strict';

  const host = document.getElementById('workManageHost');
  const tabBtns = document.querySelectorAll('[data-mgtab]');

  let currentUser = null;
  let activeTab = 'works';
  let works = [];
  let genres = [];
  let topics = [];
  let nodes = [];
  let quizQuestions = [];

  let editingWorkId = null;
  let selectedWorkIdForMap = null;
  let editingNodeId = null;
  let editingQuizId = null;

  let filterStatus = 'all';
  let searchKeyword = '';

  async function loadAllData() {
    VF.renderLoading(host, 'Đang tải kho tác phẩm, mắt xích bản đồ và câu hỏi ôn tập...');
    try {
      const [wList, gList, tList, nList, qList] = await Promise.all([
        VanFlowAPI.getAll('works', { includeArchived: true }),
        VanFlowAPI.getAll('genres', { filters: { status: 'visible' }, ignoreDemoState: true }),
        VanFlowAPI.getAll('topics', { filters: { status: 'visible' }, ignoreDemoState: true }),
        VanFlowAPI.getAll('workNodes', { includeArchived: true, ignoreDemoState: true }),
        VanFlowAPI.getAll('quizQuestions', { includeArchived: true, ignoreDemoState: true }),
      ]);

      works = wList;
      genres = gList;
      topics = tList;
      nodes = nList;
      quizQuestions = qList;

      if (!selectedWorkIdForMap && works.length) {
        selectedWorkIdForMap = works[0].id;
      }
      renderActiveTab();
    } catch (err) {
      VF.renderError(host, err.message, loadAllData);
    }
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.mgtab;
      tabBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      renderActiveTab();
    });
  });

  function renderActiveTab() {
    if (activeTab === 'works') renderWorksTab();
    else if (activeTab === 'nodes') renderNodesTab();
    else renderQuizTab();
  }

  /* ---------------- TAB 1: CRUD & LƯU TRỮ MỀM TÁC PHẨM ---------------- */
  function renderWorksTab() {
    const editing = works.find((w) => Number(w.id) === Number(editingWorkId)) || null;
    const genreMap = Object.fromEntries(genres.map((g) => [g.id, g.name]));

    const filtered = works.filter((w) => {
      const matchSt = filterStatus === 'all' ? w.status !== 'archived' : w.status === filterStatus;
      const kw = searchKeyword.toLowerCase();
      const matchKw = !kw || w.title.toLowerCase().includes(kw) || w.author.toLowerCase().includes(kw);
      return matchSt && matchKw;
    });

    host.innerHTML = `
      <div class="split-7-5">
        <section class="card">
          <div class="card__header">
            <h2 class="card__title">Danh sách Tác phẩm (${filtered.length})</h2>
          </div>
          <div class="filter-bar">
            <input type="search" id="wSearch" class="form-control" placeholder="Tìm tên tác phẩm, tác giả..." value="${VF.escapeHtml(searchKeyword)}" style="flex:1;">
            <select id="wStatusFilter" class="form-control">
              <option value="all" ${filterStatus === 'all' ? 'selected' : ''}>Đang hoạt động (Ẩn Lưu trữ)</option>
              <option value="published" ${filterStatus === 'published' ? 'selected' : ''}>Đã xuất bản</option>
              <option value="draft" ${filterStatus === 'draft' ? 'selected' : ''}>Bản nháp</option>
              <option value="archived" ${filterStatus === 'archived' ? 'selected' : ''}>Kho lưu trữ</option>
            </select>
          </div>

          ${
            !filtered.length
              ? '<div class="state-box"><p class="text-muted">Chưa có tác phẩm nào khớp bộ lọc hiện tại.</p></div>'
              : `<div class="table-wrap">
                  <table class="data-table">
                    <thead>
                      <tr>
                        <th>Tác phẩm</th>
                        <th>Thể loại / Lớp</th>
                        <th>Trạng thái</th>
                        <th>Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${filtered
                        .map(
                          (w) => `
                        <tr>
                          <td>
                            <strong>${VF.escapeHtml(w.title)}</strong>
                            <div class="text-sm text-muted">${VF.escapeHtml(w.author)}</div>
                          </td>
                          <td>${VF.escapeHtml(genreMap[w.genreId] || '—')} · K${VF.escapeHtml(w.gradeLevel || 12)}</td>
                          <td>${VF.statusBadge(w.status)}</td>
                          <td>
                            <div class="flex-gap">
                              <button type="button" class="btn btn--sm" data-editwork="${w.id}">Sửa</button>
                              <button type="button" class="btn btn--sm" data-openmap="${w.id}">Bản đồ</button>
                              ${
                                w.status === 'archived'
                                  ? `<button type="button" class="btn btn--sm btn--primary" data-restorework="${w.id}">Khôi phục</button>`
                                  : w.status === 'draft'
                                  ? `<button type="button" class="btn btn--sm btn--danger" data-delwork="${w.id}">Xóa nháp</button>`
                                  : `<button type="button" class="btn btn--sm btn--danger" data-archivework="${w.id}">Lưu trữ</button>`
                              }
                            </div>
                          </td>
                        </tr>`
                        )
                        .join('')}
                    </tbody>
                  </table>
                </div>`
          }
        </section>

        <aside class="card">
          <div class="flex-between mb-2">
            <h2 class="card__title">${editing ? `Chỉnh sửa: ${VF.escapeHtml(editing.title)}` : 'Thêm Tác phẩm mới'}</h2>
            ${editing ? '<button type="button" id="cancelEditWorkBtn" class="btn btn--sm">Hủy sửa</button>' : ''}
          </div>
          <form id="workForm" novalidate>
            <div class="form-group">
              <label class="form-label" for="wfTitle">Tên tác phẩm *</label>
              <input type="text" id="wfTitle" name="title" class="form-control" value="${VF.escapeHtml(editing ? editing.title : '')}">
            </div>
            <div class="grid-2">
              <div class="form-group">
                <label class="form-label" for="wfAuthor">Tác giả *</label>
                <input type="text" id="wfAuthor" name="author" class="form-control" value="${VF.escapeHtml(editing ? editing.author : '')}">
              </div>
              <div class="form-group">
                <label class="form-label" for="wfGrade">Khối lớp *</label>
                <select id="wfGrade" name="gradeLevel" class="form-control">
                  ${[10, 11, 12]
                    .map((g) => `<option value="${g}" ${Number(editing?.gradeLevel || 12) === g ? 'selected' : ''}>Lớp ${g}</option>`)
                    .join('')}
                </select>
              </div>
            </div>
            <div class="grid-2">
              <div class="form-group">
                <label class="form-label" for="wfGenre">Thể loại *</label>
                <select id="wfGenre" name="genreId" class="form-control">
                  ${genres.map((g) => `<option value="${g.id}" ${Number(editing?.genreId) === Number(g.id) ? 'selected' : ''}>${VF.escapeHtml(g.name)}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="wfStatus">Trạng thái xuất bản</label>
                <select id="wfStatus" name="status" class="form-control">
                  <option value="published" ${editing?.status === 'published' ? 'selected' : ''}>Đã xuất bản (HS xem được)</option>
                  <option value="draft" ${editing?.status === 'draft' ? 'selected' : ''}>Bản nháp</option>
                </select>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label" for="wfTheme">Chủ đề tư tưởng trọng tâm *</label>
              <input type="text" id="wfTheme" name="theme" class="form-control" value="${VF.escapeHtml(editing ? editing.theme : '')}">
            </div>
            <div class="form-group">
              <label class="form-label" for="wfSummary">Tóm tắt ngắn *</label>
              <textarea id="wfSummary" name="summary" class="form-control" rows="2" style="min-height:66px;">${VF.escapeHtml(editing ? editing.summary || '' : '')}</textarea>
            </div>
            <div class="form-group">
              <label class="form-label" for="wfContent">Văn bản / Trích đoạn trọng tâm *</label>
              <textarea id="wfContent" name="content" class="form-control" rows="5">${VF.escapeHtml(editing ? editing.content : '')}</textarea>
            </div>
            <button type="submit" class="btn btn--primary" style="width:100%;">
              ${editing ? '💾 Cập nhật tác phẩm' : '＋ Tạo tác phẩm mới'}
            </button>
          </form>
        </aside>
      </div>
    `;

    document.getElementById('wSearch').addEventListener('input', (e) => {
      searchKeyword = e.target.value;
      renderWorksTab();
    });
    document.getElementById('wStatusFilter').addEventListener('change', (e) => {
      filterStatus = e.target.value;
      renderWorksTab();
    });

    const cancelBtn = document.getElementById('cancelEditWorkBtn');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        editingWorkId = null;
        renderWorksTab();
      });
    }

    host.querySelectorAll('[data-editwork]').forEach((b) =>
      b.addEventListener('click', () => {
        editingWorkId = Number(b.dataset.editwork);
        renderWorksTab();
      })
    );
    host.querySelectorAll('[data-openmap]').forEach((b) =>
      b.addEventListener('click', () => {
        selectedWorkIdForMap = Number(b.dataset.openmap);
        activeTab = 'nodes';
        tabBtns.forEach((tb) => tb.classList.toggle('is-active', tb.dataset.mgtab === 'nodes'));
        renderNodesTab();
      })
    );
    host.querySelectorAll('[data-archivework]').forEach((b) =>
      b.addEventListener('click', async () => {
        const id = Number(b.dataset.archivework);
        const updated = await VanFlowAPI.archive('works', id, 'archived');
        works = works.map((w) => (Number(w.id) === id ? updated : w));
        VF.toast('Đã chuyển tác phẩm vào Kho lưu trữ (giữ nguyên lịch sử bài làm của học sinh).', 'success');
        renderWorksTab();
      })
    );
    host.querySelectorAll('[data-restorework]').forEach((b) =>
      b.addEventListener('click', async () => {
        const id = Number(b.dataset.restorework);
        const updated = await VanFlowAPI.update('works', id, { status: 'published' });
        works = works.map((w) => (Number(w.id) === id ? updated : w));
        VF.toast('Đã khôi phục và xuất bản lại tác phẩm!', 'success');
        renderWorksTab();
      })
    );
    host.querySelectorAll('[data-delwork]').forEach((b) =>
      b.addEventListener('click', async () => {
        const id = Number(b.dataset.delwork);
        await VanFlowAPI.remove('works', id);
        works = works.filter((w) => Number(w.id) !== id);
        VF.toast('Đã xóa bản nháp tác phẩm.');
        renderWorksTab();
      })
    );

    document.getElementById('workForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = e.target;
      const check = VF.validateForm(form, [
        { name: 'title', label: 'Tên tác phẩm', required: true, minLength: 2 },
        { name: 'author', label: 'Tác giả', required: true, minLength: 2 },
        { name: 'theme', label: 'Chủ đề tư tưởng', required: true, minLength: 5 },
        { name: 'summary', label: 'Tóm tắt ngắn', required: true, minLength: 15 },
        { name: 'content', label: 'Nội dung trích đoạn', required: true, minLength: 30 },
      ]);
      if (!check.valid) return;

      const payload = {
        title: check.data.title,
        author: check.data.author,
        gradeLevel: Number(form.elements.gradeLevel.value),
        genreId: Number(form.elements.genreId.value),
        topicId: topics[0] ? topics[0].id : 1,
        theme: check.data.theme,
        summary: check.data.summary,
        content: check.data.content,
        status: form.elements.status.value,
        featured: true,
        createdBy: currentUser.id,
      };

      if (editing) {
        const updated = await VanFlowAPI.update('works', editing.id, payload);
        works = works.map((w) => (Number(w.id) === Number(editing.id) ? updated : w));
        editingWorkId = null;
        VF.toast('Đã cập nhật thông tin tác phẩm!', 'success');
      } else {
        const created = await VanFlowAPI.create('works', payload);
        works.unshift(created);
        VF.toast('Đã tạo tác phẩm mới thành công!', 'success');
      }
      renderWorksTab();
    });
  }

  /* ---------------- TAB 2: DỰNG BẢN ĐỒ NHÂN VẬT & SỰ KIỆN (workNodes) ---------------- */
  function renderNodesTab() {
    const work = works.find((w) => Number(w.id) === Number(selectedWorkIdForMap)) || works[0];
    if (!work) {
      VF.renderEmpty(host, 'Chưa có tác phẩm', 'Hãy thêm tác phẩm ở Tab 1 trước khi dựng bản đồ.');
      return;
    }
    const workNodes = nodes.filter((n) => Number(n.workId) === Number(work.id) && n.status !== 'archived');
    const editingNode = workNodes.find((n) => Number(n.id) === Number(editingNodeId)) || null;

    host.innerHTML = `
      <div class="filter-bar">
        <label for="mapWorkPicker" class="form-label" style="margin:0;">Đang dựng sơ đồ cho tác phẩm:</label>
        <select id="mapWorkPicker" class="form-control">
          ${works.map((w) => `<option value="${w.id}" ${Number(w.id) === Number(work.id) ? 'selected' : ''}>${VF.escapeHtml(w.title)} (${VF.escapeHtml(w.author)})</option>`).join('')}
        </select>
      </div>

      <div class="split-7-5">
        <section class="card">
          <h2 class="card__title mb-2">Xem trước Sơ đồ SVG &amp; Danh sách Mắt xích (${workNodes.length})</h2>
          <div class="svg-map-stage mb-3">
            <svg id="builderPreviewSvg" viewBox="0 0 660 280"></svg>
          </div>

          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Loại mắt xích</th>
                  <th>Nhãn hiển thị</th>
                  <th>Phân tích chi tiết</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                ${workNodes
                  .map(
                    (n) => `
                  <tr>
                    <td><span class="badge ${n.type === 'character' ? 'badge--primary' : n.type === 'event' ? 'badge--warning' : 'badge--neutral'}">${VF.escapeHtml(n.type)}</span></td>
                    <td><strong>${VF.escapeHtml(n.label)}</strong></td>
                    <td class="text-sm">${VF.escapeHtml(n.detail)}</td>
                    <td>
                      <div class="flex-gap">
                        <button type="button" class="btn btn--sm" data-editnode="${n.id}">Sửa</button>
                        <button type="button" class="btn btn--sm btn--danger" data-archivenode="${n.id}">Lưu trữ</button>
                      </div>
                    </td>
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </section>

        <aside class="card">
          <div class="flex-between mb-2">
            <h2 class="card__title">${editingNode ? 'Sửa mắt xích sơ đồ' : 'Thêm mắt xích mới'}</h2>
            ${editingNode ? '<button type="button" id="cancelNodeBtn" class="btn btn--sm">Hủy</button>' : ''}
          </div>
          <form id="nodeForm" novalidate>
            <div class="form-group">
              <label class="form-label" for="nfType">Loại mắt xích *</label>
              <select id="nfType" name="type" class="form-control">
                <option value="character" ${editingNode?.type === 'character' ? 'selected' : ''}>Nhân vật (Hình tròn)</option>
                <option value="event" ${editingNode?.type === 'event' ? 'selected' : ''}>Sự kiện chính (Thẻ chữ nhật)</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="nfLabel">Tên nhân vật / Sự kiện *</label>
              <input type="text" id="nfLabel" name="label" class="form-control" value="${VF.escapeHtml(editingNode?.label || '')}" placeholder="Ví dụ: Đêm tình mùa xuân">
            </div>
            <div class="grid-2">
              <div class="form-group">
                <label class="form-label" for="nfX">Tọa độ ngang X (80–580)</label>
                <input type="number" id="nfX" name="x" class="form-control" value="${editingNode?.x || 220}" min="60" max="600">
              </div>
              <div class="form-group">
                <label class="form-label" for="nfY">Tọa độ dọc Y (60–240)</label>
                <input type="number" id="nfY" name="y" class="form-control" value="${editingNode?.y || 140}" min="45" max="245">
              </div>
            </div>
            <div class="form-group">
              <label class="form-label" for="nfDetail">Nội dung phân tích hiển thị cho Học sinh *</label>
              <textarea id="nfDetail" name="detail" class="form-control" rows="4">${VF.escapeHtml(editingNode?.detail || '')}</textarea>
            </div>
            <button type="submit" class="btn btn--primary" style="width:100%;">
              ${editingNode ? '💾 Lưu cập nhật mắt xích' : '＋ Thêm vào sơ đồ'}
            </button>
          </form>
        </aside>
      </div>
    `;

    drawMiniPreviewSvg(workNodes);

    document.getElementById('mapWorkPicker').addEventListener('change', (e) => {
      selectedWorkIdForMap = Number(e.target.value);
      editingNodeId = null;
      renderNodesTab();
    });

    const cancelBtn = document.getElementById('cancelNodeBtn');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        editingNodeId = null;
        renderNodesTab();
      });
    }

    host.querySelectorAll('[data-editnode]').forEach((b) =>
      b.addEventListener('click', () => {
        editingNodeId = Number(b.dataset.editnode);
        renderNodesTab();
      })
    );
    host.querySelectorAll('[data-archivenode]').forEach((b) =>
      b.addEventListener('click', async () => {
        const id = Number(b.dataset.archivenode);
        const updated = await VanFlowAPI.archive('workNodes', id, 'archived');
        nodes = nodes.map((n) => (Number(n.id) === id ? updated : n));
        VF.toast('Đã lưu trữ mắt xích khỏi sơ đồ.');
        renderNodesTab();
      })
    );

    document.getElementById('nodeForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = e.target;
      const check = VF.validateForm(form, [
        {
          name: 'label',
          label: 'Tên mắt xích',
          required: true,
          minLength: 2,
          custom: (val) => {
            const dup = workNodes.some(
              (n) => n.label.toLowerCase() === val.toLowerCase() && (!editingNode || Number(n.id) !== Number(editingNode.id))
            );
            return dup ? 'Tên mắt xích này đã tồn tại trong sơ đồ tác phẩm.' : '';
          },
        },
        { name: 'x', label: 'Tọa độ X', required: true, min: 60, max: 600 },
        { name: 'y', label: 'Tọa độ Y', required: true, min: 45, max: 245 },
        { name: 'detail', label: 'Nội dung phân tích', required: true, minLength: 10 },
      ]);
      if (!check.valid) return;

      const payload = {
        workId: work.id,
        type: form.elements.type.value,
        label: check.data.label,
        detail: check.data.detail,
        x: Number(check.data.x),
        y: Number(check.data.y),
        order: workNodes.length + 1,
        status: 'active',
      };

      if (editingNode) {
        const updated = await VanFlowAPI.update('workNodes', editingNode.id, payload);
        nodes = nodes.map((n) => (Number(n.id) === Number(editingNode.id) ? updated : n));
        editingNodeId = null;
        VF.toast('Đã cập nhật mắt xích sơ đồ!', 'success');
      } else {
        const created = await VanFlowAPI.create('workNodes', payload);
        nodes.push(created);
        VF.toast('Đã thêm mắt xích mới vào bản đồ!', 'success');
      }
      renderNodesTab();
    });
  }

  function drawMiniPreviewSvg(workNodes) {
    const svg = document.getElementById('builderPreviewSvg');
    if (!svg) return;
    const NS = 'http://www.w3.org/2000/svg';
    const make = (tag, attrs) => {
      const n = document.createElementNS(NS, tag);
      Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
      return n;
    };
    const visual = workNodes.filter((n) => n.type !== 'relation');
    visual.forEach((n, i) => {
      const px = n.x || 120 + (i % 3) * 190;
      const py = n.y || 90 + Math.floor(i / 3) * 110;
      if (i > 0) {
        const prev = visual[i - 1];
        const ax = prev.x || 120 + ((i - 1) % 3) * 190;
        const ay = prev.y || 90 + Math.floor((i - 1) / 3) * 110;
        svg.appendChild(make('line', { x1: ax, y1: ay, x2: px, y2: py, stroke: '#94a3b8', 'stroke-width': '2', 'stroke-dasharray': '4 4' }));
      }
      if (n.type === 'character') {
        svg.appendChild(make('circle', { cx: px, cy: py, r: 30, fill: '#fff', stroke: '#0f766e', 'stroke-width': '3' }));
      } else {
        svg.appendChild(make('rect', { x: px - 68, y: py - 20, width: 136, height: 40, rx: 8, fill: '#fef3c7', stroke: '#b45309', 'stroke-width': '2' }));
      }
      const txt = make('text', { x: px, y: py + 4, 'text-anchor': 'middle', 'font-size': '11.5', 'font-weight': '600', fill: '#1e293b' });
      txt.textContent = n.label.length > 18 ? n.label.slice(0, 17) + '…' : n.label;
      svg.appendChild(txt);
    });
  }

  /* ---------------- TAB 3: NGÂN HÀNG CÂU HỎI QUIZ ÔN TẬP ---------------- */
  function renderQuizTab() {
    const activeQs = quizQuestions.filter((q) => q.status !== 'archived');
    const editingQ = activeQs.find((q) => Number(q.id) === Number(editingQuizId)) || null;
    const workMap = Object.fromEntries(works.map((w) => [w.id, w.title]));

    host.innerHTML = `
      <div class="split-7-5">
        <section class="card">
          <h2 class="card__title mb-2">Ngân hàng Câu hỏi Quiz (${activeQs.length})</h2>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Tác phẩm</th>
                  <th>Câu hỏi &amp; Đáp án đúng</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                ${activeQs
                  .map(
                    (q) => `
                  <tr>
                    <td><span class="badge badge--primary">${VF.escapeHtml(workMap[q.workId] || '—')}</span></td>
                    <td>
                      <strong>${VF.escapeHtml(q.question)}</strong>
                      <div class="text-sm text-muted">Đáp án đúng: ${VF.escapeHtml((q.options || [])[q.correctIndex] || '')}</div>
                    </td>
                    <td>
                      <div class="flex-gap">
                        <button type="button" class="btn btn--sm" data-editq="${q.id}">Sửa</button>
                        <button type="button" class="btn btn--sm btn--danger" data-archiveq="${q.id}">Lưu trữ</button>
                      </div>
                    </td>
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </section>

        <aside class="card">
          <div class="flex-between mb-2">
            <h2 class="card__title">${editingQ ? 'Chỉnh sửa câu hỏi' : 'Thêm câu hỏi đố nhanh'}</h2>
            ${editingQ ? '<button type="button" id="cancelQBtn" class="btn btn--sm">Hủy</button>' : ''}
          </div>
          <form id="quizManageForm" novalidate>
            <div class="form-group">
              <label class="form-label" for="qfWork">Thuộc tác phẩm *</label>
              <select id="qfWork" name="workId" class="form-control">
                ${works.map((w) => `<option value="${w.id}" ${Number(editingQ?.workId) === Number(w.id) ? 'selected' : ''}>${VF.escapeHtml(w.title)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="qfQuestion">Nội dung câu hỏi *</label>
              <textarea id="qfQuestion" name="question" class="form-control" rows="2" style="min-height:64px;">${VF.escapeHtml(editingQ?.question || '')}</textarea>
            </div>
            <div class="grid-2">
              <div class="form-group"><label class="form-label">Phương án A *</label><input name="opt0" class="form-control" value="${VF.escapeHtml(editingQ?.options?.[0] || '')}"></div>
              <div class="form-group"><label class="form-label">Phương án B *</label><input name="opt1" class="form-control" value="${VF.escapeHtml(editingQ?.options?.[1] || '')}"></div>
              <div class="form-group"><label class="form-label">Phương án C *</label><input name="opt2" class="form-control" value="${VF.escapeHtml(editingQ?.options?.[2] || '')}"></div>
              <div class="form-group"><label class="form-label">Phương án D *</label><input name="opt3" class="form-control" value="${VF.escapeHtml(editingQ?.options?.[3] || '')}"></div>
            </div>
            <div class="form-group">
              <label class="form-label" for="qfCorrect">Đáp án đúng *</label>
              <select id="qfCorrect" name="correctIndex" class="form-control">
                ${['A', 'B', 'C', 'D'].map((ch, idx) => `<option value="${idx}" ${Number(editingQ?.correctIndex || 0) === idx ? 'selected' : ''}>Phương án ${ch}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="qfHint">Gợi ý mở đường trước khi chọn *</label>
              <input id="qfHint" name="hint" class="form-control" value="${VF.escapeHtml(editingQ?.hint || '')}">
            </div>
            <div class="form-group">
              <label class="form-label" for="qfExplain">Giải thích liên hệ tác phẩm *</label>
              <textarea id="qfExplain" name="explanation" class="form-control" rows="2" style="min-height:64px;">${VF.escapeHtml(editingQ?.explanation || '')}</textarea>
            </div>
            <button type="submit" class="btn btn--primary" style="width:100%;">
              ${editingQ ? '💾 Cập nhật câu hỏi' : '＋ Thêm câu hỏi Quiz'}
            </button>
          </form>
        </aside>
      </div>
    `;

    const cancelQBtn = document.getElementById('cancelQBtn');
    if (cancelQBtn) {
      cancelQBtn.addEventListener('click', () => {
        editingQuizId = null;
        renderQuizTab();
      });
    }

    host.querySelectorAll('[data-editq]').forEach((b) =>
      b.addEventListener('click', () => {
        editingQuizId = Number(b.dataset.editq);
        renderQuizTab();
      })
    );
    host.querySelectorAll('[data-archiveq]').forEach((b) =>
      b.addEventListener('click', async () => {
        const id = Number(b.dataset.archiveq);
        const updated = await VanFlowAPI.archive('quizQuestions', id, 'archived');
        quizQuestions = quizQuestions.map((q) => (Number(q.id) === id ? updated : q));
        VF.toast('Đã lưu trữ câu hỏi ôn tập.');
        renderQuizTab();
      })
    );

    document.getElementById('quizManageForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = e.target;
      const check = VF.validateForm(form, [
        { name: 'question', label: 'Nội dung câu hỏi', required: true, minLength: 10 },
        { name: 'opt0', label: 'Phương án A', required: true },
        { name: 'opt1', label: 'Phương án B', required: true },
        { name: 'opt2', label: 'Phương án C', required: true },
        { name: 'opt3', label: 'Phương án D', required: true },
        { name: 'hint', label: 'Gợi ý mở đường', required: true, minLength: 8 },
        { name: 'explanation', label: 'Giải thích liên hệ tác phẩm', required: true, minLength: 12 },
      ]);
      if (!check.valid) return;

      const payload = {
        workId: Number(form.elements.workId.value),
        question: check.data.question,
        options: [check.data.opt0, check.data.opt1, check.data.opt2, check.data.opt3],
        correctIndex: Number(form.elements.correctIndex.value),
        hint: check.data.hint,
        explanation: check.data.explanation,
        status: 'active',
      };

      if (editingQ) {
        const updated = await VanFlowAPI.update('quizQuestions', editingQ.id, payload);
        quizQuestions = quizQuestions.map((q) => (Number(q.id) === Number(editingQ.id) ? updated : q));
        editingQuizId = null;
        VF.toast('Đã cập nhật câu hỏi Quiz!', 'success');
      } else {
        const created = await VanFlowAPI.create('quizQuestions', payload);
        quizQuestions.push(created);
        VF.toast('Đã thêm câu hỏi Quiz mới!', 'success');
      }
      renderQuizTab();
    });
  }

  VF.initRoleLayout({
    pageKey: 'teacher-work-manage',
    allowedRoles: ['teacher'],
    title: 'Quản lý Tác phẩm & Bản đồ Học liệu',
    subtitle: 'Soạn thảo văn bản, trực quan hóa bản đồ nhân vật/sự kiện và ngân hàng câu hỏi ôn tập',
  }).then((user) => {
    if (!user) return;
    currentUser = user;
    loadAllData();
  });
})();
