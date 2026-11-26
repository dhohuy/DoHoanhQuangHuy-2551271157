/* ==========================================================================
   MODULE MÀN HÌNH DÙNG CHUNG: ĐĂNG NHẬP 4 VAI TRÒ (js/modules/login.js)
   Tệp HTML: pages/login.html | Phụ trách: SV3
   ========================================================================== */

(function () {
  'use strict';

  const form = document.getElementById('loginForm');
  const emailInput = document.getElementById('loginEmail');
  const pwdInput = document.getElementById('loginPwd');
  const alertBox = document.getElementById('loginAlertBox');
  const submitBtn = document.getElementById('loginSubmitBtn');

  document.getElementById('demoAccountsList').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-email]');
    if (!btn) return;
    emailInput.value = btn.dataset.email;
    pwdInput.value = btn.dataset.pwd;
    alertBox.hidden = true;
    VF.clearFormErrors(form);
    VF.toast('Đã điền tài khoản mẫu — bấm Đăng nhập để kiểm tra!');
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    alertBox.hidden = true;

    const check = VF.validateForm(form, [
      { name: 'email', label: 'Email đăng nhập', required: true, email: true },
      { name: 'password', label: 'Mật khẩu', required: true, minLength: 6, noTrim: true },
    ]);
    if (!check.valid) return;

    submitBtn.disabled = true;
    submitBtn.textContent = 'Đang kiểm tra tài khoản...';

    const res = await VF.auth.login(check.data.email, check.data.password);
    submitBtn.disabled = false;
    submitBtn.textContent = 'Đăng nhập';

    if (!res.ok) {
      alertBox.hidden = false;
      alertBox.innerHTML = `
        <div class="state-box state-box--error" style="padding:14px; text-align:left;">
          ${res.status ? `<div class="mb-2">${VF.statusBadge(res.status)}</div>` : ''}
          <strong>Không thể đăng nhập:</strong> ${VF.escapeHtml(res.message)}
        </div>
      `;
      return;
    }

    VF.toast(`Xin chào ${res.user.name}! Đang chuyển hướng...`, 'success');
    setTimeout(() => {
      window.location.href = res.redirect;
    }, 300);
  });

  VF.initGuestLayout('login');
})();
