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

    const isStudent = sessionUser.role === 'student';
    const groupLabel = isStudent ? 'Lớp học' : sessionUser.role === 'teacher' ? 'Tổ bộ môn' : 'Đơn vị';
    const groupInput = document.getElementById('profClass');
    groupInput.labels[0].textContent = groupLabel;
    groupInput.placeholder = isStudent ? 'Ví dụ 12A1' : 'Ví dụ Tổ Ngữ văn';
    groupInput.required = isStudent;

    async function loadProfile() {
      try {
        const fresh = (await window.VF.api.getById('users', sessionUser.id)) || sessionUser;
        const [subs, quizzes] = await Promise.all([
          window.VF.api.getAll('essaySubmissions', { ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('quizResults', { ignoreDemoState: true, delay: 0 }),
        ]);

        const mySubs = window.VF.submissions.normalize(
          subs.filter(s => Number(s.studentId) === Number(fresh.id)), { includeDrafts: true }
        ).latestList;
        // Cùng quy tắc với trang Tiến độ, mỗi đề chỉ lấy lượt mới nhất.
        const submittedCount = mySubs.filter(s => window.VF.submissions.isCompletedEssayStatus(s.status)).length;
        const revisionCount = mySubs.filter(s => s.status === 'revision').length;
        const scored = mySubs.some(s => typeof s.score === 'number');
        const myQuizzes = quizzes.filter((q) => Number(q.studentId) === Number(fresh.id));

        if (summaryHost) {
          summaryHost.innerHTML = `
            <div class="flex-between mb-2 vf-profile-name">
              <div>
                <h2 style="font-size:1.45rem; margin-bottom:4px;">${window.VF.escapeHtml(fresh.name)}</h2>
                <p class="text-muted text-sm" style="margin:0;">${window.VF.escapeHtml(fresh.email)}</p>
              </div>
              <div class="flex-gap">
                <span class="badge badge--primary">${window.VF.escapeHtml(window.VF.ROLE_LABELS[fresh.role])}</span>
                ${window.VF.statusBadge(fresh.status || 'active')}
              </div>
            </div>
            <div class="vf-profile-summary">
              <div>
                <strong>${window.VF.escapeHtml(fresh.class || groupLabel)}</strong>
                <span>${window.VF.escapeHtml(fresh.school || 'Hệ thống VănFlow')}</span>
              </div>
              <div>
                <strong>${isStudent ? (scored ? 'Điểm viết trung bình ' + Number(fresh.essayAvg || 0).toFixed(2) : 'Chưa có điểm viết') : 'Tham gia ngày ' + window.VF.formatDate(fresh.createdAt)}</strong>
                <span>${isStudent ? `${submittedCount} bài đã nộp · ${revisionCount} cần sửa · ${myQuizzes.length} lượt quiz` : 'Cập nhật ngày ' + window.VF.formatDate(fresh.updatedAt)}</span>
              </div>
              <a href="${window.VF.url(window.VF.ROLE_HOME[fresh.role])}">Về trang tổng quan →</a>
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
          { name: 'className', label: groupLabel, required: isStudent },
          { name: 'school', label: 'Trường THPT / Đơn vị', required: true, minLength: 3 },
        ]);
        if (!check.valid) return;

        try {
          const updated = await window.VF.api.update('users', sessionUser.id, {
            name: check.data.name,
            class: isStudent ? check.data.className.toUpperCase() : check.data.className,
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
        const check = window.VF.validateForm(passForm, [
          {
            name: 'currentPassword',
            label: 'Mật khẩu hiện tại',
            required: true,
            noTrim: true,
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

        const submit = passForm.querySelector('button[type="submit"]');
        await window.VF.withSubmitGuard(submit, async () => {
          const current = await window.VF.api.verifyDemoCredentials(sessionUser.email, check.data.currentPassword);
          if (!current.matched || Number(current.user.id) !== Number(sessionUser.id)) {
            window.VF.showFieldError(passForm.elements.currentPassword, 'Mật khẩu hiện tại không chính xác.');
            passForm.elements.currentPassword.focus();
            return;
          }
          await window.VF.api.update('users', sessionUser.id, { password: check.data.newPassword });
          passForm.reset();
          window.VF.toast('Đã đổi mật khẩu cho tài khoản mô phỏng trên trình duyệt này.', 'success');
        }, { loadingText: 'Đang lưu…', fallbackMessage: 'Không thể đổi mật khẩu. Hãy thử lại.' });
      });
    }

    await loadProfile();
  });
})(window, document);
