/* ==========================================================================
   VĂNFLOW — BẢNG TIẾN ĐỘ HỌC TẬP HỌC SINH (js/modules/student-dashboard.js)
   Phụ trách chính: Đỗ Hoành Quang Huy (student-dashboard.html · Route Guard: student)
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
        const [freshUser, works, genres, allTasks, submissions, outlines, quizResults] = await Promise.all([
          window.VF.api.getById('users', user.id),
          window.VF.api.getAll('works', { delay: 70 }),
          window.VF.api.getAll('genres', { ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('writingTasks', { delay: 70 }),
          window.VF.api.getAll('essaySubmissions', { delay: 70 }),
          window.VF.api.getAll('studentOutlines', { delay: 70 }),
          window.VF.api.getAll('quizResults', { delay: 70 }),
        ]);

        const tasks = allTasks.filter(t => window.VF.isAssignedTask(t, freshUser || user));
        const genreMap = new Map((genres || []).map((g) => [Number(g.id), g.name]));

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

        const mySubsAll = submissions
          .filter((s) => Number(s.studentId) === Number(student.id))
          .sort(window.VF.submissions.compareDesc);
        // Chuẩn hóa mỗi đề lấy đúng 1 bản ghi bài nộp mới nhất (tránh Map ghi đè bản cũ lên bản mới)
        const normSubs = window.VF.submissions.normalize(mySubsAll, { includeDrafts: true });
        const mySubs = normSubs.latestList;
        const completedSubs = mySubs.filter((s) => window.VF.submissions.isCompletedEssayStatus(s.status));
        const inProgressSubs = mySubs.filter((s) => s.status === 'draft' || s.status === 'revision');
        const myOutlines = outlines.filter((o) => Number(o.studentId) === Number(student.id));
        const completedOutlines = myOutlines.filter((o) => o.status === 'done');
        const myQuizzes = quizResults
          .filter((q) => Number(q.studentId) === Number(student.id))
          .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

        const openTasks = tasks.filter((t) => t.status === 'open');
        const subByTask = new Map(mySubs.map((s) => [Number(s.taskId), s]));

        // Sắp xếp đề mở theo mức độ gấp: Yêu cầu viết lại -> Chưa viết/Bản nháp hạn gần nhất -> Đã nộp/chấm
        const urgencyRank = (task) => {
          const sub = subByTask.get(Number(task.id));
          if (sub && sub.status === 'revision') return 0;
          if (!sub || sub.status === 'draft') return 1;
          if (sub.status === 'submitted' || sub.status === 'late') return 2;
          return 3;
        };
        const sortedOpenTasks = openTasks.slice().sort((a, b) => {
          const diff = urgencyRank(a) - urgencyRank(b);
          if (diff !== 0) return diff;
          const ka = window.VF.extractDateKey(a.dueDate) || '9999-99-99';
          const kb = window.VF.extractDateKey(b.dueDate) || '9999-99-99';
          return ka.localeCompare(kb);
        });
        let showAllOpenTasks = false;

        // Tính phần trăm Quiz trung bình và điểm cao nhất (tách bạch attempts & best score)
        const quizPcts = myQuizzes.map((q) => (q.total ? Math.round((q.score / q.total) * 100) : 0));
        const quizPct = quizPcts.length
          ? Math.round(quizPcts.reduce((acc, p) => acc + p, 0) / quizPcts.length)
          : 0;
        const quizBestPct = quizPcts.length ? Math.max(...quizPcts) : 0;

        // Tổng hợp điểm trung bình từng tiêu chí Rubric từ các bài mới nhất đã chấm (không đếm trùng lịch sử)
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

        const revisionSubs = mySubs.filter(s => s.status === 'revision' && taskMap.has(Number(s.taskId)));
        if (window.VFToolkit && typeof window.VFToolkit.syncDerivedProgress === 'function') {
          window.VFToolkit.syncDerivedProgress({
            outlines: myOutlines,
            quizResults: myQuizzes,
            submissions: mySubsAll,
            tasks,
          });
        }
        const studySt = window.VFToolkit ? window.VFToolkit.touchStreak() : { bookmarks: [], masteredCards: [], completedDrills: [], streakDays: 1 };
        const legacyInfo = window.VFToolkit && window.VFToolkit.inspectLegacyNotebook ? window.VFToolkit.inspectLegacyNotebook() : { exists: false };
        const hasCorruptedNotebook = window.VFToolkit && window.VFToolkit.hasCorruptedBackup ? window.VFToolkit.hasCorruptedBackup() : false;

        // Chỉ gợi ý việc thuộc tài khoản và lớp hiện tại. Đề đóng vẫn nhận bài sửa.
        const toolkit = window.VFToolkit;
        const last = toolkit.getLastStudyActivity();
        const revisionTask = taskMap.get(Number(revisionSubs[0]?.taskId));
        const drafts = openTasks.filter(t => {
          const sub = subByTask.get(Number(t.id));
          if (sub?.status === 'draft') return true;
          if (sub?.status === 'graded') return false;
          const saved = window.VF.readEssayDraft(student.id, t.id);
          return saved?.content.trim() && saved.content.trim() !== (sub?.content || '').trim();
        });
        const nextTask = revisionTask || drafts.find(t => Number(t.workId) === Number(last?.workId)) || drafts[0];
        const nextWork = workMap.get(Number(nextTask?.workId)) || workMap.get(Number(last?.workId))
          || workMap.get(Number(myOutlines[0]?.workId)) || workMap.get(Number(openTasks[0]?.workId)) || works[0];
        function nextAction() {
          if (!nextWork) return '';
          const progress = toolkit.getWorkProgress(nextWork.id);
          const step = nextTask ? progress.steps.find(s => s.key === 'write') : progress.currentStep;
          const label = revisionTask ? 'Sửa bài theo nhận xét' : nextTask ? 'Viết tiếp bản nháp'
            : progress.isAllCompleted ? 'Xem lại hành trình' : 'Tiếp tục học';
          const reason = revisionTask ? 'Giáo viên đã gửi nhận xét. Hãy sửa bài và nộp lại.'
            : nextTask ? 'Bạn có bản nháp chưa nộp. Mở lại để tiếp tục viết.'
            : progress.isAllCompleted ? 'Bạn đã hoàn thành cả 7 bước. Có thể xem lại phiếu tự đánh giá.'
            : step.nextActionLabel;
          const href = nextTask ? `${window.VF.url('student-writing.html')}?taskId=${Number(nextTask.id)}&resume=1`
            : toolkit.getStepUrl(nextWork.id, step.key, true);
          return `<section id="stContinueLearningHost" class="card vf-next mb-3" aria-labelledby="stNextTitle">
            <div class="vf-next-row">
              <div>
                <span class="badge badge--primary">Bước ${step.number} · ${window.VF.escapeHtml(step.short)}</span>
                <h2 id="stNextTitle">${window.VF.escapeHtml(nextWork.title)}</h2>
                <p>${window.VF.escapeHtml(reason)}</p>
              </div>
              <a id="stNextAction" class="btn btn--primary" href="${window.VF.escapeHtml(href)}">${label} →</a>
            </div>
            <details class="vf-fold"><summary>Xem 7 bước</summary><div id="stJourneyHubHost"></div></details>
          </section>`;
        }

        const totalFlashcards = (window.VANFLOW_TOOLKIT && window.VANFLOW_TOOLKIT.FLASHCARDS ? window.VANFLOW_TOOLKIT.FLASHCARDS.length : 24);
        const totalDrills = (window.VANFLOW_TOOLKIT && window.VANFLOW_TOOLKIT.READING_COMP_DRILLS ? window.VANFLOW_TOOLKIT.READING_COMP_DRILLS.length : 3);
        const flashPct = totalFlashcards ? Math.round((studySt.masteredCards.length / totalFlashcards) * 100) : 0;
        const examCfg = window.VF.EXAM_CONFIG;
        const examShort = examCfg.shortLabel;
        const examPresetsLabel = examCfg.timerPresets.map((p) => p.minutes).join('/') + ' phút';
        const progSummary =
          window.VFToolkit && typeof window.VFToolkit.summarizeAllWorksProgress === 'function'
            ? window.VFToolkit.summarizeAllWorksProgress(works)
            : { startedWorksCount: 0, totalStepsDone: 0 };
        const startedWorksCount = progSummary.startedWorksCount;
        const totalStepsDone = progSummary.totalStepsDone;
        const worksProgressPct = works.length ? Math.round((startedWorksCount / works.length) * 100) : 0;

        host.innerHTML = `
          ${nextAction()}
          <section aria-labelledby="stKpiHeading" class="mb-3">
            <h2 id="stKpiHeading" class="sr-only">Chỉ số học tập tổng quan</h2>
            <div class="grid-4">
              <div class="kpi-card vf-reveal" style="--stagger-index:0">
                <div class="kpi-card__label">Điểm viết trung bình</div>
                <div class="kpi-card__value">${Number(student.essayAvg || 0).toFixed(2)}</div>
                <div class="kpi-card__hint">Lớp ${window.VF.escapeHtml(student.class || '12A1')} · Thang 10</div>
              </div>
              <div class="kpi-card vf-reveal" style="--stagger-index:1">
                <div class="kpi-card__label">Bài viết đã nộp</div>
                <div class="kpi-card__value">${String(completedSubs.length).padStart(2, '0')}</div>
                <div class="kpi-card__hint">${openTasks.length} đề đang mở · ${inProgressSubs.filter(s => s.status === 'draft').length} nháp · ${inProgressSubs.filter(s => s.status === 'revision').length} cần sửa</div>
              </div>
              <div class="kpi-card vf-reveal" style="--stagger-index:2">
                <div class="kpi-card__label">Dàn ý hoàn thành</div>
                <div class="kpi-card__value">${String(completedOutlines.length).padStart(2, '0')}</div>
                <div class="kpi-card__hint">Tổng đã tạo: ${myOutlines.length} (${myOutlines.length - completedOutlines.length} bản nháp)</div>
              </div>
              <div class="kpi-card vf-reveal" style="--stagger-index:3">
                <div class="kpi-card__label">Độ chính xác Quiz</div>
                <div class="kpi-card__value">${quizPct}%</div>
                <div class="kpi-card__hint">Qua ${myQuizzes.length} lượt · Cao nhất: ${quizBestPct}%</div>
              </div>
            </div>
          </section>

          <details class="card vf-fold mb-3"><summary>Ôn thi tổng hợp · 4 chặng</summary>
            <div class="flex-between mb-2">
              <div>
                <h2 id="stRoadmapHeading" class="card__title">Ôn thi Ngữ văn THPT · ${window.VF.escapeHtml(examShort)}</h2>
                <p class="text-sm text-muted" style="margin:4px 0 0;">Theo dõi tiến độ thực tế của bạn từ Đọc phân tích sâu, Flashcards ghi nhớ, Đọc hiểu ngoài SGK đến Luyện viết bấm giờ.</p>
              </div>
              <div class="flex-gap">
                <span class="badge badge--primary">Đã học: ${startedWorksCount}/${works.length} tác phẩm (${worksProgressPct}%) · ${totalStepsDone} bước</span>
                <span class="streak-pill">${window.VF.icon('flame')} Chuỗi ôn tập: ${studySt.streakDays} ngày</span>
              </div>
            </div>
            <div class="roadmap-steps">
              <div class="roadmap-step is-done">
                <div class="flex-between mb-2"><strong>Chặng 1 · Tác phẩm</strong><span class="badge badge--success">Sẵn sàng</span></div>
                <p class="text-sm text-muted" style="margin:0 0 8px;">Đọc phân tích sâu theo từng chi tiết &amp; Bản đồ SVG cho ${works.length} tác phẩm.</p>
                <a class="btn btn--sm" href="${window.VF.url('student-work-view.html')}?tab=read">Đọc phân tích sâu →</a>
              </div>
              <div class="roadmap-step ${flashPct >= 50 ? 'is-done' : ''}">
                <div class="flex-between mb-2"><strong>Chặng 2 · Flashcards</strong><span class="badge badge--primary">${studySt.masteredCards.length}/${totalFlashcards}</span></div>
                <p class="text-sm text-muted" style="margin:0 0 8px;">Ghi nhớ nhanh tác giả, hoàn cảnh, nghệ thuật bằng thẻ lật 3D (${flashPct}%).</p>
                <a class="btn btn--sm" href="${window.VF.url('student-quiz.html')}?mode=flashcards">Lật thẻ 3D →</a>
              </div>
              <div class="roadmap-step ${studySt.completedDrills.length >= 1 ? 'is-done' : ''}">
                <div class="flex-between mb-2"><strong>Chặng 3 · Đọc hiểu ${window.VF.escapeHtml(examCfg.readingScore)}đ</strong><span class="badge badge--warning">${studySt.completedDrills.length}/${totalDrills} đề</span></div>
                <p class="text-sm text-muted" style="margin:0 0 8px;">Luyện ${examCfg.readingQuestions} câu Nhận biết → Thông hiểu → Vận dụng trên ngữ liệu ngoài SGK.</p>
                <a class="btn btn--sm" href="${window.VF.url('student-work-view.html')}?tab=toolkit">Luyện Đọc hiểu →</a>
              </div>
              <div class="roadmap-step ${completedSubs.length >= 1 ? 'is-done' : ''}">
                <div class="flex-between mb-2"><strong>Chặng 4 · Phòng thi ${window.VF.escapeHtml(examCfg.writingScore)}đ</strong><span class="badge ${completedSubs.length >= 1 ? 'badge--success' : 'badge--neutral'}">${completedSubs.length} bài đã nộp</span></div>
                <p class="text-sm text-muted" style="margin:0 0 8px;">Viết bấm giờ ${window.VF.escapeHtml(examPresetsLabel)}, dùng Trợ lý Dẫn chứng &amp; Writing Coach${inProgressSubs.length ? ` (${inProgressSubs.length} bài đang soạn/sửa)` : ''}.</p>
                <a class="btn btn--sm btn--primary" href="${window.VF.url('student-writing.html')}">Vào phòng viết →</a>
              </div>
            </div>
          </details>

          <div class="split-7-5 mb-3">
            <section class="card card--heritage" aria-labelledby="stOpenTasksHeading">
              <div class="card__header">
                <h2 id="stOpenTasksHeading" class="card__title">Đề viết cần ưu tiên</h2>
                <a class="btn btn--sm" href="${window.VF.url('student-writing.html')}">Tất cả đề viết →</a>
              </div>
              <div id="stUrgentTasksList"></div>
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
                  <a class="btn btn--primary btn--sm" href="${window.VF.url('student-work-view.html')}?workId=1">${window.VF.icon('map')} Bản đồ SVG</a>
                  <a class="btn btn--secondary btn--sm" href="${window.VF.url('student-outline.html')}">${window.VF.icon('list')} Lập dàn ý</a>
                  <a class="btn btn--sm" href="${window.VF.url('student-quiz.html')}">${window.VF.icon('target')} Làm Quiz</a>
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
                          const attemptsCount = normSubs.getAttempts(s.taskId, student.id).length;
                          return `
                            <tr>
                              <td>
                                <strong>${window.VF.escapeHtml(t ? t.title : 'Đề #' + s.taskId)}</strong>
                                <div class="text-sm text-muted">
                                  ${s.wordCount || 0} từ · ${window.VF.formatDate(s.submittedAt || s.updatedAt)}${attemptsCount > 1 ? ` · ${attemptsCount} lần lưu/nộp` : ''}
                                </div>
                              </td>
                              <td>${window.VF.submissions.badges(s, t)}</td>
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
                          const isCombinedRow = q.scope === 'combined' || !q.workId;
                          const w = !isCombinedRow ? workMap.get(Number(q.workId)) : null;
                          const ratio = q.total ? Math.round((q.score / q.total) * 100) : 0;
                          return `
                            <tr>
                              <td><strong>${window.VF.escapeHtml(isCombinedRow ? 'Tổng hợp toàn bộ THPT' : w ? w.title : 'Tác phẩm #' + q.workId)}</strong></td>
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

          <section class="card mt-3 vf-reveal" aria-labelledby="stNotebookHeading">
            <div class="card__header">
              <h2 id="stNotebookHeading" class="card__title">${window.VF.icon('bookmark')} Sổ tay Ôn thi cá nhân (${studySt.bookmarks.length} mục đã lưu)</h2>
              <div class="flex-gap">
                <button type="button" id="btnExportNotebook" class="btn btn--sm">↓ Xuất sao lưu (.json)</button>
                <button type="button" id="btnImportNotebook" class="btn btn--sm">↑ Nhập sao lưu (.json)</button>
                <input type="file" id="inpImportNotebook" accept="application/json,.json" hidden aria-label="Chọn tệp sao lưu Sổ tay JSON">
                <a class="btn btn--sm" href="${window.VF.url('student-work-view.html')}?tab=toolkit">+ Khám phá thêm</a>
              </div>
            </div>
            ${
              legacyInfo.exists
                ? `
              <div class="outline-item flex-between mb-2" role="region" aria-label="Khôi phục dữ liệu Sổ tay phiên bản cũ" style="background:var(--color-warning-bg); border-color:var(--color-warning);">
                <div class="text-sm">
                  <strong>Phát hiện dữ liệu Sổ tay phiên bản cũ chưa rõ chủ sở hữu</strong>
                  ${
                    legacyInfo.corrupted
                      ? ' (tệp cũ bị lỗi định dạng JSON).'
                      : ` (${legacyInfo.bookmarksCount} ghi chú · ${legacyInfo.masteredCount} thẻ đã thuộc · ${legacyInfo.worksCount} tác phẩm). Bạn có muốn nhập vào tài khoản <strong>${window.VF.escapeHtml(student.name)}</strong> không?`
                  }
                </div>
                <div class="flex-gap">
                  ${!legacyInfo.corrupted ? '<button type="button" id="btnImportLegacyNb" class="btn btn--primary btn--sm">Nhập vào tài khoản này</button>' : ''}
                  <button type="button" id="btnDismissLegacyNb" class="btn btn--danger btn--sm">Xóa dữ liệu cũ</button>
                </div>
              </div>
            `
                : ''
            }
            ${
              hasCorruptedNotebook
                ? `
              <div class="vf-inline-alert vf-inline-alert--error flex-between mb-2" role="alert">
                <span>Phát hiện dữ liệu Sổ tay trước đó bị hỏng định dạng và đã được tách sang bản sao dự phòng an toàn.</span>
                <button type="button" id="btnClearCorruptNb" class="btn btn--sm">Đã hiểu, xóa bản lỗi</button>
              </div>
            `
                : ''
            }
            ${
              studySt.bookmarks.length
                ? `
              <div class="grid-2">
                ${studySt.bookmarks
                  .map(
                    (b) => `
                  <article class="toolkit-quote-card">
                    <div class="flex-between mb-2">
                      <span class="badge badge--primary">${window.VF.escapeHtml(b.kind)}</span>
                      <strong class="text-sm">${window.VF.escapeHtml(b.title)}</strong>
                    </div>
                    <p class="text-sm" style="margin:0 0 8px;">${window.VF.escapeHtml(b.content)}</p>
                    <div class="flex-gap">
                      <button type="button" class="btn btn--sm" data-nb-copy="${window.VF.escapeHtml(b.content)}">${window.VF.icon('scroll')} Sao chép</button>
                      <button type="button" class="btn btn--sm" data-nb-del="${window.VF.escapeHtml(b.id)}">${window.VF.icon('close')} Bỏ lưu</button>
                    </div>
                  </article>
                `
                  )
                  .join('')}
              </div>
            `
                : '<p class="text-sm text-muted" style="margin:0;">Chưa có mục nào được lưu. Khi đọc chú giải tác phẩm hoặc tra cứu kho Nhận định Lý luận / Dẫn chứng NLXH, hãy bấm <strong>Lưu Sổ tay</strong> để gom toàn bộ trích dẫn tâm đắc về đây!</p>'
            }
          </section>
        `;

        function renderUrgentTasks() {
          const listEl = document.getElementById('stUrgentTasksList');
          if (!listEl) return;
          if (!sortedOpenTasks.length) {
            listEl.innerHTML = '<p class="text-muted text-sm">Hiện chưa có đề viết nào đang mở.</p>';
            return;
          }
          const shown = showAllOpenTasks ? sortedOpenTasks : sortedOpenTasks.slice(0, 3);
          listEl.innerHTML = `
            ${shown
              .map((t) => {
                const work = workMap.get(Number(t.workId));
                const sub = subByTask.get(Number(t.id));
                const ctaLabel =
                  sub && sub.status === 'revision'
                    ? 'Sửa lại bài viết'
                    : sub && sub.status === 'graded'
                      ? 'Xem điểm Rubric'
                      : sub
                        ? 'Tiếp tục viết'
                        : 'Bắt đầu viết';
                return `
                  <article class="outline-item">
                    <div class="flex-between mb-2">
                      <strong>${window.VF.escapeHtml(t.title)}</strong>
                      ${sub ? window.VF.submissions.badges(sub, t) : '<span class="badge badge--primary">Chưa viết</span>'}
                    </div>
                    <p class="text-sm text-muted" style="margin:0 0 10px;">
                      Tác phẩm: <strong>${window.VF.escapeHtml(work ? work.title : 'Ngữ văn THPT')}</strong> ·
                      Hạn nộp: ${window.VF.formatDate(t.dueDate)} · Tối thiểu ${t.minWords} từ
                    </p>
                    <div>
                      <a class="btn btn--primary btn--sm" href="${window.VF.url('student-writing.html')}?taskId=${t.id}">
                        ${ctaLabel}
                      </a>
                    </div>
                  </article>
                `;
              })
              .join('')}
            ${
              sortedOpenTasks.length > 3
                ? `
              <div class="mt-2">
                <button type="button" id="btnToggleAllTasks" class="btn btn--sm">
                  ${showAllOpenTasks ? 'Thu gọn (3 đề gấp nhất)' : `Xem tất cả (${sortedOpenTasks.length} đề)`}
                </button>
              </div>
            `
                : ''
            }
          `;
          const toggleBtn = document.getElementById('btnToggleAllTasks');
          if (toggleBtn) {
            toggleBtn.addEventListener('click', () => {
              showAllOpenTasks = !showAllOpenTasks;
              renderUrgentTasks();
            });
          }
        }
        renderUrgentTasks();

        const hubHost = document.getElementById('stJourneyHubHost');
        if (hubHost && nextWork) {
          let activeHubWorkId = nextWork.id;
          const renderHub = (wid) => {
            const wObj = works.find((w) => Number(w.id) === Number(wid)) || works[0];
            if (!wObj) return;
            window.VFToolkit.renderJourneyHub(hubHost, wObj, {
              works,
              genreName: genreMap.get(Number(wObj.genreId)) || 'Ngữ văn THPT',
              isStudent: true,
              onChangeWork: (nextWid) => {
                activeHubWorkId = nextWid;
                renderHub(nextWid);
              },
            });
          };
          renderHub(activeHubWorkId);
        }

        host.querySelectorAll('[data-nb-copy]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (window.VFToolkit) window.VFToolkit.copyText(btn.dataset.nbCopy, 'Đã sao chép từ Sổ tay ôn thi!');
          });
        });
        host.querySelectorAll('[data-nb-del]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (window.VFToolkit) {
              window.VFToolkit.toggleBookmark({ id: btn.dataset.nbDel });
              window.VF.toast('Đã gỡ mục khỏi Sổ tay cá nhân.', 'info');
              loadDashboard();
            }
          });
        });

        const exportNbBtn = document.getElementById('btnExportNotebook');
        if (exportNbBtn && window.VFToolkit) {
          exportNbBtn.addEventListener('click', () => window.VFToolkit.downloadNotebookJson());
        }
        const importNbBtn = document.getElementById('btnImportNotebook');
        const importNbInp = document.getElementById('inpImportNotebook');
        if (importNbBtn && importNbInp && window.VFToolkit) {
          importNbBtn.addEventListener('click', () => importNbInp.click());
          importNbInp.addEventListener('change', async () => {
            const file = importNbInp.files && importNbInp.files[0];
            if (!file) return;
            try {
              const txt = await file.text();
              const res = window.VFToolkit.importNotebookJson(txt, { merge: true });
              window.VF.toast(res.message, res.ok ? 'success' : 'error');
              if (res.ok) await loadDashboard();
            } catch (_) {
              window.VF.toast('Không thể đọc tệp sao lưu Sổ tay đã chọn.', 'error');
            } finally {
              importNbInp.value = '';
            }
          });
        }
        const impLegacyBtn = document.getElementById('btnImportLegacyNb');
        if (impLegacyBtn && window.VFToolkit) {
          impLegacyBtn.addEventListener('click', async () => {
            const res = window.VFToolkit.importLegacyNotebook();
            window.VF.toast(res.message, res.ok ? 'success' : 'error');
            if (res.ok) await loadDashboard();
          });
        }
        const disLegacyBtn = document.getElementById('btnDismissLegacyNb');
        if (disLegacyBtn && window.VFToolkit) {
          disLegacyBtn.addEventListener('click', async () => {
            const ok = await window.VF.confirmDialog({
              title: 'Xóa dữ liệu Sổ tay phiên bản cũ?',
              message: 'Bản dữ liệu cũ chưa rõ chủ sở hữu sẽ bị xóa khỏi trình duyệt và không thể khôi phục.',
              confirmLabel: 'Xóa dữ liệu cũ',
              cancelLabel: 'Giữ lại',
              danger: true,
            });
            if (!ok) return;
            window.VFToolkit.dismissLegacyNotebook();
            window.VF.toast('Đã xóa dữ liệu Sổ tay phiên bản cũ.', 'info');
            await loadDashboard();
          });
        }
        const clearCorruptBtn = document.getElementById('btnClearCorruptNb');
        if (clearCorruptBtn && window.VFToolkit) {
          clearCorruptBtn.addEventListener('click', async () => {
            window.VFToolkit.clearCorruptedBackup();
            await loadDashboard();
          });
        }
      } catch (err) {
        window.VF.renderError(host, err.message, loadDashboard);
      }
    }

    await loadDashboard();
  });
})(window, document);
