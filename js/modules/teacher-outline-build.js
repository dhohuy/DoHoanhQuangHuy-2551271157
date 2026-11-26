/* ==========================================================================
   MODULE MÀN HÌNH 11: QUẢN LÝ KHUNG DÀN Ý GỢI Ý CỦA GIÁO VIÊN
   (js/modules/teacher-outline-build.js)
   Tệp HTML: pages/teacher-outline-build.html | Vai trò: Giáo viên | CRUD: C/R/U/Archive | SV2
   ========================================================================== */

(function () {
  'use strict';

  const host = document.getElementById('outlineBuildHost');

  let currentUser = null;
  let works = [];
  let outlines = [];
  let statusFilter = 'all';
  let formModel = null;

  function createBlankModel(defaultWorkId) {
    return {
      id: null,
      workId: defaultWorkId || 1,
      title: '',
      introHint: '',
      sections: [
        { id: 1, point: '', evidence: '' },
        { id: 2, point: '', evidence: '' },
      ],
      conclusionHint: '',
      status: 'published',
    };
  }

  async function initPage() {
    VF.renderLoading(host, 'Đang tải danh sách khung dàn ý gợi ý...');
    try {
      const [wList, oList] = await Promise.all([
        VanFlowAPI.getAll('works', { includeArchived: true, ignoreDemoState: true }),
        VanFlowAPI.getAll('outlines', { includeArchived: true }),
      ]);
      works = wList;
      outlines = oList;
      formModel = createBlankModel(works[0]?.id);
      renderPage();
    } catch (err) {
      VF.renderError(host, err.message, initPage);
    }
  }

  function renderPage() {
    const workMap = Object.fromEntries(works.map((w) => [w.id, w.title]));
    const visibleList = outlines.filter((o) =>
      statusFilter === 'all' ? o.status !== 'archived' : o.status === statusFilter
    );

    host.innerHTML = `
      <div class="split-7-5">
        <section class="card">
          <div class="card__header">
            <h2 class="card__title">Khung dàn ý mẫu (${visibleList.length})</h2>
            <select id="obStatusFilter" class="form-control" style="width:auto;">
              <option value="all" ${statusFilter === 'all' ? 'selected' : ''}>Đang dùng (Ẩn Lưu trữ)</option>
              <option value="published" ${statusFilter === 'published' ? 'selected' : ''}>Đã công bố</option>
              <option value="draft" ${statusFilter === 'draft' ? 'selected' : ''}>Bản nháp</option>
              <option value="archived" ${statusFilter === 'archived' ? 'selected' : ''}>Đã lưu trữ</option>
            </select>
          </div>

          ${
            !visibleList.length
              ? '<div class="state-box"><p class="text-muted">Chưa có khung dàn ý nào trong mục này.</p></div>'
              : visibleList
                  .map(
                    (o) => `
                  <article class="outline-item">
                    <div class="flex-between mb-2">
                      <div>
                        <span class="badge badge--primary">${VF.escapeHtml(workMap[o.workId] || 'Tác phẩm')}</span>
                        ${VF.statusBadge(o.status)}
                      </div>
                      <div class="flex-gap">
                        <button type="button" class="btn btn--sm" data-editob="${o.id}">Sửa</button>
                        <button type="button" class="btn btn--sm" data-cloneob="${o.id}">Nhân bản</button>
                        ${
                          o.status === 'archived'
                            ? `<button type="button" class="btn btn--sm btn--primary" data-restoreob="${o.id}">Khôi phục</button>`
                            : o.status === 'draft'
                            ? `<button type="button" class="btn btn--sm btn--danger" data-delob="${o.id}">Xóa nháp</button>`
                            : `<button type="button" class="btn btn--sm btn--danger" data-archiveob="${o.id}">Lưu trữ</button>`
                        }
                      </div>
                    </div>
                    <strong>${VF.escapeHtml(o.title)}</strong>
                    <ol class="text-sm text-muted" style="margin:6px 0 0 18px;">
                      ${(o.sections || []).map((s) => `<li><strong>${VF.escapeHtml(s.point)}:</strong> ${VF.escapeHtml(s.evidence)}</li>`).join('')}
                    </ol>
                  </article>`
                  )
                  .join('')
          }
        </section>

        <aside class="card">
          <div class="flex-between mb-2">
            <h2 class="card__title">${formModel.id ? 'Chỉnh sửa khung dàn ý' : 'Tạo khung dàn ý mới'}</h2>
            ${formModel.id ? '<button type="button" id="resetObFormBtn" class="btn btn--sm">Tạo mới</button>' : ''}
          </div>

          <form id="outlineBuilderForm" novalidate>
            <div class="grid-2">
              <div class="form-group">
                <label class="form-label" for="obWork">Tác phẩm *</label>
                <select id="obWork" name="workId" class="form-control">
                  ${works.map((w) => `<option value="${w.id}" ${Number(formModel.workId) === Number(w.id) ? 'selected' : ''}>${VF.escapeHtml(w.title)}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="obStatus">Trạng thái</label>
                <select id="obStatus" name="status" class="form-control">
                  <option value="published" ${formModel.status === 'published' ? 'selected' : ''}>Công bố cho Học sinh</option>
                  <option value="draft" ${formModel.status === 'draft' ? 'selected' : ''}>Lưu bản nháp</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label" for="obTitle">Tiêu đề / Đề gợi ý *</label>
              <input id="obTitle" name="title" class="form-control" value="${VF.escapeHtml(formModel.title)}" placeholder="Ví dụ: Dàn ý: Vẻ đẹp của Mị">
            </div>

            <div class="form-group">
              <label class="form-label" for="obIntro">Gợi ý Mở bài *</label>
              <textarea id="obIntro" name="introHint" class="form-control" rows="2" style="min-height:60px;">${VF.escapeHtml(formModel.introHint)}</textarea>
            </div>

            <div class="flex-between mb-2">
              <span class="form-label" style="margin:0;">Các luận điểm gợi ý *</span>
              <button type="button" id="addObSecBtn" class="btn btn--sm">＋ Thêm luận điểm</button>
            </div>
            <div id="obSectionsContainer">
              ${formModel.sections
                .map(
                  (sec, idx) => `
                <div class="outline-item">
                  <div class="flex-between mb-2">
                    <strong class="text-sm">Luận điểm ${idx + 1}</strong>
                    <button type="button" class="btn btn--sm btn--danger" data-removeobsec="${idx}" ${formModel.sections.length <= 1 ? 'disabled' : ''}>✕</button>
                  </div>
                  <input class="form-control mb-2" data-obfield="point" data-idx="${idx}" value="${VF.escapeHtml(sec.point)}" placeholder="Tên luận điểm...">
                  <input class="form-control" data-obfield="evidence" data-idx="${idx}" value="${VF.escapeHtml(sec.evidence)}" placeholder="Gợi ý dẫn chứng / phân tích...">
                </div>`
                )
                .join('')}
            </div>

            <div class="form-group">
              <label class="form-label" for="obConclusion">Gợi ý Kết bài *</label>
              <textarea id="obConclusion" name="conclusionHint" class="form-control" rows="2" style="min-height:60px;">${VF.escapeHtml(formModel.conclusionHint)}</textarea>
            </div>

            <p id="obErrMsg" class="field-error" role="alert"></p>
            <button type="submit" class="btn btn--primary" style="width:100%;">
              ${formModel.id ? '💾 Lưu cập nhật khung dàn ý' : '＋ Lưu khung dàn ý mẫu'}
            </button>
          </form>
        </aside>
      </div>
    `;

    bindOutlineBuildEvents();
  }

  function syncFormInputsToModel() {
    const form = document.getElementById('outlineBuilderForm');
    if (!form) return;
    formModel.workId = Number(form.elements.workId.value);
    formModel.status = form.elements.status.value;
    formModel.title = form.elements.title.value;
    formModel.introHint = form.elements.introHint.value;
    formModel.conclusionHint = form.elements.conclusionHint.value;
  }

  function bindOutlineBuildEvents() {
    document.getElementById('obStatusFilter').addEventListener('change', (e) => {
      statusFilter = e.target.value;
      renderPage();
    });

    const resetBtn = document.getElementById('resetObFormBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        formModel = createBlankModel(works[0]?.id);
        renderPage();
      });
    }

    document.getElementById('obSectionsContainer').addEventListener('input', (e) => {
      const idx = Number(e.target.dataset.idx);
      const f = e.target.dataset.obfield;
      if (!Number.isNaN(idx) && f) formModel.sections[idx][f] = e.target.value;
    });

    document.getElementById('addObSecBtn').addEventListener('click', () => {
      syncFormInputsToModel();
      formModel.sections.push({ id: Date.now(), point: '', evidence: '' });
      renderPage();
    });

    host.querySelectorAll('[data-removeobsec]').forEach((b) =>
      b.addEventListener('click', () => {
        syncFormInputsToModel();
        formModel.sections.splice(Number(b.dataset.removeobsec), 1);
        renderPage();
      })
    );

    host.querySelectorAll('[data-editob]').forEach((b) =>
      b.addEventListener('click', () => {
        const found = outlines.find((o) => Number(o.id) === Number(b.dataset.editob));
        if (found) {
          formModel = JSON.parse(JSON.stringify(found));
          renderPage();
        }
      })
    );

    host.querySelectorAll('[data-cloneob]').forEach((b) =>
      b.addEventListener('click', () => {
        const found = outlines.find((o) => Number(o.id) === Number(b.dataset.cloneob));
        if (found) {
          formModel = {
            ...JSON.parse(JSON.stringify(found)),
            id: null,
            title: `${found.title} (Bản sao)`,
            status: 'draft',
          };
          VF.toast('Đã nhân bản sang khung soạn thảo bên phải!');
          renderPage();
        }
      })
    );

    host.querySelectorAll('[data-archiveob]').forEach((b) =>
      b.addEventListener('click', async () => {
        const id = Number(b.dataset.archiveob);
        const updated = await VanFlowAPI.archive('outlines', id, 'archived');
        outlines = outlines.map((o) => (Number(o.id) === id ? updated : o));
        VF.toast('Đã chuyển khung dàn ý vào Lưu trữ.', 'success');
        renderPage();
      })
    );

    host.querySelectorAll('[data-restoreob]').forEach((b) =>
      b.addEventListener('click', async () => {
        const id = Number(b.dataset.restoreob);
        const updated = await VanFlowAPI.update('outlines', id, { status: 'published' });
        outlines = outlines.map((o) => (Number(o.id) === id ? updated : o));
        VF.toast('Đã khôi phục khung dàn ý!', 'success');
        renderPage();
      })
    );

    host.querySelectorAll('[data-delob]').forEach((b) =>
      b.addEventListener('click', async () => {
        const id = Number(b.dataset.delob);
        await VanFlowAPI.remove('outlines', id);
        outlines = outlines.filter((o) => Number(o.id) !== id);
        VF.toast('Đã xóa bản nháp khung dàn ý.');
        renderPage();
      })
    );

    document.getElementById('outlineBuilderForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      syncFormInputsToModel();
      const form = e.target;
      const errEl = document.getElementById('obErrMsg');

      const check = VF.validateForm(form, [
        { name: 'title', label: 'Tiêu đề dàn ý', required: true, minLength: 5 },
        { name: 'introHint', label: 'Gợi ý Mở bài', required: true, minLength: 10 },
        { name: 'conclusionHint', label: 'Gợi ý Kết bài', required: true, minLength: 10 },
      ]);
      if (!check.valid) return;

      const invalidSec = formModel.sections.findIndex((s) => !s.point.trim() || !s.evidence.trim());
      if (invalidSec >= 0) {
        errEl.textContent = `Luận điểm ${invalidSec + 1} cần điền đầy đủ cả nội dung luận điểm lẫn dẫn chứng gợi ý.`;
        return;
      }
      errEl.textContent = '';

      const payload = {
        workId: Number(formModel.workId),
        teacherId: currentUser.id,
        title: formModel.title.trim(),
        introHint: formModel.introHint.trim(),
        sections: formModel.sections.map((s, idx) => ({ id: idx + 1, point: s.point.trim(), evidence: s.evidence.trim() })),
        conclusionHint: formModel.conclusionHint.trim(),
        status: formModel.status,
      };

      if (formModel.id) {
        const updated = await VanFlowAPI.update('outlines', formModel.id, payload);
        outlines = outlines.map((o) => (Number(o.id) === Number(formModel.id) ? updated : o));
        VF.toast('Đã cập nhật khung dàn ý!', 'success');
      } else {
        const created = await VanFlowAPI.create('outlines', payload);
        outlines.unshift(created);
        VF.toast('Đã tạo khung dàn ý gợi ý mới!', 'success');
      }
      formModel = createBlankModel(works[0]?.id);
      renderPage();
    });
  }

  VF.initRoleLayout({
    pageKey: 'teacher-outline-build',
    allowedRoles: ['teacher'],
    title: 'Quản lý Khung dàn ý gợi ý',
    subtitle: 'Xây dựng hệ thống luận điểm và dẫn chứng mẫu để định hướng tư duy cho học sinh',
  }).then((user) => {
    if (!user) return;
    currentUser = user;
    initPage();
  });
})();
