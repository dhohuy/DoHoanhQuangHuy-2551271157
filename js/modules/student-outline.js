/* ==========================================================================
   MODULE MÀN HÌNH 06: LẬP DÀN Ý BÀI VĂN THEO BƯỚC & KÉO THẢ LUẬN ĐIỂM
   (js/modules/student-outline.js) — ĐIỂM NHẤN TRUYỀN ĐẠT #2 (MỤC 11)
   Tệp HTML: pages/student-outline.html | Vai trò: Học sinh | CRUD: C/R/U | SV1
   ========================================================================== */

(function () {
  'use strict';

  const host = document.getElementById('outlineWorkspaceHost');
  const workSelect = document.getElementById('outlineWorkSelect');
  const savedSelect = document.getElementById('mySavedOutlineSelect');
  const newOutlineBtn = document.getElementById('newOutlineBtn');

  let currentUser = null;
  let works = [];
  let teacherOutlines = [];
  let myOutlines = [];

  let currentStep = 0; // 0 = Mở bài, 1 = Thân bài, 2 = Kết bài
  let dragSectionIndex = null;
  let draft = {
    id: null,
    workId: 1,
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

  async function initData() {
    VF.renderLoading(host, 'Đang tải khung gợi ý dàn ý và bản lưu cá nhân...');
    try {
      const [wList, tOutlines, sOutlines] = await Promise.all([
        VanFlowAPI.getAll('works', { filters: { status: 'published' } }),
        VanFlowAPI.getAll('outlines', { filters: { status: 'published' }, ignoreDemoState: true }),
        VanFlowAPI.getAll('studentOutlines', { filters: { studentId: currentUser.id }, ignoreDemoState: true }),
      ]);

      works = wList;
      teacherOutlines = tOutlines;
      myOutlines = sOutlines;

      if (!works.length) {
        VF.renderEmpty(host, 'Chưa có tác phẩm để lập dàn ý', 'Khôi phục dữ liệu hoặc chọn chế độ bình thường.');
        return;
      }

      const params = new URLSearchParams(window.location.search);
      const reqWorkId = Number(params.get('workId')) || works[0].id;

      workSelect.innerHTML = works
        .map((w) => `<option value="${w.id}" ${Number(w.id) === Number(reqWorkId) ? 'selected' : ''}>${VF.escapeHtml(w.title)} — ${VF.escapeHtml(w.author)}</option>`)
        .join('');

      refreshSavedDropdown();
      loadOrResetDraftForWork(Number(workSelect.value));
    } catch (err) {
      VF.renderError(host, err.message, initData);
    }
  }

  function refreshSavedDropdown(selectedId) {
    const workId = Number(workSelect.value);
    const list = myOutlines.filter((o) => Number(o.workId) === workId);
    savedSelect.innerHTML = [
      '<option value="new">— Đang soạn dàn ý mới —</option>',
      ...list.map(
        (o) =>
          `<option value="${o.id}" ${Number(o.id) === Number(selectedId) ? 'selected' : ''}>${VF.escapeHtml(o.title)} (${o.status === 'done' ? 'Hoàn thành' : 'Nháp'})</option>`
      ),
    ].join('');
  }

  function loadOrResetDraftForWork(workId) {
    const existing = myOutlines.find((o) => Number(o.workId) === Number(workId));
    if (existing) {
      savedSelect.value = String(existing.id);
      loadSavedOutline(existing.id);
    } else {
      startFreshDraft(workId);
    }
  }

  function startFreshDraft(workId) {
    const work = works.find((w) => Number(w.id) === Number(workId));
    const guide = teacherOutlines.find((o) => Number(o.workId) === Number(workId));
    currentStep = 0;
    draft = {
      id: null,
      workId: Number(workId),
      outlineId: guide ? guide.id : null,
      title: work ? `Dàn ý cá nhân: Phân tích ${work.title}` : 'Dàn ý bài nghị luận mới',
      intro: '',
      sections: [
        { id: Date.now(), point: '', evidence: '' },
        { id: Date.now() + 1, point: '', evidence: '' },
      ],
      conclusion: '',
      status: 'draft',
    };
    savedSelect.value = 'new';
    renderWorkspace();
  }

  function loadSavedOutline(outlineId) {
    const found = myOutlines.find((o) => Number(o.id) === Number(outlineId));
    if (!found) {
      startFreshDraft(Number(workSelect.value));
      return;
    }
    currentStep = 0;
    draft = JSON.parse(JSON.stringify(found));
    if (!Array.isArray(draft.sections) || !draft.sections.length) {
      draft.sections = [{ id: 1, point: '', evidence: '' }];
    }
    renderWorkspace();
  }

  function renderWorkspace() {
    const guide = teacherOutlines.find((o) => Number(o.workId) === Number(draft.workId));
    const steps = ['Bước 1: Mở bài', 'Bước 2: Thân bài (Luận điểm & Dẫn chứng)', 'Bước 3: Kết bài & Tổng duyệt'];

    host.innerHTML = `
      <div class="split-7-5">
        <section class="card" aria-label="Trình lập dàn ý từng bước">
          <div class="flex-between mb-2">
            <h2 class="card__title">Cây lập dàn ý từng bước</h2>
            ${VF.statusBadge(draft.status)}
          </div>

          <div class="form-group">
            <label for="draftTitleInput" class="form-label">Tiêu đề dàn ý của em *</label>
            <input type="text" id="draftTitleInput" class="form-control" value="${VF.escapeHtml(draft.title)}" placeholder="Ví dụ: Dàn ý phân tích sức sống tiềm tàng của Mị">
          </div>

          <ol class="stepper" aria-label="Các bước lập dàn ý">
            ${steps
              .map(
                (label, idx) => `
              <li class="stepper__item ${idx === currentStep ? 'is-active' : idx < currentStep ? 'is-done' : ''}" ${idx === currentStep ? 'aria-current="step"' : ''}>
                ${idx < currentStep ? '✓ ' : ''}${label}
              </li>`
              )
              .join('')}
          </ol>

          <div id="stepContentArea"></div>
          <p id="stepValidationMsg" class="field-error" role="alert"></p>

          <div class="flex-between mt-3" style="border-top:1px solid var(--border-color); padding-top:14px;">
            <button type="button" id="prevStepBtn" class="btn" ${currentStep === 0 ? 'disabled' : ''}>← Bước trước</button>
            <div class="flex-gap">
              <button type="button" id="saveDraftBtn" class="btn">💾 Lưu nháp</button>
              <button type="button" id="nextOrFinishBtn" class="btn btn--primary">
                ${currentStep === 2 ? '✓ Hoàn thành & Lưu dàn ý' : 'Bước tiếp theo →'}
              </button>
            </div>
          </div>
        </section>

        <aside class="card" aria-label="Khung dàn ý gợi ý của giáo viên">
          <h3 class="card__title mb-2">📌 Khung gợi ý của Giáo viên</h3>
          ${
            guide
              ? `<p class="text-sm"><strong>${VF.escapeHtml(guide.title)}</strong></p>
                 <p class="text-sm text-muted"><strong>Mở bài gợi ý:</strong> ${VF.escapeHtml(guide.introHint || 'Giới thiệu tác giả, tác phẩm và vấn đề nghị luận.')}</p>
                 <div style="display:flex; flex-direction:column; gap:10px; margin:12px 0;">
                   ${(guide.sections || [])
                     .map(
                       (sec, idx) => `
                     <div class="outline-item" style="margin:0;">
                       <div class="flex-between">
                         <strong class="text-sm">Gợi ý LĐ ${idx + 1}: ${VF.escapeHtml(sec.point)}</strong>
                         <button type="button" class="btn btn--sm" data-adopt="${idx}">＋ Đưa vào bài</button>
                       </div>
                       <p class="text-sm text-muted" style="margin:4px 0 0;">Dẫn chứng: ${VF.escapeHtml(sec.evidence)}</p>
                     </div>`
                     )
                     .join('')}
                 </div>
                 <p class="text-sm text-muted"><strong>Kết bài gợi ý:</strong> ${VF.escapeHtml(guide.conclusionHint || 'Khẳng định giá trị tư tưởng và nghệ thuật.')}</p>`
              : '<p class="text-sm text-muted">Giáo viên chưa công bố khung gợi ý cho tác phẩm này. Em hãy tự triển khai các luận điểm sáng tạo của riêng mình!</p>'
          }
        </aside>
      </div>
    `;

    renderCurrentStepBody();
    bindWorkspaceEvents(guide);
  }

  function renderCurrentStepBody() {
    const area = document.getElementById('stepContentArea');
    if (currentStep === 0) {
      area.innerHTML = `
        <div class="form-group">
          <label for="introTextarea" class="form-label">I. Mở bài (Giới thiệu tác giả, tác phẩm &amp; nêu vấn đề nghị luận — tối thiểu 20 ký tự) *</label>
          <textarea id="introTextarea" class="form-control" rows="5" placeholder="Nhập ý mở bài của em...">${VF.escapeHtml(draft.intro)}</textarea>
        </div>
      `;
      document.getElementById('introTextarea').addEventListener('input', (e) => {
        draft.intro = e.target.value;
      });
      return;
    }

    if (currentStep === 1) {
      area.innerHTML = `
        <div class="flex-between mb-2">
          <span class="text-sm text-muted">💡 Kéo thả thẻ hoặc dùng nút ↑ ↓ để sắp xếp trình tự lập luận (tối thiểu 2 luận điểm).</span>
          <button type="button" id="addSectionBtn" class="btn btn--sm btn--primary">＋ Thêm luận điểm</button>
        </div>
        <div id="sectionsList">
          ${draft.sections
            .map(
              (sec, idx) => `
            <div class="outline-item" draggable="true" data-secidx="${idx}">
              <div class="flex-between mb-2">
                <strong>⠿ Luận điểm ${idx + 1}</strong>
                <div class="flex-gap">
                  <button type="button" class="btn btn--sm" data-move="-1" data-idx="${idx}" aria-label="Đưa luận điểm lên" ${idx === 0 ? 'disabled' : ''}>↑</button>
                  <button type="button" class="btn btn--sm" data-move="1" data-idx="${idx}" aria-label="Đưa luận điểm xuống" ${idx === draft.sections.length - 1 ? 'disabled' : ''}>↓</button>
                  <button type="button" class="btn btn--sm btn--danger" data-del="${idx}" aria-label="Xóa luận điểm" ${draft.sections.length <= 1 ? 'disabled' : ''}>✕</button>
                </div>
              </div>
              <div class="form-group">
                <label class="form-label text-sm">Nội dung luận điểm *</label>
                <input type="text" class="form-control" data-field="point" data-idx="${idx}" value="${VF.escapeHtml(sec.point)}" placeholder="Ví dụ: Sức sống trỗi dậy trong đêm tình mùa xuân">
              </div>
              <div class="form-group" style="margin-bottom:0;">
                <label class="form-label text-sm">Luận cứ &amp; Dẫn chứng tiêu biểu trong tác phẩm *</label>
                <textarea class="form-control" rows="2" style="min-height:68px;" data-field="evidence" data-idx="${idx}" placeholder="Ghi chi tiết, hình ảnh, câu văn dẫn chứng...">${VF.escapeHtml(sec.evidence)}</textarea>
              </div>
            </div>`
            )
            .join('')}
        </div>
      `;

      const listEl = document.getElementById('sectionsList');
      listEl.addEventListener('input', (e) => {
        const idx = Number(e.target.dataset.idx);
        const field = e.target.dataset.field;
        if (!Number.isNaN(idx) && field) draft.sections[idx][field] = e.target.value;
      });

      listEl.addEventListener('click', (e) => {
        const moveBtn = e.target.closest('[data-move]');
        if (moveBtn) {
          const from = Number(moveBtn.dataset.idx);
          const to = from + Number(moveBtn.dataset.move);
          if (to >= 0 && to < draft.sections.length) {
            [draft.sections[from], draft.sections[to]] = [draft.sections[to], draft.sections[from]];
            renderCurrentStepBody();
          }
          return;
        }
        const delBtn = e.target.closest('[data-del]');
        if (delBtn && draft.sections.length > 1) {
          draft.sections.splice(Number(delBtn.dataset.del), 1);
          renderCurrentStepBody();
        }
      });

      // Kéo thả sắp xếp trực quan
      listEl.addEventListener('dragstart', (e) => {
        const item = e.target.closest('[data-secidx]');
        if (item) dragSectionIndex = Number(item.dataset.secidx);
      });
      listEl.addEventListener('dragover', (e) => {
        const item = e.target.closest('[data-secidx]');
        if (item) {
          e.preventDefault();
          item.classList.add('is-dragover');
        }
      });
      listEl.addEventListener('dragleave', (e) => {
        const item = e.target.closest('[data-secidx]');
        if (item) item.classList.remove('is-dragover');
      });
      listEl.addEventListener('drop', (e) => {
        const item = e.target.closest('[data-secidx]');
        if (!item || dragSectionIndex === null) return;
        e.preventDefault();
        const to = Number(item.dataset.secidx);
        if (dragSectionIndex !== to) {
          const [moved] = draft.sections.splice(dragSectionIndex, 1);
          draft.sections.splice(to, 0, moved);
          renderCurrentStepBody();
        }
        dragSectionIndex = null;
      });

      document.getElementById('addSectionBtn').addEventListener('click', () => {
        draft.sections.push({ id: Date.now(), point: '', evidence: '' });
        renderCurrentStepBody();
      });
      return;
    }

    // Bước 3: Kết bài + Xem trước cây dàn ý hoàn chỉnh
    area.innerHTML = `
      <div class="form-group">
        <label for="conclusionTextarea" class="form-label">III. Kết bài (Khẳng định giá trị tác phẩm &amp; liên hệ bản thân — tối thiểu 20 ký tự) *</label>
        <textarea id="conclusionTextarea" class="form-control" rows="4" placeholder="Nhập ý kết bài...">${VF.escapeHtml(draft.conclusion)}</textarea>
      </div>
      <div class="card" style="background:var(--bg-subtle);">
        <h3 class="card__title mb-2">🌳 Tổng duyệt Cây dàn ý hoàn chỉnh</h3>
        <p class="text-sm"><strong>I. Mở bài:</strong> ${VF.escapeHtml(draft.intro || '(Chưa nhập)')}</p>
        <div class="text-sm"><strong>II. Thân bài:</strong>
          <ol style="margin:6px 0 8px 20px;">
            ${draft.sections
              .map(
                (s) =>
                  `<li><strong>${VF.escapeHtml(s.point || '(Trống)')}</strong><br><span class="text-muted">↳ Dẫn chứng: ${VF.escapeHtml(s.evidence || '(Trống)')}</span></li>`
              )
              .join('')}
          </ol>
        </div>
        <p class="text-sm" style="margin-bottom:0;"><strong>III. Kết bài:</strong> ${VF.escapeHtml(draft.conclusion || '(Chưa nhập)')}</p>
      </div>
    `;
    document.getElementById('conclusionTextarea').addEventListener('input', (e) => {
      draft.conclusion = e.target.value;
    });
  }

  function validateStep(stepIndex) {
    if (!draft.title.trim() || draft.title.trim().length < 5) {
      return 'Tiêu đề dàn ý cần ít nhất 5 ký tự.';
    }
    if (stepIndex === 0 && draft.intro.trim().length < 20) {
      return 'Phần Mở bài cần tối thiểu 20 ký tự để nêu rõ tác phẩm và vấn đề nghị luận.';
    }
    if (stepIndex === 1) {
      if (draft.sections.length < 2) return 'Phần Thân bài cần tối thiểu 2 luận điểm.';
      for (let i = 0; i < draft.sections.length; i++) {
        if (!draft.sections[i].point.trim()) return `Luận điểm ${i + 1} chưa có nội dung.`;
        if (!draft.sections[i].evidence.trim()) return `Luận điểm ${i + 1} cần ít nhất một luận cứ/dẫn chứng.`;
      }
    }
    if (stepIndex === 2 && draft.conclusion.trim().length < 20) {
      return 'Phần Kết bài cần tối thiểu 20 ký tự.';
    }
    return '';
  }

  async function persistOutline(targetStatus) {
    draft.status = targetStatus;
    const payload = {
      studentId: currentUser.id,
      workId: Number(draft.workId),
      outlineId: draft.outlineId,
      title: draft.title.trim(),
      intro: draft.intro.trim(),
      sections: draft.sections.map((s, i) => ({ id: i + 1, point: s.point.trim(), evidence: s.evidence.trim() })),
      conclusion: draft.conclusion.trim(),
      status: targetStatus,
    };

    if (draft.id) {
      const updated = await VanFlowAPI.update('studentOutlines', draft.id, payload);
      const idx = myOutlines.findIndex((o) => Number(o.id) === Number(draft.id));
      if (idx >= 0) myOutlines[idx] = updated;
    } else {
      const created = await VanFlowAPI.create('studentOutlines', payload);
      draft.id = created.id;
      myOutlines.push(created);
    }

    refreshSavedDropdown(draft.id);
    VF.toast(targetStatus === 'done' ? 'Đã hoàn thành và lưu dàn ý!' : 'Đã lưu bản nháp dàn ý!', 'success');
    renderWorkspace();
  }

  function bindWorkspaceEvents(guide) {
    const titleInput = document.getElementById('draftTitleInput');
    const msgEl = document.getElementById('stepValidationMsg');

    titleInput.addEventListener('input', (e) => {
      draft.title = e.target.value;
    });

    document.getElementById('prevStepBtn').addEventListener('click', () => {
      if (currentStep > 0) {
        currentStep--;
        msgEl.textContent = '';
        renderWorkspace();
      }
    });

    document.getElementById('saveDraftBtn').addEventListener('click', async () => {
      if (!draft.title.trim()) {
        msgEl.textContent = 'Vui lòng nhập tiêu đề dàn ý trước khi lưu nháp.';
        return;
      }
      await persistOutline('draft');
    });

    document.getElementById('nextOrFinishBtn').addEventListener('click', async () => {
      const err = validateStep(currentStep);
      if (err) {
        msgEl.textContent = err;
        return;
      }
      msgEl.textContent = '';
      if (currentStep < 2) {
        currentStep++;
        renderWorkspace();
      } else {
        // Kiểm tra lại cả 3 bước trước khi đánh dấu Hoàn thành
        const fullErr = validateStep(0) || validateStep(1) || validateStep(2);
        if (fullErr) {
          msgEl.textContent = fullErr;
          return;
        }
        await persistOutline('done');
      }
    });

    host.querySelectorAll('[data-adopt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!guide || !guide.sections) return;
        const sec = guide.sections[Number(btn.dataset.adopt)];
        if (!sec) return;
        const emptySlot = draft.sections.find((s) => !s.point.trim() && !s.evidence.trim());
        if (emptySlot) {
          emptySlot.point = sec.point;
          emptySlot.evidence = sec.evidence;
        } else {
          draft.sections.push({ id: Date.now(), point: sec.point, evidence: sec.evidence });
        }
        currentStep = 1;
        VF.toast('Đã chèn gợi ý vào Thân bài — em hãy diễn đạt lại theo ý riêng nhé!', 'success');
        renderWorkspace();
      });
    });
  }

  workSelect.addEventListener('change', () => {
    refreshSavedDropdown();
    loadOrResetDraftForWork(Number(workSelect.value));
  });

  savedSelect.addEventListener('change', () => {
    if (savedSelect.value === 'new') startFreshDraft(Number(workSelect.value));
    else loadSavedOutline(Number(savedSelect.value));
  });

  newOutlineBtn.addEventListener('click', () => startFreshDraft(Number(workSelect.value)));

  VF.initRoleLayout({
    pageKey: 'student-outline',
    allowedRoles: ['student'],
    title: 'Lập dàn ý bài văn theo bước',
    subtitle: 'Xây dựng cây luận điểm – dẫn chứng mạch lạc trước khi bắt tay viết bài hoàn chỉnh',
  }).then((user) => {
    if (!user) return;
    currentUser = user;
    initData();
  });
})();
