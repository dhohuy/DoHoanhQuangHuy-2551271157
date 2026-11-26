/* ==========================================================================
   MODULE MÀN HÌNH DÙNG CHUNG: HỒ SƠ CÁ NHÂN (js/modules/profile.js)
   Tệp HTML: pages/profile.html | Vai trò: HS / GV / Admin | CRUD: R/U | SV3
   ========================================================================== */

(function () {
  'use strict';

  const host = document.getElementById('profileHost');

  async function initProfile(sessionUser) {
    const fullUser = (await VanFlowAPI.getById('users', sessionUser.id)) || sessionUser;

    host.innerHTML = `
      <section class="card">
        <div class="flex-between mb-2">
          <div>
            <h2 class="card__title">${VF.escapeHtml(fullUser.name)}</h2>
            <p class="text-sm text-muted" style="margin:2px 0 0;">Vai trò: <strong>${VF.escapeHtml(VF.ROLE_LABELS[fullUser.role])}</strong> · ${VF.escapeHtml(fullUser.email)}</p>
          </div>
          ${VF.statusBadge(fullUser.status)}
        </div>

        <form id="profileForm" novalidate class="mt-2">
          <div class="form-group">
            <label class="form-label" for="pfName">Họ và tên *</label>
            <input id="pfName" name="name" class="form-control" value="${VF.escapeHtml(fullUser.name)}">
          </div>
          <div class="grid-2">
            <div class="form-group">
              <label class="form-label" for="pfClass">Lớp học</label>
              <input id="pfClass" name="class" class="form-control" value="${VF.escapeHtml(fullUser.class || '')}">
            </div>
            <div class="form-group">
              <label class="form-label" for="pfSchool">Trường / Đơn vị *</label>
              <input id="pfSchool" name="school" class="form-control" value="${VF.escapeHtml(fullUser.school || 'THPT Chu Văn An')}">
            </div>
          </div>
          <div class="form-group">
            <label class="form-label" for="pfNewPwd">Đổi mật khẩu mới (để trống nếu giữ nguyên)</label>
            <input id="pfNewPwd" name="newPassword" type="password" class="form-control" placeholder="Nhập tối thiểu 8 ký tự nếu muốn đổi mật khẩu">
          </div>
          <button type="submit" class="btn btn--primary">💾 Lưu cập nhật hồ sơ</button>
        </form>
      </section>
    `;

    document.getElementById('profileForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = e.target;
      const check = VF.validateForm(form, [
        { name: 'name', label: 'Họ và tên', required: true, minLength: 3 },
        { name: 'school', label: 'Trường / Đơn vị', required: true, minLength: 3 },
        {
          name: 'newPassword',
          label: 'Mật khẩu mới',
          noTrim: true,
          custom: (val) => (val && val.length < 8 ? 'Mật khẩu mới cần tối thiểu 8 ký tự.' : ''),
        },
      ]);
      if (!check.valid) return;

      const patch = {
        name: check.data.name,
        class: form.elements.class.value.trim(),
        school: check.data.school,
      };
      if (check.data.newPassword) patch.password = check.data.newPassword;

      const updated = await VanFlowAPI.update('users', fullUser.id, patch);
      VF.auth.setCurrentUser(updated);
      VF.toast('Đã cập nhật thông tin hồ sơ cá nhân!', 'success');
      setTimeout(() => window.location.reload(), 400);
    });
  }

  VF.initRoleLayout({
    pageKey: 'profile',
    allowedRoles: ['student', 'teacher', 'admin'],
    title: 'Hồ sơ cá nhân',
    subtitle: 'Xem và cập nhật thông tin tài khoản đang đăng nhập',
  }).then((user) => {
    if (user) initProfile(user);
  });
})();
