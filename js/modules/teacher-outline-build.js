/* ==========================================================================
   VĂNFLOW — DỰNG KHUNG DÀN Ý GỢI Ý GIÁO VIÊN (js/modules/teacher-outline-build.js)
   Phụ trách chính: Trương Quốc Nhật (teacher-outline-build.html · Tạo, Nhân bản, Lưu trữ mềm)
   ========================================================================== */

(function (window, document) {
  'use strict';

  document.addEventListener('DOMContentLoaded', async () => {
    const user = await window.VF.initRoleLayout({
      pageKey: 'teacher-outline-build',
      allowedRoles: ['teacher'],
      title: 'Dựng khung dàn ý gợi ý',
      subtitle: 'Thiết kế khung dàn ý mẫu nhiều luận điểm để Học sinh nạp nhanh khi tập lập dàn ý và luyện viết nghị luận.',
    });
    if (!user) return;

    const listHost = document.getElementById('toListHost');
    const formHost = document.getElementById('toFormHost');
    const filterSel = document.getElementById('toStatusFilter');
    let returnToTemplate = null;

    let works = [];
    let outlines = [];
    let draft = {
      id: null,
      workId: 1,
      title: '',
      introHint: '',
      sections: [
        { id: 1, point: '', evidence: '' },
        { id: 2, point: '', evidence: '' },
      ],
      conclusionHint: '',
      status: 'published',
    };

    async function loadAll() {
      window.VF.renderLoading(listHost, 'Đang tải danh sách khung dàn ý gợi ý...');
      try {
        const [workList, olList] = await Promise.all([
          window.VF.api.getAll('works', { ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('outlines', { includeArchived: true, delay: 70 }),
        ]);

        works = workList;
        outlines = olList.sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));

        if (!outlines.length && window.VF.api.getDemoState() === 'empty') {
          window.VF.renderEmpty(listHost, 'Chưa có khung dàn ý gợi ý nào', 'Bắt đầu tạo khung dàn ý ở biểu mẫu bên cạnh.');
          renderForm();
          return;
        }

        if (works.length && !works.some((w) => Number(w.id) === Number(draft.workId))) {
          draft.workId = Number(works[0].id);
        }
        renderList();
        renderForm();
      } catch (err) {
        window.VF.renderError(listHost, err.message, loadAll);
        formHost.innerHTML = '';
      }
    }

    function resetDraft() {
      draft = {
        id: null,
        workId: works[0] ? Number(works[0].id) : 1,
        title: '',
        introHint: '',
        sections: [
          { id: 1, point: '', evidence: '' },
          { id: 2, point: '', evidence: '' },
        ],
        conclusionHint: '',
        status: 'published',
      };
      renderForm();
    }

    function captureForm() {
      const f = document.getElementById('teacherOutlineForm');
      if (!f) return;
      draft.workId = Number(f.elements.workId.value);
      draft.title = f.elements.title.value;
      draft.introHint = f.elements.introHint.value;
      draft.conclusionHint = f.elements.conclusionHint.value;
      draft.status = f.elements.status.value;
      f.querySelectorAll('[data-to-sec]').forEach((box) => {
        const i = Number(box.dataset.toSec);
        if (!draft.sections[i]) return;
        draft.sections[i].point = box.querySelector('[data-f="point"]').value;
        draft.sections[i].evidence = box.querySelector('[data-f="evidence"]').value;
      });
    }

    function renderList() {
      const workMap = new Map(works.map((w) => [Number(w.id), w]));
      const fv = filterSel.value;
      const visible = fv === 'all' ? outlines : outlines.filter((o) => o.status === fv);

      if (!visible.length) {
        window.VF.renderEmpty(listHost, 'Không có khung dàn ý phù hợp', 'Thử chọn bộ lọc trạng thái khác.');
        return;
      }

      listHost.innerHTML = visible
        .map((o) => {
          const w = workMap.get(Number(o.workId));
          return `
            <article class="outline-item">
              <div class="flex-between mb-2">
                <strong>${window.VF.escapeHtml(o.title)}</strong>
                ${window.VF.statusBadge(o.status)}
              </div>
              <p class="text-sm text-muted" style="margin:0 0 10px;">
                Tác phẩm: <strong>${window.VF.escapeHtml(w ? w.title : 'Tác phẩm #' + o.workId)}</strong> ·
                ${(o.sections || []).length} luận điểm · Cập nhật ${window.VF.formatDate(o.updatedAt)}
              </p>
              <div class="flex-gap">
                <button type="button" class="btn btn--sm" data-edit-tpl="${o.id}">Chỉnh sửa</button>
                <button type="button" class="btn btn--secondary btn--sm" data-clone-tpl="${o.id}">${window.VF.icon('scroll')} Nhân bản</button>
                ${
                  o.status === 'draft'
                    ? `<button type="button" class="btn btn--danger btn--sm" data-del-draft="${o.id}">Xóa nháp</button>`
                    : o.status === 'archived'
                      ? `<button type="button" class="btn btn--sm" data-restore-tpl="${o.id}">Khôi phục</button>`
                      : `<button type="button" class="btn btn--danger btn--sm" data-arch-tpl="${o.id}">Lưu trữ</button>`
                }
              </div>
            </article>
          `;
        })
        .join('');

      listHost.querySelectorAll('[data-edit-tpl]').forEach((b) =>
        b.addEventListener('click', () => {
          const tpl = outlines.find((x) => Number(x.id) === Number(b.dataset.editTpl));
          if (!tpl) return;
          returnToTemplate = b;
          draft = {
            id: tpl.id,
            workId: Number(tpl.workId),
            title: tpl.title || '',
            introHint: tpl.introHint || '',
            sections: (tpl.sections || []).map((s, i) => ({ id: i + 1, point: s.point || '', evidence: s.evidence || '' })),
            conclusionHint: tpl.conclusionHint || '',
            status: tpl.status === 'archived' ? 'draft' : tpl.status || 'published',
          };
          renderForm();
          document.getElementById('toTitle')?.focus();
        })
      );

      listHost.querySelectorAll('[data-clone-tpl]').forEach((b) =>
        b.addEventListener('click', async () => {
          const src = outlines.find((x) => Number(x.id) === Number(b.dataset.cloneTpl));
          if (!src) return;
          await window.VF.api.create('outlines', {
            workId: src.workId,
            teacherId: user.id,
            title: `${src.title} (Bản sao)`,
            introHint: src.introHint,
            sections: src.sections,
            conclusionHint: src.conclusionHint,
            status: 'draft',
          });
          window.VF.toast('Đã nhân bản khung dàn ý thành bản nháp mới!', 'success');
          await loadAll();
        })
      );

      listHost.querySelectorAll('[data-del-draft]').forEach((b) =>
        b.addEventListener('click', async () => {
          const ok = await window.VF.confirmDialog({
            title: 'Xóa bản nháp khung dàn ý?',
            message: 'Bản nháp chưa xuất bản này sẽ bị xóa vĩnh viễn khỏi danh sách.',
            confirmLabel: 'Xóa nháp',
            cancelLabel: 'Giữ lại',
            danger: true,
          });
          if (!ok) return;
          await window.VF.api.remove('outlines', Number(b.dataset.delDraft));
          window.VF.toast('Đã xóa bản nháp chưa công bố.', 'success');
          await loadAll();
        })
      );

      listHost.querySelectorAll('[data-arch-tpl]').forEach((b) =>
        b.addEventListener('click', async () => {
          const ok = await window.VF.confirmDialog({
            title: 'Lưu trữ khung dàn ý đã công bố?',
            message: 'Khung dàn ý sẽ ẩn khỏi gợi ý mới của học sinh nhưng vẫn có thể khôi phục bất kỳ lúc nào.',
            confirmLabel: 'Lưu trữ',
            cancelLabel: 'Hủy',
            danger: true,
          });
          if (!ok) return;
          await window.VF.api.archive('outlines', Number(b.dataset.archTpl), 'archived');
          window.VF.toast('Đã lưu trữ mềm khung dàn ý đã công bố!', 'success');
          await loadAll();
        })
      );

      listHost.querySelectorAll('[data-restore-tpl]').forEach((b) =>
        b.addEventListener('click', async () => {
          await window.VF.api.update('outlines', Number(b.dataset.restoreTpl), { status: 'published' });
          window.VF.toast('Đã khôi phục khung dàn ý công khai!', 'success');
          await loadAll();
        })
      );
    }

    function renderForm() {
      formHost.innerHTML = `
        <div class="flex-between mb-2">
          <h2 class="card__title">${draft.id ? 'Chỉnh sửa khung #' + draft.id : 'Tạo khung dàn ý gợi ý mới'}</h2>
          ${draft.id ? '<div class="flex-gap"><button type="button" id="btnLeaveTpl" class="btn btn--sm">Quay lại danh sách</button><button type="button" id="btnNewTpl" class="btn btn--sm">+ Tạo mới</button></div>' : ''}
        </div>
        <form id="teacherOutlineForm" novalidate>
          <div class="grid-2">
            <div class="form-group">
              <label class="form-label" for="toWorkId">Tác phẩm áp dụng</label>
              <select id="toWorkId" name="workId" class="form-control">
                ${works
                  .map(
                    (w) =>
                      `<option value="${w.id}" ${Number(w.id) === Number(draft.workId) ? 'selected' : ''}>Văn ${w.gradeLevel} · ${window.VF.escapeHtml(w.title)}</option>`
                  )
                  .join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="toStatus">Trạng thái phát hành</label>
              <select id="toStatus" name="status" class="form-control">
                <option value="published" ${draft.status === 'published' ? 'selected' : ''}>Đã xuất bản (HS nạp được)</option>
                <option value="draft" ${draft.status === 'draft' ? 'selected' : ''}>Bản nháp (Chỉ GV thấy)</option>
              </select>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="toTitle">Tiêu đề khung dàn ý</label>
            <input id="toTitle" name="title" class="form-control" type="text" value="${window.VF.escapeHtml(draft.title)}" placeholder="Ví dụ: Dàn ý phân tích vẻ đẹp người lính Tây Tiến" required>
          </div>

          <div class="form-group">
            <label class="form-label" for="toIntro">Gợi ý I. Mở bài</label>
            <textarea id="toIntro" name="introHint" class="form-control" style="min-height:68px;" required>${window.VF.escapeHtml(draft.introHint)}</textarea>
          </div>

          <div class="flex-between mb-2">
            <strong>Gợi ý II. Hệ thống Luận điểm &amp; Dẫn chứng (${draft.sections.length})</strong>
            <button type="button" id="btnAddToSec" class="btn btn--sm">+ Thêm luận điểm</button>
          </div>

          ${draft.sections
            .map(
              (s, i) => `
            <div class="outline-item" data-to-sec="${i}">
              <div class="flex-between mb-2">
                <span class="badge badge--primary">Luận điểm ${i + 1}</span>
                <div class="flex-gap">
                  <button type="button" class="btn btn--sm" data-sec-up="${i}" ${i === 0 ? 'disabled' : ''}>↑</button>
                  <button type="button" class="btn btn--sm" data-sec-down="${i}" ${i === draft.sections.length - 1 ? 'disabled' : ''}>↓</button>
                  <button type="button" class="btn btn--danger btn--sm" data-sec-rm="${i}" ${draft.sections.length <= 1 ? 'disabled' : ''}>Xóa</button>
                </div>
              </div>
              <div class="form-group">
                <label class="form-label" for="toPt${i}">Luận điểm</label>
                <input id="toPt${i}" data-f="point" class="form-control" type="text" value="${window.VF.escapeHtml(s.point)}">
              </div>
              <div class="form-group" style="margin-bottom:0;">
                <label class="form-label" for="toEv${i}">Dẫn chứng gợi ý</label>
                <textarea id="toEv${i}" data-f="evidence" class="form-control" style="min-height:60px;">${window.VF.escapeHtml(s.evidence)}</textarea>
              </div>
            </div>
          `
            )
            .join('')}

          <div class="form-group mt-2">
            <label class="form-label" for="toConc">Gợi ý III. Kết bài</label>
            <textarea id="toConc" name="conclusionHint" class="form-control" style="min-height:68px;" required>${window.VF.escapeHtml(draft.conclusionHint)}</textarea>
          </div>

          <button type="submit" class="btn btn--primary">${draft.id ? 'Lưu cập nhật khung dàn ý' : 'Xuất bản / Lưu khung dàn ý'}</button>
        </form>
      `;

      const btnNew = document.getElementById('btnNewTpl');
      if (btnNew) btnNew.addEventListener('click', () => {
        resetDraft();
        document.getElementById('toTitle')?.focus();
      });
      document.getElementById('btnLeaveTpl')?.addEventListener('click', () => {
        const target = returnToTemplate?.isConnected ? returnToTemplate : filterSel;
        // Chỉ cuộn về danh sách. Biểu mẫu đang soạn được giữ nguyên.
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: 'center' });
      });

      document.getElementById('btnAddToSec').addEventListener('click', () => {
        captureForm();
        draft.sections.push({ id: draft.sections.length + 1, point: '', evidence: '' });
        renderForm();
      });

      formHost.querySelectorAll('[data-sec-up]').forEach((b) =>
        b.addEventListener('click', () => {
          captureForm();
          const i = Number(b.dataset.secUp);
          const [it] = draft.sections.splice(i, 1);
          draft.sections.splice(i - 1, 0, it);
          renderForm();
        })
      );
      formHost.querySelectorAll('[data-sec-down]').forEach((b) =>
        b.addEventListener('click', () => {
          captureForm();
          const i = Number(b.dataset.secDown);
          const [it] = draft.sections.splice(i, 1);
          draft.sections.splice(i + 1, 0, it);
          renderForm();
        })
      );
      formHost.querySelectorAll('[data-sec-rm]').forEach((b) =>
        b.addEventListener('click', () => {
          if (draft.sections.length <= 1) return;
          captureForm();
          draft.sections.splice(Number(b.dataset.secRm), 1);
          renderForm();
        })
      );

      document.getElementById('teacherOutlineForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        captureForm();
        const form = e.target;
        const check = window.VF.validateForm(form, [
          { name: 'title', label: 'Tiêu đề khung dàn ý', required: true, minLength: 4 },
          { name: 'introHint', label: 'Gợi ý Mở bài', required: true, minLength: 8 },
          { name: 'conclusionHint', label: 'Gợi ý Kết bài', required: true, minLength: 8 },
        ]);
        if (!check.valid) return;

        const cleanSections = draft.sections
          .map((s, idx) => ({ id: idx + 1, point: s.point.trim(), evidence: s.evidence.trim() }))
          .filter((s) => s.point);
        if (!cleanSections.length) {
          window.VF.toast('Khung dàn ý cần tối thiểu 1 luận điểm có nội dung.', 'error');
          return;
        }

        const payload = {
          workId: draft.workId,
          teacherId: user.id,
          title: check.data.title,
          introHint: check.data.introHint,
          sections: cleanSections,
          conclusionHint: check.data.conclusionHint,
          status: draft.status,
        };

        const submitBtn = form.querySelector('button[type="submit"]');
        await window.VF.withSubmitGuard(
          submitBtn,
          async () => {
            if (draft.id) {
              await window.VF.api.update('outlines', draft.id, payload);
              window.VF.toast('Đã cập nhật khung dàn ý gợi ý!', 'success');
            } else {
              await window.VF.api.create('outlines', payload);
              window.VF.toast('Đã tạo khung dàn ý gợi ý mới!', 'success');
            }
            resetDraft();
            await loadAll();
          },
          { loadingText: 'Đang lưu khung...', fallbackMessage: 'Không thể lưu khung dàn ý. Các mục bạn đã nhập vẫn được giữ nguyên.' }
        );
      });
    }

    filterSel.addEventListener('change', renderList);
    document.getElementById('toJump').addEventListener('click', () => {
      if (draft?.id) resetDraft();
      document.getElementById('toTitle')?.focus();
    });
    await loadAll();
  });
})(window, document);
