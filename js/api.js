/* ==========================================================================
   VĂNFLOW — TẦNG GIAO TIẾP DỮ LIỆU MOCK API KÉP (js/api.js)
   Phụ trách chính: SV2 (JavaScript / Dữ liệu / Mock API)
   Cơ chế hoạt động:
   1. Ưu tiên kết nối JSON Server tại http://localhost:3000 (nếu đang chạy).
   2. Tự động chuyển sang LocalStorage khởi tạo từ db.json / seed-data.js nếu
      máy chưa bật JSON Server hoặc mở trực tiếp trình duyệt / GitHub Pages.
   ========================================================================== */

(function (window) {
  'use strict';

  const API_BASE_URL = 'http://localhost:3000';
  const STORAGE_KEY = 'vanflow_db_v1';
  const DEMO_STATE_KEY = 'vanflow_demo_state'; // 'normal' | 'empty' | 'error'

  let serverMode = null; // null = chưa kiểm tra, 'json-server' | 'localstorage'

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  /** Đọc CSDL từ LocalStorage; nếu chưa có thì nạp từ dữ liệu gốc db.json */
  async function getLocalDB() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch (e) {
        console.warn('Dữ liệu LocalStorage lỗi, tiến hành nạp lại từ bản gốc.');
      }
    }
    let seed = window.VANFLOW_SEED_DB;
    if (!seed) {
      const inPages = window.location.pathname.replace(/\\/g, '/').includes('/pages/');
      const res = await fetch(inPages ? '../db.json' : './db.json');
      seed = await res.json();
    }
    const fresh = clone(seed);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    return fresh;
  }

  function saveLocalDB(db) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  }

  /** Kiểm tra nhanh xem JSON Server có đang bật ở cổng 3000 hay không (lưu phiên để không thử lại nhiều lần) */
  async function init() {
    if (serverMode) return serverMode;
    const cachedMode = sessionStorage.getItem('vanflow_detected_mode');
    if (cachedMode === 'localstorage') {
      await getLocalDB();
      serverMode = 'localstorage';
      return serverMode;
    }
    if (window.location.protocol !== 'file:') {
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 350);
        const res = await fetch(`${API_BASE_URL}/genres?_limit=1`, { signal: ctrl.signal });
        clearTimeout(timer);
        if (res.ok) {
          serverMode = 'json-server';
          sessionStorage.setItem('vanflow_detected_mode', 'json-server');
          return serverMode;
        }
      } catch (_) {
        // Không bật JSON Server -> dùng LocalStorage bình thường
      }
    }
    await getLocalDB();
    serverMode = 'localstorage';
    sessionStorage.setItem('vanflow_detected_mode', 'localstorage');
    return serverMode;
  }

  function getModeLabel() {
    return serverMode === 'json-server'
      ? 'JSON Server (localhost:3000)'
      : 'Mock API LocalStorage (db.json)';
  }

  function getDemoState() {
    return sessionStorage.getItem(DEMO_STATE_KEY) || 'normal';
  }

  function setDemoState(state) {
    sessionStorage.setItem(DEMO_STATE_KEY, state || 'normal');
  }

  /** Đọc danh sách bản ghi (hỗ trợ lọc archived, tìm kiếm, bộ lọc và giả lập trạng thái) */
  async function getAll(resource, options = {}) {
    await init();
    await sleep(options.delay ?? 120); // Độ trễ nhỏ để thể hiện trạng thái Đang tải (Loading)

    const demoState = getDemoState();
    if (!options.ignoreDemoState) {
      if (demoState === 'error') {
        throw new Error('Không thể tải dữ liệu từ Mock API (Đang bật chế độ giả lập Lỗi).');
      }
      if (demoState === 'empty') {
        return [];
      }
    }

    let list = [];
    if (serverMode === 'json-server') {
      const res = await fetch(`${API_BASE_URL}/${resource}`);
      if (!res.ok) throw new Error(`Lỗi HTTP ${res.status} khi đọc ${resource}`);
      list = await res.json();
    } else {
      const db = await getLocalDB();
      list = clone(db[resource] || []);
    }

    // Mặc định ẩn bản ghi đã Lưu trữ (archived) trừ khi truyền includeArchived: true
    if (!options.includeArchived) {
      list = list.filter((item) => item.status !== 'archived');
    }

    // Lọc theo các trường chính xác (filters: { genreId: 1, status: 'published' })
    if (options.filters) {
      for (const [key, val] of Object.entries(options.filters)) {
        if (val !== undefined && val !== null && val !== '' && val !== 'all') {
          list = list.filter((item) => String(item[key]) === String(val));
        }
      }
    }

    // Tìm kiếm từ khóa không phân biệt hoa thường
    if (options.search && options.search.trim() !== '') {
      const q = options.search.trim().toLowerCase();
      const fields = options.searchFields || ['title', 'name', 'label', 'prompt', 'question', 'email'];
      list = list.filter((item) =>
        fields.some((f) => String(item[f] || '').toLowerCase().includes(q))
      );
    }

    // Sắp xếp nếu có yêu cầu
    if (options.sortBy) {
      const dir = options.sortDir === 'desc' ? -1 : 1;
      list.sort((a, b) => {
        const va = a[options.sortBy] ?? '';
        const vb = b[options.sortBy] ?? '';
        if (va < vb) return -1 * dir;
        if (va > vb) return 1 * dir;
        return 0;
      });
    }

    return list;
  }

  /** Đọc chi tiết 1 bản ghi theo id */
  async function getById(resource, id) {
    await init();
    if (serverMode === 'json-server') {
      const res = await fetch(`${API_BASE_URL}/${resource}/${id}`);
      if (!res.ok) return null;
      return await res.json();
    }
    const db = await getLocalDB();
    const found = (db[resource] || []).find((item) => Number(item.id) === Number(id));
    return found ? clone(found) : null;
  }

  /** Tạo mới bản ghi (POST) — tự động sinh id và createdAt, updatedAt */
  async function create(resource, payload) {
    await init();
    const now = new Date().toISOString();

    if (serverMode === 'json-server') {
      const body = { ...payload, createdAt: now, updatedAt: now };
      const res = await fetch(`${API_BASE_URL}/${resource}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error(`Không thể tạo mới trên ${resource}`);
      return await res.json();
    }

    const db = await getLocalDB();
    if (!Array.isArray(db[resource])) db[resource] = [];
    const maxId = db[resource].reduce((max, item) => Math.max(max, Number(item.id) || 0), 0);
    const record = {
      id: maxId + 1,
      ...payload,
      createdAt: payload.createdAt || now,
      updatedAt: now,
    };
    db[resource].push(record);
    saveLocalDB(db);
    return clone(record);
  }

  /** Cập nhật một phần bản ghi (PATCH) — tự động cập nhật updatedAt */
  async function update(resource, id, patch) {
    await init();
    const now = new Date().toISOString();

    if (serverMode === 'json-server') {
      const res = await fetch(`${API_BASE_URL}/${resource}/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...patch, updatedAt: now }),
      });
      if (!res.ok) throw new Error(`Không thể cập nhật ${resource}/${id}`);
      return await res.json();
    }

    const db = await getLocalDB();
    const list = db[resource] || [];
    const idx = list.findIndex((item) => Number(item.id) === Number(id));
    if (idx === -1) throw new Error(`Không tìm thấy bản ghi #${id} trong ${resource}`);
    list[idx] = { ...list[idx], ...patch, id: list[idx].id, updatedAt: now };
    saveLocalDB(db);
    return clone(list[idx]);
  }

  /** Lưu trữ mềm / Đóng / Hủy / Vô hiệu hóa (thay cho Xóa cứng theo quy tắc Mục 09) */
  async function archive(resource, id, nextStatus = 'archived') {
    return update(resource, id, { status: nextStatus });
  }

  /** Xóa thật (DELETE) — chỉ dùng cho bản nháp chưa phát sinh dữ liệu liên quan */
  async function remove(resource, id) {
    await init();
    if (serverMode === 'json-server') {
      const res = await fetch(`${API_BASE_URL}/${resource}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(`Không thể xóa ${resource}/${id}`);
      return true;
    }
    const db = await getLocalDB();
    db[resource] = (db[resource] || []).filter((item) => Number(item.id) !== Number(id));
    saveLocalDB(db);
    return true;
  }

  /** Tính lại điểm viết trung bình (essayAvg) của Học sinh từ các bài đã chấm điểm */
  async function recalcStudentEssayAvg(studentId) {
    const subs = await getAll('essaySubmissions', { includeArchived: true, ignoreDemoState: true });
    const scored = subs.filter(
      (s) => Number(s.studentId) === Number(studentId) && typeof s.score === 'number'
    );
    const avg = scored.length
      ? Math.round((scored.reduce((sum, s) => sum + s.score, 0) / scored.length) * 100) / 100
      : 0;
    await update('users', studentId, { essayAvg: avg });
    return avg;
  }

  /** Khôi phục dữ liệu về nguyên bản db.json (phục vụ quay lại OBS / kiểm thử) */
  async function resetDatabase() {
    localStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem('vanflow_detected_mode');
    sessionStorage.setItem(DEMO_STATE_KEY, 'normal');
    serverMode = null;
    await getLocalDB();
    return true;
  }

  window.VanFlowAPI = {
    init,
    getModeLabel,
    getDemoState,
    setDemoState,
    getAll,
    getById,
    create,
    update,
    archive,
    remove,
    recalcStudentEssayAvg,
    resetDatabase,
  };
})(window);
