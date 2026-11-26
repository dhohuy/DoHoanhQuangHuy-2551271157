/* ==========================================================================
   MODULE MÀN HÌNH 07: LÀM BÀI VIẾT & XEM ĐIỂM / PHẢN HỒI THEO TIÊU CHÍ
   (js/modules/student-writing.js)
   Tệp HTML: pages/student-writing.html | Vai trò: Học sinh | CRUD: C/R(/U nháp) | SV1
   ========================================================================== */

(function () {
  'use strict';

  const host = document.getElementById('writingPageHost');
  let currentUser = null;
  let tasks = [];
  let submissions = [];
  let myOutlines = [];
  let selectedTaskId = null;

  async function loadWritingData() {
    VF.renderLoading(host, 'Đang tải danh sách đề văn và bài làm của em...');
    try {
      const [taskList, subList, outList] = await Promise.all([
        VanFlowAPI.getAll('writingTasks'),
        VanFlowAPI.getAll('essaySubmissions', { filters: { studentId: currentUser.id }, ignoreDemoState: true }),
        VanFlowAPI.getAll('studentOutlines', { filters: { studentId: currentUser.id }, ignoreDemoState: true }),
      ]);

      tasks = taskList.filter((t) => !t.class || t.class === currentUser.class);
      submissions = subList;
      myOutlines = outList;

      if (!tasks.length) {
        VF.renderEmpty(host, 'Chưa có đề bài viết nào cho lớp của em', 'Khi Giáo viên giao đề mới, bài tập sẽ xuất hiện tại đây.');
        return;
      }

      const params = new URLSearchParams(window.location.search);
      const reqId = Number(params.get('taskId'));
      selectedTaskId = tasks.some((t) => Number(t.id) === reqId) ? reqId : tasks[0].id;
      renderWritingView();
    } catch (err) {
      VF.renderError(host, err.message, loadWritingData);
    }
  }

  function renderWritingView() {
    const task = tasks.find((t) => Number(t.id) === Number(selectedTaskId)) || tasks[0];
    const sub = submissions.find((s) => Number(s.taskId) === Number(task.id));
    const relatedOutline = myOutlines.find((o) => Number(o.workId) === Number(task.workId));

    const isTaskClosed = task.status === 'closed' || task.status === 'cancelled';
    const isLockedSubmission = sub && (sub.status === 'submitted' || sub.status === 'graded' || sub.status === 'late');
    const canEdit = !isTaskClosed && !isLockedSubmission; // Cho phép viết mới, sửa nháp (draft) hoặc viết lại (revision)

    const currentContent = sub ? sub.content : '';
    const wc = currentContent.trim() ? VF.countWords(currentContent) : 0;

    host.innerHTML = `
      <div class="split-4-8">
        <!-- Cột trái: Danh sách đề bài viết -->
        <aside class="card" aria-label="Danh sách đề bài tập viết">
          <h2 class="card__title mb-2">Đề bài lớp ${VF.escapeHtml(currentUser.class || '12A1')}</h2>
          <div style="display:flex; flex-direction:column; gap:10px;">
            ${tasks
              .map((t) => {
                const s = submissions.find((x) => Number(x.taskId) === Number(t.id));
                const active = Number(t.id) === Number(task.id);
                return `
                  <button type="button" data-picktask="${t.id}" class="card" style="text-align:left; padding:12px; cursor:pointer; border-color:${active ? 'var(--color-primary)' : 'var(--border-color)'}; background:${active ? 'var(--color-primary-soft)' : 'var(--bg-surface)'}">
                    <div class="flex-between mb-2">
                      ${s ? VF.statusBadge(s.status) : VF.statusBadge(t.status)}
                      <span class="text-sm text-muted">Hạn: ${VF.formatDate(t.dueDate)}</span>
                    </div>
                    <strong class="text-sm">${VF.escapeHtml(t.title)}</strong>
                  </button>
                `;
              })
              .join('')}
          </div>
        </aside>

        <!-- Cột phải: Soạn bài & Xem phản hồi tiêu chí -->
        <section style="display:flex; flex-direction:column; gap:18px;">
          <article class="card">
            <div class="flex-between mb-2">
              <h2 class="card__title">${VF.escapeHtml(task.title)}</h2>
              ${VF.statusBadge(task.status)}
            </div>
            <p><strong>Đề bài:</strong> ${VF.escapeHtml(task.prompt)}</p>
            <p class="text-sm text-muted" style="margin-bottom:0;">
              Yêu cầu tối thiểu: <strong>${task.minWords} từ</strong> · Hạn nộp: <strong>${VF.formatDate(task.dueDate)}</strong>
            </p>
            ${
              relatedOutline
                ? `<details class="mt-2 text-sm">
                    <summary style="cursor:pointer; font-weight:600; color:var(--color-primary);">🌿 Xem lại dàn ý cá nhân em đã lập (${VF.escapeHtml(relatedOutline.title)})</summary>
                    <div class="mt-1" style="padding:10px; background:var(--bg-subtle); border-radius:var(--radius-sm);">
                      <p style="margin:0 0 6px;"><strong>Mở bài:</strong> ${VF.escapeHtml(relatedOutline.intro)}</p>
                      <ul style="margin:0 0 6px 18px;">
                        ${(relatedOutline.sections || []).map((sec) => `<li><strong>${VF.escapeHtml(sec.point)}:</strong> ${VF.escapeHtml(sec.evidence)}</li>`).join('')}
                      </ul>
                      <p style="margin:0;"><strong>Kết bài:</strong> ${VF.escapeHtml(relatedOutline.conclusion)}</p>
                    </div>
                  </details>`
                : ''
            }
          </article>

          ${sub && (sub.status === 'graded' || sub.status === 'revision' || sub.status === 'late') ? renderFeedbackPanel(sub) : ''}

          <article class="card">
            <div class="flex-between mb-2">
              <h3 class="card__title">Bài làm của em</h3>
              <span class="badge ${wc >= task.minWords ? 'badge--success' : 'badge--warning'}" id="wordCountBadge">
                Số từ hiện tại: ${wc} / ${task.minWords} từ
              </span>
            </div>

            <form id="essayForm" novalidate>
              <div class="form-group">
                <label for="essayTextarea" class="form-label">Nội dung bài nghị luận *</label>
                <textarea id="essayTextarea" name="content" class="form-control" rows="12" ${canEdit ? '' : 'readonly'} placeholder="Triển khai bài văn có mở bài, các đoạn thân bài rõ luận điểm và kết bài...">${VF.escapeHtml(currentContent)}</textarea>
              </div>
              <p id="essayErrorMsg" class="field-error" role="alert"></p>

              ${
                canEdit
                  ? `<div class="flex-between">
                      <button type="button" id="saveEssayDraftBtn" class="btn">💾 Lưu bản nháp</button>
                      <button type="submit" id="submitEssayBtn" class="btn btn--primary">📤 Nộp bài chính thức cho Giáo viên</button>
                    </div>`
                  : `<div class="filter-bar text-sm" style="margin-bottom:0;">
                      🔒 ${
                        isTaskClosed
                          ? 'Đề bài này đã đóng nhận bài hoặc đã hủy.'
                          : sub.status === 'submitted'
                          ? 'Bài viết đã nộp và đang chờ Giáo viên chấm điểm.'
                          : 'Bài viết đã được chấm điểm lưu hồ sơ.'
                      }
                    </div>`
              }
            </form>
          </article>
        </section>
      </div>
    `;

    bindWritingEvents(task, sub, canEdit);
  }

  function renderFeedbackPanel(sub) {
    const scores = sub.rubricScores || [];
    const sorted = [...scores].sort((a, b) => a.score / a.max - b.score / b.max);
    return `
      <section class="card" style="border-color:var(--color-primary);" aria-label="Kết quả chấm điểm và nhận xét của giáo viên">
        <div class="flex-between mb-2">
          <h3 class="card__title">🏅 Kết quả chấm &amp; Phản hồi theo tiêu chí</h3>
          <div class="flex-gap">
            ${VF.statusBadge(sub.status)}
            <strong style="font-size:1.35rem; color:var(--color-primary);">${sub.score} / 10 điểm</strong>
          </div>
        </div>
        ${
          scores.length
            ? `<div class="mb-2">
                ${VF.renderBarList(
                  scores.map((r) => ({
                    label: r.name,
                    value: r.score,
                    max: r.max,
                    display: `${r.score} / ${r.max}`,
                  }))
                )}
              </div>
              <p class="text-sm">
                💪 <strong>Điểm mạnh nhất:</strong> ${VF.escapeHtml(sorted[sorted.length - 1].name)} ·
                🎯 <strong>Cần chú trọng cải thiện:</strong> ${VF.escapeHtml(sorted[0].name)}
              </p>`
            : ''
        }
        <div style="padding:12px; background:var(--bg-subtle); border-radius:var(--radius-sm);" class="text-sm">
          <strong>Nhận xét của Giáo viên:</strong><br>
          ${VF.escapeHtml(sub.teacherComment || 'Chưa có lời phê chi tiết.')}
        </div>
      </section>
    `;
  }

  function bindWritingEvents(task, sub, canEdit) {
    host.querySelectorAll('[data-picktask]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedTaskId = Number(btn.dataset.picktask);
        renderWritingView();
      });
    });

    if (!canEdit) return;

    const textarea = document.getElementById('essayTextarea');
    const badge = document.getElementById('wordCountBadge');
    const errEl = document.getElementById('essayErrorMsg');
    const form = document.getElementById('essayForm');

    textarea.addEventListener('input', () => {
      const wc = textarea.value.trim() ? VF.countWords(textarea.value) : 0;
      badge.textContent = `Số từ hiện tại: ${wc} / ${task.minWords} từ`;
      badge.className = `badge ${wc >= task.minWords ? 'badge--success' : 'badge--warning'}`;
    });

    async function saveSubmission(targetStatus) {
      const content = textarea.value.trim();
      const wc = content ? VF.countWords(content) : 0;

      if (!content) {
        errEl.textContent = 'Nội dung bài viết không được để trống.';
        textarea.focus();
        return;
      }
      if (targetStatus === 'submitted' && wc < task.minWords) {
        errEl.textContent = `Bài viết mới đạt ${wc} từ, cần tối thiểu ${task.minWords} từ mới có thể nộp chính thức (em có thể Lưu bản nháp trước).`;
        textarea.focus();
        return;
      }
      errEl.textContent = '';

      const payload = {
        taskId: task.id,
        studentId: currentUser.id,
        content,
        wordCount: wc,
        status: targetStatus,
        submittedAt: targetStatus === 'submitted' ? new Date().toISOString() : null,
      };

      if (sub) {
        const updated = await VanFlowAPI.update('essaySubmissions', sub.id, payload);
        const idx = submissions.findIndex((x) => Number(x.id) === Number(sub.id));
        if (idx >= 0) submissions[idx] = updated;
      } else {
        const created = await VanFlowAPI.create('essaySubmissions', {
          ...payload,
          gradedBy: null,
          rubricScores: [],
          score: null,
          teacherComment: '',
          gradedAt: null,
        });
        submissions.push(created);
      }

      VF.toast(
        targetStatus === 'submitted' ? 'Đã nộp bài thành công cho Giáo viên chấm!' : 'Đã lưu bản nháp bài viết!',
        'success'
      );
      renderWritingView();
    }

    document.getElementById('saveEssayDraftBtn').addEventListener('click', () => saveSubmission('draft'));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      saveSubmission('submitted');
    });
  }

  VF.initRoleLayout({
    pageKey: 'student-writing',
    allowedRoles: ['student'],
    title: 'Làm bài viết & Xem phản hồi',
    subtitle: 'Viết bài nghị luận theo đề của Giáo viên, theo dõi số từ và nhận đánh giá theo tiêu chí',
  }).then((user) => {
    if (!user) return;
    currentUser = user;
    loadWritingData();
  });
})();
