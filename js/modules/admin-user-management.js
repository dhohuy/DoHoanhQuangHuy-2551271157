/* ==========================================================================
   VĂNFLOW — QUẢN LÝ TÀI KHOẢN & DUYỆT GIÁO VIÊN (admin-user-management.js)
   Phụ trách chính: Nguyễn Tường Thành Nam (admin-user-management.html · Route Guard: admin)
   Duyệt GV (active), Từ chối GV (bắt buộc nhập rejectReason), Tạo/Sửa, Chặn tự khóa.
   ========================================================================== */

(function (window, document) {
  'use strict';

  document.addEventListener('DOMContentLoaded', async () => {
    const adminUser = await window.VF.initRoleLayout({
      pageKey: 'admin-user-management',
      allowedRoles: ['admin'],
      title: 'Quản lý Tài khoản & Phê duyệt Giáo viên',
      subtitle: 'Tạo/sửa tài khoản, gán vai trò & lớp học, phê duyệt hoặc từ chối hồ sơ Giáo viên chờ duyệt kèm lý do.',
    });
    if (!adminUser) return;

    const host = document.getElementById('adminUsersHost');
    const searchInp = document.getElementById('auSearch');
    const roleFilter = document.getElementById('auRoleFilter');
    const statusFilter = document.getElementById('auStatusFilter');
    const btnOpenCreate = document.getElementById('btnOpenCreateUser');

    const userModal = document.getElementById('userModal');
    const userModalTitle = document.getElementById('userModalTitle');
    const userForm = document.getElementById('adminUserForm');

    const rejectModal = document.getElementById('rejectModal');
    const rejectForm = document.getElementById('rejectTeacherForm');
    const rejectTargetLabel = document.getElementById('rejectTargetLabel');

    const params = new URLSearchParams(window.location.search);
    if (params.get('status')) statusFilter.value = params.get('status');

    let users = [];
    let editingUserId = null;
    let rejectingUserId = null;

    async function loadUsers() {
      window.VF.renderLoading(host, 'Đang tải danh sách tài khoản hệ thống...');
      try {
        const list = await window.VF.api.getAll('users', { includeArchived: true, delay: 70 });
        users = list;
        if (!users.length) {
          window.VF.renderEmpty(host, 'Không có tài khoản nào', 'Chưa có người dùng hoặc đang bật chế độ Giả lập Rỗng.');
          return;
        }
        renderUsers();
      } catch (err) {
        window.VF.renderError(host, err.message, loadUsers);
      }
    }

    function renderUsers() {
      const q = searchInp.value.trim().toLowerCase();
      const rf = roleFilter.value;
      const sf = statusFilter.value;

      const pendingTeachers = users.filter((u) => u.role === 'teacher' && u.status === 'pending');

      const filtered = users.filter((u) => {
        const okRole = rf === 'all' || u.role === rf;
        const okStatus = sf === 'all' || u.status === sf;
        const okSearch =
          !q ||
          String(u.name || '').toLowerCase().includes(q) ||
          String(u.email || '').toLowerCase().includes(q) ||
          String(u.class || '').toLowerCase().includes(q);
        return okRole && okStatus && okSearch;
      });

      host.innerHTML = `
        ${
          pendingTeachers.length
            ? `
          <section class="card card--heritage mb-3" aria-labelledby="pendingTeachersHeading">
            <div class="card__header">
              <h2 id="pendingTeachersHeading" class="card__title">Hàng đợi Phê duyệt Giáo viên (${pendingTeachers.length})</h2>
              <span class="badge badge--warning">Cần xử lý duyệt / từ chối</span>
            </div>
            <div class="grid-2">
              ${pendingTeachers
                .map(
                  (t) => `
                <article class="outline-item" style="margin:0;">
                  <div class="flex-between mb-2">
                    <strong>${window.VF.escapeHtml(t.name)}</strong>
                    ${window.VF.statusBadge(t.status)}
                  </div>
                  <p class="text-sm text-muted" style="margin:0 0 10px;">
                    ${window.VF.escapeHtml(t.email)} · ${window.VF.escapeHtml(t.school || '—')} · Lớp/Tổ: ${window.VF.escapeHtml(t.class || '—')}
                  </p>
                  <div class="flex-gap">
                    <button type="button" class="btn btn--primary btn--sm" data-approve-gv="${t.id}">✓ Phê duyệt (Hoạt động)</button>
                    <button type="button" class="btn btn--danger btn--sm" data-reject-gv="${t.id}">✕ Từ chối (Ghi lý do)</button>
                  </div>
                </article>
              `
                )
                .join('')}
            </div>
          </section>
        `
            : ''
        }

        <section class="card" aria-labelledby="allUsersTableHeading">
          <div class="card__header">
            <h2 id="allUsersTableHeading" class="card__title">Danh sách toàn bộ tài khoản (${filtered.length})</h2>
            <span class="badge badge--neutral">Bảo vệ chống tự vô hiệu hóa</span>
          </div>
          ${
            filtered.length
              ? `
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Họ tên &amp; Email</th>
                    <th>Vai trò</th>
                    <th>Lớp / Trường</th>
                    <th>Trạng thái</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  ${filtered
                    .map((u) => {
                      const isSelf = Number(u.id) === Number(adminUser.id);
                      return `
                        <tr>
                          <td>
                            <strong>${window.VF.escapeHtml(u.name)}</strong> ${isSelf ? '<span class="badge badge--primary">Bạn</span>' : ''}
                            <div class="text-sm text-muted">${window.VF.escapeHtml(u.email)}</div>
                            ${
                              u.status === 'rejected' && u.rejectReason
                                ? `<div class="text-sm" style="color:var(--color-danger);">Lý do từ chối: ${window.VF.escapeHtml(u.rejectReason)}</div>`
                                : ''
                            }
                          </td>
                          <td><span class="badge badge--neutral">${window.VF.escapeHtml(window.VF.ROLE_LABELS[u.role] || u.role)}</span></td>
                          <td>
                            <div>${window.VF.escapeHtml(u.class || '—')}</div>
                            <div class="text-sm text-muted">${window.VF.escapeHtml(u.school || '—')}</div>
                          </td>
                          <td>${window.VF.statusBadge(u.status)}</td>
                          <td>
                            <div class="flex-gap">
                              <button type="button" class="btn btn--sm" data-edit-user="${u.id}">Sửa</button>
                              ${
                                u.status === 'pending'
                                  ? `<button type="button" class="btn btn--primary btn--sm" data-approve-gv="${u.id}">Duyệt</button>
                                     <button type="button" class="btn btn--danger btn--sm" data-reject-gv="${u.id}">Từ chối</button>`
                                  : u.status === 'active'
                                    ? `<button type="button" class="btn btn--danger btn--sm" data-toggle-disable="${u.id}" ${isSelf ? 'disabled title="Không thể tự vô hiệu hóa chính mình"' : ''}>Vô hiệu hóa</button>`
                                    : `<button type="button" class="btn btn--secondary btn--sm" data-activate-user="${u.id}">Kích hoạt lại</button>`
                              }
                            </div>
                          </td>
                        </tr>
                      `;
                    })
                    .join('')}
                </tbody>
              </table>
            </div>
          `
              : '<p class="text-sm text-muted">Không có tài khoản nào khớp tiêu chí lọc.</p>'
          }
        </section>
      `;

      // Phê duyệt Giáo viên -> active
      host.querySelectorAll('[data-approve-gv]').forEach((btn) =>
        btn.addEventListener('click', async () => {
          const id = Number(btn.dataset.approveGv);
          await window.VF.api.update('users', id, { status: 'active', rejectReason: '' });
          window.VF.toast('Đã phê duyệt tài khoản Giáo viên thành công!', 'success');
          await loadUsers();
        })
      );

      // Mở hộp thoại Từ chối Giáo viên (bắt buộc nhập lý do)
      host.querySelectorAll('[data-reject-gv]').forEach((btn) =>
        btn.addEventListener('click', () => {
          const target = users.find((u) => Number(u.id) === Number(btn.dataset.rejectGv));
          if (!target) return;
          rejectingUserId = target.id;
          rejectTargetLabel.textContent = `Từ chối hồ sơ Giáo viên: ${target.name} (${target.email})`;
          rejectForm.reset();
          window.VF.clearFormErrors(rejectForm);
          if (typeof rejectModal.showModal === 'function') rejectModal.showModal();
        })
      );

      // Vô hiệu hóa (có chặn tự vô hiệu hóa chính mình)
      host.querySelectorAll('[data-toggle-disable]').forEach((btn) =>
        btn.addEventListener('click', async () => {
          const id = Number(btn.dataset.toggleDisable);
          if (id === Number(adminUser.id)) {
            window.VF.toast('Không thể tự vô hiệu hóa tài khoản Quản trị viên đang đăng nhập!', 'error');
            return;
          }
          await window.VF.api.archive('users', id, 'disabled');
          window.VF.toast('Đã vô hiệu hóa tài khoản (lịch sử học tập vẫn được giữ nguyên).', 'success');
          await loadUsers();
        })
      );

      // Kích hoạt lại tài khoản
      host.querySelectorAll('[data-activate-user]').forEach((btn) =>
        btn.addEventListener('click', async () => {
          await window.VF.api.update('users', Number(btn.dataset.activateUser), { status: 'active' });
          window.VF.toast('Đã kích hoạt lại tài khoản sang trạng thái Hoạt động!', 'success');
          await loadUsers();
        })
      );

      // Mở modal Sửa tài khoản
      host.querySelectorAll('[data-edit-user]').forEach((btn) =>
        btn.addEventListener('click', () => {
          const target = users.find((u) => Number(u.id) === Number(btn.dataset.editUser));
          if (!target) return;
          editingUserId = target.id;
          userModalTitle.textContent = `Chỉnh sửa tài khoản #${target.id}`;
          window.VF.clearFormErrors(userForm);
          userForm.elements.name.value = target.name || '';
          userForm.elements.email.value = target.email || '';
          userForm.elements.role.value = target.role || 'student';
          userForm.elements.className.value = target.class || '';
          userForm.elements.school.value = target.school || '';
          userForm.elements.password.value = '';
          if (typeof userModal.showModal === 'function') userModal.showModal();
        })
      );
    }

    // Nút Tạo mới tài khoản
    btnOpenCreate.addEventListener('click', () => {
      editingUserId = null;
      userModalTitle.textContent = 'Tạo tài khoản người dùng mới';
      userForm.reset();
      userForm.elements.school.value = 'THPT Chu Văn An';
      window.VF.clearFormErrors(userForm);
      if (typeof userModal.showModal === 'function') userModal.showModal();
    });

    // Đóng modal
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dlg = btn.closest('dialog');
        if (dlg && dlg.open) dlg.close();
      });
    });

    // Lưu tạo/sửa tài khoản
    userForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const check = window.VF.validateForm(userForm, [
        { name: 'name', label: 'Họ và tên', required: true, minLength: 3 },
        {
          name: 'email',
          label: 'Email',
          required: true,
          email: true,
          custom: (val) => {
            const dup = users.find(
              (u) => u.email.toLowerCase() === val.toLowerCase() && Number(u.id) !== Number(editingUserId)
            );
            return dup ? 'Địa chỉ email này đã tồn tại trên tài khoản khác.' : '';
          },
        },
        { name: 'role', label: 'Vai trò', required: true },
        { name: 'school', label: 'Trường / Đơn vị', required: true, minLength: 3 },
        {
          name: 'password',
          label: 'Mật khẩu',
          noTrim: true,
          custom: (val) => {
            if (!editingUserId && val.length < 6) return 'Mật khẩu tạo mới cần tối thiểu 6 ký tự.';
            if (editingUserId && val && val.length < 6) return 'Mật khẩu mới cần tối thiểu 6 ký tự.';
            return '';
          },
        },
      ]);
      if (!check.valid) return;

      const payload = {
        name: check.data.name,
        email: check.data.email.toLowerCase(),
        role: check.data.role,
        class: userForm.elements.className.value.trim(),
        school: check.data.school,
      };
      if (check.data.password) payload.password = check.data.password;

      if (editingUserId) {
        await window.VF.api.update('users', editingUserId, payload);
        window.VF.toast('Đã cập nhật tài khoản thành công!', 'success');
      } else {
        await window.VF.api.create('users', { ...payload, essayAvg: 0, status: 'active' });
        window.VF.toast('Đã tạo tài khoản mới thành công!', 'success');
      }
      if (userModal.open) userModal.close();
      await loadUsers();
    });

    // Lưu Từ chối Giáo viên (bắt buộc nhập lý do >= 8 ký tự)
    rejectForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const check = window.VF.validateForm(rejectForm, [
        { name: 'rejectReason', label: 'Lý do từ chối', required: true, minLength: 8 },
      ]);
      if (!check.valid || !rejectingUserId) return;

      await window.VF.api.update('users', rejectingUserId, {
        status: 'rejected',
        rejectReason: check.data.rejectReason,
      });
      if (rejectModal.open) rejectModal.close();
      window.VF.toast('Đã từ chối hồ sơ Giáo viên và lưu lý do phản hồi!', 'success');
      rejectingUserId = null;
      await loadUsers();
    });

    searchInp.addEventListener('input', renderUsers);
    roleFilter.addEventListener('change', renderUsers);
    statusFilter.addEventListener('change', renderUsers);

    await loadUsers();
  });
})(window, document);
