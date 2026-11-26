/* ==========================================================================
   VĂNFLOW — ĐIỀU HƯỚNG, PHÂN QUYỀN, GIAO DIỆN CHUNG & VALIDATION (js/main.js)
   Phụ trách chính: SV3 (Bố cục, Điều hướng nhất quán, Phân quyền, Khả năng tiếp cận)
   ========================================================================== */

(function (window, document) {
  'use strict';

  const SESSION_KEY = 'vanflow_current_user';
  const THEME_KEY = 'vanflow_theme';

  /* 1. XỬ LÝ ĐƯỜNG DẪN TỰ ĐỘNG GIỮA THƯ MỤC GỐC (index.html) VÀ /pages/*.html */
  function isInsidePagesDir() {
    return window.location.pathname.replace(/\\/g, '/').includes('/pages/');
  }

  function url(fileName) {
    const inPages = isInsidePagesDir();
    if (fileName === 'index.html') {
      return inPages ? '../index.html' : 'index.html';
    }
    const clean = fileName.replace(/^pages\//, '');
    return inPages ? clean : `pages/${clean}`;
  }

  /* 2. TIỆN ÍCH CHUỖI, NGÀY THÁNG & CHỐNG XSS */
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

  /* 3. BẢN ĐỒ 10+ TRẠNG THÁI NGHIỆP VỤ BẮT BUỘC (MỤC 09 & NGUYÊN TẮC PHẠM VI) */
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

  /* 4. QUẢN LÝ CHẾ ĐỘ SÁNG / TỐI (DARK / LIGHT MODE) */
  function applySavedTheme() {
    const saved = localStorage.getItem(THEME_KEY) || 'light';
    document.documentElement.setAttribute('data-theme', saved);
    return saved;
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem(THEME_KEY, next);
    return next;
  }

  applySavedTheme();

  /* 5. QUẢN LÝ XÁC THỰC & PHÂN QUYỀN 4 VAI TRÒ (RBAC) */
  const ROLE_HOME = {
    student: 'student-dashboard.html',
    teacher: 'teacher-dashboard.html',
    admin: 'admin-dashboard.html',
  };

  const ROLE_LABELS = {
    guest: 'Khách',
    student: 'Học sinh',
    teacher: 'Giáo viên',
    admin: 'Quản trị viên',
  };

  function getCurrentUser() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function setCurrentUser(user) {
    if (!user) {
      localStorage.removeItem(SESSION_KEY);
      return;
    }
    const safeUser = { ...user };
    delete safeUser.password;
    localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
  }

  async function login(email, password) {
    const users = await window.VanFlowAPI.getAll('users', {
      includeArchived: true,
      ignoreDemoState: true,
    });
    const found = users.find(
      (u) => String(u.email).toLowerCase() === String(email).trim().toLowerCase()
    );
    if (!found || String(found.password) !== String(password)) {
      return { ok: false, message: 'Email hoặc mật khẩu không chính xác.' };
    }
    if (found.status === 'pending') {
      return {
        ok: false,
        status: 'pending',
        message: 'Tài khoản Giáo viên của bạn đang ở trạng thái Chờ duyệt. Vui lòng đợi Quản trị viên phê duyệt.',
      };
    }
    if (found.status === 'rejected') {
      return {
        ok: false,
        status: 'rejected',
        message: `Tài khoản đã bị từ chối duyệt. Lý do: ${found.rejectReason || 'Chưa đủ thông tin xác minh.'}`,
      };
    }
    if (found.status === 'disabled') {
      return {
        ok: false,
        status: 'disabled',
        message: 'Tài khoản này đã bị vô hiệu hóa. Vui lòng liên hệ Quản trị viên.',
      };
    }
    setCurrentUser(found);
    return { ok: true, user: found, redirect: url(ROLE_HOME[found.role] || 'index.html') };
  }

  /** Chuyển nhanh vai trò phục vụ kiểm thử / quay OBS / giảng viên chấm bài */
  async function quickSwitchRole(targetRole) {
    if (targetRole === 'guest') {
      setCurrentUser(null);
      window.location.href = url('index.html');
      return;
    }
    const users = await window.VanFlowAPI.getAll('users', {
      includeArchived: true,
      ignoreDemoState: true,
    });
    const demoAccount = users.find((u) => u.role === targetRole && u.status === 'active');
    if (demoAccount) {
      setCurrentUser(demoAccount);
      window.location.href = url(ROLE_HOME[targetRole]);
    }
  }

  function logout() {
    setCurrentUser(null);
    window.location.href = url('login.html');
  }

  /** Chặn truy cập trái vai trò (Route Guard -> đẩy sang 403.html hoặc login.html) */
  function requireRole(allowedRoles) {
    const user = getCurrentUser();
    if (!user) {
      window.location.href = url('login.html');
      return null;
    }
    const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
    if (!roles.includes(user.role)) {
      window.location.href = url('403.html');
      return null;
    }
    return user;
  }

  /* 6. CẤU HÌNH MENU ĐIỀU HƯỚNG NHẤT QUÁN CHO TỪNG VAI TRÒ */
  const NAV_BY_ROLE = {
    student: [
      { key: 'student-dashboard', label: '📊 Tiến độ học tập', file: 'student-dashboard.html' },
      { key: 'student-work-view', label: '🗺️ Khám phá tác phẩm', file: 'student-work-view.html' },
      { key: 'student-outline',   label: '🌿 Lập dàn ý theo bước', file: 'student-outline.html' },
      { key: 'student-writing',   label: '✍️ Làm bài viết & Nộp', file: 'student-writing.html' },
      { key: 'student-quiz',      label: '🎯 Quiz ôn tập nhanh', file: 'student-quiz.html' },
      { key: 'profile',           label: '👤 Hồ sơ cá nhân', file: 'profile.html' },
    ],
    teacher: [
      { key: 'teacher-dashboard',     label: '📋 Tổng quan lớp học', file: 'teacher-dashboard.html' },
      { key: 'teacher-work-manage',   label: '📚 Quản lý tác phẩm & Bản đồ', file: 'teacher-work-manage.html' },
      { key: 'teacher-outline-build', label: '🧩 Quản lý khung dàn ý', file: 'teacher-outline-build.html' },
      { key: 'teacher-assignment',    label: '📝 Giao & theo dõi bài viết', file: 'teacher-assignment.html' },
      { key: 'teacher-grading',       label: '🏅 Chấm bài theo tiêu chí', file: 'teacher-grading.html' },
      { key: 'profile',               label: '👤 Hồ sơ cá nhân', file: 'profile.html' },
    ],
    admin: [
      { key: 'admin-dashboard',       label: '🏛️ Quản trị hệ thống', file: 'admin-dashboard.html' },
      { key: 'admin-user-management', label: '👥 Quản lý tài khoản', file: 'admin-user-management.html' },
      { key: 'admin-config',          label: '⚙️ Cấu hình & Chủ đề', file: 'admin-config.html' },
      { key: 'profile',               label: '👤 Hồ sơ cá nhân', file: 'profile.html' },
    ],
  };

  function buildUtilityControlsHtml() {
    const user = getCurrentUser();
    const curRole = user ? user.role : 'guest';
    const demoState = window.VanFlowAPI ? window.VanFlowAPI.getDemoState() : 'normal';
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

    return `
      <div class="toolbar-Utilities">
        <label class="text-sm" aria-label="Chuyển nhanh vai trò demo">
          <select id="vfQuickRole" class="util-select" title="Chuyển nhanh vai trò để kiểm thử">
            <option value="guest" ${curRole === 'guest' ? 'selected' : ''}>Vai trò: Khách</option>
            <option value="student" ${curRole === 'student' ? 'selected' : ''}>Demo: Học sinh (12A1)</option>
            <option value="teacher" ${curRole === 'teacher' ? 'selected' : ''}>Demo: Giáo viên</option>
            <option value="admin" ${curRole === 'admin' ? 'selected' : ''}>Demo: Quản trị viên</option>
          </select>
        </label>
        <label class="text-sm" aria-label="Chế độ kiểm thử trạng thái giao diện">
          <select id="vfDemoState" class="util-select" title="Kiểm thử trạng thái Rỗng / Lỗi">
            <option value="normal" ${demoState === 'normal' ? 'selected' : ''}>Trạng thái: Bình thường</option>
            <option value="empty" ${demoState === 'empty' ? 'selected' : ''}>Giả lập: Rỗng (Empty)</option>
            <option value="error" ${demoState === 'error' ? 'selected' : ''}>Giả lập: Lỗi API (Error)</option>
          </select>
        </label>
        <button type="button" id="vfResetDbBtn" class="btn btn--sm" title="Khôi phục dữ liệu mẫu db.json">↺ Reset DB</button>
        <button type="button" id="vfThemeBtn" class="btn btn--sm" aria-label="Đổi chế độ Sáng/Tối">
          ${isDark ? '☀️ Sáng' : '🌙 Tối'}
        </button>
      </div>
    `;
  }

  function bindUtilityEvents() {
    const roleSel = document.getElementById('vfQuickRole');
    if (roleSel) {
      roleSel.addEventListener('change', (e) => quickSwitchRole(e.target.value));
    }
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
        toast('Đã khôi phục dữ liệu mẫu từ db.json!', 'success');
        setTimeout(() => window.location.reload(), 450);
      });
    }
    const themeBtn = document.getElementById('vfThemeBtn');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const next = toggleTheme();
        themeBtn.textContent = next === 'dark' ? '☀️ Sáng' : '🌙 Tối';
      });
    }
  }

  /** Dựng khung Header cho các trang Khách / Đăng nhập / Đăng ký */
  async function initGuestLayout(activeKey) {
    await window.VanFlowAPI.init();
    const headerHost = document.getElementById('guestHeader');
    const user = getCurrentUser();
    if (headerHost) {
      headerHost.innerHTML = `
        <a href="#mainContent" class="skip-link">Chuyển thẳng tới nội dung chính</a>
        <header class="guest-header">
          <div class="guest-header__inner">
            <a class="brand-logo" href="${url('index.html')}">
              <span class="brand-logo__mark" aria-hidden="true">V</span>
              <span>VănFlow</span>
            </a>
            <nav class="guest-nav" aria-label="Điều hướng công khai">
              <a href="${url('index.html')}" class="${activeKey === 'index' ? 'is-active' : ''}">Trang chủ</a>
              <a href="${url('visitor-preview.html')}" class="${activeKey === 'visitor-preview' ? 'is-active' : ''}">Đọc thử tác phẩm mẫu</a>
              ${
                user
                  ? `<a href="${url(ROLE_HOME[user.role])}" class="btn btn--primary btn--sm">Vào bảng điều khiển (${escapeHtml(user.name)})</a>`
                  : `<a href="${url('register.html')}" class="${activeKey === 'register' ? 'is-active' : ''}">Đăng ký</a>
                     <a href="${url('login.html')}" class="btn btn--primary btn--sm">Đăng nhập</a>`
              }
            </nav>
            ${buildUtilityControlsHtml()}
          </div>
        </header>
      `;
      bindUtilityEvents();
    }
    const footerHost = document.getElementById('guestFooter');
    if (footerHost) {
      footerHost.innerHTML = `
        <footer class="app-footer">
          <span><strong>VănFlow</strong> — Hệ thống học liệu trực quan & luyện viết Ngữ văn THPT (CSE122)</span>
          <span>Nguồn dữ liệu: <code>${escapeHtml(window.VanFlowAPI.getModeLabel())}</code></span>
        </footer>
      `;
    }
  }

  /** Dựng khung Sidebar + Topbar nhất quán cho Học sinh / Giáo viên / Admin */
  async function initRoleLayout({ pageKey, allowedRoles, title, subtitle }) {
    await window.VanFlowAPI.init();
    const user = requireRole(allowedRoles);
    if (!user) return null;

    const navItems = NAV_BY_ROLE[user.role] || [];
    const sidebarHost = document.getElementById('appSidebar');
    const topbarHost = document.getElementById('appTopbar');
    const footerHost = document.getElementById('appFooter');

    if (sidebarHost) {
      sidebarHost.innerHTML = `
        <a class="brand-logo" href="${url('index.html')}">
          <span class="brand-logo__mark" aria-hidden="true">V</span>
          <span>VănFlow</span>
        </a>
        <div class="sidebar__role-box">
          <div><strong>${escapeHtml(user.name)}</strong></div>
          <div style="color: var(--text-sidebar-muted)">
            ${escapeHtml(ROLE_LABELS[user.role])}${user.class ? ` · Lớp ${escapeHtml(user.class)}` : ''}
          </div>
        </div>
        <nav class="sidebar__nav" aria-label="Điều hướng theo vai trò">
          ${navItems
            .map(
              (item) => `
            <a href="${url(item.file)}" class="sidebar__link ${item.key === pageKey ? 'is-active' : ''}" ${item.key === pageKey ? 'aria-current="page"' : ''}>
              <span>${item.label}</span>
            </a>`
            )
            .join('')}
        </nav>
        <div style="border-top: 1px solid rgba(255,255,255,0.12); padding-top: 12px;">
          <button type="button" id="vfLogoutBtn" class="btn btn--sm" style="width:100%">Đăng xuất</button>
        </div>
      `;
    }

    if (topbarHost) {
      topbarHost.innerHTML = `
        <div class="topbar__left">
          <button type="button" id="vfMobileMenuBtn" class="btn btn--sm mobile-menu-btn" aria-label="Mở menu điều hướng">☰ Menu</button>
          <div>
            <h1 class="topbar__title">${escapeHtml(title)}</h1>
            ${subtitle ? `<p class="topbar__subtitle">${escapeHtml(subtitle)}</p>` : ''}
          </div>
        </div>
        ${buildUtilityControlsHtml()}
      `;
    }

    if (footerHost) {
      footerHost.innerHTML = `
        <span><strong>VănFlow</strong> · Học phần CSE122</span>
        <span>Chế độ dữ liệu: <code>${escapeHtml(window.VanFlowAPI.getModeLabel())}</code></span>
      `;
    }

    bindUtilityEvents();

    const logoutBtn = document.getElementById('vfLogoutBtn');
    if (logoutBtn) logoutBtn.addEventListener('click', logout);

    const mobileBtn = document.getElementById('vfMobileMenuBtn');
    if (mobileBtn && sidebarHost) {
      mobileBtn.addEventListener('click', () => {
        sidebarHost.classList.toggle('is-open');
        let backdrop = document.getElementById('vfSidebarBackdrop');
        if (sidebarHost.classList.contains('is-open')) {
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

  /* 7. CÁC THÀNH PHẦN HIỂN THỊ TRẠNG THÁI (LOADING / EMPTY / ERROR / TOAST / BIỂU ĐỒ) */
  function renderLoading(container, message = 'Đang tải dữ liệu học liệu...') {
    if (!container) return;
    container.innerHTML = `
      <div class="state-box" role="status" aria-live="polite">
        <div class="spinner" aria-hidden="true"></div>
        <p class="text-muted" style="margin:0">${escapeHtml(message)}</p>
      </div>
    `;
  }

  function renderEmpty(container, title, desc, actionLabel, onAction) {
    if (!container) return;
    container.innerHTML = `
      <div class="state-box" role="status">
        <div style="font-size:2rem; margin-bottom:6px" aria-hidden="true">📖</div>
        <h3 style="margin-bottom:6px">${escapeHtml(title || 'Chưa có dữ liệu')}</h3>
        <p class="text-muted" style="margin:0 0 14px">${escapeHtml(desc || 'Hiện chưa có bản ghi nào phù hợp.')}</p>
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
        <div style="font-size:1.8rem; margin-bottom:6px" aria-hidden="true">⚠️</div>
        <h3 style="margin-bottom:6px">Đã xảy ra sự cố tải dữ liệu</h3>
        <p style="margin:0 0 14px">${escapeHtml(message || 'Không thể kết nối tới nguồn dữ liệu.')}</p>
        <div class="flex-gap" style="justify-content:center">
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
    setTimeout(() => item.remove(), 3200);
  }

  /** Vẽ biểu đồ thanh ngang bằng CSS thuần (phục vụ 3 màn hình Dashboard) */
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

  /* 8. BỘ KIỂM TRA HỢP LỆ BIỂU MẪU DÙNG CHUNG (FORM VALIDATION — TƯỜNG MINH, DỄ SỬA) */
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

  /**
   * Kiểm tra hợp lệ biểu mẫu theo mảng quy tắc rõ ràng.
   * Ví dụ rule: { name: 'title', label: 'Tên tác phẩm', required: true, minLength: 3 }
   */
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

  window.VF = {
    url,
    escapeHtml,
    formatDate,
    countWords,
    statusBadge,
    ROLE_HOME,
    ROLE_LABELS,
    auth: {
      getCurrentUser,
      setCurrentUser,
      login,
      quickSwitchRole,
      logout,
      requireRole,
    },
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
