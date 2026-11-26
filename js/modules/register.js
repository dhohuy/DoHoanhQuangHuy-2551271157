/* ==========================================================================
   MODULE MÀN HÌNH 03: ĐĂNG KÝ TÀI KHOẢN (js/modules/register.js)
   Tệp HTML: pages/register.html | Vai trò: Khách | CRUD: C (users) | SV1
   ========================================================================== */

(function () {
  'use strict';

  const form = document.getElementById('registerForm');
  const roleSelect = document.getElementById('regRole');
  const classSelect = document.getElementById('regClass');
  const schoolLabel = document.getElementById('schoolLabel');
  const pendingNotice = document.getElementById('teacherPendingNotice');
  const togglePwdCheck = document.getElementById('togglePwdCheck');
  const submitBtn = document.getElementById('regSubmitBtn');
  const successBox = document.getElementById('registerSuccessBox');

  async function loadClassesFromSettings() {
    try {
      const settings = await VanFlowAPI.getAll('settings', { ignoreDemoState: true });
      const classSetting = settings.find((s) => s.key === 'classes');
      const classes = classSetting
        ? classSetting.value.split(',').map((c) => c.trim()).filter(Boolean)
        : ['10A1', '11A1', '12A1'];
      classSelect.innerHTML = classes.map((c) => `<option value="${VF.escapeHtml(c)}">${VF.escapeHtml(c)}</option>`).join('');
    } catch (_) {
      classSelect.innerHTML = '<option value="12A1">12A1</option><option value="11A2">11A2</option>';
    }
  }

  function updateRoleFields() {
    const isTeacher = roleSelect.value === 'teacher';
    pendingNotice.hidden = !isTeacher;
    schoolLabel.textContent = isTeacher ? 'Trường & Tổ chuyên môn *' : 'Trường THPT';
  }

  roleSelect.addEventListener('change', updateRoleFields);

  togglePwdCheck.addEventListener('change', () => {
    const type = togglePwdCheck.checked ? 'text' : 'password';
    document.getElementById('regPassword').type = type;
    document.getElementById('regConfirm').type = type;
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const isTeacher = roleSelect.value === 'teacher';

    const existingUsers = await VanFlowAPI.getAll('users', { includeArchived: true, ignoreDemoState: true });

    const check = VF.validateForm(form, [
      { name: 'name', label: 'Họ và tên', required: true, minLength: 3 },
      {
        name: 'email',
        label: 'Email',
        required: true,
        email: true,
        custom: (val) =>
          existingUsers.some((u) => String(u.email).toLowerCase() === val.toLowerCase())
            ? 'Email này đã được đăng ký trong hệ thống.'
            : '',
      },
      { name: 'school', label: 'Trường / Tổ chuyên môn', required: isTeacher, minLength: isTeacher ? 4 : 0 },
      { name: 'password', label: 'Mật khẩu', required: true, minLength: 8, noTrim: true },
      {
        name: 'confirmPassword',
        label: 'Xác nhận mật khẩu',
        required: true,
        noTrim: true,
        custom: (val, data) => (val !== data.password ? 'Mật khẩu xác nhận không khớp.' : ''),
      },
    ]);

    if (!check.valid) return;

    submitBtn.disabled = true;
    submitBtn.textContent = 'Đang tạo tài khoản...';

    try {
      const status = isTeacher ? 'pending' : 'active';
      const created = await VanFlowAPI.create('users', {
        name: check.data.name,
        email: check.data.email,
        password: check.data.password,
        role: roleSelect.value,
        class: classSelect.value,
        school: check.data.school || 'THPT Chu Văn An',
        essayAvg: 0,
        status,
      });

      form.hidden = true;
      successBox.hidden = false;

      if (isTeacher) {
        successBox.innerHTML = `
          <div class="state-box">
            <div class="mb-2">${VF.statusBadge('pending')}</div>
            <h3>Đã gửi yêu cầu đăng ký Giáo viên!</h3>
            <p class="text-muted">Tài khoản <strong>${VF.escapeHtml(created.email)}</strong> đang ở trạng thái <strong>Chờ duyệt</strong>. Sau khi Quản trị viên phê duyệt, thầy/cô có thể đăng nhập để dựng học liệu.</p>
            <div class="flex-gap mt-2" style="justify-content:center;">
              <a href="login.html" class="btn btn--primary">Tới trang Đăng nhập</a>
              <a href="../index.html" class="btn">Về trang chủ</a>
            </div>
          </div>
        `;
      } else {
        VF.auth.setCurrentUser(created);
        VF.toast('Đăng ký thành công! Đang chuyển tới Bảng điều khiển Học sinh...', 'success');
        successBox.innerHTML = `
          <div class="state-box">
            <div class="mb-2">${VF.statusBadge('active')}</div>
            <h3>Chào mừng ${VF.escapeHtml(created.name)}!</h3>
            <p class="text-muted">Tài khoản Học sinh lớp <strong>${VF.escapeHtml(created.class)}</strong> đã được kích hoạt.</p>
            <a href="student-dashboard.html" class="btn btn--primary">Vào học ngay →</a>
          </div>
        `;
      }
    } catch (err) {
      VF.toast(err.message, 'error');
      submitBtn.disabled = false;
      submitBtn.textContent = 'Đăng ký tài khoản';
    }
  });

  VF.initGuestLayout('register').then(() => {
    loadClassesFromSettings();
    updateRoleFields();
  });
})();
