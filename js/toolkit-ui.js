/* ==========================================================================
   VĂNFLOW — ĐỘNG CƠ GIAO DIỆN CÔNG CỤ ÔN THI NGỮ VĂN (js/toolkit-ui.js)
   --------------------------------------------------------------------------
   Phụ thuộc: assets/data/literature-toolkit.js & js/ui.js
   Lưu tiến độ cá nhân (Sổ tay, Streak, Flashcards, Luyện Đọc hiểu) vào
   LocalStorage riêng (vanflow_study_notebook_v1) — KHÔNG sửa db.json.
   ========================================================================== */

(function (window, document) {
  'use strict';

  const NOTEBOOK_KEY = 'vanflow_study_notebook_v1';

  function getTK() {
    return window.VANFLOW_TOOLKIT || {};
  }

  function esc(s) {
    return window.VF ? window.VF.escapeHtml(s) : String(s ?? '');
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(NOTEBOOK_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return {
            bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
            masteredCards: Array.isArray(parsed.masteredCards) ? parsed.masteredCards : [],
            completedDrills: Array.isArray(parsed.completedDrills) ? parsed.completedDrills : [],
            streakDays: Number(parsed.streakDays) || 1,
            lastStudyDate: parsed.lastStudyDate || '',
            workProgress: parsed.workProgress && typeof parsed.workProgress === 'object' ? parsed.workProgress : {},
            lastActivity: parsed.lastActivity && typeof parsed.lastActivity === 'object' ? parsed.lastActivity : null,
          };
        }
      }
    } catch (_) {
      // Bỏ qua nếu dữ liệu lỗi
    }
    return {
      bookmarks: [],
      masteredCards: [],
      completedDrills: [],
      streakDays: 1,
      lastStudyDate: '',
      workProgress: {},
      lastActivity: null,
    };
  }

  function saveState(st) {
    try {
      localStorage.setItem(NOTEBOOK_KEY, JSON.stringify(st));
    } catch (_) {
      // Bỏ qua nếu trình duyệt chặn quota
    }
  }

  function touchStreak() {
    const st = loadState();
    const today = new Date().toISOString().slice(0, 10);
    if (st.lastStudyDate !== today) {
      if (st.lastStudyDate) {
        const prev = new Date(st.lastStudyDate);
        const cur = new Date(today);
        const diffDays = Math.round((cur - prev) / 86400000);
        st.streakDays = diffDays === 1 ? st.streakDays + 1 : 1;
      } else {
        st.streakDays = Math.max(1, st.streakDays);
      }
      st.lastStudyDate = today;
      saveState(st);
    }
    return st;
  }

  function isBookmarked(id) {
    return loadState().bookmarks.some((b) => b.id === id);
  }

  function toggleBookmark(item) {
    const st = touchStreak();
    const idx = st.bookmarks.findIndex((b) => b.id === item.id);
    let added = false;
    if (idx >= 0) {
      st.bookmarks.splice(idx, 1);
    } else {
      st.bookmarks.unshift({
        id: item.id,
        kind: item.kind || 'Ghi chú văn học',
        title: item.title || '',
        content: item.content || '',
        savedAt: new Date().toISOString(),
      });
      added = true;
    }
    saveState(st);
    return added;
  }

  function copyText(text, label) {
    const val = String(text || '');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(val).catch(() => {});
    } else {
      const ta = document.createElement('textarea');
      ta.value = val;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (_) {}
      ta.remove();
    }
    if (window.VF) window.VF.toast(label || 'Đã sao chép vào bộ nhớ tạm!', 'success');
  }

  /* ------------------------------------------------------------------------
     1. CLOSE READING — ĐỌC PHÂN TÍCH SÂU KIỂU GENIUS + LITCHARTS
     ------------------------------------------------------------------------ */
  function renderCloseReading(hostEl, work) {
    if (!hostEl || !work) return;
    const tk = getTK();
    const notes = (tk.CLOSE_READING && tk.CLOSE_READING[Number(work.id)]) || [];
    const themes = tk.THEME_STYLES || {};

    let activeTheme = 'all';
    let selectedNoteId = notes.length ? notes[0].id : null;
    let closeModeOn = true;

    function buildAnnotatedHtml(rawText) {
      if (!closeModeOn || !notes.length) return esc(rawText);
      let cursor = 0;
      const hits = [];

      notes.forEach((n) => {
        const idx = rawText.indexOf(n.phrase);
        if (idx >= 0) {
          hits.push({ start: idx, end: idx + n.phrase.length, note: n });
        }
      });
      hits.sort((a, b) => a.start - b.start);

      let out = '';
      hits.forEach((h) => {
        if (h.start < cursor) return; // Tránh chồng lấn
        out += esc(rawText.slice(cursor, h.start));
        const st = themes[h.note.themeKey] || { color: 'var(--color-primary)', bg: 'var(--color-primary-soft)' };
        const muted = activeTheme !== 'all' && h.note.themeKey !== activeTheme;
        const selected = h.note.id === selectedNoteId;
        out += `<span role="button" tabindex="0" class="cr-highlight ${muted ? 'is-muted' : ''} ${selected ? 'is-selected' : ''}" data-cr-id="${esc(h.note.id)}" style="--cr-color:${st.color}; --cr-bg:${st.bg};" title="Nhấp để xem phân tích chi tiết">${esc(rawText.slice(h.start, h.end))}</span>`;
        cursor = h.end;
      });
      out += esc(rawText.slice(cursor));
      return out;
    }

    function render() {
      const presentThemes = Array.from(new Set(notes.map((n) => n.themeKey)));
      const currentNote = notes.find((n) => n.id === selectedNoteId) || notes[0] || null;
      const saved = currentNote ? isBookmarked(currentNote.id) : false;

      const fullRawText =
        !work.isCustomContent && window.VANFLOW_FULL_TEXTS && window.VANFLOW_FULL_TEXTS[String(work.id)]
          ? window.VANFLOW_FULL_TEXTS[String(work.id)]
          : (work.content || '');
      const totalWords = fullRawText.trim() ? fullRawText.trim().split(/\s+/).length : 0;
      const readMins = Math.max(1, Math.round(totalWords / 210));

      hostEl.innerHTML = `
        <div id="vfCrReadingToolbar"></div>
        ${
          totalWords > 0
            ? `<div class="text-sm text-muted mb-2 zen-hide">Văn bản đầy đủ theo SGK · <strong>${totalWords.toLocaleString('vi-VN')} từ</strong> · Ước tính đọc ~${readMins} phút</div>`
            : ''
        }
        ${
          notes.length
            ? `
          <div class="cr-theme-legend zen-hide" role="region" aria-label="Bộ lọc chủ đề Đọc phân tích sâu">
            <button type="button" class="btn btn--sm ${closeModeOn ? 'btn--primary' : ''}" data-cr-toggle="1">
              ${closeModeOn ? `${window.VF ? window.VF.icon('spark') : ''} Đang bật Chú giải phân tích sâu` : `${window.VF ? window.VF.icon('spark') : ''} Bật Chú giải phân tích sâu`}
            </button>
            <button type="button" class="cr-theme-chip ${activeTheme === 'all' ? 'is-active' : ''}" data-cr-theme="all">
              Tất cả (${notes.length})
            </button>
            ${presentThemes
              .map((key) => {
                const st = themes[key] || { label: key, color: 'var(--color-primary)' };
                return `
                  <button type="button" class="cr-theme-chip ${activeTheme === key ? 'is-active' : ''}" data-cr-theme="${esc(key)}">
                    <span class="cr-dot" style="background:${st.color};"></span>
                    ${esc(st.label)}
                  </button>
                `;
              })
              .join('')}
          </div>
        `
            : ''
        }

        <div class="${closeModeOn && notes.length ? 'split-7-5' : ''}" style="align-items:start;">
          <article class="work-reader" aria-label="Nội dung tác phẩm ${esc(work.title)}">${buildAnnotatedHtml(fullRawText)}</article>

          ${
            closeModeOn && currentNote
              ? `
            <aside class="card card--heritage cr-note-panel zen-hide" aria-label="Thẻ chú giải chi tiết văn học">
              <div class="flex-between mb-2">
                <span class="badge badge--primary">${esc((themes[currentNote.themeKey] || {}).label || 'Phân tích sâu')}</span>
                <span class="text-sm text-muted">Chú giải ${notes.findIndex((n) => n.id === currentNote.id) + 1}/${notes.length}</span>
              </div>
              <p style="margin:0 0 8px; font-weight:700; color:var(--color-primary);">
                “${esc(currentNote.phrase)}”
              </p>
              <p class="text-sm" style="margin:0 0 8px;">
                <strong>Biện pháp / Bút pháp:</strong> ${esc(currentNote.device)}
              </p>
              <p class="text-sm" style="margin:0;">
                <strong>Phân tích chiều sâu:</strong> ${esc(currentNote.analysis)}
              </p>
              <div class="cr-model-box">
                <div class="text-sm" style="font-family:var(--font-sans); font-style:normal; font-weight:700; color:var(--color-gold-text); margin-bottom:4px;">
                  ${window.VF ? window.VF.icon('pen') : ''} Câu bình mẫu điểm 9+:
                </div>
                ${esc(currentNote.modelSentence)}
              </div>
              <div class="flex-gap mt-2">
                <button type="button" class="btn btn--sm" data-cr-copy="1">${window.VF ? window.VF.icon('scroll') : ''} Chép câu bình</button>
                <button type="button" class="btn btn--sm ${saved ? 'btn--secondary' : 'btn--primary'}" data-cr-save="1">
                  ${saved ? `${window.VF ? window.VF.icon('check') : ''} Đã lưu Sổ tay` : `${window.VF ? window.VF.icon('bookmark') : ''} Lưu Sổ tay`}
                </button>
              </div>
              <div class="mt-2" style="padding-top:10px; border-top:1px dashed var(--border-color);">
                <div class="text-sm text-muted mb-2">Nhấp đoạn tô sáng trong văn bản hoặc chọn nhanh:</div>
                <div class="flex-gap">
                  ${notes
                    .map(
                      (n, idx) => `
                    <button type="button" class="btn btn--sm ${n.id === currentNote.id ? 'btn--primary' : ''}" data-cr-id="${esc(n.id)}">
                      #${idx + 1}
                    </button>
                  `
                    )
                    .join('')}
                </div>
              </div>
            </aside>
          `
              : ''
          }
        </div>
      `;

      window.VF.reading.mountReadingToolbar(hostEl.querySelector('#vfCrReadingToolbar'));

      const toggleBtn = hostEl.querySelector('[data-cr-toggle]');
      if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
          closeModeOn = !closeModeOn;
          render();
        });
      }

      hostEl.querySelectorAll('[data-cr-theme]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeTheme = btn.dataset.crTheme;
          if (activeTheme !== 'all') {
            const firstMatch = notes.find((n) => n.themeKey === activeTheme);
            if (firstMatch) selectedNoteId = firstMatch.id;
          }
          render();
        });
      });

      hostEl.querySelectorAll('[data-cr-id]').forEach((btn) => {
        const activate = (fromCardPicker) => {
          selectedNoteId = btn.dataset.crId;
          touchStreak();
          render();
          if (fromCardPicker) {
            const targetMark = hostEl.querySelector(`.work-reader [data-cr-id="${selectedNoteId}"]`);
            if (targetMark && typeof targetMark.scrollIntoView === 'function') {
              targetMark.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
          }
        };
        const isPicker = btn.tagName === 'BUTTON';
        btn.addEventListener('click', () => activate(isPicker));
        if (!isPicker) {
          btn.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              activate(false);
            }
          });
        }
      });

      const copyBtn = hostEl.querySelector('[data-cr-copy]');
      if (copyBtn && currentNote) {
        copyBtn.addEventListener('click', () => copyText(currentNote.modelSentence, 'Đã chép câu bình mẫu vào bộ nhớ tạm!'));
      }

      const saveBtn = hostEl.querySelector('[data-cr-save]');
      if (saveBtn && currentNote) {
        saveBtn.addEventListener('click', () => {
          const added = toggleBookmark({
            id: currentNote.id,
            kind: `Bình văn · ${work.title}`,
            title: currentNote.device,
            content: currentNote.modelSentence,
          });
          window.VF.toast(added ? 'Đã lưu câu bình vào Sổ tay ôn thi!' : 'Đã gỡ khỏi Sổ tay ôn thi.', added ? 'success' : 'info');
          render();
        });
      }
    }

    render();
  }

  /* ------------------------------------------------------------------------
     2. SO SÁNH SONG SONG 2 TÁC PHẨM (COMPARE MATRIX)
     ------------------------------------------------------------------------ */
  function renderCompareWorks(hostEl, works, initialWorkId) {
    if (!hostEl || !works || works.length < 2) return;
    const profiles = getTK().WORK_COMPARE_PROFILES || {};
    let leftId = Number(initialWorkId) || Number(works[0].id);
    let rightId = Number((works.find((w) => Number(w.id) !== leftId) || works[1]).id);

    function render() {
      const wA = works.find((w) => Number(w.id) === leftId) || works[0];
      const wB = works.find((w) => Number(w.id) === rightId) || works[1];
      const pA = profiles[Number(wA.id)] || {};
      const pB = profiles[Number(wB.id)] || {};

      const sameEra = wA.era === wB.era;
      const sameGenre = Number(wA.genreId) === Number(wB.genreId);

      hostEl.innerHTML = `
        <div class="card card--heritage mb-3">
          <div class="flex-between mb-2">
            <div>
              <h3 class="card__title">Bảng đối chiếu so sánh 2 tác phẩm (Chuẩn đề nâng cao &amp; HSG)</h3>
              <p class="text-sm text-muted" style="margin:4px 0 0;">Chọn bất kỳ 2 tác phẩm THPT để đối chiếu 6 phương diện trọng tâm và nhận khung lập luận so sánh.</p>
            </div>
          </div>

          <div class="grid-2 mb-3">
            <div class="form-group" style="margin:0;">
              <label class="form-label" for="cmpWorkA">Tác phẩm A</label>
              <select id="cmpWorkA" class="form-control">
                ${works.map((w) => `<option value="${w.id}" ${Number(w.id) === Number(wA.id) ? 'selected' : ''}>Văn ${w.gradeLevel} · ${esc(w.title)} (${esc(w.author)})</option>`).join('')}
              </select>
            </div>
            <div class="form-group" style="margin:0;">
              <label class="form-label" for="cmpWorkB">Tác phẩm B</label>
              <select id="cmpWorkB" class="form-control">
                ${works.map((w) => `<option value="${w.id}" ${Number(w.id) === Number(wB.id) ? 'selected' : ''}>Văn ${w.gradeLevel} · ${esc(w.title)} (${esc(w.author)})</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="compare-grid mb-3">
            <div class="compare-cell compare-cell--head">Tiêu chí đối chiếu</div>
            <div class="compare-cell compare-cell--head">${esc(wA.title)} (${esc(wA.author)})</div>
            <div class="compare-cell compare-cell--head">${esc(wB.title)} (${esc(wB.author)})</div>

            <div class="compare-cell compare-cell--dim">Khối lớp &amp; Giai đoạn</div>
            <div class="compare-cell">Ngữ văn ${esc(wA.gradeLevel)} · ${esc(wA.era)}</div>
            <div class="compare-cell">Ngữ văn ${esc(wB.gradeLevel)} · ${esc(wB.era)}</div>

            <div class="compare-cell compare-cell--dim">Chủ đề trọng tâm</div>
            <div class="compare-cell">${esc(wA.theme)}</div>
            <div class="compare-cell">${esc(wB.theme)}</div>

            <div class="compare-cell compare-cell--dim">Bút pháp nghệ thuật</div>
            <div class="compare-cell">${esc(pA.style || wA.summary)}</div>
            <div class="compare-cell">${esc(pB.style || wB.summary)}</div>

            <div class="compare-cell compare-cell--dim">Giá trị hiện thực</div>
            <div class="compare-cell">${esc(pA.realism || 'Phản ánh chân thực bối cảnh thời đại.')}</div>
            <div class="compare-cell">${esc(pB.realism || 'Phản ánh chân thực bối cảnh thời đại.')}</div>

            <div class="compare-cell compare-cell--dim">Giá trị nhân đạo</div>
            <div class="compare-cell">${esc(pA.humanism || 'Đề cao phẩm giá và khát vọng con người.')}</div>
            <div class="compare-cell">${esc(pB.humanism || 'Đề cao phẩm giá và khát vọng con người.')}</div>

            <div class="compare-cell compare-cell--dim">Chi tiết / Biểu tượng vàng</div>
            <div class="compare-cell">${esc(pA.symbol || '—')}</div>
            <div class="compare-cell">${esc(pB.symbol || '—')}</div>
          </div>

          <div style="padding:14px 16px; border-radius:var(--radius-md); background:var(--bg-subtle); border-left:4px solid var(--color-primary);">
            <strong>${window.VF ? window.VF.icon('bulb') : ''} Gợi ý khung lập luận so sánh:</strong>
            <ul style="margin:6px 0 0; padding-left:18px;" class="text-sm">
              <li><strong>Điểm tương đồng:</strong> Cả <em>${esc(wA.title)}</em> và <em>${esc(wB.title)}</em> đều gặp nhau ở tấm lòng nhân đạo sâu sắc, đặt con người làm trung tâm nghệ thuật${sameEra ? ` trong cùng giai đoạn ${esc(wA.era)}` : ''}.</li>
              <li><strong>Điểm khác biệt (tạo nên phong cách riêng):</strong> ${esc(wA.author)} nghiêng về <em>${esc((pA.style || '').toLowerCase())}</em>, trong khi ${esc(wB.author)} để lại dấu ấn bằng <em>${esc((pB.style || '').toLowerCase())}</em>${sameGenre ? ' dù cùng chung thể loại' : ' ở hai thể loại khác nhau'}.</li>
            </ul>
          </div>
        </div>
      `;

      hostEl.querySelector('#cmpWorkA').addEventListener('change', (e) => {
        leftId = Number(e.target.value);
        render();
      });
      hostEl.querySelector('#cmpWorkB').addEventListener('change', (e) => {
        rightId = Number(e.target.value);
        render();
      });
    }

    render();
  }

  /* ------------------------------------------------------------------------
     3. TRUNG TÂM CÔNG CỤ ÔN THI NGỮ VĂN 4 TAB (TRANG CHỦ & TỔNG ÔN)
     ------------------------------------------------------------------------ */
  function renderStudyToolkitHub(hostEl) {
    if (!hostEl) return;
    const tk = getTK();
    const devices = tk.LITERARY_DEVICES || [];
    const theories = tk.LITERARY_THEORY_QUOTES || [];
    const evidences = tk.SOCIAL_EVIDENCE || [];
    const formulas = tk.INTRO_OUTRO_FORMULAS || [];
    const drills = tk.READING_COMP_DRILLS || [];

    let activeTab = 'devices'; // 'devices' | 'quotes' | 'formulas' | 'drills'
    let deviceQuery = '';
    let quoteSub = 'theory'; // 'theory' | 'social'
    let selectedDrillId = drills.length ? drills[0].id : '';
    const openRubrics = new Set();

    function render() {
      const filteredDevices = devices.filter((d) => {
        if (!deviceQuery) return true;
        const q = deviceQuery.toLowerCase();
        return (
          d.name.toLowerCase().includes(q) ||
          d.sign.toLowerCase().includes(q) ||
          d.example.toLowerCase().includes(q)
        );
      });

      const currentDrill = drills.find((d) => d.id === selectedDrillId) || drills[0];
      const st = loadState();

      hostEl.innerHTML = `
        <div class="tabs" role="tablist" aria-label="Bộ công cụ chuyên sâu ôn thi Ngữ văn THPT">
          <button type="button" class="tab-btn ${activeTab === 'devices' ? 'is-active' : ''}" role="tab" aria-selected="${activeTab === 'devices'}" data-hub-tab="devices">
            ${window.VF ? window.VF.icon('book') : ''} Sổ tay 12 Biện pháp tu từ
          </button>
          <button type="button" class="tab-btn ${activeTab === 'quotes' ? 'is-active' : ''}" role="tab" aria-selected="${activeTab === 'quotes'}" data-hub-tab="quotes">
            ${window.VF ? window.VF.icon('gem') : ''} Kho Lý luận &amp; Dẫn chứng NLXH (${theories.length + evidences.length})
          </button>
          <button type="button" class="tab-btn ${activeTab === 'formulas' ? 'is-active' : ''}" role="tab" aria-selected="${activeTab === 'formulas'}" data-hub-tab="formulas">
            ${window.VF ? window.VF.icon('pen') : ''} Công thức Mở – Kết bài (${formulas.length})
          </button>
          <button type="button" class="tab-btn ${activeTab === 'drills' ? 'is-active' : ''}" role="tab" aria-selected="${activeTab === 'drills'}" data-hub-tab="drills">
            ${window.VF ? window.VF.icon('list') : ''} Luyện Đọc hiểu ngoài SGK 4,0đ (${drills.length} đề)
          </button>
        </div>

        ${
          activeTab === 'devices'
            ? `
          <div class="card card--heritage">
            <div class="flex-between mb-2">
              <div>
                <h3 class="card__title">Từ điển 12 Biện pháp tu từ hay thi nhất (Kèm công thức nêu tác dụng 2 ý)</h3>
                <p class="text-sm text-muted" style="margin:4px 0 0;">Tra nhanh dấu hiệu nhận biết, ví dụ thơ văn THPT và mẫu câu trình bày ăn trọn điểm Đọc hiểu.</p>
              </div>
              <input type="search" id="hubDeviceSearch" class="form-control" value="${esc(deviceQuery)}" placeholder="Tìm ẩn dụ, điệp ngữ, nhân hóa..." style="max-width:260px;">
            </div>
            <div class="rhetoric-accordion">
              ${
                filteredDevices.length
                  ? filteredDevices
                      .map(
                        (d) => `
                  <details class="rhetoric-item" ${deviceQuery && filteredDevices.length <= 3 ? 'open' : ''}>
                    <summary class="rhetoric-item__summary">
                      <span class="rhetoric-item__name">${esc(d.name)}</span>
                      <span class="rhetoric-item__meta">
                        <span class="rhetoric-item__group">${esc(d.group)}</span>
                        <span class="rhetoric-item__chev" aria-hidden="true">›</span>
                      </span>
                    </summary>
                    <div class="rhetoric-item__body">
                      <p class="text-sm" style="margin:0 0 6px;"><strong>Nhận biết:</strong> ${esc(d.sign)}</p>
                      <p class="text-sm text-muted" style="margin:0 0 8px;"><strong>Ví dụ:</strong> <em>${esc(d.example)}</em></p>
                      <div class="text-sm rhetoric-item__tpl">
                        <strong>Mẫu nêu tác dụng:</strong> ${esc(d.effectTemplate)}
                      </div>
                      <button type="button" class="btn btn--sm" data-hub-copy="${esc(d.name + ': ' + d.effectTemplate)}">${window.VF ? window.VF.icon('scroll') : ''} Chép mẫu tác dụng</button>
                    </div>
                  </details>
                `
                      )
                      .join('')
                  : '<p class="text-sm text-muted" style="margin:0;">Không tìm thấy biện pháp tu từ phù hợp.</p>'
              }
            </div>
          </div>
        `
            : ''
        }

        ${
          activeTab === 'quotes'
            ? `
          <div class="card card--heritage">
            <div class="flex-between mb-3">
              <div class="flex-gap">
                <button type="button" class="btn btn--sm ${quoteSub === 'theory' ? 'btn--primary' : ''}" data-quote-sub="theory">
                  Nhận định Lý luận Văn học (${theories.length})
                </button>
                <button type="button" class="btn btn--sm ${quoteSub === 'social' ? 'btn--primary' : ''}" data-quote-sub="social">
                  Dẫn chứng Nghị luận Xã hội (${evidences.length})
                </button>
              </div>
              <span class="badge badge--success">${window.VF ? window.VF.icon('bookmark') : ''} Đã lưu trong Sổ tay: ${st.bookmarks.length} mục</span>
            </div>

            ${
              quoteSub === 'theory'
                ? `
              <div class="grid-2">
                ${theories
                  .map((q) => {
                    const saved = isBookmarked(q.id);
                    return `
                      <article class="toolkit-quote-card">
                        <div class="flex-between mb-2">
                          <span class="badge badge--primary">${esc(q.topic)}</span>
                          <strong class="text-sm">— ${esc(q.author)}</strong>
                        </div>
                        <p class="toolkit-quote-card__text">“${esc(q.quote)}”</p>
                        <p class="text-sm text-muted" style="margin:0 0 10px;"><strong>Gợi ý áp dụng:</strong> ${esc(q.usage)}</p>
                        <div class="flex-gap">
                          <button type="button" class="btn btn--sm" data-hub-copy="${esc(q.author + ' từng viết: "' + q.quote + '"')}">${window.VF ? window.VF.icon('scroll') : ''} Sao chép</button>
                          <button type="button" class="btn btn--sm ${saved ? 'btn--secondary' : 'btn--primary'}" data-hub-save-id="${esc(q.id)}" data-hub-save-kind="Lý luận Văn học" data-hub-save-title="${esc(q.author + ' · ' + q.topic)}" data-hub-save-content="${esc(q.quote)}">
                            ${saved ? `${window.VF ? window.VF.icon('check') : ''} Đã lưu Sổ tay` : `${window.VF ? window.VF.icon('bookmark') : ''} Lưu Sổ tay`}
                          </button>
                        </div>
                      </article>
                    `;
                  })
                  .join('')}
              </div>
            `
                : `
              <div class="grid-2">
                ${evidences
                  .map((ev) => {
                    const saved = isBookmarked(ev.id);
                    return `
                      <article class="toolkit-quote-card">
                        <div class="flex-between mb-2">
                          <span class="badge badge--warning">${esc(ev.topic)}</span>
                          <div class="flex-gap">
                            ${(ev.tags || []).slice(0, 2).map((t) => `<span class="badge badge--neutral">${esc(t)}</span>`).join('')}
                          </div>
                        </div>
                        <h4 style="margin:0 0 6px; font-size:1.02rem;">${esc(ev.title)}</h4>
                        <p class="text-sm" style="margin:0 0 10px;">${esc(ev.summary)}</p>
                        <div class="flex-gap">
                          <button type="button" class="btn btn--sm" data-hub-copy="${esc(ev.title + ': ' + ev.summary)}">${window.VF ? window.VF.icon('scroll') : ''} Chép dẫn chứng</button>
                          <button type="button" class="btn btn--sm ${saved ? 'btn--secondary' : 'btn--primary'}" data-hub-save-id="${esc(ev.id)}" data-hub-save-kind="Dẫn chứng NLXH" data-hub-save-title="${esc(ev.title)}" data-hub-save-content="${esc(ev.summary)}">
                            ${saved ? `${window.VF ? window.VF.icon('check') : ''} Đã lưu Sổ tay` : `${window.VF ? window.VF.icon('bookmark') : ''} Lưu Sổ tay`}
                          </button>
                        </div>
                      </article>
                    `;
                  })
                  .join('')}
              </div>
            `
            }
          </div>
        `
            : ''
        }

        ${
          activeTab === 'formulas'
            ? `
          <div class="card card--heritage">
            <h3 class="card__title mb-2">6 Công thức Mở bài gián tiếp &amp; Kết bài nâng cao (Dễ tùy biến mọi đề thi)</h3>
            <div class="grid-2">
              ${formulas
                .map((f) => {
                  const saved = isBookmarked(f.id);
                  return `
                    <article class="toolkit-quote-card">
                      <div class="flex-between mb-2">
                        <span class="badge badge--primary">${esc(f.kind)}</span>
                      </div>
                      <p class="toolkit-quote-card__text">${esc(f.template)}</p>
                      <div class="flex-gap">
                        <button type="button" class="btn btn--sm" data-hub-copy="${esc(f.template)}">${window.VF ? window.VF.icon('scroll') : ''} Sao chép khung</button>
                        <button type="button" class="btn btn--sm ${saved ? 'btn--secondary' : 'btn--primary'}" data-hub-save-id="${esc(f.id)}" data-hub-save-kind="Công thức Mở/Kết bài" data-hub-save-title="${esc(f.kind)}" data-hub-save-content="${esc(f.template)}">
                          ${saved ? `${window.VF ? window.VF.icon('check') : ''} Đã lưu Sổ tay` : `${window.VF ? window.VF.icon('bookmark') : ''} Lưu Sổ tay`}
                        </button>
                      </div>
                    </article>
                  `;
                })
                .join('')}
            </div>
          </div>
        `
            : ''
        }

        ${
          activeTab === 'drills' && currentDrill
            ? `
          <div class="card card--heritage">
            <div class="flex-between mb-3">
              <div>
                <h3 class="card__title">Luyện Đọc hiểu Ngữ liệu ngoài SGK (Chuẩn đề thi THPT 2025–2026)</h3>
                <p class="text-sm text-muted" style="margin:4px 0 0;">Đọc ngữ liệu mới, tự trả lời 5 câu (Nhận biết → Thông hiểu → Vận dụng) rồi mở Barem đối chiếu chấm điểm.</p>
              </div>
              <select id="hubDrillSelect" class="form-control" style="max-width:340px;">
                ${drills
                  .map(
                    (d) =>
                      `<option value="${esc(d.id)}" ${d.id === currentDrill.id ? 'selected' : ''}>${esc(d.title)}${st.completedDrills.includes(d.id) ? ' ✓' : ''}</option>`
                  )
                  .join('')}
              </select>
            </div>

            <div class="flex-gap mb-2">
              <span class="badge badge--primary">${esc(currentDrill.genre)}</span>
              <span class="badge badge--neutral">${esc(currentDrill.source)}</span>
              ${st.completedDrills.includes(currentDrill.id) ? '<span class="badge badge--success">✓ Đã luyện tập</span>' : ''}
            </div>

            <div class="drill-passage-box">${esc(currentDrill.passage)}</div>

            <div style="display:grid; gap:12px;">
              ${currentDrill.questions
                .map((q) => {
                  const key = `${currentDrill.id}-${q.num}`;
                  const isOpen = openRubrics.has(key);
                  return `
                    <article class="outline-item" style="margin:0;">
                      <div class="flex-between mb-2">
                        <strong>Câu ${q.num}. ${esc(q.q)}</strong>
                        <span class="badge badge--warning">${esc(q.level)}</span>
                      </div>
                      <textarea class="form-control" rows="2" placeholder="Nhập nhanh ý trả lời của bạn trước khi xem đáp án..."></textarea>
                      <div class="mt-2">
                        <button type="button" class="btn btn--sm ${isOpen ? 'btn--secondary' : 'btn--primary'}" data-drill-rubric="${esc(key)}">
                          ${isOpen ? 'Ẩn Barem đáp án' : '✓ Đối chiếu Barem & Thang điểm'}
                        </button>
                      </div>
                      ${isOpen ? `<div class="drill-rubric-box"><strong>Gợi ý đáp án chuẩn:</strong>\n${esc(q.rubric)}</div>` : ''}
                    </article>
                  `;
                })
                .join('')}
            </div>

            <div class="flex-between mt-3">
              <span class="text-sm text-muted">Mẹo: Câu 1–2 trả lời ngắn gọn đúng trọng tâm; Câu 3–4 nêu đủ 2 ý Nghệ thuật + Nội dung.</span>
              <button type="button" class="btn btn--primary btn--sm" data-drill-complete="${esc(currentDrill.id)}">
                ✓ Đánh dấu đã luyện xong đề này
              </button>
            </div>
          </div>
        `
            : ''
        }
      `;

      hostEl.querySelectorAll('[data-hub-tab]').forEach((b) => {
        b.addEventListener('click', () => {
          activeTab = b.dataset.hubTab;
          render();
        });
      });

      const searchInp = hostEl.querySelector('#hubDeviceSearch');
      if (searchInp) {
        searchInp.addEventListener('input', (e) => {
          deviceQuery = e.target.value;
          render();
          const freshInp = hostEl.querySelector('#hubDeviceSearch');
          if (freshInp) {
            freshInp.focus();
            freshInp.setSelectionRange(freshInp.value.length, freshInp.value.length);
          }
        });
      }

      hostEl.querySelectorAll('[data-quote-sub]').forEach((b) => {
        b.addEventListener('click', () => {
          quoteSub = b.dataset.quoteSub;
          render();
        });
      });

      hostEl.querySelectorAll('[data-hub-copy]').forEach((b) => {
        b.addEventListener('click', () => copyText(b.dataset.hubCopy, 'Đã sao chép vào bộ nhớ tạm!'));
      });

      hostEl.querySelectorAll('[data-hub-save-id]').forEach((b) => {
        b.addEventListener('click', () => {
          const added = toggleBookmark({
            id: b.dataset.hubSaveId,
            kind: b.dataset.hubSaveKind,
            title: b.dataset.hubSaveTitle,
            content: b.dataset.hubSaveContent,
          });
          window.VF.toast(added ? 'Đã lưu vào Sổ tay ôn thi cá nhân!' : 'Đã gỡ khỏi Sổ tay ôn thi.', added ? 'success' : 'info');
          render();
        });
      });

      const drillSel = hostEl.querySelector('#hubDrillSelect');
      if (drillSel) {
        drillSel.addEventListener('change', (e) => {
          selectedDrillId = e.target.value;
          render();
        });
      }

      hostEl.querySelectorAll('[data-drill-rubric]').forEach((b) => {
        b.addEventListener('click', () => {
          const k = b.dataset.drillRubric;
          if (openRubrics.has(k)) openRubrics.delete(k);
          else openRubrics.add(k);
          render();
        });
      });

      const doneBtn = hostEl.querySelector('[data-drill-complete]');
      if (doneBtn) {
        doneBtn.addEventListener('click', () => {
          const stNow = touchStreak();
          const id = doneBtn.dataset.drillComplete;
          if (!stNow.completedDrills.includes(id)) {
            stNow.completedDrills.push(id);
            saveState(stNow);
          }
          window.VF.toast('Tuyệt vời! Đã ghi nhận hoàn thành đề Đọc hiểu vào tiến độ cá nhân.', 'success');
          render();
        });
      }
    }

    render();
  }

  /* ------------------------------------------------------------------------
     4. THẺ GHI NHỚ LẬT 3D (FLASHCARDS KIỂU QUIZLET + SPARKNOTES)
     ------------------------------------------------------------------------ */
  function renderFlashcardsDeck(hostEl, works, initialFilter) {
    if (!hostEl) return;
    const allCards = (getTK().FLASHCARDS || []).slice();
    const workMap = new Map((works || []).map((w) => [Number(w.id), w.title]));

    let scope = initialFilter || 'all';
    let onlyUnmastered = false;
    let deck = allCards.slice();
    let idx = 0;
    let flipped = false;

    function rebuildDeck(shuffle) {
      const st = loadState();
      deck = allCards.filter((c) => {
        const matchScope = scope === 'all' || String(c.workId) === String(scope);
        const matchMastery = !onlyUnmastered || !st.masteredCards.includes(c.id);
        return matchScope && matchMastery;
      });
      if (shuffle) {
        for (let i = deck.length - 1; i > 0; i -= 1) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = deck[i];
          deck[i] = deck[j];
          deck[j] = tmp;
        }
      }
      idx = 0;
      flipped = false;
    }

    function render() {
      const st = loadState();
      const masteredCount = allCards.filter((c) => st.masteredCards.includes(c.id)).length;
      const pct = allCards.length ? Math.round((masteredCount / allCards.length) * 100) : 0;
      const card = deck[idx] || null;
      const isMastered = card ? st.masteredCards.includes(card.id) : false;

      hostEl.innerHTML = `
        <div class="card card--heritage">
          <div class="flex-between mb-2">
            <div>
              <h2 class="card__title">Thẻ ghi nhớ lật 3D (Flashcards Ôn thi THPT)</h2>
              <p class="text-sm text-muted" style="margin:4px 0 0;">Nhấp vào thẻ (hoặc nhấn phím Space) để lật xem đáp án chi tiết, đánh dấu thẻ đã thuộc lòng.</p>
            </div>
            <span class="badge badge--success">Đã thuộc: ${masteredCount}/${allCards.length} (${pct}%)</span>
          </div>

          <div class="bar-track mb-3" aria-hidden="true">
            <div class="bar-fill" style="width:${pct}%; background:var(--color-success);"></div>
          </div>

          <div class="filter-bar mb-3">
            <select id="fcScopeSel" class="form-control" style="flex:1; min-width:210px;">
              <option value="all" ${scope === 'all' ? 'selected' : ''}>Tất cả chủ đề &amp; tác phẩm (${allCards.length} thẻ)</option>
              <option value="0" ${scope === '0' ? 'selected' : ''}>Kỹ năng làm đề THPT 2025–2026</option>
              ${(works || [])
                .map((w) => `<option value="${w.id}" ${String(scope) === String(w.id) ? 'selected' : ''}>${esc(w.title)}</option>`)
                .join('')}
            </select>
            <button type="button" id="fcOnlyUnmastered" class="btn btn--sm ${onlyUnmastered ? 'btn--primary' : ''}">
              ${onlyUnmastered ? '✓ Đang lọc: Chưa thuộc' : 'Chỉ ôn thẻ chưa thuộc'}
            </button>
            <button type="button" id="fcShuffleBtn" class="btn btn--sm">${window.VF ? window.VF.icon('shuffle') : ''} Trộn ngẫu nhiên</button>
          </div>

          ${
            card
              ? `
            <div class="flashcard-arena">
              <div class="flashcard-3d ${flipped ? 'is-flipped' : ''}" id="vfFlashcardBox" role="button" tabindex="0" aria-label="Nhấp để lật thẻ ghi nhớ">
                <div class="flashcard-face">
                  <div class="flex-between">
                    <span class="badge badge--primary">${esc(card.workId ? workMap.get(Number(card.workId)) || 'Ngữ văn THPT' : 'Kỹ năng thi THPT')}</span>
                    <span class="badge badge--warning">${esc(card.tag)} · Thẻ ${idx + 1}/${deck.length}</span>
                  </div>
                  <div class="flashcard-prompt">${esc(card.front)}</div>
                  <div class="flex-between text-sm text-muted">
                    <span>Nhấp vào thẻ để lật xem đáp án</span>
                    <span>${isMastered ? '✓ Đã thuộc lòng' : 'Đang ôn tập'}</span>
                  </div>
                </div>
                <div class="flashcard-face flashcard-face--back">
                  <div class="flex-between">
                    <span class="badge badge--success">Gợi ý ghi nhớ chuẩn kiến thức</span>
                    <span class="text-sm text-muted">Thẻ ${idx + 1}/${deck.length}</span>
                  </div>
                  <div class="flashcard-answer">${esc(card.back)}</div>
                  <div class="text-sm text-muted">Nhấp lại để quay về câu hỏi</div>
                </div>
              </div>
            </div>

            <div class="flex-between" style="max-width:720px; margin:0 auto;">
              <div class="flex-gap">
                <button type="button" id="fcPrevBtn" class="btn btn--sm" ${idx <= 0 ? 'disabled' : ''}>← Thẻ trước</button>
                <button type="button" id="fcNextBtn" class="btn btn--sm" ${idx >= deck.length - 1 ? 'disabled' : ''}>Thẻ sau →</button>
              </div>
              <div class="flex-gap">
                <button type="button" id="fcFlipBtn" class="btn btn--sm">↻ Lật thẻ</button>
                <button type="button" id="fcMasterBtn" class="btn btn--sm ${isMastered ? 'btn--secondary' : 'btn--primary'}">
                  ${isMastered ? '↻ Đánh dấu cần ôn lại' : '✓ Đã thuộc lòng thẻ này'}
                </button>
              </div>
            </div>
          `
              : `
            <div class="state-box">
              <p style="margin:0 0 10px;"><strong>${window.VF ? window.VF.icon('award') : ''} Xuất sắc! Bạn đã thuộc hết toàn bộ thẻ trong nhóm này!</strong></p>
              <button type="button" id="fcShowAllBtn" class="btn btn--primary btn--sm">Xem lại tất cả thẻ</button>
            </div>
          `
          }
        </div>
      `;

      hostEl.querySelector('#fcScopeSel').addEventListener('change', (e) => {
        scope = e.target.value;
        rebuildDeck(false);
        render();
      });
      hostEl.querySelector('#fcOnlyUnmastered').addEventListener('click', () => {
        onlyUnmastered = !onlyUnmastered;
        rebuildDeck(false);
        render();
      });
      hostEl.querySelector('#fcShuffleBtn').addEventListener('click', () => {
        rebuildDeck(true);
        window.VF.toast('Đã trộn thứ tự bộ thẻ ghi nhớ!', 'info');
        render();
      });

      const showAll = hostEl.querySelector('#fcShowAllBtn');
      if (showAll) {
        showAll.addEventListener('click', () => {
          onlyUnmastered = false;
          rebuildDeck(false);
          render();
        });
      }

      const cardBox = hostEl.querySelector('#vfFlashcardBox');
      if (cardBox) {
        const doFlip = () => {
          flipped = !flipped;
          cardBox.classList.toggle('is-flipped', flipped);
        };
        cardBox.addEventListener('click', doFlip);
        cardBox.addEventListener('keydown', (e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            doFlip();
          }
        });
        hostEl.querySelector('#fcFlipBtn').addEventListener('click', doFlip);
        hostEl.querySelector('#fcPrevBtn').addEventListener('click', () => {
          if (idx > 0) {
            idx -= 1;
            flipped = false;
            render();
          }
        });
        hostEl.querySelector('#fcNextBtn').addEventListener('click', () => {
          if (idx < deck.length - 1) {
            idx += 1;
            flipped = false;
            render();
          }
        });
        hostEl.querySelector('#fcMasterBtn').addEventListener('click', () => {
          const stNow = touchStreak();
          const pos = stNow.masteredCards.indexOf(card.id);
          if (pos >= 0) {
            stNow.masteredCards.splice(pos, 1);
          } else {
            stNow.masteredCards.push(card.id);
            if (idx < deck.length - 1) idx += 1;
          }
          saveState(stNow);
          flipped = false;
          if (onlyUnmastered) rebuildDeck(false);
          render();
        });
      }
    }

    rebuildDeck(false);
    render();
  }

  /* ------------------------------------------------------------------------
     5. WRITING COACH (PHÂN TÍCH BÀI VIẾT CỤC BỘ) & TRỢ LÝ CHÈN DẪN CHỨNG
     ------------------------------------------------------------------------ */
  function analyzeEssay(text, targetWords) {
    const tk = getTK();
    const raw = String(text || '').trim();
    const words = raw ? raw.split(/\s+/).filter(Boolean) : [];
    const wordCount = words.length;
    const paragraphs = raw ? raw.split(/\n\s*\n/).filter((p) => p.trim().length > 0) : [];
    const sentences = raw ? raw.split(/[.!?…]+/).filter((s) => s.trim().length > 2) : [];
    const hasQuotes = /["“”'‘’].{4,}["“”'‘’]/.test(raw);

    const lower = raw.toLowerCase();
    const foundTransitions = (tk.TRANSITION_WORDS || []).filter((w) => lower.includes(w));
    const foundUpgrades = (tk.VOCAB_UPGRADES || []).filter((u) => lower.includes(u.weak));

    // Phát hiện từ lặp dày (>= 6 lần, dài >= 3 ký tự, bỏ qua hư từ phổ biến)
    const stop = new Set(['của', 'cho', 'với', 'những', 'trong', 'người', 'một', 'không', 'được', 'như', 'này', 'vào', 'các', 'tác', 'nhà', 'văn']);
    const freq = new Map();
    words.forEach((w) => {
      const clean = w.toLowerCase().replace(/[.,!?;:()"“”'‘’—–-]/g, '');
      if (clean.length >= 3 && !stop.has(clean)) {
        freq.set(clean, (freq.get(clean) || 0) + 1);
      }
    });
    const repeated = Array.from(freq.entries())
      .filter(([, cnt]) => cnt >= 6)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);

    const checks = [
      {
        ok: wordCount >= (targetWords || 200),
        text:
          wordCount >= (targetWords || 200)
            ? `Dung lượng đạt chuẩn (${wordCount}/${targetWords || 200} từ).`
            : `Chưa đạt dung lượng mục tiêu (${wordCount}/${targetWords || 200} từ) — cần bổ sung thêm dẫn chứng hoặc bình luận.`,
      },
      {
        ok: paragraphs.length >= 3,
        text:
          paragraphs.length >= 3
            ? `Bố cục tách rõ ${paragraphs.length} đoạn (đảm bảo Mở bài – Thân bài – Kết bài).`
            : `Hiện mới có ${paragraphs.length || 1} đoạn — nên xuống dòng tách rõ 3 phần Mở bài, Thân bài (mỗi luận điểm 1 đoạn) và Kết bài.`,
      },
      {
        ok: hasQuotes,
        text: hasQuotes
          ? 'Bài viết đã có trích dẫn trực tiếp trong dấu ngoặc kép (tăng mạnh tính thuyết phục).'
          : 'Chưa thấy trích dẫn trực tiếp trong ngoặc kép ("...") — hãy chèn thêm 1–2 câu thơ/câu văn đắt giá hoặc nhận định lý luận.',
      },
      {
        ok: foundTransitions.length >= 2,
        text:
          foundTransitions.length >= 2
            ? `Sử dụng tốt từ nối lập luận (${foundTransitions.slice(0, 4).join(', ')}).`
            : 'Nên bổ sung thêm từ nối chuyển ý ("Trước hết", "Không chỉ vậy", "Bên cạnh đó", "Qua đó", "Tóm lại") để mạch văn uyển chuyển hơn.',
      },
    ];

    const score = Math.round((checks.filter((c) => c.ok).length / checks.length) * 100);
    return {
      wordCount,
      paragraphCount: paragraphs.length,
      sentenceCount: sentences.length,
      checks,
      repeated,
      foundUpgrades,
      readinessPct: score,
    };
  }

  function renderWritingAssistant(hostEl, onInsert) {
    if (!hostEl) return;
    const tk = getTK();
    const theories = tk.LITERARY_THEORY_QUOTES || [];
    const evidences = tk.SOCIAL_EVIDENCE || [];
    const formulas = tk.INTRO_OUTRO_FORMULAS || [];
    let tab = 'theory'; // 'theory' | 'social' | 'formulas' | 'saved'

    function render() {
      const savedList = loadState().bookmarks;
      let itemsHtml = '';

      if (tab === 'theory') {
        itemsHtml = theories
          .map(
            (q) => `
          <div class="toolkit-quote-card">
            <div class="flex-between mb-2">
              <span class="badge badge--primary">${esc(q.topic)}</span>
              <strong class="text-sm">${esc(q.author)}</strong>
            </div>
            <p class="toolkit-quote-card__text">“${esc(q.quote)}”</p>
            <button type="button" class="btn btn--sm btn--primary" data-wa-insert="${esc(q.author + ' từng khẳng định: "' + q.quote + '"')}">+ Chèn vào bài viết</button>
          </div>
        `
          )
          .join('');
      } else if (tab === 'social') {
        itemsHtml = evidences
          .map(
            (ev) => `
          <div class="toolkit-quote-card">
            <div class="flex-between mb-2">
              <strong class="text-sm">${esc(ev.title)}</strong>
              <span class="badge badge--warning">${esc(ev.topic)}</span>
            </div>
            <p class="text-sm" style="margin:0 0 8px;">${esc(ev.summary)}</p>
            <button type="button" class="btn btn--sm btn--primary" data-wa-insert="${esc(ev.summary)}">+ Chèn dẫn chứng</button>
          </div>
        `
          )
          .join('');
      } else if (tab === 'formulas') {
        itemsHtml = formulas
          .map(
            (f) => `
          <div class="toolkit-quote-card">
            <div class="mb-2"><span class="badge badge--primary">${esc(f.kind)}</span></div>
            <p class="toolkit-quote-card__text">${esc(f.template)}</p>
            <button type="button" class="btn btn--sm btn--primary" data-wa-insert="${esc(f.template)}">+ Chèn khung mẫu</button>
          </div>
        `
          )
          .join('');
      } else {
        itemsHtml = savedList.length
          ? savedList
              .map(
                (b) => `
            <div class="toolkit-quote-card">
              <div class="flex-between mb-2">
                <span class="badge badge--success">${esc(b.kind)}</span>
                <strong class="text-sm">${esc(b.title)}</strong>
              </div>
              <p class="text-sm" style="margin:0 0 8px;">${esc(b.content)}</p>
              <button type="button" class="btn btn--sm btn--primary" data-wa-insert="${esc(b.content)}">+ Chèn từ Sổ tay</button>
            </div>
          `
              )
              .join('')
          : '<p class="text-sm text-muted">Sổ tay của bạn chưa có mục nào. Hãy bấm nút <strong>Lưu Sổ tay</strong> khi đọc tác phẩm hoặc tra cứu kho lý luận.</p>';
      }

      hostEl.innerHTML = `
        <section class="card mt-3" aria-labelledby="waHeading">
          <div class="card__header">
            <h3 id="waHeading" class="card__title">${window.VF ? window.VF.icon('spark') : ''} Trợ lý Dẫn chứng, Lý luận &amp; Mở bài (Chèn 1 chạm)</h3>
            <span class="badge badge--neutral">Học hỏi Cô Sương Mai · Chị Hiên</span>
          </div>
          <div class="flex-gap mb-2">
            <button type="button" class="btn btn--sm ${tab === 'theory' ? 'btn--primary' : ''}" data-wa-tab="theory">Lý luận VH (${theories.length})</button>
            <button type="button" class="btn btn--sm ${tab === 'social' ? 'btn--primary' : ''}" data-wa-tab="social">Dẫn chứng NLXH (${evidences.length})</button>
            <button type="button" class="btn btn--sm ${tab === 'formulas' ? 'btn--primary' : ''}" data-wa-tab="formulas">Mở &amp; Kết bài (${formulas.length})</button>
            <button type="button" class="btn btn--sm ${tab === 'saved' ? 'btn--primary' : ''}" data-wa-tab="saved">${window.VF ? window.VF.icon('bookmark') : ''} Sổ tay đã lưu (${savedList.length})</button>
          </div>
          <div class="toolkit-scroll-list">${itemsHtml}</div>
        </section>
      `;

      hostEl.querySelectorAll('[data-wa-tab]').forEach((b) => {
        b.addEventListener('click', () => {
          tab = b.dataset.waTab;
          render();
        });
      });

      hostEl.querySelectorAll('[data-wa-insert]').forEach((b) => {
        b.addEventListener('click', () => {
          if (typeof onInsert === 'function') onInsert(b.dataset.waInsert);
        });
      });
    }

    render();
  }

  /* ------------------------------------------------------------------------
     7. LỘ TRÌNH HỌC 5 BƯỚC THEO TỪNG TÁC PHẨM & THẺ "TIẾP TỤC BÀI ĐANG HỌC DỞ"
     ------------------------------------------------------------------------ */
  const STUDY_STEPS = [
    { key: 'read',    short: 'Đọc',    label: 'Đọc tác phẩm',  icon: 'book' },
    { key: 'map',     short: 'Bản đồ', label: 'Bản đồ SVG',    icon: 'map' },
    { key: 'outline', short: 'Dàn ý',  label: 'Lập dàn ý',     icon: 'list',   requiresStudent: true },
    { key: 'quiz',    short: 'Quiz',   label: 'Làm Quiz',      icon: 'target', requiresStudent: true },
    { key: 'write',   short: 'Viết',   label: 'Viết nghị luận', icon: 'pen',    requiresStudent: true },
  ];

  function getStepDef(stepKey) {
    return STUDY_STEPS.find((s) => s.key === stepKey) || STUDY_STEPS[0];
  }

  /** Tạo đường dẫn điều hướng chuẩn cho từng bước trong lộ trình học một tác phẩm */
  function getStepUrl(workId, stepKey, isStudent) {
    const id = Number(workId) || 1;
    const u = (file) => (window.VF && typeof window.VF.url === 'function' ? window.VF.url(file) : file);
    if (stepKey === 'read') {
      return isStudent ? `${u('student-work-view.html')}?workId=${id}&tab=read` : `${u('visitor-preview.html')}?workId=${id}#previewReadHeading`;
    }
    if (stepKey === 'map') {
      return isStudent ? `${u('student-work-view.html')}?workId=${id}&tab=map` : `${u('visitor-preview.html')}?workId=${id}#previewMapHeading`;
    }
    if (stepKey === 'outline') return `${u('student-outline.html')}?workId=${id}`;
    if (stepKey === 'quiz') return `${u('student-quiz.html')}?workId=${id}`;
    if (stepKey === 'write') return `${u('student-writing.html')}?workId=${id}`;
    return isStudent ? `${u('student-work-view.html')}?workId=${id}` : `${u('visitor-preview.html')}?workId=${id}`;
  }

  /** Đọc tiến độ 5 bước đã lưu của một tác phẩm cụ thể */
  function getWorkProgress(workId) {
    const st = loadState();
    const rec = (st.workProgress && st.workProgress[String(workId)]) || {};
    const completedKeys = STUDY_STEPS.filter((s) => Boolean(rec[s.key])).map((s) => s.key);
    const doneCount = completedKeys.length;
    const total = STUDY_STEPS.length;
    const pct = Math.round((doneCount / total) * 100);
    const nextStep = STUDY_STEPS.find((s) => !rec[s.key]) || STUDY_STEPS[STUDY_STEPS.length - 1];
    return { record: rec, completedKeys, doneCount, total, pct, nextStep };
  }

  /** Đánh dấu hoàn thành (hoặc bỏ đánh dấu) một bước của tác phẩm và lưu localStorage */
  function markWorkStep(workId, stepKey, done = true, meta = null) {
    const wid = Number(workId);
    if (!wid || !STUDY_STEPS.some((s) => s.key === stepKey)) return getWorkProgress(wid);
    const st = touchStreak();
    if (!st.workProgress || typeof st.workProgress !== 'object') st.workProgress = {};
    const key = String(wid);
    const rec = st.workProgress[key] && typeof st.workProgress[key] === 'object' ? { ...st.workProgress[key] } : {};
    const now = new Date().toISOString();

    if (done) {
      rec[stepKey] = rec[stepKey] || now;
    } else {
      delete rec[stepKey];
    }
    st.workProgress[key] = rec;

    if (meta && meta.title) {
      st.lastActivity = {
        workId: wid,
        title: String(meta.title),
        author: String(meta.author || ''),
        stepKey,
        updatedAt: now,
      };
    }
    saveState(st);
    return getWorkProgress(wid);
  }

  function toggleWorkStep(workId, stepKey, meta = null) {
    const cur = getWorkProgress(workId);
    const nextDone = !cur.record[stepKey];
    return {
      done: nextDone,
      progress: markWorkStep(workId, stepKey, nextDone, meta),
    };
  }

  /** Ghi nhận hoạt động học gần nhất cho thẻ "Tiếp tục bài đang học dở" */
  function recordStudyActivity({ workId, title, author = '', stepKey = 'read' }) {
    const wid = Number(workId);
    if (!wid || !title) return null;
    const st = touchStreak();
    st.lastActivity = {
      workId: wid,
      title: String(title),
      author: String(author || ''),
      stepKey: STUDY_STEPS.some((s) => s.key === stepKey) ? stepKey : 'read',
      updatedAt: new Date().toISOString(),
    };
    saveState(st);
    return st.lastActivity;
  }

  function getLastStudyActivity() {
    const st = loadState();
    return st.lastActivity && st.lastActivity.workId ? st.lastActivity : null;
  }

  function clearLastStudyActivity() {
    const st = loadState();
    st.lastActivity = null;
    saveState(st);
  }

  /** Tự động đồng bộ tiến độ thực tế từ dàn ý, kết quả Quiz và bài nộp đã có trong dữ liệu */
  function syncDerivedProgress({ outlines = [], quizResults = [], submissions = [], tasks = [] } = {}) {
    const st = loadState();
    if (!st.workProgress || typeof st.workProgress !== 'object') st.workProgress = {};
    let changed = false;

    const ensureDone = (workId, stepKey, ts) => {
      const wid = Number(workId);
      if (!wid) return;
      const k = String(wid);
      if (!st.workProgress[k]) st.workProgress[k] = {};
      if (!st.workProgress[k][stepKey]) {
        st.workProgress[k][stepKey] = ts || new Date().toISOString();
        changed = true;
      }
    };

    outlines.forEach((o) => {
      if (o && o.status !== 'archived') ensureDone(o.workId, 'outline', o.updatedAt || o.createdAt);
    });
    quizResults.forEach((q) => {
      if (q && q.workId) ensureDone(q.workId, 'quiz', q.createdAt);
    });
    const taskWorkMap = new Map(tasks.map((t) => [Number(t.id), Number(t.workId)]));
    submissions.forEach((s) => {
      if (s && s.status !== 'archived') {
        const wid = taskWorkMap.get(Number(s.taskId));
        if (wid) ensureDone(wid, 'write', s.updatedAt || s.createdAt);
      }
    });

    if (changed) saveState(st);
  }

  /**
   * Dựng thanh Lộ trình học 5 bước cho một tác phẩm (Đọc -> Bản đồ -> Dàn ý -> Quiz -> Viết).
   * - Cho phép nhấp chuyển trực tiếp từng bước và đánh dấu hoàn thành lưu bền vững.
   * - Tự ghi rõ khi bước yêu cầu đăng nhập tài khoản Học sinh (đối với Khách).
   */
  function renderWorkStudyPath(hostEl, work, options = {}) {
    if (!hostEl || !work) return;
    const activeStep = STUDY_STEPS.some((s) => s.key === options.activeStep) ? options.activeStep : 'read';
    const user = window.VF && window.VF.auth ? window.VF.auth.getCurrentUser() : null;
    const isStudent = typeof options.isStudent === 'boolean' ? options.isStudent : Boolean(user && user.role === 'student');
    const onSelectInPageStep = typeof options.onSelectInPageStep === 'function' ? options.onSelectInPageStep : null;

    function render() {
      const prog = getWorkProgress(work.id);
      const activeDef = getStepDef(activeStep);
      const isActiveDone = Boolean(prog.record[activeStep]);

      hostEl.innerHTML = `
        <section class="study-path card" aria-label="Lộ trình học tác phẩm ${esc(work.title)}">
          <div class="study-path__head">
            <div class="study-path__title-wrap">
              <span class="study-path__eyebrow">Lộ trình học tác phẩm</span>
              <span class="study-path__summary">
                Đã xong <strong>${prog.doneCount}/${prog.total}</strong> bước (${prog.pct}%)
              </span>
            </div>
            <button
              type="button"
              class="btn btn--sm ${isActiveDone ? 'btn--secondary' : ''}"
              data-sp-toggle="${esc(activeStep)}"
              aria-pressed="${isActiveDone}"
            >
              ${window.VF ? window.VF.icon(isActiveDone ? 'check' : 'spark') : ''}
              <span>${isActiveDone ? `Đã xong: ${esc(activeDef.short)}` : `Đánh dấu xong: ${esc(activeDef.short)}`}</span>
            </button>
          </div>

          <div class="study-path__bar" role="progressbar" aria-valuenow="${prog.pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Tiến độ học tác phẩm ${esc(work.title)}">
            <div class="study-path__bar-fill" style="width:${prog.pct}%;"></div>
          </div>

          <ol class="study-path__steps">
            ${STUDY_STEPS.map((step, idx) => {
              const isDone = Boolean(prog.record[step.key]);
              const isCurrent = step.key === activeStep;
              const lockedForGuest = Boolean(step.requiresStudent && !isStudent);
              const href = getStepUrl(work.id, step.key, isStudent);
              const useInPageBtn = Boolean(onSelectInPageStep && (step.key === 'read' || step.key === 'map'));
              const stateCls = `${isDone ? 'is-done' : ''} ${isCurrent ? 'is-active' : ''} ${lockedForGuest ? 'is-guest-note' : ''}`.trim();
              const iconHtml = isDone
                ? (window.VF ? window.VF.icon('check') : '✓')
                : (window.VF ? window.VF.icon(step.icon) : `${idx + 1}`);
              const subHint = lockedForGuest
                ? 'Cần đăng nhập HS'
                : isDone
                  ? 'Đã hoàn thành'
                  : isCurrent
                    ? 'Đang học'
                    : `Bước ${idx + 1}`;

              if (useInPageBtn) {
                return `
                  <li class="study-path__item">
                    <button
                      type="button"
                      class="study-path__step ${stateCls}"
                      data-sp-inpage="${esc(step.key)}"
                      ${isCurrent ? 'aria-current="step"' : ''}
                    >
                      <span class="study-path__badge" aria-hidden="true">${iconHtml}</span>
                      <span class="study-path__text">
                        <span class="study-path__name">${idx + 1}. ${esc(step.short)}</span>
                        <span class="study-path__meta">${esc(subHint)}</span>
                      </span>
                    </button>
                  </li>
                `;
              }

              return `
                <li class="study-path__item">
                  <a
                    class="study-path__step ${stateCls}"
                    href="${href}"
                    ${isCurrent ? 'aria-current="step"' : ''}
                  >
                    <span class="study-path__badge" aria-hidden="true">${iconHtml}</span>
                    <span class="study-path__text">
                      <span class="study-path__name">${idx + 1}. ${esc(step.short)}</span>
                      <span class="study-path__meta">${esc(subHint)}</span>
                    </span>
                  </a>
                </li>
              `;
            }).join('')}
          </ol>
        </section>
      `;

      const toggleBtn = hostEl.querySelector('[data-sp-toggle]');
      if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
          const res = toggleWorkStep(work.id, activeStep, { title: work.title, author: work.author });
          if (window.VF) {
            window.VF.toast(
              res.done
                ? `Đã đánh dấu hoàn thành bước "${activeDef.label}" (${res.progress.doneCount}/${res.progress.total})!`
                : `Đã bỏ đánh dấu bước "${activeDef.label}".`,
              res.done ? 'success' : 'info'
            );
          }
          render();
        });
      }

      hostEl.querySelectorAll('[data-sp-inpage]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (onSelectInPageStep) onSelectInPageStep(btn.dataset.spInpage);
        });
      });
    }

    render();
  }

  /**
   * Dựng thẻ "Tiếp tục bài đang học dở" cho Trang chủ và Bảng tiến độ Học sinh.
   * Tự ẩn gọn nếu chưa có lịch sử học và không có gợi ý dự phòng.
   */
  function renderContinueLearningCard(hostEl, options = {}) {
    if (!hostEl) return false;
    const works = Array.isArray(options.works) ? options.works : [];
    const user = window.VF && window.VF.auth ? window.VF.auth.getCurrentUser() : null;
    const isStudent = typeof options.isStudent === 'boolean' ? options.isStudent : Boolean(user && user.role === 'student');
    const saved = getLastStudyActivity();
    const activity = saved || options.fallbackActivity || null;

    if (!activity || !activity.workId) {
      hostEl.innerHTML = '';
      hostEl.hidden = true;
      return false;
    }

    const matchedWork = works.find((w) => Number(w.id) === Number(activity.workId)) || null;
    const title = matchedWork ? matchedWork.title : activity.title;
    const author = matchedWork ? matchedWork.author : activity.author || '';
    if (!title) {
      hostEl.innerHTML = '';
      hostEl.hidden = true;
      return false;
    }

    const prog = getWorkProgress(activity.workId);
    const curStepDef = getStepDef(activity.stepKey || 'read');
    const isAllDone = prog.doneCount >= prog.total;
    // Nếu đã xong cả 5/5 bước thì gợi ý ôn lại; nếu mới xong bước hiện tại thì gợi ý bước chưa xong tiếp theo
    const recommendedStep = isAllDone
      ? curStepDef
      : prog.record[curStepDef.key] && (isStudent || !prog.nextStep.requiresStudent)
        ? prog.nextStep
        : curStepDef;
    const ctaHref = getStepUrl(activity.workId, recommendedStep.key, isStudent);
    const ctaLabel = isAllDone
      ? `Ôn lại: ${curStepDef.label} →`
      : prog.record[curStepDef.key] && recommendedStep.key !== curStepDef.key
        ? `Bước tiếp: ${recommendedStep.label} →`
        : `Tiếp tục: ${curStepDef.label} →`;

    hostEl.hidden = false;
    hostEl.innerHTML = `
      <section class="card card--heritage continue-card" aria-labelledby="vfContinueTitle">
        <div class="continue-card__main">
          <div class="continue-card__eyebrow">
            ${window.VF ? window.VF.icon('bookmark') : ''}
            <span>Tiếp tục bài đang học dở</span>
            <span class="continue-card__count">${prog.doneCount}/${prog.total} bước</span>
          </div>
          <h2 id="vfContinueTitle" class="continue-card__title">${esc(title)}</h2>
          <p class="text-sm text-muted continue-card__meta">
            ${author ? `Tác giả: <strong>${esc(author)}</strong> · ` : ''}Gần nhất: <strong>${esc(curStepDef.label)}</strong>${!isStudent && recommendedStep.requiresStudent ? ' · Cần đăng nhập Học sinh cho bước kế tiếp' : ''}
          </p>
          <div class="continue-card__dots" aria-label="Tiến độ 5 bước của tác phẩm">
            ${STUDY_STEPS.map((s) => {
              const done = Boolean(prog.record[s.key]);
              const isCur = s.key === curStepDef.key;
              return `<span class="continue-card__pill ${done ? 'is-done' : ''} ${isCur ? 'is-current' : ''}">${done && window.VF ? window.VF.icon('check') : ''}<span>${esc(s.short)}</span></span>`;
            }).join('')}
          </div>
        </div>

        <div class="continue-card__actions">
          <a class="btn btn--primary btn--sm" href="${ctaHref}">${esc(ctaLabel)}</a>
          ${
            options.allowDismiss && saved
              ? '<button type="button" class="btn btn--sm" data-continue-dismiss="1" aria-label="Ẩn thẻ tiếp tục học">Ẩn</button>'
              : ''
          }
        </div>
      </section>
    `;

    const dismissBtn = hostEl.querySelector('[data-continue-dismiss]');
    if (dismissBtn) {
      dismissBtn.addEventListener('click', () => {
        clearLastStudyActivity();
        hostEl.innerHTML = '';
        hostEl.hidden = true;
      });
    }
    return true;
  }

  window.VFToolkit = {
    STUDY_STEPS,
    loadState,
    touchStreak,
    isBookmarked,
    toggleBookmark,
    copyText,
    getStepUrl,
    getWorkProgress,
    markWorkStep,
    toggleWorkStep,
    recordStudyActivity,
    getLastStudyActivity,
    clearLastStudyActivity,
    syncDerivedProgress,
    renderWorkStudyPath,
    renderContinueLearningCard,
    renderCloseReading,
    renderCompareWorks,
    renderStudyToolkitHub,
    renderFlashcardsDeck,
    analyzeEssay,
    renderWritingAssistant,
  };
})(window, document);
