/* ==========================================================================
   MODULE MÀN HÌNH 04: DASHBOARD HỌC SINH (js/modules/student-dashboard.js)
   Tệp HTML: pages/student-dashboard.html | Vai trò: Học sinh | CRUD: R | SV1
   ========================================================================== */

(function () {
  'use strict';

  const kpiRow = document.getElementById('studentKpiRow');
  const tasksHost = document.getElementById('studentTasksHost');
  const scoreBars = document.getElementById('studentScoreBars');
  const statusFilter = document.getElementById('taskStatusFilter');

  let currentUser = null;
  let allTasks = [];
  let mySubs = [];

  async function loadDashboard() {
    VF.renderLoading(tasksHost, 'Đang tổng hợp tiến độ học tập...');
    try {
      const [works, outlines, tasks, submissions, quizResults, freshUser] = await Promise.all([
        VanFlowAPI.getAll('works', { filters: { status: 'published' } }),
        VanFlowAPI.getAll('studentOutlines', { filters: { studentId: currentUser.id }, ignoreDemoState: true }),
        VanFlowAPI.getAll('writingTasks'),
        VanFlowAPI.getAll('essaySubmissions', { filters: { studentId: currentUser.id }, ignoreDemoState: true }),
        VanFlowAPI.getAll('quizResults', { filters: { studentId: currentUser.id }, ignoreDemoState: true }),
        VanFlowAPI.getById('users', currentUser.id),
      ]);

      allTasks = tasks.filter((t) => !t.class || t.class === currentUser.class);
      mySubs = submissions;

      const avgScore = freshUser ? freshUser.essayAvg : currentUser.essayAvg || 0;
      const quizTotal = quizResults.reduce((s, q) => s + (q.total || 0), 0);
      const quizRight = quizResults.reduce((s, q) => s + (q.score || 0), 0);
      const quizPct = quizTotal ? Math.round((quizRight / quizTotal) * 100) : 0;

      kpiRow.innerHTML = `
        <div class="kpi-card">
          <div class="kpi-card__label">Tác phẩm chương trình</div>
          <div class="kpi-card__value">${works.length}</div>
          <div class="kpi-card__hint">Có sơ đồ tương tác</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-card__label">Dàn ý cá nhân đã lập</div>
          <div class="kpi-card__value">${outlines.length}</div>
          <div class="kpi-card__hint">${outlines.filter((o) => o.status === 'done').length} dàn ý hoàn chỉnh</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-card__label">Điểm viết trung bình</div>
          <div class="kpi-card__value">${avgScore}</div>
          <div class="kpi-card__hint">Trên thang điểm 10</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-card__label">Tỷ lệ đúng Quiz ôn tập</div>
          <div class="kpi-card__value">${quizPct}%</div>
          <div class="kpi-card__hint">${quizResults.length} lượt tự kiểm tra</div>
        </div>
      `;

      const gradedSubs = mySubs.filter((s) => typeof s.score === 'number');
      const taskMap = Object.fromEntries(tasks.map((t) => [t.id, t.title]));
      scoreBars.innerHTML = VF.renderBarList(
        gradedSubs.map((s) => ({
          label: taskMap[s.taskId] || `Bài tập #${s.taskId}`,
          value: s.score,
          max: 10,
          display: `${s.score} / 10`,
          color: s.score >= 7.5 ? 'var(--color-success)' : s.score >= 5 ? 'var(--color-primary)' : 'var(--color-danger)',
        }))
      );

      renderTasks();
    } catch (err) {
      VF.renderError(tasksHost, err.message, loadDashboard);
    }
  }

  function renderTasks() {
    const subByTask = Object.fromEntries(mySubs.map((s) => [s.taskId, s]));
    const filter = statusFilter.value;

    const rows = allTasks.filter((t) => {
      const sub = subByTask[t.id];
      const st = sub ? sub.status : 'todo';
      if (filter === 'all') return true;
      if (filter === 'todo') return st === 'todo' || st === 'draft';
      return st === filter;
    });

    if (!rows.length) {
      VF.renderEmpty(
        tasksHost,
        'Chưa có bài tập viết khớp bộ lọc',
        'Thử chuyển bộ lọc về "Tất cả trạng thái" hoặc khám phá tác phẩm trước.',
        'Hiện tất cả bài tập',
        () => {
          statusFilter.value = 'all';
          renderTasks();
        }
      );
      return;
    }

    tasksHost.innerHTML = `
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Đề bài tập viết</th>
              <th>Hạn nộp</th>
              <th>Trạng thái bài làm</th>
              <th>Điểm</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            ${rows
              .map((t) => {
                const sub = subByTask[t.id];
                const badge = sub ? VF.statusBadge(sub.status) : VF.statusBadge(t.status);
                const scoreText = sub && typeof sub.score === 'number' ? `<strong>${sub.score}</strong>/10` : '—';
                return `
                  <tr>
                    <td>
                      <strong>${VF.escapeHtml(t.title)}</strong>
                      <div class="text-sm text-muted">Tối thiểu ${t.minWords} từ</div>
                    </td>
                    <td>${VF.formatDate(t.dueDate)}</td>
                    <td>${badge}</td>
                    <td>${scoreText}</td>
                    <td>
                      <a class="btn btn--primary btn--sm" href="student-writing.html?taskId=${t.id}">
                        ${sub && sub.status === 'graded' ? 'Xem phản hồi' : 'Mở bài viết'}
                      </a>
                    </td>
                  </tr>
                `;
              })
              .join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  statusFilter.addEventListener('change', renderTasks);

  VF.initRoleLayout({
    pageKey: 'student-dashboard',
    allowedRoles: ['student'],
    title: 'Bảng điều khiển Học sinh',
    subtitle: 'Theo dõi tiến độ đọc hiểu tác phẩm, bài nghị luận và kết quả tự ôn tập',
  }).then((user) => {
    if (!user) return;
    currentUser = user;
    loadDashboard();
  });
})();
