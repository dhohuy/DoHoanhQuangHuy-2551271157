/* ==========================================================================
   VĂNFLOW — TỔNG QUAN LỚP HỌC GIÁO VIÊN (js/modules/teacher-dashboard.js)
   Phụ trách chính: Trương Quốc Nhật (teacher-dashboard.html · Route Guard: teacher)
   ========================================================================== */

(function (window, document) {
  'use strict';

  document.addEventListener('DOMContentLoaded', async () => {
    const user = await window.VF.initRoleLayout({
      pageKey: 'teacher-dashboard',
      allowedRoles: ['teacher'],
      title: 'Tổng quan lớp học Ngữ văn',
      subtitle: 'Theo dõi danh sách học sinh, bài viết chờ chấm ưu tiên, phân bố điểm nghị luận và hoạt động ôn tập.',
    });
    if (!user) return;

    const classFilter = document.getElementById('tdClassFilter');
    const sortSel = document.getElementById('tdSortSelect');
    const host = document.getElementById('teacherDashboardHost');

    let cache = { users: [], works: [], tasks: [], submissions: [], quizzes: [] };

    async function loadAll() {
      window.VF.renderLoading(host, 'Đang tổng hợp dữ liệu lớp học và bài nộp...');
      try {
        const [users, works, tasks, submissions, quizzes] = await Promise.all([
          window.VF.api.getAll('users', { includeArchived: true, delay: 70 }),
          window.VF.api.getAll('works', { delay: 60 }),
          window.VF.api.getAll('writingTasks', { delay: 60 }),
          window.VF.api.getAll('essaySubmissions', { delay: 70 }),
          window.VF.api.getAll('quizResults', { delay: 60 }),
        ]);

        cache = { users, works, tasks, submissions, quizzes };

        if (!users.length && !works.length && !tasks.length) {
          window.VF.renderEmpty(
            host,
            'Chưa có dữ liệu lớp học',
            'Không tìm thấy học sinh hoặc bài nộp nào (có thể đang bật chế độ Giả lập Rỗng).'
          );
          return;
        }

        const students = users.filter((u) => u.role === 'student');
        const classes = Array.from(new Set(students.map((s) => s.class).filter(Boolean))).sort();
        const prevVal = new URLSearchParams(location.search).get('class') || classFilter.value || 'all';
        classFilter.innerHTML =
          '<option value="all">Tất cả các lớp</option>' +
          classes.map((c) => `<option value="${window.VF.escapeHtml(c)}">Lớp ${window.VF.escapeHtml(c)}</option>`).join('');
        if (classes.includes(prevVal)) classFilter.value = prevVal;

        renderDashboard();
      } catch (err) {
        window.VF.renderError(host, err.message, loadAll);
      }
    }

    function renderDashboard() {
      const selectedClass = classFilter.value;
      const sortMode = sortSel.value;

      const allStudents = cache.users.filter((u) => u.role === 'student' && u.status === 'active');
      const students =
        selectedClass === 'all'
          ? allStudents.slice()
          : allStudents.filter((s) => s.class === selectedClass);

      const studentIds = new Set(students.map((s) => Number(s.id)));
      const userMap = new Map(cache.users.map((u) => [Number(u.id), u]));
      const taskMap = new Map(cache.tasks.map((t) => [Number(t.id), t]));

      const filteredSubsRaw = cache.submissions.filter((s) => studentIds.has(Number(s.studentId))
        && window.VF.submissions.inGradingScope(taskMap.get(Number(s.taskId)), userMap.get(Number(s.studentId))));
      // Chuẩn hóa mỗi cặp (đề, học sinh) lấy 1 bản ghi không phải nháp mới nhất -> không đếm trùng học sinh hay lịch sử nộp cũ
      const normSubs = window.VF.submissions.normalize(filteredSubsRaw, { includeDrafts: false });
      const latestSubs = normSubs.latestList;
      const totalSubmissionAttempts = normSubs.totalAttempts;
      const uniqueSubmittedStudents = new Set(latestSubs.map((s) => Number(s.studentId))).size;

      const pendingSubs = latestSubs
        .filter(window.VF.submissions.needsGrading)
        .sort((a, b) => window.VF.submissions.parseTimestampMs(a.submittedAt || a.updatedAt) - window.VF.submissions.parseTimestampMs(b.submittedAt || b.updatedAt));
      const gradedSubs = latestSubs.filter((s) => typeof s.score === 'number');

      const scoredStudents = students.filter((s) => Number(s.essayAvg) > 0);
      const classAvg = scoredStudents.length
        ? (scoredStudents.reduce((acc, s) => acc + Number(s.essayAvg || 0), 0) / scoredStudents.length).toFixed(2)
        : '0.00';

      // Sắp xếp danh sách học sinh
      if (sortMode === 'avg-desc') {
        students.sort((a, b) => Number(b.essayAvg || 0) - Number(a.essayAvg || 0));
      } else if (sortMode === 'avg-asc') {
        students.sort((a, b) => Number(a.essayAvg || 0) - Number(b.essayAvg || 0));
      } else {
        students.sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'vi'));
      }

      // Phân bố dải điểm bài viết đã chấm
      const bandGioi = gradedSubs.filter((s) => s.score >= 8).length;
      const bandKha = gradedSubs.filter((s) => s.score >= 6.5 && s.score < 8).length;
      const bandTb = gradedSubs.filter((s) => s.score >= 5 && s.score < 6.5).length;
      const bandYeu = gradedSubs.filter((s) => s.score < 5).length;
      const totalGraded = Math.max(1, gradedSubs.length);

      // Phân tích thực tế điểm trung bình theo từng tiêu chí Rubric từ các bài đã chấm
      const criterionAcc = new Map();
      gradedSubs.forEach((s) => {
        (s.rubricScores || []).forEach((r) => {
          const prev = criterionAcc.get(r.key) || { name: r.name, sum: 0, max: Number(r.max) || 3, count: 0 };
          prev.sum += Number(r.score || 0);
          prev.count += 1;
          criterionAcc.set(r.key, prev);
        });
      });
      const criterionStats = Array.from(criterionAcc.values()).map((c) => {
        const avg = +(c.sum / c.count).toFixed(2);
        const pct = c.max > 0 ? Math.round((avg / c.max) * 100) : 0;
        return { label: c.name, value: avg, max: c.max, pct, display: `${avg} / ${c.max}đ (${pct}%)` };
      });
      const weakestCriterion = criterionStats.length
        ? criterionStats.slice().sort((a, b) => a.pct - b.pct)[0]
        : null;

      host.innerHTML = `
        <p class="text-sm text-muted mb-2">${selectedClass === 'all' ? 'Tất cả các lớp' : 'Lớp ' + window.VF.escapeHtml(selectedClass)} · ${students.length} học sinh đang hoạt động · Toàn bộ thời gian</p>
        ${
          pendingSubs.length
            ? `
          <div class="card mb-3" role="status" style="border-left:5px solid var(--color-warning); background:var(--color-warning-bg);">
            <div class="flex-between">
              <div>
                <strong style="color:var(--color-warning);">Có ${pendingSubs.length} bài viết nghị luận đang chờ chấm điểm!</strong>
                <p class="text-sm" style="margin:4px 0 0; color:var(--color-warning);">
                  Chấm bài bằng bảng Rubric sẽ tự động phân tích điểm mạnh/yếu và cập nhật điểm trung bình của học sinh.
                </p>
              </div>
              <a class="btn btn--primary btn--sm" href="${window.VF.url('teacher-grading.html')}?status=submitted&amp;submissionId=${pendingSubs[0].id}${selectedClass === 'all' ? '' : '&amp;class=' + encodeURIComponent(selectedClass)}">
                Chấm bài ngay →
              </a>
            </div>
          </div>
        `
            : ''
        }

        <section aria-labelledby="tdKpiHeading" class="mb-3">
          <h2 id="tdKpiHeading" class="sr-only">Chỉ số lớp học</h2>
          <div class="grid-4">
            <div class="kpi-card vf-reveal" style="--stagger-index:0">
              <div class="kpi-card__label">Học sinh theo dõi</div>
              <div class="kpi-card__value">${String(students.length).padStart(2, '0')}</div>
              <div class="kpi-card__hint">Hoạt động: ${students.filter((s) => s.status === 'active').length} học sinh</div>
            </div>
            <div class="kpi-card vf-reveal" style="--stagger-index:1">
              <div class="kpi-card__label">Bài viết chờ chấm</div>
              <div class="kpi-card__value">${String(pendingSubs.length).padStart(2, '0')}</div>
              <div class="kpi-card__hint">Đã chấm: ${gradedSubs.length} bài · ${uniqueSubmittedStudents} HS đã nộp (${totalSubmissionAttempts} lượt)</div>
            </div>
            <div class="kpi-card vf-reveal" style="--stagger-index:2">
              <div class="kpi-card__label">Điểm viết TB lớp</div>
              <div class="kpi-card__value">${classAvg}</div>
              <div class="kpi-card__hint">Thang điểm 10 Rubric</div>
            </div>
            <div class="kpi-card vf-reveal" style="--stagger-index:3">
              <div class="kpi-card__label">Tác phẩm &amp; Đề mở</div>
              <div class="kpi-card__value">${String(cache.works.length).padStart(2, '0')}</div>
              <div class="kpi-card__hint">${cache.tasks.filter((t) => t.status === 'open').length} đề viết đang mở nộp</div>
            </div>
          </div>
        </section>

        <div class="split-7-5 mb-3">
          <section class="card card--heritage vf-reveal" style="--stagger-index:1" aria-labelledby="tdPendingHeading">
            <div class="card__header">
              <h2 id="tdPendingHeading" class="card__title">Hàng đợi bài viết chờ chấm (${pendingSubs.length})</h2>
              <a class="btn btn--sm" href="${window.VF.url('teacher-grading.html')}?status=submitted${selectedClass === 'all' ? '' : '&amp;class=' + encodeURIComponent(selectedClass)}">Mở không gian chấm Rubric →</a>
            </div>
            ${
              pendingSubs.length
                ? pendingSubs
                    .map((s) => {
                      const stu = userMap.get(Number(s.studentId));
                      const task = taskMap.get(Number(s.taskId));
                      return `
                        <article class="outline-item">
                          <div class="flex-between mb-2">
                            <strong>${window.VF.escapeHtml(stu ? stu.name : 'HS #' + s.studentId)} (${window.VF.escapeHtml(stu ? stu.class : '')})</strong>
                            ${window.VF.submissions.badges(s, task)}
                          </div>
                          <p class="text-sm text-muted" style="margin:0 0 8px;">
                            Đề: <strong>${window.VF.escapeHtml(task ? task.title : 'Đề #' + s.taskId)}</strong> ·
                            ${s.wordCount || 0} từ · Nộp ngày ${window.VF.formatDate(s.submittedAt || s.updatedAt)}
                          </p>
                          <a class="btn btn--primary btn--sm" href="${window.VF.url('teacher-grading.html')}?submissionId=${s.id}">Chấm theo tiêu chí Rubric</a>
                        </article>
                      `;
                    })
                    .join('')
                : '<p class="text-sm text-muted" style="margin:0;">Tuyệt vời! Toàn bộ bài viết đã nộp đều đã được chấm phản hồi.</p>'
            }
          </section>

          <section class="card vf-reveal" style="--stagger-index:2" aria-labelledby="tdChartHeading">
            <div class="card__header">
              <h2 id="tdChartHeading" class="card__title">Phân bố mức điểm nghị luận</h2>
              <span class="badge badge--neutral">${gradedSubs.length} bài đã chấm</span>
            </div>
            ${window.VF.renderBarList([
              { label: 'Giỏi (8.0 – 10.0)', value: bandGioi, max: totalGraded, display: `${bandGioi} bài`, color: 'var(--color-success)' },
              { label: 'Khá (6.5 – 7.9)', value: bandKha, max: totalGraded, display: `${bandKha} bài`, color: 'var(--color-primary)' },
              { label: 'Trung bình (5.0 – 6.4)', value: bandTb, max: totalGraded, display: `${bandTb} bài`, color: 'var(--color-gold)' },
              { label: 'Cần viết lại (< 5.0)', value: bandYeu, max: totalGraded, display: `${bandYeu} bài`, color: 'var(--color-danger)' },
            ])}
            <div style="margin-top:14px; padding-top:12px; border-top:1px solid var(--border-color);">
              <div class="flex-between mb-2">
                <h3 class="card__title" style="font-size:0.98rem;">Điểm trung bình lớp theo tiêu chí Rubric</h3>
                ${weakestCriterion ? `<span class="badge badge--warning">Cần củng cố: ${window.VF.escapeHtml(weakestCriterion.label)}</span>` : ''}
              </div>
              ${
                criterionStats.length
                  ? window.VF.renderBarList(criterionStats)
                  : '<p class="text-sm text-muted" style="margin:0;">Chưa có bài viết đã chấm điểm Rubric trong phạm vi lớp đang lọc.</p>'
              }
            </div>
            <div style="margin-top:16px; padding-top:14px; border-top:1px dashed var(--border-strong);">
              <h3 class="card__title" style="font-size:1rem; margin-bottom:10px;">Tác vụ Giáo viên nhanh</h3>
              <div class="flex-gap">
                <a class="btn btn--primary btn--sm" href="${window.VF.url('teacher-work-manage.html')}">${window.VF.icon('book')} Soạn Tác phẩm &amp; SVG</a>
                <a class="btn btn--secondary btn--sm" href="${window.VF.url('teacher-outline-build.html')}">${window.VF.icon('puzzle')} Dựng khung dàn ý</a>
                <a class="btn btn--sm" href="${window.VF.url('teacher-assignment.html')}">${window.VF.icon('pen')} Giao đề mới</a>
              </div>
            </div>
          </section>
        </div>

        <section class="card vf-reveal" style="--stagger-index:3" aria-labelledby="tdStudentsHeading">
          <div class="card__header">
            <h2 id="tdStudentsHeading" class="card__title">Danh sách Học sinh &amp; Kết quả rèn luyện</h2>
            <span class="badge badge--primary">${students.length} học sinh</span>
          </div>
          ${
            students.length
              ? `
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Học sinh</th>
                    <th>Lớp</th>
                    <th>Bài viết nộp</th>
                    <th>Lượt Quiz</th>
                    <th>Điểm viết TB</th>
                    <th>Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  ${students
                    .map((s) => {
                      const stuRawSubs = filteredSubsRaw.filter((x) => Number(x.studentId) === Number(s.id));
                      const stuNorm = window.VF.submissions.normalize(stuRawSubs, { includeDrafts: false });
                      const stuLatestSubs = stuNorm.latestList;
                      const stuAttempts = stuNorm.totalAttempts;
                      const stuQuizzes = cache.quizzes.filter((x) => Number(x.studentId) === Number(s.id));
                      const quizAvg = stuQuizzes.length
                        ? Math.round(
                            (stuQuizzes.reduce((acc, q) => acc + (q.total ? q.score / q.total : 0), 0) / stuQuizzes.length) * 100
                          )
                        : null;
                      const needsSupport =
                        stuLatestSubs.some((x) => x.status === 'revision') ||
                        (Number(s.essayAvg) > 0 && Number(s.essayAvg) < 6.5);
                      return `
                        <tr>
                          <td>
                            <strong>${window.VF.escapeHtml(s.name)}</strong>
                            ${needsSupport ? ' <span class="badge badge--warning">Cần hỗ trợ</span>' : ''}
                            <div class="text-sm text-muted">${window.VF.escapeHtml(s.email)}</div>
                          </td>
                          <td>${window.VF.escapeHtml(s.class || '—')}</td>
                          <td>${stuLatestSubs.length} đề${stuAttempts > stuLatestSubs.length ? ` <span class="text-sm text-muted">(${stuAttempts} lượt)</span>` : ''}</td>
                          <td>${stuQuizzes.length} lượt${quizAvg !== null ? ` (${quizAvg}%)` : ''}</td>
                          <td><strong style="color:var(--color-primary);">${Number(s.essayAvg || 0).toFixed(2)}</strong></td>
                          <td>${window.VF.statusBadge(s.status)}</td>
                        </tr>
                      `;
                    })
                    .join('')}
                </tbody>
              </table>
            </div>
          `
              : '<p class="text-sm text-muted" style="margin:0;">Không có học sinh nào trong lớp đang chọn.</p>'
          }
        </section>
      `;
    }

    classFilter.addEventListener('change', () => {
      const url = new URL(location.href);
      url.searchParams.set('class', classFilter.value);
      try { history.replaceState(null, '', url); } catch (_) {}
      renderDashboard();
    });
    sortSel.addEventListener('change', renderDashboard);
    await loadAll();
  });
})(window, document);
