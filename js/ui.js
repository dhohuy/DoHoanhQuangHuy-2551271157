/* Tra cứu khi vấn đáp · Tìm theo tên hàm trong docs/bao-ve.md
   normalizeSubmissions → studyAvailability → mountReadingToolbar → initRoleLayout → confirmDialog */
/* ==========================================================================
   VĂNFLOW — THÀNH PHẦN GIAO DIỆN CHUNG, READING MODE & VALIDATION (js/ui.js)
   Phụ trách chính: Nguyễn Tường Thành Nam (Hệ thống thiết kế, Điều hướng phân luồng, a11y)
   Phụ thuộc: js/api.js và js/auth.js nạp trước tệp này.
   ========================================================================== */

(function (window, document) {
  'use strict';

  const APP_VERSION = '3.2.1';
  const THEME_KEY = 'vanflow_theme_v2';
  const READING_SIZE_KEY = 'vanflow_reading_size';
  const READING_FONT_KEY = 'vanflow_reading_font_mode';
  const REPO_URL = 'https://github.com/dhohuy/DoHoanhQuangHuy-2551271157';

  /* 0A. NGUỒN CHÂN LÝ DUY NHẤT CHO THÔNG TIN KỲ THI NGỮ VĂN THPT (CẬP NHẬT 1 CHỖ CHO TOÀN HỆ THỐNG) */
  const EXAM_CONFIG = Object.freeze({
    programName: 'Chương trình GDPT 2018',
    programShort: 'GDPT 2018',
    effectiveFrom: '2025',
    academicReference: 'Áp dụng từ kỳ thi tốt nghiệp THPT năm 2025',
    programLabel: 'Chương trình GDPT 2018 (áp dụng từ năm 2025)',
    shortLabel: 'Định dạng đề thi THPT (GDPT 2018)',
    compactBadge: 'Định dạng đề thi THPT từ 2025',
    durationMinutes: 120,
    readingScore: '4,0',
    readingQuestions: 5,
    writingScore: '6,0',
    writingShortWords: 200,
    writingShortScore: '2,0',
    writingLongWords: 600,
    writingLongScore: '4,0',
    readingLabel: 'Đọc hiểu ngoài SGK (4,0 điểm · 5 câu)',
    writingLabel: 'Viết nghị luận (6,0 điểm · đoạn ~200 chữ [2,0đ] + bài ~600 chữ [4,0đ])',
    writingFormats: Object.freeze([
      'Đoạn văn nghị luận khoảng 200 chữ (2,0 điểm)',
      'Bài văn nghị luận khoảng 600 chữ (4,0 điểm)',
    ]),
    timeAllocation: Object.freeze({
      readingMinutes: 25,
      shortWritingMinutes: 25,
      longWritingMinutes: 65,
      reviewMinutes: 5,
    }),
    timerPresets: Object.freeze([
      { minutes: 20, label: 'Đoạn ~200 chữ (20 phút)' },
      { minutes: 60, label: 'Bài ~600 chữ (60 phút)' },
      { minutes: 120, label: 'Đề thi THPT (120 phút)' },
    ]),
    sourceNote: 'Theo định dạng đề thi tốt nghiệp THPT môn Ngữ văn của Bộ GD&ĐT (áp dụng từ 2025, Chương trình GDPT 2018).',
  });

  window.VANFLOW_EXAM_CONFIG = EXAM_CONFIG;
  if (window.VANFLOW_TOOLKIT && typeof window.VANFLOW_TOOLKIT.applyExamConfig === 'function') {
    window.VANFLOW_TOOLKIT.applyExamConfig(EXAM_CONFIG);
  }

  function syncExamLabels(root = document) {
    root.querySelectorAll('[data-exam-label]').forEach((el) => {
      const key = el.dataset.examLabel;
      if (key === 'short') el.textContent = EXAM_CONFIG.shortLabel;
      else if (key === 'compact') el.textContent = EXAM_CONFIG.compactBadge;
      else if (key === 'program') el.textContent = EXAM_CONFIG.programLabel;
      else if (key === 'source') el.textContent = EXAM_CONFIG.sourceNote;
      else if (key === 'duration') el.textContent = `${EXAM_CONFIG.durationMinutes} phút`;
      else if (key === 'reading-score') el.textContent = `${EXAM_CONFIG.readingScore}đ`;
      else if (key === 'writing-score') el.textContent = `${EXAM_CONFIG.writingScore}đ`;
      else if (key === 'presets') el.textContent = EXAM_CONFIG.timerPresets.map((p) => p.minutes).join('/') + ' phút';
    });
  }

  /* 0. BỘ BIỂU TƯỢNG SVG NỘI TUYẾN ĐỒNG BỘ (THAY THẾ EMOJI TRÊN TOÀN HỆ THỐNG) */
  const SVG_ICONS = {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M18 6 6 18M6 6l12 12"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    zoom: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M11 8v6M8 11h6"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    'eye-off': '<path d="M9.9 4.2A10.9 10.9 0 0 1 12 4c6.5 0 10 8 10 8a17 17 0 0 1-3.2 4.3M6.6 6.6A17.3 17.3 0 0 0 2 12s3.5 8 10 8a10.4 10.4 0 0 0 5.4-1.5"/><path d="m2 2 20 20"/>',
    chart: '<path d="M4 19h16M7 16v-5M12 16V8M17 16v-8"/>',
    map: '<path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2V6Z"/><path d="M9 4v14M15 6v14"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.5"/><path d="M17.5 14.2a5 5 0 0 1 4 4.8"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22V5.5Z"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20"/>',
    puzzle: '<path d="M19.4 12.6a2 2 0 1 0 0-3.2V6a1 1 0 0 0-1-1h-3.4a2 2 0 1 0-3.2 0H8a1 1 0 0 0-1 1v3.4a2 2 0 1 1 0 3.2V16a1 1 0 0 0 1 1h3.4a2 2 0 1 0 3.2 0H18a1 1 0 0 0 1-1v-3.4Z"/>',
    award: '<circle cx="12" cy="9" r="5"/><path d="M8.5 13.5 7 21l5-2.5L17 21l-1.5-7.5"/>',
    building: '<path d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
    tag: '<path d="m20.6 13.4-7.2 7.2a2 2 0 0 1-2.8 0L3 13V4h9l8.6 8.6a1.1 1.1 0 0 1 0 .8Z"/><circle cx="7.5" cy="8.5" r="1.2"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m16.2 7.8-2.1 6.3-6.3 2.1 2.1-6.3 6.3-2.1Z"/>',
    scroll: '<path d="M8 21h10a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2Z"/><path d="M10 8h6M10 12h6M10 16h4"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.1 0l2.8-2.8a5 5 0 0 0-7.1-7.1L11 4.9"/><path d="M14 11a5 5 0 0 0-7.1 0L4.1 13.8a5 5 0 0 0 7.1 7.1L13 19.1"/>',
    spark: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z"/>',
    flame: '<path d="M12 3s5 4.2 5 9a5 5 0 1 1-10 0c0-2.3 1.1-4.3 2.3-5.8.2 1.7 1.2 2.8 2.2 3.3-.2-2.4.5-4.7.5-6.5Z"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.7.5 1 1.3 1 2.1h5c0-.8.3-1.6 1-2.1A6 6 0 0 0 12 3Z"/>',
    bookmark: '<path d="M6 4h12v17l-6-4-6 4V4Z"/>',
    gem: '<path d="M6 4h12l4 5-10 11L2 9l4-5Z"/><path d="M2 9h20M12 20 8 9l4-5 4 5-4 11Z"/>',
    shuffle: '<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
    scale: '<path d="M12 3v18M5 7h14M6 7l-3 6h6l-3-6ZM18 7l-3 6h6l-3-6ZM8 21h8"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 15-5-5L5 20"/>',
    send: '<path d="m22 2-7 20-4-9-9-4 20-7Z"/><path d="M22 2 11 13"/>',
    'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6"/>',
    'grip': '<path d="M5 9h14M5 15h14"/>',
    'refresh': '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  };

  function icon(name, extraClass = '') {
    const body = SVG_ICONS[name] || SVG_ICONS.scroll;
    const cls = extraClass ? `vf-icon ${extraClass}` : 'vf-icon';
    return `<svg class="${cls}" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  /* 0B. BÌA SÁCH CSS/SVG MẪU 2 (PHỐI SẮC BẮC ÂU NORD) CHO TOÀN BỘ 50 TÁC PHẨM */
  const COVER_TONES = {
    1: { tone: '#356396', motif: '<circle cx="276" cy="44" r="28" fill="none" stroke="currentColor" stroke-opacity="0.16" stroke-width="1.4"/><path d="M236 172 Q276 146 316 172" fill="none" stroke="currentColor" stroke-opacity="0.16" stroke-width="1.6"/>' },
    2: { tone: '#2D7F85', motif: '<path d="M180 170 Q235 120 315 152" fill="none" stroke="currentColor" stroke-opacity="0.16" stroke-width="2"/><path d="M195 184 Q248 142 320 168" fill="none" stroke="currentColor" stroke-opacity="0.12" stroke-width="1.4"/>' },
    3: { tone: '#4C566A', motif: '<path d="M232 24 H298 V78 H232 Z" fill="none" stroke="currentColor" stroke-opacity="0.15" stroke-width="1.4"/><path d="M244 36 H286 V66 H244 Z" fill="none" stroke="currentColor" stroke-opacity="0.11" stroke-width="1.2"/>' },
    4: { tone: '#9C4F3E', motif: '<path d="M220 14 H306 V186 H220" fill="none" stroke="currentColor" stroke-opacity="0.14" stroke-width="1.2"/><circle cx="282" cy="40" r="22" fill="none" stroke="currentColor" stroke-opacity="0.15" stroke-width="1.2"/>' },
    5: { tone: '#3E6B58', motif: '<path d="M244 168 Q272 130 300 168" fill="none" stroke="currentColor" stroke-opacity="0.16" stroke-width="1.6"/><circle cx="272" cy="42" r="18" fill="none" stroke="currentColor" stroke-opacity="0.14" stroke-width="1.2"/>' },
    6: { tone: '#516585', motif: '<path d="M210 34 Q256 14 304 34 M210 170 Q256 150 304 170" fill="none" stroke="currentColor" stroke-opacity="0.16" stroke-width="1.5"/>' },
  };

  function formatCoverVolume(work) {
    const raw = String((work && work.textbookVolume) || '').trim();
    if (raw) {
      return raw.replace(/^SGK Ngữ văn\s*/i, 'Văn ').replace(/\s*—\s*/g, ' · ');
    }
    return work && work.gradeLevel ? `Văn ${work.gradeLevel}` : 'Ngữ văn THPT';
  }

  /**
   * Dựng bìa sách CSS/SVG thống nhất (Mẫu 2: Bìa gáy vải hai tông & đai giấy ngà).
   * Hiển thị rõ: tên tác phẩm, tác giả, thể loại, tập SGK — không phụ thuộc ảnh chụp ngoài.
   */
  function renderBookCover(work, genreName = 'Ngữ văn THPT', options = {}) {
    const w = work || {};
    const genreId = Number(w.genreId) || 1;
    const preset = COVER_TONES[genreId] || COVER_TONES[1];
    const volShort = formatCoverVolume(w);
    const volFull = w.textbookVolume ? String(w.textbookVolume).replace(/\s*—\s*Tập\s*\d+/i, '') : `SGK Ngữ văn ${w.gradeLevel || 'THPT'}`;
    const sizeCls = options.size ? ` vf-cover--${options.size}` : '';
    const extraCls = options.className ? ` ${options.className}` : '';
    const ariaLabel = `Bìa sách ${w.title || 'Tác phẩm'} — ${w.author || ''} (${genreName}, ${volShort})`;

    return `
      <div class="vf-cover${sizeCls}${extraCls}" style="--cover-tone:${preset.tone};" role="img" aria-label="${escapeHtml(ariaLabel)}">
        <svg class="vf-cover__motif" viewBox="0 0 320 200" aria-hidden="true">${preset.motif}</svg>
        <div class="vf-cover__top">
          <span class="vf-cover__genre">${escapeHtml(genreName)}</span>
          <span class="vf-cover__vol">${escapeHtml(volShort)}</span>
        </div>
        <div class="vf-cover__band">
          <div class="vf-cover__title">${escapeHtml(w.title || 'Tác phẩm Ngữ văn')}</div>
          <div class="vf-cover__author">${escapeHtml(w.author || 'Tác giả dân gian')}</div>
        </div>
        <div class="vf-cover__foot">
          <span>Tủ sách VănFlow</span>
          <span>${escapeHtml(volFull)}</span>
        </div>
      </div>
    `;
  }

  function renderBrandMarkHtml() {
    return `<img class="brand-logo__seal" src="${asset('assets/icons/heritage/vanflow-seal.svg?v=2.15')}" alt="" aria-hidden="true" width="34" height="34">`;
  }

  /* 1. XỬ LÝ ĐƯỜNG DẪN TRANG & TÀI NGUYÊN TĨNH */
  function isInsidePagesDir() {
    return window.location.pathname.replace(/\\/g, '/').includes('/pages/');
  }

  function url(fileName) {
    return window.VanFlowAuth.resolvePageUrl(fileName);
  }

  function asset(relPath) {
    const clean = String(relPath || '').replace(/^(\.\.\/|\.\/|\/)/, '');
    return isInsidePagesDir() ? `../${clean}` : clean;
  }

  /* 2. CHỐNG XSS, XỬ LÝ NGÀY ĐỊA PHƯƠNG KHÔNG LỆCH MÚI GIỜ, ĐẾM TỪ & CLIPBOARD */
  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[ch]));
  }

  /** Chuẩn hóa đối tượng Date sang khóa ngày lịch địa phương YYYY-MM-DD (không dùng UTC toISOString) */
  function getLocalDateKey(dateInput = new Date()) {
    const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
    if (Number.isNaN(d.getTime())) return '';
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  /** Tách và xác thực khóa ngày thuần YYYY-MM-DD (tránh ngày không hợp lệ như 2026-02-31) */
  function parseDateKey(dateKey) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateKey || '').trim());
    if (!m) return null;
    const year = Number(m[1]);
    const month = Number(m[2]);
    const day = Number(m[3]);
    const probe = new Date(year, month - 1, day);
    if (probe.getFullYear() !== year || probe.getMonth() !== month - 1 || probe.getDate() !== day) {
      return null;
    }
    return { year, month, day };
  }

  /**
   * Trích khóa ngày YYYY-MM-DD an toàn từ:
   * - chuỗi date-only 'YYYY-MM-DD'
   * - chuỗi hạn nộp cũ kiểu 'YYYY-MM-DDT23:59:00.000Z' hoặc 'YYYY-MM-DDT00:00:00.000Z' (giữ nguyên ngày lịch, không lệch +1 ngày tại Việt Nam)
   * - dấu thời gian sự kiện thực tế (createdAt/updatedAt) hoặc đối tượng Date (quy đổi theo lịch địa phương).
   */
  function extractDateKey(raw) {
    if (!raw) return '';
    if (raw instanceof Date) return getLocalDateKey(raw);
    const str = String(raw).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
      return parseDateKey(str) ? str : '';
    }
    const legacyDueMatch = /^(\d{4}-\d{2}-\d{2})T(?:23:59(?::\d{2}(?:\.\d+)?)?|00:00(?::00(?:\.000)?)?)(?:Z|[+-]\d{2}:\d{2})$/.exec(str);
    if (legacyDueMatch && parseDateKey(legacyDueMatch[1])) {
      return legacyDueMatch[1];
    }
    const d = new Date(str);
    if (Number.isNaN(d.getTime())) return '';
    return getLocalDateKey(d);
  }

  /** Cộng/trừ số ngày lịch địa phương và trả về YYYY-MM-DD */
  function addLocalDays(base = new Date(), deltaDays = 0) {
    const baseKey = extractDateKey(base) || getLocalDateKey(new Date());
    const parts = parseDateKey(baseKey);
    if (!parts) return getLocalDateKey(new Date());
    const target = new Date(parts.year, parts.month - 1, parts.day + Number(deltaDays || 0));
    return getLocalDateKey(target);
  }

  /** Tính hiệu số ngày lịch chính xác (không bị lệch bởi DST hay múi giờ) */
  function diffCalendarDays(fromKey, toKey) {
    const a = parseDateKey(extractDateKey(fromKey));
    const b = parseDateKey(extractDateKey(toKey));
    if (!a || !b) return null;
    const utcA = Date.UTC(a.year, a.month - 1, a.day);
    const utcB = Date.UTC(b.year, b.month - 1, b.day);
    return Math.round((utcB - utcA) / 86400000);
  }

  /** So sánh hai hạn nộp dạng ngày lịch: trả về -1 | 0 | 1 (hoặc null nếu không hợp lệ) */
  function compareDateKeys(a, b) {
    const ka = extractDateKey(a);
    const kb = extractDateKey(b);
    if (!ka || !kb) return null;
    if (ka < kb) return -1;
    if (ka > kb) return 1;
    return 0;
  }

  /**
   * Kiểm tra đã quá hạn nộp hay chưa theo ngày lịch địa phương:
   * Trong suốt ngày hạn nộp (tới 23:59:59 giờ địa phương) vẫn tính là Đúng hạn;
   * Sang ngày lịch kế tiếp (todayKey > dueKey) mới tính là Trễ hạn.
   */
  function isDueDatePassed(dueDateStr, now = new Date()) {
    const dueKey = extractDateKey(dueDateStr);
    if (!dueKey) return false;
    const todayKey = getLocalDateKey(now);
    return Boolean(todayKey && todayKey > dueKey);
  }

  function formatDate(isoOrDateOnly) {
    if (!isoOrDateOnly) return '—';
    const str = String(isoOrDateOnly).trim();
    const isDateOnlyOrLegacyDue =
      /^\d{4}-\d{2}-\d{2}$/.test(str) ||
      /^(\d{4}-\d{2}-\d{2})T(?:23:59(?::\d{2}(?:\.\d+)?)?|00:00(?::00(?:\.000)?)?)(?:Z|[+-]\d{2}:\d{2})$/.test(str);

    if (isDateOnlyOrLegacyDue) {
      const parts = parseDateKey(extractDateKey(str));
      if (parts) {
        return `${String(parts.day).padStart(2, '0')}/${String(parts.month).padStart(2, '0')}/${parts.year}`;
      }
    }

    const d = new Date(isoOrDateOnly);
    if (Number.isNaN(d.getTime())) return str;
    return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  function legacyCopyText(val) {
    const previousFocus = document.activeElement;
    const ta = document.createElement('textarea');
    ta.value = val;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;pointer-events:none;';
    document.body.appendChild(ta);
    ta.focus({ preventScroll: true });
    ta.select();
    try {
      ta.setSelectionRange(0, val.length);
    } catch (_) {}
    let ok = false;
    try {
      ok = Boolean(document.execCommand && document.execCommand('copy'));
    } catch (_) {
      ok = false;
    } finally {
      ta.remove();
      if (previousFocus && typeof previousFocus.focus === 'function' && previousFocus.isConnected) {
        try {
          previousFocus.focus({ preventScroll: true });
        } catch (_) {}
      }
    }
    return ok;
  }

  /**
   * Tiện ích sao chép Clipboard dùng chung toàn hệ thống (Async Clipboard API + fallback execCommand).
   * Chỉ thông báo thành công khi thao tác sao chép thực sự thành công; báo lỗi rõ nếu trình duyệt từ chối.
   */
  async function copyToClipboard(text, options = {}) {
    const val = String(text ?? '');
    const opts = typeof options === 'string' ? { successMessage: options } : (options || {});
    if (!val) {
      const msg = opts.errorMessage || 'Không có nội dung để sao chép.';
      if (!opts.silent) toast(msg, 'error');
      return { ok: false, method: 'none', error: new Error('Empty clipboard text') };
    }

    let lastErr = null;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(val);
        if (!opts.silent) toast(opts.successMessage || 'Đã sao chép vào bộ nhớ tạm!', 'success');
        return { ok: true, method: 'clipboard-api', error: null };
      } catch (err) {
        lastErr = err;
      }
    }

    const fallbackOk = legacyCopyText(val);
    if (fallbackOk) {
      if (!opts.silent) toast(opts.successMessage || 'Đã sao chép vào bộ nhớ tạm!', 'success');
      return { ok: true, method: 'execCommand', error: null };
    }

    const failMsg =
      opts.errorMessage ||
      'Không thể sao chép tự động (trình duyệt không hỗ trợ hoặc đã chặn quyền Clipboard). Hãy bôi đen nội dung và nhấn Ctrl+C.';
    if (!opts.silent) toast(failMsg, 'error');
    return { ok: false, method: 'failed', error: lastErr || new Error('Clipboard copy failed') };
  }

  function countWords(text) {
    return String(text ?? '')
      .trim()
      .split(/\s+/)
      .filter((w) => w.length > 0).length;
  }

  /* 2B. CHUẨN HÓA BẢN GHI BÀI NỘP NGHỊ LUẬN (DÙNG CHUNG CHO HỌC SINH & GIÁO VIÊN) */
  const COMPLETED_ESSAY_STATUSES = Object.freeze(['submitted', 'late', 'graded']);

  function parseTimestampMs(raw) {
    if (!raw) return 0;
    const ms = Date.parse(String(raw));
    return Number.isFinite(ms) ? ms : 0;
  }

  function isCompletedEssayStatus(status) {
    return COMPLETED_ESSAY_STATUSES.includes(String(status || ''));
  }

  function isNonDraftSubmission(sub) {
    return Boolean(sub && sub.status !== 'draft' && sub.status !== 'archived');
  }

  /**
   * So sánh 2 bản ghi bài nộp theo thứ tự mới nhất trước (tất định 100%):
   * 1) Dấu thời gian mới nhất trong (updatedAt, submittedAt, createdAt)
   * 2) Lần lượt so sánh updatedAt -> submittedAt -> createdAt
   * 3) Tie-breaker tất định khi mốc thời gian trùng nhau: id số lớn hơn, sau đó chuỗi id.
   */
  function compareSubmissionsDesc(a, b) {
    if (a === b) return 0;
    if (!a) return 1;
    if (!b) return -1;

    const aUpd = parseTimestampMs(a.updatedAt);
    const aSub = parseTimestampMs(a.submittedAt);
    const aCrt = parseTimestampMs(a.createdAt);
    const aPrimary = Math.max(aUpd, aSub, aCrt);

    const bUpd = parseTimestampMs(b.updatedAt);
    const bSub = parseTimestampMs(b.submittedAt);
    const bCrt = parseTimestampMs(b.createdAt);
    const bPrimary = Math.max(bUpd, bSub, bCrt);

    if (bPrimary !== aPrimary) return bPrimary - aPrimary;
    if (bUpd !== aUpd) return bUpd - aUpd;
    if (bSub !== aSub) return bSub - aSub;
    if (bCrt !== aCrt) return bCrt - aCrt;

    const aIdNum = Number(a.id);
    const bIdNum = Number(b.id);
    if (Number.isFinite(aIdNum) && Number.isFinite(bIdNum) && bIdNum !== aIdNum) {
      return bIdNum - aIdNum;
    }
    return String(b.id ?? '').localeCompare(String(a.id ?? ''));
  }

  function pairKey(taskId, studentId) {
    return `${Number(taskId)}:${Number(studentId)}`;
  }

  /**
   * Nhóm bài nộp theo từng cặp (taskId, studentId), chọn đúng 1 bản ghi mới nhất
   * và vẫn bảo toàn toàn bộ lịch sử các lần nộp trước trong attemptsByKey.
   */
  function normalizeSubmissions(submissions, options = {}) {
    const includeDrafts = options.includeDrafts !== false;
    const includeArchived = Boolean(options.includeArchived);
    const list = Array.isArray(submissions) ? submissions : [];

    const filtered = list.filter((s) => {
      if (!s || s.taskId == null || s.studentId == null) return false;
      if (!includeArchived && s.status === 'archived') return false;
      if (!includeDrafts && s.status === 'draft') return false;
      return true;
    });

    const attemptsByKey = new Map();
    filtered.forEach((s) => {
      const k = pairKey(s.taskId, s.studentId);
      if (!attemptsByKey.has(k)) attemptsByKey.set(k, []);
      attemptsByKey.get(k).push(s);
    });

    const latestByKey = new Map();
    attemptsByKey.forEach((arr, k) => {
      arr.sort(compareSubmissionsDesc);
      latestByKey.set(k, arr[0]);
    });

    const latestList = Array.from(latestByKey.values()).sort(compareSubmissionsDesc);

    return {
      latestByKey,
      latestList,
      attemptsByKey,
      totalAttempts: filtered.length,
      getLatest(taskId, studentId) {
        return latestByKey.get(pairKey(taskId, studentId)) || null;
      },
      getAttempts(taskId, studentId) {
        return attemptsByKey.get(pairKey(taskId, studentId)) || [];
      },
    };
  }

  /** Thống kê chuẩn cho 1 đề viết: phân biệt rõ học sinh duy nhất, tổng lượt nộp và bài đã chấm */
  function summarizeTaskSubmissions(submissions, taskId, classStudentIds = null) {
    const allowedSet = classStudentIds
      ? new Set(Array.from(classStudentIds).map((id) => Number(id)))
      : null;

    const relevant = (Array.isArray(submissions) ? submissions : []).filter((s) => {
      if (!s || Number(s.taskId) !== Number(taskId)) return false;
      if (!isNonDraftSubmission(s)) return false;
      if (allowedSet && !allowedSet.has(Number(s.studentId))) return false;
      return true;
    });

    const norm = normalizeSubmissions(relevant, { includeDrafts: false, includeArchived: false });
    const latestByStudent = new Map();
    const attemptsByStudent = new Map();

    norm.attemptsByKey.forEach((arr) => {
      const sid = Number(arr[0].studentId);
      latestByStudent.set(sid, arr[0]);
      attemptsByStudent.set(sid, arr);
    });

    const uniqueStudentsSubmitted = latestByStudent.size;
    const totalSubmissionAttempts = norm.totalAttempts;
    const uniqueStudentsGraded = Array.from(latestByStudent.values()).filter(
      (s) => s.status === 'graded' || typeof s.score === 'number'
    ).length;
    const gradedAttempts = relevant.filter((s) => s.status === 'graded' || typeof s.score === 'number').length;

    return {
      uniqueStudentsSubmitted,
      totalSubmissionAttempts,
      uniqueStudentsGraded,
      gradedAttempts,
      latestByStudent,
      attemptsByStudent,
      latestList: norm.latestList,
    };
  }

  // Tách trạng thái xử lý bài khỏi thời điểm nộp và phạm vi lớp.
  function inGradingScope(task, student) {
    return student?.role === 'student' && student.status === 'active' && task && ['open', 'closed'].includes(task.status)
      && (task.class === 'Luyện chung' || Boolean(student.class && student.class === task.class));
  }

  function needsGrading(s) {
    return ['submitted', 'late'].includes(s.status) && !Number.isFinite(s.score);
  }

  function wasLate(s, task) {
    if (typeof s.wasLate === 'boolean') return s.wasLate;
    return s.status === 'late' || !!(s.submittedAt && task?.dueDate && isDueDatePassed(task.dueDate, new Date(s.submittedAt)));
  }

  function submissionBadges(s, task) {
    const status = s.status === 'late' ? (needsGrading(s) ? 'submitted' : 'graded') : s.status;
    return statusBadge(status) + (wasLate(s, task) ? ' ' + statusBadge('late') : '');
  }

  function readEssayDraft(studentId, taskId) {
    try {
      const value = JSON.parse(localStorage.getItem(`vanflow_essay_autosave_v1_${studentId}_${taskId}`));
      return typeof value?.content === 'string' ? value : null;
    } catch (_) { return null; }
  }

  // Số câu riêng và đề đang mở được tính cùng cách ở kho tác phẩm và phòng đọc.
  function studyAvailability(questions, tasks, viewer) {
    const counts = new Map();
    for (const q of questions) {
      if (q.status !== 'active') continue;
      const id = Number(q.workId);
      counts.set(id, (counts.get(id) || 0) + 1);
    }
    const open = tasks.filter(t => t.status === 'open'
      && (viewer?.role !== 'student' || window.VF.isAssignedTask(t, viewer)));
    return workId => {
      const count = counts.get(Number(workId)) || 0;
      const group = open.filter(t => Number(t.workId) === Number(workId));
      const shared = group.some(t => t.class === 'Luyện chung');
      const task = shared ? 'Luyện chung' : group.length ? 'Đề lớp ' + group[0].class : 'Chưa có đề mở';
      const quiz = count ? 'Quiz riêng · ' + count + ' câu' : 'Chưa có quiz riêng';
      return { count, ready: count > 0 && group.length > 0, hasOpenTask: group.length > 0, task, quiz };
    };
  }

  const submissionsUtil = {
    inGradingScope, needsGrading, wasLate, badges: submissionBadges,
    COMPLETED_ESSAY_STATUSES,
    parseTimestampMs,
    isCompletedEssayStatus,
    isNonDraftSubmission,
    compareDesc: compareSubmissionsDesc,
    normalize: normalizeSubmissions,
    summarizeTask: summarizeTaskSubmissions,
    getLatestForPair(list, taskId, studentId, options = {}) {
      return normalizeSubmissions(list, options).getLatest(taskId, studentId);
    },
  };

  /* 3. BẢN ĐỒ 10+ TRẠNG THÁI NGHIỆP VỤ BẮT BUỘC */
  const STATUS_CONFIG = {
    active:    { label: 'Hoạt động',         cls: 'badge--success' },
    published: { label: 'Đã xuất bản',       cls: 'badge--success' },
    visible:   { label: 'Hiển thị',          cls: 'badge--success' },
    graded:    { label: 'Đã chấm điểm',      cls: 'badge--success' },
    done:      { label: 'Hoàn thành',        cls: 'badge--success' },
    completed: { label: 'Hoàn thành',        cls: 'badge--success' },

    pending:   { label: 'Chờ duyệt',         cls: 'badge--warning' },
    submitted: { label: 'Đang chờ chấm',     cls: 'badge--warning' },
    open:      { label: 'Đang mở nộp',       cls: 'badge--primary' },

    rejected:  { label: 'Bị từ chối',        cls: 'badge--danger' },
    revision:  { label: 'Yêu cầu viết lại',  cls: 'badge--danger' },
    late:      { label: 'Nộp trễ hạn',       cls: 'badge--danger' },

    draft:     { label: 'Bản nháp',          cls: 'badge--neutral' },
    closed:    { label: 'Đã đóng đề',        cls: 'badge--neutral' },
    cancelled: { label: 'Đã hủy',            cls: 'badge--neutral' },
    archived:  { label: 'Đã lưu trữ',        cls: 'badge--neutral' },
    disabled:  { label: 'Vô hiệu hóa',       cls: 'badge--neutral' },
  };

  function statusLabel(status) {
    const cfg = STATUS_CONFIG[status];
    return cfg ? cfg.label : (status || 'Không rõ');
  }

  function statusBadge(status) {
    const cfg = STATUS_CONFIG[status] || { label: status || 'Không rõ', cls: 'badge--neutral' };
    return `<span class="badge ${cfg.cls}">${escapeHtml(cfg.label)}</span>`;
  }

  /* 4. QUẢN LÝ CHẾ ĐỘ SÁNG / TỐI & CHẾ ĐỘ TẬP TRUNG ĐỌC (READING MODE) */
  function getTheme() {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === 'dark' || stored === 'light') return stored;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function applySavedTheme() {
    const theme = getTheme();
    document.documentElement.setAttribute('data-theme', theme);
    return theme;
  }

  function toggleTheme() {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem(THEME_KEY, next);
    syncThemeButtons();
    return next;
  }

  function syncThemeButtons() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      const label = btn.dataset.themeLabelDark
        ? (isDark ? btn.dataset.themeLabelLight : btn.dataset.themeLabelDark)
        : (isDark ? 'Sáng' : 'Tối');
      btn.innerHTML = `${icon(isDark ? 'sun' : 'moon')} <span>${escapeHtml(label)}</span>`;
      btn.setAttribute('aria-pressed', String(isDark));
    });
  }

  const READING_MIN_REM = 0.92;
  const READING_MAX_REM = 1.44;
  const READING_DEFAULT_REM = 1.08;

  function applyReadingPrefs() {
    const savedSize = parseFloat(localStorage.getItem(READING_SIZE_KEY));
    const size = Number.isFinite(savedSize)
      ? Math.min(READING_MAX_REM, Math.max(READING_MIN_REM, savedSize))
      : READING_DEFAULT_REM;
    document.documentElement.style.setProperty('--reading-size', `${size.toFixed(2)}rem`);

    const fontMode = localStorage.getItem(READING_FONT_KEY) || 'serif';
    document.documentElement.style.setProperty(
      '--reading-font',
      fontMode === 'sans' ? 'var(--font-sans)' : 'var(--font-reading)'
    );
    return { size, fontMode };
  }

  function stepFontSize(deltaRem) {
    const cur = parseFloat(localStorage.getItem(READING_SIZE_KEY)) || READING_DEFAULT_REM;
    const next = Math.min(READING_MAX_REM, Math.max(READING_MIN_REM, +(cur + deltaRem).toFixed(2)));
    localStorage.setItem(READING_SIZE_KEY, String(next));
    applyReadingPrefs();
    return next;
  }

  function resetFontSize() {
    localStorage.setItem(READING_SIZE_KEY, String(READING_DEFAULT_REM));
    applyReadingPrefs();
    return READING_DEFAULT_REM;
  }

  function toggleReadingFont() {
    const cur = localStorage.getItem(READING_FONT_KEY) || 'serif';
    const next = cur === 'serif' ? 'sans' : 'serif';
    localStorage.setItem(READING_FONT_KEY, next);
    applyReadingPrefs();
    return next;
  }

  function toggleZenMode(forceState) {
    const next = typeof forceState === 'boolean' ? forceState : !document.body.classList.contains('is-reading-zen');
    document.body.classList.toggle('is-reading-zen', next);
    document.querySelectorAll('[data-zen-toggle]').forEach((btn) => {
      btn.innerHTML = next
        ? `${icon('close')} <span>Thoát tập trung (Esc)</span>`
        : `${icon('book')} <span>Tập trung đọc (Zen)</span>`;
      btn.setAttribute('aria-pressed', String(next));
    });
    return next;
  }

  // Cho phép nhấn phím Esc để thoát nhanh Chế độ Tập trung đọc hoặc ngăn kéo di động
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || document.querySelector('dialog[open], .vf-chat-panel.is-open')) return;
    if (document.body.classList.contains('is-reading-zen')) {
      toggleZenMode(false);
    }
    const guestDrawer = document.getElementById('vfGuestDrawer');
    if (guestDrawer && guestDrawer.classList.contains('is-open')) {
      closeGuestDrawer();
      const menuBtn = document.getElementById('vfGuestMenuBtn');
      if (menuBtn) menuBtn.focus();
    }
    closeSidebar();
  });

  // Ẩn nhẹ nút nổi góc dưới khi đang nhập liệu trên màn hình nhỏ để không che phím gửi
  document.addEventListener('focusin', (e) => {
    if (e.target && e.target.matches('input, textarea, select') && !e.target.closest('.vf-chat-panel')) {
      document.body.classList.add('vf-input-focused');
    }
  });
  document.addEventListener('focusout', () => {
    window.setTimeout(() => {
      const active = document.activeElement;
      const inField =
        active &&
        active.matches &&
        active.matches('input, textarea, select') &&
        !active.closest('.vf-chat-panel');
      if (!inField) document.body.classList.remove('vf-input-focused');
    }, 60);
  });

  /** Gắn thanh công cụ Chế độ Tập trung đọc (A- / A / A+ · Phông · Tối/Sáng · Zen) */
  function mountReadingToolbar(hostEl) {
    if (!hostEl) return;
    const { fontMode } = applyReadingPrefs();
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const isZen = document.body.classList.contains('is-reading-zen');

    hostEl.innerHTML = `
      <div class="reading-toolbar" role="region" aria-label="Công cụ Chế độ đọc tác phẩm">
        <div class="reading-toolbar__group">
          <span class="text-sm text-muted" style="font-weight:600;">Cỡ chữ đọc:</span>
          <button type="button" class="btn btn--sm" data-rd-act="smaller" aria-label="Giảm cỡ chữ">A−</button>
          <button type="button" class="btn btn--sm" data-rd-act="reset" aria-label="Cỡ chữ mặc định">A</button>
          <button type="button" class="btn btn--sm" data-rd-act="larger" aria-label="Tăng cỡ chữ">A+</button>
          <button type="button" class="btn btn--sm" data-rd-act="font">
            ${fontMode === 'serif' ? 'Phông: Có chân (Serif)' : 'Phông: Không chân (Sans)'}
          </button>
        </div>
        <div class="reading-toolbar__group">
          <button type="button" class="btn btn--sm" data-theme-toggle="1" data-theme-label-light="Giấy sáng" data-theme-label-dark="Đọc đêm" aria-pressed="${isDark}">
            ${icon(isDark ? 'sun' : 'moon')} <span>${isDark ? 'Giấy sáng' : 'Đọc đêm'}</span>
          </button>
          <button type="button" class="btn btn--primary btn--sm" data-zen-toggle="1" aria-pressed="${isZen}">
            ${isZen ? `${icon('close')} <span>Thoát tập trung (Esc)</span>` : `${icon('book')} <span>Tập trung đọc (Zen)</span>`}
          </button>
        </div>
      </div>
    `;

    if (!hostEl.dataset.vfReadingBound) {
      hostEl.dataset.vfReadingBound = '1';
      hostEl.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        if (btn.dataset.rdAct === 'smaller') {
          const sz = stepFontSize(-0.08);
          toast(`Đã giảm cỡ chữ đọc (${Math.round(sz * 100)}%).`);
        } else if (btn.dataset.rdAct === 'larger') {
          const sz = stepFontSize(0.08);
          toast(`Đã tăng cỡ chữ đọc (${Math.round(sz * 100)}%).`);
        } else if (btn.dataset.rdAct === 'reset') {
          resetFontSize();
          toast('Đã đặt lại cỡ chữ mặc định.');
        } else if (btn.dataset.rdAct === 'font') {
          const mode = toggleReadingFont();
          btn.textContent = mode === 'serif' ? 'Phông: Có chân (Serif)' : 'Phông: Không chân (Sans)';
          toast(mode === 'serif' ? 'Đang dùng phông chữ có chân cổ điển.' : 'Đang dùng phông không chân hiện đại.');
        } else if (btn.dataset.themeToggle) {
          toggleTheme();
        } else if (btn.dataset.zenToggle) {
          const on = toggleZenMode();
          toast(on ? 'Đã bật Chế độ Tập trung đọc — nhấn Esc để thoát.' : 'Đã thoát Chế độ Tập trung đọc.');
        }
      });
    }
  }

  /* 5. THÀNH PHẦN KHỐI TRÍCH DẪN (BLOCKQUOTE) & GALLERY MINH HỌA + LIGHTBOX */
  function renderBlockquote(quoteOrText, source) {
    let text = quoteOrText;
    let cite = source;
    if (quoteOrText && typeof quoteOrText === 'object') {
      text = quoteOrText.text || '';
      cite = cite || quoteOrText.source || '';
    }
    if (!text) return '';
    return `
      <blockquote class="literary-quote">
        <p class="literary-quote__text">${escapeHtml(text)}</p>
        ${cite ? `<cite class="literary-quote__cite">— ${escapeHtml(cite)}</cite>` : ''}
      </blockquote>
    `;
  }

  function ensureLightboxDialog() {
    let dlg = document.getElementById('vfGalleryLightbox');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'vfGalleryLightbox';
      dlg.className = 'vf-modal';
      dlg.setAttribute('aria-labelledby', 'vfLightboxTitle');
      dlg.innerHTML = `
        <div class="flex-between mb-2">
          <h2 id="vfLightboxTitle" class="card__title">Minh họa tác phẩm</h2>
          <button type="button" class="btn btn--sm" data-close-lb="1" aria-label="Đóng xem ảnh">${icon('close')} <span>Đóng</span></button>
        </div>
        <img id="vfLightboxImg" src="" alt="" style="width:100%; height:auto; border-radius:var(--radius-sm); border:1px solid var(--border-color); display:block;">
        <p id="vfLightboxCaption" class="text-sm text-muted mt-2" style="margin-bottom:0;"></p>
        <p id="vfLightboxCredit" class="gallery-card__credit mt-1" hidden></p>
      `;
      dlg.addEventListener('click', (e) => {
        if (e.target === dlg || e.target.closest('[data-close-lb]')) dlg.close();
      });
      document.body.appendChild(dlg);
    }
    return dlg;
  }

  function renderGalleryGrid(containerEl, items, emptyDesc = 'Chưa có tranh minh họa cho tác phẩm này.') {
    if (!containerEl) return;
    if (!items || !items.length) {
      renderEmpty(containerEl, 'Chưa có hình minh họa', emptyDesc);
      return;
    }

    const countCls = items.length === 1
      ? ' gallery-grid--count-1'
      : items.length === 2
        ? ' gallery-grid--count-2'
        : '';

    containerEl.innerHTML = `
      ${items.length > 1 ? '<p class="gallery-swipe-hint text-sm text-muted">Vuốt ngang để xem thêm minh họa →</p>' : ''}
      <div class="gallery-grid${countCls}">
        ${items
          .map(
            (g, idx) => {
              const creditText = String(g.credit || '').trim();
              return `
          <article class="gallery-card">
            <div class="gallery-card__media">
              <img src="${asset(g.image)}" alt="${escapeHtml(g.title)}" loading="lazy" decoding="async">
            </div>
            <div class="gallery-card__body">
              <span class="gallery-card__cat text-sm">${escapeHtml(g.category || 'Minh họa')}</span>
              <h3 class="card__title" style="font-size:1rem;">${escapeHtml(g.title)}</h3>
              <p class="gallery-card__caption text-sm text-muted">${escapeHtml(g.caption || '')}</p>
              ${creditText ? `<p class="gallery-card__credit">Nguồn ảnh: ${escapeHtml(creditText)}</p>` : ''}
              <div class="gallery-card__footer">
                <span class="text-sm text-muted">Minh họa tác phẩm</span>
                <button type="button" class="btn btn--sm" data-open-lb="${idx}">${icon('zoom')} <span>Phóng to</span></button>
              </div>
            </div>
          </article>`;
            }
          )
          .join('')}
      </div>
    `;

    containerEl.querySelectorAll('[data-open-lb]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = items[Number(btn.dataset.openLb)];
        if (!item) return;
        const dlg = ensureLightboxDialog();
        document.getElementById('vfLightboxTitle').textContent = item.title;
        const img = document.getElementById('vfLightboxImg');
        img.src = asset(item.image);
        img.alt = item.title;
        document.getElementById('vfLightboxCaption').textContent = item.caption || '';
        const creditEl = document.getElementById('vfLightboxCredit');
        if (creditEl) {
          const creditText = String(item.credit || '').trim();
          creditEl.textContent = creditText ? `Nguồn ảnh: ${creditText}` : '';
          creditEl.hidden = !creditText;
        }
        if (typeof dlg.showModal === 'function') dlg.showModal();
      });
    });
  }

  /* 6. KHUNG BỐ CỤC CHUNG: GUEST HEADER (CÓ MENU VĂN 10/11/12 & CHUYÊN ĐỀ) + ROLE SIDEBAR */
  const NAV_BY_ROLE = {
    student: [
      { key: 'student-dashboard', icon: 'chart',  label: 'Tiến độ học tập',       file: 'student-dashboard.html' },
      { key: 'student-work-view', icon: 'map',    label: 'Đọc hiểu & Bản đồ SVG', file: 'student-work-view.html' },
      { key: 'student-outline',   icon: 'list',   label: 'Lập dàn ý theo bước',   file: 'student-outline.html' },
      { key: 'student-writing',   icon: 'pen',    label: 'Nghị luận & Nộp bài',   file: 'student-writing.html' },
      { key: 'student-quiz',      icon: 'target', label: 'Quiz ôn tập nhanh',     file: 'student-quiz.html' },
      { key: 'profile',           icon: 'user',   label: 'Hồ sơ cá nhân',         file: 'profile.html' },
    ],
    teacher: [
      { key: 'teacher-dashboard',     icon: 'chart',  label: 'Tổng quan lớp học',            file: 'teacher-dashboard.html' },
      { key: 'teacher-work-manage',   icon: 'book',   label: 'Tác phẩm, Bản đồ & Gallery',   file: 'teacher-work-manage.html' },
      { key: 'teacher-outline-build', icon: 'puzzle', label: 'Khung dàn ý gợi ý',            file: 'teacher-outline-build.html' },
      { key: 'teacher-assignment',    icon: 'pen',    label: 'Giao & theo dõi bài viết',     file: 'teacher-assignment.html' },
      { key: 'teacher-grading',       icon: 'award',  label: 'Chấm bài theo tiêu chí',       file: 'teacher-grading.html' },
      { key: 'profile',               icon: 'user',   label: 'Hồ sơ cá nhân',                file: 'profile.html' },
    ],
    admin: [
      { key: 'admin-dashboard',       icon: 'building', label: 'Quản trị hệ thống',              file: 'admin-dashboard.html' },
      { key: 'admin-user-management', icon: 'users',    label: 'Quản lý tài khoản & Duyệt GV',   file: 'admin-user-management.html' },
      { key: 'admin-config',          icon: 'settings', label: 'Cấu hình, Thể loại & Chủ đề',    file: 'admin-config.html' },
      { key: 'profile',               icon: 'user',     label: 'Hồ sơ cá nhân',                  file: 'profile.html' },
    ],
  };

  /** Dựng hộp thoại "Công cụ demo" dùng chung trên mọi trang (giữ nguyên ID các điều khiển) */
  function ensureDemoPanel() {
    const user = window.VanFlowAuth.getCurrentUser();
    const curRole = user ? user.role : 'guest';
    const demoState = window.VanFlowAPI ? window.VanFlowAPI.getDemoState() : 'normal';
    const modeLabel = window.VanFlowAPI ? window.VanFlowAPI.getModeLabel() : 'LocalStorage';

    let dlg = document.getElementById('vfDemoPanel');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'vfDemoPanel';
      dlg.className = 'vf-modal vf-demo-panel';
      dlg.setAttribute('aria-labelledby', 'vfDemoPanelTitle');
      dlg.innerHTML = `
        <div class="vf-demo-panel__head">
          <div>
            <h2 id="vfDemoPanelTitle" class="card__title" style="margin:0;">Công cụ demo</h2>
            <p class="text-sm text-muted" style="margin:2px 0 0;">Chuyển vai trò, giả lập trạng thái dữ liệu và khôi phục mẫu kiểm thử.</p>
          </div>
          <button type="button" class="btn btn--sm" data-close-demo="1" aria-label="Đóng bảng Công cụ demo">${icon('close')} <span>Đóng</span></button>
        </div>

        <div class="vf-demo-panel__body">
          <div class="form-group">
            <label class="form-label" for="vfQuickRole">Chuyển nhanh vai trò kiểm thử</label>
            <select id="vfQuickRole" class="form-control" title="Chuyển nhanh vai trò kiểm thử">
              <option value="guest">Vai trò: Khách</option>
              <option value="student">Demo: Học sinh (12A1)</option>
              <option value="teacher">Demo: Giáo viên</option>
              <option value="admin">Demo: Quản trị viên</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label" for="vfDemoState">Giả lập trạng thái dữ liệu</label>
            <select id="vfDemoState" class="form-control" title="Kiểm thử trạng thái Bình thường / Rỗng / Lỗi">
              <option value="normal">Bình thường</option>
              <option value="slow">Giả lập: Mạng chậm</option>
              <option value="empty">Giả lập: Rỗng</option>
              <option value="error">Giả lập: Lỗi</option>
            </select>
          </div>

          <div class="vf-demo-panel__reset">
            <div class="flex-between" style="gap:8px;">
              <span class="text-sm text-muted">Đưa toàn bộ dữ liệu mẫu về mặc định ban đầu</span>
              <button type="button" id="vfResetDbBtn" class="btn btn--sm" title="Khôi phục dữ liệu mẫu ban đầu">${icon('refresh')} <span>Khôi phục dữ liệu</span></button>
            </div>
            <div id="vfResetConfirmBox" class="vf-reset-confirm" role="alert" hidden>
              <p class="text-sm" style="margin:0 0 10px;">
                <strong>Xác nhận khôi phục?</strong> Toàn bộ dàn ý, bài viết, điểm chấm và kết quả Quiz đã tạo trên trình duyệt sẽ bị xóa về dữ liệu mẫu ban đầu.
              </p>
              <div class="flex-gap">
                <button type="button" id="vfResetConfirmYes" class="btn btn--danger btn--sm">Xác nhận khôi phục</button>
                <button type="button" id="vfResetConfirmCancel" class="btn btn--sm">Hủy</button>
              </div>
            </div>
          </div>

          <div class="vf-demo-panel__source">
            <span>Nguồn dữ liệu hiện tại:</span>
            <code id="vfDemoSourceCode"></code>
          </div>

          <p class="vf-demo-disclaimer" style="margin-bottom:0;">
            <strong>Lưu ý về bảo mật &amp; dữ liệu:</strong> Tài khoản, phân quyền vai trò và bài làm trong bản web tĩnh này được mô phỏng cục bộ trên trình duyệt (<code>localStorage</code>) phục vụ học tập và trình diễn, không thay thế hệ thống xác thực máy chủ thực tế.
          </p>
        </div>
      `;

      dlg.addEventListener('click', (e) => {
        if (e.target === dlg || e.target.closest('[data-close-demo]')) {
          closeDemoPanel();
        }
      });
      dlg.addEventListener('close', () => {
        const box = document.getElementById('vfResetConfirmBox');
        if (box) box.hidden = true;
      });
      document.body.appendChild(dlg);
    }

    // Đồng bộ lại trạng thái hiện tại mà không ghi đè DOM/sự kiện đã gắn
    const roleSel = document.getElementById('vfQuickRole');
    const stateSel = document.getElementById('vfDemoState');
    const sourceEl = document.getElementById('vfDemoSourceCode');
    if (roleSel) roleSel.value = curRole;
    if (stateSel) stateSel.value = demoState;
    if (sourceEl) sourceEl.textContent = modeLabel;

    return dlg;
  }

  function openDemoPanel() {
    const dlg = ensureDemoPanel();
    const confirmBox = document.getElementById('vfResetConfirmBox');
    if (confirmBox) confirmBox.hidden = true;
    if (typeof dlg.showModal === 'function') {
      if (!dlg.open) dlg.showModal();
    } else {
      dlg.setAttribute('open', '');
    }
  }

  function closeDemoPanel() {
    const dlg = document.getElementById('vfDemoPanel');
    if (!dlg) return;
    const confirmBox = document.getElementById('vfResetConfirmBox');
    if (confirmBox) confirmBox.hidden = true;
    if (typeof dlg.close === 'function' && dlg.open) {
      dlg.close();
    } else {
      dlg.removeAttribute('open');
    }
  }

  function buildDemoTriggerHtml(extraClass = '') {
    const demoState = window.VanFlowAPI ? window.VanFlowAPI.getDemoState() : 'normal';
    const hasAlert = demoState !== 'normal';
    const cls = ['btn btn--sm vf-demo-trigger', extraClass].filter(Boolean).join(' ');
    return `
      <button type="button" class="${cls}" data-open-demo-panel="1" aria-haspopup="dialog" aria-controls="vfDemoPanel">
        <span>Công cụ demo</span>${hasAlert ? '<span class="vf-demo-dot" aria-label="Đang bật chế độ giả lập"></span>' : ''}
      </button>
    `;
  }

  function buildThemeToggleHtml() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    return `
      <button type="button" class="btn btn--sm vf-theme-btn" data-theme-toggle="1" aria-pressed="${isDark}">
        ${icon(isDark ? 'sun' : 'moon')} <span>${isDark ? 'Sáng' : 'Tối'}</span>
      </button>
    `;
  }

  function bindUtilityEvents() {
    ensureDemoPanel();

    const roleSel = document.getElementById('vfQuickRole');
    if (roleSel && !roleSel.dataset.vfBound) {
      roleSel.dataset.vfBound = '1';
      roleSel.addEventListener('change', (e) => window.VanFlowAuth.quickSwitchRole(e.target.value));
    }

    const stateSel = document.getElementById('vfDemoState');
    if (stateSel && !stateSel.dataset.vfBound) {
      stateSel.dataset.vfBound = '1';
      stateSel.addEventListener('change', (e) => {
        window.VanFlowAPI.setDemoState(e.target.value);
        window.location.reload();
      });
    }

    const resetBtn = document.getElementById('vfResetDbBtn');
    const confirmBox = document.getElementById('vfResetConfirmBox');
    const confirmYes = document.getElementById('vfResetConfirmYes');
    const confirmCancel = document.getElementById('vfResetConfirmCancel');

    if (resetBtn && !resetBtn.dataset.vfBound) {
      resetBtn.dataset.vfBound = '1';
      resetBtn.addEventListener('click', () => {
        if (!confirmBox) return;
        confirmBox.hidden = false;
        if (confirmCancel) confirmCancel.focus();
      });
    }

    if (confirmCancel && !confirmCancel.dataset.vfBound) {
      confirmCancel.dataset.vfBound = '1';
      confirmCancel.addEventListener('click', () => {
        if (confirmBox) confirmBox.hidden = true;
        if (resetBtn) resetBtn.focus();
      });
    }

    if (confirmYes && !confirmYes.dataset.vfBound) {
      confirmYes.dataset.vfBound = '1';
      confirmYes.addEventListener('click', async () => {
        confirmYes.disabled = true;
        await window.VanFlowAPI.resetDatabase();
        closeDemoPanel();
        toast('Đã khôi phục toàn bộ dữ liệu mẫu ban đầu!', 'success');
        setTimeout(() => window.location.reload(), 400);
      });
    }

    document.querySelectorAll('[data-open-demo-panel]').forEach((btn) => {
      if (btn.dataset.vfBound) return;
      btn.dataset.vfBound = '1';
      btn.addEventListener('click', () => {
        // Đóng ngăn kéo menu di động trước khi mở hộp thoại Công cụ demo
        closeGuestDrawer();
        closeSidebar();
        openDemoPanel();
      });
    });

    document.querySelectorAll('header [data-theme-toggle], .topbar [data-theme-toggle]').forEach((btn) => {
      if (btn.dataset.vfBound) return;
      btn.dataset.vfBound = '1';
      btn.addEventListener('click', toggleTheme);
    });
  }

  // Tách lớp phủ ra khỏi thao tác đóng. Mở lại nhanh không gỡ nhầm lớp mới.
  function fadeBackdrop(id) {
    const layer = document.getElementById(id);
    if (!layer) return;
    layer.removeAttribute('id');
    layer.classList.add('is-leaving');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) layer.remove();
    else window.setTimeout(() => layer.remove(), 170);
  }

  function closeSidebar() {
    const sidebar = document.getElementById('appSidebar');
    if (!sidebar?.classList.contains('is-open')) return;
    const trigger = document.getElementById('vfMobileMenuBtn');
    sidebar.classList.remove('is-open');
    trigger?.setAttribute('aria-expanded', 'false');
    if (trigger?.offsetWidth) trigger.focus({ preventScroll: true });
    fadeBackdrop('vfSidebarBackdrop');
  }

  const narrowScreen = window.matchMedia('(max-width: 960px)');
  narrowScreen.addEventListener('change', () => {
    if (!narrowScreen.matches) { closeSidebar(); closeGuestDrawer(); }
  });

  document.addEventListener('keydown', e => {
    if (e.key !== 'Tab' || !narrowScreen.matches) return;
    const drawer = document.querySelector('.guest-drawer.is-open, .sidebar.is-open');
    if (!drawer) return;
    const buttons = [...drawer.querySelectorAll('button:not(:disabled), a[href]')].filter(el => el.offsetWidth);
    const first = buttons[0], last = buttons[buttons.length - 1];
    if (first && (e.shiftKey ? document.activeElement === first : document.activeElement === last)) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    }
  });

  function closeGuestDrawer() {
    const drawer = document.getElementById('vfGuestDrawer');
    const menuBtn = document.getElementById('vfGuestMenuBtn');
    const backdrop = document.getElementById('vfGuestBackdrop');
    if (drawer?.classList.contains('is-open')) {
      if (menuBtn?.offsetWidth) menuBtn.focus({ preventScroll: true });
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
    }
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
    if (backdrop) fadeBackdrop('vfGuestBackdrop');
  }

  function openGuestDrawer() {
    const drawer = document.getElementById('vfGuestDrawer');
    const menuBtn = document.getElementById('vfGuestMenuBtn');
    if (!drawer) return;
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'true');

    let backdrop = document.getElementById('vfGuestBackdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'vfGuestBackdrop';
      backdrop.className = 'sidebar-backdrop';
      backdrop.addEventListener('click', closeGuestDrawer);
      document.body.appendChild(backdrop);
    }
    const closeBtn = drawer.querySelector('[data-close-guest-drawer]');
    if (closeBtn) closeBtn.focus();
  }

  function buildFooterInnerHtml() {
    return `
      <div class="footer-project">
        <strong>VănFlow · CSE122</strong>
        <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">Mã nguồn GitHub<span aria-hidden="true"> ↗</span></a>
      </div>
      <ul class="footer-team" aria-label="Nhóm thực hiện">
        <li><strong>Đỗ Hoành Quang Huy</strong> <span>MSSV 2551271157</span></li>
        <li><strong>Trương Quốc Nhật</strong> <span>MSSV 2551271194</span></li>
        <li><strong>Nguyễn Tường Thành Nam</strong> <span>MSSV 2551271187</span></li>
      </ul>
    `;
  }

  /** Dựng Header Khách gọn <=72px trên di động kèm dải phân luồng cuộn ngang 1 hàng */
  async function initGuestLayout(activeKey, options = {}) {
    applySavedTheme();
    applyReadingPrefs();
    await window.VanFlowAPI.init();

    const user = window.VanFlowAuth.getCurrentUser();
    const demoState = window.VanFlowAPI ? window.VanFlowAPI.getDemoState() : 'normal';
    const hasDemoAlert = demoState !== 'normal';
    const headerHost = document.getElementById('guestHeader');
    const params = new URLSearchParams(window.location.search);
    const curGrade = options.activeGrade || params.get('grade') || '';
    const curTrack = options.activeTrack || params.get('track') || '';

    const desktopNavLinks = `
      <a href="${url('index.html')}" class="${activeKey === 'index' ? 'is-active' : ''}">Trang chủ</a>
      <a href="${url('visitor-preview.html')}" class="${activeKey === 'visitor-preview' ? 'is-active' : ''}">Đọc thử &amp; Bản đồ mẫu</a>
      ${
        user
          ? `<a href="${url(window.VanFlowAuth.ROLE_HOME[user.role])}" class="btn btn--primary btn--sm">Vào trang ${escapeHtml(user.name)}</a>`
          : `<a href="${url('register.html')}" class="${activeKey === 'register' ? 'is-active' : ''}">Đăng ký</a>
             <a href="${url('login.html')}" class="btn btn--primary btn--sm">Đăng nhập</a>`
      }
    `;

    const drawerNavLinks = `
      <a href="${url('index.html')}" class="guest-drawer__link ${activeKey === 'index' ? 'is-active' : ''}">Trang chủ</a>
      <a href="${url('visitor-preview.html')}" class="guest-drawer__link ${activeKey === 'visitor-preview' ? 'is-active' : ''}">Đọc thử &amp; Bản đồ mẫu</a>
      <div class="guest-drawer__auth">
        ${
          user
            ? `<a href="${url(window.VanFlowAuth.ROLE_HOME[user.role])}" class="btn btn--primary" style="width:100%;">Vào trang ${escapeHtml(user.name)}</a>`
            : `<a href="${url('login.html')}" class="btn btn--primary" style="width:100%;">Đăng nhập</a>
               <a href="${url('register.html')}" class="btn" style="width:100%;">Đăng ký tài khoản</a>`
        }
      </div>
    `;

    if (headerHost) {
      const needsSkipLink = !document.querySelector('body > .skip-link');
      headerHost.innerHTML = `
        ${needsSkipLink ? '<a href="#mainContent" class="skip-link">Chuyển thẳng tới nội dung chính</a>' : ''}
        <header class="guest-header">
          <div class="guest-header__inner">
            <a class="brand-logo" href="${url('index.html')}">
              ${renderBrandMarkHtml()}
              <span>VănFlow<span class="brand-logo__sub">Ôn thi Ngữ văn THPT</span></span>
            </a>

            <nav class="guest-nav" aria-label="Điều hướng chính">
              ${desktopNavLinks}
            </nav>

            <div class="guest-header__actions">
              ${buildDemoTriggerHtml('vf-desktop-only')}
              ${buildThemeToggleHtml()}
              <button
                type="button"
                id="vfGuestMenuBtn"
                class="btn btn--sm guest-menu-btn"
                aria-expanded="false"
                aria-controls="vfGuestDrawer"
                aria-label="Mở trình đơn điều hướng"
              >
                ${icon('menu')} <span>Menu</span>${hasDemoAlert ? '<span class="vf-demo-dot" aria-hidden="true"></span>' : ''}
              </button>
            </div>
          </div>
        </header>

        <nav class="curriculum-ribbon" aria-label="Phân luồng theo Khối lớp và Chuyên đề Ngữ văn">
          <div class="curriculum-ribbon__inner">
            <div class="curriculum-group">
              <span class="curriculum-group__label">Khối lớp:</span>
              <a class="curriculum-pill ${curGrade === '10' ? 'is-active' : ''}" data-grade="10" ${curGrade === '10' ? 'aria-current="true"' : ''} href="${url('index.html')}?grade=10">Văn 10</a>
              <a class="curriculum-pill ${curGrade === '11' ? 'is-active' : ''}" data-grade="11" ${curGrade === '11' ? 'aria-current="true"' : ''} href="${url('index.html')}?grade=11">Văn 11</a>
              <a class="curriculum-pill ${curGrade === '12' ? 'is-active' : ''}" data-grade="12" ${curGrade === '12' ? 'aria-current="true"' : ''} href="${url('index.html')}?grade=12">Văn 12</a>
            </div>
            <span class="curriculum-ribbon__sep" aria-hidden="true"></span>
            <div class="curriculum-group">
              <span class="curriculum-group__label">Chuyên đề:</span>
              <a class="curriculum-pill ${curTrack === 'Soạn bài' ? 'is-active' : ''}" data-track="Soạn bài" ${curTrack === 'Soạn bài' ? 'aria-current="true"' : ''} href="${url('index.html')}?track=${encodeURIComponent('Soạn bài')}">Soạn bài</a>
              <a class="curriculum-pill ${curTrack === 'Đọc hiểu' ? 'is-active' : ''}" data-track="Đọc hiểu" ${curTrack === 'Đọc hiểu' ? 'aria-current="true"' : ''} href="${url('index.html')}?track=${encodeURIComponent('Đọc hiểu')}">Đọc hiểu</a>
              <a class="curriculum-pill ${curTrack === 'Nghị luận văn học' ? 'is-active' : ''}" data-track="Nghị luận văn học" ${curTrack === 'Nghị luận văn học' ? 'aria-current="true"' : ''} href="${url('index.html')}?track=${encodeURIComponent('Nghị luận văn học')}">Nghị luận văn học</a>
            </div>
          </div>
        </nav>

        <aside id="vfGuestDrawer" class="guest-drawer" aria-label="Trình đơn điều hướng di động" aria-hidden="true">
          <div class="guest-drawer__head">
            <a class="brand-logo" href="${url('index.html')}">
              ${renderBrandMarkHtml()}
              <span>VănFlow</span>
            </a>
            <button type="button" class="btn btn--sm" data-close-guest-drawer="1" aria-label="Đóng trình đơn">${icon('close')} <span>Đóng</span></button>
          </div>
          <nav class="guest-drawer__nav" aria-label="Liên kết nhanh">
            ${drawerNavLinks}
          </nav>
          <div class="guest-drawer__footer">
            ${buildDemoTriggerHtml('vf-drawer-demo-btn')}
          </div>
        </aside>
      `;

      const menuBtn = document.getElementById('vfGuestMenuBtn');
      const drawer = document.getElementById('vfGuestDrawer');
      if (menuBtn && drawer) {
        menuBtn.addEventListener('click', () => {
          if (drawer.classList.contains('is-open')) closeGuestDrawer();
          else openGuestDrawer();
        });
        drawer.querySelectorAll('[data-close-guest-drawer]').forEach((b) => {
          b.addEventListener('click', () => {
            closeGuestDrawer();
            menuBtn.focus();
          });
        });
      }

      bindUtilityEvents();
    }

    const footerHost = document.getElementById('guestFooter');
    if (footerHost) {
      footerHost.innerHTML = `<footer class="app-footer">${buildFooterInnerHtml()}</footer>`;
    }

    const mainEl = document.getElementById('mainContent');
    if (mainEl && !mainEl.hasAttribute('tabindex')) {
      mainEl.setAttribute('tabindex', '-1');
    }
    syncExamLabels(document);
  }

  /** Đồng bộ trạng thái nút lọc Khối lớp / Chuyên đề trên dải phân luồng mà không cần tải lại trang */
  function syncCurriculumPills(activeGrade = '', activeTrack = '') {
    const gradeVal = activeGrade && activeGrade !== 'all' ? String(activeGrade) : '';
    const trackVal = activeTrack && activeTrack !== 'all' ? String(activeTrack) : '';

    document.querySelectorAll('.curriculum-pill[data-grade]').forEach((pill) => {
      const active = pill.dataset.grade === gradeVal;
      pill.classList.toggle('is-active', active);
      if (active) pill.setAttribute('aria-current', 'true');
      else pill.removeAttribute('aria-current');
    });

    document.querySelectorAll('.curriculum-pill[data-track]').forEach((pill) => {
      const active = pill.dataset.track === trackVal;
      pill.classList.toggle('is-active', active);
      if (active) pill.setAttribute('aria-current', 'true');
      else pill.removeAttribute('aria-current');
    });
  }

  /** Dựng khung Sidebar + Topbar + Route Guard cho Học sinh / Giáo viên / Admin */
  async function initRoleLayout({ pageKey, allowedRoles, title, subtitle }) {
    applySavedTheme();
    applyReadingPrefs();
    await window.VanFlowAPI.init();

    const user = window.VanFlowAuth.requireRole(allowedRoles);
    if (!user) return null;

    // Đồng bộ họ tên mới nhất từ dữ liệu hiện hành (ví dụ sau khi chuẩn hóa dấu tiếng Việt)
    try {
      const freshUser = await window.VanFlowAPI.getById('users', user.id);
      if (freshUser && freshUser.name && freshUser.name !== user.name) {
        user.name = freshUser.name;
        window.VanFlowAuth.setCurrentUser(user);
      }
    } catch (_) {
      // Giữ nguyên thông tin phiên hiện tại nếu đang ở chế độ ngoại lệ
    }

    const navItems = NAV_BY_ROLE[user.role] || [];
    const sidebarHost = document.getElementById('appSidebar');
    const topbarHost = document.getElementById('appTopbar');
    const footerHost = document.getElementById('appFooter');

    if (sidebarHost) {
      const initial = String(user.name || 'U').trim().charAt(0).toUpperCase();
      sidebarHost.innerHTML = `
        <button type="button" class="btn btn--sm vf-close-side" aria-label="Đóng trình đơn">Đóng ×</button>
        <a class="brand-logo" href="${url('index.html')}">
          ${renderBrandMarkHtml()}
          <span>VănFlow<span class="brand-logo__sub">Ôn thi Ngữ văn THPT</span></span>
        </a>
        <div class="sidebar__role-box">
          <span class="sidebar__avatar" aria-hidden="true">${escapeHtml(initial)}</span>
          <div style="min-width:0;">
            <div style="font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(user.name)}</div>
            <div style="font-size:0.78rem; color:var(--text-sidebar-muted);">
              ${escapeHtml(window.VanFlowAuth.ROLE_LABELS[user.role])}${user.class ? ` · Lớp ${escapeHtml(user.class)}` : ''}
            </div>
          </div>
        </div>
        <div class="sidebar__section-label">Không gian ${escapeHtml(window.VanFlowAuth.ROLE_LABELS[user.role])}</div>
        <nav class="sidebar__nav" aria-label="Điều hướng vai trò">
          ${navItems
            .map(
              (item) => `
            <a href="${url(item.file)}" class="sidebar__link ${item.key === pageKey ? 'is-active' : ''}" ${item.key === pageKey ? 'aria-current="page"' : ''}>
              ${icon(item.icon)}
              <span>${escapeHtml(item.label)}</span>
            </a>`
            )
            .join('')}
        </nav>
        <div class="sidebar__footer">
          ${buildDemoTriggerHtml('vf-mobile-only vf-sidebar-demo-btn')}
          <button type="button" id="vfLogoutBtn" class="btn btn--sm" style="width:100%;">Đăng xuất</button>
        </div>
      `;
    }

    if (topbarHost) {
      const shortTitle = {
        'student-dashboard': 'Tiến độ học tập',
        'student-work-view': 'Đọc tác phẩm',
        'student-quiz': 'Ôn tập',
        'student-outline': 'Lập dàn ý',
        'student-writing': 'Luyện viết',
        'teacher-dashboard': 'Tổng quan lớp',
        'teacher-work-manage': 'Kho tác phẩm',
        'teacher-outline-build': 'Khung dàn ý',
        'teacher-assignment': 'Giao đề',
        'teacher-grading': 'Chấm bài',
        'admin-dashboard': 'Quản trị',
        'admin-user-management': 'Tài khoản',
        'admin-config': 'Cấu hình',
        profile: 'Hồ sơ',
      }[pageKey] || title;
      const demoState = window.VanFlowAPI ? window.VanFlowAPI.getDemoState() : 'normal';
      const hasDemoAlert = demoState !== 'normal';
      topbarHost.innerHTML = `
        <div class="topbar__left">
          <button type="button" id="vfMobileMenuBtn" class="btn btn--sm mobile-menu-btn" aria-label="Mở trình đơn điều hướng" aria-expanded="false">
            ${icon('menu')} <span>Menu</span>${hasDemoAlert ? '<span class="vf-demo-dot" aria-hidden="true"></span>' : ''}
          </button>
          <div class="topbar__heading">
            <h1 class="topbar__title"><span class="topbar__full">${escapeHtml(title)}</span><span class="topbar__short">${escapeHtml(shortTitle)}</span></h1>
            ${subtitle ? `<p class="topbar__subtitle">${escapeHtml(subtitle)}</p>` : ''}
          </div>
        </div>
        <div class="topbar__actions">
          ${buildDemoTriggerHtml('vf-desktop-only')}
          ${buildThemeToggleHtml()}
        </div>
      `;
    }

    if (footerHost) {
      footerHost.innerHTML = buildFooterInnerHtml();
    }

    // Bảo đảm liên kết "Chuyển thẳng tới nội dung chính" nhận focus ổn định và hiển thị Breadcrumb định hướng
    const mainEl = document.getElementById('mainContent');
    if (mainEl) {
      if (!mainEl.hasAttribute('tabindex')) mainEl.setAttribute('tabindex', '-1');
      if (!mainEl.querySelector('.vf-breadcrumb')) {
        const roleHomeFile = window.VanFlowAuth.ROLE_HOME[user.role] || 'index.html';
        const roleLabel = `Không gian ${window.VanFlowAuth.ROLE_LABELS[user.role] || user.role}`;
        const activeNav = navItems.find((i) => i.key === pageKey);
        const currentLabel = activeNav ? activeNav.label : title;
        const isRoleHome = roleHomeFile.startsWith(pageKey);
        const bc = document.createElement('nav');
        bc.className = 'vf-breadcrumb zen-hide';
        bc.setAttribute('aria-label', 'Đường dẫn trang');
        bc.innerHTML = `
          <a href="${url('index.html')}">Trang chủ</a>
          <span class="vf-breadcrumb__sep" aria-hidden="true">›</span>
          ${
            isRoleHome
              ? `<span class="vf-breadcrumb__current" aria-current="page">${escapeHtml(roleLabel)}</span>`
              : `<a href="${url(roleHomeFile)}">${escapeHtml(roleLabel)}</a>
                 <span class="vf-breadcrumb__sep" aria-hidden="true">›</span>
                 <span class="vf-breadcrumb__current" aria-current="page">${escapeHtml(currentLabel)}</span>`
          }
        `;
        mainEl.prepend(bc);
      }
    }

    bindUtilityEvents();

    const logoutBtn = document.getElementById('vfLogoutBtn');
    if (logoutBtn) logoutBtn.addEventListener('click', window.VanFlowAuth.logout);
    syncExamLabels(document);

    const mobileBtn = document.getElementById('vfMobileMenuBtn');
    if (mobileBtn && sidebarHost) {
      mobileBtn.setAttribute('aria-controls', 'appSidebar');
      const dismiss = sidebarHost.querySelector('.vf-close-side');
      dismiss.addEventListener('click', closeSidebar);
      mobileBtn.addEventListener('click', () => {
        if (sidebarHost.classList.contains('is-open')) return closeSidebar();
        sidebarHost.classList.add('is-open');
        mobileBtn.setAttribute('aria-expanded', 'true');
        const backdrop = document.createElement('div');
        backdrop.id = 'vfSidebarBackdrop';
        backdrop.className = 'sidebar-backdrop';
        backdrop.addEventListener('click', closeSidebar);
        document.body.appendChild(backdrop);
        dismiss.focus({ preventScroll: true });
      });
    }

    return user;
  }

  /* 7. TRẠNG THÁI TẢI (SKELETON) / RỖNG / LỖI, HỘP THOẠI XÁC NHẬN, TOAST, BIỂU ĐỒ & VALIDATION */
  function renderLoading(container, message = 'Đang tải học liệu Ngữ văn...', variant = 'panel') {
    if (!container) return;
    if (variant === 'cards') {
      const skelCard = `
        <div class="vf-skeleton-card" aria-hidden="true">
          <div class="vf-skeleton-box vf-skeleton-box--media"></div>
          <div class="vf-skeleton-box vf-skeleton-box--short"></div>
          <div class="vf-skeleton-box vf-skeleton-box--title"></div>
          <div class="vf-skeleton-box vf-skeleton-box--line"></div>
          <div class="vf-skeleton-box vf-skeleton-box--short"></div>
        </div>
      `;
      container.innerHTML = `
        <div role="status" aria-live="polite">
          <div class="vf-skeleton-wrap vf-skeleton-wrap--cards">${skelCard}${skelCard}${skelCard}</div>
          <p class="vf-skeleton-label">${escapeHtml(message)}</p>
        </div>
      `;
      return;
    }

    if (variant === 'panel' || variant === 'table') {
      container.innerHTML = `
        <div class="card" role="status" aria-live="polite" style="display:flex; flex-direction:column; gap:12px;">
          <div class="vf-skeleton-box vf-skeleton-box--title" aria-hidden="true"></div>
          <div class="vf-skeleton-box vf-skeleton-box--line" aria-hidden="true"></div>
          <div class="vf-skeleton-box vf-skeleton-box--line" aria-hidden="true"></div>
          <div class="vf-skeleton-box vf-skeleton-box--short" aria-hidden="true"></div>
          <p class="vf-skeleton-label" style="text-align:left;">${escapeHtml(message)}</p>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="state-box" role="status" aria-live="polite">
        <div class="spinner" aria-hidden="true"></div>
        <p class="text-muted" style="margin:0;">${escapeHtml(message)}</p>
      </div>
    `;
  }

  /**
   * Hộp thoại xác nhận dùng thẻ <dialog> chuẩn HTML5 cho các thao tác nhạy cảm (Lưu trữ, Xóa, Đặt lại).
   * Đặt focus mặc định vào nút Hủy để tránh bấm nhầm phím Enter.
   */
  function confirmDialog({
    title = 'Xác nhận thao tác',
    message = 'Bạn có chắc chắn muốn tiếp tục thực hiện thao tác này?',
    confirmLabel = 'Xác nhận',
    cancelLabel = 'Hủy',
    danger = true,
  } = {}) {
    return new Promise((resolve) => {
      let dlg = document.getElementById('vfConfirmDialog');
      if (!dlg) {
        dlg = document.createElement('dialog');
        dlg.id = 'vfConfirmDialog';
        dlg.className = 'vf-modal vf-confirm-dialog';
        dlg.setAttribute('aria-labelledby', 'vfConfirmTitle');
        dlg.setAttribute('aria-describedby', 'vfConfirmMsg');
        dlg.innerHTML = `
          <h2 id="vfConfirmTitle" class="card__title" style="margin:0 0 8px;"></h2>
          <p id="vfConfirmMsg" class="text-sm text-muted" style="margin:0; line-height:1.6;"></p>
          <div class="vf-confirm-dialog__actions">
            <button type="button" class="btn btn--sm" data-vf-confirm="cancel"></button>
            <button type="button" class="btn btn--sm" data-vf-confirm="ok"></button>
          </div>
        `;
        document.body.appendChild(dlg);
      }

      const titleEl = dlg.querySelector('#vfConfirmTitle');
      const msgEl = dlg.querySelector('#vfConfirmMsg');
      const previousFocus = document.activeElement;
      const cancelBtn = dlg.querySelector('[data-vf-confirm="cancel"]');
      const okBtn = dlg.querySelector('[data-vf-confirm="ok"]');

      titleEl.textContent = title;
      msgEl.textContent = message;
      cancelBtn.textContent = cancelLabel;
      okBtn.textContent = confirmLabel;
      okBtn.className = `btn btn--sm ${danger ? 'btn--danger' : 'btn--primary'}`;

      let settled = false;
      const finish = (val) => {
        if (settled) return;
        settled = true;
        dlg.removeEventListener('close', onClose);
        dlg.removeEventListener('click', onBackdrop);
        cancelBtn.removeEventListener('click', onCancel);
        okBtn.removeEventListener('click', onOk);
        dlg.returnValue = '';
        if (previousFocus?.isConnected && document.activeElement === document.body) {
          previousFocus.focus({ preventScroll: true });
        }
        resolve(val);
      };

      const onCancel = () => {
        if (dlg.open) dlg.close('cancel');
        else finish(false);
      };
      const onOk = () => {
        if (dlg.open) dlg.close('ok');
        else finish(true);
      };
      const onClose = () => finish(dlg.returnValue === 'ok');
      const onBackdrop = (e) => {
        if (e.target === dlg) onCancel();
      };

      dlg.addEventListener('close', onClose);
      dlg.addEventListener('click', onBackdrop);
      cancelBtn.addEventListener('click', onCancel);
      okBtn.addEventListener('click', onOk);

      if (typeof dlg.showModal === 'function') {
        dlg.returnValue = '';
        dlg.showModal();
        cancelBtn.focus();
      } else {
        finish(window.confirm(`${title}\n\n${message}`));
      }
    });
  }

  /**
   * Bảo vệ chống gửi trùng lặp, hiển thị trạng thái đang xử lý trên nút bấm và báo lỗi rõ ràng
   * mà không xóa mất giá trị người dùng đã nhập khi thao tác thất bại.
   */
  async function withSubmitGuard(triggerEl, taskFn, options = {}) {
    const opts = options || {};
    const btn = triggerEl && triggerEl.nodeType === 1 ? triggerEl : null;
    if (btn && btn.dataset.vfBusy === '1') {
      return { ok: false, skipped: true };
    }
    const prevHtml = btn ? btn.innerHTML : '';
    const prevDisabled = btn ? btn.disabled : false;
    const errHost = opts.errorContainer || null;
    if (errHost) errHost.innerHTML = '';

    if (btn) {
      btn.dataset.vfBusy = '1';
      btn.disabled = true;
      btn.setAttribute('aria-busy', 'true');
      if (opts.loadingText) {
        btn.innerHTML = `<span class="vf-btn-spinner" aria-hidden="true"></span><span>${escapeHtml(opts.loadingText)}</span>`;
      }
    }

    try {
      const value = await taskFn();
      return { ok: true, value };
    } catch (err) {
      const msg = (err && err.message) || opts.fallbackMessage || 'Không thể hoàn tất thao tác. Vui lòng thử lại.';
      if (errHost) {
        errHost.innerHTML = `<div class="vf-inline-alert vf-inline-alert--error" role="alert"><strong>Thao tác chưa thành công:</strong> ${escapeHtml(msg)}</div>`;
      }
      toast(msg, 'error');
      return { ok: false, error: err, message: msg };
    } finally {
      if (btn && btn.isConnected) {
        delete btn.dataset.vfBusy;
        btn.disabled = prevDisabled;
        btn.removeAttribute('aria-busy');
        if (opts.loadingText) btn.innerHTML = prevHtml;
      }
    }
  }

  /**
   * Chuẩn hóa điều hướng bàn phím cho mọi nhóm tab (WAI-ARIA Tabs Pattern):
   * - Roving tabindex (chỉ tab đang chọn nhận tabindex="0", các tab khác "-1").
   * - Phím ArrowLeft / ArrowRight / Home / End di chuyển và kích hoạt tab, tự cuộn vào vùng nhìn.
   */
  function syncTablistState(tablistEl) {
    if (!tablistEl) return;
    const tabs = Array.from(tablistEl.querySelectorAll('[role="tab"]'));
    if (!tabs.length) return;
    const activeTab = tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0];
    // Giữ tab chọn trong tầm nhìn, không dịch chuyển cả tài liệu.
    if (tablistEl.scrollWidth > tablistEl.clientWidth) {
      const box = tablistEl.getBoundingClientRect();
      const tab = activeTab.getBoundingClientRect();
      if (tab.left < box.left || tab.right > box.right) {
        tablistEl.scrollLeft += tab.left - box.left - (box.width - tab.width) / 2;
      }
    }
    const controlledIds = new Set();

    tabs.forEach((t) => {
      const isSelected = t === activeTab;
      t.setAttribute('tabindex', isSelected ? '0' : '-1');
      if (!t.hasAttribute('aria-selected')) t.setAttribute('aria-selected', String(isSelected));
      const ctrl = t.getAttribute('aria-controls');
      if (ctrl) controlledIds.add(ctrl);
    });

    // Nếu toàn bộ các tab dùng chung một vùng tabpanel dựng động, đồng bộ aria-labelledby theo tab đang chọn
    if (controlledIds.size === 1 && activeTab && activeTab.id) {
      const onlyPanelId = Array.from(controlledIds)[0];
      const panelEl = document.getElementById(onlyPanelId);
      if (panelEl && panelEl.getAttribute('role') === 'tabpanel') {
        panelEl.setAttribute('aria-labelledby', activeTab.id);
      }
    }
  }

  function enhanceTablist(tablistEl) {
    if (!tablistEl) return;
    syncTablistState(tablistEl);
    if (tablistEl.dataset.vfTabKeyBound === '1') return;
    tablistEl.dataset.vfTabKeyBound = '1';

    tablistEl.addEventListener('click', (e) => {
      const clicked = e.target.closest('[role="tab"]');
      if (!clicked || !tablistEl.contains(clicked)) return;
      const clickedId = clicked.id;
      window.requestAnimationFrame(() => {
        const freshTab = clicked.isConnected ? clicked : clickedId ? document.getElementById(clickedId) : null;
        const freshList = freshTab ? freshTab.closest('[role="tablist"]') : tablistEl;
        if (freshList && freshList.isConnected) syncTablistState(freshList);
        if (freshTab && typeof freshTab.scrollIntoView === 'function') {
          if (!clicked.isConnected) freshTab.focus({ preventScroll: true });
        }
      });
    });

    tablistEl.addEventListener('keydown', (e) => {
      const current = e.target.closest('[role="tab"]');
      if (!current || !tablistEl.contains(current)) return;
      const tabs = Array.from(tablistEl.querySelectorAll('[role="tab"]:not([disabled])'));
      if (tabs.length < 2) return;
      const idx = tabs.indexOf(current);
      if (idx < 0) return;

      let nextIdx = -1;
      if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = tabs.length - 1;
      else return;

      e.preventDefault();
      const targetTab = tabs[nextIdx];
      const targetId = targetTab.id;
      const listAriaLabel = tablistEl.getAttribute('aria-label') || '';
      targetTab.focus();
      targetTab.click();
      // Nếu module dựng lại DOM khi đổi tab, tìm lại đúng nút tab vừa kích hoạt để giữ nguyên tiêu điểm bàn phím
      window.requestAnimationFrame(() => {
        let fresh = targetTab.isConnected ? targetTab : targetId ? document.getElementById(targetId) : null;
        if (!fresh && listAriaLabel) {
          const freshList = document.querySelector(`[role="tablist"][aria-label="${listAriaLabel.replace(/"/g, '\\"')}"]`);
          if (freshList) {
            const freshTabs = Array.from(freshList.querySelectorAll('[role="tab"]:not([disabled])'));
            fresh = freshTabs[nextIdx] || freshTabs[0] || null;
          }
        }
        if (fresh) {
          const parentList = fresh.closest('[role="tablist"]');
          if (parentList) {
            enhanceTablist(parentList);
            syncTablistState(parentList);
          }
          fresh.focus();
          if (typeof fresh.scrollIntoView === 'function') {
            fresh.scrollIntoView({ block: 'nearest', inline: 'nearest' });
          }
        }
      });
    });
  }

  function enhanceAllTablists(root = document) {
    root.querySelectorAll('[role="tablist"]').forEach((tl) => enhanceTablist(tl));
  }

  function renderEmpty(container, title, desc, actionLabel, onAction) {
    if (!container) return;
    container.innerHTML = `
      <div class="state-box" role="status">
        <div class="state-box__icon" aria-hidden="true">${icon('scroll', 'vf-icon--lg')}</div>
        <h2 style="font-size:1.15rem; margin-bottom:6px;">${escapeHtml(title || 'Chưa có dữ liệu')}</h2>
        <p class="text-muted" style="margin:0 0 14px;">${escapeHtml(desc || 'Hiện chưa có bản ghi nào khớp điều kiện lọc.')}</p>
        ${actionLabel ? `<button type="button" class="btn btn--primary btn--sm" data-empty-act="1">${escapeHtml(actionLabel)}</button>` : ''}
      </div>
    `;
    if (actionLabel && typeof onAction === 'function') {
      const btn = container.querySelector('[data-empty-act]');
      if (btn) btn.addEventListener('click', onAction);
    }
  }

  function renderError(container, message, onRetry) {
    if (!container) return;
    container.innerHTML = `
      <div class="state-box state-box--error" role="alert">
        <div class="state-box__icon state-box__icon--error" aria-hidden="true">${icon('alert', 'vf-icon--lg')}</div>
        <h2 style="font-size:1.15rem; margin-bottom:6px;">Không thể tải dữ liệu</h2>
        <p style="margin:0 0 14px;">${escapeHtml(message || 'Đã xảy ra sự cố kết nối dữ liệu.')}</p>
        <div class="flex-gap" style="justify-content:center;">
          <button type="button" class="btn btn--primary btn--sm" data-retry-act="1">${icon('refresh')} <span>Thử lại</span></button>
          <button type="button" class="btn btn--sm" data-normal-act="1">Về chế độ bình thường</button>
        </div>
      </div>
    `;
    const retryBtn = container.querySelector('[data-retry-act]');
    if (retryBtn && typeof onRetry === 'function') retryBtn.addEventListener('click', onRetry);
    const normalBtn = container.querySelector('[data-normal-act]');
    if (normalBtn) {
      normalBtn.addEventListener('click', () => {
        window.VanFlowAPI.setDemoState('normal');
        window.location.reload();
      });
    }
  }

  function toast(message, type = 'info') {
    let stack = document.getElementById('vfToastStack');
    if (!stack) {
      stack = document.createElement('div');
      stack.id = 'vfToastStack';
      stack.className = 'toast-stack';
      stack.setAttribute('aria-live', 'polite');
      document.body.appendChild(stack);
    }
    const item = document.createElement('div');
    item.className = `toast ${type === 'error' ? 'toast--error' : type === 'success' ? 'toast--success' : ''}`;
    item.textContent = message;
    stack.appendChild(item);
    setTimeout(() => item.classList.add('is-leaving'), 2920);
    setTimeout(() => item.remove(), 3200);
  }

  function renderBarList(items) {
    if (!items || !items.length) return '<p class="text-muted text-sm">Chưa có số liệu thống kê.</p>';
    return items
      .map((it) => {
        const pct = it.max > 0 ? Math.min(100, Math.round((it.value / it.max) * 100)) : 0;
        return `
          <div class="bar-row">
            <div class="bar-row__meta">
              <span>${escapeHtml(it.label)}</span>
              <strong>${escapeHtml(it.display ?? `${it.value}/${it.max}`)}</strong>
            </div>
            <div class="bar-track">
              <div class="bar-fill" style="width:${pct}%; ${it.color ? `background:${it.color}` : ''}"></div>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function clearFormErrors(formEl) {
    if (!formEl) return;
    formEl.querySelectorAll('.is-invalid').forEach((el) => {
      el.classList.remove('is-invalid');
      el.removeAttribute('aria-invalid');
      const errId = el.dataset.vfErrorId;
      if (errId) {
        const cur = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter((id) => id && id !== errId);
        if (cur.length) el.setAttribute('aria-describedby', cur.join(' '));
        else el.removeAttribute('aria-describedby');
        delete el.dataset.vfErrorId;
      }
    });
    formEl.querySelectorAll('.field-error').forEach((el) => el.remove());
  }

  let fieldErrSeq = 0;
  function showFieldError(inputEl, message) {
    if (!inputEl) return;
    inputEl.classList.add('is-invalid');
    inputEl.setAttribute('aria-invalid', 'true');
    const errId = `vfErr-${inputEl.id || inputEl.name || 'field'}-${++fieldErrSeq}`;
    inputEl.dataset.vfErrorId = errId;
    const prevDesc = (inputEl.getAttribute('aria-describedby') || '').trim();
    inputEl.setAttribute('aria-describedby', prevDesc ? `${prevDesc} ${errId}` : errId);
    const err = document.createElement('p');
    err.id = errId;
    err.className = 'field-error';
    err.setAttribute('role', 'alert');
    err.textContent = message;
    inputEl.insertAdjacentElement('afterend', err);
  }

  function validateForm(formEl, rules) {
    clearFormErrors(formEl);
    const data = {};
    let firstInvalid = null;

    for (const rule of rules) {
      const input = formEl.elements[rule.name];
      const rawVal = input ? String(input.value ?? '') : '';
      const val = rule.noTrim ? rawVal : rawVal.trim();
      data[rule.name] = val;

      let errMsg = '';
      if (rule.required && !val) {
        errMsg = `${rule.label} không được để trống.`;
      } else if (val && rule.minLength && val.length < rule.minLength) {
        errMsg = `${rule.label} cần tối thiểu ${rule.minLength} ký tự.`;
      } else if (val && rule.maxLength && val.length > rule.maxLength) {
        errMsg = `${rule.label} tối đa ${rule.maxLength} ký tự.`;
      } else if (val && rule.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        errMsg = `${rule.label} chưa đúng định dạng email.`;
      } else if (val && rule.integer && !Number.isInteger(Number(val))) {
        errMsg = `${rule.label} phải là số nguyên.`;
      } else if (val && rule.min !== undefined && Number(val) < rule.min) {
        errMsg = `${rule.label} phải lớn hơn hoặc bằng ${rule.min}.`;
      } else if (val && rule.max !== undefined && Number(val) > rule.max) {
        errMsg = `${rule.label} không được vượt quá ${rule.max}.`;
      } else if (typeof rule.custom === 'function') {
        errMsg = rule.custom(val, data) || '';
      }

      if (errMsg && input) {
        showFieldError(input, errMsg);
        if (!firstInvalid) firstInvalid = input;
      }
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return { valid: false, data };
    }
    return { valid: true, data };
  }

  /* 8. ĐỘNG CƠ HIỆU ỨNG DI SẢN (SCROLL PROGRESS · COUNT-UP · LANTERN GLOW · BACK-TO-TOP) */
  function initMotionEnhancements() {
    if (document.body.dataset.vfMotionInit) return;
    document.body.dataset.vfMotionInit = '1';

    const reducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 8.1 Thanh tiến độ đọc lụa son — vàng đồng mép trên
    let progressEl = document.querySelector('.vf-scroll-progress');
    if (!progressEl) {
      progressEl = document.createElement('div');
      progressEl.className = 'vf-scroll-progress';
      progressEl.setAttribute('aria-hidden', 'true');
      document.body.prepend(progressEl);
    }

    // 8.2 Nút ấn triện "Lên đầu trang" góc phải dưới
    let topBtn = document.querySelector('.vf-back-to-top');
    if (!topBtn) {
      topBtn = document.createElement('button');
      topBtn.type = 'button';
      topBtn.className = 'vf-back-to-top';
      topBtn.setAttribute('aria-label', 'Cuộn lên đầu trang');
      topBtn.title = 'Lên đầu trang';
      topBtn.textContent = '↑';
      topBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
      });
      document.body.appendChild(topBtn);
    }

    const supportsScrollTimeline =
      typeof CSS !== 'undefined' &&
      typeof CSS.supports === 'function' &&
      CSS.supports('animation-timeline: scroll()');

    let scrollRaf = 0;
    function syncScrollUi() {
      scrollRaf = 0;
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      topBtn.classList.toggle('is-visible', y > 360);
      if (!supportsScrollTimeline) {
        const doc = document.documentElement;
        const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
        const pct = Math.min(1, Math.max(0, y / maxScroll));
        progressEl.style.setProperty('--vf-scroll-pct', pct.toFixed(4));
      }
    }
    window.addEventListener(
      'scroll',
      () => {
        if (!scrollRaf) scrollRaf = window.requestAnimationFrame(syncScrollUi);
      },
      { passive: true }
    );
    syncScrollUi();

    // Tự động gắn data-label từ tiêu đề <th> xuống từng ô <td> để bảng rộng chuyển thành thẻ xếp dọc trên điện thoại
    function labelResponsiveTables(root = document) {
      root.querySelectorAll('table.data-table').forEach((table) => {
        const headers = Array.from(table.querySelectorAll('thead th')).map((th) => th.textContent.trim());
        if (!headers.length) return;
        table.querySelectorAll('tbody tr').forEach((tr) => {
          Array.from(tr.children).forEach((td, idx) => {
            if (td.tagName === 'TD' && headers[idx] && !td.hasAttribute('data-label')) {
              td.setAttribute('data-label', headers[idx]);
            }
          });
        });
      });
    }

    labelResponsiveTables(document);
    enhanceAllTablists(document);

    // Thông báo trạng thái ngoại tuyến / trực tuyến rõ ràng cho người dùng
    if (!window._vfOfflineBound) {
      window._vfOfflineBound = true;
      window.addEventListener('offline', () => {
        toast('Đang ngoại tuyến — đọc tác phẩm, lập dàn ý, viết bài và Quiz cục bộ vẫn hoạt động bình thường.', 'info');
      });
      window.addEventListener('online', () => {
        toast('Đã kết nối lại Internet.', 'success');
      });
    }
    if ('MutationObserver' in window) {
      let tableTimer = 0;
      const tableMo = new MutationObserver(() => {
        if (tableTimer) window.clearTimeout(tableTimer);
        tableTimer = window.setTimeout(() => {
          labelResponsiveTables(document);
          enhanceAllTablists(document);
        }, 40);
      });
      tableMo.observe(document.body, { childList: true, subtree: true });
    }

    if (reducedMotion) return;

    // Giữ giao diện đọc điềm tĩnh, hạn chế hiệu ứng xuất hiện dồn dập khi cuộn trang
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMotionEnhancements);
  } else {
    initMotionEnhancements();
  }

  applySavedTheme();
  applyReadingPrefs();

  window.VF = {
    VERSION: APP_VERSION,
    EXAM_CONFIG,
    syncExamLabels,
    url,
    asset,
    icon,
    renderBookCover,
    escapeHtml,
    getLocalDateKey,
    parseDateKey,
    extractDateKey,
    addLocalDays,
    diffCalendarDays,
    compareDateKeys,
    isDueDatePassed,
    formatDate,
    copyToClipboard,
    countWords,
    studyAvailability, readEssayDraft,
    submissions: submissionsUtil,
    isAssignedTask: (task, student) => ['open', 'closed'].includes(task.status)
      && (task.class === 'Luyện chung' || (!!student.class && task.class === student.class)),
    STATUS_CONFIG,
    statusLabel,
    statusBadge,
    ROLE_HOME: window.VanFlowAuth.ROLE_HOME,
    ROLE_LABELS: window.VanFlowAuth.ROLE_LABELS,
    api: window.VanFlowAPI,
    auth: window.VanFlowAuth,
    reading: {
      getTheme,
      applySavedTheme,
      toggleTheme,
      applyReadingPrefs,
      stepFontSize,
      resetFontSize,
      toggleReadingFont,
      toggleZenMode,
      mountReadingToolbar,
    },
    renderBlockquote,
    renderGalleryGrid,
    initGuestLayout,
    syncCurriculumPills,
    initRoleLayout,
    renderLoading,
    confirmDialog,
    withSubmitGuard,
    enhanceTablist,
    enhanceAllTablists,
    renderEmpty,
    renderError,
    toast,
    renderBarList,
    clearFormErrors,
    showFieldError,
    validateForm,
  };
})(window, document);
