/* Tra cứu khi vấn đáp · Tìm theo tên hàm trong docs/bao-ve.md
   loadAll → renderEditor → saveOrSubmit → renderSelfAssessmentWorkspace */
/* ==========================================================================
   VĂNFLOW — KHÔNG GIAN LUYỆN VIẾT 3 CỘT (BƯỚC 6) & TỰ ĐÁNH GIÁ (BƯỚC 7)
   (js/modules/student-writing.js -> pages/student-writing.html)
   Phụ trách chính: Đỗ Hoành Quang Huy (Luyện viết tích hợp học liệu Bước 1–5 + Rubric 8 tiêu chí)
   ========================================================================== */

(function (window, document) {
  'use strict';

  document.addEventListener('DOMContentLoaded', async () => {
    const user = await window.VF.initRoleLayout({
      pageKey: 'student-writing',
      allowedRoles: ['student'],
      title: 'Luyện viết Nghị luận & Tự đánh giá',
      subtitle: 'Tận dụng trực tiếp học liệu Phân tích & Dàn ý để soạn thảo, nộp bài chấm điểm và hoàn thành Tự đánh giá 8 tiêu chí.',
    });
    if (!user) return;

    const listHost = document.getElementById('writingTasksList');
    const editorHost = document.getElementById('writingEditorHost');
    const rightRefHost = document.getElementById('writingRightRefHost');
    const selfReviewHost = document.getElementById('writingSelfReviewHost');
    const stage6Panel = document.getElementById('wtStage6Panel');
    const stage7Panel = document.getElementById('wtStage7Panel');
    const statusFilter = document.getElementById('wtStatusFilter');

    const params = new URLSearchParams(window.location.search);
    let selectedTaskId = Number(params.get('taskId')) || null;
    let paramWorkId = Number(params.get('workId')) || null;
    let requested = params.has('workId') || params.has('taskId') || params.has('outlineId');
    let persistEssay = null;
    window.addEventListener('pagehide', () => persistEssay?.());
    const preselectedOutlineId = Number(params.get('outlineId')) || null;
    let activeStageMode =
      params.get('step') === 'self-review' || params.get('step') === 'selfReview' || params.get('tab') === 'selfReview'
        ? 'selfReview'
        : 'write';

    let tasks = [];
    let works = [];
    let mySubs = [];
    let mySubsNormalized = null;
    let myOutlines = [];
    let myQuizzes = [];

    const examPresets =
      window.VF.EXAM_CONFIG && Array.isArray(window.VF.EXAM_CONFIG.timerPresets) && window.VF.EXAM_CONFIG.timerPresets.length
        ? window.VF.EXAM_CONFIG.timerPresets
        : [
            { minutes: 20, label: 'Đoạn ~200 chữ (20 phút)' },
            { minutes: 60, label: 'Bài ~600 chữ (60 phút)' },
            { minutes: 120, label: 'Đề thi THPT (120 phút)' },
          ];
    let examPresetMin = 60;
    let examTimerId = null;
    let examDeadlineMs = null; // Mốc hết giờ thực tế (Date.now() + ms) chống trôi giờ khi chuyển tab
    let examRemainingSec = examPresetMin * 60;
    let examRunning = false;
    let mobileActiveTab = 'editor'; // 'prompt' | 'outline' | 'editor' | 'feedback'
    let essayAutosaveTimer = null;

    function formatClock(sec) {
      const s = Math.max(0, Math.floor(sec));
      const mm = String(Math.floor(s / 60)).padStart(2, '0');
      const ss = String(s % 60).padStart(2, '0');
      return `${mm}:${ss}`;
    }

    function syncExamClockDom() {
      const clockEl = document.getElementById('examClockDisplay');
      const toggleTimerBtn = document.getElementById('btnExamTimerToggle');
      if (clockEl) {
        clockEl.textContent = formatClock(examRemainingSec);
        clockEl.classList.toggle('is-urgent', examRemainingSec <= 300);
      }
      if (toggleTimerBtn) {
        toggleTimerBtn.textContent = examRunning ? '⏸ Tạm dừng' : '▶ Bắt đầu bấm giờ';
      }
    }

    function stopExamTimer() {
      examRunning = false;
      examDeadlineMs = null;
      if (examTimerId) {
        window.clearInterval(examTimerId);
        examTimerId = null;
      }
    }

    function recalcExamTimer() {
      if (!examRunning || examDeadlineMs === null) return;
      const msLeft = examDeadlineMs - Date.now();
      examRemainingSec = Math.max(0, Math.ceil(msLeft / 1000));
      syncExamClockDom();
      if (msLeft <= 0) {
        stopExamTimer();
        examRemainingSec = 0;
        syncExamClockDom();
        window.VF.toast('Hết thời gian làm bài! Hãy rà soát nhanh và nộp bài.', 'error');
      }
    }

    function startExamTimer() {
      if (examRemainingSec <= 0) examRemainingSec = examPresetMin * 60;
      if (examTimerId) {
        window.clearInterval(examTimerId);
        examTimerId = null;
      }
      examRunning = true;
      examDeadlineMs = Date.now() + examRemainingSec * 1000;
      syncExamClockDom();
      examTimerId = window.setInterval(recalcExamTimer, 250);
    }

    function pauseExamTimer() {
      if (examRunning && examDeadlineMs !== null) {
        examRemainingSec = Math.max(0, Math.ceil((examDeadlineMs - Date.now()) / 1000));
      }
      stopExamTimer();
      syncExamClockDom();
    }

    function resetExamTimer(minutes = examPresetMin) {
      stopExamTimer();
      examPresetMin = Number(minutes) || 60;
      examRemainingSec = examPresetMin * 60;
      syncExamClockDom();
    }

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') recalcExamTimer();
    });
    window.addEventListener('focus', () => recalcExamTimer());

    function getEssayAutosaveKey(taskId) {
      return `vanflow_essay_autosave_v1_${user.id}_${taskId}`;
    }

    function readEssayAutosave(taskId) {
      return window.VF.readEssayDraft(user.id, taskId);
    }

    function writeEssayAutosave(taskId, content) {
      try {
        const savedAt = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
        localStorage.setItem(getEssayAutosaveKey(taskId), JSON.stringify({ content, savedAt }));
        return savedAt;
      } catch (_) {
        return '';
      }
    }

    function clearEssayAutosave(taskId) {
      if (essayAutosaveTimer) {
        window.clearTimeout(essayAutosaveTimer);
        essayAutosaveTimer = null;
      }
      try {
        localStorage.removeItem(getEssayAutosaveKey(taskId));
      } catch (_) {}
    }

    // Một liên kết cụ thể không được tự chuyển sang đề của tác phẩm khác.
    function getCurrentTask() {
      return tasks.find(t => Number(t.id) === selectedTaskId) || null;
    }

    function getCurrentWork() {
      const id = getCurrentTask()?.workId || paramWorkId;
      return works.find(w => Number(w.id) === Number(id)) || null;
    }

    function chooseTask(id) {
      persistEssay?.();
      persistEssay = null;
      if (essayAutosaveTimer) window.clearTimeout(essayAutosaveTimer);
      document.querySelector('.writing-tasks-aside').open = false;
      selectedTaskId = Number(id);
      paramWorkId = Number(getCurrentTask().workId);
      requested = true;
      mobileActiveTab = 'editor';
      renderTaskList();
      renderEditor();
      syncStageTabs('write');
      document.getElementById('essayContent')?.focus({ preventScroll: true });
    }

    function renderMissingTask(container) {
      const w = getCurrentWork();
      window.VF.renderEmpty(container,
        w ? 'Chưa có đề phù hợp cho “' + w.title + '”' : 'Không tìm thấy đề hoặc tác phẩm',
        'Hãy chọn một đề khác hoặc trở về dàn ý. Tiến độ của bạn vẫn được giữ nguyên.',
        'Trở về dàn ý', () => {
          window.location.href = window.VF.url('student-outline.html') + (w ? '?workId=' + w.id : '');
        });
      if (!tasks.length) return;
      const select = document.createElement('select');
      select.className = 'form-control';
      select.setAttribute('aria-label', 'Chọn một đề viết khác');
      select.add(new Option('Chọn đề khác…', ''));
      tasks.forEach(t => select.add(new Option(t.title, t.id)));
      select.onchange = () => { if (select.value) chooseTask(select.value); };
      container.append(select);
    }

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !e.defaultPrevented && !document.querySelector('dialog[open], .sidebar.is-open, #vfChatPanel.is-open')) {
        document.querySelector('#wtFocus[aria-pressed="true"]')?.click();
      }
    });

    function syncStageTabs(nextMode = activeStageMode) {
      const returningToWrite = activeStageMode === 'selfReview' && nextMode === 'write';
      activeStageMode = nextMode === 'selfReview' ? 'selfReview' : 'write';
      document.querySelectorAll('[data-wt-stage]').forEach((btn) => {
        const on = btn.dataset.wtStage === activeStageMode;
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-selected', String(on));
        btn.setAttribute('tabindex', on ? '0' : '-1');
      });
      if (activeStageMode === 'selfReview') {
        const focusButton = document.getElementById('wtFocus');
        if (focusButton) {
          focusButton.setAttribute('aria-pressed', 'false');
          focusButton.textContent = 'Tập trung';
        }
      }
      if (stage6Panel) stage6Panel.hidden = activeStageMode !== 'write';
      if (stage7Panel) stage7Panel.hidden = activeStageMode !== 'selfReview';
      if (returningToWrite && mobileActiveTab !== 'editor') document.getElementById('wtTab-editor')?.click();

      const w = getCurrentWork();
      if (w && selectedTaskId) {
        const qs = new URLSearchParams();
        if (selectedTaskId) qs.set('taskId', String(selectedTaskId));
        qs.set('workId', String(w.id));
        if (activeStageMode === 'selfReview') qs.set('step', 'self-review');
        try {
          window.history.replaceState({}, '', `${window.VF.url('student-writing.html')}?${qs.toString()}`);
        } catch (_) {}
      }
      refreshStudyPath();
      if (activeStageMode === 'selfReview') {
        renderSelfAssessmentWorkspace();
      }
      const stageTabs = document.getElementById('wtStageTabs');
      if (stageTabs.getBoundingClientRect().bottom < 72) {
        stageTabs.scrollIntoView({block: 'start'});
        stageTabs.querySelector('[aria-selected="true"]')?.focus({preventScroll: true});
      }
    }

    function refreshStudyPath() {
      const spHost = document.getElementById('writingStudyPathHost');
      const work = getCurrentWork();
      if (!spHost || !work || !window.VFToolkit || !getCurrentTask()) return;
      window.VFToolkit.recordStudyActivity({
        workId: work.id,
        title: work.title,
        author: work.author,
        stepKey: activeStageMode === 'selfReview' ? 'selfReview' : 'write',
      });
      window.VFToolkit.renderWorkStudyPath(spHost, work, {
        activeStep: activeStageMode === 'selfReview' ? 'selfReview' : 'write',
        isStudent: true,
        writingContext: { taskId: getCurrentTask().id, submission: mySubsNormalized?.getLatest(getCurrentTask().id, user.id) },
        inPageSteps: ['write', 'selfReview'],
        onSelectInPageStep: (stepKey) => syncStageTabs(stepKey),
      });
    }

    document.querySelectorAll('[data-wt-stage]').forEach((btn) => {
      btn.addEventListener('click', () => syncStageTabs(btn.dataset.wtStage));
    });
    window.VF.enhanceTablist(document.getElementById('wtStageTabs'));

    async function loadAll() {
      window.VF.renderLoading(editorHost, 'Đang tải danh sách đề viết, học liệu phân tích và bài làm của bạn...');
      try {
        const [taskList, workList, subList, olList, quizList] = await Promise.all([
          window.VF.api.getAll('writingTasks', { delay: 70 }),
          window.VF.api.getAll('works', { ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('essaySubmissions', { delay: 70 }),
          window.VF.api.getAll('studentOutlines', { ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('quizResults', { ignoreDemoState: true, delay: 0 }),
        ]);

        tasks = taskList.filter(t => window.VF.isAssignedTask(t, user));
        works = workList;
        mySubs = subList
          .filter((s) => Number(s.studentId) === Number(user.id))
          .sort(window.VF.submissions.compareDesc);
        mySubsNormalized = window.VF.submissions.normalize(mySubs, { includeDrafts: true });
        myOutlines = olList.filter((o) => Number(o.studentId) === Number(user.id));
        myQuizzes = quizList.filter((q) => Number(q.studentId) === Number(user.id));

        if (window.VFToolkit && typeof window.VFToolkit.syncDerivedProgress === 'function') {
          window.VFToolkit.syncDerivedProgress({
            outlines: myOutlines,
            quizResults: myQuizzes,
            submissions: mySubs,
            tasks,
          });
        }

        const outline = myOutlines.find(o => Number(o.id) === preselectedOutlineId);
        if (!paramWorkId && outline) paramWorkId = Number(outline.workId);
        const invalidLink = (params.has('workId') && !paramWorkId) ||
          (params.has('taskId') && !selectedTaskId) || (params.has('outlineId') && !outline && !selectedTaskId);
        if (!invalidLink && !selectedTaskId) {
          const matches = tasks.filter(t => !requested || Number(t.workId) === paramWorkId);
          const chosen = matches.find(t => mySubsNormalized.getLatest(t.id, user.id)?.status === 'revision')
            || matches.find(t => t.status === 'open') || matches[0];
          selectedTaskId = chosen ? Number(chosen.id) : null;
        }
        if (invalidLink || !getCurrentTask() || (paramWorkId && Number(getCurrentTask().workId) !== paramWorkId) || !getCurrentWork()) {
          selectedTaskId = null;
          renderTaskList();
          if (rightRefHost) rightRefHost.innerHTML = '';
          document.getElementById('writingStudyPathHost').innerHTML = '';
          renderMissingTask(editorHost);
          syncStageTabs(activeStageMode);
          return;
        }

        delete selfReviewHost.dataset.draft;
        renderTaskList();
        renderEditor();
        syncStageTabs(activeStageMode);
      } catch (err) {
        listHost.innerHTML = '';
        if (rightRefHost) rightRefHost.innerHTML = '';
        window.VF.renderError(editorHost, err.message, loadAll);
      }
    }

    function renderTaskList() {
      const workMap = new Map(works.map((w) => [Number(w.id), w]));
      const filterVal = statusFilter ? statusFilter.value : 'all';
      const visible = filterVal === 'all' ? tasks : tasks.filter((t) => t.status === filterVal);

      if (!visible.length) {
        window.VF.renderEmpty(listHost, 'Không có đề phù hợp', 'Thử chọn trạng thái khác để xem toàn bộ đề viết.');
        return;
      }

      listHost.innerHTML = visible
        .map((t) => {
          const w = workMap.get(Number(t.workId));
          const sub = mySubsNormalized ? mySubsNormalized.getLatest(t.id, user.id) : null;
          const attempts = mySubsNormalized ? mySubsNormalized.getAttempts(t.id, user.id) : [];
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
              <div class="flex-between mb-1">
                <strong style="font-size:0.9rem;">${window.VF.escapeHtml(t.title)}</strong>
                ${window.VF.statusBadge(t.status)}
              </div>
              <div class="text-sm text-muted mb-1">
                ${window.VF.escapeHtml(w ? w.title : 'Ngữ văn')} · Hạn: ${window.VF.formatDate(t.dueDate)} · ≥${t.minWords} từ
              </div>
              <div class="flex-between">
                <span class="flex-gap">
                  ${sub ? window.VF.submissions.badges(sub, t) : '<span class="badge badge--neutral">Chưa làm</span>'}
                  ${attempts.length > 1 ? `<span class="badge badge--neutral">${attempts.length} lần</span>` : ''}
                </span>
                ${sub && typeof sub.score === 'number' ? `<strong style="color:var(--color-primary);">${sub.score.toFixed(2)} đ</strong>` : ''}
              </div>
            </article>
          `;
        })
        .join('');

      listHost.querySelectorAll('[data-select-task]').forEach((card) => {
        const pick = () => chooseTask(card.dataset.selectTask);
        card.addEventListener('click', pick);
        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            pick();
          }
        });
      });
    }

    /** Chèn văn bản tại con trỏ vào khung viết mà KHÔNG tự ghi đè bài viết của học sinh */
    function insertSnippetIntoEditor(snippet, isReadOnly, updateCounterFn) {
      const textarea = document.getElementById('essayContent');
      if (!textarea || isReadOnly) {
        if (window.VFToolkit) {
          window.VFToolkit.copyText(snippet, 'Bài đang ở chế độ chỉ đọc — đã sao chép vào bộ nhớ tạm!');
        }
        return;
      }
      const start = textarea.selectionStart ?? textarea.value.length;
      const end = textarea.selectionEnd ?? textarea.value.length;
      const before = textarea.value.slice(0, start);
      const after = textarea.value.slice(end);
      const sep = before && !before.endsWith('\n') && !before.endsWith(' ') ? '\n\n' : '';
      textarea.value = before + sep + snippet + after;
      textarea.focus();
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
      window.VF.toast('Đã chèn học liệu vào vị trí con trỏ (giữ nguyên bài viết của bạn)!', 'success');
    }

    function renderEditor() {
      const task = getCurrentTask();
      if (!task) return;

      const work = works.find((w) => Number(w.id) === Number(task.workId));
      const sub = mySubsNormalized ? mySubsNormalized.getLatest(task.id, user.id) : null;
      const taskAttempts = mySubsNormalized ? mySubsNormalized.getAttempts(task.id, user.id) : [];

      const relatedOutlines = myOutlines.filter((o) => Number(o.workId) === Number(task.workId));
      const defaultOl =
        relatedOutlines.find((o) => Number(o.id) === preselectedOutlineId) || relatedOutlines[0] || null;

      // Gom học liệu Bước 1–3 cho tác phẩm hiện tại (hiển thị trong cột phải & tab Dàn ý trên mobile)
      const analysisArtifacts =
        work && window.VFToolkit ? window.VFToolkit.getWorkArtifacts(work.id, { artifactType: 'analysis_worksheet' }) : [];
      const savedQuotations =
        work && window.VFToolkit ? window.VFToolkit.getWorkArtifacts(work.id, { artifactType: 'quotation' }) : [];
      const personalNotes =
        work && window.VFToolkit
          ? window.VFToolkit.loadState().bookmarks.filter((b) => b && b.id && b.id.startsWith(`pnote-${work.id}-`))
          : [];

      const isReadOnly =
        (task.status === 'closed' && (!sub || sub.status !== 'revision')) ||
        (sub && sub.status === 'graded');
      const hasRubricFeedback = !!(
        sub &&
        (sub.status === 'graded' || sub.status === 'revision' || sub.status === 'late') &&
        typeof sub.score === 'number'
      );
      const savedLocalDraft = !isReadOnly ? readEssayAutosave(task.id) : null;
      const resumeDraft = params.get('resume') === '1' && Number(params.get('taskId')) === Number(task.id);
      const currentText = (sub?.status === 'revision' || resumeDraft) && savedLocalDraft?.content.trim()
        ? savedLocalDraft.content : sub?.content || '';
      const hasRecoverableDraft = Boolean(
        savedLocalDraft && savedLocalDraft.content.trim() && savedLocalDraft.content.trim() !== currentText.trim()
      );
      const wordsNow = window.VF.countWords(currentText);
      const wordPct = Math.min(100, Math.round((wordsNow / (task.minWords || 150)) * 100));

      editorHost.innerHTML = `
        <!-- Thanh chọn đề nhanh & 4 tab gọn trên điện thoại -->
        <div class="writing-mobile-bar">
          <div class="writing-mobile-picker">
            <label class="sr-only" for="wtMobileTaskSel">Chọn nhanh đề viết nghị luận</label>
            <select id="wtMobileTaskSel" class="form-control">
              ${tasks
                .map((t) => {
                  const s = mySubsNormalized ? mySubsNormalized.getLatest(t.id, user.id) : null;
                  const tag = s && typeof s.score === 'number' ? ` (${s.score.toFixed(1)}đ)` : s ? '' : ' · Mới';
                  return `<option value="${t.id}" ${Number(t.id) === Number(task.id) ? 'selected' : ''}>${window.VF.escapeHtml(t.title)}${tag}</option>`;
                })
                .join('')}
            </select>
          </div>
          <div class="tabs writing-mobile-tabs" role="tablist" aria-label="Chuyển nhanh vùng làm bài trên điện thoại">
            <button type="button" id="wtTab-prompt" class="tab-btn ${mobileActiveTab === 'prompt' ? 'is-active' : ''}" role="tab" aria-selected="${mobileActiveTab === 'prompt'}" aria-controls="wtPanel-prompt" tabindex="${mobileActiveTab === 'prompt' ? '0' : '-1'}" data-wt-tab="prompt">Đề bài</button>
            <button type="button" id="wtTab-outline" class="tab-btn ${mobileActiveTab === 'outline' ? 'is-active' : ''}" role="tab" aria-selected="${mobileActiveTab === 'outline'}" aria-controls="wtPanel-outline" tabindex="${mobileActiveTab === 'outline' ? '0' : '-1'}" data-wt-tab="outline">Học liệu</button>
            <button type="button" id="wtTab-editor" class="tab-btn ${mobileActiveTab === 'editor' ? 'is-active' : ''}" role="tab" aria-selected="${mobileActiveTab === 'editor'}" aria-controls="wtPanel-editor" tabindex="${mobileActiveTab === 'editor' ? '0' : '-1'}" data-wt-tab="editor">Viết bài</button>
            <button type="button" id="wtTab-feedback" class="tab-btn ${mobileActiveTab === 'feedback' ? 'is-active' : ''}" role="tab" aria-selected="${mobileActiveTab === 'feedback'}" aria-controls="wtPanel-feedback" tabindex="${mobileActiveTab === 'feedback' ? '0' : '-1'}" data-wt-tab="feedback">
              Phản hồi${hasRubricFeedback ? ' •' : ''}
            </button>
          </div>
        </div>

        ${
          sub && sub.status === 'revision'
            ? `
          <div class="card mb-3" role="alert" style="border-left:5px solid var(--color-danger); background:var(--color-danger-bg);">
            <div class="flex-between" style="flex-wrap:wrap; gap:8px;">
              <div>
                <strong style="color:var(--color-danger);">Giáo viên yêu cầu chỉnh sửa và nộp lại bài viết này!</strong>
                <p class="text-sm" style="margin:4px 0 0; color:var(--color-danger);">
                  ${window.VF.escapeHtml(sub.teacherComment || 'Hãy đọc nhận xét Rubric bên dưới, bổ sung dẫn chứng/lập luận và bấm "Nộp lại bài đã sửa".')}
                </p>
              </div>
              <button type="button" id="btnFocusRevisionEditor" class="btn btn--primary btn--sm">Vào sửa bài ngay ↓</button>
            </div>
          </div>
        `
            : ''
        }

        <div id="wtPanel-prompt" role="tabpanel" aria-labelledby="wtTab-prompt" class="card card--heritage mb-3 writing-panel ${mobileActiveTab === 'prompt' ? 'is-mobile-active' : ''}" data-wt-panel="prompt">
          <div class="flex-between mb-2" style="flex-wrap:wrap; gap:8px;">
            <div class="flex-gap">
              ${window.VF.statusBadge(task.status)}
              ${sub ? window.VF.submissions.badges(sub, task) : '<span class="badge badge--neutral">Chưa nộp bài</span>'}
              ${taskAttempts.length > 1 ? `<span class="badge badge--neutral">Bản mới nhất · Lần #${taskAttempts.length}</span>` : ''}
            </div>
            <span class="text-sm text-muted">Hạn nộp: <strong>${window.VF.formatDate(task.dueDate)}</strong></span>
          </div>
          <h2 style="font-size:1.38rem; margin-bottom:6px;">${window.VF.escapeHtml(task.title)}</h2>
          <p style="margin:0 0 10px;"><strong>Đề bài:</strong> ${window.VF.escapeHtml(task.prompt)}</p>
          <div class="flex-between" style="flex-wrap:wrap; gap:8px;">
            <div class="flex-gap text-sm text-muted">
              <span>Tác phẩm: <strong>${window.VF.escapeHtml(work ? work.title : 'Ngữ văn')}</strong></span>
              <span>· Tối thiểu: <strong>${task.minWords} từ</strong></span>
              ${(task.rubric || [])
                .map((r) => `<span class="badge badge--neutral">${window.VF.escapeHtml(r.name)} (${r.max}đ)</span>`)
                .join('')}
            </div>
            ${
              work
                ? `<a class="text-sm" href="${window.VF.url('student-work-view.html')}?workId=${work.id}&amp;tab=analysis">${window.VF.icon('book')} Xem tác phẩm &amp; Phân tích ↗</a>`
                : ''
            }
          </div>
        </div>

        <section id="wtPanel-editor" role="tabpanel" aria-labelledby="wtTab-editor" class="card mb-3 writing-panel ${mobileActiveTab === 'editor' ? 'is-mobile-active' : ''}" data-wt-panel="editor">
          <div class="flex-between mb-2" style="flex-wrap:wrap; gap:8px;">
            <h3 id="essayComposerTitle" class="card__title">Viết bài · ${window.VF.escapeHtml(work.title)}</h3>
            <div class="flex-gap">
              ${!isReadOnly ? '<span id="essayAutosaveBadge" class="vf-autosave-pill">Tự lưu nháp cục bộ</span>' : ''}
              <button type="button" id="wtFocus" class="btn btn--sm" aria-pressed="false">Tập trung</button>
              <span id="wordCounterBadge" class="badge ${wordsNow >= task.minWords ? 'badge--success' : 'badge--warning'}">
                ${wordsNow} / ${task.minWords} từ
              </span>
            </div>
          </div>

          ${
            hasRecoverableDraft
              ? `
            <div id="essayRecoverBanner" class="outline-item flex-between mb-2" style="background:var(--color-primary-soft); border-color:var(--color-primary);" role="status">
              <div class="text-sm">
                <strong>Tìm thấy bản nháp tự lưu cục bộ</strong> (${window.VF.countWords(savedLocalDraft.content)} từ · lúc ${window.VF.escapeHtml(savedLocalDraft.savedAt || 'gần đây')}).
              </div>
              <div class="flex-gap">
                <button type="button" id="btnRestoreEssayAuto" class="btn btn--primary btn--sm">Khôi phục</button>
                <button type="button" id="btnDismissEssayAuto" class="btn btn--sm">Bỏ qua</button>
              </div>
            </div>
          `
              : ''
          }

          <div class="exam-timer-bar" role="region" aria-label="Đồng hồ bấm giờ luyện viết phòng thi">
            <div class="flex-gap">
              <span class="text-sm" style="font-weight:700;">Bấm giờ tự luyện</span>
              <span id="examClockDisplay" class="exam-timer-clock">${formatClock(examRemainingSec)}</span>
              <select id="examPresetSel" class="util-select" aria-label="Chọn thời lượng tự luyện, không thay đổi số từ tối thiểu">
                ${examPresets
                  .map(
                    (p) =>
                      `<option value="${p.minutes}" ${Number(p.minutes) === Number(examPresetMin) ? 'selected' : ''}>${Number(p.minutes)} phút</option>`
                  )
                  .join('')}
              </select>
              <span class="text-sm">Đề yêu cầu ít nhất ${Number(task.minWords) || 150} từ</span>
            </div>
            <div class="flex-gap">
              <button type="button" id="btnExamTimerToggle" class="btn btn--sm btn--primary">${examRunning ? '⏸ Tạm dừng' : '▶ Bắt đầu bấm giờ'}</button>
              <button type="button" id="btnExamTimerReset" class="btn btn--sm">↻ Đặt lại</button>
            </div>
          </div>

          <details class="vf-fold vf-counts"><summary>Thống kê bài viết</summary>
          <div class="writing-metrics-strip" id="writingMetricsStrip">
            <div class="writing-metric-pill"><strong id="wmWords">${wordsNow}</strong><span>Số từ</span></div>
            <div class="writing-metric-pill"><strong id="wmParas">${currentText.trim() ? currentText.trim().split(/\n\s*\n/).filter(Boolean).length : 0}</strong><span>Đoạn văn</span></div>
            <div class="writing-metric-pill"><strong id="wmSents">${currentText.trim() ? currentText.trim().split(/[.!?…]+/).filter((s) => s.trim().length > 2).length : 0}</strong><span>Câu văn</span></div>
            <div class="writing-metric-pill"><strong id="wmPct">${wordPct}%</strong><span>Mục tiêu (${task.minWords} từ)</span></div>
          </div>

          </details>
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
                style="min-height:290px; font-family:var(--reading-font); font-size:1.02rem; line-height:1.8;"
                placeholder="Viết bài nghị luận văn học của bạn tại đây (đầy đủ Mở bài, các luận điểm Thân bài kèm dẫn chứng, và Kết bài)..."
                ${isReadOnly ? 'readonly' : ''}
              >${window.VF.escapeHtml(currentText)}</textarea>
            </div>

            ${
              isReadOnly
                ? `
              <div class="flex-between" style="flex-wrap:wrap; gap:8px;">
                <p class="text-sm text-muted" style="margin:0;">Bài viết này đã được chấm hoàn tất hoặc đề đã đóng nộp (chế độ chỉ đọc).</p>
                <button type="button" id="btnGoSelfReviewFromReadOnly" class="btn btn--primary btn--sm">Bước 7: Mở Tự đánh giá &amp; Đối chiếu GV →</button>
              </div>
            `
                : `
              <p class="text-sm text-muted mb-2"><strong>${window.VF.escapeHtml(work.title)}</strong> · ${window.VF.escapeHtml(task.title)}</p>
              <div class="flex-between" style="flex-wrap:wrap; gap:10px;">
                <div class="flex-gap">
                  <button type="button" id="btnSaveEssayDraft" class="btn">Lưu bản nháp</button>
                  <button type="button" id="btnCoachCheck" class="btn btn--secondary">${window.VF.icon('search')} Tự rà soát bài viết</button>
                  <button type="submit" id="btnSubmitEssay" class="btn btn--primary">
                    ${sub && sub.status === 'revision' ? 'Nộp lại bài đã sửa' : 'Nộp bài cho Giáo viên'}
                  </button>
                </div>
                <button type="button" id="btnGoSelfReview" class="btn btn--sm">Bước 7: Tự đánh giá →</button>
              </div>
            `
            }
          </form>

          <div id="writingCoachHost"></div>
        </section>

        <section
          id="wtPanel-feedback"
          role="tabpanel"
          aria-labelledby="wtTab-feedback"
          class="card mb-3 writing-panel ${mobileActiveTab === 'feedback' ? 'is-mobile-active' : ''} ${hasRubricFeedback ? '' : 'writing-panel--mobile-only-empty'}"
          data-wt-panel="feedback"
          style="${hasRubricFeedback ? `border-left:5px solid ${sub.status === 'revision' ? 'var(--color-danger)' : 'var(--color-success)'};` : ''}"
        >
          ${
            hasRubricFeedback
              ? `
            <div class="flex-between mb-2">
              <h3 id="rubricFeedbackTitle" class="card__title">Phản hồi chấm bài của Giáo viên (Rubric)</h3>
              <span style="font-family:var(--font-serif); font-size:1.55rem; font-weight:700; color:var(--color-primary);">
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
              ${sub && sub.status === 'submitted' ? 'Bài viết đã gửi tới Giáo viên và đang chờ chấm điểm theo Rubric.' : 'Chưa có điểm Rubric cho đề này. Sau khi nộp bài, hãy chuyển sang Bước 7 (Tự đánh giá) để tự đối chiếu 8 tiêu chí.'}
            </p>
          `
          }
        </section>

        <div id="wtPanel-outline" role="tabpanel" aria-labelledby="wtTab-outline" class="writing-panel writing-mobile-only-ref ${mobileActiveTab === 'outline' ? 'is-mobile-active' : ''}" data-wt-panel="outline"></div>
        <div id="writingAssistantHost"></div>
      `;

      // Dựng Cột phải (Desktop) & Nhân bản gọn cho tab "Học liệu" trên Mobile:
      // gồm (1) Danh mục kiểm tra trực tiếp + Trạng thái nộp, (2) Tham chiếu Dàn ý Bước 5, (3) Học liệu Phân tích & Trích dẫn Bước 1–3
      const rightPanelHtml = `
        <section class="card mb-3" aria-labelledby="wtChecklistHeading">
          <div class="flex-between mb-2">
            <h3 id="wtChecklistHeading" class="card__title" style="font-size:0.98rem;">Danh mục kiểm tra bài viết</h3>
            ${sub ? window.VF.submissions.badges(sub, task) : '<span class="badge badge--neutral">Chưa nộp</span>'}
          </div>
          <ul class="vf-writing-checklist" id="wtLiveChecklist">
            <li data-chk="words">Đủ dung lượng tối thiểu (${task.minWords} từ)</li>
            <li data-chk="paras">Tách rõ ≥ 3 đoạn (Mở – Thân – Kết)</li>
            <li data-chk="quotes">Có trích dẫn trực tiếp trong dấu ngoặc kép ("...")</li>
            <li data-chk="transitions">Sử dụng ≥ 2 từ nối lập luận mạch lạc</li>
          </ul>
        </section>

        <section class="card mb-3" aria-labelledby="refOutlineTitle">
          <div class="card__header" style="margin-bottom:8px;">
            <h3 id="refOutlineTitle" class="card__title" style="font-size:0.98rem;">Dàn ý Bước 5 tham chiếu</h3>
          </div>
          ${
            relatedOutlines.length
              ? `
            <div class="flex-gap mb-2">
              <label class="sr-only" for="refOutlineSel">Chọn dàn ý tham chiếu</label>
              <select id="refOutlineSel" class="form-control" style="flex:1; min-width:0; padding:6px 8px; font-size:0.84rem;">
                ${relatedOutlines
                  .map(
                    (o) =>
                      `<option value="${o.id}" ${defaultOl && o.id === defaultOl.id ? 'selected' : ''}>${window.VF.escapeHtml(o.title)}</option>`
                  )
                  .join('')}
              </select>
              <button type="button" id="btnInsertOutline" class="btn btn--primary btn--sm" ${isReadOnly ? 'disabled' : ''}>+ Chèn dàn ý</button>
            </div>
            <div id="refOutlinePreview" class="text-sm text-muted" style="max-height:200px; overflow-y:auto;"></div>
          `
              : `
            <p class="text-sm text-muted" style="margin:0 0 8px;">Chưa có dàn ý cá nhân cho tác phẩm này.</p>
            <a class="btn btn--sm" href="${window.VF.url('student-outline.html')}?workId=${task.workId}">+ Mở Bước 5: Lập dàn ý</a>
          `
          }
        </section>

        <section class="card" aria-labelledby="wtAnalysisNotesHeading">
          <div class="flex-between mb-2">
            <h3 id="wtAnalysisNotesHeading" class="card__title" style="font-size:0.98rem;">Học liệu Phân tích &amp; Dẫn chứng (${analysisArtifacts.length + savedQuotations.length + personalNotes.length})</h3>
            ${work ? `<a class="text-sm" href="${window.VF.url('student-work-view.html')}?workId=${work.id}&amp;tab=analysis">+ Thêm</a>` : ''}
          </div>
          ${
            analysisArtifacts.length || savedQuotations.length || personalNotes.length
              ? `
            <div style="display:grid; gap:8px; max-height:320px; overflow-y:auto; padding-right:2px;">
              ${analysisArtifacts
                .map((a) => {
                  const d = a.data || {};
                  const snippet = [d.mainIdea, d.evidence ? `“${d.evidence}”` : '', d.explanation].filter(Boolean).join(' — ');
                  return `
                    <div class="outline-item" style="margin:0; padding:9px 11px;">
                      <div class="text-sm" style="font-weight:700; margin-bottom:4px;">${window.VF.escapeHtml(d.mainIdea || a.title)}</div>
                      ${d.evidence ? `<div class="text-sm text-muted" style="font-style:italic; margin-bottom:6px;">“${window.VF.escapeHtml(d.evidence)}”</div>` : ''}
                      <button type="button" class="btn btn--sm" data-wt-insert-snippet="${window.VF.escapeHtml(snippet)}">+ Chèn vào bài</button>
                    </div>
                  `;
                })
                .join('')}
              ${savedQuotations
                .map(
                  (q) => `
                <div class="outline-item" style="margin:0; padding:9px 11px;">
                  <div class="text-sm" style="font-style:italic; margin-bottom:6px;">“${window.VF.escapeHtml(q.content)}”</div>
                  <button type="button" class="btn btn--sm" data-wt-insert-snippet="${window.VF.escapeHtml('“' + q.content + '”')}">+ Chèn trích dẫn</button>
                </div>
              `
                )
                .join('')}
              ${personalNotes
                .map(
                  (n) => `
                <div class="outline-item" style="margin:0; padding:9px 11px;">
                  <div class="text-sm" style="margin-bottom:6px;">${window.VF.escapeHtml(n.content)}</div>
                  <button type="button" class="btn btn--sm" data-wt-insert-snippet="${window.VF.escapeHtml(n.content)}">+ Chèn ghi chú</button>
                </div>
              `
                )
                .join('')}
            </div>
          `
              : '<p class="text-sm text-muted" style="margin:0;">Các phiếu phân tích ở Bước 3 và trích dẫn Bước 1 sẽ tự động xuất hiện tại đây để bạn chèn 1 chạm khi viết.</p>'
          }
        </section>
      `;

      if (rightRefHost) rightRefHost.innerHTML = rightPanelHtml;

      // Đồng bộ khu vực Học liệu trên Mobile (chỉ gắn bản tóm tắt tương tác nếu đang xem trên màn hình nhỏ)
      const mobileOutlineSlot = document.getElementById('wtPanel-outline');
      if (mobileOutlineSlot) {
        mobileOutlineSlot.innerHTML = `
          <div class="card mb-3">
            <h3 class="card__title mb-2">Dàn ý &amp; Học liệu phân tích cho bài viết</h3>
            ${
              relatedOutlines.length
                ? `
              <div class="mb-2">
                <button type="button" class="btn btn--primary btn--sm" id="btnMobileInsertOutline" ${isReadOnly ? 'disabled' : ''}>+ Chèn dàn ý "${window.VF.escapeHtml(defaultOl ? defaultOl.title : '')}" vào bài</button>
              </div>
            `
                : `<p class="text-sm text-muted mb-2">Chưa có dàn ý cá nhân. <a href="${window.VF.url('student-outline.html')}?workId=${task.workId}">Lập dàn ý ngay →</a></p>`
            }
            ${
              analysisArtifacts.length || savedQuotations.length
                ? `
              <div style="display:grid; gap:8px;">
                ${analysisArtifacts
                  .map(
                    (a) => `
                  <div class="outline-item" style="margin:0; padding:9px 11px;">
                    <strong class="text-sm">${window.VF.escapeHtml((a.data && a.data.mainIdea) || a.title)}</strong>
                    <div class="mt-1"><button type="button" class="btn btn--sm" data-wt-insert-snippet="${window.VF.escapeHtml(a.content)}">+ Chèn vào bài</button></div>
                  </div>
                `
                  )
                  .join('')}
                ${savedQuotations
                  .map(
                    (q) => `
                  <div class="outline-item" style="margin:0; padding:9px 11px;">
                    <div class="text-sm" style="font-style:italic;">“${window.VF.escapeHtml(q.content)}”</div>
                    <div class="mt-1"><button type="button" class="btn btn--sm" data-wt-insert-snippet="${window.VF.escapeHtml('“' + q.content + '”')}">+ Chèn trích dẫn</button></div>
                  </div>
                `
                  )
                  .join('')}
              </div>
            `
                : '<p class="text-sm text-muted" style="margin:0;">Chưa có học liệu phân tích hay trích dẫn nào đã lưu cho tác phẩm này.</p>'
            }
          </div>
        `;
      }

      const focusButton = document.getElementById('wtFocus');
      focusButton.addEventListener('click', () => {
        const on = focusButton.getAttribute('aria-pressed') !== 'true';
        focusButton.setAttribute('aria-pressed', String(on));
        focusButton.textContent = on ? 'Thoát tập trung' : 'Tập trung';
        document.getElementById('essayContent').focus({ preventScroll: true });
        document.getElementById('wtPanel-editor').scrollIntoView({ block: 'start' });
      });

      function setMobileTab(nextTab) {
        mobileActiveTab = nextTab;
        editorHost.querySelectorAll('[data-wt-tab]').forEach((btn) => {
          const on = btn.dataset.wtTab === nextTab;
          btn.classList.toggle('is-active', on);
          btn.setAttribute('aria-selected', String(on));
          btn.setAttribute('tabindex', on ? '0' : '-1');
        });
        editorHost.querySelectorAll('[data-wt-panel]').forEach((panel) => {
          panel.classList.toggle('is-mobile-active', panel.dataset.wtPanel === nextTab);
        });
      }

      editorHost.querySelectorAll('[data-wt-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          setMobileTab(btn.dataset.wtTab);
          if (btn.dataset.wtTab === 'editor') document.getElementById('essayContent')?.focus({ preventScroll: true });
        });
      });
      window.VF.enhanceTablist(editorHost.querySelector('.writing-mobile-tabs'));

      const mobileTaskSel = document.getElementById('wtMobileTaskSel');
      if (mobileTaskSel) {
        mobileTaskSel.addEventListener('change', () => {
          chooseTask(mobileTaskSel.value);
        });
      }

      const focusRevBtn = document.getElementById('btnFocusRevisionEditor');
      if (focusRevBtn) {
        focusRevBtn.addEventListener('click', () => {
          setMobileTab('editor');
          const ta = document.getElementById('essayContent');
          if (ta) {
            ta.scrollIntoView({ block: 'center' });
            ta.focus();
          }
        });
      }

      const goSelfBtn = document.getElementById('btnGoSelfReview') || document.getElementById('btnGoSelfReviewFromReadOnly');
      if (goSelfBtn) {
        goSelfBtn.addEventListener('click', () => syncStageTabs('selfReview'));
      }

      // Xem trước dàn ý tham chiếu ở cột phải
      const previewEl = document.getElementById('refOutlinePreview');
      const refSel = document.getElementById('refOutlineSel');
      function renderRefOutline() {
        if (!previewEl) return;
        const chosen = refSel ? relatedOutlines.find((o) => Number(o.id) === Number(refSel.value)) : null;
        if (!chosen) return;
        previewEl.innerHTML = `
          <div><strong>I. Mở bài:</strong> ${window.VF.escapeHtml(chosen.intro || '—')}</div>
          <ol style="margin:6px 0; padding-left:18px;">
            ${(chosen.sections || [])
              .map((s) => `<li><strong>${window.VF.escapeHtml(s.point)}</strong> — <span>${window.VF.escapeHtml(s.evidence)}</span></li>`)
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
        if (!textarea) return;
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

        // Cập nhật danh mục kiểm tra trực tiếp ở cột phải
        const checklist = document.getElementById('wtLiveChecklist');
        if (checklist && window.VFToolkit) {
          const rep = window.VFToolkit.analyzeEssay(val, task.minWords);
          const keys = ['words', 'paras', 'quotes', 'transitions'];
          keys.forEach((k, idx) => {
            const li = checklist.querySelector(`[data-chk="${k}"]`);
            if (li && rep.checks[idx]) li.classList.toggle('is-ok', Boolean(rep.checks[idx].ok));
          });
        }
      }
      updateWordCounter();

      if (textarea) {
        textarea.addEventListener('input', () => {
          updateWordCounter();
          if (isReadOnly) return;
          if (essayAutosaveTimer) window.clearTimeout(essayAutosaveTimer);
          persistEssay = () => {
            persistEssay = null;
            essayAutosaveTimer = null;
            const t = writeEssayAutosave(task.id, textarea.value);
            const autoBadge = document.getElementById('essayAutosaveBadge');
            if (autoBadge) autoBadge.textContent = t ? 'Đã tự lưu lúc ' + t : 'Không thể lưu nháp. Hãy sao chép bài viết.';
          };
          essayAutosaveTimer = window.setTimeout(persistEssay, 550);
        });
      }

      // Gắn nút chèn học liệu từ cột phải và tab Mobile
      document.querySelectorAll('[data-wt-insert-snippet]').forEach((btn) => {
        btn.addEventListener('click', () => {
          insertSnippetIntoEditor(btn.dataset.wtInsertSnippet, isReadOnly, updateWordCounter);
          setMobileTab('editor');
        });
      });

      const insertSelectedOutline = (olObj) => {
        if (!olObj) return;
        const draftText = [
          olObj.intro,
          ...(olObj.sections || []).map((s) => `${s.point}. ${s.evidence}`),
          olObj.conclusion,
        ]
          .filter(Boolean)
          .join('\n\n');
        insertSnippetIntoEditor(draftText, isReadOnly, updateWordCounter);
        setMobileTab('editor');
      };

      const btnInsert = document.getElementById('btnInsertOutline');
      if (btnInsert && refSel) {
        btnInsert.addEventListener('click', () => {
          const chosen = relatedOutlines.find((o) => Number(o.id) === Number(refSel.value));
          insertSelectedOutline(chosen);
        });
      }
      const btnMobileInsertOl = document.getElementById('btnMobileInsertOutline');
      if (btnMobileInsertOl && defaultOl) {
        btnMobileInsertOl.addEventListener('click', () => insertSelectedOutline(defaultOl));
      }

      const restoreAutoBtn = document.getElementById('btnRestoreEssayAuto');
      if (restoreAutoBtn && savedLocalDraft && textarea) {
        restoreAutoBtn.addEventListener('click', () => {
          textarea.value = savedLocalDraft.content;
          updateWordCounter();
          const banner = document.getElementById('essayRecoverBanner');
          if (banner) banner.remove();
          window.VF.toast('Đã khôi phục bản nháp tự lưu gần nhất!', 'success');
          textarea.focus();
        });
      }
      const dismissAutoBtn = document.getElementById('btnDismissEssayAuto');
      if (dismissAutoBtn) {
        dismissAutoBtn.addEventListener('click', () => {
          clearEssayAutosave(task.id);
          const banner = document.getElementById('essayRecoverBanner');
          if (banner) banner.remove();
        });
      }

      // Đồng hồ bấm giờ phòng thi deadline-based
      const presetSel = document.getElementById('examPresetSel');
      const toggleTimerBtn = document.getElementById('btnExamTimerToggle');
      const resetTimerBtn = document.getElementById('btnExamTimerReset');
      if (examRunning) recalcExamTimer();
      else syncExamClockDom();
      if (presetSel) presetSel.addEventListener('change', () => resetExamTimer(Number(presetSel.value)));
      if (toggleTimerBtn) {
        toggleTimerBtn.addEventListener('click', () => {
          if (examRunning) pauseExamTimer();
          else startExamTimer();
        });
      }
      if (resetTimerBtn && presetSel) {
        resetTimerBtn.addEventListener('click', () => resetExamTimer(Number(presetSel.value)));
      }

      // Tự rà soát bài viết (bộ quy tắc cục bộ minh bạch)
      const coachBtn = document.getElementById('btnCoachCheck');
      const coachHost = document.getElementById('writingCoachHost');
      if (coachBtn && coachHost && window.VFToolkit) {
        coachBtn.addEventListener('click', () => {
          const rep = window.VFToolkit.analyzeEssay(textarea.value, task.minWords);
          coachHost.innerHTML = `
            <div class="coach-report" role="status">
              <div class="flex-between mb-2">
                <strong>${window.VF.icon('search')} Tự rà soát cấu trúc &amp; từ vựng (Quy tắc cục bộ)</strong>
                <span class="badge ${rep.readinessPct >= 75 ? 'badge--success' : 'badge--warning'}">Đạt ${rep.checks.filter((c) => c.ok).length}/${rep.checks.length} tiêu chí</span>
              </div>
              <p class="text-sm text-muted" style="margin:0 0 8px;">Hỗ trợ kiểm tra nhanh dung lượng, bố cục đoạn, trích dẫn và từ nối — không thay thế đánh giá của Giáo viên.</p>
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
                  ? `<div class="text-sm mt-2"><strong>${window.VF.icon('spark')} Gợi ý nâng cấp từ vựng:</strong> ${rep.foundUpgrades.map((u) => `<em>“${window.VF.escapeHtml(u.weak)}”</em> → <strong>${window.VF.escapeHtml(u.better)}</strong>`).join(' · ')}</div>`
                  : ''
              }
            </div>
          `;
          window.VF.toast(`Đã rà soát nhanh bài viết (${rep.checks.filter((c) => c.ok).length}/${rep.checks.length} tiêu chí đạt)!`, 'info');
        });
      }

      const waHost = document.getElementById('writingAssistantHost');
      if (waHost && window.VFToolkit) {
        window.VFToolkit.renderWritingAssistant(waHost, (snippet) => {
          insertSnippetIntoEditor(snippet, isReadOnly, updateWordCounter);
        });
      }

      async function saveOrSubmit(nextStatus) {
        if (Number(window.VF.auth.getCurrentUser()?.id) !== Number(user.id)) return;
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

        // Nháp sửa bài không thay thế lượt đã nộp và nhận xét của giáo viên.
        if (nextStatus === 'draft' && sub && sub.status !== 'draft') {
          const saved = writeEssayAutosave(task.id, content);
          window.VF.toast(saved ? 'Đã lưu nháp riêng. Bài đã nộp vẫn được giữ nguyên.' : 'Không thể lưu nháp, hãy sao chép nội dung.', saved ? 'success' : 'error');
          return;
        }
        const isPastDue = window.VF.isDueDatePassed(task.dueDate);
        const finalStatus = nextStatus === 'submitted' && isPastDue ? 'late' : nextStatus;
        const now = new Date().toISOString();

        const payload = {
          taskId: Number(task.id),
          studentId: Number(user.id),
          content, wordCount, status: finalStatus, wasLate: finalStatus === 'late',
          gradedBy: null, rubricScores: [], score: null, teacherComment: '', gradedAt: null,
          submittedAt: nextStatus === 'submitted' ? now : null,
        };

        const triggerBtn =
          nextStatus === 'draft' ? document.getElementById('btnSaveEssayDraft') : document.getElementById('btnSubmitEssay');
        await window.VF.withSubmitGuard(
          triggerBtn,
          async () => {
            const options = { ignoreDemoState: true, delay: 0 };
            const [latestSubsNow, currentTasks] = await Promise.all([
              window.VF.api.getAll('essaySubmissions', options),
              window.VF.api.getAll('writingTasks', options),
            ]);
            const liveTask = currentTasks.find(t => Number(t.id) === Number(task.id));
            if (!liveTask || !window.VF.isAssignedTask(liveTask, user) || liveTask.status !== task.status
              || Number(liveTask.workId) !== Number(task.workId) || liveTask.dueDate !== task.dueDate
              || Number(liveTask.minWords || 0) !== Number(task.minWords || 0)) {
              throw new Error('Giáo viên vừa thay đổi đề. Hãy giữ bản nháp và tải lại trang.');
            }
            const activeSub =
              window.VF.submissions.getLatestForPair(latestSubsNow, task.id, user.id, { includeDrafts: true });

            if (Number(activeSub?.id || 0) !== Number(sub?.id || 0) || activeSub?.status !== sub?.status) {
              throw new Error('Bài đã thay đổi ở phiên khác. Hãy giữ bản nháp và tải lại trang.');
            }
            if (activeSub?.status === 'draft') {
              await window.VF.api.update('essaySubmissions', activeSub.id, payload);
            } else {
              const saved = await window.VF.api.create('essaySubmissions', payload);
              // Gắn nháp bước 7 soạn trước lượt nộp đầu tiên với đúng bài vừa tạo.
              if (!activeSub && saved?.id) {
                try {
                  const original = reviewKey(task, 0);
                  const destination = reviewKey(task, saved.id);
                  const draft = localStorage.getItem(original);
                  if (draft && !localStorage.getItem(destination)) {
                    localStorage.setItem(destination, draft);
                    localStorage.removeItem(original);
                  }
                } catch (_) { window.VF.toast('Bài đã lưu. Không thể chuyển nháp tự đánh giá.', 'error'); }
              }
            }
            persistEssay = null;
            clearEssayAutosave(task.id);
            // Khi nộp lại, lượt mới chưa có điểm thay cho lượt đã được yêu cầu sửa.
            if (nextStatus !== 'draft' && latestSubsNow.some(s => Number(s.studentId) === Number(user.id)
                && Number(s.taskId) === Number(task.id) && Number.isFinite(s.score))) {
              try { await window.VF.api.recalcStudentEssayAvg(user.id); }
              catch (_) { window.VF.toast('Đã nộp bài nhưng chưa cập nhật được điểm trung bình.', 'warning'); }
            }
            window.VF.toast(
              nextStatus === 'draft'
                ? `Đã lưu bản nháp (${wordCount} từ — Bước 6 giữ trạng thái Đang viết nháp).`
                : finalStatus === 'late'
                  ? 'Đã nộp bài (trễ hạn) — hoàn thành Bước 6! Bạn có thể sang Bước 7 Tự đánh giá.'
                  : 'Đã nộp bài nghị luận thành công — hoàn thành Bước 6! Mời bạn sang Bước 7 Tự đánh giá.',
              'success'
            );
            if (window.VFToolkit && work) {
              const meta = { title: work.title, author: work.author };
              if (window.VF.submissions.isCompletedEssayStatus(finalStatus)) {
                window.VFToolkit.markWorkStep(work.id, 'write', true, meta, { source: 'derived' });
              } else {
                window.VFToolkit.recordStudyActivity({
                  workId: work.id,
                  title: work.title,
                  author: work.author,
                  stepKey: 'write',
                });
              }
            }
            await loadAll();
          },
          {
            loadingText: nextStatus === 'draft' ? 'Đang lưu nháp...' : 'Đang nộp bài...',
            fallbackMessage: 'Không thể lưu bài viết. Nội dung trong khung soạn thảo vẫn được giữ nguyên.',
          }
        );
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

    /* ========================================================================
       BƯỚC 7 — KHÔNG GIAN TỰ ĐÁNH GIÁ HỌC SINH (RUBRIC 8 TIÊU CHÍ + ĐỐI CHIẾU GV)
       ======================================================================== */
    function reviewKey(task, submissionId) {
      return ['vanflow_review_draft_v3', user.id, task.workId, task.id, submissionId || 0].join('_');
    }

    function renderSelfAssessmentWorkspace() {
      if (!selfReviewHost || !window.VFToolkit) return;
      const work = getCurrentWork();
      if (!work || !getCurrentTask()) {
        renderMissingTask(selfReviewHost);
        return;
      }

      const task = getCurrentTask();
      const sub = task && mySubsNormalized ? mySubsNormalized.getLatest(task.id, user.id) : null;
      const draftKey = reviewKey(task, sub?.id);
      if (selfReviewHost.dataset.draft === draftKey && selfReviewHost.querySelector('form')) return;
      selfReviewHost.dataset.draft = draftKey;
      const canReview = window.VFToolkit.isEssayCompleted(sub);
      const existing = canReview ? window.VFToolkit.getSelfAssessment(work.id, task.id, sub.id) : null;
      const past = window.VFToolkit.getWorkArtifacts(work.id, { artifactType: 'self_assessment' })
        .filter(a => Number(a.data?.linkedTaskId) === Number(task.id) && a.artifactId !== existing?.artifactId);
      const exData = (existing && existing.data) || {};
      const criteria = window.VFToolkit.SELF_RUBRIC_CRITERIA;
      const levels = window.VFToolkit.SELF_RUBRIC_LEVELS;
      const prog = window.VFToolkit.getWorkProgress(work.id, {taskId: task.id, submission: sub});

      const ratingMap = new Map(
        Array.isArray(exData.ratings) ? exData.ratings.map((r) => [r.key, r]) : []
      );
      const hasTeacherGrade = Boolean(sub && typeof sub.score === 'number');
      const savedSelfScore = typeof exData.selfTotalScore === 'number' ? exData.selfTotalScore : null;
      const nextWorkSuggestion = works.find((w) => Number(w.id) !== Number(work.id) && !window.VFToolkit.getWorkProgress(w.id).isAllCompleted) || null;

      selfReviewHost.innerHTML = `
        <section class="card card--heritage mb-3" aria-labelledby="srHeroHeading">
          <div class="flex-between" style="flex-wrap:wrap; gap:12px;">
            <div>
              <div class="flex-gap mb-1">
                <span class="badge ${prog.record.selfReview ? 'badge--success' : 'badge--primary'}">Bước 7 / 7 · Tự đánh giá bài viết</span>
                <span class="badge badge--neutral">Tác phẩm: ${window.VF.escapeHtml(work.title)}</span>
                ${hasTeacherGrade ? `<span class="badge badge--success">Điểm GV: ${sub.score.toFixed(2)} / 10</span>` : '<span class="badge badge--neutral">Giáo viên chưa chấm / Đang chờ chấm</span>'}
              </div>
              <h2 id="srHeroHeading" style="font-size:1.38rem; margin:0 0 4px;">Tự đánh giá bài nghị luận theo 8 tiêu chí văn học</h2>
              <p class="text-sm text-muted" style="margin:0;">
                Đánh giá trung thực từng tiêu chí của bản thân. Kết quả tự đánh giá luôn tách biệt hoàn toàn và <strong>không bao giờ ghi đè điểm của Giáo viên</strong>.
              </p>
            </div>
            <div style="text-align:right;">
              <div class="text-sm text-muted">Ước lượng tự đánh giá</div>
              <div id="srLiveTotal" style="font-family:var(--font-serif); font-size:1.75rem; font-weight:700; color:var(--color-primary);">
                ${savedSelfScore !== null ? `${savedSelfScore.toFixed(2)} / 10` : '— / 10'}
              </div>
            </div>
          </div>
        </section>

        ${!canReview ? '<p class="card mb-2">Bạn có thể soạn nháp. Hãy nộp bài ở bước 6 trước khi hoàn thành bước 7.</p>' : ''}
        ${past.length ? `<details class="card mb-2" id="srHistory"><summary>Tự đánh giá các lượt trước (${past.length})</summary>
          ${past.map(a => {
            const data = a.data || {};
            const notes = [data.supportingEvidence, data.improvements, data.reflection?.learned,
              data.reflection?.strongestArg, data.reflection?.toImprove, data.reflection?.nextTime].filter(Boolean);
            const ratings = Array.isArray(data.ratings) ? data.ratings : [];
            const escape = window.VF.escapeHtml;
            return `<details class="vf-fold mt-2">
              <summary>Lượt #${Number(data.linkedSubmissionId)} · ${escape(window.VF.formatDate(a.updatedAt))} · ${escape(a.title)}</summary>
              <p>${escape(a.content)}</p>
              <ol>${ratings.map(item => `<li>${escape(item.label)} · ${escape(item.levelLabel)}${item.note ? ' — ' + escape(item.note) : ''}</li>`).join('')}</ol>
              ${notes.map(note => `<p>${escape(note)}</p>`).join('')}
            </details>`;
          }).join('')}
        </details>` : ''}
        ${
          prog.isAllCompleted
            ? `
          <section class="card mb-3 vf-completed-summary" role="region" aria-label="Tổng kết hoàn thành trọn vẹn 7/7 bước">
            <div class="flex-between" style="flex-wrap:wrap; gap:10px;">
              <div>
                <span class="badge badge--success mb-1">✓ Hoàn thành trọn vẹn 7 / 7 bước học tập!</span>
                <h3 class="card__title" style="margin:0;">Chúc mừng bạn đã chinh phục toàn bộ lộ trình tác phẩm “${window.VF.escapeHtml(work.title)}”</h3>
                <p class="text-sm text-muted mt-1" style="margin-bottom:0;">
                  Đã lưu ${prog.artifactCounts.analysis} phiếu phân tích, ${prog.artifactCounts.notes + prog.artifactCounts.quotations} ghi chú/trích dẫn, hoàn thành Quiz, Dàn ý, Luyện viết và Tự đánh giá.
                </p>
              </div>
              <div class="flex-gap">
                <a class="btn btn--sm" href="${window.VF.url('student-dashboard.html')}">Xem Tổng kết trên Dashboard</a>
                ${
                  nextWorkSuggestion
                    ? `<a class="btn btn--primary btn--sm" href="${window.VF.url('student-work-view.html')}?workId=${nextWorkSuggestion.id}&amp;tab=read">Học tiếp: ${window.VF.escapeHtml(nextWorkSuggestion.title)} →</a>`
                    : ''
                }
              </div>
            </div>
          </section>
        `
            : ''
        }

        ${
          hasTeacherGrade
            ? `
          <section class="card mb-3" aria-labelledby="srCompareHeading" style="border-left:4px solid var(--color-secondary);">
            <div class="card__header">
              <h3 id="srCompareHeading" class="card__title">Đối chiếu tự đánh giá với phản hồi của giáo viên</h3>
              <span class="badge badge--neutral">Dữ liệu tách biệt · Không ghi đè điểm GV</span>
            </div>
            <div class="grid-3 mb-2">
              <div class="outline-item" style="margin:0;">
                <div class="text-sm text-muted">Tự đánh giá của học sinh</div>
                <strong style="font-size:1.35rem; color:var(--color-primary);">${savedSelfScore !== null ? `${savedSelfScore.toFixed(2)} / 10` : 'Chưa lưu'}</strong>
              </div>
              <div class="outline-item" style="margin:0;">
                <div class="text-sm text-muted">Điểm chính thức của Giáo viên</div>
                <strong style="font-size:1.35rem; color:var(--color-success);">${sub.score.toFixed(2)} / 10</strong>
              </div>
              <div class="outline-item" style="margin:0;">
                <div class="text-sm text-muted">Chênh lệch (Tự đánh giá − GV)</div>
                <strong style="font-size:1.35rem; color:var(--text-heading);">
                  ${savedSelfScore !== null ? `${savedSelfScore - sub.score >= 0 ? '+' : ''}${(savedSelfScore - sub.score).toFixed(2)} đ` : '—'}
                </strong>
              </div>
            </div>
            ${
              Array.isArray(sub.rubricScores) && sub.rubricScores.length
                ? window.VF.renderBarList(
                    sub.rubricScores.map((r) => ({
                      label: `GV chấm · ${r.name}`,
                      value: r.score,
                      max: r.max,
                      display: `${r.score} / ${r.max} điểm`,
                    }))
                  )
                : ''
            }
            <div class="outline-item mt-2" style="margin-bottom:0; background:var(--bg-subtle);">
              <strong>Nhận xét &amp; hướng cải thiện từ Giáo viên:</strong>
              <p class="text-sm" style="margin:4px 0 0;">${window.VF.escapeHtml(sub.teacherComment || 'Giáo viên chưa để lại nhận xét bổ sung.')}</p>
            </div>
          </section>
        `
            : ''
        }

        <form id="vfSelfReviewForm" class="card" novalidate>
          <div id="srErrorBox" class="vf-inline-alert vf-inline-alert--error mb-3" role="alert" hidden></div>

          <h3 class="card__title mb-2">Phần 1 · Tự chấm 8 tiêu chí bài viết văn học</h3>
          <p class="text-sm text-muted mb-3">Chọn mức độ phản ánh đúng nhất bài viết của bạn ở từng tiêu chí và ghi ngắn lý do.</p>

          <div class="vf-sr-criteria-grid mb-3">
            ${criteria
              .map((c) => {
                const prev = ratingMap.get(c.key);
                const chosenLevel = prev ? prev.level : '';
                const prevNote = prev ? prev.note || '' : '';
                return `
                  <fieldset class="outline-item vf-sr-criterion" style="margin:0;">
                    <legend class="sr-only">${window.VF.escapeHtml(c.label)}</legend>
                    <div class="flex-between mb-1" style="flex-wrap:wrap; gap:6px;">
                      <strong style="font-size:0.93rem;">${window.VF.escapeHtml(c.label)}</strong>
                      <span class="badge badge--neutral">Tối đa ${c.max.toFixed(2)}đ</span>
                    </div>
                    <p class="text-sm text-muted" style="margin:0 0 8px;">${window.VF.escapeHtml(c.hint)}</p>
                    <div class="vf-sr-levels" role="radiogroup" aria-label="${window.VF.escapeHtml(c.label)}">
                      ${levels
                        .map(
                          (lv) => `
                        <label class="vf-sr-level-pill ${chosenLevel === lv.key ? 'is-selected' : ''}">
                          <input type="radio" name="sr_lvl_${c.key}" value="${lv.key}" data-sr-crit="${c.key}" data-sr-max="${c.max}" data-sr-ratio="${lv.ratio}" ${chosenLevel === lv.key ? 'checked' : ''}>
                          <span>${window.VF.escapeHtml(lv.label)}</span>
                        </label>
                      `
                        )
                        .join('')}
                    </div>
                    <label class="sr-only" for="srNote_${c.key}">Giải thích cho tiêu chí ${window.VF.escapeHtml(c.label)}</label>
                    <input id="srNote_${c.key}" class="form-control mt-2" type="text" value="${window.VF.escapeHtml(prevNote)}" placeholder="Lý do bạn chọn mức này (tùy chọn)...">
                  </fieldset>
                `;
              })
              .join('')}
          </div>

          <h3 class="card__title mb-2">Phần 2 · Tự phân tích điểm mạnh, điểm yếu &amp; mục tiêu sửa bài</h3>
          <div class="grid-2 mb-3">
            <div class="form-group">
              <label class="form-label" for="srWellDone">Điều mình đã làm tốt *</label>
              <textarea id="srWellDone" class="form-control" rows="2" placeholder="VD: Bố cục 3 phần rõ ràng, trích đúng chi tiết đêm tình mùa xuân..." required>${window.VF.escapeHtml(exData.wellDone || '')}</textarea>
            </div>
            <div class="form-group">
              <label class="form-label" for="srNeedsWork">Điều mình chưa làm tốt *</label>
              <textarea id="srNeedsWork" class="form-control" rows="2" placeholder="VD: Đoạn phân tích nghệ thuật trần thuật còn ngắn, ít câu chuyển ý..." required>${window.VF.escapeHtml(exData.needsWork || '')}</textarea>
            </div>
            <div class="form-group">
              <label class="form-label" for="srEvidence">Dẫn chứng trong bài làm minh họa cho tự đánh giá</label>
              <textarea id="srEvidence" class="form-control" rows="2" placeholder="Trích đoạn/luận điểm cụ thể trong bài bạn vừa viết...">${window.VF.escapeHtml(exData.supportingEvidence || '')}</textarea>
            </div>
            <div class="form-group">
              <label class="form-label" for="srImprovements">Điểm cần cải thiện &amp; Mục tiêu sửa bài kế tiếp</label>
              <textarea id="srImprovements" class="form-control" rows="2" placeholder="Cụ thể bạn sẽ bổ sung chi tiết/dẫn chứng nào khi sửa lại?">${window.VF.escapeHtml(exData.improvements || '')}</textarea>
            </div>
          </div>
          <div class="form-group mb-3">
            <label class="form-label" for="srNextGoal">Mục tiêu ngắn hạn cho bài viết tiếp theo</label>
            <input id="srNextGoal" class="form-control" type="text" value="${window.VF.escapeHtml(exData.nextGoal || '')}" placeholder="VD: Đạt tối thiểu 3 trích dẫn trực tiếp và tách mỗi luận điểm thành 1 đoạn sâu sắc.">
          </div>

          <h3 class="card__title mb-2">Phần 3 · Đúc kết cuối hành trình 7 bước</h3>
          <div class="grid-2 mb-3">
            <div class="form-group">
              <label class="form-label" for="srRefLearned">1. Mình đã học được gì từ tác phẩm này? *</label>
              <textarea id="srRefLearned" class="form-control" rows="2" placeholder="Điều sâu sắc nhất bạn rút ra về nội dung & nghệ thuật tác phẩm..." required>${window.VF.escapeHtml((exData.reflection && exData.reflection.learned) || '')}</textarea>
            </div>
            <div class="form-group">
              <label class="form-label" for="srRefStrongest">2. Luận điểm nào trong bài của mình mạnh nhất?</label>
              <textarea id="srRefStrongest" class="form-control" rows="2" placeholder="Luận điểm bạn thấy thuyết phục và giàu cảm xúc nhất...">${window.VF.escapeHtml((exData.reflection && exData.reflection.strongestArg) || '')}</textarea>
            </div>
            <div class="form-group">
              <label class="form-label" for="srRefImprove">3. Khía cạnh nào cần cải thiện thêm? *</label>
              <textarea id="srRefImprove" class="form-control" rows="2" placeholder="Kỹ năng đọc hiểu, chọn dẫn chứng, lập luận hay diễn đạt?" required>${window.VF.escapeHtml((exData.reflection && exData.reflection.toImprove) || '')}</textarea>
            </div>
            <div class="form-group">
              <label class="form-label" for="srRefNextTime">4. Lần tới mình sẽ làm khác điều gì?</label>
              <textarea id="srRefNextTime" class="form-control" rows="2" placeholder="Thay đổi cụ thể trong cách đọc, lập dàn ý hoặc phân bổ thời gian...">${window.VF.escapeHtml((exData.reflection && exData.reflection.nextTime) || '')}</textarea>
            </div>
          </div>

          <div class="flex-between" style="flex-wrap:wrap; gap:10px; padding-top:12px; border-top:1px solid var(--border-color);">
            <button type="button" id="btnBackToWriting" class="btn btn--sm">← Quay lại Bước 6 (Luyện viết)</button>
            <button type="submit" id="btnSaveSelfReview" class="btn btn--primary">
              ${!canReview ? 'Lưu nháp tự đánh giá' : existing ? '✓ Cập nhật Tự đánh giá' : '✓ Lưu Tự đánh giá & Hoàn thành Bước 7'}
            </button>
          </div>
        </form>
      `;

      const formEl = document.getElementById('vfSelfReviewForm');
      const liveTotalEl = document.getElementById('srLiveTotal');
      // Nháp chỉ phục vụ khôi phục biểu mẫu, không tạo LearningArtifact.
      const notice = document.createElement('p');
      notice.className = 'text-sm text-muted';
      notice.setAttribute('role', 'status');
      formEl.prepend(notice);
      const inputs = Array.from(formEl.querySelectorAll('textarea, input'));
      try {
        const draft = JSON.parse(localStorage.getItem(draftKey) || 'null');
        if (draft) {
          inputs.forEach(el => {
            if (el.type === 'radio') el.checked = draft[el.name] === el.value;
            else if (typeof draft[el.id] === 'string') el.value = draft[el.id];
          });
          notice.textContent = 'Đã khôi phục bản nháp tự đánh giá trên máy này.';
        }
      } catch (_) { notice.textContent = 'Không đọc được nháp. Bản đã lưu vẫn được giữ.'; }
      function storeReviewDraft() {
        const fields = {};
        inputs.forEach(el => {
          if (el.type === 'radio') {
            if (el.checked) fields[el.name] = el.value;
          } else fields[el.id] = el.value;
        });
        try {
          localStorage.setItem(draftKey, JSON.stringify(fields));
          notice.textContent = 'Đã lưu nháp trên máy. Chưa ghi nhận thay đổi vào tiến độ.';
        } catch (_) { notice.textContent = 'Bộ nhớ không khả dụng. Hãy giữ trang này mở.'; }
      }
      formEl.addEventListener('input', storeReviewDraft);

      function updateLiveSelfScore() {
        let sum = 0;
        let count = 0;
        criteria.forEach((c) => {
          const picked = formEl.querySelector(`input[name="sr_lvl_${c.key}"]:checked`);
          formEl.querySelectorAll(`input[name="sr_lvl_${c.key}"]`).forEach((inp) => {
            if (inp.closest('.vf-sr-level-pill')) {
              inp.closest('.vf-sr-level-pill').classList.toggle('is-selected', inp.checked);
            }
          });
          if (picked) {
            count += 1;
            sum += Number(picked.dataset.srMax) * Number(picked.dataset.srRatio);
          }
        });
        if (liveTotalEl) {
          liveTotalEl.textContent = count > 0 ? `${Math.min(10, sum).toFixed(2)} / 10 · ${count}/8 tiêu chí` : 'Chưa chọn tiêu chí';
        }
      }

      formEl.querySelectorAll('input[type="radio"]').forEach((r) => {
        r.addEventListener('change', updateLiveSelfScore);
      });
      updateLiveSelfScore();

      const backBtn = document.getElementById('btnBackToWriting');
      if (backBtn) backBtn.addEventListener('click', () => syncStageTabs('write'));

      formEl.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (Number(window.VF.auth.getCurrentUser()?.id) !== Number(user.id)) return;
        if (!canReview) {
          storeReviewDraft();
          notice.scrollIntoView({block:'center'});
          return;
        }
        try {
          const all = await window.VF.api.getAll('essaySubmissions', {ignoreDemoState:true, delay:0});
          const current = window.VF.submissions.getLatestForPair(all, task.id, user.id, {includeDrafts:true});
          if (!formEl.isConnected || Number(window.VF.auth.getCurrentUser()?.id) !== Number(user.id)) return;
          if (!window.VFToolkit.isEssayCompleted(current) || Number(current.id) !== Number(sub.id)) {
            return window.VF.toast('Lượt nộp đã thay đổi. Hãy tải lại trang để xem bài mới nhất.', 'error');
          }
        } catch (_) { return window.VF.toast('Chưa kiểm tra được lượt nộp. Vui lòng thử lại.', 'error'); }
        const errBox = document.getElementById('srErrorBox');
        if (errBox) errBox.hidden = true;

        const ratings = criteria.map((c) => {
          const picked = formEl.querySelector(`input[name="sr_lvl_${c.key}"]:checked`);
          const noteEl = document.getElementById(`srNote_${c.key}`);
          return {
            key: c.key,
            level: picked ? picked.value : '',
            note: noteEl ? noteEl.value : '',
          };
        });

        const res = window.VFToolkit.saveSelfAssessment(
          work.id,
          {
            ratings,
            wellDone: (document.getElementById('srWellDone') || {}).value || '',
            needsWork: (document.getElementById('srNeedsWork') || {}).value || '',
            supportingEvidence: (document.getElementById('srEvidence') || {}).value || '',
            improvements: (document.getElementById('srImprovements') || {}).value || '',
            nextGoal: (document.getElementById('srNextGoal') || {}).value || '',
            reflection: {
              learned: (document.getElementById('srRefLearned') || {}).value || '',
              strongestArg: (document.getElementById('srRefStrongest') || {}).value || '',
              toImprove: (document.getElementById('srRefImprove') || {}).value || '',
              nextTime: (document.getElementById('srRefNextTime') || {}).value || '',
            },
            linkedTaskId: task ? task.id : null,
            linkedSubmissionId: sub ? sub.id : null,
          },
          { title: work.title, author: work.author }
        );

        if (!res.ok) {
          if (errBox) {
            errBox.textContent = res.message || 'Không thể lưu bản tự đánh giá.';
            errBox.hidden = false;
            errBox.scrollIntoView({ block: 'center' });
          }
          const missing = criteria.find(c => !formEl.querySelector('input[name="sr_lvl_' + c.key + '"]:checked'));
          const target = missing ? formEl.querySelector('input[name="sr_lvl_' + missing.key + '"]')
            : inputs.find(el => el.required && el.value.trim().length < 6);
          if (target) target.focus();
          window.VF.toast(res.message || 'Không thể lưu bản tự đánh giá.', 'error');
          return;
        }

        try { localStorage.removeItem(draftKey); } catch (_) {}
        delete selfReviewHost.dataset.draft;
        window.VF.toast(res.message, 'success');
        refreshStudyPath();
        renderSelfAssessmentWorkspace();
      });
    }

    if (statusFilter) statusFilter.addEventListener('change', renderTaskList);
    await loadAll();
  });
})(window, document);
