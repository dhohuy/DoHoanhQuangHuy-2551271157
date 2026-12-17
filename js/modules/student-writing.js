/* ==========================================================================
   VĂNFLOW — VIẾT BÀI NGHỊ LUẬN, ĐẾM TỪ & XEM PHẢN HỒI RUBRIC (student-writing.js)
   Phụ trách chính: SV1 (student-writing.html · CRUD bài nộp + Tham chiếu dàn ý)
   ========================================================================== */

(function (window, document) {
  'use strict';

  document.addEventListener('DOMContentLoaded', async () => {
    const user = await window.VF.initRoleLayout({
      pageKey: 'student-writing',
      allowedRoles: ['student'],
      title: 'Nghị luận Văn học & Nộp bài',
      subtitle: 'Soạn thảo bài viết theo đề giao, đối chiếu dàn ý cá nhân, theo dõi số từ tối thiểu và xem điểm chấm Rubric.',
    });
    if (!user) return;

    const listHost = document.getElementById('writingTasksList');
    const editorHost = document.getElementById('writingEditorHost');
    const statusFilter = document.getElementById('wtStatusFilter');

    const params = new URLSearchParams(window.location.search);
    let selectedTaskId = Number(params.get('taskId')) || null;
    const preselectedOutlineId = Number(params.get('outlineId')) || null;

    let tasks = [];
    let works = [];
    let mySubs = [];
    let myOutlines = [];

    async function loadAll() {
      window.VF.renderLoading(editorHost, 'Đang tải danh sách đề viết và bài làm của bạn...');
      try {
        const [taskList, workList, subList, olList] = await Promise.all([
          window.VF.api.getAll('writingTasks', { delay: 70 }),
          window.VF.api.getAll('works', { ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('essaySubmissions', { delay: 70 }),
          window.VF.api.getAll('studentOutlines', { ignoreDemoState: true, delay: 0 }),
        ]);

        tasks = taskList.filter((t) => t.status !== 'cancelled');
        works = workList;
        mySubs = subList.filter((s) => Number(s.studentId) === Number(user.id));
        myOutlines = olList.filter((o) => Number(o.studentId) === Number(user.id));

        if (!tasks.length) {
          listHost.innerHTML = '';
          window.VF.renderEmpty(
            editorHost,
            'Chưa có đề viết nào được giao',
            'Giáo viên chưa mở đề viết nghị luận mới (hoặc chế độ giả lập Rỗng đang bật).'
          );
          return;
        }

        // Nếu mở từ nút "Viết bài từ dàn ý", tự chọn đề viết khớp workId của dàn ý đó
        if (!selectedTaskId && preselectedOutlineId) {
          const refOl = myOutlines.find((o) => Number(o.id) === preselectedOutlineId);
          if (refOl) {
            const matchedTask = tasks.find((t) => Number(t.workId) === Number(refOl.workId));
            if (matchedTask) selectedTaskId = Number(matchedTask.id);
          }
        }
        if (!selectedTaskId || !tasks.some((t) => Number(t.id) === selectedTaskId)) {
          selectedTaskId = Number(tasks[0].id);
        }

        renderTaskList();
        renderEditor();
      } catch (err) {
        listHost.innerHTML = '';
        window.VF.renderError(editorHost, err.message, loadAll);
      }
    }

    function renderTaskList() {
      const workMap = new Map(works.map((w) => [Number(w.id), w]));
      const subMap = new Map(mySubs.map((s) => [Number(s.taskId), s]));
      const filterVal = statusFilter ? statusFilter.value : 'all';

      const visible =
        filterVal === 'all' ? tasks : tasks.filter((t) => t.status === filterVal);

      if (!visible.length) {
        window.VF.renderEmpty(listHost, 'Không có đề phù hợp', 'Thử chọn trạng thái khác để xem toàn bộ đề viết.');
        return;
      }

      listHost.innerHTML = visible
        .map((t) => {
          const w = workMap.get(Number(t.workId));
          const sub = subMap.get(Number(t.id));
          const isSelected = Number(t.id) === Number(selectedTaskId);
          return `
            <article
              class="outline-item"
              data-select-task="${t.id}"
              style="cursor:pointer; ${isSelected ? 'border-color:var(--color-primary); border-left:4px solid var(--color-primary); background:var(--color-primary-soft);' : ''}"
            >
              <div class="flex-between mb-2">
                <strong style="font-size:0.93rem;">${window.VF.escapeHtml(t.title)}</strong>
                ${window.VF.statusBadge(t.status)}
              </div>
              <div class="text-sm text-muted mb-2">
                ${window.VF.escapeHtml(w ? w.title : 'Ngữ văn')} · Hạn: ${window.VF.formatDate(t.dueDate)} · Tối thiểu ${t.minWords} từ
              </div>
              <div class="flex-between">
                <span>${sub ? window.VF.statusBadge(sub.status) : '<span class="badge badge--neutral">Chưa làm</span>'}</span>
                ${sub && typeof sub.score === 'number' ? `<strong style="color:var(--color-primary);">${sub.score.toFixed(2)} đ</strong>` : ''}
              </div>
            </article>
          `;
        })
        .join('');

      listHost.querySelectorAll('[data-select-task]').forEach((card) => {
        card.addEventListener('click', () => {
          selectedTaskId = Number(card.dataset.selectTask);
          window.history.replaceState({}, '', `${window.VF.url('student-writing.html')}?taskId=${selectedTaskId}`);
          renderTaskList();
          renderEditor();
        });
      });
    }

    function renderEditor() {
      const task = tasks.find((t) => Number(t.id) === Number(selectedTaskId)) || tasks[0];
      if (!task) return;

      const work = works.find((w) => Number(w.id) === Number(task.workId));
      const sub = mySubs.find((s) => Number(s.taskId) === Number(task.id)) || null;
      const relatedOutlines = myOutlines.filter((o) => Number(o.workId) === Number(task.workId));
      const defaultOl =
        relatedOutlines.find((o) => Number(o.id) === preselectedOutlineId) || relatedOutlines[0] || null;

      const isReadOnly =
        (task.status === 'closed' && (!sub || sub.status !== 'revision')) ||
        (sub && sub.status === 'graded');
      const currentText = sub ? sub.content || '' : '';
      const wordsNow = window.VF.countWords(currentText);
      const wordPct = Math.min(100, Math.round((wordsNow / (task.minWords || 150)) * 100));

      editorHost.innerHTML = `
        <div class="card card--heritage mb-3">
          <div class="flex-between mb-2">
            <div class="flex-gap">
              ${window.VF.statusBadge(task.status)}
              ${sub ? window.VF.statusBadge(sub.status) : '<span class="badge badge--neutral">Chưa nộp bài</span>'}
            </div>
            <span class="text-sm text-muted">Hạn nộp: <strong>${window.VF.formatDate(task.dueDate)}</strong></span>
          </div>
          <h2 style="font-size:1.45rem; margin-bottom:6px;">${window.VF.escapeHtml(task.title)}</h2>
          <p style="margin:0 0 12px;"><strong>Đề bài:</strong> ${window.VF.escapeHtml(task.prompt)}</p>
          <div class="flex-gap text-sm text-muted">
            <span>Tác phẩm: <strong>${window.VF.escapeHtml(work ? work.title : 'Ngữ văn')}</strong></span>
            <span>· Yêu cầu tối thiểu: <strong>${task.minWords} từ</strong></span>
            ${(task.rubric || [])
              .map((r) => `<span class="badge badge--neutral">${window.VF.escapeHtml(r.name)} (${r.max}đ)</span>`)
              .join('')}
          </div>
        </div>

        ${
          sub && (sub.status === 'graded' || sub.status === 'revision' || sub.status === 'late') && typeof sub.score === 'number'
            ? `
          <section class="card mb-3" style="border-left:5px solid ${sub.status === 'revision' ? 'var(--color-danger)' : 'var(--color-success)'};" aria-labelledby="rubricFeedbackTitle">
            <div class="flex-between mb-2">
              <h3 id="rubricFeedbackTitle" class="card__title">Phản hồi chấm bài chi tiết theo Rubric</h3>
              <span style="font-family:var(--font-serif); font-size:1.65rem; font-weight:700; color:var(--color-primary);">
                ${sub.score.toFixed(2)} / 10
              </span>
            </div>
            ${window.VF.renderBarList(
              (sub.rubricScores || []).map((r) => ({
                label: r.name,
                value: r.score,
                max: r.max,
                display: `${r.score} / ${r.max} điểm`,
              }))
            )}
            <div style="margin-top:12px; padding:12px 14px; border-radius:var(--radius-sm); background:var(--bg-subtle); border:1px solid var(--border-color);">
              <strong>Nhận xét của Giáo viên:</strong>
              <p class="text-sm" style="margin:6px 0 0;">${window.VF.escapeHtml(sub.teacherComment || 'Chưa có nhận xét bổ sung.')}</p>
            </div>
          </section>
        `
            : ''
        }

        <section class="card mb-3" aria-labelledby="refOutlineTitle">
          <div class="card__header">
            <h3 id="refOutlineTitle" class="card__title">Tham chiếu Dàn ý cá nhân</h3>
            <div class="flex-gap">
              ${
                relatedOutlines.length
                  ? `
                <label class="sr-only" for="refOutlineSel">Chọn dàn ý tham chiếu</label>
                <select id="refOutlineSel" class="util-select">
                  ${relatedOutlines
                    .map(
                      (o) =>
                        `<option value="${o.id}" ${defaultOl && o.id === defaultOl.id ? 'selected' : ''}>${window.VF.escapeHtml(o.title)}</option>`
                    )
                    .join('')}
                </select>
                <button type="button" id="btnInsertOutline" class="btn btn--sm" ${isReadOnly ? 'disabled' : ''}>Chèn dàn ý vào bài</button>
              `
                  : `<a class="btn btn--sm" href="${window.VF.url('student-outline.html')}?workId=${task.workId}">+ Lập dàn ý cho tác phẩm này</a>`
              }
            </div>
          </div>
          <div id="refOutlinePreview" class="text-sm text-muted"></div>
        </section>

        <section class="card" aria-labelledby="essayComposerTitle">
          <div class="flex-between mb-2">
            <h3 id="essayComposerTitle" class="card__title">Khung soạn thảo bài nghị luận</h3>
            <span id="wordCounterBadge" class="badge ${wordsNow >= task.minWords ? 'badge--success' : 'badge--warning'}">
              ${wordsNow} / ${task.minWords} từ
            </span>
          </div>

          <div class="bar-track mb-2" aria-hidden="true">
            <div id="wordProgressBar" class="bar-fill" style="width:${wordPct}%; background:${wordsNow >= task.minWords ? 'var(--color-success)' : 'var(--color-primary)'};"></div>
          </div>

          <form id="essayForm" novalidate>
            <div class="form-group">
              <label class="sr-only" for="essayContent">Nội dung bài viết nghị luận</label>
              <textarea
                id="essayContent"
                name="content"
                class="form-control"
                style="min-height:260px; font-family:var(--reading-font); font-size:1.02rem; line-height:1.8;"
                placeholder="Viết bài nghị luận văn học của bạn tại đây (đầy đủ Mở bài, các luận điểm Thân bài kèm dẫn chứng, và Kết bài)..."
                ${isReadOnly ? 'readonly' : ''}
              >${window.VF.escapeHtml(currentText)}</textarea>
            </div>

            ${
              isReadOnly
                ? '<p class="text-sm text-muted" style="margin:0;">Bài viết này đã được chấm hoàn tất hoặc đề đã đóng nộp nên đang ở chế độ chỉ đọc.</p>'
                : `
              <div class="flex-between">
                <div class="flex-gap">
                  <button type="button" id="btnSaveEssayDraft" class="btn">Lưu bản nháp</button>
                  <button type="submit" id="btnSubmitEssay" class="btn btn--primary">
                    ${sub && sub.status === 'revision' ? 'Nộp lại bài đã sửa' : 'Nộp bài cho Giáo viên'}
                  </button>
                </div>
                <span class="text-sm text-muted">Cần đạt ít nhất <strong>${task.minWords} từ</strong> khi nộp chính thức.</span>
              </div>
            `
            }
          </form>
        </section>
      `;

      // Hiển thị xem trước dàn ý tham chiếu
      const previewEl = document.getElementById('refOutlinePreview');
      const refSel = document.getElementById('refOutlineSel');

      function renderRefOutline() {
        if (!previewEl) return;
        const chosen = refSel
          ? relatedOutlines.find((o) => Number(o.id) === Number(refSel.value))
          : null;
        if (!chosen) {
          previewEl.innerHTML = 'Bạn chưa lập dàn ý cá nhân cho tác phẩm này. Nên lập dàn ý trước để bài viết mạch lạc hơn.';
          return;
        }
        previewEl.innerHTML = `
          <div><strong>I. Mở bài:</strong> ${window.VF.escapeHtml(chosen.intro || '—')}</div>
          <ol style="margin:6px 0; padding-left:18px;">
            ${(chosen.sections || [])
              .map(
                (s) =>
                  `<li><strong>${window.VF.escapeHtml(s.point)}</strong> — <span>${window.VF.escapeHtml(s.evidence)}</span></li>`
              )
              .join('')}
          </ol>
          <div><strong>III. Kết bài:</strong> ${window.VF.escapeHtml(chosen.conclusion || '—')}</div>
        `;
      }
      renderRefOutline();
      if (refSel) refSel.addEventListener('change', renderRefOutline);

      const textarea = document.getElementById('essayContent');
      const badge = document.getElementById('wordCounterBadge');
      const bar = document.getElementById('wordProgressBar');

      function updateWordCounter() {
        const count = window.VF.countWords(textarea.value);
        const pct = Math.min(100, Math.round((count / (task.minWords || 150)) * 100));
        badge.textContent = `${count} / ${task.minWords} từ`;
        badge.className = `badge ${count >= task.minWords ? 'badge--success' : 'badge--warning'}`;
        bar.style.width = `${pct}%`;
        bar.style.background = count >= task.minWords ? 'var(--color-success)' : 'var(--color-primary)';
      }
      if (textarea) textarea.addEventListener('input', updateWordCounter);

      const btnInsert = document.getElementById('btnInsertOutline');
      if (btnInsert && refSel && textarea) {
        btnInsert.addEventListener('click', () => {
          const chosen = relatedOutlines.find((o) => Number(o.id) === Number(refSel.value));
          if (!chosen) return;
          const draftText = [
            chosen.intro,
            ...(chosen.sections || []).map((s) => `${s.point}. ${s.evidence}`),
            chosen.conclusion,
          ]
            .filter(Boolean)
            .join('\n\n');
          textarea.value = textarea.value.trim() ? `${textarea.value.trim()}\n\n${draftText}` : draftText;
          updateWordCounter();
          window.VF.toast('Đã chèn khung dàn ý vào khung soạn thảo!', 'success');
        });
      }

      async function saveOrSubmit(nextStatus) {
        const form = document.getElementById('essayForm');
        const content = textarea.value.trim();
        const wordCount = window.VF.countWords(content);

        window.VF.clearFormErrors(form);
        if (!content) {
          window.VF.showFieldError(textarea, 'Vui lòng nhập nội dung bài viết.');
          textarea.focus();
          return;
        }
        if (nextStatus === 'submitted' && wordCount < task.minWords) {
          window.VF.showFieldError(
            textarea,
            `Bài nộp chính thức cần đạt tối thiểu ${task.minWords} từ (hiện mới có ${wordCount} từ). Bạn có thể chọn "Lưu bản nháp" trước.`
          );
          textarea.focus();
          return;
        }

        const isPastDue = task.dueDate && new Date() > new Date(task.dueDate);
        const finalStatus = nextStatus === 'submitted' && isPastDue ? 'late' : nextStatus;
        const now = new Date().toISOString();

        const payload = {
          taskId: Number(task.id),
          studentId: Number(user.id),
          gradedBy: sub ? sub.gradedBy : null,
          content,
          wordCount,
          rubricScores: sub ? sub.rubricScores || [] : [],
          score: nextStatus === 'submitted' ? null : sub ? sub.score : null,
          teacherComment: sub ? sub.teacherComment || '' : '',
          status: finalStatus,
          submittedAt: nextStatus === 'submitted' ? now : sub ? sub.submittedAt : null,
          gradedAt: sub ? sub.gradedAt : null,
        };

        try {
          if (sub) {
            await window.VF.api.update('essaySubmissions', sub.id, payload);
          } else {
            await window.VF.api.create('essaySubmissions', payload);
          }
          window.VF.toast(
            nextStatus === 'draft'
              ? `Đã lưu bản nháp (${wordCount} từ)!`
              : finalStatus === 'late'
                ? 'Đã nộp bài (trễ hạn) tới Giáo viên!'
                : 'Đã nộp bài nghị luận thành công cho Giáo viên!',
            'success'
          );
          await loadAll();
        } catch (err) {
          window.VF.toast(err.message || 'Không thể lưu bài viết.', 'error');
        }
      }

      const btnDraft = document.getElementById('btnSaveEssayDraft');
      if (btnDraft) btnDraft.addEventListener('click', () => saveOrSubmit('draft'));

      const form = document.getElementById('essayForm');
      if (form && !isReadOnly) {
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          saveOrSubmit('submitted');
        });
      }
    }

    if (statusFilter) statusFilter.addEventListener('change', renderTaskList);
    await loadAll();
  });
})(window, document);
