/* ==========================================================================
   VĂNFLOW — CHẤM BÀI RUBRIC TỰ PHÂN TÍCH ĐIỂM MẠNH/YẾU (teacher-grading.js)
   Phụ trách chính: Trương Quốc Nhật (Cách truyền đạt 4 — Mục 11 · teacher-grading.html)
   Tự cộng điểm 0.25, tự sinh phân tích điểm mạnh/yếu & tự cập nhật essayAvg HS.
   ========================================================================== */

(function (window, document) {
  'use strict';

  document.addEventListener('DOMContentLoaded', async () => {
    const user = await window.VF.initRoleLayout({
      pageKey: 'teacher-grading',
      allowedRoles: ['teacher'],
      title: 'Chấm bài viết theo tiêu chí Rubric',
      subtitle: 'Phân rã điểm theo Nội dung, Kết cấu và Diễn đạt; hệ thống tự phân tích điểm mạnh/yếu và cập nhật điểm TB Học sinh.',
    });
    if (!user) return;

    const queueHost = document.getElementById('gradingQueueHost');
    const panelHost = document.getElementById('gradingPanelHost');
    const statusFilter = document.getElementById('grStatusFilter');
    const taskFilter = document.getElementById('grTaskFilter');

    const params = new URLSearchParams(window.location.search);
    let selectedSubId = Number(params.get('submissionId')) || null;
    const paramTaskId = params.get('taskId') || 'all';

    let cache = { submissions: [], tasks: [], users: [], works: [] };

    async function loadAll() {
      window.VF.renderLoading(panelHost, 'Đang tải hàng đợi bài nộp và biểu mẫu chấm Rubric...');
      try {
        const [submissions, tasks, users, works] = await Promise.all([
          window.VF.api.getAll('essaySubmissions', { delay: 70 }),
          window.VF.api.getAll('writingTasks', { includeArchived: true, ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('users', { includeArchived: true, ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('works', { includeArchived: true, ignoreDemoState: true, delay: 0 }),
        ]);

        // Ưu tiên đưa bài chờ chấm (submitted) lên đầu hàng đợi
        const priority = { submitted: 0, late: 1, revision: 2, graded: 3, draft: 4 };
        cache = {
          submissions: submissions
            .filter((s) => s.status !== 'draft')
            .sort((a, b) => (priority[a.status] ?? 9) - (priority[b.status] ?? 9)),
          tasks,
          users,
          works,
        };

        if (!cache.submissions.length) {
          queueHost.innerHTML = '';
          window.VF.renderEmpty(
            panelHost,
            'Chưa có bài nộp nào để chấm',
            'Học sinh chưa nộp bài viết nghị luận (hoặc chế độ giả lập Rỗng đang bật).'
          );
          return;
        }

        // Nạp bộ lọc đề bài
        if (taskFilter.options.length <= 1) {
          tasks.forEach((t) => {
            const opt = document.createElement('option');
            opt.value = String(t.id);
            opt.textContent = t.title;
            taskFilter.appendChild(opt);
          });
          if (paramTaskId !== 'all') taskFilter.value = String(paramTaskId);
        }

        if (!selectedSubId || !cache.submissions.some((s) => Number(s.id) === selectedSubId)) {
          selectedSubId = Number(cache.submissions[0].id);
        }

        renderQueue();
        renderGradingPanel();
      } catch (err) {
        queueHost.innerHTML = '';
        window.VF.renderError(panelHost, err.message, loadAll);
      }
    }

    function getFilteredSubmissions() {
      const sv = statusFilter.value;
      const tv = taskFilter.value;
      return cache.submissions.filter((s) => {
        const okStatus = sv === 'all' || s.status === sv;
        const okTask = tv === 'all' || String(s.taskId) === String(tv);
        return okStatus && okTask;
      });
    }

    function renderQueue() {
      const userMap = new Map(cache.users.map((u) => [Number(u.id), u]));
      const taskMap = new Map(cache.tasks.map((t) => [Number(t.id), t]));
      const visible = getFilteredSubmissions();

      if (!visible.length) {
        window.VF.renderEmpty(queueHost, 'Không có bài nộp khớp bộ lọc', 'Thử chọn trạng thái "Tất cả" để xem toàn bộ bài.');
        return;
      }

      queueHost.innerHTML = visible
        .map((s) => {
          const stu = userMap.get(Number(s.studentId));
          const task = taskMap.get(Number(s.taskId));
          const active = Number(s.id) === Number(selectedSubId);
          return `
            <article
              class="outline-item"
              data-pick-sub="${s.id}"
              tabindex="0"
              role="button"
              aria-pressed="${active}"
              style="cursor:pointer; ${active ? 'border-color:var(--color-primary); border-left:4px solid var(--color-primary); background:var(--color-primary-soft);' : ''}"
            >
              <div class="flex-between mb-2">
                <strong>${window.VF.escapeHtml(stu ? stu.name : 'HS #' + s.studentId)}</strong>
                ${window.VF.statusBadge(s.status)}
              </div>
              <div class="text-sm text-muted mb-1">${window.VF.escapeHtml(task ? task.title : 'Đề #' + s.taskId)}</div>
              <div class="flex-between text-sm">
                <span class="text-muted">${s.wordCount || 0} từ · Lớp ${window.VF.escapeHtml(stu ? stu.class : '—')}</span>
                <strong>${typeof s.score === 'number' ? s.score.toFixed(2) + ' đ' : 'Chưa chấm'}</strong>
              </div>
            </article>
          `;
        })
        .join('');

      queueHost.querySelectorAll('[data-pick-sub]').forEach((card) => {
        const pick = () => {
          selectedSubId = Number(card.dataset.pickSub);
          renderQueue();
          renderGradingPanel();
        };
        card.addEventListener('click', pick);
        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            pick();
          }
        });
      });
    }

    /** Phân tích tự động điểm mạnh / điểm yếu từ mảng điểm Rubric */
    function buildAutoRubricInsight(scores) {
      const strengths = [];
      const improvements = [];
      scores.forEach((r) => {
        const ratio = r.max > 0 ? r.score / r.max : 0;
        if (ratio >= 0.8) {
          strengths.push(`${r.name} (${r.score}/${r.max}đ — Rất vững)`);
        } else if (ratio < 0.65) {
          improvements.push(`${r.name} (${r.score}/${r.max}đ — Cần bổ sung thêm dẫn chứng & liên kết ý)`);
        }
      });

      const total = +(scores.reduce((sum, r) => sum + Number(r.score || 0), 0)).toFixed(2);
      let suggestedComment = '';
      if (strengths.length) {
        suggestedComment += `Điểm mạnh nổi bật: ${strengths.join('; ')}. `;
      }
      if (improvements.length) {
        suggestedComment += `Cần cải thiện: ${improvements.join('; ')}. `;
      }
      if (!strengths.length && !improvements.length) {
        suggestedComment = 'Bài viết đạt mức Khá đồng đều ở cả 3 nhóm tiêu chí Nội dung, Kết cấu và Diễn đạt. Có thể đào sâu thêm chi tiết nghệ thuật đắt giá để nâng lên mức Xuất sắc.';
      }
      return { total, strengths, improvements, suggestedComment: suggestedComment.trim() };
    }

    function renderGradingPanel() {
      const sub = cache.submissions.find((s) => Number(s.id) === Number(selectedSubId)) || cache.submissions[0];
      if (!sub) return;

      const stu = cache.users.find((u) => Number(u.id) === Number(sub.studentId));
      const task = cache.tasks.find((t) => Number(t.id) === Number(sub.taskId));
      const rubricDef =
        task && task.rubric && task.rubric.length
          ? task.rubric
          : [
              { key: 'content', name: 'Nội dung & Dẫn chứng', max: 4 },
              { key: 'structure', name: 'Kết cấu & Lập luận', max: 3 },
              { key: 'style', name: 'Diễn đạt & Sáng tạo', max: 3 },
            ];

      const existingMap = new Map((sub.rubricScores || []).map((r) => [r.key, Number(r.score)]));
      const currentScores = rubricDef.map((def) => ({
        key: def.key,
        name: def.name,
        max: Number(def.max),
        score: existingMap.has(def.key) ? existingMap.get(def.key) : +(Number(def.max) * 0.75).toFixed(2),
      }));

      panelHost.innerHTML = `
        <section class="card card--heritage mb-3" aria-labelledby="grEssayTitle">
          <div class="flex-between mb-2">
            <div>
              <span class="badge badge--primary">${window.VF.escapeHtml(stu ? stu.name : 'HS #' + sub.studentId)} · Lớp ${window.VF.escapeHtml(stu ? stu.class : '—')}</span>
              ${window.VF.statusBadge(sub.status)}
            </div>
            <span class="text-sm text-muted">
              ${sub.wordCount || 0} từ · Nộp ngày ${window.VF.formatDate(sub.submittedAt || sub.updatedAt)}
            </span>
          </div>
          <h2 id="grEssayTitle" style="font-size:1.35rem; margin-bottom:6px;">${window.VF.escapeHtml(task ? task.title : 'Bài viết #' + sub.id)}</h2>
          <p class="text-sm text-muted mb-2"><strong>Yêu cầu đề:</strong> ${window.VF.escapeHtml(task ? task.prompt : '')}</p>
          <article class="work-reader" style="padding:18px 22px; font-size:0.98rem; max-height:320px; overflow-y:auto;">${window.VF.escapeHtml(sub.content)}</article>
        </section>

        <section class="card" aria-labelledby="grRubricFormTitle">
          <div class="flex-between mb-2">
            <h3 id="grRubricFormTitle" class="card__title">Bảng chấm điểm Rubric &amp; Tự phân tích kỹ năng</h3>
            <div style="text-align:right;">
              <div class="text-sm text-muted">Tổng điểm tự cộng</div>
              <div id="rubricTotalDisplay" style="font-family:var(--font-serif); font-size:1.85rem; font-weight:700; color:var(--color-primary);">0.00 / 10</div>
            </div>
          </div>

          <form id="gradingForm" novalidate>
            <div id="rubricInputsHost" class="mb-3">
              ${currentScores
                .map(
                  (r, i) => `
                <div class="outline-item" style="padding:12px 14px;">
                  <div class="flex-between mb-2">
                    <label class="form-label" for="rbNum${i}" style="margin:0;">${window.VF.escapeHtml(r.name)} (Tối đa ${r.max}đ)</label>
                    <input
                      id="rbNum${i}"
                      type="number"
                      step="0.25"
                      min="0"
                      max="${r.max}"
                      value="${r.score}"
                      data-rb-num="${r.key}"
                      class="form-control"
                      style="width:96px; min-height:36px; text-align:center; font-weight:700;"
                    >
                  </div>
                  <input
                    type="range"
                    step="0.25"
                    min="0"
                    max="${r.max}"
                    value="${r.score}"
                    data-rb-range="${r.key}"
                    aria-label="Thanh trượt điểm ${window.VF.escapeHtml(r.name)}"
                    style="width:100%; accent-color:var(--color-primary);"
                  >
                </div>
              `
                )
                .join('')}
            </div>

            <div id="rubricAutoInsightBox" class="card mb-3" style="background:var(--bg-subtle); border-left:4px solid var(--color-gold);"></div>

            <div class="grid-2">
              <div class="form-group">
                <label class="form-label" for="grDecision">Kết luận sau chấm</label>
                <select id="grDecision" name="decision" class="form-control">
                  <option value="graded" ${sub.status !== 'revision' ? 'selected' : ''}>Công bố điểm (Đã chấm điểm)</option>
                  <option value="revision" ${sub.status === 'revision' ? 'selected' : ''}>Yêu cầu Học sinh viết lại</option>
                </select>
              </div>
              <div class="form-group" style="display:flex; align-items:flex-end;">
                <button type="button" id="btnInsertInsight" class="btn btn--secondary btn--sm" style="width:100%;">
                  ${window.VF.icon('spark')} Chèn gợi ý phân tích vào Nhận xét
                </button>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label" for="grComment">Nhận xét chi tiết gửi Học sinh</label>
              <textarea id="grComment" name="teacherComment" class="form-control" style="min-height:105px;" placeholder="Ghi rõ điểm mạnh, chi tiết dẫn chứng cần bổ sung và hướng cải thiện ở bài sau...">${window.VF.escapeHtml(sub.teacherComment || '')}</textarea>
            </div>

            <div class="flex-between">
              <span class="text-sm text-muted">Khi lưu, điểm TB viết của <strong>${window.VF.escapeHtml(stu ? stu.name : 'HS')}</strong> sẽ tự động tính lại.</span>
              <button type="submit" class="btn btn--primary">Lưu điểm &amp; Gửi phản hồi</button>
            </div>
          </form>
        </section>
      `;

      let latestInsight = null;

      function readScoresFromDom() {
        return currentScores.map((r) => {
          const inp = panelHost.querySelector(`[data-rb-num="${r.key}"]`);
          const raw = Math.min(r.max, Math.max(0, Number(inp ? inp.value : r.score) || 0));
          const snapped = Math.round(raw * 4) / 4; // bước 0.25
          return { key: r.key, name: r.name, max: r.max, score: snapped };
        });
      }

      function refreshRubricPreview() {
        const scores = readScoresFromDom();
        latestInsight = buildAutoRubricInsight(scores);
        document.getElementById('rubricTotalDisplay').textContent = `${latestInsight.total.toFixed(2)} / 10`;

        const insightBox = document.getElementById('rubricAutoInsightBox');
        insightBox.innerHTML = `
          <div class="flex-between mb-2">
            <strong>Phân tích tự động theo từng kỹ năng viết</strong>
            <span class="badge ${latestInsight.total >= 8 ? 'badge--success' : latestInsight.total >= 5 ? 'badge--warning' : 'badge--danger'}">
              ${latestInsight.total >= 8 ? 'Mức Giỏi' : latestInsight.total >= 6.5 ? 'Mức Khá' : latestInsight.total >= 5 ? 'Mức Trung bình' : 'Cần viết lại'}
            </span>
          </div>
          ${window.VF.renderBarList(
            scores.map((r) => ({
              label: r.name,
              value: r.score,
              max: r.max,
              display: `${r.score} / ${r.max}đ (${Math.round((r.score / r.max) * 100)}%)`,
              color:
                r.score / r.max >= 0.8
                  ? 'var(--color-success)'
                  : r.score / r.max >= 0.65
                    ? 'var(--color-primary)'
                    : 'var(--color-danger)',
            }))
          )}
          <p class="text-sm" style="margin:8px 0 0;"><strong>Gợi ý phản hồi:</strong> ${window.VF.escapeHtml(latestInsight.suggestedComment)}</p>
        `;
      }

      // Đồng bộ 2 chiều giữa Range Slider và ô Number
      currentScores.forEach((r) => {
        const rangeEl = panelHost.querySelector(`[data-rb-range="${r.key}"]`);
        const numEl = panelHost.querySelector(`[data-rb-num="${r.key}"]`);
        rangeEl.addEventListener('input', () => {
          numEl.value = rangeEl.value;
          refreshRubricPreview();
        });
        numEl.addEventListener('input', () => {
          rangeEl.value = numEl.value;
          refreshRubricPreview();
        });
      });

      refreshRubricPreview();

      document.getElementById('btnInsertInsight').addEventListener('click', () => {
        const ta = document.getElementById('grComment');
        if (latestInsight && ta) {
          ta.value = latestInsight.suggestedComment;
          window.VF.toast('Đã điền sẵn nhận xét phân tích Rubric!', 'success');
        }
      });

      document.getElementById('gradingForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const form = e.target;
        window.VF.clearFormErrors(form);

        const decision = form.elements.decision.value;
        const comment = form.elements.teacherComment.value.trim();
        const scores = readScoresFromDom();
        const totalScore = +(scores.reduce((sum, r) => sum + r.score, 0)).toFixed(2);

        if (totalScore < 0 || totalScore > 10) {
          window.VF.toast('Tổng điểm phải nằm trong khoảng 0 đến 10.', 'error');
          return;
        }
        if (decision === 'revision' && comment.length < 10) {
          window.VF.showFieldError(
            form.elements.teacherComment,
            'Khi chọn Yêu cầu viết lại, Giáo viên bắt buộc ghi rõ nhận xét hướng dẫn (tối thiểu 10 ký tự).'
          );
          form.elements.teacherComment.focus();
          return;
        }

        try {
          await window.VF.api.update('essaySubmissions', sub.id, {
            gradedBy: user.id,
            rubricScores: scores,
            score: totalScore,
            teacherComment: comment || (latestInsight ? latestInsight.suggestedComment : ''),
            status: decision,
            gradedAt: new Date().toISOString(),
          });
          const newAvg = await window.VF.api.recalcStudentEssayAvg(sub.studentId);
          window.VF.toast(
            `Đã lưu điểm ${totalScore.toFixed(2)}/10! Điểm TB mới của Học sinh: ${newAvg.toFixed(2)}.`,
            'success'
          );
          await loadAll();
        } catch (err) {
          window.VF.toast(err.message || 'Không thể lưu kết quả chấm bài.', 'error');
        }
      });
    }

    statusFilter.addEventListener('change', renderQueue);
    taskFilter.addEventListener('change', renderQueue);
    await loadAll();
  });
})(window, document);
