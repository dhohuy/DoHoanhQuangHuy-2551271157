/* ==========================================================================
   MODULE MÀN HÌNH 12: GIAO & THEO DÕI BÀI TẬP VIẾT
   (js/modules/teacher-assignment.js)
   Tệp HTML: pages/teacher-assignment.html | Vai trò: Giáo viên | CRUD: C/R/U (Đóng/Hủy/Lưu trữ) | SV2
   ========================================================================== */

(function () {
  'use strict';

  const host = document.getElementById('assignmentHost');

  let currentUser = null;
  let works = [];
  let outlines = [];
  let tasks = [];
  let submissions = [];
  let classes = ['10A1', '11A2', '12A1'];
  let editingTaskId = null;
  let statusFilter = 'all';

  async function initPage() {
    VF.renderLoading(host, 'Đang tải danh sách bài tập viết và tiến độ nộp bài...');
    try {
      const [wList, oList, tList, sList, settings] = await Promise.all([
        VanFlowAPI.getAll('works', { filters: { status: 'published' }, ignoreDemoState: true }),
        VanFlowAPI.getAll('outlines', { filters: { status: 'published' }, ignoreDemoState: true }),
        VanFlowAPI.getAll('writingTasks', { includeArchived: true }),
        VanFlowAPI.getAll('essaySubmissions', { ignoreDemoState: true }),
        VanFlowAPI.getAll('settings', { ignoreDemoState: true }),
      ]);

      works = wList;
      outlines = oList;
      tasks = tList;
      submissions = sList;

      const clsCfg = settings.find((s) => s.key === 'classes');
      if (clsCfg) classes = clsCfg.value.split(',').map((c) => c.trim()).filter(Boolean);

      renderPage();
    } catch (err) {
      VF.renderError(host, err.message, initPage);
    }
  }

  function renderPage() {
    const editing = tasks.find((t) => Number(t.id) === Number(editingTaskId)) || null;
    const workMap = Object.fromEntries(works.map((w) => [w.id, w.title]));

    const filtered = tasks.filter((t) =>
      statusFilter === 'all' ? t.status !== 'archived' : t.status === statusFilter
    );

    const defaultDue = editing?.dueDate
      ? editing.dueDate.slice(0, 10)
      : '2026-12-25';

    host.innerHTML = `
      <div class="split-7-5">
        <section class="card">
          <div class="card__header">
            <h2 class="card__title">Danh sách Đề đã giao (${filtered.length})</h2>
            <select id="taStatusFilter" class="form-control" style="width:auto;">
              <option value="all" ${statusFilter === 'all' ? 'selected' : ''}>Tất cả (Ẩn Lưu trữ)</option>
              <option value="open" ${statusFilter === 'open' ? 'selected' : ''}>Đang mở nộp</option>
              <option value="closed" ${statusFilter === 'closed' ? 'selected' : ''}>Đã đóng đề</option>
              <option value="cancelled" ${statusFilter === 'cancelled' ? 'selected' : ''}>Đã hủy</option>
              <option value="archived" ${statusFilter === 'archived' ? 'selected' : ''}>Kho lưu trữ</option>
            </select>
          </div>

          ${
            !filtered.length
              ? '<div class="state-box"><p class="text-muted">Chưa có đề bài nào trong trạng thái này.</p></div>'
              : `<div class="table-wrap">
                  <table class="data-table">
                    <thead>
                      <tr>
                        <th>Đề bài &amp; Tác phẩm</th>
                        <th>Lớp / Hạn nộp</th>
                        <th>Tiến độ nộp</th>
                        <th>Trạng thái</th>
                        <th>Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${filtered
                        .map((t) => {
                          const taskSubs = submissions.filter((s) => Number(s.taskId) === Number(t.id) && s.status !== 'draft');
                          const gradedCount = taskSubs.filter((s) => typeof s.score === 'number').length;
                          return `
                            <tr>
                              <td>
                                <strong>${VF.escapeHtml(t.title)}</strong>
                                <div class="text-sm text-muted">${VF.escapeHtml(workMap[t.workId] || '')} · ≥ ${t.minWords} từ</div>
                              </td>
                              <td>Lớp <strong>${VF.escapeHtml(t.class)}</strong><div class="text-sm text-muted">${VF.formatDate(t.dueDate)}</div></td>
                              <td><strong>${taskSubs.length}</strong> bài nộp (${gradedCount} đã chấm)</td>
                              <td>${VF.statusBadge(t.status)}</td>
                              <td>
                                <div class="flex-gap">
                                  <button type="button" class="btn btn--sm" data-edittask="${t.id}">Sửa</button>
                                  ${
                                    t.status === 'open'
                                      ? `<button type="button" class="btn btn--sm" data-setstatus="closed" data-id="${t.id}">Đóng đề</button>
                                         <button type="button" class="btn btn--sm btn--danger" data-setstatus="cancelled" data-id="${t.id}">Hủy</button>`
                                      : `<button type="button" class="btn btn--sm btn--primary" data-setstatus="open" data-id="${t.id}">Mở lại</button>
                                         ${t.status !== 'archived' ? `<button type="button" class="btn btn--sm" data-setstatus="archived" data-id="${t.id}">Lưu trữ</button>` : ''}`
                                  }
                                </div>
                              </td>
                            </tr>
                          `;
                        })
                        .join('')}
                    </tbody>
                  </table>
                </div>`
          }
        </section>

        <aside class="card">
          <div class="flex-between mb-2">
            <h2 class="card__title">${editing ? 'Cập nhật Đề bài viết' : 'Giao Bài tập viết mới'}</h2>
            ${editing ? '<button type="button" id="cancelTaskEditBtn" class="btn btn--sm">Hủy sửa</button>' : ''}
          </div>
          <form id="assignmentForm" novalidate>
            <div class="form-group">
              <label class="form-label" for="afTitle">Tiêu đề bài tập *</label>
              <input id="afTitle" name="title" class="form-control" value="${VF.escapeHtml(editing?.title || '')}" placeholder="Ví dụ: Bài viết số 4: Phân tích hình tượng Sóng">
            </div>

            <div class="grid-2">
              <div class="form-group">
                <label class="form-label" for="afWork">Tác phẩm trọng tâm *</label>
                <select id="afWork" name="workId" class="form-control">
                  ${works.map((w) => `<option value="${w.id}" ${Number(editing?.workId) === Number(w.id) ? 'selected' : ''}>${VF.escapeHtml(w.title)}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="afClass">Giao cho Lớp *</label>
                <select id="afClass" name="class" class="form-control">
                  ${classes.map((c) => `<option value="${VF.escapeHtml(c)}" ${editing?.class === c ? 'selected' : ''}>${VF.escapeHtml(c)}</option>`).join('')}
                </select>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label" for="afOutline">Đính kèm Khung dàn ý gợi ý</label>
              <select id="afOutline" name="outlineId" class="form-control">
                <option value="">— Không đính kèm —</option>
                ${outlines.map((o) => `<option value="${o.id}" ${Number(editing?.outlineId) === Number(o.id) ? 'selected' : ''}>${VF.escapeHtml(o.title)}</option>`).join('')}
              </select>
            </div>

            <div class="grid-2">
              <div class="form-group">
                <label class="form-label" for="afDue">Hạn nộp *</label>
                <input type="date" id="afDue" name="dueDate" class="form-control" value="${defaultDue}">
              </div>
              <div class="form-group">
                <label class="form-label" for="afMinWords">Số từ tối thiểu *</label>
                <input type="number" id="afMinWords" name="minWords" class="form-control" min="50" max="2000" value="${editing?.minWords || 200}">
              </div>
            </div>

            <div class="form-group">
              <label class="form-label" for="afPrompt">Nội dung câu hỏi / Đề văn chi tiết *</label>
              <textarea id="afPrompt" name="prompt" class="form-control" rows="4">${VF.escapeHtml(editing?.prompt || '')}</textarea>
            </div>

            <button type="submit" class="btn btn--primary" style="width:100%;">
              ${editing ? '💾 Cập nhật đề bài' : '📤 Giao đề bài viết'}
            </button>
          </form>
        </aside>
      </div>
    `;

    document.getElementById('taStatusFilter').addEventListener('change', (e) => {
      statusFilter = e.target.value;
      renderPage();
    });

    const cancelBtn = document.getElementById('cancelTaskEditBtn');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        editingTaskId = null;
        renderPage();
      });
    }

    host.querySelectorAll('[data-edittask]').forEach((b) =>
      b.addEventListener('click', () => {
        editingTaskId = Number(b.dataset.edittask);
        renderPage();
      })
    );

    host.querySelectorAll('[data-setstatus]').forEach((b) =>
      b.addEventListener('click', async () => {
        const id = Number(b.dataset.id);
        const st = b.dataset.setstatus;
        const updated = await VanFlowAPI.archive('writingTasks', id, st);
        tasks = tasks.map((t) => (Number(t.id) === id ? updated : t));
        VF.toast('Đã cập nhật trạng thái đề bài viết!', 'success');
        renderPage();
      })
    );

    document.getElementById('assignmentForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = e.target;
      const check = VF.validateForm(form, [
        { name: 'title', label: 'Tiêu đề bài tập', required: true, minLength: 5 },
        { name: 'dueDate', label: 'Hạn nộp', required: true },
        { name: 'minWords', label: 'Số từ tối thiểu', required: true, min: 50, max: 2000 },
        { name: 'prompt', label: 'Nội dung đề văn', required: true, minLength: 20 },
      ]);
      if (!check.valid) return;

      const payload = {
        title: check.data.title,
        workId: Number(form.elements.workId.value),
        outlineId: form.elements.outlineId.value ? Number(form.elements.outlineId.value) : null,
        class: form.elements.class.value,
        dueDate: new Date(`${check.data.dueDate}T23:59:00.000Z`).toISOString(),
        minWords: Number(check.data.minWords),
        prompt: check.data.prompt,
        createdBy: currentUser.id,
        status: editing ? editing.status : 'open',
        rubric: editing?.rubric || [
          { key: 'content', name: 'Nội dung & Dẫn chứng', max: 4 },
          { key: 'structure', name: 'Kết cấu & Lập luận', max: 3 },
          { key: 'style', name: 'Diễn đạt & Sáng tạo', max: 3 },
        ],
      };

      if (editing) {
        const updated = await VanFlowAPI.update('writingTasks', editing.id, payload);
        tasks = tasks.map((t) => (Number(t.id) === Number(editing.id) ? updated : t));
        editingTaskId = null;
        VF.toast('Đã lưu cập nhật đề bài!', 'success');
      } else {
        const created = await VanFlowAPI.create('writingTasks', payload);
        tasks.unshift(created);
        VF.toast('Đã giao đề bài mới cho lớp!', 'success');
      }
      renderPage();
    });
  }

  VF.initRoleLayout({
    pageKey: 'teacher-assignment',
    allowedRoles: ['teacher'],
    title: 'Giao & Theo dõi Bài tập viết',
    subtitle: 'Thiết lập đề văn nghị luận, hạn nộp, số từ yêu cầu và quản lý trạng thái đóng/mở đề',
  }).then((user) => {
    if (!user) return;
    currentUser = user;
    initPage();
  });
})();
