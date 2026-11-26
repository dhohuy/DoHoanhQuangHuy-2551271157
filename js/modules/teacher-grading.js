/* ==========================================================================
   MODULE MÀN HÌNH 13: CHẤM BÀI & PHẢN HỒI CHI TIẾT THEO TIÊU CHÍ (RUBRIC)
   (js/modules/teacher-grading.js) — ĐIỂM NHẤN TRUYỀN ĐẠT #4 (MỤC 11)
   Tệp HTML: pages/teacher-grading.html | Vai trò: Giáo viên | CRUD: R/U | SV2
   ========================================================================== */

(function () {
  'use strict';

  const host = document.getElementById('gradingHost');

  let currentUser = null;
  let submissions = [];
  let tasks = [];
  let users = [];
  let filterStatus = 'all';
  let selectedSubId = null;

  const DEFAULT_RUBRIC = [
    {
      key: 'content',
      name: 'Nội dung & Dẫn chứng',
      max: 4,
      chips: ['Nắm chắc luận điểm trọng tâm', 'Trích dẫn chi tiết tác phẩm đắt giá', 'Cần bổ sung dẫn chứng cụ thể hơn'],
    },
    {
      key: 'structure',
      name: 'Kết cấu & Lập luận',
      max: 3,
      chips: ['Bố cục Mở – Thân – Kết mạch lạc', 'Chuyển ý giữa các đoạn tự nhiên', 'Cần tách đoạn rõ từng luận điểm'],
    },
    {
      key: 'style',
      name: 'Diễn đạt & Sáng tạo',
      max: 3,
      chips: ['Lời văn giàu cảm xúc văn chương', 'Có góc nhìn liên hệ sâu sắc', 'Cần rà soát câu dài và lỗi chính tả'],
    },
  ];

  function scoreBand(ratio) {
    if (ratio < 0.5) return { label: 'Cần cố gắng', color: 'var(--color-danger)' };
    if (ratio < 0.7) return { label: 'Đạt yêu cầu', color: 'var(--color-warning)' };
    if (ratio < 0.85) return { label: 'Khá', color: 'var(--color-primary)' };
    return { label: 'Tốt / Xuất sắc', color: 'var(--color-success)' };
  }

  async function initGrading() {
    VF.renderLoading(host, 'Đang tải danh sách bài nộp và bảng tiêu chí chấm...');
    try {
      const [sList, tList, uList] = await Promise.all([
        VanFlowAPI.getAll('essaySubmissions'),
        VanFlowAPI.getAll('writingTasks', { includeArchived: true, ignoreDemoState: true }),
        VanFlowAPI.getAll('users', { includeArchived: true, ignoreDemoState: true }),
      ]);

      submissions = sList.filter((s) => s.status !== 'draft');
      tasks = tList;
      users = uList;

      const params = new URLSearchParams(window.location.search);
      const reqSub = Number(params.get('submissionId'));
      const firstWaiting = submissions.find((s) => s.status === 'submitted');
      selectedSubId = submissions.some((s) => Number(s.id) === reqSub)
        ? reqSub
        : firstWaiting
        ? firstWaiting.id
        : submissions[0]?.id || null;

      renderGradingWorkspace();
    } catch (err) {
      VF.renderError(host, err.message, initGrading);
    }
  }

  function renderGradingWorkspace() {
    const filteredList = submissions.filter((s) =>
      filterStatus === 'all' ? true : s.status === filterStatus
    );

    if (!submissions.length) {
      VF.renderEmpty(host, 'Chưa có bài nộp nào từ Học sinh', 'Khi Học sinh nộp bài chính thức, danh sách chấm sẽ hiện tại đây.');
      return;
    }

    const activeSub =
      filteredList.find((s) => Number(s.id) === Number(selectedSubId)) ||
      filteredList[0] ||
      null;
    if (activeSub) selectedSubId = activeSub.id;

    const stuMap = Object.fromEntries(users.map((u) => [u.id, u]));
    const taskMap = Object.fromEntries(tasks.map((t) => [t.id, t]));

    host.innerHTML = `
      <div class="split-4-8">
        <!-- Cột trái: Danh sách bài nộp -->
        <aside class="card">
          <div class="card__header">
            <h2 class="card__title">Bài nộp (${filteredList.length})</h2>
            <select id="gradeStatusFilter" class="form-control" style="width:auto;">
              <option value="all" ${filterStatus === 'all' ? 'selected' : ''}>Tất cả</option>
              <option value="submitted" ${filterStatus === 'submitted' ? 'selected' : ''}>Đang chờ chấm</option>
              <option value="graded" ${filterStatus === 'graded' ? 'selected' : ''}>Đã chấm</option>
              <option value="revision" ${filterStatus === 'revision' ? 'selected' : ''}>Yêu cầu viết lại</option>
              <option value="late" ${filterStatus === 'late' ? 'selected' : ''}>Nộp trễ</option>
            </select>
          </div>

          <div style="display:flex; flex-direction:column; gap:10px;">
            ${
              !filteredList.length
                ? '<p class="text-sm text-muted">Không có bài nộp ở trạng thái này.</p>'
                : filteredList
                    .map((s) => {
                      const stu = stuMap[s.studentId] || { name: `HS #${s.studentId}`, class: '' };
                      const task = taskMap[s.taskId] || { title: `Đề #${s.taskId}` };
                      const isSel = activeSub && Number(s.id) === Number(activeSub.id);
                      return `
                        <button type="button" data-picksub="${s.id}" class="card" style="text-align:left; padding:12px; cursor:pointer; border-color:${isSel ? 'var(--color-primary)' : 'var(--border-color)'}; background:${isSel ? 'var(--color-primary-soft)' : 'var(--bg-surface)'}">
                          <div class="flex-between mb-2">
                            <strong>${VF.escapeHtml(stu.name)} (${VF.escapeHtml(stu.class || '')})</strong>
                            ${VF.statusBadge(s.status)}
                          </div>
                          <div class="text-sm text-muted">${VF.escapeHtml(task.title)}</div>
                          <div class="text-sm mt-1">Số từ: ${s.wordCount} · Điểm: <strong>${s.score ?? 'Chưa chấm'}</strong></div>
                        </button>
                      `;
                    })
                    .join('')
            }
          </div>
        </aside>

        <!-- Cột phải: Nội dung bài làm + Bảng chấm theo tiêu chí -->
        <section>
          ${activeSub ? renderActiveSubmissionPanel(activeSub, stuMap[activeSub.studentId], taskMap[activeSub.taskId]) : '<div class="state-box"><p class="text-muted">Chọn một bài nộp bên trái để bắt đầu chấm.</p></div>'}
        </section>
      </div>
    `;

    document.getElementById('gradeStatusFilter').addEventListener('change', (e) => {
      filterStatus = e.target.value;
      renderGradingWorkspace();
    });

    host.querySelectorAll('[data-picksub]').forEach((btn) =>
      btn.addEventListener('click', () => {
        selectedSubId = Number(btn.dataset.picksub);
        renderGradingWorkspace();
      })
    );

    if (activeSub) bindRubricInteractiveForm(activeSub);
  }

  function renderActiveSubmissionPanel(sub, student, task) {
    const existingScores = Object.fromEntries((sub.rubricScores || []).map((r) => [r.key, r.score]));
    const rubricRows = DEFAULT_RUBRIC.map((r) => ({
      ...r,
      score: existingScores[r.key] !== undefined ? existingScores[r.key] : r.max * 0.75,
    }));

    return `
      <article class="card mb-3">
        <div class="flex-between mb-2">
          <div>
            <h2 class="card__title">${VF.escapeHtml(student?.name || 'Học sinh')} · Lớp ${VF.escapeHtml(student?.class || '—')}</h2>
            <p class="text-sm text-muted" style="margin:2px 0 0;">
              <strong>${VF.escapeHtml(task?.title || '')}</strong> · Đã nộp ngày ${VF.formatDate(sub.submittedAt)} · Độ dài: <strong>${sub.wordCount} từ</strong>
            </p>
          </div>
          ${VF.statusBadge(sub.status)}
        </div>
        <p class="text-sm text-muted"><strong>Đề bài:</strong> ${VF.escapeHtml(task?.prompt || '')}</p>
        <div class="work-reader" style="font-size:1rem;">${VF.escapeHtml(sub.content)}</div>
      </article>

      <section class="card" aria-label="Bảng chấm điểm theo tiêu chí Rubric">
        <h3 class="card__title mb-2">🏅 Chấm điểm theo Nhóm tiêu chí &amp; Phản hồi chi tiết</h3>
        <div class="grid-2">
          <form id="rubricGradeForm" novalidate>
            ${rubricRows
              .map(
                (r) => `
              <div class="form-group">
                <label class="flex-between form-label" for="slider-${r.key}">
                  <span>${VF.escapeHtml(r.name)}</span>
                  <span><strong data-scoreout="${r.key}">${r.score}</strong> / ${r.max} điểm</span>
                </label>
                <input type="range" id="slider-${r.key}" data-rubrickey="${r.key}" data-max="${r.max}" data-name="${VF.escapeHtml(r.name)}" min="0" max="${r.max}" step="0.25" value="${r.score}" style="width:100%;">
                <div class="flex-gap mt-1">
                  ${r.chips
                    .map(
                      (c) => `<button type="button" class="chip-btn" data-chip="• [${VF.escapeHtml(r.name)}] ${VF.escapeHtml(c)}">＋ ${VF.escapeHtml(c)}</button>`
                    )
                    .join('')}
                </div>
              </div>`
              )
              .join('')}

            <div class="form-group">
              <label class="form-label" for="gradeDecision">Quyết định sau khi chấm</label>
              <select id="gradeDecision" class="form-control">
                <option value="graded" ${sub.status !== 'revision' ? 'selected' : ''}>Công bố điểm hoàn tất (Đã chấm)</option>
                <option value="revision" ${sub.status === 'revision' ? 'selected' : ''}>Yêu cầu Học sinh viết lại (Bắt buộc kèm nhận xét)</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label" for="teacherCommentBox">Nhận xét &amp; Hướng dẫn cải thiện cho Học sinh *</label>
              <textarea id="teacherCommentBox" class="form-control" rows="4" placeholder="Bấm các gợi ý nhanh ở trên hoặc nhập lời phê cụ thể...">${VF.escapeHtml(sub.teacherComment || '')}</textarea>
            </div>

            <p id="gradeErrMsg" class="field-error" role="alert"></p>
            <button type="submit" class="btn btn--primary" style="width:100%;">💾 Lưu điểm &amp; Gửi phản hồi cho Học sinh</button>
          </form>

          <!-- Khung xem trước trực quan Học sinh sẽ nhận được -->
          <div class="card" style="background:var(--bg-subtle);">
            <h4 style="margin-top:0;">Xem trước Phản hồi Học sinh nhìn thấy</h4>
            <div style="font-size:2rem; font-weight:700; font-family:var(--font-serif);" id="liveTotalScore">0 / 10</div>
            <div id="liveRubricBars" class="mt-2 mb-2"></div>
            <div id="liveStrengthHint" class="text-sm" style="border-top:1px solid var(--border-color); padding-top:10px;"></div>
          </div>
        </div>
      </section>
    `;
  }

  function bindRubricInteractiveForm(sub) {
    const form = document.getElementById('rubricGradeForm');
    if (!form) return;
    const sliders = [...form.querySelectorAll('[data-rubrickey]')];
    const commentBox = document.getElementById('teacherCommentBox');
    const decisionSelect = document.getElementById('gradeDecision');
    const errEl = document.getElementById('gradeErrMsg');

    function collectScores() {
      return sliders.map((sl) => ({
        key: sl.dataset.rubrickey,
        name: sl.dataset.name,
        score: Number(sl.value),
        max: Number(sl.dataset.max),
      }));
    }

    function refreshPreview() {
      const scores = collectScores();
      const total = Math.round(scores.reduce((s, r) => s + r.score, 0) * 100) / 100;
      const overallBand = scoreBand(total / 10);

      const totalEl = document.getElementById('liveTotalScore');
      totalEl.textContent = `${total} / 10 điểm`;
      totalEl.style.color = overallBand.color;

      document.getElementById('liveRubricBars').innerHTML = VF.renderBarList(
        scores.map((r) => {
          const b = scoreBand(r.score / r.max);
          return {
            label: `${r.name} (${b.label})`,
            value: r.score,
            max: r.max,
            display: `${r.score}/${r.max}`,
            color: b.color,
          };
        })
      );

      const sorted = [...scores].sort((a, b) => a.score / a.max - b.score / b.max);
      document.getElementById('liveStrengthHint').innerHTML = `
        <p style="margin:0 0 6px;">💪 <strong>Kỹ năng nổi bật:</strong> ${VF.escapeHtml(sorted[sorted.length - 1].name)}</p>
        <p style="margin:0;">🎯 <strong>Kỹ năng cần rèn thêm ở bài sau:</strong> ${VF.escapeHtml(sorted[0].name)}</p>
      `;
    }

    sliders.forEach((sl) => {
      sl.addEventListener('input', () => {
        const out = form.querySelector(`[data-scoreout="${sl.dataset.rubrickey}"]`);
        if (out) out.textContent = sl.value;
        refreshPreview();
      });
    });

    form.querySelectorAll('[data-chip]').forEach((chip) => {
      chip.addEventListener('click', () => {
        commentBox.value = (commentBox.value.trim() ? commentBox.value.trim() + '\n' : '') + chip.dataset.chip;
      });
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const scores = collectScores();
      const total = Math.round(scores.reduce((s, r) => s + r.score, 0) * 100) / 100;
      const comment = commentBox.value.trim();
      const targetStatus = total < 5 ? 'revision' : decisionSelect.value;

      if ((targetStatus === 'revision' || total < 5) && comment.length < 10) {
        errEl.textContent = 'Với bài điểm dưới 5 hoặc yêu cầu viết lại, Giáo viên bắt buộc nhập nhận xét tối thiểu 10 ký tự để hướng dẫn học sinh.';
        commentBox.focus();
        return;
      }
      if (!comment) {
        errEl.textContent = 'Vui lòng nhập hoặc chọn ít nhất một nhận xét cho bài viết.';
        commentBox.focus();
        return;
      }
      errEl.textContent = '';

      const updated = await VanFlowAPI.update('essaySubmissions', sub.id, {
        gradedBy: currentUser.id,
        rubricScores: scores,
        score: total,
        teacherComment: comment,
        status: targetStatus,
        gradedAt: new Date().toISOString(),
      });

      // Tự động cập nhật điểm viết trung bình (essayAvg) của Học sinh trong bảng users
      await VanFlowAPI.recalcStudentEssayAvg(sub.studentId);

      submissions = submissions.map((s) => (Number(s.id) === Number(sub.id) ? updated : s));
      VF.toast(`Đã chấm ${total} điểm và cập nhật điểm trung bình của học sinh!`, 'success');
      renderGradingWorkspace();
    });

    refreshPreview();
  }

  VF.initRoleLayout({
    pageKey: 'teacher-grading',
    allowedRoles: ['teacher'],
    title: 'Chấm bài & Phản hồi theo tiêu chí',
    subtitle: 'Đánh giá minh bạch theo Nội dung, Kết cấu, Diễn đạt giúp học sinh biết rõ cách tiến bộ',
  }).then((user) => {
    if (!user) return;
    currentUser = user;
    initGrading();
  });
})();
