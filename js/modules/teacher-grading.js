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
    const showHistoryToggle = document.getElementById('grShowHistoryToggle');

    const params = new URLSearchParams(window.location.search);
    let selectedSubId = Number(params.get('submissionId')) || null;
    // Chỉ giữ nháp trong thẻ trình duyệt này, tách theo giáo viên và lượt nộp.
    const draftsKey = 'vanflow_grading_drafts_' + window.VF.auth.getUserScopeKey(user);
    let gradeDrafts = {};
    try {
      const raw = JSON.parse(sessionStorage.getItem(draftsKey) || '{}');
      if (raw && typeof raw === 'object' && !Array.isArray(raw)) gradeDrafts = raw;
    } catch (_) {}
    function saveDrafts() {
      try {
        if (Object.keys(gradeDrafts).length) sessionStorage.setItem(draftsKey, JSON.stringify(gradeDrafts));
        else sessionStorage.removeItem(draftsKey);
        return true;
      } catch (_) { return false; }
    }

    const queueCard = queueHost.closest('aside');
    const workspace = document.getElementById('grWorkspace');
    function showQueue() {
      queueCard.classList.remove('vf-queue-folded');
      workspace.classList.remove('is-comparing');
      updateQueueToggle();
    }
    function updateQueueToggle() {
      const toggle = document.getElementById('grToggleQueue');
      if (!toggle) return;
      const expanded = !workspace.classList.contains('is-comparing');
      toggle.setAttribute('aria-expanded', String(expanded));
      toggle.textContent = expanded ? 'Thu gọn hàng đợi' : 'Mở hàng đợi';
    }
    function focusMobileEssay() {
      const changeButton = document.getElementById('grChangeEssay');
      if (!changeButton || !window.matchMedia('(max-width: 1024px)').matches) return false;
      queueCard.classList.add('vf-queue-folded');
      changeButton.focus({ preventScroll: true });
      panelHost.scrollIntoView({ block: 'start', behavior: 'instant' });
      return true;
    }
    function returnToQueue() {
      showQueue();
      const active = queueHost.querySelector('[aria-pressed="true"]') || statusFilter;
      active.focus({ preventScroll: true });
      active.scrollIntoView({ block: 'center' });
    }

    if (params.get('status') === 'submitted') statusFilter.value = 'submitted';
    const scope = params.get('class');
    const queueHeading = document.getElementById('grQueueHeading');
    if (scope) {
      queueHeading.textContent = 'Hàng đợi lớp ' + scope;
      const back = document.createElement('a');
      back.className = 'btn btn--sm mb-2';
      back.href = window.VF.url('teacher-dashboard.html') + '?class=' + encodeURIComponent(scope);
      back.textContent = 'Về tổng quan lớp ' + scope;
      queueHeading.after(back);
    }
    const paramTaskId = params.get('taskId') || 'all';

    let cache = { submissions: [], allNonDraftSubs: [], normalized: null, tasks: [], users: [], works: [] };

    async function loadAll() {
      window.VF.renderLoading(panelHost, 'Đang tải hàng đợi bài nộp và biểu mẫu chấm Rubric...');
      try {
        const [submissions, tasks, users, works] = await Promise.all([
          window.VF.api.getAll('essaySubmissions', { delay: 70 }),
          window.VF.api.getAll('writingTasks', { includeArchived: true, ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('users', { includeArchived: true, ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('works', { includeArchived: true, ignoreDemoState: true, delay: 0 }),
        ]);

        // Ưu tiên đưa bài chờ chấm (submitted) lên đầu hàng đợi; chuẩn hóa để phân biệt bản mới nhất vs lịch sử nộp cũ
        const priority = s => window.VF.submissions.needsGrading(s) ? 0 : s.status === 'revision' ? 1 : 2;
        const sortQueue = (arr) =>
          arr.slice().sort((a, b) => {
            const pDiff = priority(a) - priority(b);
            if (pDiff !== 0) return pDiff;
            return window.VF.submissions.compareDesc(a, b);
          });

        const allNonDraft = submissions.filter((s) => s.status !== 'draft' && s.status !== 'archived');
        const normalized = window.VF.submissions.normalize(allNonDraft, { includeDrafts: false });

        cache = {
          submissions: sortQueue(normalized.latestList),
          allNonDraftSubs: sortQueue(allNonDraft),
          normalized,
          tasks,
          users,
          works,
        };

        if (!cache.allNonDraftSubs.length) {
          showQueue();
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

        const filteredInitial = getFilteredSubmissions();
        if (
          !selectedSubId ||
          !cache.allNonDraftSubs.some((s) => Number(s.id) === selectedSubId) ||
          !filteredInitial.some((s) => Number(s.id) === selectedSubId)
        ) {
          selectedSubId = Number(filteredInitial[0]?.id) || null;
        }

        renderQueue();
        renderGradingPanel();
      } catch (err) {
        showQueue();
        queueHost.innerHTML = '';
        window.VF.renderError(panelHost, err.message, loadAll);
      }
    }

    function getFilteredSubmissions() {
      const sv = statusFilter.value;
      const tv = taskFilter.value;
      const includeHistory = Boolean(showHistoryToggle && showHistoryToggle.checked);
      const sourceList = includeHistory ? cache.allNonDraftSubs : cache.submissions;
      return sourceList.filter((s) => {
        const student = cache.users.find(u => Number(u.id) === Number(s.studentId));
        const task = cache.tasks.find(t => Number(t.id) === Number(s.taskId));
        if (tv !== 'all' && String(s.taskId) !== tv) return false;
        if (scope && student?.class !== scope) return false;
        if (!includeHistory && !window.VF.submissions.inGradingScope(task, student)) return false;
        if (sv === 'submitted') return window.VF.submissions.needsGrading(s);
        if (sv === 'graded') return Number.isFinite(s.score);
        if (sv === 'late') return window.VF.submissions.wasLate(s, task);
        return sv === 'all' || sv === s.status;
      });
    }

    function renderQueue() {
      const userMap = new Map(cache.users.map((u) => [Number(u.id), u]));
      const taskMap = new Map(cache.tasks.map((t) => [Number(t.id), t]));
      const visible = getFilteredSubmissions();

      document.getElementById('grCount').textContent = visible.length + ' bài' + (showHistoryToggle.checked ? ' · gồm lịch sử' : ' · lượt mới nhất');
      if (!visible.length) {
        window.VF.renderEmpty(queueHost, 'Không có bài nộp khớp bộ lọc', 'Thử chọn trạng thái "Tất cả" để xem toàn bộ bài.');
        return;
      }

      queueHost.innerHTML = visible
        .map((s) => {
          const stu = userMap.get(Number(s.studentId));
          const task = taskMap.get(Number(s.taskId));
          const active = Number(s.id) === Number(selectedSubId);
          const attempts = cache.normalized ? cache.normalized.getAttempts(s.taskId, s.studentId) : [s];
          const latestForPair = attempts[0];
          const isLatest = !latestForPair || Number(latestForPair.id) === Number(s.id);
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
                <span class="flex-gap">
                  ${!isLatest ? '<span class="badge badge--neutral">Lần nộp cũ</span>' : attempts.length > 1 ? `<span class="badge badge--primary">${attempts.length} lần</span>` : ''}
                  ${!window.VF.submissions.inGradingScope(task, stu) ? '<span class="badge badge--neutral">Chỉ xem</span>' : ''}
                  ${window.VF.submissions.badges(s, task)}
                </span>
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
          if (!focusMobileEssay()) {
            queueHost.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
          }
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
      const sub = getFilteredSubmissions().find(s => Number(s.id) === Number(selectedSubId));
      if (!sub) {
        showQueue();
        window.VF.renderEmpty(panelHost, 'Chưa có bài phù hợp', 'Hãy thay đổi bộ lọc để xem bài khác.');
        return;
      }

      const stu = cache.users.find((u) => Number(u.id) === Number(sub.studentId));
      const task = cache.tasks.find((t) => Number(t.id) === Number(sub.taskId));
      const pairAttempts = cache.normalized ? cache.normalized.getAttempts(sub.taskId, sub.studentId) : [sub];
      const otherAttempts = pairAttempts.filter((a) => Number(a.id) !== Number(sub.id));
      const outsideScope = !window.VF.submissions.inGradingScope(task, stu);
      const isViewingOlder = pairAttempts.length > 1 && Number(pairAttempts[0].id) !== Number(sub.id);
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
        score: existingMap.has(def.key) ? existingMap.get(def.key) : '',
      }));

      panelHost.innerHTML = `
        <div class="gr-tools">
          <button type="button" id="grToggleQueue" class="btn btn--sm" aria-controls="grQueue">Thu gọn hàng đợi</button>
          <button type="button" id="grChangeEssay" class="btn btn--sm">Đổi bài</button>
          <span class="gr-byline">${window.VF.escapeHtml(stu?.name || 'Học sinh')} · Bài #${Number(sub.id)}</span>
          <output id="grLiveScore" aria-label="Tổng điểm tạm tính"><span id="rubricTotalDisplay"></span></output>
          <div class="gr-switch" role="group" aria-label="Chọn phần hiển thị">
            <button type="button" id="grRead" class="btn btn--sm" aria-controls="grReader" aria-pressed="true">Bài làm</button>
            <button type="button" id="grMark" class="btn btn--sm" aria-controls="grMarks" aria-pressed="false">Chấm điểm</button>
          </div>
        </div>
        <section id="grReader" class="card card--heritage mb-3" aria-labelledby="grEssayTitle">
          <div class="flex-between mb-2">
            <div>
              <span class="badge badge--primary">${window.VF.escapeHtml(stu ? stu.name : 'HS #' + sub.studentId)} · Lớp ${window.VF.escapeHtml(stu ? stu.class : '—')}</span>
              ${window.VF.submissions.badges(sub, task)}
            </div>
            <span class="text-sm text-muted">
              ${sub.wordCount || 0} từ · Nộp ngày ${window.VF.formatDate(sub.submittedAt || sub.updatedAt)}
            </span>
          </div>
          <h2 id="grEssayTitle" style="font-size:1.35rem; margin-bottom:6px;">${window.VF.escapeHtml(task ? task.title : 'Bài viết #' + sub.id)}</h2>
          ${
            outsideScope ? '<p class="vf-inline-alert" role="status">Bài lưu trong lịch sử, ngoài phạm vi lớp hoặc tài khoản đã khóa. Chỉ được xem.</p>' :
            isViewingOlder
              ? `<div class="vf-inline-alert mb-2" role="status" style="background:var(--color-warning-bg); color:var(--color-warning); border-color:var(--color-warning);">Bạn đang xem <strong>bản nộp cũ (#${sub.id})</strong>. Học sinh đã có bản mới hơn (#${pairAttempts[0].id}) — <button type="button" class="btn btn--sm" data-jump-attempt="${pairAttempts[0].id}">Mở bản mới nhất</button></div>`
              : ''
          }
          <p class="text-sm text-muted mb-2"><strong>Yêu cầu đề:</strong> ${window.VF.escapeHtml(task ? task.prompt : '')}</p>
          <article class="work-reader" tabindex="0" aria-label="Nội dung bài làm">${window.VF.escapeHtml(sub.content)}</article>
          ${
            otherAttempts.length
              ? `
            <details class="rubric-guide mt-2">
              <summary>Lịch sử các lần nộp khác của học sinh cho đề này (${otherAttempts.length} bản) <span>▾</span></summary>
              <div style="display:grid; gap:8px; margin-top:8px;">
                ${otherAttempts
                  .map(
                    (att, idx) => `
                  <div class="outline-item flex-between" style="margin:0; padding:8px 12px;">
                    <div class="text-sm">
                      <strong>Bản #${att.id}</strong> · ${window.VF.submissions.badges(att, task)}
                      <span class="text-muted"> · ${att.wordCount || 0} từ · ${window.VF.formatDate(att.submittedAt || att.updatedAt)}${typeof att.score === 'number' ? ` · ${att.score.toFixed(2)}đ` : ''}</span>
                    </div>
                    <button type="button" class="btn btn--sm" data-jump-attempt="${att.id}">Xem bản này</button>
                  </div>
                `
                  )
                  .join('')}
              </div>
            </details>
          `
              : ''
          }
        </section>

        <section id="grMarks" class="card" aria-labelledby="grRubricFormTitle">
          <h2 id="grRubricFormTitle" class="card__title mb-2">Tiêu chí chấm điểm</h2>
          <p id="grDraftStatus" class="text-sm text-muted mb-2" role="status" hidden></p>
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
                      value="${r.score}" required placeholder="—"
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
                    value="${r.score || 0}"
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

            <div id="gradingFormError"></div>
            <div class="flex-between">
              <span class="text-sm text-muted">Khi lưu, điểm TB viết của <strong>${window.VF.escapeHtml(stu ? stu.name : 'HS')}</strong> sẽ tự động tính lại.</span>
              <button type="submit" id="btnSaveGrading" class="btn btn--primary">Lưu điểm &amp; Gửi phản hồi</button>
            </div>
          </form>
        </section>
      `;

      document.getElementById('grChangeEssay').addEventListener('click', returnToQueue);
      updateQueueToggle();
      document.getElementById('grToggleQueue').addEventListener('click', () => {
        workspace.classList.toggle('is-comparing');
        updateQueueToggle();
        panelHost.scrollIntoView({ block: 'start', behavior: 'instant' });
      });

      // Giữ nguyên cả hai phần trong DOM để giữ nháp, con trỏ và vị trí đọc.
      const read = document.getElementById('grRead');
      const mark = document.getElementById('grMark');
      const article = panelHost.querySelector('.work-reader');
      let readPosition = 0;
      panelHost.dataset.pane = 'read';
      function changePane(pane) {
        if (panelHost.dataset.pane === pane) return;
        if (pane === 'mark') readPosition = article.scrollTop;
        panelHost.dataset.pane = pane;
        mark.setAttribute('aria-pressed', String(pane === 'mark'));
        read.setAttribute('aria-pressed', String(pane === 'read'));
        if (pane === 'read') article.scrollTop = readPosition;
        panelHost.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
      read.addEventListener('click', () => changePane('read'));
      mark.addEventListener('click', () => changePane('mark'));
      const gradingForm = document.getElementById('gradingForm');
      const draftStatus = document.getElementById('grDraftStatus');
      let latestInsight = null;

      function readScoresFromDom() {
        return currentScores.map((r) => {
          const inp = panelHost.querySelector(`[data-rb-num="${r.key}"]`);
          const raw = Math.min(r.max, Math.max(0, Number(inp ? inp.value : r.score) || 0));
          const snapped = Math.round(raw * 4) / 4; // bước 0.25
          return { key: r.key, name: r.name, max: r.max, score: snapped };
        });
      }

      const numericInputs = Array.from(panelHost.querySelectorAll('[data-rb-num]'));
      const totalDisplay = document.getElementById('rubricTotalDisplay');
      function refreshRubricPreview() {
        const invalid = numericInputs.some(el => !el.validity.valid);
        document.getElementById('btnInsertInsight').disabled = invalid;
        if (invalid) {
          latestInsight = null;
          totalDisplay.textContent = 'Chưa chấm đủ';
          document.getElementById('rubricAutoInsightBox').textContent = 'Nhập điểm cho từng tiêu chí theo bước 0,25 để xem tổng và gợi ý.';
          return;
        }
        const scores = readScoresFromDom();
        latestInsight = buildAutoRubricInsight(scores);
        totalDisplay.textContent = `${latestInsight.total.toFixed(2)} / 10`;

        const insightBox = document.getElementById('rubricAutoInsightBox');
        insightBox.innerHTML = `
          <div class="flex-between mb-2">
            <strong>Tổng hợp gợi ý từ thang điểm Giáo viên nhập</strong>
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
          <p class="text-sm" style="margin:8px 0 0;"><strong>Gợi ý câu nhận xét (từ tỷ lệ điểm Rubric):</strong> ${window.VF.escapeHtml(latestInsight.suggestedComment)}</p>
          <details class="rubric-guide">
            <summary>Tham chiếu thang mô tả 4 mức độ đánh giá Rubric <span>▾</span></summary>
            <div class="rubric-guide__grid">
              <div class="rubric-guide__cell"><strong>Giỏi (≥ 80% / tiêu chí)</strong>Luận điểm sâu sắc, dẫn chứng chọn lọc đắt giá, liên kết chặt chẽ và hành văn giàu biểu cảm.</div>
              <div class="rubric-guide__cell"><strong>Khá (65% – 79%)</strong>Đủ ý chính, kết cấu 3 phần cân đối, diễn đạt trôi chảy nhưng có thể đào sâu thêm nghệ thuật.</div>
              <div class="rubric-guide__cell"><strong>Trung bình (50% – 64%)</strong>Đảm bảo kiến thức nền cơ bản, còn kể lại cốt truyện nhiều hơn phân tích chi tiết.</div>
              <div class="rubric-guide__cell"><strong>Cần viết lại (&lt; 50%)</strong>Thiếu luận điểm trọng tâm, thiếu dẫn chứng hoặc chưa đạt dung lượng — cần kèm hướng dẫn sửa cụ thể.</div>
            </div>
          </details>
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

      if (!isViewingOlder && !outsideScope) {
        const draft = gradeDrafts[sub.id];
        if (draft && draft.updatedAt === sub.updatedAt && draft.taskId === sub.taskId && draft.studentId === sub.studentId) {
          for (const inp of numericInputs) {
            inp.value = draft.values?.[inp.dataset.rbNum] ?? '';
            const range = panelHost.querySelector(`[data-rb-range="${inp.dataset.rbNum}"]`);
            if (range) range.value = inp.value || 0;
          }
          gradingForm.elements.teacherComment.value = draft.comment || '';
          gradingForm.elements.decision.value = draft.decision === 'revision' ? 'revision' : 'graded';
          draftStatus.hidden = false;
          draftStatus.textContent = 'Đã khôi phục nháp chấm bài. Thay đổi chưa gửi cho học sinh.';
        }
        gradingForm.addEventListener('input', () => {
          gradeDrafts[sub.id] = {
            updatedAt: sub.updatedAt, taskId: sub.taskId, studentId: sub.studentId,
            values: Object.fromEntries(numericInputs.map(inp => [inp.dataset.rbNum, inp.value])),
            comment: gradingForm.elements.teacherComment.value,
            decision: gradingForm.elements.decision.value,
          };
          const ok = saveDrafts();
          draftStatus.hidden = false;
          draftStatus.textContent = ok ? 'Đang giữ nháp trong thẻ này. Thay đổi chưa gửi cho học sinh.'
            : 'Không thể lưu vào bộ nhớ. Hãy giữ trang này mở.';
        });
      }
      refreshRubricPreview();
      if (isViewingOlder || outsideScope) {
        document.querySelectorAll('#gradingForm input, #gradingForm button, #gradingForm select, #gradingForm textarea').forEach(el => el.disabled = true);
      }

      panelHost.querySelectorAll('[data-jump-attempt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (showHistoryToggle) showHistoryToggle.checked = true;
          statusFilter.value = 'all';
          selectedSubId = Number(btn.dataset.jumpAttempt);
          renderQueue();
          renderGradingPanel();
        });
      });

      document.getElementById('btnInsertInsight').addEventListener('click', () => {
        const ta = document.getElementById('grComment');
        if (latestInsight && ta) {
          ta.value = latestInsight.suggestedComment;
          ta.dispatchEvent(new Event('input', { bubbles: true }));
          window.VF.toast('Đã điền sẵn nhận xét phân tích Rubric!', 'success');
        }
      });

      document.getElementById('gradingForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const form = e.target;
        window.VF.clearFormErrors(form);

        if (isViewingOlder || outsideScope) return;
        if (window.matchMedia('(max-width: 1024px)').matches) changePane('mark');
        const invalid = numericInputs.find(el => !el.validity.valid);
        if (invalid) {
          window.VF.showFieldError(invalid, 'Nhập điểm từ 0 đến ' + invalid.max + ' theo bước 0,25.');
          invalid.focus();
          return;
        }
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

        const submitBtn = document.getElementById('btnSaveGrading') || form.querySelector('button[type="submit"]');
        const errHost = document.getElementById('gradingFormError');
        await window.VF.withSubmitGuard(
          submitBtn,
          async () => {
            const [liveStudent, liveTask] = await Promise.all([
              window.VF.api.getById('users', sub.studentId), window.VF.api.getById('writingTasks', sub.taskId)
            ]);
            if (!window.VF.submissions.inGradingScope(liveTask, liveStudent) || Number(window.VF.auth.getCurrentUser()?.id) !== Number(user.id)) {
              throw new Error('Phạm vi chấm đã thay đổi. Hãy tải lại danh sách.');
            }
            const latest = window.VF.submissions.getLatestForPair(
              await window.VF.api.getAll('essaySubmissions', { delay: 0, ignoreDemoState: true }),
              sub.taskId, sub.studentId, { includeDrafts: false }
            );
            if (!latest || Number(latest.id) !== Number(sub.id) || latest.updatedAt !== sub.updatedAt) {
              throw new Error('Bài nộp đã thay đổi. Hãy sao chép nhận xét rồi mở lại lượt mới nhất để chấm.');
            }
            await window.VF.api.update('essaySubmissions', sub.id, {
              gradedBy: user.id,
              rubricScores: scores,
              score: totalScore,
              teacherComment: comment || (latestInsight ? latestInsight.suggestedComment : ''),
              status: decision,
              wasLate: window.VF.submissions.wasLate(latest, liveTask),
              gradedAt: new Date().toISOString(),
            });
            delete gradeDrafts[sub.id];
            saveDrafts();
            const newAvg = await window.VF.api.recalcStudentEssayAvg(sub.studentId);
            window.VF.toast(
              `Đã lưu điểm ${totalScore.toFixed(2)}/10! Điểm TB mới của Học sinh: ${newAvg.toFixed(2)}.`,
              'success'
            );
            await loadAll();
            returnToQueue();
          },
          {
            loadingText: 'Đang lưu điểm...',
            errorContainer: errHost,
            fallbackMessage: 'Không thể lưu kết quả chấm bài. Điểm số và nhận xét bạn vừa nhập vẫn được giữ nguyên.',
          }
        );
      });
    }

    const handleFilterChange = () => {
      const visible = getFilteredSubmissions();
      if (!visible.length) { selectedSubId = null; renderGradingPanel(); }
      if (visible.length && !visible.some((s) => Number(s.id) === Number(selectedSubId))) {
        selectedSubId = Number(visible[0].id);
        renderGradingPanel();
      }
      renderQueue();
    };
    statusFilter.addEventListener('change', handleFilterChange);
    taskFilter.addEventListener('change', handleFilterChange);
    if (showHistoryToggle) showHistoryToggle.addEventListener('change', handleFilterChange);
    await loadAll();
    if (selectedSubId && Number(params.get('submissionId')) === selectedSubId) focusMobileEssay();
  });
})(window, document);
