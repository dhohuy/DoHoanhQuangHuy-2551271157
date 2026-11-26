/* ==========================================================================
   MODULE MÀN HÌNH 09: DASHBOARD GIÁO VIÊN (js/modules/teacher-dashboard.js)
   Tệp HTML: pages/teacher-dashboard.html | Vai trò: Giáo viên | CRUD: R | SV2
   ========================================================================== */

(function () {
  'use strict';

  const kpiHost = document.getElementById('teacherKpis');
  const studentListHost = document.getElementById('teacherStudentListHost');
  const pendingHost = document.getElementById('pendingSubmissionsHost');
  const distBars = document.getElementById('gradeDistBars');
  const classFilter = document.getElementById('classFilterSelect');
  const sortSelect = document.getElementById('sortScoreSelect');
  const toggleViewBtn = document.getElementById('toggleViewModeBtn');

  let students = [];
  let submissions = [];
  let tasks = [];
  let viewMode = 'table'; // 'table' | 'card' (Hỗ trợ chuyển đổi Table <-> Card nhanh)

  async function loadDashboard() {
    VF.renderLoading(studentListHost, 'Đang tải danh sách học sinh và thống kê bài viết...');
    try {
      const [users, works, taskList, subList] = await Promise.all([
        VanFlowAPI.getAll('users', { includeArchived: true }),
        VanFlowAPI.getAll('works', { includeArchived: true, ignoreDemoState: true }),
        VanFlowAPI.getAll('writingTasks', { ignoreDemoState: true }),
        VanFlowAPI.getAll('essaySubmissions', { ignoreDemoState: true }),
      ]);

      students = users.filter((u) => u.role === 'student');
      submissions = subList;
      tasks = taskList;

      const classes = [...new Set(students.map((s) => s.class).filter(Boolean))].sort();
      classFilter.innerHTML = [
        '<option value="all">Tất cả các lớp</option>',
        ...classes.map((c) => `<option value="${VF.escapeHtml(c)}">Lớp ${VF.escapeHtml(c)}</option>`),
      ].join('');

      const waitingSubs = submissions.filter((s) => s.status === 'submitted');
      const scoredSubs = submissions.filter((s) => typeof s.score === 'number');
      const classAvg = scoredSubs.length
        ? (scoredSubs.reduce((sum, s) => sum + s.score, 0) / scoredSubs.length).toFixed(2)
        : '0.00';

      kpiHost.innerHTML = `
        <div class="kpi-card">
          <div class="kpi-card__label">Tổng học sinh theo dõi</div>
          <div class="kpi-card__value">${students.length}</div>
          <div class="kpi-card__hint">${classes.length} lớp học</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-card__label">Học liệu tác phẩm</div>
          <div class="kpi-card__value">${works.filter((w) => w.status === 'published').length}</div>
          <div class="kpi-card__hint">${works.filter((w) => w.status === 'draft').length} bản nháp đang soạn</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-card__label">Bài viết chờ chấm</div>
          <div class="kpi-card__value" style="color:var(--color-accent);">${waitingSubs.length}</div>
          <div class="kpi-card__hint">Cần phản hồi sớm</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-card__label">Điểm viết TB chung</div>
          <div class="kpi-card__value">${classAvg}</div>
          <div class="kpi-card__hint">Trên ${scoredSubs.length} bài đã chấm</div>
        </div>
      `;

      renderPendingSubmissions(waitingSubs);
      renderDistribution(scoredSubs);
      renderStudents();
    } catch (err) {
      VF.renderError(studentListHost, err.message, loadDashboard);
    }
  }

  function renderPendingSubmissions(waitingSubs) {
    if (!waitingSubs.length) {
      pendingHost.innerHTML = '<p class="text-sm text-muted" style="margin:0;">🎉 Tuyệt vời! Không còn bài nộp nào tồn đọng chờ chấm.</p>';
      return;
    }
    const stuMap = Object.fromEntries(students.map((s) => [s.id, s]));
    const taskMap = Object.fromEntries(tasks.map((t) => [t.id, t.title]));
    pendingHost.innerHTML = waitingSubs
      .map((s) => {
        const stu = stuMap[s.studentId] || { name: `HS #${s.studentId}`, class: '' };
        return `
          <div class="outline-item flex-between" style="margin-bottom:8px;">
            <div>
              <strong class="text-sm">${VF.escapeHtml(stu.name)} (${VF.escapeHtml(stu.class)})</strong>
              <div class="text-sm text-muted">${VF.escapeHtml(taskMap[s.taskId] || '')} · ${s.wordCount} từ</div>
            </div>
            <a class="btn btn--primary btn--sm" href="teacher-grading.html?submissionId=${s.id}">Chấm bài</a>
          </div>
        `;
      })
      .join('');
  }

  function renderDistribution(scoredSubs) {
    const total = Math.max(1, scoredSubs.length);
    const bands = [
      { label: 'Tốt (8.0 – 10)', count: scoredSubs.filter((s) => s.score >= 8).length, color: 'var(--color-success)' },
      { label: 'Khá (6.5 – 7.9)', count: scoredSubs.filter((s) => s.score >= 6.5 && s.score < 8).length, color: 'var(--color-primary)' },
      { label: 'Đạt (5.0 – 6.4)', count: scoredSubs.filter((s) => s.score >= 5 && s.score < 6.5).length, color: 'var(--color-warning)' },
      { label: 'Cần cố gắng (< 5.0)', count: scoredSubs.filter((s) => s.score < 5).length, color: 'var(--color-danger)' },
    ];
    distBars.innerHTML = VF.renderBarList(
      bands.map((b) => ({
        label: b.label,
        value: b.count,
        max: total,
        display: `${b.count} bài`,
        color: b.color,
      }))
    );
  }

  function renderStudents() {
    const cls = classFilter.value;
    const dir = sortSelect.value === 'asc' ? 1 : -1;

    const list = students
      .filter((s) => cls === 'all' || s.class === cls)
      .sort((a, b) => ((a.essayAvg || 0) - (b.essayAvg || 0)) * dir);

    if (!list.length) {
      VF.renderEmpty(studentListHost, 'Không có học sinh trong lớp đã chọn', 'Hãy chọn lại "Tất cả các lớp".');
      return;
    }

    if (viewMode === 'card') {
      studentListHost.innerHTML = `
        <div class="grid-2">
          ${list
            .map((stu) => {
              const count = submissions.filter((s) => Number(s.studentId) === Number(stu.id)).length;
              return `
                <article class="card">
                  <div class="flex-between mb-2">
                    <strong>${VF.escapeHtml(stu.name)}</strong>
                    ${VF.statusBadge(stu.status)}
                  </div>
                  <p class="text-sm text-muted" style="margin:0 0 8px;">Lớp: <strong>${VF.escapeHtml(stu.class || '—')}</strong> · Số bài viết: ${count}</p>
                  <p class="text-sm" style="margin:0;">Điểm viết TB: <strong style="color:var(--color-primary); font-size:1.1rem;">${stu.essayAvg ?? 0}</strong> / 10</p>
                </article>
              `;
            })
            .join('')}
        </div>
      `;
      return;
    }

    studentListHost.innerHTML = `
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Họ và tên</th>
              <th>Lớp</th>
              <th>Số bài đã làm</th>
              <th>Điểm viết TB</th>
              <th>Trạng thái TK</th>
            </tr>
          </thead>
          <tbody>
            ${list
              .map((stu) => {
                const count = submissions.filter((s) => Number(s.studentId) === Number(stu.id)).length;
                return `
                  <tr>
                    <td><strong>${VF.escapeHtml(stu.name)}</strong><div class="text-sm text-muted">${VF.escapeHtml(stu.email)}</div></td>
                    <td>${VF.escapeHtml(stu.class || '—')}</td>
                    <td>${count} bài</td>
                    <td><strong style="color:var(--color-primary);">${stu.essayAvg ?? 0}</strong></td>
                    <td>${VF.statusBadge(stu.status)}</td>
                  </tr>
                `;
              })
              .join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  classFilter.addEventListener('change', renderStudents);
  sortSelect.addEventListener('change', renderStudents);
  toggleViewBtn.addEventListener('click', () => {
    viewMode = viewMode === 'table' ? 'card' : 'table';
    toggleViewBtn.textContent = viewMode === 'table' ? 'Chế độ: Bảng' : 'Chế độ: Thẻ Card';
    renderStudents();
  });

  VF.initRoleLayout({
    pageKey: 'teacher-dashboard',
    allowedRoles: ['teacher'],
    title: 'Bảng điều khiển Giáo viên',
    subtitle: 'Theo dõi hoạt động học tập của lớp, chất lượng bài viết và danh sách bài chờ chấm',
  }).then((user) => {
    if (user) loadDashboard();
  });
})();
