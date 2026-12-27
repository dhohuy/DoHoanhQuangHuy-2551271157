/* ==========================================================================
   VĂNFLOW — XỬ LÝ ĐĂNG NHẬP & ĐĂNG KÝ 4 VAI TRÒ (js/modules/auth-pages.js)
   Phụ trách chính: Nguyễn Tường Thành Nam (login.html · register.html · luồng Giáo viên chờ duyệt)
   ========================================================================== */

(function (window, document) {
  'use strict';

  function showAlertBox(hostEl, type, title, message) {
    if (!hostEl) return;
    const isErr = type === 'error';
    const isWarn = type === 'warning';
    const borderColor = isErr
      ? 'var(--color-danger)'
      : isWarn
        ? 'var(--color-warning)'
        : 'var(--color-success)';
    const bgColor = isErr
      ? 'var(--color-danger-bg)'
      : isWarn
        ? 'var(--color-warning-bg)'
        : 'var(--color-success-bg)';
    const textColor = isErr
      ? 'var(--color-danger)'
      : isWarn
        ? 'var(--color-warning)'
        : 'var(--color-success)';

    hostEl.innerHTML = `
      <div role="${isErr ? 'alert' : 'status'}" style="padding:14px 16px; border-radius:var(--radius-md); border:1px solid ${borderColor}; border-left:4px solid ${borderColor}; background:${bgColor}; color:${textColor}; margin-bottom:16px;">
        <strong>${window.VF.escapeHtml(title)}</strong>
        <p style="margin:6px 0 0; font-size:0.9rem;">${window.VF.escapeHtml(message)}</p>
      </div>
    `;
  }

  function bindPasswordToggles() {
    document.querySelectorAll('[data-toggle-pass]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const inp = document.getElementById(btn.dataset.togglePass);
        if (!inp) return;
        const show = inp.type === 'password';
        inp.type = show ? 'text' : 'password';
        btn.setAttribute('aria-pressed', String(show));
        btn.innerHTML = show
          ? `${window.VF.icon('eye-off')} <span>Ẩn mật khẩu</span>`
          : `${window.VF.icon('eye')} <span>Hiện mật khẩu</span>`;
      });
    });
  }

  /* 1. TRANG ĐĂNG NHẬP (pages/login.html) */
  async function initLoginPage() {
    await window.VF.initGuestLayout('login');
    bindPasswordToggles();

    const form = document.getElementById('loginForm');
    const feedbackHost = document.getElementById('loginFeedback');
    const demoAccountsHost = document.getElementById('demoAccountsList');

    // Cho phép bấm điền nhanh tài khoản mẫu (kể cả trạng thái chờ duyệt / từ chối / vô hiệu)
    if (demoAccountsHost) {
      demoAccountsHost.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-fill-email]');
        if (!btn || !form) return;
        form.elements.email.value = btn.dataset.fillEmail;
        form.elements.password.value = btn.dataset.fillPass || 'password123';
        window.VF.clearFormErrors(form);
        feedbackHost.innerHTML = '';
        window.VF.toast(`Đã điền sẵn tài khoản ${btn.dataset.fillLabel || btn.dataset.fillEmail}.`);
      });
    }

    if (!form) return;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      feedbackHost.innerHTML = '';

      const check = window.VF.validateForm(form, [
        { name: 'email', label: 'Email đăng nhập', required: true, email: true },
        { name: 'password', label: 'Mật khẩu', required: true, minLength: 6, noTrim: true },
      ]);
      if (!check.valid) return;

      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;

      try {
        const res = await window.VF.auth.login(check.data.email, check.data.password);
        if (!res.ok) {
          if (res.status === 'pending') {
            showAlertBox(feedbackHost, 'warning', 'Tài khoản Giáo viên đang chờ duyệt', res.message);
          } else if (res.status === 'rejected') {
            showAlertBox(feedbackHost, 'error', 'Hồ sơ đăng ký bị từ chối', res.message);
          } else if (res.status === 'disabled') {
            showAlertBox(feedbackHost, 'error', 'Tài khoản đã bị vô hiệu hóa', res.message);
          } else {
            showAlertBox(feedbackHost, 'error', 'Đăng nhập không thành công', res.message);
          }
          return;
        }

        showAlertBox(
          feedbackHost,
          'success',
          `Xin chào ${res.user.name}!`,
          `Đang chuyển vào không gian ${window.VF.ROLE_LABELS[res.user.role]}...`
        );
        window.VF.toast('Đăng nhập thành công!', 'success');
        setTimeout(() => {
          window.location.href = res.redirect;
        }, 450);
      } catch (err) {
        showAlertBox(feedbackHost, 'error', 'Lỗi hệ thống', err.message || 'Không thể kết nối hệ thống dữ liệu.');
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  /* 2. TRANG ĐĂNG KÝ (pages/register.html) */
  async function initRegisterPage() {
    await window.VF.initGuestLayout('register');
    bindPasswordToggles();

    // Nạp danh sách lớp gợi ý từ settings.classes (Mục 09)
    try {
      const settings = await window.VF.api.getAll('settings', { ignoreDemoState: true, delay: 0 });
      const clsSetting = settings.find((s) => s.key === 'classes');
      const dl = document.getElementById('vfClassOptions');
      if (dl && clsSetting && clsSetting.value) {
        dl.innerHTML = String(clsSetting.value)
          .split(',')
          .map((c) => c.trim())
          .filter(Boolean)
          .map((c) => `<option value="${window.VF.escapeHtml(c)}"></option>`)
          .join('');
      }
    } catch (_) {
      // Giữ danh sách trống an toàn
    }

    const form = document.getElementById('registerForm');
    const feedbackHost = document.getElementById('registerFeedback');
    const roleNotice = document.getElementById('teacherApprovalNotice');
    if (!form) return;

    const roleSelect = form.elements.role;
    const syncRoleNotice = () => {
      if (!roleNotice || !roleSelect) return;
      const teacher = roleSelect.value === 'teacher';
      roleNotice.hidden = !teacher;
      const field = form.elements.className;
      form.querySelector('label[for="regClass"]').textContent = teacher ? 'Tổ bộ môn' : 'Lớp học';
      field.placeholder = teacher ? 'Ví dụ: Tổ Ngữ văn' : 'Ví dụ: 12A1';
      if (teacher) field.removeAttribute('list');
      else field.setAttribute('list', 'vfClassOptions');
    };
    if (roleSelect) {
      roleSelect.addEventListener('change', syncRoleNotice);
      syncRoleNotice();
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      feedbackHost.innerHTML = '';

      const check = window.VF.validateForm(form, [
        { name: 'name', label: 'Họ và tên', required: true, minLength: 3 },
        { name: 'email', label: 'Email', required: true, email: true },
        { name: 'role', label: 'Vai trò đăng ký', required: true },
        { name: 'className', label: 'Lớp học / Tổ bộ môn', required: true, minLength: 2 },
        { name: 'school', label: 'Trường THPT', required: true, minLength: 3 },
        { name: 'password', label: 'Mật khẩu', required: true, minLength: 6, noTrim: true },
        {
          name: 'confirmPassword',
          label: 'Xác nhận mật khẩu',
          required: true,
          noTrim: true,
          custom: (val, all) => (val !== all.password ? 'Mật khẩu xác nhận không khớp với mật khẩu đã nhập.' : ''),
        },
      ]);
      if (!check.valid) return;

      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;

      try {
        const res = await window.VF.auth.register({
          name: check.data.name,
          email: check.data.email,
          password: check.data.password,
          role: check.data.role,
          className: check.data.className,
          school: check.data.school,
        });

        if (!res.ok) {
          showAlertBox(feedbackHost, 'error', 'Không thể đăng ký', res.message);
          return;
        }

        if (res.status === 'pending') {
          showAlertBox(
            feedbackHost,
            'warning',
            'Đăng ký Giáo viên thành công — Đang chờ Quản trị viên duyệt',
            `Tài khoản ${res.user.email} đã được tạo ở trạng thái ${window.VF.statusLabel(res.status)}. Quản trị viên có thể phê duyệt ngay tại màn hình Quản lý tài khoản.`
          );
          window.VF.toast('Đã gửi hồ sơ Giáo viên chờ duyệt!', 'success');
          form.reset();
          syncRoleNotice();
        } else {
          showAlertBox(
            feedbackHost,
            'success',
            'Đăng ký Học sinh thành công!',
            'Tài khoản của bạn đã kích hoạt ngay. Đang chuyển tới Bảng tiến độ Học sinh...'
          );
          window.VF.toast('Chào mừng bạn đến với VănFlow!', 'success');
          setTimeout(() => {
            window.location.href = window.VF.url('student-dashboard.html');
          }, 550);
        }
      } catch (err) {
        showAlertBox(feedbackHost, 'error', 'Lỗi hệ thống', err.message || 'Không thể lưu tài khoản mới.');
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const pageType = document.body.dataset.authPage;
    if (pageType === 'login') initLoginPage();
    if (pageType === 'register') initRegisterPage();
  });
})(window, document);
