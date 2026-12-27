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
        b.setAttribute('tabindex', on ? '0' : '-1');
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
    let shuffleEnabled = false;
    let reviewFilter = 'all'; // 'all' | 'wrong'

    let session = null; // { workId, questions, idx, answers, startedAt, showHint, selectedOption, finished, retryOnlyWrong }

    /** Phân loại câu hỏi Quiz theo 7 nhóm kiến thức Ngữ văn THPT (V3.0) */
    function classifyQuizQuestion(q) {
      const cats = (window.VFToolkit && window.VFToolkit.QUIZ_CATEGORIES) || {};
      if (q && q.category && cats[q.category]) return q.category;
      const text = `${(q && q.question) || ''} ${(q && q.explanation) || ''} ${(q && q.hint) || ''}`.toLowerCase();
      if (/(tác giả|hoàn cảnh|năm sáng tác|ra đời|xuất xứ|tập thơ|phong cách sáng tác)/.test(text)) return 'author_context';
      if (/(biện pháp|tu từ|ẩn dụ|điệp ngữ|điệp từ|tương phản|giọng điệu|bút pháp|ngôi kể|điểm nhìn|nghệ thuật|biểu tượng|kết cấu|thủ pháp|nhịp thơ)/.test(text)) return 'techniques';
      if (/(chủ đề|giá trị nhân đạo|giá trị hiện thực|thông điệp|tư tưởng|ý nghĩa sâu xa|khát vọng sống|phẩm giá)/.test(text)) return 'theme';
      if (/(so sánh|nhận định|bình luận|quan niệm|nghệ thuật và cuộc đời|bài học|liên hệ)/.test(text)) return 'interpretation';
      if (/(diễn biến|sự kiện|bước ngoặt|cao trào|chi tiết|đêm tình|cắt dây|bát cháo|lò gạch|bữa cơm|kết thúc|mở đầu)/.test(text)) return 'event';
      if (/(nhân vật|tâm lý|tâm trạng|tính cách|mị|a phủ|chí phèo|thị nở|tràng|bà cụ tứ|huấn cao|quản ngục|phùng|trương ba|thúy kiều)/.test(text)) return 'character';
      return 'comprehension';
    }

    function getCategoryMeta(catKey) {
      const cats = (window.VFToolkit && window.VFToolkit.QUIZ_CATEGORIES) || {};
      return cats[catKey] || { key: 'comprehension', label: 'Đọc hiểu nội dung', reviewTab: 'read', actionLabel: 'Đọc lại văn bản và ghi chú chi tiết' };
    }

    function shuffleArray(arr) {
      const copy = arr.slice();
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = copy[i];
        copy[i] = copy[j];
        copy[j] = tmp;
      }
      return copy;
    }

    async function loadAll() {
      window.VF.renderLoading(stageHost, 'Đang nạp ngân hàng câu hỏi Quiz Ngữ văn...');
      try {
        const [workList, qList, resList, stOutlines, subs, tasks] = await Promise.all([
          window.VF.api.getAll('works', { delay: 60 }),
          window.VF.api.getAll('quizQuestions', { delay: 70 }),
          window.VF.api.getAll('quizResults', { delay: 60 }),
          window.VF.api.getAll('studentOutlines', { ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('essaySubmissions', { ignoreDemoState: true, delay: 0 }),
          window.VF.api.getAll('writingTasks', { ignoreDemoState: true, delay: 0 }),
        ]);

        works = workList;
        allQuestions = qList.filter((q) => q.status === 'active');
        myHistory = resList
          .filter((r) => Number(r.studentId) === Number(user.id))
          .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

        if (window.VFToolkit && typeof window.VFToolkit.syncDerivedProgress === 'function') {
          window.VFToolkit.syncDerivedProgress({
            outlines: stOutlines.filter((o) => Number(o.studentId) === Number(user.id)),
            quizResults: myHistory,
            submissions: subs.filter((s) => Number(s.studentId) === Number(user.id)),
            tasks,
          });
        }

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

        if (paramWork !== 'all' && workSel.value === 'all') {
          const requested = works.find(w => String(w.id) === paramWork);
          const label = requested ? requested.title + ' · Chưa có câu hỏi' : 'Không tìm thấy tác phẩm';
          workSel.add(new Option(label, '', true, true), 0);
          workSel.options[0].disabled = true;
          startBtn.disabled = true;
          window.VF.renderEmpty(stageHost, label,
            'Bạn có thể chọn tác phẩm khác. Quiz tổng hợp không được tính vào bước 4 của tác phẩm này.',
            'Làm quiz tổng hợp', () => { workSel.value = 'all'; startQuiz(); });
        } else {
          startQuiz();
        }
        renderHistory();
        if (flashSec && window.VFToolkit) {
          window.VFToolkit.renderFlashcardsDeck(flashSec, works, paramWork);
        }
      } catch (err) {
        window.VF.renderError(stageHost, err.message, loadAll);
        historyHost.innerHTML = '';
      }
    }

    function startQuiz(customPool = null) {
      const selected = workSel.value;
      if (!selected) return;
      startBtn.disabled = false;
      const url = new URL(location.href);
      url.searchParams.set('workId', selected);
      try { history.replaceState(null, '', url); } catch (_) {}
      let pool = Array.isArray(customPool) && customPool.length
        ? customPool.slice()
        : selected === 'all'
          ? allQuestions.slice()
          : allQuestions.filter((q) => String(q.workId) === String(selected));

      if (shuffleEnabled && pool.length > 1) {
        pool = shuffleArray(pool);
      }

      if (!pool.length) {
        window.VF.renderEmpty(stageHost, 'Không có câu hỏi cho tác phẩm này', 'Chọn tác phẩm khác hoặc chế độ Tổng hợp.');
        return;
      }

      reviewFilter = 'all';
      const isCombinedMode = selected === 'all';
      session = {
        scope: isCombinedMode ? 'combined' : 'work',
        workId: isCombinedMode ? null : Number(selected),
        isCombined: isCombinedMode,
        retryOnlyWrong: Array.isArray(customPool) && customPool.length > 0,
        questions: pool,
        idx: 0,
        answers: [],
        startedAt: Date.now(),
        showHint: false,
        selectedOption: null,
        finished: false,
        savingResult: false,
        savedResultId: null,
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
      const qCatKey = classifyQuizQuestion(q);
      const qCatMeta = getCategoryMeta(qCatKey);
      const total = session.questions.length;
      const work = works.find((w) => Number(w.id) === Number(q.workId));
      const pct = Math.round(((session.idx + (session.selectedOption !== null ? 1 : 0)) / total) * 100);
      const answered = session.selectedOption !== null;
      const isLast = session.idx === total - 1;
      const correctSoFar = session.answers.filter((a) => a.isCorrect).length;
      const letters = ['A', 'B', 'C', 'D'];
      let liveMsg = '';
      if (answered) {
        const pickedLetter = letters[session.selectedOption] || String(session.selectedOption + 1);
        const rightIdx = Number(q.correctIndex);
        const rightLetter = letters[rightIdx] || String(rightIdx + 1);
        const rightText = (q.options || [])[rightIdx] || '';
        liveMsg =
          session.selectedOption === rightIdx
            ? `Đã chọn phương án ${pickedLetter}. Chính xác! ${q.explanation || ''}`
            : `Đã chọn phương án ${pickedLetter}. Chưa chính xác. Đáp án đúng là phương án ${rightLetter}: ${rightText}.`;
      }

      const stepDotsHtml =
        total <= 14
          ? `<div class="quiz-step-dots" aria-hidden="true">${session.questions
              .map((_, i) => {
                const a = session.answers[i];
                const cls = a ? (a.isCorrect ? 'is-ok' : 'is-bad') : i === session.idx ? 'is-current' : '';
                return `<span class="quiz-step-dot ${cls}"></span>`;
              })
              .join('')}</div>`
          : '';

      stageHost.innerHTML = `
        <div class="card card--heritage">
          <div id="quizLiveAnnouncement" class="sr-only" role="status" aria-live="polite" aria-atomic="true">${window.VF.escapeHtml(liveMsg)}</div>
          <div class="flex-between mb-2">
            <div class="flex-gap">
              <span class="badge badge--primary">Câu ${session.idx + 1} / ${total}</span>
              <span class="badge badge--neutral">${window.VF.escapeHtml(work ? work.title : 'Ngữ văn THPT')}</span>
              <span class="badge badge--neutral">${window.VF.escapeHtml(qCatMeta.label)}</span>
              ${session.retryOnlyWrong ? '<span class="badge badge--warning">Ôn tập câu làm sai</span>' : ''}
              <span class="badge badge--success">Đúng: ${correctSoFar}/${session.answers.length}</span>
            </div>
            <div class="flex-gap">
              <button type="button" id="btnQuizShuffle" class="btn btn--sm ${shuffleEnabled ? 'btn--secondary' : ''}" aria-pressed="${shuffleEnabled}" title="Trộn thứ tự câu hỏi cho lượt mới">
                ${window.VF.icon('shuffle')} ${shuffleEnabled ? 'Đang trộn đề' : 'Trộn câu hỏi'}
              </button>
              <button type="button" id="btnToggleHint" class="btn btn--sm" aria-expanded="${session.showHint}" ${answered ? 'disabled' : ''}>
                ${session.showHint ? 'Ẩn gợi ý' : `${window.VF.icon('bulb')} Gợi ý (H)`}
              </button>
            </div>
          </div>

          <div class="bar-track mb-2" role="progressbar" aria-label="Tiến độ hoàn thành lượt Quiz" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
            <div class="bar-fill" style="width:${pct}%;"></div>
          </div>
          ${stepDotsHtml}

          <h2 id="quizQuestionHeading" style="font-size:1.3rem; margin-bottom:14px;">${window.VF.escapeHtml(q.question)}</h2>

          ${
            session.showHint && !answered
              ? `
            <div role="note" style="padding:11px 14px; border-radius:var(--radius-sm); background:var(--color-warning-bg); color:var(--color-warning); border:1px solid var(--color-warning); margin-bottom:14px; font-size:0.9rem;">
              <strong>${window.VF.icon('bulb')} Gợi ý tư duy:</strong> ${window.VF.escapeHtml(q.hint || 'Hãy liên hệ trực tiếp diễn biến tâm lý nhân vật trong văn bản.')}
            </div>
          `
              : ''
          }

          <div role="group" aria-labelledby="quizQuestionHeading">
            ${(q.options || [])
              .map((opt, i) => {
                const letter = letters[i] || String(i + 1);
                const isPicked = answered && i === session.selectedOption;
                let cls = 'quiz-option';
                let suffix = '';
                if (answered) {
                  if (i === Number(q.correctIndex)) {
                    cls += ' is-correct';
                    suffix = ' · ✓ Đáp án đúng';
                  } else if (isPicked) {
                    cls += ' is-wrong';
                    suffix = ' · ✕ Bạn đã chọn';
                  }
                }
                return `
                  <button type="button" class="${cls}" data-opt-idx="${i}" aria-pressed="${isPicked}" ${answered ? 'disabled' : ''}>
                    <strong>${letter}.</strong> ${window.VF.escapeHtml(opt)}${suffix}
                  </button>
                `;
              })
              .join('')}
          </div>

          ${
            answered
              ? `
            <div id="quizFeedbackBox" class="mt-2" role="region" aria-label="Giải thích đáp án" style="padding:14px 16px; border-radius:var(--radius-md); background:var(--bg-subtle); border-left:4px solid ${session.selectedOption === Number(q.correctIndex) ? 'var(--color-success)' : 'var(--color-danger)'};">
              <strong>
                ${session.selectedOption === Number(q.correctIndex) ? '✓ Chính xác! Liên hệ phân tích tác phẩm:' : '✕ Chưa chính xác — Giải thích & Liên hệ tác phẩm:'}
              </strong>
              <p class="text-sm" style="margin:6px 0 0;">${window.VF.escapeHtml(q.explanation)}</p>
            </div>
            <div class="flex-between mt-3">
              <a class="text-sm" href="${window.VF.url('student-work-view.html')}?workId=${q.workId}">${window.VF.icon('book')} Mở lại tác phẩm &amp; Bản đồ SVG</a>
              <button type="button" id="btnNextQuestion" class="btn btn--primary">
                ${isLast ? 'Hoàn thành & Lưu kết quả Quiz →' : 'Câu tiếp theo (Enter) →'}
              </button>
            </div>
          `
              : '<p class="text-sm text-muted mt-2" style="margin-bottom:0;">Phím tắt: nhấn <strong>A–D</strong> (hoặc <strong>1–4</strong>) để chọn đáp án · <strong>H</strong> để mở gợi ý.</p>'
          }
        </div>
      `;

      const shuffleBtn = document.getElementById('btnQuizShuffle');
      if (shuffleBtn) {
        shuffleBtn.addEventListener('click', () => {
          shuffleEnabled = !shuffleEnabled;
          window.VF.toast(shuffleEnabled ? 'Đã bật chế độ trộn ngẫu nhiên câu hỏi!' : 'Đã quay về thứ tự chuẩn theo bài.', 'info');
          startQuiz();
        });
      }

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
            workId: Number(q.workId) || null,
            category: qCatKey,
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
            if (session.finished || session.savingResult) return;
            await finishQuiz(nextBtn);
          } else {
            session.idx += 1;
            session.showHint = false;
            session.selectedOption = null;
            renderQuestion();
          }
        });
      }
    }

    async function finishQuiz(triggerBtn = null) {
      if (session.finished && session.savedResultId) return;
      session.finished = true;
      const score = session.answers.filter((a) => a.isCorrect).length;
      const total = session.questions.length;
      const pct = total ? Math.round((score / total) * 100) : 0;
      const durationSec = Math.max(1, Math.round((Date.now() - session.startedAt) / 1000));
      const wrongQuestions = session.questions.filter((_, i) => session.answers[i] && !session.answers[i].isCorrect);
      const categoryBreakdown = {};
      session.questions.forEach((qItem, idx) => {
        const ans = session.answers[idx];
        const ck = (ans && ans.category) || classifyQuizQuestion(qItem);
        if (!categoryBreakdown[ck]) categoryBreakdown[ck] = { correct: 0, total: 0 };
        categoryBreakdown[ck].total += 1;
        if (ans && ans.isCorrect) categoryBreakdown[ck].correct += 1;
      });
      const weakCategories = Object.entries(categoryBreakdown)
        .filter(([, stat]) => stat.correct < stat.total)
        .sort((a, b) => a[1].correct / a[1].total - b[1].correct / b[1].total)
        .map(([ck]) => ck);
      const masteryLabel = session.questions.length === 1 ? 'Kết quả của 1 câu hỏi' : pct >= 85 ? 'Vững kiến thức' : pct >= 65 ? 'Khá — nên rà thêm điểm yếu' : 'Cần ôn củng cố thêm';
      let saveErrorMsg = '';
      let savedResult = Boolean(session.savedResultId);

      async function persistQuizResult() {
        // Chống lưu trùng lặp kết quả nếu người dùng bấm nhiều lần hoặc gọi lại sau khi đã lưu thành công
        if (session.savedResultId || session.savingResult) return;
        session.savingResult = true;
        try {
          const questionWorkIds = Array.from(
            new Set(session.questions.map((item) => Number(item.workId)).filter((id) => Number.isFinite(id) && id > 0))
          );
          const created = await window.VF.api.create('quizResults', {
            studentId: Number(user.id),
            scope: session.isCombined ? 'combined' : 'work',
            workId: session.isCombined ? null : Number(session.workId),
            questionWorkIds,
            score,
            total,
            answers: session.answers,
            categoryBreakdown,
            weakCategories,
            durationSec,
            status: 'completed',
          });
          session.savedResultId = created && created.id ? created.id : Date.now();
          savedResult = true;
          saveErrorMsg = '';
          window.VF.toast(`Đã lưu kết quả Quiz: ${score}/${total} câu đúng (${pct}%)!`, 'success');
          if (window.VFToolkit && !session.isCombined && session.workId) {
            const wObj = works.find((w) => Number(w.id) === Number(session.workId));
            window.VFToolkit.saveQuizWorkSummary(
              session.workId,
              {
                attemptId: session.savedResultId,
                score,
                total,
                pct,
                weakCategories,
                categoryBreakdown,
              },
              {
                title: wObj ? wObj.title : '',
                author: wObj ? wObj.author : '',
              }
            );
            const spHost = document.getElementById('quizStudyPathHost');
            if (spHost && wObj) {
              window.VFToolkit.renderWorkStudyPath(spHost, wObj, {
                activeStep: 'quiz',
                isStudent: true,
              });
            }
          } else if (window.VFToolkit) {
            // Chế độ tổng hợp vẫn ghi nhận chuỗi ngày ôn tập nhưng KHÔNG đánh dấu hoàn thành riêng lẻ cho tác phẩm nào
            window.VFToolkit.touchStreak();
          }
          try {
            const freshRes = await window.VF.api.getAll('quizResults', { ignoreDemoState: true, delay: 0 });
            myHistory = freshRes
              .filter((r) => Number(r.studentId) === Number(user.id))
              .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
            renderHistory();
          } catch (_) {}
        } finally {
          session.savingResult = false;
        }
      }

      try {
        if (triggerBtn) triggerBtn.disabled = true;
        await persistQuizResult();
      } catch (err) {
        saveErrorMsg = (err && err.message) || 'Không thể lưu lịch sử Quiz vào bộ nhớ dữ liệu.';
        window.VF.toast(saveErrorMsg, 'error');
      }

      function renderSummary() {
        const items = session.questions
          .map((q, i) => ({ q, i, ans: session.answers[i] }))
          .filter((row) => reviewFilter === 'all' || (row.ans && !row.ans.isCorrect));

        stageHost.innerHTML = `
          <div class="card card--heritage">
            ${
              saveErrorMsg
                ? `
              <div class="vf-inline-alert vf-inline-alert--error flex-between" role="alert">
                <span><strong>Chưa lưu được kết quả Quiz:</strong> ${window.VF.escapeHtml(saveErrorMsg)}</span>
                <button type="button" id="btnRetrySaveQuiz" class="btn btn--danger btn--sm">↻ Thử lưu lại kết quả</button>
              </div>
            `
                : ''
            }
            <div class="flex-between mb-2">
              <div class="flex-gap">
                <span class="badge ${pct >= 70 ? 'badge--success' : 'badge--warning'}">Hoàn thành lượt Quiz${savedResult ? ' · Đã lưu' : ''}</span>
                <span class="badge badge--primary">Lượt này · ${window.VF.escapeHtml(masteryLabel)}</span>
                ${session.isCombined ? '<span class="badge badge--neutral">Chế độ Tổng hợp (không tính riêng từng tác phẩm)</span>' : '<span class="badge badge--success">✓ Hoàn thành Bước 4</span>'}
              </div>
              <span class="text-sm text-muted">Thời gian: <strong>${durationSec} giây</strong></span>
            </div>
            <h2 style="font-size:1.6rem; margin-bottom:8px;">
              Kết quả của bạn: <span style="color:var(--color-primary);">${score} / ${total} câu đúng (${pct}%)</span>
            </h2>
            <p class="text-muted mb-3">
              ${
                pct >= 80
                  ? 'Xuất sắc! Bạn đã nắm rất vững hệ thống chi tiết nghệ thuật và tư tưởng của tác phẩm. Sẵn sàng lập dàn ý và viết bài nghị luận!'
                  : 'Lượt làm bài đã được ghi nhận hoàn thành. Hãy xem gợi ý ôn tập cá nhân hóa bên dưới để củng cố các mảng còn yếu trước khi lập dàn ý.'
              }
            </p>

            ${
              weakCategories.length
                ? `
              <div class="outline-item mb-3" style="border-left-color:var(--color-warning); background:var(--color-warning-bg);" role="region" aria-label="Gợi ý ôn tập cá nhân hóa sau Quiz">
                <strong style="display:block; margin-bottom:8px; color:var(--color-warning);">${window.VF.icon('bulb')} Gợi ý ôn tập cá nhân hóa theo các câu còn nhầm:</strong>
                <div style="display:grid; gap:8px;">
                  ${weakCategories
                    .map((ck) => {
                      const cm = getCategoryMeta(ck);
                      const stat = categoryBreakdown[ck] || { correct: 0, total: 1 };
                      const targetWid = !session.isCombined && session.workId ? session.workId : (wrongQuestions[0] && wrongQuestions[0].workId) || 1;
                      return `
                        <div class="flex-between" style="flex-wrap:wrap; gap:8px; padding:8px 10px; border-radius:var(--radius-sm); background:var(--bg-surface); border:1px solid var(--border-color);">
                          <div class="text-sm">
                            <strong>Nên ôn thêm · ${window.VF.escapeHtml(cm.label)}</strong> (${stat.correct}/${stat.total} đúng)
                            <div class="text-muted">↳ Đề xuất: ${window.VF.escapeHtml(cm.actionLabel)}</div>
                          </div>
                          <a class="btn btn--sm" href="${window.VF.url('student-work-view.html')}?workId=${targetWid}&amp;tab=${cm.reviewTab}">Ôn lại phần này →</a>
                        </div>
                      `;
                    })
                    .join('')}
                </div>
              </div>
            `
                : `
              <div class="outline-item mb-3" style="border-left-color:var(--color-success); background:var(--color-success-bg);">
                <strong style="color:var(--color-success);">✓ Bạn trả lời đúng toàn bộ các nhóm kiến thức trong lượt này!</strong>
                <div class="text-sm text-muted mt-1">Tiếp tục chuyển sang Bước 5 (Lập dàn ý) để chuyển hóa kiến thức thành luận điểm nghị luận.</div>
              </div>
            `
            }

            <div class="flex-between mb-2">
              <div class="flex-gap" role="group" aria-label="Lọc danh sách xem lại đáp án">
                <button type="button" class="chip-btn ${reviewFilter === 'all' ? 'is-active' : ''}" data-rev-filter="all">Tất cả (${total})</button>
                <button type="button" class="chip-btn ${reviewFilter === 'wrong' ? 'is-active' : ''}" data-rev-filter="wrong">Chỉ câu sai (${wrongQuestions.length})</button>
              </div>
              ${
                wrongQuestions.length
                  ? `<button type="button" id="btnRetryWrongQuiz" class="btn btn--secondary btn--sm">↻ Ôn lại ${wrongQuestions.length} câu làm sai</button>`
                  : ''
              }
            </div>

            <div class="mb-3">
              ${
                items.length
                  ? items
                      .map(({ q, i, ans }) => {
                        const ok = ans && ans.isCorrect;
                        const pickedTxt = ans && q.options ? q.options[ans.selectedIndex] : '';
                        const rightTxt = q.options ? q.options[Number(q.correctIndex)] : '';
                        return `
                          <div class="outline-item" style="border-left-color:${ok ? 'var(--color-success)' : 'var(--color-danger)'};">
                            <div class="flex-between mb-2">
                              <strong>Câu ${i + 1}: ${window.VF.escapeHtml(q.question)}</strong>
                              <div class="flex-gap">
                                ${
                                  session.isCombined && q.workId
                                    ? `<a class="badge badge--neutral" href="${window.VF.url('student-work-view.html')}?workId=${q.workId}">${window.VF.escapeHtml((works.find((w) => Number(w.id) === Number(q.workId)) || {}).title || 'Tác phẩm #' + q.workId)}</a>`
                                    : ''
                                }
                                <span class="badge ${ok ? 'badge--success' : 'badge--danger'}">${ok ? '✓ Đúng' : '✕ Cần ôn lại'}</span>
                              </div>
                            </div>
                            ${
                              !ok
                                ? `<p class="text-sm" style="margin:0 0 6px;">Bạn chọn: <span style="color:var(--color-danger);">${window.VF.escapeHtml(pickedTxt)}</span> · Đáp án đúng: <strong style="color:var(--color-success);">${window.VF.escapeHtml(rightTxt)}</strong></p>`
                                : ''
                            }
                            <p class="text-sm text-muted" style="margin:0;"><strong>Giải thích:</strong> ${window.VF.escapeHtml(q.explanation)}</p>
                          </div>
                        `;
                      })
                      .join('')
                  : '<p class="text-sm text-muted">Tuyệt vời — bạn không có câu trả lời sai nào trong lượt này!</p>'
              }
            </div>

            <div class="flex-gap">
              <button type="button" id="btnRetryQuiz" class="btn btn--primary">↻ Làm lại lượt mới</button>
              <a class="btn btn--secondary" href="${window.VF.url('student-outline.html')}${!session.isCombined && session.workId ? `?workId=${session.workId}` : ''}">${window.VF.icon('list')} Chuyển sang Lập dàn ý</a>
              <a class="btn" href="${window.VF.url('student-work-view.html')}${!session.isCombined && session.workId ? `?workId=${session.workId}` : ''}">${window.VF.icon('map')} Xem lại Bản đồ SVG</a>
            </div>
          </div>
        `;

        stageHost.querySelectorAll('[data-rev-filter]').forEach((b) => {
          b.addEventListener('click', () => {
            reviewFilter = b.dataset.revFilter;
            renderSummary();
          });
        });

        const retrySaveBtn = document.getElementById('btnRetrySaveQuiz');
        if (retrySaveBtn) {
          retrySaveBtn.addEventListener('click', () => {
            window.VF.withSubmitGuard(
              retrySaveBtn,
              async () => {
                await persistQuizResult();
                renderSummary();
              },
              { loadingText: 'Đang lưu...' }
            );
          });
        }

        const retryWrongBtn = document.getElementById('btnRetryWrongQuiz');
        if (retryWrongBtn) {
          retryWrongBtn.addEventListener('click', () => startQuiz(wrongQuestions));
        }

        document.getElementById('btnRetryQuiz').addEventListener('click', () => startQuiz());
      }

      renderSummary();
    }

    function renderHistory() {
      const workMap = new Map(works.map((w) => [Number(w.id), w]));
      if (!myHistory.length) {
        historyHost.innerHTML = '<p class="text-sm text-muted" style="margin:0;">Chưa có lịch sử làm Quiz.</p>';
        return;
      }

      // Phân biệt rõ: tổng số lượt đã làm (attempts), điểm trung bình và điểm cao nhất (best score)
      const pcts = myHistory.map((r) => (r.total ? Math.round((r.score / r.total) * 100) : 0));
      const bestPct = pcts.length ? Math.max(...pcts) : 0;
      const avgPct = pcts.length ? Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length) : 0;
      const bestByScope = new Map();
      myHistory.forEach((r) => {
        const key = r.scope === 'combined' || !r.workId ? 'combined' : `work:${Number(r.workId)}`;
        const p = r.total ? Math.round((r.score / r.total) * 100) : 0;
        if (!bestByScope.has(key) || p > bestByScope.get(key)) bestByScope.set(key, p);
      });

      historyHost.innerHTML = `
        <div class="flex-gap mb-2 text-sm">
          <span class="badge badge--neutral">Tổng số lượt đã làm: <strong>${myHistory.length}</strong></span>
          <span class="badge badge--primary">Điểm TB: <strong>${avgPct}%</strong></span>
          <span class="badge badge--success">Điểm cao nhất: <strong>${bestPct}%</strong></span>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Lượt</th>
                <th>Phạm vi ôn tập</th>
                <th>Điểm lượt này</th>
                <th>Cao nhất phạm vi</th>
                <th>Thời gian</th>
                <th>Ngày hoàn thành</th>
              </tr>
            </thead>
            <tbody>
              ${myHistory
                .slice(0, 8)
                .map((r, i) => {
                  const isCombinedRow = r.scope === 'combined' || !r.workId;
                  const scopeKey = isCombinedRow ? 'combined' : `work:${Number(r.workId)}`;
                  const w = !isCombinedRow ? workMap.get(Number(r.workId)) : null;
                  const pct = r.total ? Math.round((r.score / r.total) * 100) : 0;
                  const scopeBest = bestByScope.get(scopeKey) ?? pct;
                  return `
                    <tr>
                      <td>#${myHistory.length - i}</td>
                      <td>
                        <strong>${window.VF.escapeHtml(isCombinedRow ? 'Tổng hợp toàn bộ THPT' : w ? w.title : 'Tác phẩm #' + r.workId)}</strong>
                        ${isCombinedRow ? ' <span class="badge badge--neutral">Tổng hợp</span>' : ''}
                      </td>
                      <td><span class="badge ${pct >= 70 ? 'badge--success' : 'badge--warning'}">${r.score}/${r.total} (${pct}%)</span></td>
                      <td><strong>${scopeBest}%</strong></td>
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

    startBtn.addEventListener('click', () => startQuiz());
    workSel.addEventListener('change', () => startQuiz());

    // Phím tắt tiện dụng khi làm Quiz (A–D / 1–4 chọn đáp án, H xem gợi ý, Enter câu tiếp theo)
    // Bảo vệ chặt chẽ: không can thiệp khi người dùng đang gõ chữ, mở hộp thoại, dùng chatbot hoặc chọn nút khác
    document.addEventListener('keydown', (e) => {
      if (activeMode !== 'quiz' || !session || session.finished) return;
      if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
      const activeEl = document.activeElement;
      if (activeEl) {
        if (/INPUT|TEXTAREA|SELECT/.test(activeEl.tagName)) return;
        if (activeEl.isContentEditable) return;
        if (activeEl.closest && activeEl.closest('.vf-chat-panel, dialog[open], [role="tablist"]')) return;
      }
      if (document.querySelector('dialog[open]')) return;

      const key = e.key.toLowerCase();
      if (session.selectedOption === null) {
        const idxMap = { '1': 0, '2': 1, '3': 2, '4': 3, a: 0, b: 1, c: 2, d: 3 };
        if (Object.prototype.hasOwnProperty.call(idxMap, key)) {
          const btn = stageHost.querySelector(`[data-opt-idx="${idxMap[key]}"]`);
          if (btn && !btn.disabled) {
            e.preventDefault();
            btn.click();
          }
        } else if (key === 'h') {
          const hintBtn = document.getElementById('btnToggleHint');
          if (hintBtn && !hintBtn.disabled) {
            e.preventDefault();
            hintBtn.click();
          }
        }
      } else if (
        key === 'enter' &&
        !(activeEl && (activeEl.tagName === 'A' || (activeEl.tagName === 'BUTTON' && activeEl.id !== 'btnNextQuestion')))
      ) {
        const nextBtn = document.getElementById('btnNextQuestion');
        if (nextBtn) {
          e.preventDefault();
          nextBtn.click();
        }
      }
    });

    await loadAll();
  });
})(window, document);
