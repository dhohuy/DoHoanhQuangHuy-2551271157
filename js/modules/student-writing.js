/* ==========================================================================
   VĂNFLOW — VIẾT BÀI NGHỊ LUẬN, ĐẾM TỪ & XEM PHẢN HỒI RUBRIC (student-writing.js)
   Phụ trách chính: Đỗ Hoành Quang Huy (student-writing.html · CRUD bài nộp + Tham chiếu dàn ý)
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
    const paramWorkId = Number(params.get('workId')) || null;
    const preselectedOutlineId = Number(params.get('outlineId')) || null;

    let tasks = [];
    let works = [];
    let mySubs = [];
    let myOutlines = [];
    let examTimerId = null;
    let examRemainingSec = 60 * 60;
    let examRunning = false;
    let mobileActiveTab = 'editor'; // 'prompt' | 'outline' | 'editor' | 'feedback' trên điện thoại

    function formatClock(sec) {
      const s = Math.max(0, Math.floor(sec));
      const mm = String(Math.floor(s / 60)).padStart(2, '0');
      const ss = String(s % 60).padStart(2, '0');
      return `${mm}:${ss}`;
    }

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

        // Nếu mở từ Lộ trình học theo tác phẩm (?workId=...), tự chọn đề viết khớp tác phẩm đó
        if (!selectedTaskId && paramWorkId) {
          const matchedByWork = tasks.find((t) => Number(t.workId) === paramWorkId);
          if (matchedByWork) {
            selectedTaskId = Number(matchedByWork.id);
          } else {
            const wObj = works.find((w) => Number(w.id) === paramWorkId);
            if (wObj) {
              window.VF.toast(`Chưa có đề giao riêng cho "${wObj.title}" — đang mở đề gần nhất để luyện viết.`, 'info');
            }
          }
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
              tabindex="0"
              role="button"
              aria-pressed="${isSelected}"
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
        const pick = () => {
          selectedTaskId = Number(card.dataset.selectTask);
          window.history.replaceState({}, '', `${window.VF.url('student-writing.html')}?taskId=${selectedTaskId}`);
          renderTaskList();
          renderEditor();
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

    function renderEditor() {
      const task = tasks.find((t) => Number(t.id) === Number(selectedTaskId)) || tasks[0];
      if (!task) return;

      const work = works.find((w) => Number(w.id) === Number(task.workId));
      const sub = mySubs.find((s) => Number(s.taskId) === Number(task.id)) || null;

      // Dựng Lộ trình học 5 bước gắn với tác phẩm của đề bài hiện tại
      const spHost = document.getElementById('writingStudyPathHost');
      if (spHost && work && window.VFToolkit) {
        window.VFToolkit.recordStudyActivity({
          workId: work.id,
          title: work.title,
          author: work.author,
          stepKey: 'write',
        });
        window.VFToolkit.renderWorkStudyPath(spHost, work, {
          activeStep: 'write',
          isStudent: true,
        });
      }
      const relatedOutlines = myOutlines.filter((o) => Number(o.workId) === Number(task.workId));
      const defaultOl =
        relatedOutlines.find((o) => Number(o.id) === preselectedOutlineId) || relatedOutlines[0] || null;

      const isReadOnly =
        (task.status === 'closed' && (!sub || sub.status !== 'revision')) ||
        (sub && sub.status === 'graded');
      const hasRubricFeedback = !!(
        sub &&
        (sub.status === 'graded' || sub.status === 'revision' || sub.status === 'late') &&
        typeof sub.score === 'number'
      );
      const currentText = sub ? sub.content || '' : '';
      const wordsNow = window.VF.countWords(currentText);
      const wordPct = Math.min(100, Math.round((wordsNow / (task.minWords || 150)) * 100));

      editorHost.innerHTML = `
        <!-- Thanh chọn đề nhanh & 4 tab gọn trên điện thoại (ẩn trên Desktop để giữ bố cục song song) -->
        <div class="writing-mobile-bar">
          <div class="writing-mobile-picker">
            <label class="sr-only" for="wtMobileTaskSel">Chọn nhanh đề viết nghị luận</label>
            <select id="wtMobileTaskSel" class="form-control">
              ${tasks
                .map((t) => {
                  const s = mySubs.find((x) => Number(x.taskId) === Number(t.id));
                  const tag = s && typeof s.score === 'number' ? ` (${s.score.toFixed(1)}đ)` : s ? '' : ' · Mới';
                  return `<option value="${t.id}" ${Number(t.id) === Number(task.id) ? 'selected' : ''}>${window.VF.escapeHtml(t.title)}${tag}</option>`;
                })
                .join('')}
            </select>
          </div>
          <div class="tabs writing-mobile-tabs" role="tablist" aria-label="Chuyển nhanh vùng làm bài trên điện thoại">
            <button type="button" class="tab-btn ${mobileActiveTab === 'prompt' ? 'is-active' : ''}" role="tab" aria-selected="${mobileActiveTab === 'prompt'}" data-wt-tab="prompt">Đề bài</button>
            <button type="button" class="tab-btn ${mobileActiveTab === 'outline' ? 'is-active' : ''}" role="tab" aria-selected="${mobileActiveTab === 'outline'}" data-wt-tab="outline">Dàn ý</button>
            <button type="button" class="tab-btn ${mobileActiveTab === 'editor' ? 'is-active' : ''}" role="tab" aria-selected="${mobileActiveTab === 'editor'}" data-wt-tab="editor">Viết bài</button>
            <button type="button" class="tab-btn ${mobileActiveTab === 'feedback' ? 'is-active' : ''}" role="tab" aria-selected="${mobileActiveTab === 'feedback'}" data-wt-tab="feedback">
              Phản hồi${hasRubricFeedback ? ' •' : ''}
            </button>
          </div>
        </div>

        <div class="card card--heritage mb-3 writing-panel ${mobileActiveTab === 'prompt' ? 'is-mobile-active' : ''}" data-wt-panel="prompt">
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

        <section
          class="card mb-3 writing-panel ${mobileActiveTab === 'feedback' ? 'is-mobile-active' : ''} ${hasRubricFeedback ? '' : 'writing-panel--mobile-only-empty'}"
          data-wt-panel="feedback"
          style="${hasRubricFeedback ? `border-left:5px solid ${sub.status === 'revision' ? 'var(--color-danger)' : 'var(--color-success)'};` : ''}"
          aria-labelledby="rubricFeedbackTitle"
        >
          ${
            hasRubricFeedback
              ? `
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
          `
              : `
            <h3 id="rubricFeedbackTitle" class="card__title mb-2">Phản hồi chấm bài Rubric</h3>
            <p class="text-sm text-muted" style="margin:0;">
              ${sub && sub.status === 'submitted' ? 'Bài viết đã gửi tới Giáo viên và đang chờ chấm điểm theo Rubric.' : 'Chưa có điểm Rubric cho đề này. Hãy hoàn thiện bài viết ở tab Viết bài hoặc dùng nút Tự rà soát bài viết để kiểm tra trước khi nộp.'}
            </p>
          `
          }
        </section>

        <section class="card mb-3 writing-panel ${mobileActiveTab === 'outline' ? 'is-mobile-active' : ''}" data-wt-panel="outline" aria-labelledby="refOutlineTitle">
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

        <section class="card writing-panel ${mobileActiveTab === 'editor' ? 'is-mobile-active' : ''}" data-wt-panel="editor" aria-labelledby="essayComposerTitle">
          <div class="flex-between mb-2">
            <h3 id="essayComposerTitle" class="card__title">Khung soạn thảo &amp; Phòng thi bấm giờ THPT</h3>
            <span id="wordCounterBadge" class="badge ${wordsNow >= task.minWords ? 'badge--success' : 'badge--warning'}">
              ${wordsNow} / ${task.minWords} từ
            </span>
          </div>

          <div class="exam-timer-bar" role="region" aria-label="Đồng hồ bấm giờ luyện viết phòng thi">
            <div class="flex-gap">
              <span class="text-sm" style="font-weight:700;">Phòng thi thử:</span>
              <span id="examClockDisplay" class="exam-timer-clock">${formatClock(examRemainingSec)}</span>
              <select id="examPresetSel" class="util-select" aria-label="Chọn chế độ thời gian thi">
                <option value="20">Đoạn 200 chữ (20 phút)</option>
                <option value="60" selected>Bài 600 chữ (60 phút)</option>
                <option value="120">Đề thi THPT (120 phút)</option>
              </select>
            </div>
            <div class="flex-gap">
              <button type="button" id="btnExamTimerToggle" class="btn btn--sm btn--primary">${examRunning ? '⏸ Tạm dừng' : '▶ Bắt đầu bấm giờ'}</button>
              <button type="button" id="btnExamTimerReset" class="btn btn--sm">↻ Đặt lại</button>
            </div>
          </div>

          <div class="writing-metrics-strip" id="writingMetricsStrip">
            <div class="writing-metric-pill"><strong id="wmWords">${wordsNow}</strong><span>Số từ hiện tại</span></div>
            <div class="writing-metric-pill"><strong id="wmParas">${currentText.trim() ? currentText.trim().split(/\n\s*\n/).filter(Boolean).length : 0}</strong><span>Số đoạn văn</span></div>
            <div class="writing-metric-pill"><strong id="wmSents">${currentText.trim() ? currentText.trim().split(/[.!?…]+/).filter((s) => s.trim().length > 2).length : 0}</strong><span>Số câu văn</span></div>
            <div class="writing-metric-pill"><strong id="wmPct">${wordPct}%</strong><span>Mục tiêu (${task.minWords} từ)</span></div>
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
                  <button type="button" id="btnCoachCheck" class="btn btn--secondary">${window.VF.icon('search')} Tự rà soát bài viết</button>
                  <button type="submit" id="btnSubmitEssay" class="btn btn--primary">
                    ${sub && sub.status === 'revision' ? 'Nộp lại bài đã sửa' : 'Nộp bài cho Giáo viên'}
                  </button>
                </div>
                <span class="text-sm text-muted">Cần đạt ít nhất <strong>${task.minWords} từ</strong> khi nộp chính thức.</span>
              </div>
            `
            }
          </form>

          <div id="writingCoachHost"></div>
        </section>

        <div id="writingAssistantHost" class="writing-panel ${mobileActiveTab === 'outline' ? 'is-mobile-active' : ''}" data-wt-panel="outline"></div>
      `;

      // Xử lý chuyển 4 tab gọn trên điện thoại (giữ nguyên nội dung đang gõ trong textarea)
      function setMobileTab(nextTab) {
        mobileActiveTab = nextTab;
        editorHost.querySelectorAll('[data-wt-tab]').forEach((btn) => {
          const on = btn.dataset.wtTab === nextTab;
          btn.classList.toggle('is-active', on);
          btn.setAttribute('aria-selected', String(on));
        });
        editorHost.querySelectorAll('[data-wt-panel]').forEach((panel) => {
          panel.classList.toggle('is-mobile-active', panel.dataset.wtPanel === nextTab);
        });
      }

      editorHost.querySelectorAll('[data-wt-tab]').forEach((btn) => {
        btn.addEventListener('click', () => setMobileTab(btn.dataset.wtTab));
      });

      const mobileTaskSel = document.getElementById('wtMobileTaskSel');
      if (mobileTaskSel) {
        mobileTaskSel.addEventListener('change', () => {
          selectedTaskId = Number(mobileTaskSel.value);
          window.history.replaceState({}, '', `${window.VF.url('student-writing.html')}?taskId=${selectedTaskId}`);
          renderTaskList();
          renderEditor();
        });
      }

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
        const val = textarea.value;
        const count = window.VF.countWords(val);
        const pct = Math.min(100, Math.round((count / (task.minWords || 150)) * 100));
        const paras = val.trim() ? val.trim().split(/\n\s*\n/).filter(Boolean).length : 0;
        const sents = val.trim() ? val.trim().split(/[.!?…]+/).filter((s) => s.trim().length > 2).length : 0;
        badge.textContent = `${count} / ${task.minWords} từ`;
        badge.className = `badge ${count >= task.minWords ? 'badge--success' : 'badge--warning'}`;
        bar.style.width = `${pct}%`;
        bar.style.background = count >= task.minWords ? 'var(--color-success)' : 'var(--color-primary)';
        const elW = document.getElementById('wmWords');
        const elP = document.getElementById('wmParas');
        const elS = document.getElementById('wmSents');
        const elPct = document.getElementById('wmPct');
        if (elW) elW.textContent = String(count);
        if (elP) elP.textContent = String(paras);
        if (elS) elS.textContent = String(sents);
        if (elPct) elPct.textContent = `${pct}%`;
      }
      if (textarea) textarea.addEventListener('input', updateWordCounter);

      // Đồng hồ bấm giờ phòng thi THPT
      if (examTimerId) {
        window.clearInterval(examTimerId);
        examTimerId = null;
      }
      const clockEl = document.getElementById('examClockDisplay');
      const presetSel = document.getElementById('examPresetSel');
      const toggleTimerBtn = document.getElementById('btnExamTimerToggle');
      const resetTimerBtn = document.getElementById('btnExamTimerReset');

      function syncClockDom() {
        if (!clockEl) return;
        clockEl.textContent = formatClock(examRemainingSec);
        clockEl.classList.toggle('is-urgent', examRemainingSec <= 300);
        if (toggleTimerBtn) {
          toggleTimerBtn.textContent = examRunning ? '⏸ Tạm dừng' : '▶ Bắt đầu bấm giờ';
        }
      }

      function startTimerLoop() {
        if (examTimerId) window.clearInterval(examTimerId);
        examTimerId = window.setInterval(() => {
          if (!examRunning) return;
          if (examRemainingSec > 0) {
            examRemainingSec -= 1;
            syncClockDom();
          } else {
            examRunning = false;
            window.clearInterval(examTimerId);
            examTimerId = null;
            syncClockDom();
            window.VF.toast('Hết thời gian làm bài! Hãy rà soát nhanh và nộp bài.', 'error');
          }
        }, 1000);
      }

      if (examRunning) startTimerLoop();
      syncClockDom();

      if (presetSel) {
        presetSel.addEventListener('change', () => {
          examRunning = false;
          if (examTimerId) {
            window.clearInterval(examTimerId);
            examTimerId = null;
          }
          examRemainingSec = Number(presetSel.value) * 60;
          syncClockDom();
        });
      }

      if (toggleTimerBtn) {
        toggleTimerBtn.addEventListener('click', () => {
          examRunning = !examRunning;
          if (examRunning) startTimerLoop();
          else if (examTimerId) {
            window.clearInterval(examTimerId);
            examTimerId = null;
          }
          syncClockDom();
        });
      }

      if (resetTimerBtn && presetSel) {
        resetTimerBtn.addEventListener('click', () => {
          examRunning = false;
          if (examTimerId) {
            window.clearInterval(examTimerId);
            examTimerId = null;
          }
          examRemainingSec = Number(presetSel.value) * 60;
          syncClockDom();
        });
      }

      // Công cụ Tự rà soát bài viết trước khi nộp (Writing Coach cục bộ 100%)
      const coachBtn = document.getElementById('btnCoachCheck');
      const coachHost = document.getElementById('writingCoachHost');
      if (coachBtn && coachHost && window.VFToolkit) {
        coachBtn.addEventListener('click', () => {
          const rep = window.VFToolkit.analyzeEssay(textarea.value, task.minWords);
          coachHost.innerHTML = `
            <div class="coach-report" role="status">
              <div class="flex-between mb-2">
                <strong>${window.VF.icon('search')} Báo cáo Tự rà soát bài viết (Writing Coach)</strong>
                <span class="badge ${rep.readinessPct >= 75 ? 'badge--success' : 'badge--warning'}">Mức độ sẵn sàng: ${rep.readinessPct}%</span>
              </div>
              <ul class="coach-check-list">
                ${rep.checks
                  .map(
                    (c) =>
                      `<li><span style="color:${c.ok ? 'var(--color-olive-text)' : 'var(--color-warning)'};">${window.VF.icon(c.ok ? 'check' : 'alert')}</span><span>${window.VF.escapeHtml(c.text)}</span></li>`
                  )
                  .join('')}
              </ul>
              ${
                rep.repeated.length
                  ? `<p class="text-sm text-muted mt-2" style="margin-bottom:0;"><strong>Từ lặp dày cần đa dạng hóa:</strong> ${rep.repeated.map(([w, n]) => `“${window.VF.escapeHtml(w)}” (${n} lần)`).join(', ')}.</p>`
                  : ''
              }
              ${
                rep.foundUpgrades.length
                  ? `<div class="text-sm mt-2"><strong>${window.VF.icon('spark')} Gợi ý nâng cấp từ vựng văn chương:</strong> ${rep.foundUpgrades.map((u) => `<em>“${window.VF.escapeHtml(u.weak)}”</em> → <strong>${window.VF.escapeHtml(u.better)}</strong>`).join(' · ')}</div>`
                  : ''
              }
            </div>
          `;
          window.VF.toast(`Đã rà soát nhanh bài viết (${rep.readinessPct}% tiêu chí đạt)!`, 'info');
        });
      }

      // Trợ lý Chèn 1 chạm Lý luận, Dẫn chứng NLXH, Mở/Kết bài & Sổ tay
      const waHost = document.getElementById('writingAssistantHost');
      if (waHost && window.VFToolkit) {
        window.VFToolkit.renderWritingAssistant(waHost, (snippet) => {
          if (!textarea || isReadOnly) {
            window.VFToolkit.copyText(snippet, 'Bài đang ở chế độ chỉ đọc — đã sao chép vào bộ nhớ tạm!');
            return;
          }
          const start = textarea.selectionStart ?? textarea.value.length;
          const end = textarea.selectionEnd ?? textarea.value.length;
          const before = textarea.value.slice(0, start);
          const after = textarea.value.slice(end);
          const sep = before && !before.endsWith('\n') && !before.endsWith(' ') ? '\n\n' : '';
          textarea.value = before + sep + snippet + after;
          textarea.focus();
          updateWordCounter();
          window.VF.toast('Đã chèn trực tiếp vào khung soạn thảo bài viết!', 'success');
        });
      }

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
          setMobileTab('editor');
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
          if (window.VFToolkit && work) {
            window.VFToolkit.markWorkStep(work.id, 'write', true, {
              title: work.title,
              author: work.author,
            });
          }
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
