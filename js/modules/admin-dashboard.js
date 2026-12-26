/* ==========================================================================
   VĂNFLOW — BẢNG QUẢN TRỊ HỆ THỐNG (js/modules/admin-dashboard.js)
   Phụ trách chính: Nguyễn Tường Thành Nam (admin-dashboard.html · Route Guard: admin)
   Thống kê hệ thống, cảnh báo duyệt GV, biểu đồ & nhật ký lọc theo khoảng ngày.
   ========================================================================== */

(function (window, document) {
  'use strict';

  document.addEventListener('DOMContentLoaded', async () => {
    const user = await window.VF.initRoleLayout({
      pageKey: 'admin-dashboard',
      allowedRoles: ['admin'],
      title: 'Quản trị hệ thống VănFlow',
      subtitle: 'Giám sát người dùng theo vai trò, hồ sơ Giáo viên chờ duyệt, kho học liệu và nhật ký hoạt động.',
    });
    if (!user) return;

    const host = document.getElementById('adminDashboardHost');
    let cache = { users: [], works: [], genres: [], tasks: [], submissions: [], quizzes: [] };

    async function loadAll() {
      window.VF.renderLoading(host, 'Đang tổng hợp thống kê toàn hệ thống...');
      try {
        const [users, works, genres, tasks, submissions, quizzes] = await Promise.all([
          window.VF.api.getAll('users', { includeArchived: true, delay: 70 }),
          window.VF.api.getAll('works', { includeArchived: true, delay: 60 }),
          window.VF.api.getAll('genres', { includeArchived: true, delay: 50 }),
          window.VF.api.getAll('writingTasks', { includeArchived: true, delay: 60 }),
          window.VF.api.getAll('essaySubmissions', { includeArchived: true, delay: 60 }),
          window.VF.api.getAll('quizResults', { includeArchived: true, delay: 60 }),
        ]);

        cache = { users, works, genres, tasks, submissions, quizzes };

        if (!users.length && !works.length) {
          window.VF.renderEmpty(
            host,
            'Hệ thống chưa có dữ liệu thống kê',
            'Không có bản ghi nào trả về (có thể đang bật chế độ Giả lập Rỗng).'
          );
          return;
        }

        renderDashboard();
      } catch (err) {
        window.VF.renderError(host, err.message, loadAll);
      }
    }

    function buildActivityLogs() {
      const logs = [];
      const userMap = new Map(cache.users.map((u) => [Number(u.id), u]));
      cache.users.forEach((u) => {
        logs.push({
          date: u.updatedAt || u.createdAt,
          type: 'Tài khoản',
          actor: u.name,
          desc: `Tài khoản ${window.VF.ROLE_LABELS[u.role] || u.role} (${u.email}) — trạng thái ${window.VF.statusLabel(u.status)}`,
          status: u.status,
        });
      });
      cache.works.forEach((w) => {
        logs.push({
          date: w.updatedAt || w.createdAt,
          type: 'Tác phẩm',
          actor: w.author,
          desc: `Tác phẩm "${w.title}" (Văn ${w.gradeLevel}) — ${window.VF.statusLabel(w.status)}`,
          status: w.status,
        });
      });
      cache.submissions.forEach((s) => {
        const stu = userMap.get(Number(s.studentId));
        logs.push({
          date: s.updatedAt || s.createdAt,
          type: 'Bài viết',
          actor: stu ? stu.name : `Học sinh #${s.studentId}`,
          desc: `Bài nộp đề #${s.taskId} (${s.wordCount || 0} từ${typeof s.score === 'number' ? ', điểm ' + s.score : ''})`,
          status: s.status,
        });
      });
      return logs
        .filter((l) => l.date)
        .sort((a, b) => String(b.date).localeCompare(String(a.date)));
    }

    function renderDashboard() {
      const pendingTeachers = cache.users.filter((u) => u.role === 'teacher' && u.status === 'pending');
      const students = cache.users.filter((u) => u.role === 'student');
      const teachers = cache.users.filter((u) => u.role === 'teacher');
      const admins = cache.users.filter((u) => u.role === 'admin');
      const totalUsers = Math.max(1, cache.users.length);

      const g10 = cache.works.filter((w) => Number(w.gradeLevel) === 10 && w.status !== 'archived').length;
      const g11 = cache.works.filter((w) => Number(w.gradeLevel) === 11 && w.status !== 'archived').length;
      const g12 = cache.works.filter((w) => Number(w.gradeLevel) === 12 && w.status !== 'archived').length;
      const totalActiveWorks = Math.max(1, g10 + g11 + g12);

      host.innerHTML = `
        ${
          pendingTeachers.length
            ? `
          <div class="card mb-3" role="status" style="border-left:5px solid var(--color-warning); background:var(--color-warning-bg);">
            <div class="flex-between">
              <div>
                <strong style="color:var(--color-warning);">Có ${pendingTeachers.length} tài khoản Giáo viên đang ở trạng thái Chờ duyệt!</strong>
                <p class="text-sm" style="margin:4px 0 0; color:var(--color-warning);">
                  Xác minh hồ sơ để phê duyệt hoặc từ chối (kèm lý do) giúp bảo đảm an toàn hệ thống.
                </p>
              </div>
              <a class="btn btn--primary btn--sm" href="${window.VF.url('admin-user-management.html')}?status=pending">
                Duyệt Giáo viên ngay →
              </a>
            </div>
          </div>
        `
            : ''
        }

        <section aria-labelledby="adKpiHeading" class="mb-3">
          <h2 id="adKpiHeading" class="sr-only">Chỉ số quản trị hệ thống</h2>
          <div class="grid-4">
            <div class="kpi-card vf-reveal" style="--stagger-index:0">
              <div class="kpi-card__label">Tổng người dùng</div>
              <div class="kpi-card__value">${String(cache.users.length).padStart(2, '0')}</div>
              <div class="kpi-card__hint">${pendingTeachers.length} GV chờ duyệt · ${cache.users.filter((u) => u.status === 'active').length} hoạt động</div>
            </div>
            <div class="kpi-card vf-reveal" style="--stagger-index:1">
              <div class="kpi-card__label">Tác phẩm xuất bản</div>
              <div class="kpi-card__value">${String(cache.works.filter((w) => w.status === 'published').length).padStart(2, '0')}</div>
              <div class="kpi-card__hint">${cache.works.filter((w) => w.status === 'draft').length} bản nháp · ${cache.genres.filter((g) => g.status === 'visible').length} thể loại</div>
            </div>
            <div class="kpi-card vf-reveal" style="--stagger-index:2">
              <div class="kpi-card__label">Bài nghị luận &amp; Đề mở</div>
              <div class="kpi-card__value">${String(cache.submissions.length).padStart(2, '0')}</div>
              <div class="kpi-card__hint">${cache.tasks.filter((t) => t.status === 'open').length} đề đang mở nộp</div>
            </div>
            <div class="kpi-card vf-reveal" style="--stagger-index:3">
              <div class="kpi-card__label">Lượt ôn tập Quiz</div>
              <div class="kpi-card__value">${String(cache.quizzes.length).padStart(2, '0')}</div>
              <div class="kpi-card__hint">Hoạt động ổn định</div>
            </div>
          </div>
        </section>

        <div class="grid-2 mb-3">
          <section class="card card--heritage vf-reveal" style="--stagger-index:1" aria-labelledby="adRoleChartTitle">
            <div class="card__header">
              <h2 id="adRoleChartTitle" class="card__title">Cơ cấu tài khoản theo vai trò</h2>
              <a class="btn btn--sm" href="${window.VF.url('admin-user-management.html')}">Quản lý tài khoản →</a>
            </div>
            ${window.VF.renderBarList([
              { label: 'Học sinh THPT', value: students.length, max: totalUsers, display: `${students.length} tài khoản`, color: 'var(--color-primary)' },
              { label: 'Giáo viên Ngữ văn', value: teachers.length, max: totalUsers, display: `${teachers.length} tài khoản (${pendingTeachers.length} chờ duyệt)`, color: 'var(--color-gold)' },
              { label: 'Quản trị viên', value: admins.length, max: totalUsers, display: `${admins.length} tài khoản`, color: 'var(--color-bamboo)' },
            ])}
          </section>

          <section class="card vf-reveal" style="--stagger-index:2" aria-labelledby="adGradeChartTitle">
            <div class="card__header">
              <h2 id="adGradeChartTitle" class="card__title">Phân bổ Tác phẩm theo Khối lớp</h2>
              <a class="btn btn--sm" href="${window.VF.url('admin-config.html')}">Cấu hình &amp; Thể loại →</a>
            </div>
            ${window.VF.renderBarList([
              { label: 'Ngữ văn 10', value: g10, max: totalActiveWorks, display: `${g10} tác phẩm` },
              { label: 'Ngữ văn 11', value: g11, max: totalActiveWorks, display: `${g11} tác phẩm` },
              { label: 'Ngữ văn 12', value: g12, max: totalActiveWorks, display: `${g12} tác phẩm` },
            ])}
          </section>
        </div>

        <section class="card vf-reveal" style="--stagger-index:3" aria-labelledby="adLogsTitle">
          <div class="card__header">
            <h2 id="adLogsTitle" class="card__title">Nhật ký hoạt động toàn hệ thống</h2>
            <span class="badge badge--neutral">Lọc theo khoảng ngày</span>
          </div>

          <form id="logFilterForm" class="filter-bar" novalidate>
            <label class="form-label" for="logFromDate" style="margin:0;">Từ ngày:</label>
            <input id="logFromDate" name="fromDate" class="form-control" type="date" style="width:auto;">
            <label class="form-label" for="logToDate" style="margin:0;">Đến ngày:</label>
            <input id="logToDate" name="toDate" class="form-control" type="date" style="width:auto;">
            <button type="submit" class="btn btn--primary btn--sm">Lọc nhật ký</button>
            <button type="button" id="btnResetLogs" class="btn btn--sm">Xem tất cả</button>
          </form>
          <div id="logFilterError" class="mb-2"></div>
          <div id="adLogsTableHost"></div>
        </section>
      `;

      const allLogs = buildActivityLogs();

      function renderLogsTable(list) {
        const tableHost = document.getElementById('adLogsTableHost');
        if (!list.length) {
          window.VF.renderEmpty(tableHost, 'Không có nhật ký trong khoảng ngày này', 'Thử mở rộng khoảng ngày hoặc bấm "Xem tất cả".');
          return;
        }
        tableHost.innerHTML = `
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Thời gian</th>
                  <th>Phân hệ</th>
                  <th>Chủ thể</th>
                  <th>Chi tiết hoạt động</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                ${list
                  .slice(0, 12)
                  .map(
                    (l) => `
                  <tr>
                    <td>${window.VF.formatDate(l.date)}</td>
                    <td><span class="badge badge--neutral">${window.VF.escapeHtml(l.type)}</span></td>
                    <td><strong>${window.VF.escapeHtml(l.actor)}</strong></td>
                    <td>${window.VF.escapeHtml(l.desc)}</td>
                    <td>${window.VF.statusBadge(l.status)}</td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        `;
      }

      renderLogsTable(allLogs);

      const form = document.getElementById('logFilterForm');
      const errBox = document.getElementById('logFilterError');
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        errBox.innerHTML = '';
        const from = form.elements.fromDate.value;
        const to = form.elements.toDate.value;
        if (from && to && from > to) {
          errBox.innerHTML = '<p class="field-error" role="alert">Ngày bắt đầu không được lớn hơn ngày kết thúc.</p>';
          return;
        }
        const filtered = allLogs.filter((l) => {
          const d = String(l.date).slice(0, 10);
          if (from && d < from) return false;
          if (to && d > to) return false;
          return true;
        });
        renderLogsTable(filtered);
      });

      document.getElementById('btnResetLogs').addEventListener('click', () => {
        form.reset();
        errBox.innerHTML = '';
        renderLogsTable(allLogs);
      });
    }

    await loadAll();
  });
})(window, document);
