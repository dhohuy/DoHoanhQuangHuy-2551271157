/* ==========================================================================
   VĂNFLOW — HỒ SƠ CÁ NHÂN & ĐỔI MẬT KHẨU (js/modules/profile.js -> profile.html)
   Phụ trách chính: Nguyễn Tường Thành Nam (Dùng chung cho Học sinh / Giáo viên / Quản trị viên)
   ========================================================================== */

(function (window, document) {
  'use strict';

  document.addEventListener('DOMContentLoaded', async () => {
    const sessionUser = await window.VF.initRoleLayout({
      pageKey: 'profile',
      allowedRoles: ['student', 'teacher', 'admin'],
      title: 'Hồ sơ cá nhân & Bảo mật',
      subtitle: 'Cập nhật thông tin lớp học, trường THPT và quản lý mật khẩu tài khoản VănFlow.',
    });
    if (!sessionUser) return;

    const summaryHost = document.getElementById('profileSummaryHost');
    const infoForm = document.getElementById('profileInfoForm');
    const passForm = document.getElementById('profilePasswordForm');

    async function loadProfile() {
      try {
        const fresh = (await window.VF.api.getById('users', sessionUser.id)) || sessionUser;
        const [subs, quizzes] = await Promise.all([
          window.VF.api.getAll('essaySubmissions', { ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('quizResults', { ignoreDemoState: true, delay: 0 }),
        ]);

        const mySubs = subs.filter((s) => Number(s.studentId) === Number(fresh.id));
        const myQuizzes = quizzes.filter((q) => Number(q.studentId) === Number(fresh.id));

        if (summaryHost) {
          summaryHost.innerHTML = `
            <div class="flex-between mb-2">
              <div>
                <h2 style="font-size:1.45rem; margin-bottom:4px;">${window.VF.escapeHtml(fresh.name)}</h2>
                <p class="text-muted text-sm" style="margin:0;">${window.VF.escapeHtml(fresh.email)}</p>
              </div>
              <div class="flex-gap">
                <span class="badge badge--primary">${window.VF.escapeHtml(window.VF.ROLE_LABELS[fresh.role])}</span>
                ${window.VF.statusBadge(fresh.status || 'active')}
              </div>
            </div>
            <div class="grid-3 mt-2">
              <div class="kpi-card">
                <div class="kpi-card__label">Lớp / Đơn vị</div>
                <div class="kpi-card__value" style="font-size:1.25rem;">${window.VF.escapeHtml(fresh.class || 'Quản trị')}</div>
                <div class="kpi-card__hint">${window.VF.escapeHtml(fresh.school || 'Hệ thống VănFlow')}</div>
              </div>
              <div class="kpi-card">
                <div class="kpi-card__label">${fresh.role === 'student' ? 'Điểm viết trung bình' : 'Ngày tham gia'}</div>
                <div class="kpi-card__value" style="font-size:1.25rem;">
                  ${fresh.role === 'student' ? Number(fresh.essayAvg || 0).toFixed(2) : window.VF.formatDate(fresh.createdAt)}
                </div>
                <div class="kpi-card__hint">${fresh.role === 'student' ? `${mySubs.length} bài viết · ${myQuizzes.length} lượt Quiz` : 'Cập nhật: ' + window.VF.formatDate(fresh.updatedAt)}</div>
              </div>
              <div class="kpi-card">
                <div class="kpi-card__label">Trang chủ vai trò</div>
                <div class="kpi-card__value" style="font-size:1.05rem;">
                  <a href="${window.VF.url(window.VF.ROLE_HOME[fresh.role])}">Mở Bảng điều khiển →</a>
                </div>
                <div class="kpi-card__hint">Tự động đồng bộ phiên học tập</div>
              </div>
            </div>
          `;
        }

        if (infoForm) {
          infoForm.elements.name.value = fresh.name || '';
          infoForm.elements.email.value = fresh.email || '';
          infoForm.elements.className.value = fresh.class || '';
          infoForm.elements.school.value = fresh.school || '';
        }
      } catch (err) {
        if (summaryHost) window.VF.renderError(summaryHost, err.message, loadProfile);
      }
    }

    if (infoForm) {
      infoForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const check = window.VF.validateForm(infoForm, [
          { name: 'name', label: 'Họ và tên', required: true, minLength: 3 },
          { name: 'school', label: 'Trường THPT / Đơn vị', required: true, minLength: 3 },
        ]);
        if (!check.valid) return;

        try {
          const updated = await window.VF.api.update('users', sessionUser.id, {
            name: check.data.name,
            class: check.data.className,
            school: check.data.school,
          });
          window.VF.auth.setCurrentUser(updated);
          window.VF.toast('Đã lưu thông tin hồ sơ cá nhân!', 'success');
          await loadProfile();
        } catch (err) {
          window.VF.toast(err.message || 'Không thể cập nhật hồ sơ.', 'error');
        }
      });
    }

    if (passForm) {
      passForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fresh = await window.VF.api.getById('users', sessionUser.id);
        const check = window.VF.validateForm(passForm, [
          {
            name: 'currentPassword',
            label: 'Mật khẩu hiện tại',
            required: true,
            noTrim: true,
            custom: (val) => (fresh && val !== String(fresh.password) ? 'Mật khẩu hiện tại không chính xác.' : ''),
          },
          { name: 'newPassword', label: 'Mật khẩu mới', required: true, minLength: 6, noTrim: true },
          {
            name: 'confirmPassword',
            label: 'Xác nhận mật khẩu mới',
            required: true,
            noTrim: true,
            custom: (val, all) => (val !== all.newPassword ? 'Mật khẩu mới nhập lại chưa khớp.' : ''),
          },
        ]);
        if (!check.valid) return;

        try {
          await window.VF.api.update('users', sessionUser.id, { password: check.data.newPassword });
          passForm.reset();
          window.VF.toast('Đổi mật khẩu thành công!', 'success');
        } catch (err) {
          window.VF.toast(err.message || 'Không thể đổi mật khẩu.', 'error');
        }
      });
    }

    await loadProfile();
  });
})(window, document);
