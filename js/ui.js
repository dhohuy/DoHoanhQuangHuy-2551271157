/* ==========================================================================
   VĂNFLOW — THÀNH PHẦN GIAO DIỆN CHUNG, READING MODE & VALIDATION (js/ui.js)
   Phụ trách chính: SV3 (Hệ thống thiết kế, Điều hướng phân luồng, a11y)
   Phụ thuộc: js/api.js và js/auth.js nạp trước tệp này.
   ========================================================================== */

(function (window, document) {
  'use strict';

  const THEME_KEY = 'vanflow_theme_v2';
  const READING_SIZE_KEY = 'vanflow_reading_size';
  const READING_FONT_KEY = 'vanflow_reading_font_mode';
  const REPO_URL = 'https://github.com/dhohuy/DoHoanhQuangHuy-2551271157';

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

  /* 2. CHỐNG XSS, ĐỊNH DẠNG NGÀY & ĐẾM TỪ */
  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[ch]));
  }

  function formatDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso);
    return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  function countWords(text) {
    return String(text ?? '')
      .trim()
      .split(/\s+/)
      .filter((w) => w.length > 0).length;
  }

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
      btn.textContent = isDark ? '☀️ Sáng' : '🌙 Tối';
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
      btn.textContent = next ? '✕ Thoát tập trung (Esc)' : '📖 Tập trung đọc (Zen)';
      btn.setAttribute('aria-pressed', String(next));
    });
    return next;
  }

  // Cho phép nhấn phím Esc để thoát nhanh Chế độ Tập trung đọc
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('is-reading-zen')) {
      toggleZenMode(false);
    }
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
          <button type="button" class="btn btn--sm" data-theme-toggle="1" aria-pressed="${isDark}">
            ${isDark ? '☀️ Giấy sáng' : '🌙 Đọc đêm'}
          </button>
          <button type="button" class="btn btn--primary btn--sm" data-zen-toggle="1" aria-pressed="${isZen}">
            ${isZen ? '✕ Thoát tập trung (Esc)' : '📖 Tập trung đọc (Zen)'}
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
          <button type="button" class="btn btn--sm" data-close-lb="1" aria-label="Đóng xem ảnh">✕ Đóng</button>
        </div>
        <img id="vfLightboxImg" src="" alt="" style="width:100%; height:auto; border-radius:var(--radius-sm); border:1px solid var(--border-color); display:block;">
        <p id="vfLightboxCaption" class="text-sm text-muted mt-2" style="margin-bottom:0;"></p>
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

    containerEl.innerHTML = `
      <div class="gallery-grid">
        ${items
          .map(
            (g, idx) => `
          <article class="gallery-card vf-reveal" style="--stagger-index:${idx}">
            <div class="gallery-card__media">
              <img src="${asset(g.image)}" alt="${escapeHtml(g.title)}" loading="lazy">
            </div>
            <div class="gallery-card__body">
              <div class="flex-between">
                <span class="badge badge--primary">${escapeHtml(g.category || 'Minh họa')}</span>
                <button type="button" class="btn btn--sm" data-open-lb="${idx}">🔍 Phóng to</button>
              </div>
              <h3 class="card__title" style="font-size:1rem;">${escapeHtml(g.title)}</h3>
              <p class="text-sm text-muted" style="margin:0;">${escapeHtml(g.caption || '')}</p>
            </div>
          </article>`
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
        if (typeof dlg.showModal === 'function') dlg.showModal();
      });
    });
  }

  /* 6. KHUNG BỐ CỤC CHUNG: GUEST HEADER (CÓ MENU VĂN 10/11/12 & CHUYÊN ĐỀ) + ROLE SIDEBAR */
  const NAV_BY_ROLE = {
    student: [
      { key: 'student-dashboard', label: '📊 Tiến độ học tập', file: 'student-dashboard.html' },
      { key: 'student-work-view', label: '🗺️ Đọc hiểu & Bản đồ SVG', file: 'student-work-view.html' },
      { key: 'student-outline',   label: '🌿 Lập dàn ý theo bước', file: 'student-outline.html' },
      { key: 'student-writing',   label: '✍️ Nghị luận & Nộp bài', file: 'student-writing.html' },
      { key: 'student-quiz',      label: '🎯 Quiz ôn tập nhanh', file: 'student-quiz.html' },
      { key: 'profile',           label: '👤 Hồ sơ cá nhân', file: 'profile.html' },
    ],
    teacher: [
      { key: 'teacher-dashboard',     label: '📋 Tổng quan lớp học', file: 'teacher-dashboard.html' },
      { key: 'teacher-work-manage',   label: '📚 Tác phẩm, Bản đồ & Gallery', file: 'teacher-work-manage.html' },
      { key: 'teacher-outline-build', label: '🧩 Khung dàn ý gợi ý', file: 'teacher-outline-build.html' },
      { key: 'teacher-assignment',    label: '📝 Giao & theo dõi bài viết', file: 'teacher-assignment.html' },
      { key: 'teacher-grading',       label: '🏅 Chấm bài theo tiêu chí', file: 'teacher-grading.html' },
      { key: 'profile',               label: '👤 Hồ sơ cá nhân', file: 'profile.html' },
    ],
    admin: [
      { key: 'admin-dashboard',       label: '🏛️ Quản trị hệ thống', file: 'admin-dashboard.html' },
      { key: 'admin-user-management', label: '👥 Quản lý tài khoản & Duyệt GV', file: 'admin-user-management.html' },
      { key: 'admin-config',          label: '⚙️ Cấu hình, Thể loại & Chủ đề', file: 'admin-config.html' },
      { key: 'profile',               label: '👤 Hồ sơ cá nhân', file: 'profile.html' },
    ],
  };

  function buildUtilityControlsHtml() {
    const user = window.VanFlowAuth.getCurrentUser();
    const curRole = user ? user.role : 'guest';
    const demoState = window.VanFlowAPI ? window.VanFlowAPI.getDemoState() : 'normal';
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

    return `
      <div class="toolbar-utilities">
        <label class="sr-only" for="vfQuickRole">Chuyển nhanh vai trò demo</label>
        <select id="vfQuickRole" class="util-select" title="Chuyển nhanh vai trò kiểm thử">
          <option value="guest" ${curRole === 'guest' ? 'selected' : ''}>Vai trò: Khách</option>
          <option value="student" ${curRole === 'student' ? 'selected' : ''}>Demo: Học sinh (12A1)</option>
          <option value="teacher" ${curRole === 'teacher' ? 'selected' : ''}>Demo: Giáo viên</option>
          <option value="admin" ${curRole === 'admin' ? 'selected' : ''}>Demo: Quản trị viên</option>
        </select>
        <label class="sr-only" for="vfDemoState">Giả lập trạng thái API</label>
        <select id="vfDemoState" class="util-select" title="Kiểm thử trạng thái Bình thường / Rỗng / Lỗi">
          <option value="normal" ${demoState === 'normal' ? 'selected' : ''}>API: Bình thường</option>
          <option value="empty" ${demoState === 'empty' ? 'selected' : ''}>Giả lập: Rỗng</option>
          <option value="error" ${demoState === 'error' ? 'selected' : ''}>Giả lập: Lỗi</option>
        </select>
        <button type="button" id="vfResetDbBtn" class="btn btn--sm" title="Khôi phục dữ liệu mẫu db.json">↺ Reset</button>
        <button type="button" class="btn btn--sm" data-theme-toggle="1" aria-pressed="${isDark}">
          ${isDark ? '☀️ Sáng' : '🌙 Tối'}
        </button>
      </div>
    `;
  }

  function bindUtilityEvents() {
    const roleSel = document.getElementById('vfQuickRole');
    if (roleSel) roleSel.addEventListener('change', (e) => window.VanFlowAuth.quickSwitchRole(e.target.value));

    const stateSel = document.getElementById('vfDemoState');
    if (stateSel) {
      stateSel.addEventListener('change', (e) => {
        window.VanFlowAPI.setDemoState(e.target.value);
        window.location.reload();
      });
    }

    const resetBtn = document.getElementById('vfResetDbBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', async () => {
        await window.VanFlowAPI.resetDatabase();
        toast('Đã khôi phục toàn bộ dữ liệu gốc từ db.json!', 'success');
        setTimeout(() => window.location.reload(), 400);
      });
    }

    document.querySelectorAll('header [data-theme-toggle], .topbar [data-theme-toggle]').forEach((btn) => {
      btn.addEventListener('click', toggleTheme);
    });
  }

  function buildFooterInnerHtml() {
    return `
      <span>
        <strong>VănFlow</strong> — Ngữ văn THPT (CSE122) · Tác giả: <strong>DoHoanhQuangHuy (2551271157)</strong> ·
        <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">GitHub Repository</a>
      </span>
      <span>Nguồn dữ liệu: <code>${escapeHtml(window.VanFlowAPI.getModeLabel())}</code></span>
    `;
  }

  /** Dựng Header Khách có thanh phân luồng Văn 10/11/12 & Chuyên đề */
  async function initGuestLayout(activeKey, options = {}) {
    applySavedTheme();
    applyReadingPrefs();
    await window.VanFlowAPI.init();

    const user = window.VanFlowAuth.getCurrentUser();
    const headerHost = document.getElementById('guestHeader');
    const params = new URLSearchParams(window.location.search);
    const curGrade = options.activeGrade || params.get('grade') || '';
    const curTrack = options.activeTrack || params.get('track') || '';

    if (headerHost) {
      headerHost.innerHTML = `
        <a href="#mainContent" class="skip-link">Chuyển thẳng tới nội dung chính</a>
        <header class="guest-header">
          <div class="guest-header__inner">
            <a class="brand-logo" href="${url('index.html')}">
              <span class="brand-logo__mark" aria-hidden="true">V</span>
              <span>VănFlow<span class="brand-logo__sub">Ôn thi Ngữ văn THPT</span></span>
            </a>

            <nav class="guest-nav" aria-label="Điều hướng chính">
              <a href="${url('index.html')}" class="${activeKey === 'index' ? 'is-active' : ''}">Trang chủ</a>
              <a href="${url('visitor-preview.html')}" class="${activeKey === 'visitor-preview' ? 'is-active' : ''}">Đọc thử &amp; Bản đồ mẫu</a>
              ${
                user
                  ? `<a href="${url(window.VanFlowAuth.ROLE_HOME[user.role])}" class="btn btn--primary btn--sm">Vào trang ${escapeHtml(user.name)}</a>`
                  : `<a href="${url('register.html')}" class="${activeKey === 'register' ? 'is-active' : ''}">Đăng ký</a>
                     <a href="${url('login.html')}" class="btn btn--primary btn--sm">Đăng nhập</a>`
              }
            </nav>

            ${buildUtilityControlsHtml()}
          </div>

          <nav class="curriculum-ribbon" aria-label="Phân luồng theo Khối lớp và Chuyên đề Ngữ văn">
            <div class="curriculum-ribbon__inner">
              <div class="curriculum-group">
                <span class="curriculum-group__label">Khối lớp:</span>
                <a class="curriculum-pill ${curGrade === '10' ? 'is-active' : ''}" href="${url('index.html')}?grade=10">Văn 10</a>
                <a class="curriculum-pill ${curGrade === '11' ? 'is-active' : ''}" href="${url('index.html')}?grade=11">Văn 11</a>
                <a class="curriculum-pill ${curGrade === '12' ? 'is-active' : ''}" href="${url('index.html')}?grade=12">Văn 12</a>
              </div>
              <div class="curriculum-group">
                <span class="curriculum-group__label">Chuyên đề:</span>
                <a class="curriculum-pill ${curTrack === 'Soạn bài' ? 'is-active' : ''}" href="${url('index.html')}?track=${encodeURIComponent('Soạn bài')}">Soạn bài</a>
                <a class="curriculum-pill ${curTrack === 'Đọc hiểu' ? 'is-active' : ''}" href="${url('index.html')}?track=${encodeURIComponent('Đọc hiểu')}">Đọc hiểu</a>
                <a class="curriculum-pill ${curTrack === 'Nghị luận văn học' ? 'is-active' : ''}" href="${url('index.html')}?track=${encodeURIComponent('Nghị luận văn học')}">Nghị luận văn học</a>
              </div>
            </div>
          </nav>
        </header>
      `;
      bindUtilityEvents();
    }

    const footerHost = document.getElementById('guestFooter');
    if (footerHost) {
      footerHost.innerHTML = `<footer class="app-footer">${buildFooterInnerHtml()}</footer>`;
    }
  }

  /** Dựng khung Sidebar + Topbar + Route Guard cho Học sinh / Giáo viên / Admin */
  async function initRoleLayout({ pageKey, allowedRoles, title, subtitle }) {
    applySavedTheme();
    applyReadingPrefs();
    await window.VanFlowAPI.init();

    const user = window.VanFlowAuth.requireRole(allowedRoles);
    if (!user) return null;

    const navItems = NAV_BY_ROLE[user.role] || [];
    const sidebarHost = document.getElementById('appSidebar');
    const topbarHost = document.getElementById('appTopbar');
    const footerHost = document.getElementById('appFooter');

    if (sidebarHost) {
      const initial = String(user.name || 'U').trim().charAt(0).toUpperCase();
      sidebarHost.innerHTML = `
        <a class="brand-logo" href="${url('index.html')}">
          <span class="brand-logo__mark" aria-hidden="true">V</span>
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
              <span>${item.label}</span>
            </a>`
            )
            .join('')}
        </nav>
        <div style="border-top:1px solid var(--border-color); padding-top:12px;">
          <button type="button" id="vfLogoutBtn" class="btn btn--sm" style="width:100%;">Đăng xuất</button>
        </div>
      `;
    }

    if (topbarHost) {
      topbarHost.innerHTML = `
        <div class="topbar__left">
          <button type="button" id="vfMobileMenuBtn" class="btn btn--sm mobile-menu-btn" aria-label="Mở trình đơn điều hướng">☰ Menu</button>
          <div>
            <h1 class="topbar__title">${escapeHtml(title)}</h1>
            ${subtitle ? `<p class="topbar__subtitle">${escapeHtml(subtitle)}</p>` : ''}
          </div>
        </div>
        ${buildUtilityControlsHtml()}
      `;
    }

    if (footerHost) {
      footerHost.innerHTML = buildFooterInnerHtml();
    }

    bindUtilityEvents();

    const logoutBtn = document.getElementById('vfLogoutBtn');
    if (logoutBtn) logoutBtn.addEventListener('click', window.VanFlowAuth.logout);

    const mobileBtn = document.getElementById('vfMobileMenuBtn');
    if (mobileBtn && sidebarHost) {
      mobileBtn.addEventListener('click', () => {
        const opened = sidebarHost.classList.toggle('is-open');
        let backdrop = document.getElementById('vfSidebarBackdrop');
        if (opened) {
          if (!backdrop) {
            backdrop = document.createElement('div');
            backdrop.id = 'vfSidebarBackdrop';
            backdrop.className = 'sidebar-backdrop';
            backdrop.addEventListener('click', () => {
              sidebarHost.classList.remove('is-open');
              backdrop.remove();
            });
            document.body.appendChild(backdrop);
          }
        } else if (backdrop) {
          backdrop.remove();
        }
      });
    }

    return user;
  }

  /* 7. TRẠNG THÁI TẢI / RỖNG / LỖI, TOAST, BIỂU ĐỒ & FORM VALIDATION */
  function renderLoading(container, message = 'Đang tải học liệu Ngữ văn...') {
    if (!container) return;
    container.innerHTML = `
      <div class="state-box" role="status" aria-live="polite">
        <div class="spinner" aria-hidden="true"></div>
        <p class="text-muted" style="margin:0;">${escapeHtml(message)}</p>
      </div>
    `;
  }

  function renderEmpty(container, title, desc, actionLabel, onAction) {
    if (!container) return;
    container.innerHTML = `
      <div class="state-box" role="status">
        <div style="font-size:2rem; margin-bottom:6px;" aria-hidden="true">📜</div>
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
        <div style="font-size:1.9rem; margin-bottom:6px;" aria-hidden="true">⚠️</div>
        <h2 style="font-size:1.15rem; margin-bottom:6px;">Không thể tải dữ liệu</h2>
        <p style="margin:0 0 14px;">${escapeHtml(message || 'Đã xảy ra sự cố kết nối Mock API.')}</p>
        <div class="flex-gap" style="justify-content:center;">
          <button type="button" class="btn btn--primary btn--sm" data-retry-act="1">↻ Thử lại</button>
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
    formEl.querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));
    formEl.querySelectorAll('.field-error').forEach((el) => el.remove());
  }

  function showFieldError(inputEl, message) {
    if (!inputEl) return;
    inputEl.classList.add('is-invalid');
    const err = document.createElement('p');
    err.className = 'field-error';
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

    if (reducedMotion) return;

    // 8.3 Hào quang đèn dầu dịu dõi con trỏ trên thiết bị chuột
    if (window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      let glowTarget = null;
      document.addEventListener(
        'pointermove',
        (e) => {
          const card = e.target.closest('.hero-banner, .kpi-card, .vf-card-lift, .gallery-card');
          if (!card) return;
          glowTarget = card;
          const rect = glowTarget.getBoundingClientRect();
          glowTarget.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(1)}px`);
          glowTarget.style.setProperty('--my', `${(e.clientY - rect.top).toFixed(1)}px`);
        },
        { passive: true }
      );
    }

    // 8.4 Hiệu ứng đếm số mượt cho các thẻ KPI số học (bỏ qua lớp 12A1 / ngày tháng)
    function animateKpiValue(el) {
      const raw = (el.textContent || '').trim();
      if (!raw || raw === el.dataset.vfLastWritten || raw === el.dataset.vfCountedRaw) return;
      const m = raw.match(/^(\d+(?:\.\d+)?)(%|\/10)?$/);
      if (!m) return;

      if (el._vfCountRaf) {
        window.cancelAnimationFrame(el._vfCountRaf);
        el._vfCountRaf = 0;
      }
      if (el._vfCountTimer) {
        window.clearTimeout(el._vfCountTimer);
        el._vfCountTimer = 0;
      }

      const numStr = m[1];
      const suffix = m[2] || '';
      const target = parseFloat(numStr);
      if (!Number.isFinite(target)) return;

      const decimals = numStr.includes('.') ? numStr.split('.')[1].length : 0;
      const padLen = !decimals && numStr.startsWith('0') && numStr.length > 1 ? numStr.length : 0;
      const prev = parseFloat(el.dataset.vfCountedNum || '0');
      const startVal = Number.isFinite(prev) ? prev : 0;

      el.dataset.vfCountedRaw = raw;
      el.dataset.vfCountedNum = String(target);

      const duration = 420;
      let startTime = 0;

      function finishCount() {
        if (el._vfCountRaf) {
          window.cancelAnimationFrame(el._vfCountRaf);
          el._vfCountRaf = 0;
        }
        if (el._vfCountTimer) {
          window.clearTimeout(el._vfCountTimer);
          el._vfCountTimer = 0;
        }
        // Nếu mã bên ngoài vừa ghi giá trị mới khác giá trị đang đếm -> chạy lại theo giá trị mới
        const liveText = (el.textContent || '').trim();
        if (el.dataset.vfLastWritten && liveText !== el.dataset.vfLastWritten && liveText !== raw) {
          animateKpiValue(el);
          return;
        }
        el.dataset.vfLastWritten = raw;
        el.textContent = raw;
      }

      function tick(now) {
        const liveText = (el.textContent || '').trim();
        if (el.dataset.vfLastWritten && liveText !== el.dataset.vfLastWritten && liveText !== raw) {
          animateKpiValue(el);
          return;
        }
        if (!startTime) startTime = now;
        const t = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const cur = startVal + (target - startVal) * eased;
        if (t >= 1) {
          finishCount();
          return;
        }
        const out =
          decimals > 0
            ? cur.toFixed(decimals) + suffix
            : (padLen ? String(Math.round(cur)).padStart(padLen, '0') : String(Math.round(cur))) + suffix;
        el.dataset.vfLastWritten = out;
        el.textContent = out;
        el._vfCountRaf = window.requestAnimationFrame(tick);
      }

      el._vfCountRaf = window.requestAnimationFrame(tick);
      el._vfCountTimer = window.setTimeout(finishCount, duration + 140);
    }

    // 8.5 Hiệu ứng cuộn Scroll-Driven (ưu tiên CSS view() gốc, dự phòng IntersectionObserver)
    const supportsViewTimeline =
      typeof CSS !== 'undefined' &&
      typeof CSS.supports === 'function' &&
      CSS.supports('animation-timeline: view()');

    const revealObserver =
      !supportsViewTimeline && 'IntersectionObserver' in window
        ? new IntersectionObserver(
            (entries) => {
              entries.forEach((entry) => {
                if (entry.isIntersecting) {
                  entry.target.classList.add('is-in-view');
                  revealObserver.unobserve(entry.target);
                }
              });
            },
            { rootMargin: '0px 0px -16px 0px', threshold: 0.04 }
          )
        : null;

    function scanInteractiveElements() {
      document.querySelectorAll('.kpi-card__value').forEach(animateKpiValue);

      const candidates = document.querySelectorAll(
        '.card, .gallery-card, .literary-quote, .timeline-item'
      );
      let stagger = 0;
      candidates.forEach((el) => {
        if (el.dataset.vfObserved || el.classList.contains('vf-reveal')) return;
        el.dataset.vfObserved = '1';
        const rect = el.getBoundingClientRect();
        if (rect.top > window.innerHeight + 60) {
          if (supportsViewTimeline) {
            el.classList.add('vf-scroll-glide');
          } else if (revealObserver) {
            if (!el.style.getPropertyValue('--stagger-index')) {
              el.style.setProperty('--stagger-index', String(stagger % 6));
              stagger += 1;
            }
            el.classList.add('vf-scroll-wait');
            revealObserver.observe(el);
          }
        }
      });
    }

    let scanTimer = 0;
    function scheduleScan() {
      if (scanTimer) window.clearTimeout(scanTimer);
      scanTimer = window.setTimeout(scanInteractiveElements, 60);
    }

    scanInteractiveElements();

    if ('MutationObserver' in window) {
      const mo = new MutationObserver(scheduleScan);
      mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMotionEnhancements);
  } else {
    initMotionEnhancements();
  }

  applySavedTheme();
  applyReadingPrefs();

  window.VF = {
    url,
    asset,
    escapeHtml,
    formatDate,
    countWords,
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
    initRoleLayout,
    renderLoading,
    renderEmpty,
    renderError,
    toast,
    renderBarList,
    clearFormErrors,
    showFieldError,
    validateForm,
  };
})(window, document);
