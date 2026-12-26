/* ==========================================================================
   VĂNFLOW — TẦNG GIAO TIẾP DỮ LIỆU MOCK API KÉP (js/api.js)
   Phụ trách chính: Trương Quốc Nhật (JavaScript / Dữ liệu / Mock API)
   - Chế độ 1: Tự động dùng JSON Server tại http://localhost:3000 nếu đang chạy.
   - Chế độ 2: Dự phòng offline 100% qua LocalStorage (khởi tạo từ seed-data.js
     hoặc db.json), hoạt động mượt trên file://, Live Server và GitHub Pages.
   ========================================================================== */

(function (window) {
  'use strict';

  const API_BASE_URL = 'http://localhost:3000';
  const STORAGE_KEY = 'vanflow_db_v7_diacritics';
  const DEMO_STATE_KEY = 'vanflow_demo_state';
  const API_PREF_KEY = 'vanflow_api_mode'; // 'localstorage' (mặc định, 0 lỗi mạng) | 'json-server'

  let serverMode = null; // 'json-server' | 'localstorage'

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function isInsidePagesDir() {
    return window.location.pathname.replace(/\\/g, '/').includes('/pages/');
  }

  /** Đọc CSDL từ LocalStorage; nếu chưa có thì nạp từ seed-data.js hoặc db.json */
  async function getLocalDB() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.works) && Array.isArray(parsed.galleryItems)) {
          return parsed;
        }
      } catch (_) {
        // Dữ liệu lỗi -> khởi tạo lại bản sạch
      }
    }

    let seed = window.VANFLOW_SEED_DB;
    if (!seed) {
      const res = await fetch(isInsidePagesDir() ? '../db.json' : './db.json');
      seed = await res.json();
    }
    const fresh = clone(seed);
    // Hòa nhập tự động Gói dữ liệu đầy đủ 6 tập SGK Ngữ văn 10-11-12 (nếu đã nạp)
    const pack = window.VANFLOW_SGK_PACK;
    if (pack) {
      if (Array.isArray(fresh.genres)) {
        const g6 = fresh.genres.find((g) => Number(g.id) === 6);
        if (g6) g6.status = 'visible';
      }
      if (Array.isArray(fresh.works) && pack.CORE_WORK_PATCHES) {
        fresh.works.forEach((w) => {
          const patch = pack.CORE_WORK_PATCHES[Number(w.id)];
          if (patch) Object.assign(w, patch);
        });
      }
      const appendUnique = (key, extras) => {
        if (!Array.isArray(fresh[key]) || !Array.isArray(extras)) return;
        const existing = new Set(fresh[key].map((item) => Number(item.id)));
        extras.forEach((item) => {
          if (!existing.has(Number(item.id))) fresh[key].push(clone(item));
        });
      };
      appendUnique('works', pack.WORKS);
      appendUnique('workNodes', pack.WORK_NODES);
      appendUnique('characters', pack.CHARACTERS);
      appendUnique('quizQuestions', pack.EXTRA_QUIZ_QUESTIONS);
      appendUnique('outlines', pack.EXTRA_OUTLINES);
      appendUnique('writingTasks', pack.EXTRA_WRITING_TASKS);
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    return fresh;
  }

  function saveLocalDB(db) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  }

  /** Khởi tạo chế độ Mock API: ưu tiên LocalStorage offline (0 lỗi Console);
   *  chỉ gọi localhost:3000 khi bật ?api=json-server, cổng 3000 hoặc gọi useJsonServer() */
  async function init() {
    if (serverMode) return serverMode;

    const params = new URLSearchParams(window.location.search);
    const queryMode = params.get('api');
    if (queryMode === 'json-server' || queryMode === 'localstorage') {
      localStorage.setItem(API_PREF_KEY, queryMode);
    }

    const pref = localStorage.getItem(API_PREF_KEY);
    const shouldTryJsonServer =
      window.location.protocol !== 'file:' &&
      (pref === 'json-server' || window.location.port === '3000');

    if (shouldTryJsonServer) {
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 450);
        const res = await fetch(`${API_BASE_URL}/genres?_limit=1`, { signal: ctrl.signal });
        clearTimeout(timer);
        if (res.ok) {
          serverMode = 'json-server';
          return serverMode;
        }
      } catch (_) {
        // Không kết nối được JSON Server -> tự động lùi về LocalStorage
      }
    }

    await getLocalDB();
    serverMode = 'localstorage';
    return serverMode;
  }

  /** Cho phép chuyển sang JSON Server chủ động khi chạy `npm run api` */
  async function useJsonServer(enable = true) {
    localStorage.setItem(API_PREF_KEY, enable ? 'json-server' : 'localstorage');
    serverMode = null;
    return init();
  }

  function getModeLabel() {
    return serverMode === 'json-server'
      ? 'JSON Server (localhost:3000)'
      : 'Dữ liệu cục bộ trên trình duyệt (Ngoại tuyến)';
  }

  function getDemoState() {
    return sessionStorage.getItem(DEMO_STATE_KEY) || 'normal';
  }

  function setDemoState(state) {
    sessionStorage.setItem(DEMO_STATE_KEY, state || 'normal');
  }

  /** Đọc danh sách bản ghi (lọc archived, bộ lọc đa tiêu chí, tìm kiếm, sắp xếp) */
  async function getAll(resource, options = {}) {
    await init();
    if (options.delay !== 0) {
      await sleep(options.delay ?? 90);
    }

    const demoState = getDemoState();
    if (!options.ignoreDemoState) {
      if (demoState === 'error') {
        throw new Error('Không thể kết nối nguồn dữ liệu (Chế độ giả lập Lỗi đang bật).');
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

    if (!options.includeArchived) {
      list = list.filter((item) => item.status !== 'archived');
    }

    if (options.filters) {
      for (const [key, val] of Object.entries(options.filters)) {
        if (val !== undefined && val !== null && val !== '' && val !== 'all') {
          list = list.filter((item) => String(item[key]) === String(val));
        }
      }
    }

    if (options.search && options.search.trim() !== '') {
      const q = options.search.trim().toLowerCase();
      const fields = options.searchFields || ['title', 'name', 'label', 'author', 'prompt', 'question', 'email'];
      list = list.filter((item) =>
        fields.some((f) => String(item[f] || '').toLowerCase().includes(q))
      );
    }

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

  /** Đọc 1 bản ghi theo id */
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

  /** Tạo mới bản ghi (POST) — tự sinh id tăng dần và timestamps */
  async function create(resource, payload) {
    await init();
    const now = new Date().toISOString();

    if (serverMode === 'json-server') {
      const res = await fetch(`${API_BASE_URL}/${resource}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, createdAt: now, updatedAt: now }),
      });
      if (!res.ok) throw new Error(`Không thể tạo bản ghi trên ${resource}`);
      return await res.json();
    }

    const db = await getLocalDB();
    if (!Array.isArray(db[resource])) db[resource] = [];
    const maxId = db[resource].reduce((m, item) => Math.max(m, Number(item.id) || 0), 0);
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

  /** Cập nhật một phần bản ghi (PATCH) */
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

  /** Lưu trữ mềm / Đóng / Hủy / Vô hiệu hóa (thay Xóa cứng theo Mục 09) */
  async function archive(resource, id, nextStatus = 'archived') {
    return update(resource, id, { status: nextStatus });
  }

  /** Xóa thật (DELETE) — chỉ áp dụng cho bản nháp chưa phát sinh dữ liệu liên kết */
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

  /** Tính lại điểm viết trung bình của Học sinh sau khi Giáo viên chấm điểm */
  async function recalcStudentEssayAvg(studentId) {
    const subs = await getAll('essaySubmissions', { includeArchived: false, ignoreDemoState: true, delay: 0 });
    const scored = subs.filter(
      (s) => Number(s.studentId) === Number(studentId) && typeof s.score === 'number'
    );
    const avg = scored.length
      ? Math.round((scored.reduce((sum, s) => sum + s.score, 0) / scored.length) * 100) / 100
      : 0;
    await update('users', studentId, { essayAvg: avg });
    return avg;
  }

  /** Khôi phục dữ liệu về nguyên bản db.json */
  async function resetDatabase() {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(API_PREF_KEY);
    sessionStorage.setItem(DEMO_STATE_KEY, 'normal');
    serverMode = null;
    await getLocalDB();
    return true;
  }

  window.VanFlowAPI = {
    STORAGE_KEY,
    init,
    useJsonServer,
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
