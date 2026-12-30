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

  /** Loại bỏ trường mật khẩu trước khi trả danh sách người dùng về giao diện trình duyệt */
  function stripSensitiveFields(resource, record) {
    if (!record || typeof record !== 'object') return record;
    if (resource === 'essaySubmissions' && typeof record.content === 'string' && window.VF?.countWords) {
      return { ...record, wordCount: window.VF.countWords(record.content) };
    }
    if (resource === 'users') {
      const clean = { ...record };
      delete clean.password;
      return clean;
    }
    return record;
  }

  function isInsidePagesDir() {
    return window.location.pathname.replace(/\\/g, '/').includes('/pages/');
  }

  // Bổ sung học liệu 3.2.1 một lần, giữ mã của dữ liệu đã có và không ghi đè nội dung giáo viên.
  function upgrade321(db, pack) {
    if (db.materials321 && db.quizOptions321) return false;
    if (!pack?.TASKS_321 || !Array.isArray(db.quizQuestions)
        || !Array.isArray(db.workNodes) || !Array.isArray(db.writingTasks)) return false;
    const append = (list, row) => {
      const copy = clone(row);
      if (list.some(old => Number(old.id) === row.id)) {
        copy.id = Math.max(...list.map(old => Number(old.id) || 0), 3213) + 1;
      }
      list.push(copy);
    };
    const hasWork = id => db.works.some(work => Number(work.id) === id);
    for (const node of db.materials321 ? [] : pack.PATHS_321) {
      const group = db.workNodes.filter(n => Number(n.workId) === node.workId);
      if (!hasWork(node.workId) || group.some(n => n.label === node.label)) continue;
      const previous = group.find(n => n.order === node.order - 1 && n.status !== 'archived');
      if (previous) append(db.workNodes, { ...node, fromNodeId: previous.id });
    }
    for (const task of db.materials321 ? [] : pack.TASKS_321) {
      if (!hasWork(task.workId) || db.writingTasks.some(t => t.workId === task.workId && t.title === task.title)) continue;
      const template = db.outlines?.find(o => o.id === task.outlineId && o.workId === task.workId && o.status === 'published');
      if (template) append(db.writingTasks, task);
    }
    const original = [...(window.VANFLOW_SEED_DB?.quizQuestions || []), ...pack.EXTRA_QUIZ_QUESTIONS];
    for (const question of db.quizQuestions) {
      if (question.status !== 'active') continue;
      const model = original.find(q => q.workId === question.workId && q.question === question.question);
      // Trước khi bổ sung ngày cho gói SGK, câu gốc chưa có updatedAt.
      if (!model || model.correctIndex !== question.correctIndex || (question.updatedAt && model.updatedAt !== question.updatedAt)
          || question.hint !== model.hint || question.explanation !== model.explanation) continue;
      const old = pack.OLD_OPTIONS_320[model.id];
      if (old && JSON.stringify(question.options) === JSON.stringify(old)) {
        question.options = model.options.slice();
      }
      if (!question.level && pack.LEVELS_321[model.id] && JSON.stringify(question.options) === JSON.stringify(model.options)) {
        question.level = pack.LEVELS_321[model.id];
      }
    }
    db.materials321 = true;
    db.quizOptions321 = true;
    return true;
  }

  // Chỉ chuyển các mẫu còn nguyên. Không đặt lại kho hay đổi mã do người dùng tạo.
  function upgradeCatalog(db, pack) {
    const seed = window.VANFLOW_SEED_DB;
    if (db.catalog321 || !pack?.EXTRA_TOPICS || !seed?.topics?.some(t => t.id === 8)
        || !Array.isArray(db.topics)) return false;

    // Kho cũ có thể đã dùng mã 7–14. Không chiếm mã hoặc mở lại chủ đề đã ẩn.
    const newTopics = [...seed.topics.filter(t => t.id === 7 || t.id === 8), ...pack.EXTRA_TOPICS];
    let next = Math.max(...db.topics.map(t => Number(t.id) || 0), ...newTopics.map(t => t.id)) + 1;
    const ids = new Map();
    for (const topic of newTopics) {
      let found = db.topics.find(t => t.name === topic.name);
      if (!found) {
        found = clone(topic);
        if (db.topics.some(t => Number(t.id) === topic.id)) found.id = next++;
        db.topics.push(found);
      }
      if (found.status === 'visible' && Number(found.genreId) === topic.genreId) ids.set(topic.id, found.id);
    }

    const models = [...seed.works, ...pack.WORKS];
    for (const work of db.works) {
      const previous = pack.OLD_WORK_TOPICS[work.id];
      if (!previous || work.topicId !== previous || work.isCustomContent) continue;
      const model = models.find(w => w.id === work.id);
      const originalDate = work.id === 7 ? '2026-11-22T10:00:00.000Z'
        : work.id === 8 ? '2026-11-12T16:00:00.000Z' : model?.createdAt;
      if (!model || work.updatedAt !== originalDate || !ids.has(model.topicId)
          || work.genreId !== model.genreId || work.title !== model.title || work.author !== model.author
          || work.createdAt !== model.createdAt || work.status !== 'published') continue;
      work.topicId = ids.get(model.topicId);
      work.updatedAt = model.updatedAt;
    }

    // Không dùng riêng mã số để nhận diện câu hỏi, nút hay đề đã đổi mã khi nâng cấp.
    function addDates(rows, samples, key) {
      for (const row of rows || []) {
        if (row.createdAt && row.updatedAt) continue;
        const model = samples.find(s => s.workId === row.workId && s[key] === row[key]);
        if (!model || model.status !== row.status) continue;
        // Không gán ngày phát hành cho một bản đã sửa tay hoặc do giáo viên soạn.
        const original = Object.keys(model).every(k =>
          ['id', 'createdAt', 'updatedAt', 'level'].includes(k) || JSON.stringify(row[k]) === JSON.stringify(model[k]));
        if (!original) continue;
        row.createdAt ||= row.updatedAt && row.updatedAt < model.createdAt ? row.updatedAt : model.createdAt;
        row.updatedAt ||= row.createdAt > model.updatedAt ? row.createdAt : model.updatedAt;
      }
    }
    addDates(db.workNodes, pack.WORK_NODES, 'label');
    addDates(db.outlines, pack.EXTRA_OUTLINES, 'title');
    addDates(db.writingTasks, pack.EXTRA_WRITING_TASKS, 'title');
    addDates(db.quizQuestions, pack.EXTRA_QUIZ_QUESTIONS, 'question');

    // Chỉ sửa lớp và điểm tổng hợp của đúng tài khoản mẫu với lịch sử mẫu còn nguyên.
    function repairStudent(id, field, previous, oldDate) {
      const user = db.users?.find(u => u.id === id);
      const model = seed.users.find(u => u.id === id);
      if (!user || user[field] !== previous || user.updatedAt !== oldDate || user.email !== model.email
          || user.role !== 'student' || user.status !== model.status || !Array.isArray(db.essaySubmissions)) return;
      const mine = rows => rows.filter(s => s.studentId === id);
      if (JSON.stringify(mine(db.essaySubmissions)) !== JSON.stringify(mine(seed.essaySubmissions))) return;
      user[field] = model[field];
      user.updatedAt = model.updatedAt;
    }
    const task = db.writingTasks?.find(t => t.id === 4);
    if (task?.class === '12A1' && task.workId === 4) repairStudent(4, 'class', '11A2', '2026-11-10T11:20:00.000Z');
    repairStudent(1, 'essayAvg', 7.5, '2026-11-20T14:30:00.000Z');
    db.catalog321 = true;
    return true;
  }

  /** Đọc CSDL từ LocalStorage; nếu chưa có thì nạp từ seed-data.js hoặc db.json */
  async function getLocalDB() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      let parsed;
      try { parsed = JSON.parse(raw); } catch (_) { parsed = null; }
      if (parsed && Array.isArray(parsed.works) && Array.isArray(parsed.galleryItems)) {
        // Gói mẫu cũ gắn nhầm đề Tây Tiến với khung của Vợ chồng A Phủ.
        // Bỏ qua riêng liên kết sai này khi đọc, giữ nguyên khung do giáo viên đã đổi.
        if (Array.isArray(parsed.writingTasks) && Array.isArray(parsed.outlines)) {
          const task = parsed.writingTasks.find(t => t?.id === 4 && t.workId === 4 && t.outlineId === 1);
          if (task && parsed.outlines.some(o => o?.id === 1 && o.workId === 1)) task.outlineId = null;
        }
        const pack = window.VANFLOW_SGK_PACK;
        // Cập nhật một lần cho kho cũ. Không đụng tới bản đồ giáo viên đã soạn.
        if (!parsed.preview31Added && pack?.ADDED_NODES && Array.isArray(parsed.workNodes) && Array.isArray(parsed.quizQuestions)) {
          const nodes = parsed.workNodes;
          for (const id of [7, 8]) {
            const extra = pack.ADDED_NODES.filter(n => n.workId === id);
            if (!nodes.some(n => Number(n.workId) === id || extra.some(e => e.id === Number(n.id)))) {
              nodes.push(...clone(extra));
            }
          }
          for (const q of pack.ADDED_QUESTIONS) {
            if (!parsed.quizQuestions.some(old => Number(old.id) === q.id || old.question === q.question)) {
              parsed.quizQuestions.push(clone(q));
            }
          }
          parsed.preview31Added = true;
          // Khi bộ nhớ đầy, vẫn dùng dữ liệu đã đọc và không khởi tạo lại kho.
          try { saveLocalDB(parsed); } catch (_) { /* Thử lại khi mở trang tiếp theo. */ }
        }
        // Bảo toàn cả câu hỏi đã sửa và câu giáo viên tự tạo trùng mã.
        if (!parsed.practiceQuestionsAdded && pack?.PRACTICE_QUESTIONS && Array.isArray(parsed.quizQuestions)) {
          const list = parsed.quizQuestions;
          for (const question of pack.PRACTICE_QUESTIONS) {
            if (list.some(q => q.question === question.question && Number(q.workId) === question.workId)) continue;
            const copy = clone(question);
            if (list.some(q => Number(q.id) === copy.id)) copy.id = Math.max(736, ...list.map(q => Number(q.id) || 0)) + 1;
            list.push(copy);
          }
          parsed.practiceQuestionsAdded = true;
          try { saveLocalDB(parsed); } catch (_) { /* Vẫn có thể ôn trong phiên này. */ }
        }
        // Bổ sung một lần, không sửa câu tự soạn, mã cũ hay lịch sử của học sinh.
        if (!parsed.review32Added && pack?.REVIEW_QUESTIONS && Array.isArray(parsed.quizQuestions)) {
          const list = parsed.quizQuestions;
          const ids = new Set(list.map(q => Number(q.id)));
          let freeId = Math.max(...ids, ...pack.REVIEW_QUESTIONS.map(q => q.id)) + 1;
          for (const q of pack.REVIEW_QUESTIONS) {
            if (list.some(old => Number(old.workId) === q.workId && old.question === q.question)) continue;
            const id = ids.has(q.id) ? freeId++ : q.id;
            list.push({ ...clone(q), id });
            ids.add(id);
          }
          parsed.review32Added = true;
          try { saveLocalDB(parsed); } catch (_) { /* Kho cũ còn nguyên nếu hết dung lượng. */ }
        }
        const added = upgrade321(parsed, pack);
        if (upgradeCatalog(parsed, pack) || added) {
          try { saveLocalDB(parsed); } catch (_) { /* Không mất kho gốc khi đầy bộ nhớ. */ }
        }
        return parsed;
      }
      // Nếu dữ liệu không đọc được, giữ một bản để có thể phục hồi trước khi tạo kho mẫu.
      try {
        localStorage.setItem(STORAGE_KEY + '_backup_' + Date.now(), raw);
      } catch (_) {
        throw new Error('Không thể sao lưu kho cũ. Hãy giải phóng dung lượng rồi thử lại.');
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
      appendUnique('topics', pack.EXTRA_TOPICS);
      appendUnique('works', pack.WORKS);
      appendUnique('workNodes', pack.WORK_NODES);
      appendUnique('characters', pack.CHARACTERS);
      appendUnique('quizQuestions', pack.EXTRA_QUIZ_QUESTIONS);
      appendUnique('outlines', pack.EXTRA_OUTLINES);
      appendUnique('writingTasks', pack.EXTRA_WRITING_TASKS);
      fresh.review32Added = Boolean(pack.REVIEW_QUESTIONS);
      fresh.preview31Added = Boolean(pack.ADDED_NODES);
      fresh.practiceQuestionsAdded = Boolean(pack.PRACTICE_QUESTIONS);
      upgrade321(fresh, pack);
      fresh.catalog321 = Boolean(pack.EXTRA_TOPICS && seed.topics.some(t => t.id === 8));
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
      if (demoState === 'slow' && options.delay !== 0) await sleep(1400);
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

    // Bốn đề luyện tập của gói SGK cũ chưa có lớp. Giữ nguyên các đề giáo viên đã sửa.
    if (resource === 'writingTasks') {
      list.forEach(t => {
        if (!t.class && [101, 102, 103, 104].includes(Number(t.id))) t.class = 'Luyện chung';
      });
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

    if (resource === 'essaySubmissions' || (resource === 'users' && !options._includeSensitive)) {
      list = list.map((item) => stripSensitiveFields(resource, item));
    }

    return list;
  }

  /** Đọc 1 bản ghi theo id */
  async function getById(resource, id) {
    await init();
    if (serverMode === 'json-server') {
      const res = await fetch(`${API_BASE_URL}/${resource}/${id}`);
      if (!res.ok) return null;
      return stripSensitiveFields(resource, await res.json());
    }
    const db = await getLocalDB();
    const found = (db[resource] || []).find((item) => Number(item.id) === Number(id));
    return found ? stripSensitiveFields(resource, clone(found)) : null;
  }

  /**
   * Đối chiếu tài khoản đăng nhập cho chế độ mô phỏng cục bộ (demo).
   * Lưu ý bảo mật: chỉ dùng cho bản trình diễn tĩnh LocalStorage/JSON Server;
   * không trả về trường password ra ngoài lớp auth và không thay thế xác thực máy chủ thực tế.
   */
  async function verifyDemoCredentials(email, password) {
    const rawUsers = await getAll('users', {
      includeArchived: true,
      ignoreDemoState: true,
      delay: 0,
      _includeSensitive: true,
    });
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const found = rawUsers.find((u) => String(u.email || '').toLowerCase() === normalizedEmail);
    if (!found || String(found.password) !== String(password)) {
      return { matched: false, user: null };
    }
    return { matched: true, user: stripSensitiveFields('users', found) };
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
    return stripSensitiveFields(resource, clone(record));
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
      return stripSensitiveFields(resource, await res.json());
    }

    const db = await getLocalDB();
    const list = db[resource] || [];
    const idx = list.findIndex((item) => Number(item.id) === Number(id));
    if (idx === -1) throw new Error(`Không tìm thấy bản ghi #${id} trong ${resource}`);
    list[idx] = { ...list[idx], ...patch, id: list[idx].id, updatedAt: now };
    saveLocalDB(db);
    return stripSensitiveFields(resource, clone(list[idx]));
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

  /** Tính lại điểm viết trung bình của Học sinh theo đúng bản ghi MỚI NHẤT của mỗi đề (tránh tính trùng 1 đề) */
  async function recalcStudentEssayAvg(studentId) {
    const subs = await getAll('essaySubmissions', { includeArchived: false, ignoreDemoState: true, delay: 0 });
    const mine = subs.filter((s) => Number(s.studentId) === Number(studentId));
    const latestPerTask =
      window.VF && window.VF.submissions
        ? window.VF.submissions.normalize(mine, { includeDrafts: false, includeArchived: false }).latestList
        : mine.filter((s) => s.status !== 'draft');
    const scored = latestPerTask.filter((s) => typeof s.score === 'number');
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
    verifyDemoCredentials,
    create,
    update,
    archive,
    remove,
    recalcStudentEssayAvg,
    resetDatabase,
  };
})(window);
