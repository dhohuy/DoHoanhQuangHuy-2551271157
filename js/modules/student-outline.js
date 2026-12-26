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
    const paramWorkId = Number(params.get('workId')) || 1;

    let works = [];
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

    async function loadAll() {
      window.VF.renderLoading(builderHost, 'Đang tải khung dàn ý gợi ý và danh sách dàn ý cá nhân...');
      try {
        const [workList, tplList, stuList] = await Promise.all([
          window.VF.api.getAll('works', { delay: 70 }),
          window.VF.api.getAll('outlines', { delay: 60 }),
          window.VF.api.getAll('studentOutlines', { delay: 60 }),
        ]);

        works = workList;
        teacherOutlines = tplList.filter((o) => o.status === 'published');
        myOutlines = stuList
          .filter((o) => Number(o.studentId) === Number(user.id))
          .sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));

        if (!works.length) {
          window.VF.renderEmpty(builderHost, 'Chưa có tác phẩm để lập dàn ý', 'Không tìm thấy dữ liệu tác phẩm.');
          savedListHost.innerHTML = '';
          return;
        }

        if (!works.some((w) => Number(w.id) === Number(state.workId))) {
          state.workId = Number(works[0].id);
        }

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
      state.outlineId = tpl.id;
      if (!state.title.trim()) state.title = `${tpl.title} (Bản cá nhân)`;
      state.intro = tpl.introHint || '';
      state.sections = (tpl.sections || []).map((s, idx) => ({
        id: idx + 1,
        point: s.point || '',
        evidence: s.evidence || '',
      }));
      state.conclusion = tpl.conclusionHint || '';
      window.VF.toast(`Đã nạp khung gợi ý "${tpl.title}" — bạn có thể chỉnh sửa và kéo-thả tự do!`, 'success');
      renderBuilder();
    }

    function resetToNewOutline() {
      state = {
        editingId: null,
        step: 1,
        workId: works[0] ? Number(works[0].id) : 1,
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
      renderBuilder();
    }

    function captureCurrentStepInputs() {
      const titleEl = document.getElementById('olTitle');
      const introEl = document.getElementById('olIntro');
      const workEl = document.getElementById('olWorkId');
      const concEl = document.getElementById('olConclusion');

      if (workEl) state.workId = Number(workEl.value);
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

    function moveSection(fromIdx, toIdx) {
      if (toIdx < 0 || toIdx >= state.sections.length || fromIdx === toIdx) return;
      captureCurrentStepInputs();
      const [moved] = state.sections.splice(fromIdx, 1);
      state.sections.splice(toIdx, 0, moved);
      renderBuilder();
      window.VF.toast(`Đã chuyển Luận điểm #${fromIdx + 1} sang vị trí #${toIdx + 1}.`);
    }

    async function saveOutline(targetStatus) {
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
        window.VF.toast('Vui lòng nhập Tiêu đề dàn ý (tối thiểu 4 ký tự).', 'error');
        return;
      }

      if (targetStatus === 'done') {
        if (!state.intro.trim()) {
          state.step = 1;
          renderBuilder();
          window.VF.toast('Hãy điền ý Mở bài trước khi đánh dấu Hoàn thành dàn ý.', 'error');
          return;
        }
        if (!cleanSections.length || cleanSections.some((s) => !s.point)) {
          state.step = 2;
          renderBuilder();
          window.VF.toast('Cần ít nhất 1 Luận điểm rõ ràng ở Thân bài.', 'error');
          return;
        }
        if (!state.conclusion.trim()) {
          state.step = 3;
          renderBuilder();
          window.VF.toast('Hãy điền ý Kết bài ở Bước 3 trước khi hoàn thành.', 'error');
          return;
        }
      }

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

      try {
        if (state.editingId) {
          await window.VF.api.update('studentOutlines', state.editingId, payload);
          window.VF.toast(
            targetStatus === 'done' ? 'Đã cập nhật & hoàn thành dàn ý!' : 'Đã lưu bản nháp dàn ý!',
            'success'
          );
        } else {
          const created = await window.VF.api.create('studentOutlines', payload);
          state.editingId = created.id;
          window.VF.toast(
            targetStatus === 'done' ? 'Đã tạo & hoàn thành dàn ý mới!' : 'Đã lưu nháp dàn ý mới!',
            'success'
          );
        }
        state.status = targetStatus;
        if (window.VFToolkit) {
          const workObj = works.find((w) => Number(w.id) === Number(state.workId));
          window.VFToolkit.markWorkStep(state.workId, 'outline', true, {
            title: workObj ? workObj.title : state.title,
            author: workObj ? workObj.author : '',
          });
        }
        await loadAll();
      } catch (err) {
        window.VF.toast(err.message || 'Không thể lưu dàn ý.', 'error');
      }
    }

    function renderBuilder() {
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
              <p class="text-sm text-muted" style="margin:2px 0 0;">Kéo-thả từng thẻ luận điểm hoặc dùng nút ↑ / ↓ để sắp xếp mạch lập luận chặt chẽ.</p>
            </div>
            <button type="button" id="btnAddSection" class="btn btn--primary btn--sm">+ Thêm luận điểm</button>
          </div>

          <div id="outlineDragList">
            ${state.sections
              .map(
                (sec, idx) => `
              <div class="outline-item" draggable="true" data-sec-idx="${idx}">
                <div class="flex-between mb-2">
                  <span class="badge badge--primary" style="cursor:grab;" title="Kéo để sắp xếp lại vị trí">${window.VF.icon('grip')} Luận điểm ${idx + 1}</span>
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
        <div class="flex-between mb-2">
          <div>
            <h2 class="card__title">${state.editingId ? 'Đang chỉnh sửa dàn ý #' + state.editingId : 'Tạo dàn ý mới theo 3 bước'}</h2>
            <p class="text-sm text-muted" style="margin:2px 0 0;">Tác phẩm đang chọn: <strong>${window.VF.escapeHtml(workObj ? workObj.title : '')}</strong></p>
          </div>
          ${state.editingId ? '<button type="button" id="btnNewOutline" class="btn btn--sm">+ Tạo dàn ý mới</button>' : ''}
        </div>

        <ol class="stepper" aria-label="Tiến trình lập dàn ý 3 bước">
          <li class="stepper__item ${state.step === 1 ? 'is-active' : state.step > 1 ? 'is-done' : ''}" data-goto-step="1" tabindex="0" role="button" ${state.step === 1 ? 'aria-current="step"' : ''} style="cursor:pointer;">1. Tác phẩm &amp; Mở bài</li>
          <li class="stepper__item ${state.step === 2 ? 'is-active' : state.step > 2 ? 'is-done' : ''}" data-goto-step="2" tabindex="0" role="button" ${state.step === 2 ? 'aria-current="step"' : ''} style="cursor:pointer;">2. Luận điểm (Kéo-thả)</li>
          <li class="stepper__item ${state.step === 3 ? 'is-active' : ''}" data-goto-step="3" tabindex="0" role="button" ${state.step === 3 ? 'aria-current="step"' : ''} style="cursor:pointer;">3. Kết bài &amp; Lưu</li>
        </ol>

        <div>${stepBody}</div>

        <div class="flex-between mt-3" style="padding-top:14px; border-top:1px solid var(--border-color);">
          <div class="flex-gap">
            <button type="button" id="btnStepPrev" class="btn btn--sm" ${state.step === 1 ? 'disabled' : ''}>← Bước trước</button>
            <button type="button" id="btnStepNext" class="btn btn--secondary btn--sm" ${state.step === 3 ? 'disabled' : ''}>Bước tiếp theo →</button>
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
      const btnNew = document.getElementById('btnNewOutline');
      if (btnNew) btnNew.addEventListener('click', resetToNewOutline);

      const workSel = document.getElementById('olWorkId');
      if (workSel) {
        workSel.addEventListener('change', () => {
          captureCurrentStepInputs();
          state.workId = Number(workSel.value);
          renderBuilder();
        });
      }

      const btnTpl = document.getElementById('btnLoadTemplate');
      if (btnTpl) btnTpl.addEventListener('click', applyTeacherTemplate);

      const btnAdd = document.getElementById('btnAddSection');
      if (btnAdd) {
        btnAdd.addEventListener('click', () => {
          captureCurrentStepInputs();
          state.sections.push({ id: state.sections.length + 1, point: '', evidence: '' });
          renderBuilder();
        });
      }

      builderHost.querySelectorAll('[data-goto-step]').forEach((el) => {
        const go = () => {
          captureCurrentStepInputs();
          state.step = Number(el.dataset.gotoStep);
          renderBuilder();
        };
        el.addEventListener('click', go);
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            go();
          }
        });
      });

      document.getElementById('btnStepPrev').addEventListener('click', () => {
        captureCurrentStepInputs();
        state.step = Math.max(1, state.step - 1);
        renderBuilder();
      });

      document.getElementById('btnStepNext').addEventListener('click', () => {
        captureCurrentStepInputs();
        state.step = Math.min(3, state.step + 1);
        renderBuilder();
      });

      document.getElementById('btnSaveDraft').addEventListener('click', () => saveOutline('draft'));
      document.getElementById('btnSaveDone').addEventListener('click', () => saveOutline('done'));

      // Nút di chuyển ↑ / ↓ & Xóa nhánh
      builderHost.querySelectorAll('[data-move-up]').forEach((b) =>
        b.addEventListener('click', () => moveSection(Number(b.dataset.moveUp), Number(b.dataset.moveUp) - 1))
      );
      builderHost.querySelectorAll('[data-move-down]').forEach((b) =>
        b.addEventListener('click', () => moveSection(Number(b.dataset.moveDown), Number(b.dataset.moveDown) + 1))
      );
      builderHost.querySelectorAll('[data-del-sec]').forEach((b) =>
        b.addEventListener('click', () => {
          if (state.sections.length <= 1) return;
          captureCurrentStepInputs();
          state.sections.splice(Number(b.dataset.delSec), 1);
          renderBuilder();
        })
      );

      // Sự kiện Kéo-Thả HTML5 Drag and Drop
      builderHost.querySelectorAll('#outlineDragList [data-sec-idx]').forEach((item) => {
        item.addEventListener('dragstart', (e) => {
          dragFromIdx = Number(item.dataset.secIdx);
          if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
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
      });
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
          state = {
            editingId: ol.id,
            step: 1,
            workId: Number(ol.workId),
            outlineId: ol.outlineId || null,
            title: ol.title || '',
            intro: ol.intro || '',
            sections: (ol.sections && ol.sections.length ? ol.sections : [{ id: 1, point: '', evidence: '' }]).map(
              (s, i) => ({ id: i + 1, point: s.point || '', evidence: s.evidence || '' })
            ),
            conclusion: ol.conclusion || '',
            status: ol.status || 'draft',
          };
          renderBuilder();
          window.VF.toast(`Đang mở chỉnh sửa "${ol.title}".`);
        });
      });

      savedListHost.querySelectorAll('[data-archive-ol]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const id = Number(btn.dataset.archiveOl);
          await window.VF.api.archive('studentOutlines', id, 'archived');
          if (state.editingId === id) resetToNewOutline();
          window.VF.toast('Đã lưu trữ mềm dàn ý cá nhân!', 'success');
          await loadAll();
        });
      });
    }

    await loadAll();
  });
})(window, document);
