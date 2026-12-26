/* ==========================================================================
   VĂNFLOW — GIAO ĐỀ NGHỊ LUẬN & THEO DÕI NỘP BÀI (js/modules/teacher-assignment.js)
   Phụ trách chính: Trương Quốc Nhật (teacher-assignment.html · Tạo/Sửa/Đóng/Hủy/Lưu trữ mềm)
   ========================================================================== */

(function (window, document) {
  'use strict';

  document.addEventListener('DOMContentLoaded', async () => {
    const user = await window.VF.initRoleLayout({
      pageKey: 'teacher-assignment',
      allowedRoles: ['teacher'],
      title: 'Giao đề nghị luận & Theo dõi nộp bài',
      subtitle: 'Tạo đề văn gắn tác phẩm, khung dàn ý gợi ý, hạn nộp và tiêu chí Rubric; theo dõi tiến độ nộp của từng lớp.',
    });
    if (!user) return;

    const listHost = document.getElementById('taTasksListHost');
    const formHost = document.getElementById('taFormHost');
    const filterSel = document.getElementById('taStatusFilter');

    let cache = { tasks: [], works: [], outlines: [], users: [], submissions: [], settings: [] };
    let editingId = null;

    function getSetting(key, fallback) {
      const row = cache.settings.find((s) => s.key === key);
      return row ? row.value : fallback;
    }

    async function loadAll() {
      window.VF.renderLoading(listHost, 'Đang tải danh sách đề viết đã giao...');
      try {
        const [tasks, works, outlines, users, submissions, settings] = await Promise.all([
          window.VF.api.getAll('writingTasks', { includeArchived: true, delay: 70 }),
          window.VF.api.getAll('works', { ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('outlines', { ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('users', { includeArchived: true, ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('essaySubmissions', { includeArchived: true, ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('settings', { ignoreDemoState: true, delay: 0 }),
        ]);

        cache = {
          tasks: tasks.sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''))),
          works,
          outlines,
          users,
          submissions,
          settings,
        };

        if (!tasks.length && window.VF.api.getDemoState() === 'empty') {
          window.VF.renderEmpty(listHost, 'Chưa có đề viết nào', 'Hãy tạo đề viết mới ở biểu mẫu bên cạnh.');
          renderForm();
          return;
        }

        renderList();
        renderForm();
      } catch (err) {
        window.VF.renderError(listHost, err.message, loadAll);
        formHost.innerHTML = '';
      }
    }

    function renderList() {
      const workMap = new Map(cache.works.map((w) => [Number(w.id), w]));
      const fv = filterSel.value;
      const visible = fv === 'all' ? cache.tasks : cache.tasks.filter((t) => t.status === fv);

      if (!visible.length) {
        window.VF.renderEmpty(listHost, 'Không có đề viết khớp bộ lọc', 'Thử chọn trạng thái khác để xem toàn bộ đề.');
        return;
      }

      listHost.innerHTML = visible
        .map((t) => {
          const w = workMap.get(Number(t.workId));
          const classStudents = cache.users.filter((u) => u.role === 'student' && u.status === 'active' && u.class === t.class);
          const taskSubs = cache.submissions.filter((s) => Number(s.taskId) === Number(t.id) && s.status !== 'draft');
          const gradedCnt = taskSubs.filter((s) => s.status === 'graded').length;
          const totalStu = Math.max(1, classStudents.length);
          const pct = Math.min(100, Math.round((taskSubs.length / totalStu) * 100));

          return `
            <article class="outline-item">
              <div class="flex-between mb-2">
                <strong>${window.VF.escapeHtml(t.title)}</strong>
                <div class="flex-gap">
                  <span class="badge badge--neutral">Lớp ${window.VF.escapeHtml(t.class)}</span>
                  ${window.VF.statusBadge(t.status)}
                </div>
              </div>
              <p class="text-sm text-muted" style="margin:0 0 8px;">
                Tác phẩm: <strong>${window.VF.escapeHtml(w ? w.title : 'Tác phẩm #' + t.workId)}</strong> ·
                Hạn nộp: <strong>${window.VF.formatDate(t.dueDate)}</strong> · Tối thiểu ${t.minWords} từ
              </p>
              <div class="bar-row">
                <div class="bar-row__meta">
                  <span>Tiến độ nộp bài lớp ${window.VF.escapeHtml(t.class)}</span>
                  <strong>${taskSubs.length}/${classStudents.length} HS nộp · ${gradedCnt} đã chấm</strong>
                </div>
                <div class="bar-track"><div class="bar-fill" style="width:${pct}%;"></div></div>
              </div>
              <div class="flex-gap mt-2">
                <button type="button" class="btn btn--sm" data-edit-task="${t.id}">Chỉnh sửa</button>
                <a class="btn btn--primary btn--sm" href="${window.VF.url('teacher-grading.html')}?taskId=${t.id}">Chấm bài (${taskSubs.length})</a>
                ${
                  t.status === 'open'
                    ? `<button type="button" class="btn btn--secondary btn--sm" data-task-status="${t.id}" data-next="closed">Đóng đề</button>
                       <button type="button" class="btn btn--danger btn--sm" data-task-status="${t.id}" data-next="cancelled">Hủy đề</button>`
                    : t.status === 'closed' || t.status === 'cancelled'
                      ? `<button type="button" class="btn btn--sm" data-task-status="${t.id}" data-next="open">Mở lại</button>
                         <button type="button" class="btn btn--danger btn--sm" data-task-status="${t.id}" data-next="archived">Lưu trữ</button>`
                      : `<button type="button" class="btn btn--sm" data-task-status="${t.id}" data-next="open">Khôi phục</button>`
                }
              </div>
            </article>
          `;
        })
        .join('');

      listHost.querySelectorAll('[data-edit-task]').forEach((b) =>
        b.addEventListener('click', () => {
          editingId = Number(b.dataset.editTask);
          renderForm();
        })
      );

      listHost.querySelectorAll('[data-task-status]').forEach((b) =>
        b.addEventListener('click', async () => {
          const id = Number(b.dataset.taskStatus);
          const next = b.dataset.next;
          await window.VF.api.archive('writingTasks', id, next);
          const msgMap = {
            closed: 'Đã đóng đề viết (ngừng nhận bài mới).',
            cancelled: 'Đã chuyển đề viết sang trạng thái Hủy.',
            archived: 'Đã lưu trữ mềm đề viết.',
            open: 'Đã mở lại đề viết cho học sinh nộp bài.',
          };
          window.VF.toast(msgMap[next] || 'Đã cập nhật trạng thái đề viết.', 'success');
          await loadAll();
        })
      );
    }

    function renderForm() {
      const editing = editingId ? cache.tasks.find((t) => Number(t.id) === Number(editingId)) : null;
      const classesList = String(getSetting('classes', '10A1, 11A1, 12A1'))
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean);
      const defaultMinWords = Number(getSetting('defaultMinWords', '200')) || 200;

      // Mặc định hạn nộp +10 ngày từ hôm nay
      const defaultDue = new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10);
      const dueVal = editing && editing.dueDate ? String(editing.dueDate).slice(0, 10) : defaultDue;

      formHost.innerHTML = `
        <div class="flex-between mb-2">
          <h2 class="card__title">${editing ? 'Chỉnh sửa đề #' + editing.id : 'Giao đề nghị luận mới'}</h2>
          ${editing ? '<button type="button" id="btnCancelTaskEdit" class="btn btn--sm">+ Tạo đề mới</button>' : ''}
        </div>
        <form id="assignmentForm" novalidate>
          <div class="form-group">
            <label class="form-label" for="afTitle">Tiêu đề đề viết</label>
            <input id="afTitle" name="title" class="form-control" type="text" value="${window.VF.escapeHtml(editing ? editing.title : '')}" placeholder="Ví dụ: Bài viết số 4: Cảm nhận đoạn thơ Tây Tiến" required>
          </div>

          <div class="grid-2">
            <div class="form-group">
              <label class="form-label" for="afWork">Tác phẩm liên kết</label>
              <select id="afWork" name="workId" class="form-control">
                ${cache.works
                  .map(
                    (w) =>
                      `<option value="${w.id}" ${editing && Number(editing.workId) === Number(w.id) ? 'selected' : ''}>Văn ${w.gradeLevel} · ${window.VF.escapeHtml(w.title)}</option>`
                  )
                  .join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="afOutline">Khung dàn ý gợi ý đi kèm</label>
              <select id="afOutline" name="outlineId" class="form-control">
                ${cache.outlines
                  .filter((o) => o.status !== 'archived')
                  .map(
                    (o) =>
                      `<option value="${o.id}" ${editing && Number(editing.outlineId) === Number(o.id) ? 'selected' : ''}>${window.VF.escapeHtml(o.title)}</option>`
                  )
                  .join('')}
              </select>
            </div>
          </div>

          <div class="grid-3">
            <div class="form-group">
              <label class="form-label" for="afClass">Giao cho lớp</label>
              <select id="afClass" name="className" class="form-control">
                ${classesList
                  .map(
                    (c) =>
                      `<option value="${window.VF.escapeHtml(c)}" ${editing && editing.class === c ? 'selected' : !editing && c === '12A1' ? 'selected' : ''}>Lớp ${window.VF.escapeHtml(c)}</option>`
                  )
                  .join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="afDueDate">Hạn nộp bài</label>
              <input id="afDueDate" name="dueDate" class="form-control" type="date" value="${dueVal}" required>
            </div>
            <div class="form-group">
              <label class="form-label" for="afMinWords">Số từ tối thiểu</label>
              <input id="afMinWords" name="minWords" class="form-control" type="number" min="50" max="2000" value="${editing ? editing.minWords : defaultMinWords}" required>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="afPrompt">Nội dung yêu cầu đề bài</label>
            <textarea id="afPrompt" name="prompt" class="form-control" style="min-height:95px;" placeholder="Nêu rõ yêu cầu nghị luận, phạm vi trích dẫn và tiêu chí đánh giá..." required>${window.VF.escapeHtml(editing ? editing.prompt : '')}</textarea>
          </div>

          <div class="mb-3" style="padding:10px 12px; border-radius:var(--radius-sm); background:var(--bg-subtle); border:1px solid var(--border-color); font-size:0.84rem;">
            <strong>Thang chấm Rubric chuẩn (10 điểm):</strong>
            Nội dung &amp; Dẫn chứng (<code>4đ</code>) · Kết cấu &amp; Lập luận (<code>3đ</code>) · Diễn đạt &amp; Sáng tạo (<code>3đ</code>).
          </div>

          <button type="submit" class="btn btn--primary">${editing ? 'Lưu cập nhật đề bài' : 'Phát hành đề cho lớp'}</button>
        </form>
      `;

      const cancelBtn = document.getElementById('btnCancelTaskEdit');
      if (cancelBtn) cancelBtn.addEventListener('click', () => { editingId = null; renderForm(); });

      document.getElementById('assignmentForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const form = e.target;
        const todayIso = new Date().toISOString().slice(0, 10);
        const check = window.VF.validateForm(form, [
          { name: 'title', label: 'Tiêu đề đề viết', required: true, minLength: 5 },
          { name: 'className', label: 'Lớp được giao', required: true },
          {
            name: 'dueDate',
            label: 'Hạn nộp bài',
            required: true,
            custom: (val) => (!editing && val < todayIso ? 'Hạn nộp đề mới phải lớn hơn hoặc bằng ngày hôm nay.' : ''),
          },
          { name: 'minWords', label: 'Số từ tối thiểu', required: true, min: 50, max: 2000 },
          { name: 'prompt', label: 'Yêu cầu đề bài', required: true, minLength: 15 },
        ]);
        if (!check.valid) return;

        const payload = {
          workId: Number(form.elements.workId.value),
          outlineId: Number(form.elements.outlineId.value) || 1,
          createdBy: user.id,
          class: check.data.className,
          title: check.data.title,
          prompt: check.data.prompt,
          dueDate: `${check.data.dueDate}T23:59:00.000Z`,
          minWords: Number(check.data.minWords),
          rubric: editing && editing.rubric
            ? editing.rubric
            : [
                { key: 'content', name: 'Nội dung & Dẫn chứng', max: 4 },
                { key: 'structure', name: 'Kết cấu & Lập luận', max: 3 },
                { key: 'style', name: 'Diễn đạt & Sáng tạo', max: 3 },
              ],
          status: editing ? editing.status : 'open',
        };

        if (editingId) {
          await window.VF.api.update('writingTasks', editingId, payload);
          window.VF.toast('Đã cập nhật đề viết thành công!', 'success');
        } else {
          await window.VF.api.create('writingTasks', payload);
          window.VF.toast(`Đã phát hành đề viết mới cho lớp ${payload.class}!`, 'success');
        }
        editingId = null;
        await loadAll();
      });
    }

    filterSel.addEventListener('change', renderList);
    await loadAll();
  });
})(window, document);
