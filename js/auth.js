/* ==========================================================================
   VĂNFLOW — MÔ-ĐUN XÁC THỰC & PHÂN QUYỀN 4 VAI TRÒ (js/auth.js)
   Phụ trách chính: Nguyễn Tường Thành Nam (Xác thực phiên, Route Guard 403, Duyệt Giáo viên)
   ========================================================================== */

(function (window) {
  'use strict';

  const SESSION_KEY = 'vanflow_current_user_v2';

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

  function isInsidePagesDir() {
    return window.location.pathname.replace(/\\/g, '/').includes('/pages/');
  }

  function resolvePageUrl(fileName) {
    const inPages = isInsidePagesDir();
    if (fileName === 'index.html') {
      return inPages ? '../index.html' : 'index.html';
    }
    const clean = String(fileName || '').replace(/^pages\//, '');
    return inPages ? clean : `pages/${clean}`;
  }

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

  /** Đăng nhập kiểm tra đủ các trạng thái tài khoản: active, pending, rejected, disabled */
  async function login(email, password) {
    const users = await window.VanFlowAPI.getAll('users', {
      includeArchived: true,
      ignoreDemoState: true,
      delay: 0,
    });
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const found = users.find((u) => String(u.email || '').toLowerCase() === normalizedEmail);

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
        message: `Tài khoản đã bị từ chối duyệt. Lý do: ${found.rejectReason || 'Chưa cung cấp đủ thông tin xác minh.'}`,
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
    return {
      ok: true,
      user: getCurrentUser(),
      redirect: resolvePageUrl(ROLE_HOME[found.role] || 'index.html'),
    };
  }

  /** Đăng ký mới: Học sinh -> active ngay; Giáo viên -> pending chờ Admin duyệt */
  async function register({ name, email, password, role, className, school }) {
    const users = await window.VanFlowAPI.getAll('users', {
      includeArchived: true,
      ignoreDemoState: true,
      delay: 0,
    });
    const normalizedEmail = String(email || '').trim().toLowerCase();
    if (users.some((u) => String(u.email || '').toLowerCase() === normalizedEmail)) {
      return { ok: false, message: 'Địa chỉ email này đã tồn tại trong hệ thống.' };
    }

    const safeRole = role === 'teacher' ? 'teacher' : 'student';
    const status = safeRole === 'teacher' ? 'pending' : 'active';
    const created = await window.VanFlowAPI.create('users', {
      name: String(name || '').trim(),
      email: normalizedEmail,
      password: String(password || ''),
      role: safeRole,
      class: String(className || '').trim(),
      school: String(school || 'THPT Chu Văn An').trim(),
      essayAvg: 0,
      status,
    });

    if (status === 'active') {
      setCurrentUser(created);
    }

    return { ok: true, user: created, status };
  }

  /** Chuyển nhanh vai trò demo (hỗ trợ kiểm thử, quay OBS & bảo vệ) */
  async function quickSwitchRole(targetRole) {
    if (targetRole === 'guest') {
      setCurrentUser(null);
      window.location.href = resolvePageUrl('index.html');
      return null;
    }
    const users = await window.VanFlowAPI.getAll('users', {
      includeArchived: true,
      ignoreDemoState: true,
      delay: 0,
    });
    const demoUser = users.find((u) => u.role === targetRole && u.status === 'active');
    if (demoUser) {
      setCurrentUser(demoUser);
      window.location.href = resolvePageUrl(ROLE_HOME[targetRole]);
      return getCurrentUser();
    }
    return null;
  }

  function logout() {
    setCurrentUser(null);
    window.location.href = resolvePageUrl('login.html');
  }

  /** Kiểm tra quyền truy cập (hàm thuần không tự redirect, dễ kiểm thử) */
  function checkAccess(allowedRoles) {
    const user = getCurrentUser();
    if (!user) {
      return { allowed: false, code: 401, redirectUrl: resolvePageUrl('login.html'), user: null };
    }
    const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
    if (!roles.includes(user.role)) {
      return { allowed: false, code: 403, redirectUrl: resolvePageUrl('403.html'), user };
    }
    return { allowed: true, code: 200, redirectUrl: null, user };
  }

  /** Route Guard: Chặn truy cập trái vai trò và chuyển sang 403.html hoặc login.html */
  function requireRole(allowedRoles) {
    const result = checkAccess(allowedRoles);
    if (!result.allowed) {
      window.location.href = result.redirectUrl;
      return null;
    }
    return result.user;
  }

  window.VanFlowAuth = {
    ROLE_HOME,
    ROLE_LABELS,
    resolvePageUrl,
    getCurrentUser,
    setCurrentUser,
    login,
    register,
    quickSwitchRole,
    logout,
    checkAccess,
    requireRole,
  };
})(window);
