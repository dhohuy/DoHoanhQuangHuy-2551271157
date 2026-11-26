/* ==========================================================================
   MODULE MÀN HÌNH 16: CẤU HÌNH HỆ THỐNG, THỂ LOẠI & CHỦ ĐỀ CHƯƠNG TRÌNH
   (js/modules/admin-config.js)
   Tệp HTML: pages/admin-config.html | Vai trò: Admin | CRUD: C/R/U (Hiển thị/Ẩn) | SV3
   ========================================================================== */

(function () {
  'use strict';

  const host = document.getElementById('adminConfigHost');
  const tabBtns = document.querySelectorAll('[data-cfgtab]');

  let activeTab = 'genres';
  let genres = [];
  let topics = [];
  let settings = [];

  let editGenreId = null;
  let editTopicId = null;

  async function initConfigPage() {
    VF.renderLoading(host, 'Đang tải danh mục thể loại, chủ đề và tham số hệ thống...');
    try {
      const [gList, tList, sList] = await Promise.all([
        VanFlowAPI.getAll('genres', { includeArchived: true, sortBy: 'order' }),
        VanFlowAPI.getAll('topics', { includeArchived: true, sortBy: 'order', ignoreDemoState: true }),
        VanFlowAPI.getAll('settings', { includeArchived: true, ignoreDemoState: true }),
      ]);
      genres = gList;
      topics = tList;
      settings = sList;
      renderCurrentTab();
    } catch (err) {
      VF.renderError(host, err.message, initConfigPage);
    }
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.cfgtab;
      tabBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      renderCurrentTab();
    });
  });

  function renderCurrentTab() {
    if (activeTab === 'genres') renderGenresTab();
    else if (activeTab === 'topics') renderTopicsTab();
    else renderSettingsTab();
  }

  /* ---------------- TAB 1: THỂ LOẠI (genres) ---------------- */
  function renderGenresTab() {
    const editing = genres.find((g) => Number(g.id) === Number(editGenreId)) || null;

    host.innerHTML = `
      <div class="split-7-5">
        <section class="card">
          <h2 class="card__title mb-2">Danh mục Thể loại văn học (${genres.length})</h2>
          ${
            !genres.length
              ? '<div class="state-box"><p class="text-muted">Chưa có thể loại nào.</p></div>'
              : `<div class="table-wrap">
                  <table class="data-table">
                    <thead>
                      <tr>
                        <th>Thứ tự</th>
                        <th>Tên thể loại &amp; Mô tả</th>
                        <th>Trạng thái</th>
                        <th>Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${genres
                        .map(
                          (g) => `
                        <tr>
                          <td>#${g.order || g.id}</td>
                          <td>
                            <strong>${VF.escapeHtml(g.name)}</strong>
                            <div class="text-sm text-muted">${VF.escapeHtml(g.description || '')}</div>
                          </td>
                          <td>${VF.statusBadge(g.status)}</td>
                          <td>
                            <div class="flex-gap">
                              <button type="button" class="btn btn--sm" data-editg="${g.id}">Sửa</button>
                              <button type="button" class="btn btn--sm ${g.status === 'archived' ? 'btn--primary' : ''}" data-toggleg="${g.id}">
                                ${g.status === 'archived' ? 'Hiện lại' : 'Ẩn'}
                              </button>
                            </div>
                          </td>
                        </tr>`
                        )
                        .join('')}
                    </tbody>
                  </table>
                </div>`
          }
        </section>

        <aside class="card">
          <div class="flex-between mb-2">
            <h2 class="card__title">${editing ? 'Sửa Thể loại' : 'Thêm Thể loại mới'}</h2>
            ${editing ? '<button type="button" id="cancelGEdit" class="btn btn--sm">Hủy</button>' : ''}
          </div>
          <form id="genreForm" novalidate>
            <div class="form-group">
              <label class="form-label" for="gfName">Tên thể loại *</label>
              <input id="gfName" name="name" class="form-control" value="${VF.escapeHtml(editing?.name || '')}" placeholder="Ví dụ: Phóng sự hiện thực">
            </div>
            <div class="form-group">
              <label class="form-label" for="gfOrder">Thứ tự hiển thị *</label>
              <input id="gfOrder" name="order" type="number" min="1" class="form-control" value="${editing?.order || genres.length + 1}">
            </div>
            <div class="form-group">
              <label class="form-label" for="gfDesc">Mô tả ngắn *</label>
              <textarea id="gfDesc" name="description" class="form-control" rows="3">${VF.escapeHtml(editing?.description || '')}</textarea>
            </div>
            <button type="submit" class="btn btn--primary" style="width:100%;">
              ${editing ? '💾 Cập nhật thể loại' : '＋ Thêm thể loại'}
            </button>
          </form>
        </aside>
      </div>
    `;

    const cancelBtn = document.getElementById('cancelGEdit');
    if (cancelBtn) cancelBtn.addEventListener('click', () => { editGenreId = null; renderGenresTab(); });

    host.querySelectorAll('[data-editg]').forEach((b) =>
      b.addEventListener('click', () => { editGenreId = Number(b.dataset.editg); renderGenresTab(); })
    );
    host.querySelectorAll('[data-toggleg]').forEach((b) =>
      b.addEventListener('click', async () => {
        const g = genres.find((x) => Number(x.id) === Number(b.dataset.toggleg));
        if (!g) return;
        const next = g.status === 'archived' ? 'visible' : 'archived';
        const updated = await VanFlowAPI.update('genres', g.id, { status: next });
        genres = genres.map((x) => (Number(x.id) === Number(g.id) ? updated : x));
        VF.toast(`Đã chuyển thể loại sang trạng thái ${next === 'visible' ? 'Hiển thị' : 'Ẩn'}!`, 'success');
        renderGenresTab();
      })
    );

    document.getElementById('genreForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = e.target;
      const check = VF.validateForm(form, [
        {
          name: 'name',
          label: 'Tên thể loại',
          required: true,
          minLength: 3,
          custom: (val) =>
            genres.some((g) => g.name.toLowerCase() === val.toLowerCase() && Number(g.id) !== Number(editGenreId))
              ? 'Tên thể loại này đã tồn tại.'
              : '',
        },
        { name: 'order', label: 'Thứ tự hiển thị', required: true, min: 1 },
        { name: 'description', label: 'Mô tả ngắn', required: true, minLength: 8 },
      ]);
      if (!check.valid) return;

      const payload = {
        name: check.data.name,
        slug: check.data.name.toLowerCase().replace(/\s+/g, '-'),
        order: Number(check.data.order),
        description: check.data.description,
        status: editing ? editing.status : 'visible',
      };

      if (editing) {
        const updated = await VanFlowAPI.update('genres', editing.id, payload);
        genres = genres.map((g) => (Number(g.id) === Number(editing.id) ? updated : g));
        editGenreId = null;
        VF.toast('Đã cập nhật thể loại!', 'success');
      } else {
        const created = await VanFlowAPI.create('genres', payload);
        genres.push(created);
        VF.toast('Đã thêm thể loại mới (sẽ hiển thị ngay ở Trang chủ)!', 'success');
      }
      renderGenresTab();
    });
  }

  /* ---------------- TAB 2: CHỦ ĐỀ CHƯƠNG TRÌNH (topics) ---------------- */
  function renderTopicsTab() {
    const editing = topics.find((t) => Number(t.id) === Number(editTopicId)) || null;
    const genreMap = Object.fromEntries(genres.map((g) => [g.id, g.name]));

    host.innerHTML = `
      <div class="split-7-5">
        <section class="card">
          <h2 class="card__title mb-2">Chủ đề chương trình Ngữ văn (${topics.length})</h2>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Chủ đề</th>
                  <th>Thuộc thể loại</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                ${topics
                  .map(
                    (t) => `
                  <tr>
                    <td><strong>${VF.escapeHtml(t.name)}</strong></td>
                    <td>${VF.escapeHtml(genreMap[t.genreId] || '—')}</td>
                    <td>${VF.statusBadge(t.status)}</td>
                    <td>
                      <div class="flex-gap">
                        <button type="button" class="btn btn--sm" data-edittop="${t.id}">Sửa</button>
                        <button type="button" class="btn btn--sm" data-toggletop="${t.id}">
                          ${t.status === 'archived' ? 'Hiện lại' : 'Ẩn'}
                        </button>
                      </div>
                    </td>
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </section>

        <aside class="card">
          <div class="flex-between mb-2">
            <h2 class="card__title">${editing ? 'Sửa Chủ đề' : 'Thêm Chủ đề mới'}</h2>
            ${editing ? '<button type="button" id="cancelTopEdit" class="btn btn--sm">Hủy</button>' : ''}
          </div>
          <form id="topicForm" novalidate>
            <div class="form-group">
              <label class="form-label" for="tfName">Tên chủ đề *</label>
              <input id="tfName" name="name" class="form-control" value="${VF.escapeHtml(editing?.name || '')}">
            </div>
            <div class="form-group">
              <label class="form-label" for="tfGenre">Gắn với Thể loại *</label>
              <select id="tfGenre" name="genreId" class="form-control">
                ${genres.map((g) => `<option value="${g.id}" ${Number(editing?.genreId) === Number(g.id) ? 'selected' : ''}>${VF.escapeHtml(g.name)}</option>`).join('')}
              </select>
            </div>
            <button type="submit" class="btn btn--primary" style="width:100%;">
              ${editing ? '💾 Cập nhật chủ đề' : '＋ Thêm chủ đề'}
            </button>
          </form>
        </aside>
      </div>
    `;

    const cancelBtn = document.getElementById('cancelTopEdit');
    if (cancelBtn) cancelBtn.addEventListener('click', () => { editTopicId = null; renderTopicsTab(); });

    host.querySelectorAll('[data-edittop]').forEach((b) =>
      b.addEventListener('click', () => { editTopicId = Number(b.dataset.edittop); renderTopicsTab(); })
    );
    host.querySelectorAll('[data-toggletop]').forEach((b) =>
      b.addEventListener('click', async () => {
        const t = topics.find((x) => Number(x.id) === Number(b.dataset.toggletop));
        if (!t) return;
        const next = t.status === 'archived' ? 'visible' : 'archived';
        const updated = await VanFlowAPI.update('topics', t.id, { status: next });
        topics = topics.map((x) => (Number(x.id) === Number(t.id) ? updated : x));
        VF.toast('Đã cập nhật trạng thái chủ đề!', 'success');
        renderTopicsTab();
      })
    );

    document.getElementById('topicForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = e.target;
      const check = VF.validateForm(form, [
        {
          name: 'name',
          label: 'Tên chủ đề',
          required: true,
          minLength: 5,
          custom: (val) =>
            topics.some((t) => t.name.toLowerCase() === val.toLowerCase() && Number(t.id) !== Number(editTopicId))
              ? 'Tên chủ đề này đã tồn tại.'
              : '',
        },
      ]);
      if (!check.valid) return;

      const payload = {
        name: check.data.name,
        genreId: Number(form.elements.genreId.value),
        order: editing?.order || topics.length + 1,
        status: editing ? editing.status : 'visible',
      };

      if (editing) {
        const updated = await VanFlowAPI.update('topics', editing.id, payload);
        topics = topics.map((t) => (Number(t.id) === Number(editing.id) ? updated : t));
        editTopicId = null;
        VF.toast('Đã cập nhật chủ đề!', 'success');
      } else {
        const created = await VanFlowAPI.create('topics', payload);
        topics.push(created);
        VF.toast('Đã thêm chủ đề mới!', 'success');
      }
      renderTopicsTab();
    });
  }

  /* ---------------- TAB 3: THAM SỐ CẤU HÌNH HỆ THỐNG (settings) ---------------- */
  function renderSettingsTab() {
    host.innerHTML = `
      <section class="card" style="max-width:760px;">
        <h2 class="card__title mb-2">Cấu hình chung toàn nền tảng VănFlow</h2>
        <p class="text-sm text-muted mb-3">Mọi thay đổi tại đây (ví dụ danh sách lớp mở đăng ký) sẽ đồng bộ trực tiếp sang biểu mẫu Đăng ký và Giao bài viết.</p>
        <form id="settingsForm" novalidate>
          ${settings
            .map(
              (s) => `
            <div class="form-group">
              <label class="form-label" for="cfg-${VF.escapeHtml(s.key)}">${VF.escapeHtml(s.label)} (<code>${VF.escapeHtml(s.key)}</code>) *</label>
              <input id="cfg-${VF.escapeHtml(s.key)}" name="${VF.escapeHtml(s.key)}" class="form-control" value="${VF.escapeHtml(s.value)}">
            </div>`
            )
            .join('')}
          <button type="submit" class="btn btn--primary">💾 Lưu toàn bộ cấu hình</button>
        </form>
      </section>
    `;

    document.getElementById('settingsForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = e.target;
      const rules = settings.map((s) => ({
        name: s.key,
        label: s.label,
        required: true,
        custom: (val) => (s.key === 'defaultMinWords' && (Number.isNaN(Number(val)) || Number(val) < 50) ? 'Số từ tối thiểu mặc định phải từ 50 trở lên.' : ''),
      }));

      const check = VF.validateForm(form, rules);
      if (!check.valid) return;

      for (const s of settings) {
        const updated = await VanFlowAPI.update('settings', s.id, { value: check.data[s.key] });
        s.value = updated.value;
      }
      VF.toast('Đã lưu cập nhật cấu hình hệ thống!', 'success');
    });
  }

  VF.initRoleLayout({
    pageKey: 'admin-config',
    allowedRoles: ['admin'],
    title: 'Cấu hình Hệ thống, Thể loại & Chủ đề',
    subtitle: 'Quản lý danh mục khung chương trình Ngữ văn và các tham số vận hành nền tảng',
  }).then((user) => {
    if (user) initConfigPage();
  });
})();
