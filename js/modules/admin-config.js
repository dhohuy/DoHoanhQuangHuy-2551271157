/* ==========================================================================
   VĂNFLOW — CẤU HÌNH HỆ THỐNG, THỂ LOẠI & CHỦ ĐỀ (js/modules/admin-config.js)
   Phụ trách chính: Nguyễn Tường Thành Nam (admin-config.html · CRUD genres, topics, settings)
   ========================================================================== */

(function (window, document) {
  'use strict';

  document.addEventListener('DOMContentLoaded', async () => {
    const adminUser = await window.VF.initRoleLayout({
      pageKey: 'admin-config',
      allowedRoles: ['admin'],
      title: 'Cấu hình Hệ thống, Thể loại & Chủ đề',
      subtitle: 'Quản lý danh mục thể loại văn học, chủ đề chương trình và các tham số vận hành toàn trường.',
    });
    if (!adminUser) return;

    const host = document.getElementById('adminConfigHost');
    let activeTab = 'genres'; // 'genres' | 'topics' | 'settings'
    let editingGenreId = null;
    let editingTopicId = null;

    let cache = { genres: [], topics: [], settings: [], works: [] };

    async function loadAll() {
      window.VF.renderLoading(host, 'Đang tải cấu hình thể loại, chủ đề và tham số hệ thống...');
      try {
        const [genres, topics, settings, works] = await Promise.all([
          window.VF.api.getAll('genres', { includeArchived: true, delay: 60 }),
          window.VF.api.getAll('topics', { includeArchived: true, delay: 60 }),
          window.VF.api.getAll('settings', { includeArchived: true, delay: 60 }),
          window.VF.api.getAll('works', { delay: 0 }),
        ]);

        cache = {
          genres: genres.sort((a, b) => (a.order || 0) - (b.order || 0)),
          topics: topics.sort((a, b) => (a.order || 0) - (b.order || 0)),
          settings, works,
        };

        if (!genres.length && !topics.length && !settings.length) {
          window.VF.renderEmpty(host, 'Chưa có dữ liệu cấu hình', 'Đang bật chế độ Giả lập Rỗng.');
          return;
        }

        renderShell();
      } catch (err) {
        window.VF.renderError(host, err.message, loadAll);
      }
    }

    async function confirmHide(item, field) {
      const works = await window.VF.api.getAll('works', { includeArchived: true, ignoreDemoState: true, delay: 0 });
      const count = works.filter(w => Number(w[field]) === Number(item.id)).length;
      if (field === 'topicId' && count) {
        await window.VF.confirmDialog({
          title: 'Chủ đề đang được sử dụng',
          message: `Có ${count} tác phẩm còn gắn với “${item.name}”, tính cả kho lưu trữ. Hãy chuyển các tác phẩm sang chủ đề khác trước khi ẩn.`,
          confirmLabel: 'Đã hiểu', cancelLabel: 'Quay lại',
        });
        return false;
      }
      return window.VF.confirmDialog({
        title: field === 'genreId' ? 'Ẩn thể loại?' : 'Ẩn chủ đề?',
        message: `Có ${count} tác phẩm đang dùng “${item.name}”. Các tác phẩm và dữ liệu liên quan vẫn được giữ khi ẩn mục này.`,
        confirmLabel: 'Ẩn', cancelLabel: 'Quay lại', danger: true,
      });
    }

    function renderShell() {
      const tabIdMap = { genres: 'acTabGenres', topics: 'acTabTopics', settings: 'acTabSettings' };
      host.innerHTML = `
        <div class="tabs" role="tablist" aria-label="Nhóm cấu hình quản trị">
          <button type="button" id="acTabGenres" class="tab-btn ${activeTab === 'genres' ? 'is-active' : ''}" role="tab" aria-selected="${activeTab === 'genres'}" aria-controls="acTabBody" tabindex="${activeTab === 'genres' ? '0' : '-1'}" data-ac-tab="genres">
            ${window.VF.icon('tag')} Thể loại văn học (${cache.genres.length})
          </button>
          <button type="button" id="acTabTopics" class="tab-btn ${activeTab === 'topics' ? 'is-active' : ''}" role="tab" aria-selected="${activeTab === 'topics'}" aria-controls="acTabBody" tabindex="${activeTab === 'topics' ? '0' : '-1'}" data-ac-tab="topics">
            ${window.VF.icon('compass')} Chủ đề chương trình (${cache.topics.length})
          </button>
          <button type="button" id="acTabSettings" class="tab-btn ${activeTab === 'settings' ? 'is-active' : ''}" role="tab" aria-selected="${activeTab === 'settings'}" aria-controls="acTabBody" tabindex="${activeTab === 'settings' ? '0' : '-1'}" data-ac-tab="settings">
            ${window.VF.icon('settings')} Tham số hệ thống (${cache.settings.length})
          </button>
        </div>
        <div id="acTabBody" role="tabpanel" aria-labelledby="${tabIdMap[activeTab] || 'acTabGenres'}"></div>
      `;

      host.querySelectorAll('[data-ac-tab]').forEach((b) =>
        b.addEventListener('click', () => {
          activeTab = b.dataset.acTab;
          renderShell();
        })
      );
      window.VF.enhanceTablist(host.querySelector('[role="tablist"]'));

      const body = document.getElementById('acTabBody');
      if (activeTab === 'genres') renderGenresTab(body);
      else if (activeTab === 'topics') renderTopicsTab(body);
      else renderSettingsTab(body);
    }

    /* ---------------- TAB 1: THỂ LOẠI (genres) ---------------- */
    function renderGenresTab(body) {
      const edit = editingGenreId ? cache.genres.find((g) => Number(g.id) === Number(editingGenreId)) : null;

      body.innerHTML = `
        <div class="split-7-5">
          <section class="card" aria-labelledby="acGenresListTitle">
            <h2 id="acGenresListTitle" class="card__title mb-2">Danh mục Thể loại Ngữ văn (${cache.genres.length})</h2>
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr><th>STT</th><th>Thể loại</th><th>Trạng thái</th><th>Thao tác</th></tr>
                </thead>
                <tbody>
                  ${cache.genres
                    .map(
                      (g) => `
                    <tr>
                      <td>${g.order || g.id}</td>
                      <td>
                        <strong>${window.VF.escapeHtml(g.name)}</strong>
                        <div class="text-sm text-muted">${window.VF.escapeHtml(g.description || '')}</div>
                      </td>
                      <td>${window.VF.statusBadge(g.status)}</td>
                      <td>
                        <div class="flex-gap">
                          <button type="button" class="btn btn--sm" data-edit-genre="${g.id}">Sửa</button>
                          <button type="button" class="btn ${g.status === 'visible' ? 'btn--danger' : 'btn--secondary'} btn--sm" data-toggle-genre="${g.id}">
                            ${g.status === 'visible' ? 'Ẩn (Lưu trữ)' : 'Hiển thị lại'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  `
                    )
                    .join('')}
                </tbody>
              </table>
            </div>
          </section>

          <section class="card card--heritage" aria-labelledby="acGenreFormTitle">
            <h2 id="acGenreFormTitle" class="card__title mb-2">${edit ? 'Chỉnh sửa thể loại #' + edit.id : 'Thêm thể loại mới'}</h2>
            <form id="genreForm" novalidate>
              <div class="form-group">
                <label class="form-label" for="gfName">Tên thể loại</label>
                <input id="gfName" name="name" class="form-control" type="text" value="${window.VF.escapeHtml(edit ? edit.name : '')}" placeholder="Ví dụ: Bút ký nghệ thuật" required>
              </div>
              <div class="form-group">
                <label class="form-label" for="gfOrder">Thứ tự hiển thị</label>
                <input id="gfOrder" name="order" class="form-control" type="number" min="1" value="${edit ? edit.order : cache.genres.length + 1}" required>
              </div>
              <div class="form-group">
                <label class="form-label" for="gfDesc">Mô tả ngắn</label>
                <textarea id="gfDesc" name="description" class="form-control" style="min-height:80px;" required>${window.VF.escapeHtml(edit ? edit.description || '' : '')}</textarea>
              </div>
              <div class="flex-gap">
                ${edit ? '<button type="button" id="btnCancelGenre" class="btn btn--sm">Hủy</button>' : ''}
                <button type="submit" class="btn btn--primary btn--sm">${edit ? 'Lưu cập nhật' : '+ Thêm thể loại'}</button>
              </div>
            </form>
          </section>
        </div>
      `;

      const cancelBtn = document.getElementById('btnCancelGenre');
      if (cancelBtn) cancelBtn.addEventListener('click', () => { editingGenreId = null; renderGenresTab(body); });

      body.querySelectorAll('[data-edit-genre]').forEach((b) =>
        b.addEventListener('click', () => { editingGenreId = Number(b.dataset.editGenre); renderGenresTab(body); })
      );
      body.querySelectorAll('[data-toggle-genre]').forEach((b) =>
        b.addEventListener('click', () => {
          const item = cache.genres.find((g) => Number(g.id) === Number(b.dataset.toggleGenre));
          if (!item) return;
          const next = item.status === 'visible' ? 'archived' : 'visible';
          window.VF.withSubmitGuard(
            b,
            async () => {
              if (next === 'archived' && !await confirmHide(item, 'genreId')) return;
              await window.VF.api.update('genres', item.id, { status: next });
              window.VF.toast(next === 'visible' ? 'Đã mở hiển thị thể loại!' : 'Đã ẩn thể loại (lưu trữ mềm)!', 'success');
              await loadAll();
            },
            { loadingText: 'Đang lưu...' }
          );
        })
      );

      document.getElementById('genreForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const form = e.target;
        const check = window.VF.validateForm(form, [
          {
            name: 'name',
            label: 'Tên thể loại',
            required: true,
            minLength: 2,
            custom: (val) =>
              cache.genres.some((g) => g.name.toLowerCase() === val.toLowerCase() && Number(g.id) !== Number(editingGenreId))
                ? 'Tên thể loại này đã tồn tại.'
                : '',
          },
          { name: 'order', label: 'Thứ tự hiển thị', required: true, min: 1 },
          { name: 'description', label: 'Mô tả ngắn', required: true, minLength: 6 },
        ]);
        if (!check.valid) return;

        const slug = check.data.name
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');

        const payload = {
          name: check.data.name,
          slug: slug || 'the-loai',
          description: check.data.description,
          order: Number(check.data.order),
          status: edit ? edit.status : 'visible',
        };

        const submitBtn = form.querySelector('button[type="submit"]');
        await window.VF.withSubmitGuard(
          submitBtn,
          async () => {
            if (editingGenreId) {
              await window.VF.api.update('genres', editingGenreId, payload);
              window.VF.toast('Đã cập nhật thể loại văn học!', 'success');
            } else {
              await window.VF.api.create('genres', payload);
              window.VF.toast('Đã thêm thể loại mới!', 'success');
            }
            editingGenreId = null;
            await loadAll();
          },
          { loadingText: 'Đang lưu...', fallbackMessage: 'Không thể lưu thể loại. Dữ liệu đã nhập vẫn được giữ nguyên.' }
        );
      });
    }

    /* ---------------- TAB 2: CHỦ ĐỀ CHƯƠNG TRÌNH (topics) ---------------- */
    function renderTopicsTab(body) {
      const genreMap = new Map(cache.genres.map((g) => [Number(g.id), g.name]));
      const edit = editingTopicId ? cache.topics.find((t) => Number(t.id) === Number(editingTopicId)) : null;

      body.innerHTML = `
        <div class="split-7-5">
          <section class="card" aria-labelledby="acTopicsListTitle">
            <h2 id="acTopicsListTitle" class="card__title mb-2">Chủ đề chương trình Ngữ văn (${cache.topics.length})</h2>
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th>STT</th><th>Chủ đề</th><th>Thể loại gắn kết</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
                <tbody>
                  ${cache.topics
                    .map(
                      (t) => `
                    <tr>
                      <td>${t.order || t.id}</td>
                      <td><strong>${window.VF.escapeHtml(t.name)}</strong></td>
                      <td>${window.VF.escapeHtml(genreMap.get(Number(t.genreId)) || '—')}</td>
                      <td>${window.VF.statusBadge(t.status)}</td>
                      <td>
                        <div class="flex-gap">
                          <button type="button" class="btn btn--sm" data-edit-topic="${t.id}">Sửa</button>
                          <button type="button" class="btn ${t.status === 'visible' ? 'btn--danger' : 'btn--secondary'} btn--sm" data-toggle-topic="${t.id}">
                            ${t.status === 'visible' ? 'Ẩn' : 'Hiển thị'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  `
                    )
                    .join('')}
                </tbody>
              </table>
            </div>
          </section>

          <section class="card card--heritage" aria-labelledby="acTopicFormTitle">
            <h2 id="acTopicFormTitle" class="card__title mb-2">${edit ? 'Sửa chủ đề #' + edit.id : 'Thêm chủ đề chương trình'}</h2>
            <form id="topicForm" novalidate>
              <div class="form-group">
                <label class="form-label" for="tfName">Tên chủ đề</label>
                <input id="tfName" name="name" class="form-control" type="text" value="${window.VF.escapeHtml(edit ? edit.name : '')}" placeholder="Ví dụ: Khát vọng tự do trong văn học hiện đại" required>
              </div>
              <div class="grid-2">
                <div class="form-group">
                  <label class="form-label" for="tfGenre">Thuộc thể loại</label>
                  <select id="tfGenre" name="genreId" class="form-control">
                    ${cache.genres
                      .map(
                        (g) =>
                          `<option value="${g.id}" ${edit && Number(edit.genreId) === Number(g.id) ? 'selected' : ''}>${window.VF.escapeHtml(g.name)}</option>`
                      )
                      .join('')}
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label" for="tfOrder">Thứ tự</label>
                  <input id="tfOrder" name="order" class="form-control" type="number" min="1" value="${edit ? edit.order : cache.topics.length + 1}" required>
                </div>
              </div>
              <div class="flex-gap">
                ${edit ? '<button type="button" id="btnCancelTopic" class="btn btn--sm">Hủy</button>' : ''}
                <button type="submit" class="btn btn--primary btn--sm">${edit ? 'Lưu chủ đề' : '+ Thêm chủ đề'}</button>
              </div>
            </form>
          </section>
        </div>
      `;

      const cancelBtn = document.getElementById('btnCancelTopic');
      if (cancelBtn) cancelBtn.addEventListener('click', () => { editingTopicId = null; renderTopicsTab(body); });

      body.querySelectorAll('[data-edit-topic]').forEach((b) =>
        b.addEventListener('click', () => { editingTopicId = Number(b.dataset.editTopic); renderTopicsTab(body); })
      );
      body.querySelectorAll('[data-toggle-topic]').forEach((b) =>
        b.addEventListener('click', () => {
          const item = cache.topics.find((t) => Number(t.id) === Number(b.dataset.toggleTopic));
          if (!item) return;
          const next = item.status === 'visible' ? 'archived' : 'visible';
          window.VF.withSubmitGuard(
            b,
            async () => {
              if (next === 'archived' && !await confirmHide(item, 'topicId')) return;
              await window.VF.api.update('topics', item.id, { status: next });
              window.VF.toast('Đã cập nhật trạng thái hiển thị chủ đề!', 'success');
              await loadAll();
            },
            { loadingText: 'Đang lưu...' }
          );
        })
      );

      document.getElementById('topicForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const form = e.target;
        const check = window.VF.validateForm(form, [
          {
            name: 'name',
            label: 'Tên chủ đề',
            required: true,
            minLength: 4,
            custom: (val) =>
              cache.topics.some((t) => t.name.toLowerCase() === val.toLowerCase() && Number(t.id) !== Number(editingTopicId))
                ? 'Tên chủ đề này đã tồn tại.'
                : '',
          },
          { name: 'order', label: 'Thứ tự', required: true, min: 1 },
        ]);
        if (!check.valid) return;

        const payload = {
          genreId: Number(form.elements.genreId.value),
          name: check.data.name,
          order: Number(check.data.order),
          status: edit ? edit.status : 'visible',
        };
        const submitBtn = form.querySelector('button[type="submit"]');
        await window.VF.withSubmitGuard(
          submitBtn,
          async () => {
            if (edit) {
              const current = await window.VF.api.getById('topics', edit.id);
              if (!current || current.updatedAt !== edit.updatedAt || !form.isConnected) {
                window.VF.toast('Chủ đề đã thay đổi. Hãy tải lại trang trước khi lưu.', 'warning');
                return;
              }
              if (Number(edit.genreId) !== payload.genreId) {
                const works = await window.VF.api.getAll('works', { includeArchived: true, ignoreDemoState: true, delay: 0 });
                if (works.some(w => Number(w.topicId) === Number(edit.id))) {
                  window.VF.showFieldError(form.elements.genreId, 'Hãy chuyển các tác phẩm khỏi chủ đề này trước khi đổi thể loại.');
                  return;
                }
              }
              await window.VF.api.update('topics', edit.id, payload);
              window.VF.toast('Đã cập nhật chủ đề chương trình!', 'success');
            } else {
              await window.VF.api.create('topics', payload);
              window.VF.toast('Đã thêm chủ đề mới!', 'success');
            }
            editingTopicId = null;
            await loadAll();
          },
          { loadingText: 'Đang lưu...', fallbackMessage: 'Không thể lưu chủ đề. Dữ liệu đã nhập vẫn được giữ nguyên.' }
        );
      });
    }

    /* ---------------- TAB 3: THAM SỐ HỆ THỐNG (settings) ---------------- */
    function renderSettingsTab(body) {
      body.innerHTML = `
        <section class="card card--heritage" style="max-width:780px;" aria-labelledby="acSettingsTitle">
          <h2 id="acSettingsTitle" class="card__title mb-2">Tham số vận hành toàn hệ thống</h2>
          <p class="text-sm text-muted mb-3">
            Danh sách lớp (<code>classes</code>) và số từ tối thiểu mặc định (<code>defaultMinWords</code>) sẽ đồng bộ tự động tới trang Giao đề và Đăng ký.
          </p>
          <form id="settingsForm" novalidate>
            ${cache.settings
              .map(
                (s) => `
              <div class="form-group">
                <label class="form-label" for="set_${window.VF.escapeHtml(s.key)}">${window.VF.escapeHtml(s.label)} (<code>${window.VF.escapeHtml(s.key)}</code>)</label>
                <input
                  id="set_${window.VF.escapeHtml(s.key)}"
                  name="${window.VF.escapeHtml(s.key)}"
                  class="form-control"
                  type="${s.key === 'defaultMinWords' ? 'number' : 'text'}" ${s.key === 'defaultMinWords' ? 'min="50" max="2000" step="1"' : ''}
                  value="${window.VF.escapeHtml(s.value)}"
                  required
                >
              </div>
            `
              )
              .join('')}
            <button type="submit" class="btn btn--primary">Lưu toàn bộ cấu hình hệ thống</button>
          </form>
        </section>
      `;

      document.getElementById('settingsForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const form = e.target;
        const rules = cache.settings.map((s) => ({
          name: s.key,
          label: s.label,
          required: true,
          ...(s.key === 'defaultMinWords' ? { min: 50, max: 2000, integer: true } : {}),
          ...(s.key === 'classes' ? {
            custom: value => value.split(',').some(c => c.trim()) ? '' : 'Nhập ít nhất một lớp học.',
          } : {}),
        }));
        const check = window.VF.validateForm(form, rules);
        if (!check.valid) return;

        const submitBtn = form.querySelector('button[type="submit"]');
        await window.VF.withSubmitGuard(
          submitBtn,
          async () => {
            for (const s of cache.settings) {
              const val = s.key === 'classes'
                ? [...new Set(check.data.classes.split(',').map(c => c.trim().toUpperCase()).filter(Boolean))].join(', ')
                : check.data[s.key];
              if (val !== s.value) {
                await window.VF.api.update('settings', s.id, { value: val });
              }
            }
            window.VF.toast('Đã lưu toàn bộ tham số cấu hình hệ thống!', 'success');
            await loadAll();
          },
          { loadingText: 'Đang lưu cấu hình...', fallbackMessage: 'Không thể lưu tham số cấu hình. Các giá trị bạn nhập vẫn được giữ nguyên.' }
        );
      });
    }

    await loadAll();
  });
})(window, document);
