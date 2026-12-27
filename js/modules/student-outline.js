/* ==========================================================================
   VĂNFLOW — LẬP DÀN Ý TỪNG BƯỚC TRỰC QUAN & KÉO-THẢ (js/modules/student-outline.js)
   Phụ trách chính: Đỗ Hoành Quang Huy (Cách truyền đạt 2 — Mục 11 · student-outline.html)
   ========================================================================== */

(function (window, document) {
  'use strict';

  document.addEventListener('DOMContentLoaded', async () => {
    const user = await window.VF.initRoleLayout({
      pageKey: 'student-outline',
      allowedRoles: ['student'],
      title: 'Lập dàn ý 3 bước trực quan',
      subtitle: 'Nạp khung gợi ý của Giáo viên, kéo-thả sắp xếp cây luận điểm — dẫn chứng và lưu dàn ý để viết bài.',
    });
    if (!user) return;

    const builderHost = document.getElementById('outlineBuilderHost');
    const savedListHost = document.getElementById('savedOutlinesHost');
    const params = new URLSearchParams(window.location.search);
    const paramWorkId = params.has('workId') ? Number(params.get('workId')) : 1;

    let works = [];
    let characters = [];
    let teacherOutlines = [];
    let myOutlines = [];

    // Trạng thái trình dựng dàn ý 3 bước
    let state = {
      editingId: null,
      step: 1, // 1: Tác phẩm & Mở bài | 2: Luận điểm kéo-thả | 3: Kết bài & Xem trước
      workId: paramWorkId,
      outlineId: null,
      title: '',
      intro: '',
      sections: [
        { id: 1, point: '', evidence: '' },
        { id: 2, point: '', evidence: '' },
      ],
      conclusion: '',
      status: 'draft',
    };

    let dragFromIdx = null;
    const AUTOSAVE_KEY = `vanflow_outline_autosave_v1_${user.id}`;
    const outlineKey = (workId, editingId) => `${AUTOSAVE_KEY}_${workId}_${editingId || 'new'}`;
    const MAX_HISTORY = 30;
    let undoStack = [];
    let redoStack = [];
    let autosaveTimer = null;
    let lastAutosavedAt = '';
    let pendingLocalDraft = null;
    let lastAnnouncement = '';

    function cloneStateSnapshot() {
      return {
        editingId: state.editingId,
        step: state.step,
        workId: state.workId,
        outlineId: state.outlineId,
        title: state.title,
        intro: state.intro,
        sections: state.sections.map((s) => ({ id: s.id, point: s.point, evidence: s.evidence })),
        conclusion: state.conclusion,
        status: state.status,
      };
    }

    function pushUndoSnapshot() {
      undoStack.push(cloneStateSnapshot());
      if (undoStack.length > MAX_HISTORY) undoStack.shift();
      redoStack = [];
    }

    function announceStatus(msg) {
      lastAnnouncement = msg;
      const live = document.getElementById('olLiveAnnouncer');
      if (live) {
        live.textContent = '';
        window.requestAnimationFrame(() => {
          live.textContent = msg;
        });
      }
    }

    let dirty = false;
    let storageError = false;

    function saveNotice() {
      if (storageError) return 'Không thể tự lưu. Hãy sao chép nội dung trước khi thoát.';
      if (dirty) return 'Đang lưu nháp…';
      return lastAutosavedAt ? 'Đã tự lưu lúc ' + lastAutosavedAt : 'Tự lưu khi gõ';
    }

    function updateSaveNotice() {
      const label = document.getElementById('olAutosaveStatus');
      if (label) label.textContent = saveNotice();
    }

    function flushAutosave() {
      clearTimeout(autosaveTimer);
      autosaveTimer = null;
      if (!dirty) return true;
      captureCurrentStepInputs();
      const snapshot = cloneStateSnapshot();
      const hasContent = snapshot.title.trim() || snapshot.intro.trim() || snapshot.conclusion.trim()
        || snapshot.sections.some(s => s.point.trim() || s.evidence.trim());
      const key = outlineKey(snapshot.workId, snapshot.editingId);
      const savedAt = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
      try {
        if (hasContent) localStorage.setItem(key, JSON.stringify({ savedAt, snapshot }));
        else localStorage.removeItem(key);
        lastAutosavedAt = hasContent ? savedAt : '';
        storageError = dirty = false;
      } catch (_) {
        storageError = true;
      }
      updateSaveNotice();
      return !storageError;
    }

    function scheduleAutosave() {
      dirty = true;
      clearTimeout(autosaveTimer);
      updateSaveNotice();
      autosaveTimer = setTimeout(flushAutosave, 420);
    }

    window.addEventListener('pagehide', flushAutosave);
    document.addEventListener('visibilitychange', () => { if (document.hidden) flushAutosave(); });

    function clearLocalAutosave(key = outlineKey(state.workId, state.editingId)) {
      clearTimeout(autosaveTimer);
      autosaveTimer = null;
      dirty = storageError = false;
      lastAutosavedAt = '';
      pendingLocalDraft = null;
      try { localStorage.removeItem(key); } catch (_) {}
    }

    function readPendingAutosave() {
      const key = outlineKey(state.workId, state.editingId);
      try {
        const current = localStorage.getItem(key);
        const raw = current || localStorage.getItem(AUTOSAVE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        const draft = parsed?.snapshot;
        if (!draft || Number(draft.workId) !== Number(state.workId) || Number(draft.editingId) !== Number(state.editingId)) return null;
        if (!Array.isArray(draft.sections) || !draft.sections.length || ![1,2,3].includes(draft.step)
          || ![draft.title, draft.intro, draft.conclusion].every(v => typeof v === 'string')
          || !draft.sections.every(s => s && typeof s.point === 'string' && typeof s.evidence === 'string')) return null;
        // Nháp v3.0 dùng một khóa cho mỗi người. Chỉ di chuyển khi khớp tác phẩm và dàn ý.
        if (!current) {
          try {
            localStorage.setItem(key, raw);
            localStorage.removeItem(AUTOSAVE_KEY);
          } catch (_) { /* Giữ nguyên nháp gốc nếu máy hết dung lượng. */ }
        }
        return parsed;
      } catch (_) { return null; }
    }

    function leaveOutline() {
      if (!flushAutosave()) {
        window.VF.toast(saveNotice(), 'error');
        return false;
      }
      undoStack = [];
      redoStack = [];
      pendingLocalDraft = null;
      lastAutosavedAt = lastAnnouncement = '';
      return true;
    }

    function updateOutlineAddress() {
      const url = new URL(location.href);
      url.searchParams.set('workId', String(state.workId));
      if (state.editingId) url.searchParams.set('outlineId', String(state.editingId));
      else url.searchParams.delete('outlineId');
      if (url.href !== location.href) {
        try { history.replaceState({}, '', url); } catch (_) {}
      }
    }

    function doUndo() {
      if (!undoStack.length) return;
      captureCurrentStepInputs();
      redoStack.push(cloneStateSnapshot());
      state = undoStack.pop();
      scheduleAutosave();
      renderBuilder();
      announceStatus('Đã hoàn tác thao tác dàn ý trước đó.');
      window.VF.toast('Đã hoàn tác thao tác vừa rồi.', 'info');
    }

    function doRedo() {
      if (!redoStack.length) return;
      captureCurrentStepInputs();
      undoStack.push(cloneStateSnapshot());
      state = redoStack.pop();
      scheduleAutosave();
      renderBuilder();
      announceStatus('Đã khôi phục thao tác vừa hoàn tác.');
      window.VF.toast('Đã làm lại thao tác vừa hoàn tác.', 'info');
    }

    let firstLoad = true;
    async function loadAll() {
      window.VF.renderLoading(builderHost, 'Đang tải khung dàn ý gợi ý và danh sách dàn ý cá nhân...');
      try {
        const [workList, charList, tplList, stuList, quizResList, subList, taskList] = await Promise.all([
          window.VF.api.getAll('works', { delay: 70 }),
          window.VF.api.getAll('characters', { ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('outlines', { delay: 60 }),
          window.VF.api.getAll('studentOutlines', { delay: 60 }),
          window.VF.api.getAll('quizResults', { ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('essaySubmissions', { ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('writingTasks', { ignoreDemoState: true, delay: 0 }),
        ]);

        works = workList;
        characters = charList;
        teacherOutlines = tplList.filter((o) => o.status === 'published');
        myOutlines = stuList
          .filter((o) => Number(o.studentId) === Number(user.id))
          .sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));

        if (window.VFToolkit && typeof window.VFToolkit.syncDerivedProgress === 'function') {
          window.VFToolkit.syncDerivedProgress({
            outlines: myOutlines,
            quizResults: quizResList.filter((q) => Number(q.studentId) === Number(user.id)),
            submissions: subList.filter((s) => Number(s.studentId) === Number(user.id)),
            tasks: taskList,
          });
        }

        if (!works.length) {
          window.VF.renderEmpty(builderHost, 'Chưa có tác phẩm để lập dàn ý', 'Không tìm thấy dữ liệu tác phẩm.');
          savedListHost.innerHTML = '';
          return;
        }

        if (firstLoad && params.has('outlineId')) {
          const existing = myOutlines.find(o => Number(o.id) === Number(params.get('outlineId')));
          if (!existing || (params.has('workId') && Number(existing.workId) !== state.workId)) {
            window.VF.renderEmpty(builderHost, 'Không tìm thấy dàn ý phù hợp', 'Chọn một dàn ý của bạn trong danh sách hoặc quay lại kho tác phẩm.', 'Kho tác phẩm',
              () => { location.href = window.VF.url('index.html') + '#homeCatalogSection'; });
            renderSavedList();
            return;
          }
          state = fromSavedOutline(existing);
        }
        if (!works.some(w => Number(w.id) === state.workId)) {
          window.VF.renderEmpty(builderHost, 'Không tìm thấy tác phẩm', 'Chọn một tác phẩm trong kho để lập dàn ý.', 'Kho tác phẩm',
            () => { location.href = window.VF.url('index.html') + '#homeCatalogSection'; });
          renderSavedList();
          return;
        }
        if (firstLoad) pendingLocalDraft = readPendingAutosave();
        firstLoad = false;

        renderBuilder();
        renderSavedList();
      } catch (err) {
        window.VF.renderError(builderHost, err.message, loadAll);
        savedListHost.innerHTML = '';
      }
    }

    function applyTeacherTemplate() {
      const tpl = teacherOutlines.find((o) => Number(o.workId) === Number(state.workId));
      if (!tpl) {
        window.VF.toast('Tác phẩm này hiện chưa có khung dàn ý gợi ý công khai từ Giáo viên.', 'error');
        return;
      }
      captureCurrentStepInputs();
      pushUndoSnapshot();
      state.outlineId = tpl.id;
      if (!state.title.trim()) state.title = `${tpl.title} (Bản cá nhân)`;
      state.intro = tpl.introHint || '';
      state.sections = (tpl.sections || []).map((s, idx) => ({
        id: idx + 1,
        point: s.point || '',
        evidence: s.evidence || '',
      }));
      state.conclusion = tpl.conclusionHint || '';
      scheduleAutosave();
      window.VF.toast(`Đã nạp khung gợi ý "${tpl.title}" — bạn có thể chỉnh sửa và kéo-thả tự do!`, 'success');
      renderBuilder();
    }

    function resetToNewOutline(saveHistory = false) {
      if (saveHistory) {
        captureCurrentStepInputs();
        pushUndoSnapshot();
      }
      state = {
        editingId: null,
        step: 1,
        workId: state.workId,
        outlineId: null,
        title: '',
        intro: '',
        sections: [
          { id: 1, point: '', evidence: '' },
          { id: 2, point: '', evidence: '' },
        ],
        conclusion: '',
        status: 'draft',
      };
      if (!saveHistory) pendingLocalDraft = readPendingAutosave();
      renderBuilder();
    }

    function captureCurrentStepInputs() {
      const titleEl = document.getElementById('olTitle');
      const introEl = document.getElementById('olIntro');
      const concEl = document.getElementById('olConclusion');

      if (titleEl) state.title = titleEl.value;
      if (introEl) state.intro = introEl.value;
      if (concEl) state.conclusion = concEl.value;

      document.querySelectorAll('[data-sec-idx]').forEach((card) => {
        const idx = Number(card.dataset.secIdx);
        if (!state.sections[idx]) return;
        const pInp = card.querySelector('[data-sec-field="point"]');
        const eInp = card.querySelector('[data-sec-field="evidence"]');
        if (pInp) state.sections[idx].point = pInp.value;
        if (eInp) state.sections[idx].evidence = eInp.value;
      });
    }

    function moveSection(fromIdx, toIdx, focusSelectorKind = null) {
      if (toIdx < 0 || toIdx >= state.sections.length || fromIdx === toIdx) return;
      captureCurrentStepInputs();
      pushUndoSnapshot();
      const [moved] = state.sections.splice(fromIdx, 1);
      state.sections.splice(toIdx, 0, moved);
      scheduleAutosave();
      renderBuilder();
      const msg = `Đã chuyển Luận điểm ${fromIdx + 1} sang vị trí ${toIdx + 1} / ${state.sections.length}.`;
      announceStatus(msg);
      window.VF.toast(msg);
      if (focusSelectorKind) {
        const nextBtn =
          builderHost.querySelector(`[data-${focusSelectorKind}="${toIdx}"]:not(:disabled)`) ||
          builderHost.querySelector(`#secPoint${toIdx}`);
        if (nextBtn) nextBtn.focus();
      }
    }

    async function saveOutline(targetStatus, triggerBtn = null) {
      captureCurrentStepInputs();

      const cleanSections = state.sections
        .map((s, i) => ({
          id: i + 1,
          point: String(s.point || '').trim(),
          evidence: String(s.evidence || '').trim(),
        }))
        .filter((s) => s.point || s.evidence);

      if (!state.title.trim() || state.title.trim().length < 4) {
        state.step = 1;
        renderBuilder();
        document.getElementById('olTitle')?.focus();
          window.VF.toast('Vui lòng nhập Tiêu đề dàn ý (tối thiểu 4 ký tự).', 'error');
        return;
      }

      if (targetStatus === 'done') {
        if (!state.intro.trim()) {
          state.step = 1;
          renderBuilder();
          document.getElementById('olIntro')?.focus();
          window.VF.toast('Hãy điền ý Mở bài trước khi đánh dấu Hoàn thành dàn ý.', 'error');
          return;
        }
        if (!cleanSections.length || cleanSections.some((s) => !s.point)) {
          state.step = 2;
          renderBuilder();
          document.getElementById('secPoint0')?.focus();
          window.VF.toast('Cần ít nhất 1 Luận điểm rõ ràng ở Thân bài.', 'error');
          return;
        }
        if (!state.conclusion.trim()) {
          state.step = 3;
          renderBuilder();
          document.getElementById('olConclusion')?.focus();
          window.VF.toast('Hãy điền ý Kết bài ở Bước 3 trước khi hoàn thành.', 'error');
          return;
        }
      }

      const sourceKey = outlineKey(state.workId, state.editingId);
      const payload = {
        studentId: user.id,
        workId: Number(state.workId),
        outlineId: state.outlineId || null,
        title: state.title.trim(),
        intro: state.intro.trim(),
        sections: cleanSections.length ? cleanSections : [{ id: 1, point: '', evidence: '' }],
        conclusion: state.conclusion.trim(),
        status: targetStatus,
      };

      const btnEl = triggerBtn || document.getElementById(targetStatus === 'done' ? 'btnSaveDone' : 'btnSaveDraft');
      await window.VF.withSubmitGuard(
        btnEl,
        async () => {
          if (state.editingId) {
            const current = await window.VF.api.getById('studentOutlines', state.editingId);
            if (Number(current?.studentId) !== Number(user.id) || Number(current.workId) !== payload.workId || current.status === 'archived') {
              throw new Error('Dàn ý đã thay đổi. Hãy giữ lại bản nháp và mở lại danh sách.');
            }
            await window.VF.api.update('studentOutlines', state.editingId, payload);
            window.VF.toast(
              targetStatus === 'done' ? 'Đã cập nhật & hoàn thành dàn ý!' : 'Đã lưu bản nháp dàn ý (chưa tính hoàn thành).',
              'success'
            );
          } else {
            const created = await window.VF.api.create('studentOutlines', payload);
            state.editingId = created.id;
            window.VF.toast(
              targetStatus === 'done' ? 'Đã tạo & hoàn thành dàn ý mới!' : 'Đã lưu nháp dàn ý mới (chưa tính hoàn thành).',
              'success'
            );
          }
          state.status = targetStatus;
          clearLocalAutosave(sourceKey);
          undoStack = [];
          redoStack = [];
          if (window.VFToolkit) {
            const workObj = works.find((w) => Number(w.id) === Number(state.workId));
            const meta = {
              title: workObj ? workObj.title : state.title,
              author: workObj ? workObj.author : '',
            };
            // CHỈ đánh dấu bước Dàn ý hoàn thành khi trạng thái thực sự là 'done' (KHÔNG đánh dấu khi lưu nháp 'draft')
            if (targetStatus === 'done') {
              window.VFToolkit.markWorkStep(state.workId, 'outline', true, meta, { source: 'derived' });
            } else {
              window.VFToolkit.recordStudyActivity({
                workId: state.workId,
                title: meta.title,
                author: meta.author,
                stepKey: 'outline',
              });
            }
          }
          await loadAll();
        },
        {
          loadingText: targetStatus === 'done' ? 'Đang lưu hoàn thành...' : 'Đang lưu nháp...',
          fallbackMessage: 'Không thể lưu dàn ý. Nội dung bạn đã nhập vẫn được giữ nguyên.',
        }
      );
    }

    /** Gom toàn bộ học liệu từ Bước 1–4 của tác phẩm để học sinh chọn nhập vào dàn ý (KHÔNG tự ghi đè bài cũ) */
    function getReferenceArtifactsForWork(workId) {
      const wid = Number(workId);
      const workObj = works.find((w) => Number(w.id) === wid);
      const workChars = characters.filter((c) => Number(c.workId) === wid);
      const analysisList = window.VFToolkit ? window.VFToolkit.getWorkArtifacts(wid, { artifactType: 'analysis_worksheet' }) : [];
      const quotations = window.VFToolkit ? window.VFToolkit.getWorkArtifacts(wid, { artifactType: 'quotation' }) : [];
      const mapInsights = window.VFToolkit ? window.VFToolkit.getWorkArtifacts(wid, { artifactType: 'map_insight' }) : [];
      const quizWeak = window.VFToolkit ? window.VFToolkit.getWorkArtifacts(wid, { artifactType: 'quiz_weakness' }) : [];
      const personalNotes = window.VFToolkit
        ? window.VFToolkit.loadState().bookmarks.filter((b) => b && b.id && b.id.startsWith(`pnote-${wid}-`))
        : [];
      return { workObj, workChars, analysisList, quotations, mapInsights, quizWeak, personalNotes };
    }

    function appendToIntro(text) {
      if (!text) return;
      captureCurrentStepInputs();
      pushUndoSnapshot();
      state.intro = state.intro.trim() ? `${state.intro.trim()}\n${text}` : text;
      scheduleAutosave();
      renderBuilder();
      window.VF.toast('Đã thêm học liệu vào phần I. Mở bài (giữ nguyên nội dung cũ)!', 'success');
    }

    function appendArgumentFromArtifact({ point, evidence }) {
      captureCurrentStepInputs();
      pushUndoSnapshot();
      // Nếu có sẵn 1 nhánh rỗng chưa nhập gì thì điền vào nhánh đó, ngược lại thêm nhánh mới (KHÔNG ghi đè nhánh có chữ)
      const emptyIdx = state.sections.findIndex((s) => !String(s.point || '').trim() && !String(s.evidence || '').trim());
      if (emptyIdx >= 0) {
        state.sections[emptyIdx] = { id: emptyIdx + 1, point: point || '', evidence: evidence || '' };
      } else {
        state.sections.push({ id: state.sections.length + 1, point: point || '', evidence: evidence || '' });
      }
      state.step = 2;
      scheduleAutosave();
      renderBuilder();
      window.VF.toast('Đã thêm luận điểm mới từ học liệu phân tích (không ghi đè dàn ý cũ)!', 'success');
    }

    function appendEvidenceToLastSection(evidenceText) {
      if (!evidenceText) return;
      captureCurrentStepInputs();
      pushUndoSnapshot();
      if (!state.sections.length) state.sections.push({ id: 1, point: '', evidence: '' });
      const target = state.sections[state.sections.length - 1];
      target.evidence = target.evidence.trim() ? `${target.evidence.trim()}\n• ${evidenceText}` : evidenceText;
      state.step = 2;
      scheduleAutosave();
      renderBuilder();
      window.VF.toast(`Đã chèn dẫn chứng vào Luận điểm ${state.sections.length}!`, 'success');
    }

    function renderArtifactReferencePanel(workObj) {
      if (!workObj) return '';
      const ref = getReferenceArtifactsForWork(workObj.id);
      const totalSaved =
        ref.analysisList.length + ref.quotations.length + ref.mapInsights.length + ref.personalNotes.length;
      return `
        <details class="vf-fold vf-ref-artifacts mb-3" ${totalSaved > 0 || ref.quizWeak.length > 0 ? 'open' : ''}>
          <summary class="vf-ref-artifacts__summary">
            <span>${window.VF.icon('bookmark')} <strong>Học liệu bước 1–4</strong> · ${totalSaved} mục</span>
          </summary>
          <div class="vf-ref-artifacts__body">
            ${
              ref.quizWeak.length
                ? `
              <div class="outline-item mb-2" style="margin-top:0; border-left-color:var(--color-warning); background:var(--color-warning-bg);">
                <strong class="text-sm" style="color:var(--color-warning);">${window.VF.icon('bulb')} Nhắc từ Bước 4 (Quiz):</strong>
                <div class="text-sm">${window.VF.escapeHtml(ref.quizWeak[0].content)}</div>
              </div>
            `
                : ''
            }

            <div class="outline-item mb-2" style="margin-top:0;">
              <div class="flex-between" style="flex-wrap:wrap; gap:8px;">
                <div class="text-sm"><strong>Chủ đề chính tác phẩm:</strong> ${window.VF.escapeHtml(workObj.theme || '—')}</div>
                <button type="button" class="btn btn--sm" data-ol-add-intro="${window.VF.escapeHtml('Vấn đề nghị luận trọng tâm: ' + (workObj.theme || ''))}">+ Gợi ý luận đề vào Mở bài</button>
              </div>
            </div>

            ${
              ref.analysisList.length
                ? `
              <div class="mb-2">
                <div class="text-sm" style="font-weight:700; margin-bottom:6px; color:var(--color-primary);">Phiếu phân tích từ Bước 3 (${ref.analysisList.length}):</div>
                <div style="display:grid; gap:8px;">
                  ${ref.analysisList
                    .map((a) => {
                      const d = a.data || {};
                      const evCombo = [d.evidence, d.explanation, d.significance].filter(Boolean).join(' — ');
                      return `
                        <div class="outline-item" style="margin:0; padding:10px 12px;">
                          <div class="flex-between mb-1" style="flex-wrap:wrap; gap:6px;">
                            <strong class="text-sm">${window.VF.escapeHtml(d.mainIdea || a.title)}</strong>
                            <div class="flex-gap">
                              ${d.category === 'theme' ? `<button type="button" class="btn btn--sm" data-ol-add-intro="${window.VF.escapeHtml(d.mainIdea || a.content)}">→ Mở bài</button>` : ''}
                              <button type="button" class="btn btn--primary btn--sm" data-ol-add-arg-point="${window.VF.escapeHtml(d.mainIdea || a.title)}" data-ol-add-arg-ev="${window.VF.escapeHtml(evCombo)}">+ Thêm thành Luận điểm</button>
                            </div>
                          </div>
                          ${evCombo ? `<div class="text-sm text-muted">${window.VF.escapeHtml(evCombo)}</div>` : ''}
                        </div>
                      `;
                    })
                    .join('')}
                </div>
              </div>
            `
                : `<p class="text-sm text-muted mb-2">Chưa có phiếu phân tích ở Bước 3 cho tác phẩm này. <a href="${window.VF.url('student-work-view.html')}?workId=${workObj.id}&amp;tab=analysis">Mở Bước 3 Phân tích →</a></p>`
            }

            ${
              ref.quotations.length || ref.personalNotes.length
                ? `
              <div class="mb-2">
                <div class="text-sm" style="font-weight:700; margin-bottom:6px;">Trích dẫn &amp; Ghi chú từ Bước 1 (${ref.quotations.length + ref.personalNotes.length}):</div>
                <div style="display:grid; gap:6px;">
                  ${[...ref.quotations.map((q) => q.content), ...ref.personalNotes.map((n) => n.content)]
                    .map(
                      (txt) => `
                    <div class="flex-between" style="gap:8px; padding:7px 10px; border-radius:var(--radius-sm); background:var(--bg-surface); border:1px solid var(--border-color);">
                      <span class="text-sm" style="flex:1; min-width:0;">“${window.VF.escapeHtml(txt)}”</span>
                      <button type="button" class="btn btn--sm" data-ol-add-ev="${window.VF.escapeHtml(txt)}">+ Chèn dẫn chứng</button>
                    </div>
                  `
                    )
                    .join('')}
                </div>
              </div>
            `
                : ''
            }

            ${
              ref.mapInsights.length || ref.workChars.length
                ? `
              <div>
                <div class="text-sm" style="font-weight:700; margin-bottom:6px;">Nhân vật &amp; Điểm nhấn Bản đồ Bước 2:</div>
                <div class="flex-gap">
                  ${ref.mapInsights
                    .map(
                      (m) =>
                        `<button type="button" class="btn btn--sm" data-ol-add-arg-point="${window.VF.escapeHtml((m.data && m.data.label) || m.title)}" data-ol-add-arg-ev="${window.VF.escapeHtml(m.content)}">+ ${window.VF.escapeHtml((m.data && m.data.label) || m.title)}</button>`
                    )
                    .join('')}
                  ${ref.workChars
                    .map(
                      (c) =>
                        `<button type="button" class="btn btn--sm" data-ol-add-arg-point="${window.VF.escapeHtml('Phân tích nhân vật ' + c.name)}" data-ol-add-arg-ev="${window.VF.escapeHtml(c.detail + (c.quote ? ' — Trích dẫn: “' + c.quote + '”' : ''))}">+ Nhân vật ${window.VF.escapeHtml(c.name)}</button>`
                    )
                    .join('')}
                </div>
              </div>
            `
                : ''
            }
          </div>
        </details>
      `;
    }

    function renderBuilder() {
      updateOutlineAddress();
      const workObj = works.find((w) => Number(w.id) === Number(state.workId)) || works[0];
      const hasTemplate = teacherOutlines.some((o) => Number(o.workId) === Number(state.workId));

      const spHost = document.getElementById('outlineStudyPathHost');
      if (spHost && workObj && window.VFToolkit) {
        window.VFToolkit.recordStudyActivity({
          workId: workObj.id,
          title: workObj.title,
          author: workObj.author,
          stepKey: 'outline',
        });
        window.VFToolkit.renderWorkStudyPath(spHost, workObj, {
          activeStep: 'outline',
          isStudent: true,
        });
      }

      let stepBody = '';
      if (state.step === 1) {
        stepBody = `
          <div class="form-group">
            <label class="form-label" for="olWorkId">Tác phẩm trọng tâm</label>
            <select id="olWorkId" class="form-control">
              ${works
                .map(
                  (w) =>
                    `<option value="${w.id}" ${Number(w.id) === Number(state.workId) ? 'selected' : ''}>Văn ${w.gradeLevel} · ${window.VF.escapeHtml(w.title)} (${window.VF.escapeHtml(w.author)})</option>`
                )
                .join('')}
            </select>
          </div>
          <div class="flex-between mb-2" style="padding:10px 12px; border-radius:var(--radius-sm); background:var(--bg-subtle); border:1px solid var(--border-color);">
            <span class="text-sm">
              ${
                hasTemplate
                  ? 'Giáo viên đã biên soạn sẵn <strong>Khung dàn ý gợi ý</strong> cho tác phẩm này.'
                  : 'Tác phẩm này chưa có khung gợi ý — bạn có thể tự xây cây luận điểm bên dưới.'
              }
            </span>
            <button type="button" id="btnLoadTemplate" class="btn btn--secondary btn--sm" ${hasTemplate ? '' : 'disabled'}>
              ${window.VF.icon('spark')} Nạp khung gợi ý GV
            </button>
          </div>
          <div class="form-group">
            <label class="form-label" for="olTitle">Tiêu đề dàn ý cá nhân</label>
            <input id="olTitle" class="form-control" type="text" value="${window.VF.escapeHtml(state.title)}" placeholder="Ví dụ: Dàn ý phân tích sức sống tiềm tàng của Mị">
          </div>
          <div class="form-group">
            <label class="form-label" for="olIntro">I. Mở bài (Dẫn dắt tác giả, tác phẩm và vấn đề nghị luận)</label>
            <textarea id="olIntro" class="form-control" placeholder="Nêu nét chính về tác giả, xuất xứ tác phẩm và luận đề cần phân tích...">${window.VF.escapeHtml(state.intro)}</textarea>
          </div>
        `;
      } else if (state.step === 2) {
        stepBody = `
          <div class="flex-between mb-2">
            <div>
              <strong>II. Cây Luận điểm &amp; Dẫn chứng (${state.sections.length} nhánh)</strong>
              <p class="text-sm text-muted" style="margin:2px 0 0;">Kéo-thả thẻ bằng tay nắm, bấm nút ↑ / ↓ trên điện thoại hoặc nhấn <strong>Alt + ↑/↓</strong> để sắp xếp mạch lập luận.</p>
            </div>
            <button type="button" id="btnAddSection" class="btn btn--primary btn--sm">+ Thêm luận điểm</button>
          </div>

          <div id="outlineDragList">
            ${state.sections
              .map(
                (sec, idx) => `
              <div class="outline-item" draggable="true" data-sec-idx="${idx}">
                <div class="flex-between mb-2">
                  <span class="badge badge--primary outline-drag-handle" title="Kéo để sắp xếp lại vị trí">${window.VF.icon('grip')} Luận điểm ${idx + 1}</span>
                  <div class="flex-gap">
                    <button type="button" class="btn btn--sm" data-move-up="${idx}" ${idx === 0 ? 'disabled' : ''} aria-label="Đưa luận điểm ${idx + 1} lên trên">↑</button>
                    <button type="button" class="btn btn--sm" data-move-down="${idx}" ${idx === state.sections.length - 1 ? 'disabled' : ''} aria-label="Đưa luận điểm ${idx + 1} xuống dưới">↓</button>
                    <button type="button" class="btn btn--danger btn--sm" data-del-sec="${idx}" ${state.sections.length <= 1 ? 'disabled' : ''}>Xóa nhánh</button>
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label" for="secPoint${idx}">Luận điểm chính</label>
                  <input id="secPoint${idx}" class="form-control" data-sec-field="point" type="text" value="${window.VF.escapeHtml(sec.point)}" placeholder="Ví dụ: Sức sống trỗi dậy trong đêm tình mùa xuân">
                </div>
                <div class="form-group" style="margin-bottom:0;">
                  <label class="form-label" for="secEv${idx}">Dẫn chứng &amp; Chi tiết nghệ thuật</label>
                  <textarea id="secEv${idx}" class="form-control" style="min-height:74px;" data-sec-field="evidence" placeholder="Trích chi tiết đắt giá, câu văn/câu thơ và phân tích nghệ thuật...">${window.VF.escapeHtml(sec.evidence)}</textarea>
                </div>
              </div>
            `
              )
              .join('')}
          </div>
        `;
      } else {
        stepBody = `
          <div class="form-group">
            <label class="form-label" for="olConclusion">III. Kết bài (Khẳng định giá trị tư tưởng &amp; nghệ thuật)</label>
            <textarea id="olConclusion" class="form-control" placeholder="Khái quát lại vấn đề, khẳng định tài năng nghệ thuật và giá trị nhân đạo của tác giả...">${window.VF.escapeHtml(state.conclusion)}</textarea>
          </div>

          <div class="card" style="background:var(--bg-elevated); border-left:4px solid var(--color-primary);">
            <div class="flex-between mb-2">
              <h3 class="card__title">Xem trước Cây dàn ý hoàn chỉnh</h3>
              <span class="badge badge--neutral">${window.VF.escapeHtml(workObj ? workObj.title : '')}</span>
            </div>
            <p class="text-sm"><strong>Tiêu đề:</strong> ${window.VF.escapeHtml(state.title || '(Chưa nhập tiêu đề)')}</p>
            <p class="text-sm"><strong>I. Mở bài:</strong> ${window.VF.escapeHtml(state.intro || '(Chưa nhập mở bài)')}</p>
            <div class="text-sm mb-2">
              <strong>II. Thân bài:</strong>
              <ol style="margin:6px 0 0; padding-left:20px;">
                ${state.sections
                  .map(
                    (s) => `
                  <li style="margin-bottom:6px;">
                    <strong>${window.VF.escapeHtml(s.point || '(Chưa nhập luận điểm)')}</strong>
                    <div class="text-muted">↳ Dẫn chứng: ${window.VF.escapeHtml(s.evidence || '(Chưa nhập dẫn chứng)')}</div>
                  </li>
                `
                  )
                  .join('')}
              </ol>
            </div>
            <p class="text-sm" style="margin-bottom:0;"><strong>III. Kết bài:</strong> ${window.VF.escapeHtml(state.conclusion || '(Chưa nhập kết bài)')}</p>
          </div>
        `;
      }

      builderHost.innerHTML = `
        <div id="olLiveAnnouncer" class="sr-only" aria-live="polite" aria-atomic="true">${window.VF.escapeHtml(lastAnnouncement)}</div>
        ${
          pendingLocalDraft
            ? `
          <div id="olRestoreNotice" class="outline-item flex-between mb-2" style="background:var(--color-primary-soft); border-color:var(--color-primary);" role="status">
            <div class="text-sm">
              <strong>Tìm thấy bản nháp dàn ý tự lưu cục bộ</strong> (lúc ${window.VF.escapeHtml(pendingLocalDraft.savedAt || 'gần đây')}${pendingLocalDraft.snapshot.title ? ` · “${window.VF.escapeHtml(pendingLocalDraft.snapshot.title)}”` : ''}).
            </div>
            <div class="flex-gap">
              <button type="button" id="btnRestoreOlDraft" class="btn btn--primary btn--sm">Khôi phục bản nháp</button>
              <button type="button" id="btnDismissOlDraft" class="btn btn--sm">Bỏ qua</button>
            </div>
          </div>
        `
            : ''
        }
        <div class="flex-between mb-2">
          <div>
            <h2 class="card__title">${state.editingId ? 'Đang chỉnh sửa dàn ý #' + state.editingId : 'Dàn ý cá nhân'}</h2>
            <p class="text-sm text-muted" style="margin:2px 0 0;">${window.VF.escapeHtml(workObj.title)}</p>
          </div>
          <div class="flex-gap vf-outline-tools">
            <button type="button" id="btnOlUndo" class="btn btn--sm" ${undoStack.length ? '' : 'disabled'} title="Hoàn tác (Ctrl+Z)" aria-label="Hoàn tác thao tác trước">↶ Hoàn tác</button>
            <button type="button" id="btnOlRedo" class="btn btn--sm" ${redoStack.length ? '' : 'disabled'} title="Làm lại (Ctrl+Y)" aria-label="Làm lại thao tác">↷ Làm lại</button>
            <button type="button" id="btnOlReset" class="btn btn--sm vf-reset-outline" title="Xóa trắng biểu mẫu đang soạn">Đặt lại</button>
            ${state.editingId ? '<button type="button" id="btnNewOutline" class="btn btn--sm">+ Tạo dàn ý mới</button>' : ''}
          </div>
        </div>

        <ol class="stepper" aria-label="Tiến trình lập dàn ý 3 bước">
          <li class="stepper__item ${state.step === 1 ? 'is-active' : state.step > 1 ? 'is-done' : ''}" data-goto-step="1" tabindex="0" role="button" ${state.step === 1 ? 'aria-current="step"' : ''} style="cursor:pointer;">1. Mở bài</li>
          <li class="stepper__item ${state.step === 2 ? 'is-active' : state.step > 2 ? 'is-done' : ''}" data-goto-step="2" tabindex="0" role="button" ${state.step === 2 ? 'aria-current="step"' : ''} style="cursor:pointer;">2. Thân bài</li>
          <li class="stepper__item ${state.step === 3 ? 'is-active' : ''}" data-goto-step="3" tabindex="0" role="button" ${state.step === 3 ? 'aria-current="step"' : ''} style="cursor:pointer;">3. Kết bài</li>
        </ol>

        ${renderArtifactReferencePanel(workObj)}

        <div class="vf-outline-step">${stepBody}</div>

        <div class="flex-between mt-3" style="padding-top:14px; border-top:1px solid var(--border-color);">
          <div class="flex-gap">
            <button type="button" id="btnStepPrev" class="btn btn--sm" ${state.step === 1 ? 'disabled' : ''}>← Bước trước</button>
            <button type="button" id="btnStepNext" class="btn btn--secondary btn--sm" ${state.step === 3 ? 'disabled' : ''}>Bước tiếp theo →</button>
            <span id="olAutosaveStatus" class="vf-autosave-pill" role="status">${window.VF.escapeHtml(saveNotice())}</span>
          </div>
          <div class="flex-gap">
            <button type="button" id="btnSaveDraft" class="btn btn--sm">Lưu nháp</button>
            <button type="button" id="btnSaveDone" class="btn btn--primary btn--sm">Hoàn thành &amp; Lưu dàn ý</button>
          </div>
        </div>
      `;

      bindBuilderEvents();
    }

    function bindBuilderEvents() {
      const btnRestoreDraft = document.getElementById('btnRestoreOlDraft');
      if (btnRestoreDraft && pendingLocalDraft) {
        btnRestoreDraft.addEventListener('click', () => {
          captureCurrentStepInputs();
          pushUndoSnapshot();
          state = pendingLocalDraft.snapshot;
          lastAutosavedAt = pendingLocalDraft.savedAt || '';
          pendingLocalDraft = null;
          renderBuilder();
          window.VF.toast('Đã khôi phục bản nháp dàn ý cục bộ!', 'success');
        });
      }
      const btnDismissDraft = document.getElementById('btnDismissOlDraft');
      if (btnDismissDraft) {
        btnDismissDraft.addEventListener('click', () => {
          pendingLocalDraft = null;
          captureCurrentStepInputs();
          renderBuilder();
        });
      }

      const btnUndo = document.getElementById('btnOlUndo');
      if (btnUndo) btnUndo.addEventListener('click', doUndo);
      const btnRedo = document.getElementById('btnOlRedo');
      if (btnRedo) btnRedo.addEventListener('click', doRedo);
      const btnReset = document.getElementById('btnOlReset');
      if (btnReset) {
        btnReset.addEventListener('click', async () => {
          const ok = await window.VF.confirmDialog({
            title: 'Đặt lại dàn ý đang soạn?',
            message: 'Các nội dung chưa lưu trong khung dựng dàn ý hiện tại sẽ được xóa trắng (bạn vẫn có thể bấm Hoàn tác ngay sau đó).',
            confirmLabel: 'Đặt lại',
            cancelLabel: 'Giữ lại',
            danger: true,
          });
          if (!ok) return;
          clearLocalAutosave();
          resetToNewOutline(true);
          window.VF.toast('Đã đặt lại khung dàn ý mới.', 'info');
        });
      }

      const btnNew = document.getElementById('btnNewOutline');
      if (btnNew) btnNew.addEventListener('click', () => {
        if (leaveOutline()) resetToNewOutline();
      });

      const workSel = document.getElementById('olWorkId');
      if (workSel) {
        workSel.addEventListener('change', () => {
          const next = Number(workSel.value);
          if (next === state.workId) return;
          if (!leaveOutline()) {
            workSel.value = String(state.workId);
            return;
          }
          state.workId = next;
          resetToNewOutline();
          document.getElementById('olWorkId')?.focus({ preventScroll: true });
        });
      }

      builderHost.querySelectorAll('input, textarea').forEach((field) => {
        field.addEventListener('input', () => {
          if (pendingLocalDraft) {
            pendingLocalDraft = null;
            document.getElementById('olRestoreNotice')?.remove();
          }
          scheduleAutosave();
        });
      });

      const btnTpl = document.getElementById('btnLoadTemplate');
      if (btnTpl) btnTpl.addEventListener('click', applyTeacherTemplate);

      // Gắn sự kiện chèn có chọn lọc từ Học liệu Bước 1-4 (KHÔNG tự ghi đè dàn ý cũ)
      builderHost.querySelectorAll('[data-ol-add-intro]').forEach((b) => {
        b.addEventListener('click', () => appendToIntro(b.dataset.olAddIntro));
      });
      builderHost.querySelectorAll('[data-ol-add-arg-point]').forEach((b) => {
        b.addEventListener('click', () =>
          appendArgumentFromArtifact({
            point: b.dataset.olAddArgPoint || '',
            evidence: b.dataset.olAddArgEv || '',
          })
        );
      });
      builderHost.querySelectorAll('[data-ol-add-ev]').forEach((b) => {
        b.addEventListener('click', () => appendEvidenceToLastSection(b.dataset.olAddEv));
      });

      const btnAdd = document.getElementById('btnAddSection');
      if (btnAdd) {
        btnAdd.addEventListener('click', () => {
          captureCurrentStepInputs();
          pushUndoSnapshot();
          state.sections.push({ id: state.sections.length + 1, point: '', evidence: '' });
          scheduleAutosave();
          renderBuilder();
          const newInp = document.getElementById(`secPoint${state.sections.length - 1}`);
          if (newInp) newInp.focus();
          announceStatus(`Đã thêm Luận điểm ${state.sections.length}.`);
        });
      }

      function goToPart(part) {
        if (part === state.step || part < 1 || part > 3) return;
        captureCurrentStepInputs();
        state.step = part;
        renderBuilder();
        const target = builderHost.querySelector('[data-goto-step][aria-current="step"]');
        target.focus({ preventScroll: true });
        const box = target.getBoundingClientRect();
        if (box.top < 80 || box.bottom > window.innerHeight) {
          target.scrollIntoView({ block: 'start' });
        }
      }

      builderHost.querySelectorAll('[data-goto-step]').forEach(el => {
        const part = Number(el.dataset.gotoStep);
        el.addEventListener('click', () => goToPart(part));
        el.addEventListener('keydown', e => {
          if (['Enter', ' ', 'ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) {
            e.preventDefault();
            goToPart(({ ArrowRight: part + 1, ArrowLeft: part - 1, Home: 1, End: 3 })[e.key] || part);
          }
        });
      });

      document.getElementById('btnStepPrev').addEventListener('click', () => goToPart(state.step - 1));
      document.getElementById('btnStepNext').addEventListener('click', () => goToPart(state.step + 1));

      document.getElementById('btnSaveDraft').addEventListener('click', (e) => saveOutline('draft', e.currentTarget));
      document.getElementById('btnSaveDone').addEventListener('click', (e) => saveOutline('done', e.currentTarget));

      // Nút di chuyển ↑ / ↓, phím tắt Alt+↑/↓ & Xóa nhánh
      builderHost.querySelectorAll('[data-move-up]').forEach((b) =>
        b.addEventListener('click', () =>
          moveSection(Number(b.dataset.moveUp), Number(b.dataset.moveUp) - 1, 'move-up')
        )
      );
      builderHost.querySelectorAll('[data-move-down]').forEach((b) =>
        b.addEventListener('click', () =>
          moveSection(Number(b.dataset.moveDown), Number(b.dataset.moveDown) + 1, 'move-down')
        )
      );
      builderHost.querySelectorAll('[data-del-sec]').forEach((b) =>
        b.addEventListener('click', () => {
          if (state.sections.length <= 1) return;
          const delIdx = Number(b.dataset.delSec);
          captureCurrentStepInputs();
          pushUndoSnapshot();
          state.sections.splice(delIdx, 1);
          scheduleAutosave();
          renderBuilder();
          announceStatus(`Đã xóa Luận điểm ${delIdx + 1}. Còn ${state.sections.length} luận điểm.`);
        })
      );

      // Sự kiện Kéo-Thả HTML5 Drag and Drop + phím tắt Alt+ArrowUp / Alt+ArrowDown
      builderHost.querySelectorAll('#outlineDragList [data-sec-idx]').forEach((item) => {
        item.addEventListener('dragstart', (e) => {
          dragFromIdx = Number(item.dataset.secIdx);
          item.classList.add('is-dragging');
          if (e.dataTransfer) {
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', String(dragFromIdx));
          }
        });
        item.addEventListener('dragend', () => {
          item.classList.remove('is-dragging');
          dragFromIdx = null;
        });
        item.addEventListener('dragover', (e) => {
          e.preventDefault();
          item.classList.add('is-dragover');
        });
        item.addEventListener('dragleave', () => item.classList.remove('is-dragover'));
        item.addEventListener('drop', (e) => {
          e.preventDefault();
          item.classList.remove('is-dragover');
          const toIdx = Number(item.dataset.secIdx);
          if (dragFromIdx !== null && dragFromIdx !== toIdx) {
            moveSection(dragFromIdx, toIdx);
          }
          dragFromIdx = null;
        });
        item.addEventListener('keydown', (e) => {
          if (!e.altKey) return;
          const curIdx = Number(item.dataset.secIdx);
          if (e.key === 'ArrowUp' && curIdx > 0) {
            e.preventDefault();
            moveSection(curIdx, curIdx - 1, 'move-up');
          } else if (e.key === 'ArrowDown' && curIdx < state.sections.length - 1) {
            e.preventDefault();
            moveSection(curIdx, curIdx + 1, 'move-down');
          }
        });
      });
    }

    function fromSavedOutline(ol) {
      return {
        editingId: ol.id, step: 1, workId: Number(ol.workId), outlineId: ol.outlineId || null,
        title: ol.title || '', intro: ol.intro || '', conclusion: ol.conclusion || '', status: ol.status || 'draft',
        sections: (ol.sections?.length ? ol.sections : [{}]).map((s, i) => ({
          id: i + 1, point: s.point || '', evidence: s.evidence || '',
        })),
      };
    }

    function renderSavedList() {
      const workMap = new Map(works.map((w) => [Number(w.id), w]));
      if (!myOutlines.length) {
        window.VF.renderEmpty(
          savedListHost,
          'Chưa có dàn ý cá nhân',
          'Hãy bắt đầu lập dàn ý ở khung bên trái hoặc nạp khung gợi ý từ Giáo viên.'
        );
        return;
      }

      savedListHost.innerHTML = myOutlines
        .map((ol) => {
          const w = workMap.get(Number(ol.workId));
          return `
            <article class="outline-item">
              <div class="flex-between mb-2">
                <strong>${window.VF.escapeHtml(ol.title)}</strong>
                ${window.VF.statusBadge(ol.status)}
              </div>
              <p class="text-sm text-muted" style="margin:0 0 8px;">
                ${window.VF.escapeHtml(w ? w.title : 'Tác phẩm #' + ol.workId)} · ${(ol.sections || []).length} luận điểm · ${window.VF.formatDate(ol.updatedAt)}
              </p>
              <div class="flex-gap">
                <button type="button" class="btn btn--sm" data-edit-ol="${ol.id}">Chỉnh sửa</button>
                <a class="btn btn--primary btn--sm" href="${window.VF.url('student-writing.html')}?outlineId=${ol.id}">Viết bài từ dàn ý →</a>
                <button type="button" class="btn btn--danger btn--sm" data-archive-ol="${ol.id}">Lưu trữ</button>
              </div>
            </article>
          `;
        })
        .join('');

      savedListHost.querySelectorAll('[data-edit-ol]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ol = myOutlines.find((x) => Number(x.id) === Number(btn.dataset.editOl));
          if (!ol) return;
          if (!works.some(w => Number(w.id) === Number(ol.workId))) {
            window.VF.toast('Tác phẩm của dàn ý này đã được lưu trữ.', 'info');
            return;
          }
          if (!leaveOutline()) return;
          firstLoad = false;
          state = fromSavedOutline(ol);
          pendingLocalDraft = readPendingAutosave();
          renderBuilder();
          (document.getElementById('btnRestoreOlDraft') || document.getElementById('olTitle'))?.focus();
          window.VF.toast(`Đang mở chỉnh sửa "${ol.title}".`);
        });
      });

      savedListHost.querySelectorAll('[data-archive-ol]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const id = Number(btn.dataset.archiveOl);
          const target = myOutlines.find((x) => Number(x.id) === id);
          const ok = await window.VF.confirmDialog({
            title: 'Lưu trữ dàn ý cá nhân?',
            message: `Dàn ý "${target ? target.title : '#' + id}" sẽ được chuyển sang trạng thái lưu trữ và ẩn khỏi danh sách đang dùng.`,
            confirmLabel: 'Lưu trữ',
            cancelLabel: 'Hủy',
            danger: true,
          });
          if (!ok) return;
          if (Number(state.editingId) !== id && !flushAutosave()) return;
          await window.VF.api.archive('studentOutlines', id, 'archived');
          if (Number(state.editingId) === id) {
            clearLocalAutosave();
            undoStack = [];
            redoStack = [];
            resetToNewOutline();
          }
          window.VF.toast('Đã lưu trữ mềm dàn ý cá nhân!', 'success');
          await loadAll();
        });
      });
    }

    // Phím tắt Ctrl+Z / Ctrl+Y cho Hoàn tác / Làm lại cấu trúc dàn ý (khi không gõ trong ô văn bản)
    document.addEventListener('keydown', (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const tag = (document.activeElement && document.activeElement.tagName) || '';
      if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
      if (e.key.toLowerCase() === 'z' && !e.shiftKey) {
        if (undoStack.length) {
          e.preventDefault();
          doUndo();
        }
      } else if (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey)) {
        if (redoStack.length) {
          e.preventDefault();
          doRedo();
        }
      }
    });

    await loadAll();
  });
})(window, document);
