/* ==========================================================================
   MODULE MÀN HÌNH 14: DASHBOARD QUẢN TRỊ VIÊN (js/modules/admin-dashboard.js)
   Tệp HTML: pages/admin-dashboard.html | Vai trò: Admin | CRUD: R | SV3
   ========================================================================== */

(function () {
  'use strict';

  const kpiHost = document.getElementById('adminKpis');
  const roleChart = document.getElementById('adminRoleChart');
  const contentChart = document.getElementById('adminContentChart');
  const activityHost = document.getElementById('adminActivityHost');
  const dateForm = document.getElementById('dateFilterForm');
  const dateErr = document.getElementById('dateErrMsg');

  let activities = [];

  async function loadAdminDashboard() {
    VF.renderLoading(activityHost, 'Đang tổng hợp số liệu vận hành toàn hệ thống...');
    try {
      const [users, works, genres, tasks, submissions, quizResults] = await Promise.all([
        VanFlowAPI.getAll('users', { includeArchived: true }),
        VanFlowAPI.getAll('works', { includeArchived: true, ignoreDemoState: true }),
        VanFlowAPI.getAll('genres', { includeArchived: true, ignoreDemoState: true }),
        VanFlowAPI.getAll('writingTasks', { includeArchived: true, ignoreDemoState: true }),
        VanFlowAPI.getAll('essaySubmissions', { includeArchived: true, ignoreDemoState: true }),
        VanFlowAPI.getAll('quizResults', { includeArchived: true, ignoreDemoState: true }),
      ]);

      const pendingTeachers = users.filter((u) => u.role === 'teacher' && u.status === 'pending');

      kpiHost.innerHTML = `
        <div class="kpi-card">
          <div class="kpi-card__label">Tổng người dùng</div>
          <div class="kpi-card__value">${users.length}</div>
          <div class="kpi-card__hint">${pendingTeachers.length} Giáo viên chờ duyệt</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-card__label">Tác phẩm &amp; Thể loại</div>
          <div class="kpi-card__value">${works.length}</div>
          <div class="kpi-card__hint">${genres.filter((g) => g.status === 'visible').length} thể loại đang mở</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-card__label">Bài viết nghị luận</div>
          <div class="kpi-card__value">${submissions.length}</div>
          <div class="kpi-card__hint">Trên ${tasks.length} đề đã giao</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-card__label">Lượt làm Quiz ôn tập</div>
          <div class="kpi-card__value">${quizResults.length}</div>
          <div class="kpi-card__hint">Hoạt động tự đánh giá</div>
        </div>
      `;

      const totalUsers = Math.max(1, users.length);
      roleChart.innerHTML =
        VF.renderBarList([
          { label: 'Học sinh', value: users.filter((u) => u.role === 'student').length, max: totalUsers, display: `${users.filter((u) => u.role === 'student').length} TK` },
          { label: 'Giáo viên (Hoạt động)', value: users.filter((u) => u.role === 'teacher' && u.status === 'active').length, max: totalUsers, display: `${users.filter((u) => u.role === 'teacher' && u.status === 'active').length} TK`, color: 'var(--color-success)' },
          { label: 'Giáo viên (Chờ duyệt)', value: pendingTeachers.length, max: totalUsers, display: `${pendingTeachers.length} TK`, color: 'var(--color-warning)' },
          { label: 'Quản trị viên', value: users.filter((u) => u.role === 'admin').length, max: totalUsers, display: `${users.filter((u) => u.role === 'admin').length} TK` },
        ]) +
        (pendingTeachers.length
          ? `<div class="mt-2"><a href="admin-user-management.html?status=pending" class="btn btn--primary btn--sm">Xét duyệt ${pendingTeachers.length} Giáo viên mới →</a></div>`
          : '');

      contentChart.innerHTML = VF.renderBarList([
        { label: 'Tác phẩm đã xuất bản', value: works.filter((w) => w.status === 'published').length, max: Math.max(1, works.length) },
        { label: 'Tác phẩm bản nháp / lưu trữ', value: works.filter((w) => w.status !== 'published').length, max: Math.max(1, works.length), color: 'var(--color-warning)' },
        { label: 'Bài nộp đã chấm điểm', value: submissions.filter((s) => s.status === 'graded').length, max: Math.max(1, submissions.length), color: 'var(--color-success)' },
        { label: 'Bài nộp chờ chấm / viết lại', value: submissions.filter((s) => s.status === 'submitted' || s.status === 'revision').length, max: Math.max(1, submissions.length), color: 'var(--color-accent)' },
      ]);

      // Tổng hợp nhật ký hoạt động từ timestamps thực của các bảng
      activities = [
        ...users.map((u) => ({ date: u.updatedAt || u.createdAt, type: 'Tài khoản', detail: `${u.name} (${VF.ROLE_LABELS[u.role]})`, status: u.status })),
        ...works.map((w) => ({ date: w.updatedAt || w.createdAt, type: 'Tác phẩm', detail: `${w.title} — ${w.author}`, status: w.status })),
        ...submissions.map((s) => ({ date: s.updatedAt || s.createdAt, type: 'Bài nộp', detail: `Bài nộp #${s.id} (${s.wordCount} từ)`, status: s.status })),
      ].sort((a, b) => String(b.date).localeCompare(String(a.date)));

      renderActivities();
    } catch (err) {
      VF.renderError(activityHost, err.message, loadAdminDashboard);
    }
  }

  function renderActivities() {
    const fromVal = document.getElementById('fromDate').value;
    const toVal = document.getElementById('toDate').value;

    if (fromVal && toVal && fromVal > toVal) {
      dateErr.textContent = 'Ngày bắt đầu không được lớn hơn ngày kết thúc.';
      return;
    }
    dateErr.textContent = '';

    const filtered = activities.filter((act) => {
      const day = String(act.date || '').slice(0, 10);
      if (fromVal && day < fromVal) return false;
      if (toVal && day > toVal) return false;
      return true;
    });

    if (!filtered.length) {
      VF.renderEmpty(activityHost, 'Không có hoạt động trong khoảng ngày đã chọn', 'Hãy mở rộng khoảng thời gian lọc.');
      return;
    }

    activityHost.innerHTML = `
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Thời gian</th>
              <th>Phân hệ</th>
              <th>Chi tiết hoạt động</th>
              <th>Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            ${filtered
              .slice(0, 12)
              .map(
                (a) => `
              <tr>
                <td>${VF.formatDate(a.date)}</td>
                <td><span class="badge badge--neutral">${VF.escapeHtml(a.type)}</span></td>
                <td><strong>${VF.escapeHtml(a.detail)}</strong></td>
                <td>${VF.statusBadge(a.status)}</td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  dateForm.addEventListener('submit', (e) => {
    e.preventDefault();
    renderActivities();
  });

  VF.initRoleLayout({
    pageKey: 'admin-dashboard',
    allowedRoles: ['admin'],
    title: 'Bảng điều khiển Quản trị hệ thống',
    subtitle: 'Giám sát tài khoản, danh mục học liệu và hoạt động toàn nền tảng VănFlow',
  }).then((user) => {
    if (user) loadAdminDashboard();
  });
})();
