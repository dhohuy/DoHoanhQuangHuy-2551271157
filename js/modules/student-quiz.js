/* ==========================================================================
   VĂNFLOW — QUIZ ÔN TẬP KÈM GỢI Ý PHÂN TÍCH (js/modules/student-quiz.js)
   Phụ trách chính: Đỗ Hoành Quang Huy (Cách truyền đạt 3 — Mục 11 · student-quiz.html)
   ========================================================================== */

(function (window, document) {
  'use strict';

  document.addEventListener('DOMContentLoaded', async () => {
    const user = await window.VF.initRoleLayout({
      pageKey: 'student-quiz',
      allowedRoles: ['student'],
      title: 'Quiz ôn tập kèm gợi ý phân tích',
      subtitle: 'Kiểm tra nhanh kiến thức tác phẩm, nhân vật & biện pháp nghệ thuật; mỗi câu đều có gợi ý tư duy và giải thích chi tiết.',
    });
    if (!user) return;

    const workSel = document.getElementById('quizWorkFilter');
    const startBtn = document.getElementById('btnStartQuiz');
    const stageHost = document.getElementById('quizStageHost');
    const historyHost = document.getElementById('quizHistoryHost');

    const params = new URLSearchParams(window.location.search);
    const paramWork = params.get('workId') || 'all';
    let activeMode = params.get('mode') === 'flashcards' ? 'flashcards' : 'quiz';
    const quizModeSec = document.getElementById('quizModeSection');
    const flashSec = document.getElementById('flashcardsSection');

    function syncModeTabs() {
      document.querySelectorAll('[data-quiz-mode]').forEach((b) => {
        const on = b.dataset.quizMode === activeMode;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      if (quizModeSec) quizModeSec.hidden = activeMode !== 'quiz';
      if (flashSec) flashSec.hidden = activeMode !== 'flashcards';
    }

    document.querySelectorAll('[data-quiz-mode]').forEach((b) => {
      b.addEventListener('click', () => {
        activeMode = b.dataset.quizMode;
        syncModeTabs();
      });
    });
    syncModeTabs();

    let works = [];
    let allQuestions = [];
    let myHistory = [];

    let session = null; // { workId, questions, idx, answers, startedAt, showHint, answered }

    async function loadAll() {
      window.VF.renderLoading(stageHost, 'Đang nạp ngân hàng câu hỏi Quiz Ngữ văn...');
      try {
        const [workList, qList, resList] = await Promise.all([
          window.VF.api.getAll('works', { delay: 60 }),
          window.VF.api.getAll('quizQuestions', { delay: 70 }),
          window.VF.api.getAll('quizResults', { delay: 60 }),
        ]);

        works = workList;
        allQuestions = qList.filter((q) => q.status !== 'archived');
        myHistory = resList
          .filter((r) => Number(r.studentId) === Number(user.id))
          .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

        if (!allQuestions.length) {
          window.VF.renderEmpty(
            stageHost,
            'Chưa có câu hỏi Quiz nào',
            'Ngân hàng câu hỏi hiện đang trống (hoặc chế độ giả lập Rỗng đang bật).'
          );
          historyHost.innerHTML = '';
          return;
        }

        // Nạp danh sách tác phẩm có câu hỏi
        const worksWithQuiz = works.filter((w) => allQuestions.some((q) => Number(q.workId) === Number(w.id)));
        workSel.innerHTML =
          `<option value="all">Tổng hợp toàn bộ tác phẩm THPT (${allQuestions.length} câu)</option>` +
          worksWithQuiz
            .map((w) => {
              const cnt = allQuestions.filter((q) => Number(q.workId) === Number(w.id)).length;
              return `<option value="${w.id}">Văn ${w.gradeLevel} · ${window.VF.escapeHtml(w.title)} (${cnt} câu)</option>`;
            })
            .join('');

        if (paramWork !== 'all' && worksWithQuiz.some((w) => String(w.id) === String(paramWork))) {
          workSel.value = String(paramWork);
        }

        startQuiz();
        renderHistory();
        if (flashSec && window.VFToolkit) {
          window.VFToolkit.renderFlashcardsDeck(flashSec, works, paramWork);
        }
      } catch (err) {
        window.VF.renderError(stageHost, err.message, loadAll);
        historyHost.innerHTML = '';
      }
    }

    function startQuiz() {
      const selected = workSel.value;
      const pool =
        selected === 'all'
          ? allQuestions.slice()
          : allQuestions.filter((q) => String(q.workId) === String(selected));

      if (!pool.length) {
        window.VF.renderEmpty(stageHost, 'Không có câu hỏi cho tác phẩm này', 'Chọn tác phẩm khác hoặc chế độ Tổng hợp.');
        return;
      }

      session = {
        workId: selected === 'all' ? Number(pool[0].workId) : Number(selected),
        isCombined: selected === 'all',
        questions: pool,
        idx: 0,
        answers: [],
        startedAt: Date.now(),
        showHint: false,
        selectedOption: null,
      };

      const spHost = document.getElementById('quizStudyPathHost');
      if (spHost && window.VFToolkit) {
        const pickedWork = selected !== 'all' ? works.find((w) => Number(w.id) === Number(selected)) : null;
        if (pickedWork) {
          window.VFToolkit.recordStudyActivity({
            workId: pickedWork.id,
            title: pickedWork.title,
            author: pickedWork.author,
            stepKey: 'quiz',
          });
          window.VFToolkit.renderWorkStudyPath(spHost, pickedWork, {
            activeStep: 'quiz',
            isStudent: true,
          });
        } else {
          spHost.innerHTML = '';
        }
      }
      renderQuestion();
    }

    function renderQuestion() {
      if (!session) return;
      const q = session.questions[session.idx];
      const total = session.questions.length;
      const work = works.find((w) => Number(w.id) === Number(q.workId));
      const pct = Math.round(((session.idx + (session.selectedOption !== null ? 1 : 0)) / total) * 100);
      const answered = session.selectedOption !== null;
      const isLast = session.idx === total - 1;

      stageHost.innerHTML = `
        <div class="card card--heritage">
          <div class="flex-between mb-2">
            <div class="flex-gap">
              <span class="badge badge--primary">Câu ${session.idx + 1} / ${total}</span>
              <span class="badge badge--neutral">${window.VF.escapeHtml(work ? work.title : 'Ngữ văn THPT')}</span>
            </div>
            <button type="button" id="btnToggleHint" class="btn btn--sm" ${answered ? 'disabled' : ''}>
              ${session.showHint ? 'Ẩn gợi ý' : `${window.VF.icon('bulb')} Xem gợi ý phân tích`}
            </button>
          </div>

          <div class="bar-track mb-3" aria-hidden="true">
            <div class="bar-fill" style="width:${pct}%;"></div>
          </div>

          <h2 style="font-size:1.3rem; margin-bottom:14px;">${window.VF.escapeHtml(q.question)}</h2>

          ${
            session.showHint && !answered
              ? `
            <div style="padding:11px 14px; border-radius:var(--radius-sm); background:var(--color-warning-bg); color:var(--color-warning); border:1px solid var(--color-warning); margin-bottom:14px; font-size:0.9rem;">
              <strong>${window.VF.icon('bulb')} Gợi ý tư duy:</strong> ${window.VF.escapeHtml(q.hint || 'Hãy liên hệ trực tiếp diễn biến tâm lý nhân vật trong văn bản.')}
            </div>
          `
              : ''
          }

          <div role="radiogroup" aria-label="Các phương án trả lời">
            ${(q.options || [])
              .map((opt, i) => {
                const letter = ['A', 'B', 'C', 'D'][i] || String(i + 1);
                let cls = 'quiz-option';
                let suffix = '';
                if (answered) {
                  if (i === Number(q.correctIndex)) {
                    cls += ' is-correct';
                    suffix = ' · ✓ Đáp án đúng';
                  } else if (i === session.selectedOption) {
                    cls += ' is-wrong';
                    suffix = ' · ✕ Bạn đã chọn';
                  }
                }
                return `
                  <button type="button" class="${cls}" data-opt-idx="${i}" ${answered ? 'disabled' : ''}>
                    <strong>${letter}.</strong> ${window.VF.escapeHtml(opt)}${suffix}
                  </button>
                `;
              })
              .join('')}
          </div>

          ${
            answered
              ? `
            <div class="mt-2" role="status" style="padding:14px 16px; border-radius:var(--radius-md); background:var(--bg-subtle); border-left:4px solid ${session.selectedOption === Number(q.correctIndex) ? 'var(--color-success)' : 'var(--color-danger)'};">
              <strong>
                ${session.selectedOption === Number(q.correctIndex) ? '✓ Chính xác! Liên hệ phân tích tác phẩm:' : '✕ Chưa chính xác — Giải thích & Liên hệ tác phẩm:'}
              </strong>
              <p class="text-sm" style="margin:6px 0 0;">${window.VF.escapeHtml(q.explanation)}</p>
            </div>
            <div class="flex-between mt-3">
              <a class="text-sm" href="${window.VF.url('student-work-view.html')}?workId=${q.workId}">${window.VF.icon('book')} Mở lại tác phẩm &amp; Bản đồ SVG</a>
              <button type="button" id="btnNextQuestion" class="btn btn--primary">
                ${isLast ? 'Hoàn thành & Lưu kết quả Quiz →' : 'Câu tiếp theo →'}
              </button>
            </div>
          `
              : ''
          }
        </div>
      `;

      const hintBtn = document.getElementById('btnToggleHint');
      if (hintBtn) {
        hintBtn.addEventListener('click', () => {
          session.showHint = !session.showHint;
          renderQuestion();
        });
      }

      stageHost.querySelectorAll('[data-opt-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (session.selectedOption !== null) return;
          const picked = Number(btn.dataset.optIdx);
          session.selectedOption = picked;
          session.answers.push({
            questionId: q.id,
            selectedIndex: picked,
            isCorrect: picked === Number(q.correctIndex),
          });
          renderQuestion();
        });
      });

      const nextBtn = document.getElementById('btnNextQuestion');
      if (nextBtn) {
        nextBtn.addEventListener('click', async () => {
          if (isLast) {
            await finishQuiz();
          } else {
            session.idx += 1;
            session.showHint = false;
            session.selectedOption = null;
            renderQuestion();
          }
        });
      }
    }

    async function finishQuiz() {
      const score = session.answers.filter((a) => a.isCorrect).length;
      const total = session.questions.length;
      const pct = total ? Math.round((score / total) * 100) : 0;
      const durationSec = Math.max(1, Math.round((Date.now() - session.startedAt) / 1000));

      try {
        await window.VF.api.create('quizResults', {
          studentId: Number(user.id),
          workId: session.workId,
          score,
          total,
          answers: session.answers,
          durationSec,
          status: 'completed',
        });
        window.VF.toast(`Đã lưu kết quả Quiz: ${score}/${total} câu đúng (${pct}%)!`, 'success');
        if (window.VFToolkit && session.workId) {
          const wObj = works.find((w) => Number(w.id) === Number(session.workId));
          window.VFToolkit.markWorkStep(session.workId, 'quiz', true, {
            title: wObj ? wObj.title : '',
            author: wObj ? wObj.author : '',
          });
          const spHost = document.getElementById('quizStudyPathHost');
          if (spHost && wObj && !session.isCombined) {
            window.VFToolkit.renderWorkStudyPath(spHost, wObj, {
              activeStep: 'quiz',
              isStudent: true,
            });
          }
        }
      } catch (err) {
        window.VF.toast(err.message || 'Không thể lưu lịch sử Quiz.', 'error');
      }

      const freshRes = await window.VF.api.getAll('quizResults', { ignoreDemoState: true, delay: 0 });
      myHistory = freshRes
        .filter((r) => Number(r.studentId) === Number(user.id))
        .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
      renderHistory();

      stageHost.innerHTML = `
        <div class="card card--heritage">
          <div class="flex-between mb-2">
            <span class="badge ${pct >= 70 ? 'badge--success' : 'badge--warning'}">Hoàn thành lượt ôn tập</span>
            <span class="text-sm text-muted">Thời gian: <strong>${durationSec} giây</strong></span>
          </div>
          <h2 style="font-size:1.6rem; margin-bottom:8px;">
            Kết quả của bạn: <span style="color:var(--color-primary);">${score} / ${total} câu đúng (${pct}%)</span>
          </h2>
          <p class="text-muted mb-3">
            ${
              pct >= 80
                ? 'Xuất sắc! Bạn đã nắm rất vững hệ thống chi tiết nghệ thuật và tư tưởng của tác phẩm. Sẵn sàng lập dàn ý và viết bài nghị luận!'
                : 'Hãy xem lại phần giải thích từng câu bên dưới và mở lại Bản đồ SVG để ghi nhớ sâu các chi tiết đắt giá.'
            }
          </p>

          <div class="mb-3">
            ${session.questions
              .map((q, i) => {
                const ans = session.answers[i];
                const ok = ans && ans.isCorrect;
                return `
                  <div class="outline-item" style="border-left-color:${ok ? 'var(--color-success)' : 'var(--color-danger)'};">
                    <div class="flex-between mb-2">
                      <strong>Câu ${i + 1}: ${window.VF.escapeHtml(q.question)}</strong>
                      <span class="badge ${ok ? 'badge--success' : 'badge--danger'}">${ok ? '✓ Đúng' : '✕ Cần ôn lại'}</span>
                    </div>
                    <p class="text-sm text-muted" style="margin:0;"><strong>Giải thích:</strong> ${window.VF.escapeHtml(q.explanation)}</p>
                  </div>
                `;
              })
              .join('')}
          </div>

          <div class="flex-gap">
            <button type="button" id="btnRetryQuiz" class="btn btn--primary">↻ Làm lại lượt mới</button>
            <a class="btn btn--secondary" href="${window.VF.url('student-outline.html')}?workId=${session.workId}">${window.VF.icon('list')} Chuyển sang Lập dàn ý</a>
            <a class="btn" href="${window.VF.url('student-work-view.html')}?workId=${session.workId}">${window.VF.icon('map')} Xem lại Bản đồ SVG</a>
          </div>
        </div>
      `;

      document.getElementById('btnRetryQuiz').addEventListener('click', startQuiz);
    }

    function renderHistory() {
      const workMap = new Map(works.map((w) => [Number(w.id), w]));
      if (!myHistory.length) {
        historyHost.innerHTML = '<p class="text-sm text-muted" style="margin:0;">Chưa có lịch sử làm Quiz.</p>';
        return;
      }

      historyHost.innerHTML = `
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Lượt</th>
                <th>Tác phẩm</th>
                <th>Điểm số</th>
                <th>Thời gian</th>
                <th>Ngày hoàn thành</th>
              </tr>
            </thead>
            <tbody>
              ${myHistory
                .slice(0, 8)
                .map((r, i) => {
                  const w = workMap.get(Number(r.workId));
                  const pct = r.total ? Math.round((r.score / r.total) * 100) : 0;
                  return `
                    <tr>
                      <td>#${myHistory.length - i}</td>
                      <td><strong>${window.VF.escapeHtml(w ? w.title : 'Tổng hợp THPT')}</strong></td>
                      <td><span class="badge ${pct >= 70 ? 'badge--success' : 'badge--warning'}">${r.score}/${r.total} (${pct}%)</span></td>
                      <td>${r.durationSec || 0}s</td>
                      <td>${window.VF.formatDate(r.createdAt)}</td>
                    </tr>
                  `;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    startBtn.addEventListener('click', startQuiz);
    workSel.addEventListener('change', startQuiz);

    await loadAll();
  });
})(window, document);
