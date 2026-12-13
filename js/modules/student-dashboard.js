/* ==========================================================================
   VĂNFLOW — BẢNG TIẾN ĐỘ HỌC TẬP HỌC SINH (js/modules/student-dashboard.js)
   Phụ trách chính: SV1 (student-dashboard.html · Route Guard: student)
   ========================================================================== */

(function (window, document) {
  'use strict';

  document.addEventListener('DOMContentLoaded', async () => {
    const user = await window.VF.initRoleLayout({
      pageKey: 'student-dashboard',
      allowedRoles: ['student'],
      title: 'Tiến độ học tập Ngữ văn',
      subtitle: 'Theo dõi điểm nghị luận theo tiêu chí Rubric, đề viết đang mở và lịch sử ôn tập Quiz.',
    });
    if (!user) return;

    const host = document.getElementById('studentDashboardHost');

    async function loadDashboard() {
      window.VF.renderLoading(host, 'Đang tổng hợp tiến độ học tập của bạn...');
      try {
        const [freshUser, works, tasks, submissions, outlines, quizResults] = await Promise.all([
          window.VF.api.getById('users', user.id),
          window.VF.api.getAll('works', { delay: 70 }),
          window.VF.api.getAll('writingTasks', { delay: 70 }),
          window.VF.api.getAll('essaySubmissions', { delay: 70 }),
          window.VF.api.getAll('studentOutlines', { delay: 70 }),
          window.VF.api.getAll('quizResults', { delay: 70 }),
        ]);

        if (!works.length && !tasks.length && !submissions.length) {
          window.VF.renderEmpty(
            host,
            'Chưa có dữ liệu học tập',
            'Hiện chưa có học liệu hoặc bài tập nào được hiển thị (có thể đang bật chế độ Giả lập Rỗng).',
            'Mở kho tác phẩm',
            () => {
              window.location.href = window.VF.url('student-work-view.html');
            }
          );
          return;
        }

        const student = freshUser || user;
        const workMap = new Map(works.map((w) => [Number(w.id), w]));
        const taskMap = new Map(tasks.map((t) => [Number(t.id), t]));

        const mySubs = submissions
          .filter((s) => Number(s.studentId) === Number(student.id))
          .sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
        const myOutlines = outlines.filter((o) => Number(o.studentId) === Number(student.id));
        const myQuizzes = quizResults
          .filter((q) => Number(q.studentId) === Number(student.id))
          .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

        const openTasks = tasks.filter((t) => t.status === 'open');
        const subByTask = new Map(mySubs.map((s) => [Number(s.taskId), s]));

        // Tính phần trăm Quiz trung bình
        const quizPct = myQuizzes.length
          ? Math.round(
              (myQuizzes.reduce((acc, q) => acc + (q.total ? q.score / q.total : 0), 0) / myQuizzes.length) * 100
            )
          : 0;

        // Tổng hợp điểm trung bình từng tiêu chí Rubric từ các bài đã chấm
        const rubricTotals = new Map();
        mySubs.forEach((s) => {
          (s.rubricScores || []).forEach((r) => {
            const prev = rubricTotals.get(r.key) || { name: r.name, sum: 0, max: r.max, count: 0 };
            prev.sum += Number(r.score || 0);
            prev.count += 1;
            rubricTotals.set(r.key, prev);
          });
        });

        const rubricBars = Array.from(rubricTotals.values()).map((r) => {
          const avg = +(r.sum / r.count).toFixed(2);
          return {
            label: r.name,
            value: avg,
            max: r.max,
            display: `${avg} / ${r.max} điểm`,
          };
        });

        const revisionSubs = mySubs.filter((s) => s.status === 'revision');

        host.innerHTML = `
          ${
            revisionSubs.length
              ? `
            <div class="card mb-3" role="alert" style="border-left:5px solid var(--color-danger); background:var(--color-danger-bg);">
              <div class="flex-between">
                <div>
                  <strong style="color:var(--color-danger);">Bạn có ${revisionSubs.length} bài viết được Giáo viên yêu cầu viết lại!</strong>
                  <p class="text-sm" style="margin:4px 0 0; color:var(--color-danger);">
                    Hãy đọc kỹ nhận xét Rubric và cập nhật bài viết để cải thiện điểm trung bình môn.
                  </p>
                </div>
                <a class="btn btn--primary btn--sm" href="${window.VF.url('student-writing.html')}?taskId=${revisionSubs[0].taskId}">
                  Sửa bài ngay →
                </a>
              </div>
            </div>
          `
              : ''
          }

          <section aria-labelledby="stKpiHeading" class="mb-3">
            <h2 id="stKpiHeading" class="sr-only">Chỉ số học tập tổng quan</h2>
            <div class="grid-4">
              <div class="kpi-card vf-reveal" style="--stagger-index:0">
                <div class="kpi-card__label">Điểm viết trung bình</div>
                <div class="kpi-card__value">${Number(student.essayAvg || 0).toFixed(2)}</div>
                <div class="kpi-card__hint">Lớp ${window.VF.escapeHtml(student.class || '12A1')} · Thang 10</div>
              </div>
              <div class="kpi-card vf-reveal" style="--stagger-index:1">
                <div class="kpi-card__label">Đề viết đang mở</div>
                <div class="kpi-card__value">${String(openTasks.length).padStart(2, '0')}</div>
                <div class="kpi-card__hint">Đã nộp/lưu: ${mySubs.length} bài</div>
              </div>
              <div class="kpi-card vf-reveal" style="--stagger-index:2">
                <div class="kpi-card__label">Dàn ý đã lập</div>
                <div class="kpi-card__value">${String(myOutlines.length).padStart(2, '0')}</div>
                <div class="kpi-card__hint">Hoàn thành: ${myOutlines.filter((o) => o.status === 'done').length} dàn ý</div>
              </div>
              <div class="kpi-card vf-reveal" style="--stagger-index:3">
                <div class="kpi-card__label">Độ chính xác Quiz</div>
                <div class="kpi-card__value">${quizPct}%</div>
                <div class="kpi-card__hint">Qua ${myQuizzes.length} lượt ôn tập</div>
              </div>
            </div>
          </section>

          <div class="split-7-5 mb-3">
            <section class="card card--heritage vf-reveal" style="--stagger-index:1" aria-labelledby="stOpenTasksHeading">
              <div class="card__header">
                <h2 id="stOpenTasksHeading" class="card__title">Đề viết nghị luận đang mở nộp</h2>
                <a class="btn btn--sm" href="${window.VF.url('student-writing.html')}">Vào không gian viết →</a>
              </div>
              ${
                openTasks.length
                  ? openTasks
                      .map((t) => {
                        const work = workMap.get(Number(t.workId));
                        const sub = subByTask.get(Number(t.id));
                        return `
                          <article class="outline-item">
                            <div class="flex-between mb-2">
                              <strong>${window.VF.escapeHtml(t.title)}</strong>
                              ${sub ? window.VF.statusBadge(sub.status) : '<span class="badge badge--primary">Chưa viết</span>'}
                            </div>
                            <p class="text-sm text-muted" style="margin:0 0 8px;">
                              Tác phẩm: <strong>${window.VF.escapeHtml(work ? work.title : 'Ngữ văn THPT')}</strong> ·
                              Hạn nộp: ${window.VF.formatDate(t.dueDate)} · Tối thiểu ${t.minWords} từ
                            </p>
                            <div class="flex-gap">
                              <a class="btn btn--primary btn--sm" href="${window.VF.url('student-writing.html')}?taskId=${t.id}">
                                ${sub && sub.status === 'graded' ? 'Xem điểm Rubric' : sub ? 'Tiếp tục viết' : 'Bắt đầu viết'}
                              </a>
                              <a class="btn btn--sm" href="${window.VF.url('student-outline.html')}?workId=${t.workId}">Lập dàn ý</a>
                              <a class="btn btn--sm" href="${window.VF.url('student-work-view.html')}?workId=${t.workId}">Đọc &amp; Bản đồ SVG</a>
                            </div>
                          </article>
                        `;
                      })
                      .join('')
                  : '<p class="text-muted text-sm">Hiện chưa có đề viết nào đang mở.</p>'
              }
            </section>

            <section class="card vf-reveal" style="--stagger-index:2" aria-labelledby="stRubricSkillHeading">
              <div class="card__header">
                <h2 id="stRubricSkillHeading" class="card__title">Năng lực viết theo tiêu chí Rubric</h2>
                <span class="badge badge--neutral">Trung bình các bài đã chấm</span>
              </div>
              ${
                rubricBars.length
                  ? window.VF.renderBarList(rubricBars)
                  : '<p class="text-muted text-sm">Chưa có bài viết nào được chấm điểm Rubric.</p>'
              }
              <div style="margin-top:16px; padding-top:14px; border-top:1px dashed var(--border-strong);">
                <h3 class="card__title" style="font-size:1rem; margin-bottom:10px;">Lối tắt 4 công cụ tương tác</h3>
                <div class="flex-gap">
                  <a class="btn btn--primary btn--sm" href="${window.VF.url('student-work-view.html')}?workId=1">🗺️ Bản đồ SVG</a>
                  <a class="btn btn--secondary btn--sm" href="${window.VF.url('student-outline.html')}">🌿 Lập dàn ý</a>
                  <a class="btn btn--sm" href="${window.VF.url('student-quiz.html')}">🎯 Làm Quiz</a>
                </div>
              </div>
            </section>
          </div>

          <div class="grid-2">
            <section class="card vf-reveal" style="--stagger-index:3" aria-labelledby="stSubHistoryHeading">
              <div class="card__header">
                <h2 id="stSubHistoryHeading" class="card__title">Bài viết &amp; Phản hồi Giáo viên gần đây</h2>
              </div>
              ${
                mySubs.length
                  ? `
                <div class="table-wrap">
                  <table class="data-table">
                    <thead>
                      <tr>
                        <th>Đề bài</th>
                        <th>Trạng thái</th>
                        <th>Điểm</th>
                        <th>Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${mySubs
                        .map((s) => {
                          const t = taskMap.get(Number(s.taskId));
                          return `
                            <tr>
                              <td>
                                <strong>${window.VF.escapeHtml(t ? t.title : 'Đề #' + s.taskId)}</strong>
                                <div class="text-sm text-muted">${s.wordCount || 0} từ · ${window.VF.formatDate(s.updatedAt)}</div>
                              </td>
                              <td>${window.VF.statusBadge(s.status)}</td>
                              <td><strong>${typeof s.score === 'number' ? s.score.toFixed(2) : '—'}</strong></td>
                              <td>
                                <a class="btn btn--sm" href="${window.VF.url('student-writing.html')}?taskId=${s.taskId}">Mở bài</a>
                              </td>
                            </tr>
                          `;
                        })
                        .join('')}
                    </tbody>
                  </table>
                </div>
              `
                  : '<p class="text-muted text-sm">Bạn chưa có bài viết nào.</p>'
              }
            </section>

            <section class="card vf-reveal" style="--stagger-index:4" aria-labelledby="stQuizHistoryHeading">
              <div class="card__header">
                <h2 id="stQuizHistoryHeading" class="card__title">Lịch sử ôn tập Quiz gần đây</h2>
                <a class="btn btn--sm" href="${window.VF.url('student-quiz.html')}">Làm lượt mới →</a>
              </div>
              ${
                myQuizzes.length
                  ? `
                <div class="table-wrap">
                  <table class="data-table">
                    <thead>
                      <tr>
                        <th>Tác phẩm</th>
                        <th>Kết quả</th>
                        <th>Thời gian</th>
                        <th>Ngày làm</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${myQuizzes
                        .slice(0, 6)
                        .map((q) => {
                          const w = workMap.get(Number(q.workId));
                          const ratio = q.total ? Math.round((q.score / q.total) * 100) : 0;
                          return `
                            <tr>
                              <td><strong>${window.VF.escapeHtml(w ? w.title : 'Tổng hợp THPT')}</strong></td>
                              <td><span class="badge ${ratio >= 70 ? 'badge--success' : 'badge--warning'}">${q.score}/${q.total} (${ratio}%)</span></td>
                              <td>${q.durationSec || 0}s</td>
                              <td>${window.VF.formatDate(q.createdAt)}</td>
                            </tr>
                          `;
                        })
                        .join('')}
                    </tbody>
                  </table>
                </div>
              `
                  : '<p class="text-muted text-sm">Bạn chưa làm bài Quiz nào.</p>'
              }
            </section>
          </div>
        `;
      } catch (err) {
        window.VF.renderError(host, err.message, loadDashboard);
      }
    }

    await loadDashboard();
  });
})(window, document);
