/* ==========================================================================
   MODULE MÀN HÌNH 08: QUIZ ÔN TẬP KÈM GỢI Ý PHÂN TÍCH TÁC PHẨM
   (js/modules/student-quiz.js) — ĐIỂM NHẤN TRUYỀN ĐẠT #3 (MỤC 11)
   Tệp HTML: pages/student-quiz.html | Vai trò: Học sinh | CRUD: C/R | SV1
   ========================================================================== */

(function () {
  'use strict';

  const quizHost = document.getElementById('quizHost');
  const historyHost = document.getElementById('quizHistoryHost');
  const workSelect = document.getElementById('quizWorkSelect');
  const timerBadge = document.getElementById('quizTimerBadge');
  const restartBtn = document.getElementById('restartQuizBtn');

  let currentUser = null;
  let works = [];
  let questions = [];
  let results = [];
  let answersMap = {}; // questionId -> selectedIndex
  let startTime = Date.now();
  let timerId = null;
  let savedThisRound = false;

  function startTimer() {
    clearInterval(timerId);
    startTime = Date.now();
    timerBadge.textContent = '⏱️ 00:00';
    timerId = setInterval(() => {
      const sec = Math.floor((Date.now() - startTime) / 1000);
      const mm = String(Math.floor(sec / 60)).padStart(2, '0');
      const ss = String(sec % 60).padStart(2, '0');
      timerBadge.textContent = `⏱️ ${mm}:${ss}`;
    }, 1000);
  }

  async function initQuizPage() {
    VF.renderLoading(quizHost, 'Đang tải ngân hàng câu hỏi đố nhanh...');
    try {
      const [wList, qList, rList] = await Promise.all([
        VanFlowAPI.getAll('works', { filters: { status: 'published' } }),
        VanFlowAPI.getAll('quizQuestions'),
        VanFlowAPI.getAll('quizResults', { filters: { studentId: currentUser.id }, ignoreDemoState: true }),
      ]);

      works = wList;
      questions = qList;
      results = rList;

      const params = new URLSearchParams(window.location.search);
      const reqWorkId = params.get('workId') || 'all';

      workSelect.innerHTML = [
        `<option value="all">Tất cả tác phẩm (${questions.length} câu)</option>`,
        ...works.map((w) => `<option value="${w.id}" ${String(w.id) === String(reqWorkId) ? 'selected' : ''}>${VF.escapeHtml(w.title)}</option>`),
      ].join('');

      resetQuizRound();
      renderHistory();
    } catch (err) {
      VF.renderError(quizHost, err.message, initQuizPage);
    }
  }

  function getActiveQuestions() {
    const wId = workSelect.value;
    return wId === 'all'
      ? questions
      : questions.filter((q) => String(q.workId) === String(wId));
  }

  function resetQuizRound() {
    answersMap = {};
    savedThisRound = false;
    startTimer();
    renderQuestions();
  }

  function renderQuestions() {
    const list = getActiveQuestions();
    if (!list.length) {
      clearInterval(timerId);
      VF.renderEmpty(
        quizHost,
        'Chưa có câu hỏi cho lựa chọn này',
        'Hãy chọn "Tất cả tác phẩm" hoặc một tác phẩm khác có sẵn câu hỏi.',
        'Ôn tất cả tác phẩm',
        () => {
          workSelect.value = 'all';
          resetQuizRound();
        }
      );
      return;
    }

    const workMap = Object.fromEntries(works.map((w) => [w.id, w.title]));
    const answeredCount = Object.keys(answersMap).length;
    const correctCount = list.filter((q) => answersMap[q.id] === q.correctIndex).length;

    quizHost.innerHTML = `
      <div class="card mb-2 flex-between">
        <span>Đã trả lời: <strong>${answeredCount} / ${list.length}</strong> câu · Đúng: <strong>${correctCount}</strong> câu</span>
        <button type="button" id="saveQuizResultBtn" class="btn btn--primary btn--sm" ${savedThisRound ? 'disabled' : ''}>
          ${savedThisRound ? '✓ Đã lưu kết quả lượt này' : '💾 Nộp & Lưu kết quả ôn tập'}
        </button>
      </div>
      <p id="quizWarnMsg" class="field-error mb-2" role="alert"></p>

      <div class="grid-2">
        ${list
          .map((q, idx) => {
            const picked = answersMap[q.id];
            const isAnswered = picked !== undefined;
            return `
              <article class="card">
                <div class="flex-between mb-2">
                  <span class="badge badge--neutral">Câu ${idx + 1}</span>
                  <span class="text-sm text-muted">${VF.escapeHtml(workMap[q.workId] || '')}</span>
                </div>
                <h3 class="card__title" style="font-size:1rem; margin-bottom:10px;">${VF.escapeHtml(q.question)}</h3>

                <div>
                  ${(q.options || [])
                    .map((opt, optIdx) => {
                      let cls = 'quiz-option';
                      if (isAnswered) {
                        if (optIdx === q.correctIndex) cls += ' is-correct';
                        else if (optIdx === picked) cls += ' is-wrong';
                      }
                      return `<button type="button" class="${cls}" data-qid="${q.id}" data-opt="${optIdx}" ${isAnswered ? 'disabled' : ''}>
                        ${String.fromCharCode(65 + optIdx)}. ${VF.escapeHtml(opt)}
                      </button>`;
                    })
                    .join('')}
                </div>

                <details class="text-sm text-muted mt-1">
                  <summary style="cursor:pointer;">💡 Xem gợi ý tư duy</summary>
                  <p style="margin:6px 0 0;">${VF.escapeHtml(q.hint || 'Hãy liên hệ tình huống truyện và chi tiết nghệ thuật tiêu biểu.')}</p>
                </details>

                ${
                  isAnswered
                    ? `<div class="mt-2 text-sm" style="padding:10px; border-radius:var(--radius-sm); background:var(--bg-subtle); border-left:3px solid ${picked === q.correctIndex ? 'var(--color-success)' : 'var(--color-danger)'};">
                        <strong>${picked === q.correctIndex ? '✅ Chính xác!' : '❌ Chưa đúng.'} Liên hệ tác phẩm:</strong>
                        ${VF.escapeHtml(q.explanation)}
                      </div>`
                    : ''
                }
              </article>
            `;
          })
          .join('')}
      </div>
    `;

    quizHost.querySelectorAll('[data-qid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        answersMap[Number(btn.dataset.qid)] = Number(btn.dataset.opt);
        renderQuestions();
      });
    });

    const saveBtn = document.getElementById('saveQuizResultBtn');
    const warnMsg = document.getElementById('quizWarnMsg');
    if (saveBtn) {
      saveBtn.addEventListener('click', async () => {
        if (Object.keys(answersMap).length < list.length) {
          warnMsg.textContent = `Em mới trả lời ${Object.keys(answersMap).length}/${list.length} câu. Hãy hoàn thành tất cả các câu trước khi lưu kết quả nhé!`;
          return;
        }
        warnMsg.textContent = '';
        clearInterval(timerId);
        const durationSec = Math.max(1, Math.floor((Date.now() - startTime) / 1000));
        const targetWorkId = workSelect.value === 'all' ? list[0].workId : Number(workSelect.value);

        const created = await VanFlowAPI.create('quizResults', {
          studentId: currentUser.id,
          workId: targetWorkId,
          score: correctCount,
          total: list.length,
          answers: list.map((q) => ({
            questionId: q.id,
            selectedIndex: answersMap[q.id],
            isCorrect: answersMap[q.id] === q.correctIndex,
          })),
          durationSec,
          status: 'completed',
        });

        savedThisRound = true;
        results.unshift(created);
        VF.toast(`Đã lưu kết quả: Đúng ${correctCount}/${list.length} câu!`, 'success');
        renderQuestions();
        renderHistory();
      });
    }
  }

  function renderHistory() {
    if (!results.length) {
      historyHost.innerHTML = '<p class="text-sm text-muted">Em chưa có lượt lưu kết quả nào.</p>';
      return;
    }
    const workMap = Object.fromEntries(works.map((w) => [w.id, w.title]));
    historyHost.innerHTML = `
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Ngày làm</th>
              <th>Tác phẩm</th>
              <th>Kết quả</th>
              <th>Thời gian</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            ${results
              .map(
                (r) => `
              <tr>
                <td>${VF.formatDate(r.createdAt)}</td>
                <td>${VF.escapeHtml(workMap[r.workId] || 'Tổng hợp')}</td>
                <td><strong>${r.score} / ${r.total}</strong> câu đúng</td>
                <td>${r.durationSec || 0} giây</td>
                <td>${VF.statusBadge(r.status)}</td>
                <td>
                  <button type="button" class="btn btn--sm" data-archiveres="${r.id}">Ẩn khỏi lịch sử</button>
                </td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    `;

    historyHost.querySelectorAll('[data-archiveres]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = Number(btn.dataset.archiveres);
        await VanFlowAPI.archive('quizResults', id, 'archived');
        results = results.filter((r) => Number(r.id) !== id);
        VF.toast('Đã lưu trữ lượt làm quiz cũ.');
        renderHistory();
      });
    });
  }

  workSelect.addEventListener('change', resetQuizRound);
  restartBtn.addEventListener('click', resetQuizRound);

  VF.initRoleLayout({
    pageKey: 'student-quiz',
    allowedRoles: ['student'],
    title: 'Quiz ôn tập tác phẩm nhanh',
    subtitle: 'Tự đánh giá mức độ nắm vững chi tiết nghệ thuật, nhân vật và chủ đề tác phẩm',
  }).then((user) => {
    if (!user) return;
    currentUser = user;
    initQuizPage();
  });
})();
