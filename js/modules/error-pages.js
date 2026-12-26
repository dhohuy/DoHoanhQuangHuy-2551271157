/* ==========================================================================
   VĂNFLOW — LOGIC TRANG LỖI 403 & 404 (js/modules/error-pages.js)
   Phụ trách chính: Nguyễn Tường Thành Nam (Điều hướng an toàn khi trái vai trò hoặc sai URL)
   ========================================================================== */

(function (window, document) {
  'use strict';

  document.addEventListener('DOMContentLoaded', async () => {
    const kind = document.body.dataset.errorPage || '404';
    await window.VF.initGuestLayout(kind);

    const user = window.VF.auth.getCurrentUser();
    const roleInfoEl = document.getElementById('errorRoleContext');
    const primaryCtaEl = document.getElementById('errorPrimaryCta');
    const logoutBtn = document.getElementById('errorSwitchAccountBtn');

    if (kind === '403') {
      if (roleInfoEl) {
        roleInfoEl.innerHTML = user
          ? `Bạn đang đăng nhập với tài khoản <strong>${window.VF.escapeHtml(user.name)}</strong> (vai trò <span class="badge badge--primary">${window.VF.escapeHtml(window.VF.ROLE_LABELS[user.role])}</span>), nên không thể mở khu vực dành riêng cho vai trò khác.`
          : 'Bạn chưa đăng nhập vào vai trò được cấp phép cho đường dẫn này.';
      }
      if (primaryCtaEl) {
        if (user && window.VF.ROLE_HOME[user.role]) {
          primaryCtaEl.href = window.VF.url(window.VF.ROLE_HOME[user.role]);
          primaryCtaEl.textContent = `Quay về trang ${window.VF.ROLE_LABELS[user.role]}`;
        } else {
          primaryCtaEl.href = window.VF.url('login.html');
          primaryCtaEl.textContent = 'Đăng nhập tài khoản phù hợp';
        }
      }
      if (logoutBtn) {
        logoutBtn.hidden = !user;
        logoutBtn.addEventListener('click', () => window.VF.auth.logout());
      }
    } else if (kind === '404' && primaryCtaEl && user && window.VF.ROLE_HOME[user.role]) {
      primaryCtaEl.href = window.VF.url(window.VF.ROLE_HOME[user.role]);
      primaryCtaEl.textContent = `Về không gian ${window.VF.ROLE_LABELS[user.role]}`;
    }
  });
})(window, document);
