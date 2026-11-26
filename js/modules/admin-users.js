/* ==========================================================================
   MODULE MÀN HÌNH 15: QUẢN LÝ TÀI KHOẢN & DUYỆT GIÁO VIÊN
   (js/modules/admin-users.js)
   Tệp HTML: pages/admin-user-management.html | Vai trò: Admin | CRUD: C/R/U/Vô hiệu hóa | SV3
   ========================================================================== */

(function () {
  'use strict';

  const listHost = document.getElementById('userListHost');
  const searchInput = document.getElementById('uSearchInput');
  const roleFilter = document.getElementById('uRoleFilter');
  const statusFilter = document.getElementById('uStatusFilter');
  const viewToggleBtn = document.getElementById('userViewToggleBtn');

  const userForm = document.getElementById('adminUserForm');
  const formHeading = document.getElementById('userFormHeading');
  const cancelEditBtn = document.getElementById('cancelUserEditBtn');
  const classSelect = document.getElementById('ufClass');
  const submitBtn = document.getElementById('ufSubmitBtn');

  const rejectModal = document.getElementById('rejectTeacherModal');
  const rejectForm = document.getElementById('rejectReasonForm');
  const closeRejectBtn = document.getElementById('closeRejectModalBtn');

  let currentUser = null;
  let users = [];
  let editingUserId = null;
  let rejectingUserId = null;
  let viewMode = 'table';

  async function initUsersPage() {
    VF.renderLoading(listHost, 'Đang tải danh sách tài khoản toàn hệ thống...');
    try {
      const [uList, settings] = await Promise.all([
        VanFlowAPI.getAll('users', { includeArchived: true }),
        VanFlowAPI.getAll('settings', { ignoreDemoState: true }),
      ]);
      users = uList;

      const clsSetting = settings.find((s) => s.key === 'classes');
      const clsArr = clsSetting ? clsSetting.value.split(',').map((c) => c.trim()).filter(Boolean) : ['10A1', '11A2', '12A1'];
      classSelect.innerHTML = ['<option value="">— Không gán lớp —</option>', ...clsArr.map((c) => `<option value="${VF.escapeHtml(c)}">${VF.escapeHtml(c)}</option>`)].join('');

      const params = new URLSearchParams(window.location.search);
      if (params.get('status')) statusFilter.value = params.get('status');

      renderUserList();
    } catch (err) {
      VF.renderError(listHost, err.message, initUsersPage);
    }
  }

  function getFilteredUsers() {
    const kw = searchInput.value.trim().toLowerCase();
    const r = roleFilter.value;
    const st = statusFilter.value;
    return users.filter((u) => {
      if (r !== 'all' && u.role !== r) return false;
      if (st !== 'all' && u.status !== st) return false;
      if (kw && !String(u.name).toLowerCase().includes(kw) && !String(u.email).toLowerCase().includes(kw)) return false;
      return true;
    });
  }

  function buildActionButtons(u) {
    const isSelf = Number(u.id) === Number(currentUser.id);
    const btns = [`<button type="button" class="btn btn--sm" data-edituser="${u.id}">Sửa</button>`];

    if (u.status === 'pending') {
      btns.push(`<button type="button" class="btn btn--sm btn--primary" data-approve="${u.id}">✓ Duyệt GV</button>`);
      btns.push(`<button type="button" class="btn btn--sm btn--danger" data-reject="${u.id}">✕ Từ chối</button>`);
    } else if (!isSelf) {
      if (u.status === 'disabled' || u.status === 'rejected') {
        btns.push(`<button type="button" class="btn btn--sm btn--primary" data-activate="${u.id}">Kích hoạt</button>`);
      } else {
        btns.push(`<button type="button" class="btn btn--sm btn--danger" data-disable="${u.id}">Vô hiệu hóa</button>`);
      }
    }
    return btns.join('');
  }

  function renderUserList() {
    const list = getFilteredUsers();
    if (!list.length) {
      VF.renderEmpty(listHost, 'Không tìm thấy tài khoản phù hợp', 'Thử xóa từ khóa hoặc chuyển bộ lọc về "Mọi trạng thái".', 'Đặt lại bộ lọc', () => {
        searchInput.value = '';
        roleFilter.value = 'all';
        statusFilter.value = 'all';
        renderUserList();
      });
      return;
    }

    if (viewMode === 'card') {
      listHost.innerHTML = `
        <div class="grid-2">
          ${list
            .map(
              (u) => `
            <article class="card">
              <div class="flex-between mb-2">
                <strong>${VF.escapeHtml(u.name)}</strong>
                ${VF.statusBadge(u.status)}
              </div>
              <p class="text-sm text-muted" style="margin:0 0 8px;">${VF.escapeHtml(u.email)}<br>${VF.escapeHtml(VF.ROLE_LABELS[u.role])} ${u.class ? `· Lớp ${VF.escapeHtml(u.class)}` : ''}</p>
              <div class="flex-gap">${buildActionButtons(u)}</div>
            </article>`
            )
            .join('')}
        </div>
      `;
    } else {
      listHost.innerHTML = `
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Người dùng</th>
                <th>Vai trò / Lớp</th>
                <th>Trạng thái</th>
                <th>Thao tác quản trị</th>
              </tr>
            </thead>
            <tbody>
              ${list
                .map(
                  (u) => `
                <tr>
                  <td>
                    <strong>${VF.escapeHtml(u.name)}</strong>
                    <div class="text-sm text-muted">${VF.escapeHtml(u.email)}</div>
                    ${u.status === 'rejected' && u.rejectReason ? `<div class="text-sm" style="color:var(--color-danger);">Lý do: ${VF.escapeHtml(u.rejectReason)}</div>` : ''}
                  </td>
                  <td>${VF.escapeHtml(VF.ROLE_LABELS[u.role])}${u.class ? ` · <strong>${VF.escapeHtml(u.class)}</strong>` : ''}</td>
                  <td>${VF.statusBadge(u.status)}</td>
                  <td><div class="flex-gap">${buildActionButtons(u)}</div></td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    bindListActionEvents();
  }

  function bindListActionEvents() {
    listHost.querySelectorAll('[data-edituser]').forEach((b) =>
      b.addEventListener('click', () => {
        const u = users.find((x) => Number(x.id) === Number(b.dataset.edituser));
        if (!u) return;
        editingUserId = u.id;
        formHeading.textContent = `Sửa tài khoản: ${u.name}`;
        cancelEditBtn.hidden = false;
        submitBtn.textContent = '💾 Lưu cập nhật tài khoản';
        userForm.elements.name.value = u.name;
        userForm.elements.email.value = u.email;
        userForm.elements.role.value = u.role;
        userForm.elements.class.value = u.class || '';
        userForm.elements.school.value = u.school || '';
        userForm.elements.password.value = u.password || 'password123';
        VF.clearFormErrors(userForm);
      })
    );

    listHost.querySelectorAll('[data-approve]').forEach((b) =>
      b.addEventListener('click', async () => {
        const id = Number(b.dataset.approve);
        const updated = await VanFlowAPI.update('users', id, { status: 'active', rejectReason: '' });
        users = users.map((u) => (Number(u.id) === id ? updated : u));
        VF.toast('Đã phê duyệt kích hoạt tài khoản Giáo viên!', 'success');
        renderUserList();
      })
    );

    listHost.querySelectorAll('[data-reject]').forEach((b) =>
      b.addEventListener('click', () => {
        rejectingUserId = Number(b.dataset.reject);
        rejectForm.reset();
        VF.clearFormErrors(rejectForm);
        rejectModal.showModal();
      })
    );

    listHost.querySelectorAll('[data-disable]').forEach((b) =>
      b.addEventListener('click', async () => {
        const id = Number(b.dataset.disable);
        if (id === Number(currentUser.id)) {
          VF.toast('Không thể tự vô hiệu hóa tài khoản Quản trị viên đang đăng nhập!', 'error');
          return;
        }
        const updated = await VanFlowAPI.archive('users', id, 'disabled');
        users = users.map((u) => (Number(u.id) === id ? updated : u));
        VF.toast('Đã vô hiệu hóa tài khoản (giữ nguyên dữ liệu lịch sử).');
        renderUserList();
      })
    );

    listHost.querySelectorAll('[data-activate]').forEach((b) =>
      b.addEventListener('click', async () => {
        const id = Number(b.dataset.activate);
        const updated = await VanFlowAPI.update('users', id, { status: 'active' });
        users = users.map((u) => (Number(u.id) === id ? updated : u));
        VF.toast('Đã kích hoạt lại tài khoản!', 'success');
        renderUserList();
      })
    );
  }

  function resetUserForm() {
    editingUserId = null;
    formHeading.textContent = 'Tạo Tài khoản mới';
    cancelEditBtn.hidden = true;
    submitBtn.textContent = '＋ Tạo tài khoản';
    userForm.reset();
    userForm.elements.school.value = 'THPT Chu Văn An';
    userForm.elements.password.value = 'password123';
    VF.clearFormErrors(userForm);
  }

  cancelEditBtn.addEventListener('click', resetUserForm);

  userForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const check = VF.validateForm(userForm, [
      { name: 'name', label: 'Họ và tên', required: true, minLength: 3 },
      {
        name: 'email',
        label: 'Email',
        required: true,
        email: true,
        custom: (val) => {
          const dup = users.some(
            (u) => String(u.email).toLowerCase() === val.toLowerCase() && Number(u.id) !== Number(editingUserId)
          );
          return dup ? 'Email này đã được sử dụng bởi tài khoản khác.' : '';
        },
      },
      { name: 'password', label: 'Mật khẩu', required: true, minLength: 6, noTrim: true },
    ]);
    if (!check.valid) return;

    const payload = {
      name: check.data.name,
      email: check.data.email,
      role: userForm.elements.role.value,
      class: userForm.elements.class.value,
      school: userForm.elements.school.value.trim() || 'THPT Chu Văn An',
      password: check.data.password,
    };

    if (editingUserId) {
      const updated = await VanFlowAPI.update('users', editingUserId, payload);
      users = users.map((u) => (Number(u.id) === Number(editingUserId) ? updated : u));
      VF.toast('Đã cập nhật tài khoản!', 'success');
    } else {
      const created = await VanFlowAPI.create('users', { ...payload, essayAvg: 0, status: 'active' });
      users.unshift(created);
      VF.toast('Đã tạo tài khoản mới thành công!', 'success');
    }
    resetUserForm();
    renderUserList();
  });

  rejectForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const check = VF.validateForm(rejectForm, [
      { name: 'reason', label: 'Lý do từ chối', required: true, minLength: 8 },
    ]);
    if (!check.valid || !rejectingUserId) return;

    const updated = await VanFlowAPI.update('users', rejectingUserId, {
      status: 'rejected',
      rejectReason: check.data.reason,
    });
    users = users.map((u) => (Number(u.id) === Number(rejectingUserId) ? updated : u));
    rejectModal.close();
    VF.toast('Đã từ chối yêu cầu đăng ký Giáo viên.');
    renderUserList();
  });

  closeRejectBtn.addEventListener('click', () => rejectModal.close());
  searchInput.addEventListener('input', renderUserList);
  roleFilter.addEventListener('change', renderUserList);
  statusFilter.addEventListener('change', renderUserList);
  viewToggleBtn.addEventListener('click', () => {
    viewMode = viewMode === 'table' ? 'card' : 'table';
    viewToggleBtn.textContent = viewMode === 'table' ? 'Chế độ: Bảng' : 'Chế độ: Thẻ Card';
    renderUserList();
  });

  VF.initRoleLayout({
    pageKey: 'admin-user-management',
    allowedRoles: ['admin'],
    title: 'Quản lý Tài khoản & Phân quyền',
    subtitle: 'Quản trị vòng đời tài khoản Học sinh, xét duyệt Giáo viên mới và phân công lớp học',
  }).then((user) => {
    if (!user) return;
    currentUser = user;
    initUsersPage();
  });
})();
