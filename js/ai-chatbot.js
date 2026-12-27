/* Tra cứu khi vấn đáp · Tìm theo tên hàm trong docs/bao-ve.md
   checkGeminiCompliance → callGeminiStream → buildLocalSmartReply → initChatbotWidget → sendMessage */
/* ==========================================================================
   VĂNFLOW — TRỢ LÝ NGỮ VĂN & KIẾN TRÚC NHÀ CUNG CẤP AI (js/ai-chatbot.js)
   --------------------------------------------------------------------------
   Kiến trúc tách đôi rõ ràng giữa:
   1. Tầng Nhà cung cấp AI (AIProviderRegistry):
      - `local-literature`: Trợ lý Ngữ văn ngoại tuyến (mặc định, 0 truyền dữ liệu ra ngoài).
      - `external-compliant`: Khe cắm mở rộng cho nhà cung cấp AI đạt điều khoản giáo dục
        dành cho học sinh THPT (hiển thị trạng thái chưa cấu hình minh bạch, không giả lập).
      - `gemini-staff-testing`: Tích hợp Google Gemini chỉ dành cho môi trường kiểm thử
        của Giáo viên / Quản trị viên (đủ 18+). BỊ KHÓA NGHIÊM NGẶT với Học sinh và Khách
        (release-blocking compliance) do hạn chế độ tuổi <18 trong Gemini API Additional Terms.
   2. Tầng Giao diện Chatbot (Presentation Layer):
      - Thoát HTML 100% chống XSS, sao chép qua VF.copyToClipboard, đọc cấu trúc kỳ thi
        tập trung từ VF.EXAM_CONFIG.
      - Tách dữ liệu chat & khóa API theo từng tài khoản; KHÔNG tự gán khóa cũ chưa rõ
        chủ sở hữu sang phiên Khách hay tài khoản khác; mặc định lưu khóa tạm trong phiên.
      - Hỗ trợ khám phá danh sách mô hình phân trang (nextPageToken), loại trùng, kiểm tra
        truy cập thực tế, phân loại lỗi chi tiết (api_key/permission/quota/billing/
        model_unavailable/network/timeout), giữ billingState='unknown' khi thiếu bằng chứng
        và không tự ý đổi mô hình mặc định mà không thông báo cho người dùng.
   ========================================================================== */

(function (window, document) {
  'use strict';

  const LEGACY_KEY_STORAGE = 'vanflow_gemini_api_key';
  const LEGACY_MODEL_STORAGE = 'vanflow_gemini_model';
  const KEY_SESSION_PREFIX = 'vanflow_gemini_key_session_v3_';
  const KEY_PERSIST_PREFIX = 'vanflow_gemini_key_persist_v3_';
  const MODEL_STORAGE_PREFIX = 'vanflow_gemini_model_v3_';
  const MODELS_META_PREFIX = 'vanflow_gemini_models_meta_v3_';
  const CHAT_STORAGE_PREFIX = 'vanflow_ai_chat_history_v3_';
  const PROVIDER_PREF_PREFIX = 'vanflow_ai_provider_v3_';
  const STAFF_TESTING_PREFIX = 'vanflow_ai_staff_testing_v3_';
  const REQUEST_TIMEOUT_MS = 35000;
  const MAX_DISCOVERY_PAGES = 10;

  /* CHÍNH SÁCH TUÂN THỦ PHÁT HÀNH (RELEASE-BLOCKING COMPLIANCE POLICY) */
  const AI_COMPLIANCE_POLICY = Object.freeze({
    geminiStudentAccessAllowed: false,
    releaseBlockingNotice:
      'Điều khoản bổ sung của Google Gemini API có giới hạn độ tuổi đối với ứng dụng hướng tới hoặc có khả năng được người dưới 18 tuổi truy cập. Vì VănFlow phục vụ học sinh THPT, kết nối trực tiếp Gemini API bị tắt đối với tài khoản Học sinh và Khách cho tới khi được xác nhận hợp lệ hoặc thay bằng nhà cung cấp AI phù hợp điều khoản giáo dục.',
    permittedStaffRoles: Object.freeze(['teacher', 'admin']),
  });

  // Danh sách mô hình dự phòng (không đoán trạng thái trả phí theo tên mô hình -> billingState: 'unknown')
  const FALLBACK_MODELS = [
    { id: 'gemini-3.8-flash',       displayName: 'Gemini 3.8 Flash',       stage: 'stable',  billingState: 'unknown', note: 'Cân bằng tốc độ và chất lượng' },
    { id: 'gemini-4-hydrogen',      displayName: 'Gemini 4 Hydrogen',      stage: 'stable',  billingState: 'unknown', note: 'Mô hình đa dụng thế hệ mới' },
    { id: 'gemini-helium',          displayName: 'Gemini Helium',          stage: 'stable',  billingState: 'unknown', note: 'Mô hình đa dụng phản hồi nhanh' },
    { id: 'gemini-4-carbon',        displayName: 'Gemini 4 Carbon',        stage: 'stable',  billingState: 'unknown', note: 'Lập luận cân bằng' },
    { id: 'gemini-4-neon',          displayName: 'Gemini 4 Neon',          stage: 'stable',  billingState: 'unknown', note: 'Phân tích chuyên sâu' },
    { id: 'gemini-3.5-flash-lite',  displayName: 'Gemini 3.5 Flash-Lite',  stage: 'stable',  billingState: 'unknown', note: 'Nhẹ, tối ưu độ trễ' },
    { id: 'gemini-2.5-flash-lite',  displayName: 'Gemini 2.5 Flash-Lite',  stage: 'stable',  billingState: 'unknown', note: 'Dự phòng ổn định' },
    { id: 'gemini-3.1-pro-preview', displayName: 'Gemini 3.1 Pro Preview', stage: 'preview', billingState: 'unknown', note: 'Phân tích văn bản dài' },
  ];

  const DEFAULT_MODEL = FALLBACK_MODELS[0].id;
  const FALLBACK_CHAIN = FALLBACK_MODELS.map((m) => m.id);

  const RETIRED_MODELS = new Set([
    'gemini-2.5-flash',
    'gemini-2.5-pro',
    'gemini-2.0-flash',
    'gemini-2.0-flash-lite',
    'gemini-2.0-flash-exp',
    'gemini-1.5-flash',
    'gemini-1.5-pro',
    'gemini-3-pro-preview',
    'gemini-pro',
  ]);

  /* ========================================================================
     1. HÀM TIỆN ÍCH CHUNG, NGỮ CẢNH & BẢO VỆ THÔNG TIN CÁ NHÂN (PII)
     ======================================================================== */
  function getExamConfig() {
    return (
      (window.VF && window.VF.EXAM_CONFIG) ||
      window.VANFLOW_EXAM_CONFIG || {
        programName: 'Chương trình GDPT 2018',
        programShort: 'GDPT 2018',
        programLabel: 'Chương trình GDPT 2018 (áp dụng từ năm 2025)',
        shortLabel: 'Định dạng đề thi THPT (GDPT 2018)',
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
        timeAllocation: { readingMinutes: 25, shortWritingMinutes: 25, longWritingMinutes: 65, reviewMinutes: 5 },
      }
    );
  }

  function buildSystemInstruction() {
    const cfg = getExamConfig();
    return [
      'Bạn là Trợ lý chuyên môn Ngữ văn THPT trên nền tảng VănFlow (Việt Nam).',
      `Phong cách: chuẩn xác, súc tích, bám sát 6 tập SGK Ngữ văn 10-11-12 và định dạng đề thi tốt nghiệp THPT môn Ngữ văn theo ${cfg.programLabel} (${cfg.durationMinutes} phút, ${cfg.readingLabel} + ${cfg.writingLabel}).`,
      'Khi trả lời về tác phẩm, nhân vật, biện pháp tu từ, mở bài/kết bài hay góp ý đoạn văn: trình bày bằng gạch đầu dòng rõ ràng, nêu dẫn chứng xác thực từ văn bản.',
      'Không yêu cầu hoặc lưu trữ thông tin cá nhân người học. Trả lời bằng tiếng Việt tự nhiên (ưu tiên gọn dưới 280 từ trừ khi được yêu cầu phân tích chi tiết).',
    ].join(' ');
  }

  function buildExamOverviewMarkdown() {
    const cfg = getExamConfig();
    const ta = cfg.timeAllocation || { readingMinutes: 25, shortWritingMinutes: 25, longWritingMinutes: 65, reviewMinutes: 5 };
    return [
      `### ${cfg.shortLabel} (${cfg.durationMinutes} phút)`,
      `- **Phần I — ${cfg.readingLabel}:** Sử dụng ngữ liệu ngoài SGK (văn bản văn học, nghị luận hoặc thông tin), phân bố theo các mức độ Nhận biết, Thông hiểu và Vận dụng.`,
      `- **Phần II — Viết (${cfg.writingScore} điểm):** Câu 1 viết **đoạn văn ~${cfg.writingShortWords} chữ** (${cfg.writingShortScore} điểm) và Câu 2 viết **bài văn ~${cfg.writingLongWords} chữ** (${cfg.writingLongScore} điểm), đan xen linh hoạt giữa Nghị luận xã hội và Nghị luận văn học theo ngữ liệu Đọc hiểu.`,
      `- **Gợi ý phân bổ thời gian:** Khoảng ${ta.readingMinutes} phút Đọc hiểu · ${ta.shortWritingMinutes} phút đoạn ${cfg.writingShortWords} chữ · ${ta.longWritingMinutes} phút bài ${cfg.writingLongWords} chữ · ${ta.reviewMinutes} phút rà soát.`,
    ].join('\n');
  }

  function esc(str) {
    return String(str ?? '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[ch]));
  }

  function normalizeVN(str) {
    return String(str || '')
      .replace(/[đĐ]/g, 'd')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  /** Loại bỏ dữ liệu định danh cá nhân (email, số điện thoại, tên tài khoản đang đăng nhập) trước khi gửi ra nhà cung cấp AI ngoài */
  function sanitizeTextForExternalProvider(text) {
    let out = String(text || '');
    out = out.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[đã ẩn email]');
    out = out.replace(/(?:\+84|0)(?:\s?\d){8,10}\b/g, '[đã ẩn SĐT]');
    const curUser = getCurrentUserSafe();
    if (curUser && curUser.name && curUser.name.trim().length >= 3) {
      const escapedName = curUser.name.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      out = out.replace(new RegExp(escapedName, 'gi'), '[người học]');
    }
    return out;
  }

  function getCurrentUserSafe() {
    if (window.VanFlowAuth && typeof window.VanFlowAuth.getCurrentUser === 'function') {
      return window.VanFlowAuth.getCurrentUser();
    }
    try {
      const raw = localStorage.getItem('vanflow_current_user_v2');
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function getCurrentRole() {
    const u = getCurrentUserSafe();
    return u && u.role ? String(u.role) : 'guest';
  }

  function getScopeKey() {
    if (window.VanFlowAuth && typeof window.VanFlowAuth.getUserScopeKey === 'function') {
      return window.VanFlowAuth.getUserScopeKey();
    }
    const u = getCurrentUserSafe();
    if (u && u.id !== undefined && u.id !== null) return `u_${String(u.id).trim()}`;
    return 'guest';
  }

  /* ========================================================================
     2. KIỂM TRA TUÂN THỦ ĐIỀU KHOẢN GEMINI & LƯU TRỮ KHÓA AN TOÀN THEO TÀI KHOẢN
     ======================================================================== */
  function isStaffRole(role = getCurrentRole()) {
    return AI_COMPLIANCE_POLICY.permittedStaffRoles.includes(String(role || ''));
  }

  function isStaffTestingOptedIn(scope = getScopeKey()) {
    if (window.VANFLOW_AI_TESTING_OVERRIDE === true) return true;
    try {
      return sessionStorage.getItem(`${STAFF_TESTING_PREFIX}${scope}`) === '1';
    } catch (_) {
      return false;
    }
  }

  function setStaffTestingOptIn(enabled, scope = getScopeKey()) {
    if (!isStaffRole()) return false;
    try {
      if (enabled) sessionStorage.setItem(`${STAFF_TESTING_PREFIX}${scope}`, '1');
      else sessionStorage.removeItem(`${STAFF_TESTING_PREFIX}${scope}`);
      return true;
    } catch (_) {
      return false;
    }
  }

  /**
   * Kiểm tra điều kiện tuân thủ cho Gemini API:
   * - Học sinh & Khách: LUÔN BỊ CHẶN (không cung cấp ô xác nhận tuổi lách luật).
   * - Giáo viên / Quản trị viên: chỉ mở khi chủ động bật chế độ kiểm thử nội bộ (18+).
   */
  function checkGeminiCompliance(role = getCurrentRole(), scope = getScopeKey()) {
    if (!AI_COMPLIANCE_POLICY.geminiStudentAccessAllowed && !isStaffRole(role)) {
      return {
        permitted: false,
        role,
        reason: 'under_18_student_restriction',
        message: AI_COMPLIANCE_POLICY.releaseBlockingNotice,
      };
    }
    if (!isStaffTestingOptedIn(scope)) {
      return {
        permitted: false,
        role,
        reason: 'staff_testing_not_enabled',
        message:
          'Kết nối Google Gemini API đang ở trạng thái tắt mặc định. Giáo viên/Quản trị viên có thể bật "Chế độ kiểm thử nội bộ (18+)" trong Cài đặt để thử nghiệm; tính năng này vẫn bị khóa với tài khoản Học sinh và Khách.',
      };
    }
    return {
      permitted: true,
      role,
      reason: 'staff_testing_permitted',
      message: 'Đang chạy trong chế độ kiểm thử nội bộ dành cho Giáo viên/Quản trị viên.',
    };
  }

  /** Kiểm tra có khóa cũ toàn cục không — KHÔNG tự động di chuyển sang bất kỳ tài khoản hay phiên Khách nào */
  function inspectLegacyApiKey() {
    try {
      const old = (localStorage.getItem(LEGACY_KEY_STORAGE) || '').trim();
      return { exists: Boolean(old) };
    } catch (_) {
      return { exists: false };
    }
  }

  function clearLegacyApiKey() {
    try {
      localStorage.removeItem(LEGACY_KEY_STORAGE);
      return true;
    } catch (_) {
      return false;
    }
  }

  function getApiKeyRecord(scope = getScopeKey()) {
    // Tuyệt đối không đọc khóa cũ toàn cục hay chia sẻ khóa giữa các tài khoản
    if (!scope || scope === 'guest') return { key: '', persistent: false };
    try {
      const sessionKey = (sessionStorage.getItem(`${KEY_SESSION_PREFIX}${scope}`) || '').trim();
      if (sessionKey) return { key: sessionKey, persistent: false };
    } catch (_) {}
    try {
      const persistKey = (localStorage.getItem(`${KEY_PERSIST_PREFIX}${scope}`) || '').trim();
      if (persistKey) return { key: persistKey, persistent: true };
    } catch (_) {}
    return { key: '', persistent: false };
  }

  function getApiKey(scope = getScopeKey()) {
    return getApiKeyRecord(scope).key;
  }

  function setApiKey(val, options = {}) {
    const scope = options.scope || getScopeKey();
    if (!scope || scope === 'guest') {
      return { ok: false, reason: 'guest_not_allowed' };
    }
    const persist = Boolean(options.persist);
    const clean = String(val || '').trim();
    try { sessionStorage.removeItem(`${KEY_SESSION_PREFIX}${scope}`); } catch (_) {}
    try { localStorage.removeItem(`${KEY_PERSIST_PREFIX}${scope}`); } catch (_) {}
    if (!clean) return { ok: true, cleared: true };
    try {
      if (persist) {
        localStorage.setItem(`${KEY_PERSIST_PREFIX}${scope}`, clean);
      } else {
        sessionStorage.setItem(`${KEY_SESSION_PREFIX}${scope}`, clean);
      }
      return { ok: true, persistent: persist };
    } catch (err) {
      return { ok: false, error: err };
    }
  }

  function clearApiKey(scope = getScopeKey()) {
    try { sessionStorage.removeItem(`${KEY_SESSION_PREFIX}${scope}`); } catch (_) {}
    try { localStorage.removeItem(`${KEY_PERSIST_PREFIX}${scope}`); } catch (_) {}
  }

  function getModel(scope = getScopeKey()) {
    try {
      const saved = (localStorage.getItem(`${MODEL_STORAGE_PREFIX}${scope}`) || '').trim();
      if (saved && !RETIRED_MODELS.has(saved)) return saved;
    } catch (_) {}
    return DEFAULT_MODEL;
  }

  function setModel(m, scope = getScopeKey()) {
    try {
      const clean = String(m || DEFAULT_MODEL).replace(/^models\//, '').trim();
      localStorage.setItem(`${MODEL_STORAGE_PREFIX}${scope}`, clean || DEFAULT_MODEL);
    } catch (_) {}
  }

  function getCachedModelsMeta(scope = getScopeKey()) {
    try {
      const raw = localStorage.getItem(`${MODELS_META_PREFIX}${scope}`);
      const parsed = raw ? JSON.parse(raw) : null;
      if (Array.isArray(parsed) && parsed.length) {
        return parsed.filter((m) => m && m.id && !RETIRED_MODELS.has(m.id));
      }
    } catch (_) {}
    return FALLBACK_MODELS.slice();
  }

  function saveCachedModelsMeta(list, scope = getScopeKey()) {
    try {
      if (Array.isArray(list) && list.length) {
        localStorage.setItem(`${MODELS_META_PREFIX}${scope}`, JSON.stringify(list.slice(0, 24)));
      }
    } catch (_) {}
  }

  function getPreferredProviderId(scope = getScopeKey()) {
    try {
      const saved = (localStorage.getItem(`${PROVIDER_PREF_PREFIX}${scope}`) || '').trim();
      if (saved && providers.has(saved)) return saved;
    } catch (_) {}
    return 'local-literature';
  }

  function setPreferredProviderId(providerId, scope = getScopeKey()) {
    if (!providers.has(providerId)) return false;
    try {
      localStorage.setItem(`${PROVIDER_PREF_PREFIX}${scope}`, providerId);
      return true;
    } catch (_) {
      return false;
    }
  }

  /* ========================================================================
     3. KHÁM PHÁ MÔ HÌNH PHÂN TRANG, XẾP HẠNG ĐỘNG & PHÂN LOẠI LỖI CHI TIẾT
     ======================================================================== */
  function isSupportedChatModel(rawModel) {
    if (!rawModel || typeof rawModel !== 'object') return false;
    const methods = Array.isArray(rawModel.supportedGenerationMethods) ? rawModel.supportedGenerationMethods : [];
    if (!methods.includes('generateContent')) return false;
    const id = String(rawModel.name || rawModel.id || '').replace(/^models\//, '').trim();
    if (!id || !id.startsWith('gemini-')) return false;
    if (RETIRED_MODELS.has(id)) return false;
    if (/(tts|image|audio|embedding|veo|imagen|aqa|robotics|computer-use|deep-research|live|nano|gemma|learnlm|vision)/i.test(id)) {
      return false;
    }
    return true;
  }

  function detectModelStage(id, displayName = '', description = '') {
    const idLower = String(id || '').toLowerCase();
    const metaLower = `${displayName} ${description}`.toLowerCase();
    if (/(?:^|-)exp(?:-|$|\d)/.test(idLower) || /\bexperimental\b/.test(metaLower)) return 'experimental';
    if (/(?:^|-)preview(?:-|$)|-\d{2}-\d{2}$/.test(idLower) || /\bpreview\b/.test(metaLower)) return 'preview';
    if (/-latest$/.test(idLower)) return 'alias';
    return 'stable';
  }

  /**
   * Xác định trạng thái trả phí trung thực từ bằng chứng metadata thực tế:
   * - KHÔNG đoán trạng thái trả phí chỉ dựa vào tên mô hình (như "pro").
   * - Mặc định trả về 'unknown' khi không có bằng chứng rõ ràng từ API.
   */
  function detectBillingState(rawModel) {
    const desc = String((rawModel && rawModel.description) || '').toLowerCase();
    if (/\b(billing required|requires billing|paid tier only|paid-only)\b/.test(desc)) {
      return 'billing_required';
    }
    if (rawModel && rawModel.billingState && ['unknown', 'billing_required', 'free_confirmed'].includes(rawModel.billingState)) {
      return rawModel.billingState;
    }
    return 'unknown';
  }

  function classifyAndRankModel(rawModel) {
    const id = String(rawModel.name || rawModel.id || '').replace(/^models\//, '').trim();
    const idLower = id.toLowerCase();
    const displayName = String(rawModel.displayName || '').trim() || id;
    const description = String(rawModel.description || '').trim();
    const stage = detectModelStage(id, displayName, description);
    const billingState = detectBillingState(rawModel);
    const inputTokenLimit = Number(rawModel.inputTokenLimit) || 0;

    const stageBase =
      stage === 'stable'
        ? 1000
        : stage === 'alias'
          ? 740
          : stage === 'preview'
            ? 620
            : 300;

    let genScore = 155;
    const verMatch = idLower.match(/^gemini-(\d+(?:\.\d+)?)(?:-|$)/);
    if (verMatch) {
      genScore = parseFloat(verMatch[1]) * 45;
    } else if (/(helium|hydrogen|carbon|neon)/.test(idLower)) {
      genScore = 175;
    }

    let roleBonus = 18;
    if (/(flash-lite|lite)/.test(idLower)) roleBonus = 16;
    else if (/(flash|helium|hydrogen|carbon)/.test(idLower)) roleBonus = 26;
    else if (/(pro|neon)/.test(idLower)) roleBonus = 20;

    const pinnedPenalty = /-(001|002)$/.test(idLower) ? -12 : 0;
    const contextBonus = inputTokenLimit >= 1000000 ? 8 : inputTokenLimit >= 128000 ? 4 : 0;
    const billingAdj = billingState === 'billing_required' ? -8 : 0;

    const score = Math.round((stageBase + genScore + roleBonus + pinnedPenalty + contextBonus + billingAdj) * 10) / 10;

    return {
      id,
      displayName,
      description,
      stage,
      billingState,
      inputTokenLimit,
      score,
    };
  }

  function rankDiscoveredModels(rawModels) {
    if (!Array.isArray(rawModels)) return [];
    const byId = new Map();
    rawModels.forEach((m) => {
      if (!isSupportedChatModel(m)) return;
      const item = classifyAndRankModel(m);
      if (!byId.has(item.id) || item.score > byId.get(item.id).score) {
        byId.set(item.id, item);
      }
    });
    return Array.from(byId.values()).sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
  }

  function pickRecommendedModel(rankedList) {
    if (!Array.isArray(rankedList) || !rankedList.length) return DEFAULT_MODEL;
    const stableFirst = rankedList.find((m) => m.stage === 'stable');
    if (stableFirst) return stableFirst.id;
    const nonExp = rankedList.find((m) => m.stage !== 'experimental');
    if (nonExp) return nonExp.id;
    return rankedList[0].id;
  }

  function formatModelLabel(idOrMeta, metaList = null) {
    const id = typeof idOrMeta === 'string' ? idOrMeta : idOrMeta && idOrMeta.id;
    if (!id) return DEFAULT_MODEL;
    const pool = Array.isArray(metaList) ? metaList : getCachedModelsMeta();
    const meta =
      (typeof idOrMeta === 'object' && idOrMeta) ||
      pool.find((m) => m.id === id) ||
      FALLBACK_MODELS.find((m) => m.id === id);

    if (!meta) return id;
    const title = meta.displayName && meta.displayName !== id ? `${meta.displayName} (${id})` : id;
    const tags = [];
    if (meta.stage === 'preview') tags.push('Preview');
    else if (meta.stage === 'experimental') tags.push('Thử nghiệm');
    else if (meta.stage === 'alias') tags.push('Alias');
    else if (meta.note) tags.push(meta.note);
    if (meta.billingState === 'billing_required') tags.push('Yêu cầu gói trả phí');
    else if (meta.billingState === 'unknown') tags.push('Hạn mức/Phí: chưa xác định');
    return tags.length ? `${title} — ${tags.join(' · ')}` : title;
  }

  /** Phân loại lỗi nhà cung cấp AI tường minh: api_key, billing, permission, quota, model_unavailable, timeout, network, compliance_blocked */
  function classifyProviderError(err) {
    const status = Number(err && err.status) || 0;
    const msg = String((err && err.message) || '');
    const code = String((err && err.code) || '');

    if (err && err.isUserAbort) {
      return { type: 'aborted', retryable: false, message: 'Đã dừng câu trả lời theo yêu cầu.' };
    }
    if (code === 'COMPLIANCE_BLOCKED' || (err && err.errorType === 'compliance_blocked')) {
      return { type: 'compliance_blocked', retryable: false, message: msg || AI_COMPLIANCE_POLICY.releaseBlockingNotice };
    }
    if (code === 'PROVIDER_UNAVAILABLE' || (err && err.errorType === 'provider_unavailable')) {
      return { type: 'provider_unavailable', retryable: false, message: msg || 'Nhà cung cấp AI chưa được cấu hình hoặc đang tạm ngưng.' };
    }
    if (status === 401 || /API_KEY_INVALID|API key not valid|invalid api key|unauthenticated/i.test(msg)) {
      return {
        type: 'api_key',
        retryable: false,
        message: 'Lỗi khóa API (401): API Key không hợp lệ hoặc đã bị thu hồi. Hãy kiểm tra lại khóa tại Google AI Studio.',
      };
    }
    if (status === 402 || /billing|BILLING_NOT_ACTIVE|enable billing|payment required|paid tier/i.test(msg)) {
      return {
        type: 'billing',
        retryable: false,
        message: 'Lỗi thanh toán / gói cước: Tài khoản hoặc mô hình này yêu cầu kích hoạt Billing trên Google Cloud.',
      };
    }
    if (status === 403 || /PERMISSION_DENIED|permission|forbidden|not allowed in your location|user location is not supported/i.test(msg)) {
      return {
        type: 'permission',
        retryable: false,
        message: 'Lỗi phân quyền (403): Khóa API hiện tại không có quyền truy cập mô hình hoặc khu vực này.',
      };
    }
    if (status === 429 || /RESOURCE_EXHAUSTED|quota|rate limit|too many requests/i.test(msg)) {
      return {
        type: 'quota',
        retryable: true,
        message: 'Vượt hạn mức tốc độ/lượt gọi (429): Đã hết hạn mức tạm thời trên mô hình này. Hãy chờ ít phút hoặc chọn mô hình khác.',
      };
    }
    if (status === 404 || /not found|no longer available|not supported for generateContent|deprecated/i.test(msg)) {
      return {
        type: 'model_unavailable',
        retryable: true,
        message: 'Mô hình không khả dụng (404): Mô hình đã chọn không tồn tại hoặc không hỗ trợ generateContent cho khóa API này.',
      };
    }
    if (status === 408 || /TIMEOUT|quá thời gian chờ/i.test(msg)) {
      return {
        type: 'timeout',
        retryable: true,
        message: 'Quá thời gian chờ phản hồi từ máy chủ AI. Hãy thử lại sau giây lát.',
      };
    }
    if (/Failed to fetch|NetworkError|Load failed|ERR_INTERNET_DISCONNECTED/i.test(msg)) {
      return {
        type: 'network',
        retryable: true,
        message: 'Lỗi kết nối mạng: Không thể liên lạc tới máy chủ AI (kiểm tra Internet hoặc tiện ích chặn yêu cầu mạng).',
      };
    }
    return {
      type: 'unknown',
      retryable: false,
      message: msg || 'Đã xảy ra lỗi không xác định khi kết nối nhà cung cấp AI.',
    };
  }

  function friendlyGeminiError(err) {
    return classifyProviderError(err).message;
  }

  /** Khám phá danh sách mô hình hỗ trợ phân trang (nextPageToken), lọc generateContent và loại trùng */
  async function discoverGeminiModels(apiKey, scope = getScopeKey()) {
    const compliance = checkGeminiCompliance(getCurrentRole(), scope);
    if (!compliance.permitted) {
      throw Object.assign(new Error(compliance.message), { code: 'COMPLIANCE_BLOCKED', errorType: 'compliance_blocked' });
    }
    if (!apiKey) {
      throw Object.assign(new Error('Chưa nhập Gemini API Key.'), { status: 401 });
    }

    const collected = [];
    const seenTokens = new Set();
    let pageToken = '';

    for (let page = 0; page < MAX_DISCOVERY_PAGES; page += 1) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(new Error('TIMEOUT')), 12000);
      try {
        const qs = new URLSearchParams({ pageSize: '100' });
        if (pageToken) qs.set('pageToken', pageToken);
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?${qs.toString()}`, {
          method: 'GET',
          headers: { 'x-goog-api-key': apiKey },
          signal: controller.signal,
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          const msg = (data.error && data.error.message) || `HTTP ${res.status}`;
          throw Object.assign(new Error(msg), { status: res.status });
        }
        if (Array.isArray(data.models)) {
          collected.push(...data.models);
        }
        const nextToken = typeof data.nextPageToken === 'string' ? data.nextPageToken.trim() : '';
        if (!nextToken || seenTokens.has(nextToken)) break;
        seenTokens.add(nextToken);
        pageToken = nextToken;
      } finally {
        clearTimeout(timer);
      }
    }

    const ranked = rankDiscoveredModels(collected);
    if (ranked.length) {
      saveCachedModelsMeta(ranked, scope);
    }
    return ranked;
  }

  function extractVisibleTextFromCandidate(data) {
    const parts =
      data &&
      data.candidates &&
      data.candidates[0] &&
      data.candidates[0].content &&
      data.candidates[0].content.parts;
    if (!Array.isArray(parts)) return '';
    return parts
      .filter((p) => !p.thought && typeof p.text === 'string')
      .map((p) => p.text)
      .join('');
  }

  /** Kiểm tra quyền truy cập THỰC TẾ vào mô hình thay vì chỉ dựa vào danh sách ListModels */
  async function verifyModelAccess(apiKey, modelName, scope = getScopeKey()) {
    const compliance = checkGeminiCompliance(getCurrentRole(), scope);
    if (!compliance.permitted) {
      const info = classifyProviderError(Object.assign(new Error(compliance.message), { code: 'COMPLIANCE_BLOCKED' }));
      return { ok: false, modelId: modelName, errorType: info.type, message: info.message };
    }
    const cleanModel = String(modelName || DEFAULT_MODEL).replace(/^models\//, '');
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cleanModel)}:generateContent`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(new Error('TIMEOUT')), 15000);
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: 'Xác nhận kết nối trong 1 câu ngắn.' }] }],
          generationConfig: { maxOutputTokens: 32 },
        }),
        signal: controller.signal,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = (data.error && data.error.message) || `HTTP ${res.status}`;
        const err = Object.assign(new Error(msg), { status: res.status });
        const info = classifyProviderError(err);
        return { ok: false, modelId: cleanModel, errorType: info.type, message: info.message, status: res.status };
      }
      const txt = extractVisibleTextFromCandidate(data).trim();
      if (!txt) {
        return { ok: false, modelId: cleanModel, errorType: 'unknown', message: 'Mô hình phản hồi rỗng.' };
      }
      return { ok: true, modelId: cleanModel, sample: txt, billingState: 'unknown' };
    } catch (err) {
      const info = classifyProviderError(err);
      return { ok: false, modelId: cleanModel, errorType: info.type, message: info.message };
    } finally {
      clearTimeout(timer);
    }
  }

  /** Gọi Google Gemini SSE Streaming cho đúng 1 mô hình (không tự ý đổi mô hình mà không báo người dùng) */
  async function callGeminiStream(apiKey, modelName, payload, onChunk, externalSignal, scope = getScopeKey()) {
    const compliance = checkGeminiCompliance(getCurrentRole(), scope);
    if (!compliance.permitted) {
      throw Object.assign(new Error(compliance.message), { code: 'COMPLIANCE_BLOCKED', errorType: 'compliance_blocked' });
    }
    const cleanModel = String(modelName || DEFAULT_MODEL).replace(/^models\//, '');
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cleanModel)}:streamGenerateContent?alt=sse`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(new Error('TIMEOUT')), REQUEST_TIMEOUT_MS);
    const onExternalAbort = () => controller.abort(new Error('USER_ABORT'));
    if (externalSignal) {
      if (externalSignal.aborted) {
        clearTimeout(timer);
        throw Object.assign(new Error('Đã dừng phản hồi theo yêu cầu.'), { isUserAbort: true });
      }
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        const msg = (data.error && data.error.message) || `HTTP ${res.status}`;
        throw Object.assign(new Error(msg), { status: res.status });
      }

      if (!res.body || typeof res.body.getReader !== 'function') {
        const data = await res.json().catch(() => ({}));
        const txt = extractVisibleTextFromCandidate(data).trim();
        if (!txt) throw new Error('Gemini không trả về nội dung văn bản.');
        if (onChunk) onChunk(txt);
        return txt;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';
      let fullText = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const events = buffer.split(/\r?\n\r?\n/);
        buffer = events.pop() || '';

        for (const ev of events) {
          const dataLines = ev
            .split(/\r?\n/)
            .filter((ln) => ln.startsWith('data:'))
            .map((ln) => ln.slice(5).trim())
            .filter((s) => s && s !== '[DONE]');
          if (!dataLines.length) continue;

          try {
            const parsed = JSON.parse(dataLines.join('\n'));
            const delta = extractVisibleTextFromCandidate(parsed);
            if (delta) {
              fullText += delta;
              if (onChunk) onChunk(fullText);
            }
          } catch (_) {}
        }
      }

      if (buffer.trim()) {
        const dataLines = buffer
          .split(/\r?\n/)
          .filter((ln) => ln.startsWith('data:'))
          .map((ln) => ln.slice(5).trim())
          .filter((s) => s && s !== '[DONE]');
        if (dataLines.length) {
          try {
            const parsed = JSON.parse(dataLines.join('\n'));
            const delta = extractVisibleTextFromCandidate(parsed);
            if (delta) {
              fullText += delta;
              if (onChunk) onChunk(fullText);
            }
          } catch (_) {}
        }
      }

      if (!fullText.trim()) throw new Error('Gemini không trả về nội dung văn bản.');
      return fullText.trim();
    } catch (err) {
      if (controller.signal.aborted) {
        if (externalSignal && externalSignal.aborted) {
          throw Object.assign(new Error('Đã dừng phản hồi theo yêu cầu.'), { isUserAbort: true });
        }
        throw Object.assign(new Error('Quá thời gian chờ phản hồi từ Gemini (35 giây).'), { status: 408 });
      }
      throw err;
    } finally {
      clearTimeout(timer);
      if (externalSignal) externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }

  function suggestAlternativeModel(failedModel, scope = getScopeKey()) {
    const pool = [...getCachedModelsMeta(scope), ...FALLBACK_MODELS]
      .filter((m) => m && m.id && m.id !== failedModel && m.stage !== 'experimental' && !RETIRED_MODELS.has(m.id));
    return pool.length ? pool[0].id : null;
  }

  /* ========================================================================
     4. TRỢ LÝ NGỮ VĂN CỤC BỘ (100% OFFLINE — KHÔNG TRUYỀN DỮ LIỆU RA NGOÀI)
     ======================================================================== */
  function loadWorksCatalog() {
    const storageKey = (window.VanFlowAPI && window.VanFlowAPI.STORAGE_KEY) || 'vanflow_db_v7_diacritics';
    const dbRaw =
      localStorage.getItem(storageKey) ||
      localStorage.getItem('vanflow_db_v6_gallery') ||
      localStorage.getItem('vanflow_db_v5_covers') ||
      localStorage.getItem('vanflow_db_v4_sgk');
    let works = [];
    try { works = (JSON.parse(dbRaw || '{}').works) || []; } catch (_) {}
    if (!works.length && window.VANFLOW_SEED_DB) works = window.VANFLOW_SEED_DB.works || [];
    return works;
  }

  function getActiveWork() {
    const works = loadWorksCatalog();
    if (!works.length) return null;
    const params = new URLSearchParams(window.location.search);
    const paramId = Number(params.get('workId'));
    if (paramId) {
      const byParam = works.find((w) => Number(w.id) === paramId);
      if (byParam) return byParam;
    }
    const titleEl = document.querySelector('#studentWorkHost h2, #previewMainHost h2');
    if (titleEl) {
      const normTitle = normalizeVN(titleEl.textContent);
      const byHeading = works.find((w) => normTitle.includes(normalizeVN(w.title.split('(')[0])));
      if (byHeading) return byHeading;
    }
    return null;
  }

  function buildLocalSmartReply(query) {
    const qNorm = normalizeVN(query);
    const tk = window.VANFLOW_TOOLKIT || {};
    const examCfg = getExamConfig();

    if ((qNorm.includes('ra soat') || qNorm.includes('sua bai') || qNorm.includes('nhan xet')) && document.getElementById('essayContent')) {
      const ta = document.getElementById('essayContent');
      if (ta.value.trim() && window.VFToolkit) {
        const rep = window.VFToolkit.analyzeEssay(ta.value, 200);
        const lines = rep.checks.map((c) => `- ${c.ok ? '[Đạt]' : '[Cần bổ sung]'} ${c.text}`).join('\n');
        return `### Kết quả rà soát nhanh (${rep.wordCount} từ · Đạt ${rep.readinessPct}% tiêu chí kỹ thuật)\n${lines}\n\n*Lưu ý:* Đây là rà soát cấu trúc và từ vựng ngoại tuyến ngay trên trình duyệt, không thay thế nhận xét chuyên môn của Giáo viên.`;
      }
      return 'Khung soạn thảo hiện đang trống — bạn hãy viết vài dòng trước rồi hỏi lại mình nhé!';
    }

    if (qNorm.includes('cau truc') || qNorm.includes('dinh dang') || qNorm.includes('de thi') || qNorm.includes('2025') || qNorm.includes('2026') || qNorm.includes('gdpt')) {
      return buildExamOverviewMarkdown();
    }

    if (Array.isArray(tk.LITERARY_DEVICES)) {
      const dev = tk.LITERARY_DEVICES.find((d) => {
        const nameNorm = normalizeVN(d.name);
        return qNorm.includes(nameNorm) || qNorm.includes(nameNorm.split(' ')[0]);
      });
      if (dev || qNorm.includes('tu tu') || qNorm.includes('bien phap')) {
        const target = dev || tk.LITERARY_DEVICES[0];
        return `### Biện pháp tu từ: ${target.name} (${target.group})\n- **Dấu hiệu nhận biết:** ${target.sign}\n- **Ví dụ THPT:** *${target.example}*\n- **Công thức nêu tác dụng ăn trọn điểm:** ${target.effectTemplate}`;
      }
    }

    if (qNorm.includes('mo bai') || qNorm.includes('ket bai')) {
      const f = (tk.INTRO_OUTRO_FORMULAS || [])[qNorm.includes('ket bai') ? 4 : 0];
      if (f) {
        return `### Gợi ý ${f.kind}\n> ${f.template}\n\nBạn có thể bấm **Chèn vào bài** (khi ở phòng viết) hoặc **Chép** để tùy biến ngay!`;
      }
    }

    if (qNorm.includes('dan chung') || qNorm.includes('nlxh') || qNorm.includes('xa hoi') || qNorm.includes('nghi luc')) {
      const evs = (tk.SOCIAL_EVIDENCE || []).slice(0, 2);
      if (evs.length) {
        return `### 2 dẫn chứng Nghị luận Xã hội sắc bén\n${evs.map((e) => `- **${e.title} (${e.topic}):** ${e.summary}`).join('\n')}`;
      }
    }

    if (qNorm.includes('ly luan') || qNorm.includes('nhan dinh')) {
      const qs = (tk.LITERARY_THEORY_QUOTES || []).slice(0, 2);
      if (qs.length) {
        return `### 2 nhận định Lý luận Văn học đáng tham khảo\n${qs.map((it) => `- **${it.author}:** *"${it.quote}"* — ${it.usage}`).join('\n')}`;
      }
    }

    const works = loadWorksCatalog();
    const matchedWork =
      works.find((w) => qNorm.includes(normalizeVN(w.title.split('(')[0]))) ||
      getActiveWork();

    if (matchedWork) {
      const crNotes = (tk.CLOSE_READING && tk.CLOSE_READING[Number(matchedWork.id)]) || [];
      const fullTxt = window.VANFLOW_FULL_TEXTS && window.VANFLOW_FULL_TEXTS[String(matchedWork.id)];
      const wc = fullTxt ? fullTxt.trim().split(/\s+/).length : 0;
      const quoteStr = matchedWork.featuredQuote && matchedWork.featuredQuote.text
        ? `\n> "${matchedWork.featuredQuote.text}"`
        : '';
      const crStr = crNotes.length
        ? `\n- **Chi tiết nghệ thuật đắt giá:** *${crNotes[0].device}* — ${crNotes[0].analysis}`
        : '';
      return `### ${matchedWork.title} — ${matchedWork.author}\n- **Thuộc tập:** ${matchedWork.textbookVolume || ('Ngữ văn ' + matchedWork.gradeLevel)}${wc ? ` · Toàn văn SGK **${wc.toLocaleString('vi-VN')} từ**` : ''}\n- **Chủ đề trọng tâm:** ${matchedWork.theme}\n- **Nội dung chính:** ${matchedWork.summary}${crStr}${quoteStr}`;
    }

    return `Mình là **Trợ lý Ngữ văn ngoại tuyến VănFlow**, hỗ trợ tra cứu không dấu **50 tác phẩm SGK, 12 biện pháp tu từ, ${examCfg.shortLabel}, nhận định lý luận, dẫn chứng NLXH và rà soát cấu trúc bài viết** ngay trên trình duyệt mà không gửi dữ liệu học sinh ra ngoài.`;
  }

  /* ========================================================================
     5. ĐĂNG KÝ NHÀ CUNG CẤP AI TRỪU TƯỢNG (PROVIDER ABSTRACTION LAYER)
     ======================================================================== */
  const providers = new Map();

  function registerProvider(adapter) {
    if (!adapter || !adapter.id || typeof adapter.sendMessage !== 'function') {
      throw new Error('AI Provider adapter không hợp lệ (cần id và sendMessage).');
    }
    providers.set(adapter.id, adapter);
    return true;
  }

  // Provider 1: Trợ lý cục bộ ngoại tuyến (luôn khả dụng, an toàn 100% cho học sinh <18)
  registerProvider({
    id: 'local-literature',
    label: 'Trợ lý Ngữ văn ngoại tuyến (VănFlow)',
    isExternal: false,
    getAvailability() {
      return {
        available: true,
        statusText: 'Trợ lý cục bộ · Ngoại tuyến an toàn',
        reason: 'ready',
      };
    },
    async sendMessage({ userMessage }) {
      await new Promise((r) => setTimeout(r, 180));
      return {
        text: buildLocalSmartReply(userMessage),
        source: 'Trợ lý VănFlow ngoại tuyến',
        providerId: 'local-literature',
      };
    },
  });

  // Provider 2: Khe cắm nhà cung cấp AI ngoài đạt điều khoản giáo dục THPT (chưa cấu hình)
  registerProvider({
    id: 'external-compliant',
    label: 'AI ngoài đạt điều khoản giáo dục THPT (Chưa cấu hình)',
    isExternal: true,
    getAvailability() {
      return {
        available: false,
        statusText: 'AI ngoài chưa cấu hình',
        reason: 'not_configured',
        message:
          'Chưa cấu hình nhà cung cấp AI bên ngoài có điều khoản phù hợp cho học sinh THPT (<18 tuổi). Bạn vẫn có thể sử dụng đầy đủ Trợ lý Ngữ văn ngoại tuyến của VănFlow.',
      };
    },
    async sendMessage() {
      const av = this.getAvailability();
      throw Object.assign(new Error(av.message), { code: 'PROVIDER_UNAVAILABLE', errorType: 'provider_unavailable' });
    },
  });

  // Provider 3: Google Gemini (CHỈ mở cho kiểm thử nội bộ Giáo viên/Quản trị viên — khóa hoàn toàn với Học sinh/Khách)
  registerProvider({
    id: 'gemini-staff-testing',
    label: 'Google Gemini (Chỉ kiểm thử GV/Quản trị 18+)',
    isExternal: true,
    getAvailability({ role = getCurrentRole(), scope = getScopeKey() } = {}) {
      const comp = checkGeminiCompliance(role, scope);
      if (!comp.permitted) {
        return {
          available: false,
          blockedByCompliance: comp.reason === 'under_18_student_restriction',
          reason: comp.reason,
          statusText:
            comp.reason === 'under_18_student_restriction'
              ? 'Gemini tắt với HS/Khách (tuân thủ điều khoản)'
              : 'Gemini kiểm thử chưa bật',
          message: comp.message,
        };
      }
      const key = getApiKey(scope);
      if (!key) {
        return {
          available: false,
          reason: 'missing_api_key',
          statusText: 'Thiếu Gemini API Key (Kiểm thử GV/QT)',
          message: 'Chưa nhập Gemini API Key cho phiên kiểm thử của bạn.',
        };
      }
      const curModel = getModel(scope);
      return {
        available: true,
        reason: 'ready',
        statusText: `Gemini kiểm thử · ${curModel}`,
        modelId: curModel,
      };
    },
    async sendMessage({ history, userMessage, pageContextText, modelOverride, onChunk, signal, scope = getScopeKey() }) {
      const comp = checkGeminiCompliance(getCurrentRole(), scope);
      if (!comp.permitted) {
        throw Object.assign(new Error(comp.message), { code: 'COMPLIANCE_BLOCKED', errorType: 'compliance_blocked' });
      }
      const apiKey = getApiKey(scope);
      if (!apiKey) {
        throw Object.assign(new Error('Chưa nhập Gemini API Key cho tài khoản kiểm thử.'), { status: 401 });
      }
      const targetModel = String(modelOverride || getModel(scope)).replace(/^models\//, '').trim();
      const safeUserMsg = sanitizeTextForExternalProvider(userMessage);
      const safeCtx = sanitizeTextForExternalProvider(pageContextText);

      const recentTurns = (history || [])
        .filter((m) => m.id !== 'welcome' && !m.isError)
        .slice(-10)
        .map((m) => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: [{ text: sanitizeTextForExternalProvider(m.text) }],
        }));

      const fullUserPrompt = safeCtx
        ? `[Ngữ cảnh tác phẩm đang xem: ${safeCtx}]\n\nCâu hỏi chuyên môn: ${safeUserMsg}`
        : safeUserMsg;
      recentTurns.push({ role: 'user', parts: [{ text: fullUserPrompt }] });

      const payload = {
        systemInstruction: { parts: [{ text: buildSystemInstruction() }] },
        contents: recentTurns,
        generationConfig: { temperature: 0.7, maxOutputTokens: 2048 },
      };

      const text = await callGeminiStream(apiKey, targetModel, payload, onChunk, signal, scope);
      return {
        text,
        source: `Google Gemini · Kiểm thử (${targetModel})`,
        modelUsed: targetModel,
        providerId: 'gemini-staff-testing',
      };
    },
  });

  function resolveActiveProvider(scope = getScopeKey()) {
    const role = getCurrentRole();
    const pref = getPreferredProviderId(scope);
    const chosen = providers.get(pref) || providers.get('local-literature');
    const availability = chosen.getAvailability({ role, scope });
    return { provider: chosen, availability };
  }

  /* ========================================================================
     6. ĐỊNH DẠNG MARKDOWN AN TOÀN & NGỮ CẢNH TRANG
     ======================================================================== */
  function renderSafeMarkdown(rawText) {
    const safe = esc(String(rawText ?? ''));
    const lines = safe.split(/\r?\n/);
    let html = '';
    let listTag = '';

    const closeList = () => {
      if (listTag) {
        html += `</${listTag}>`;
        listTag = '';
      }
    };

    const formatInline = (s) =>
      s
        .replace(/`([^`\n]+?)`/g, '<code>$1</code>')
        .replace(/\*\*([^*\n]+?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*([^*\n]+?)\*/g, '<em>$1</em>');

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) {
        closeList();
        continue;
      }

      if (/^#{1,3}\s+/.test(trimmed)) {
        closeList();
        html += `<h4 class="vf-chat-md-h">${formatInline(trimmed.replace(/^#{1,3}\s+/, ''))}</h4>`;
      } else if (/^&gt;\s+/.test(trimmed)) {
        closeList();
        html += `<blockquote class="vf-chat-md-quote">${formatInline(trimmed.replace(/^&gt;\s+/, ''))}</blockquote>`;
      } else if (/^[-•*]\s+/.test(trimmed)) {
        if (listTag !== 'ul') {
          closeList();
          html += '<ul>';
          listTag = 'ul';
        }
        html += `<li>${formatInline(trimmed.replace(/^[-•*]\s+/, ''))}</li>`;
      } else if (/^\d+[.)]\s+/.test(trimmed)) {
        if (listTag !== 'ol') {
          closeList();
          html += '<ol>';
          listTag = 'ol';
        }
        html += `<li>${formatInline(trimmed.replace(/^\d+[.)]\s+/, ''))}</li>`;
      } else {
        closeList();
        html += `<p>${formatInline(trimmed)}</p>`;
      }
    }
    closeList();
    return html || `<p>${safe}</p>`;
  }

  function buildWelcomeMessage() {
    const isStaff = isStaffRole();
    return {
      id: 'welcome',
      role: 'bot',
      source: 'VănFlow Trợ lý',
      text: isStaff
        ? 'Chào thầy/cô! **Trợ lý VănFlow** đang chạy ở chế độ ngoại tuyến an toàn (50 tác phẩm SGK, 12 biện pháp tu từ, định dạng đề thi THPT). Trong mục **Cài đặt**, thầy/cô có thể xem kiến trúc nhà cung cấp AI hoặc bật chế độ kiểm thử nội bộ (18+).'
        : 'Chào bạn! Mình là **Trợ lý Ngữ văn VănFlow** chạy hoàn toàn ngoại tuyến và an toàn dữ liệu trên trình duyệt.\n- Tra cứu nhanh 50 tác phẩm SGK, nhân vật, biện pháp tu từ, nhận định lý luận, dẫn chứng NLXH và định dạng đề thi THPT.\n- Kết nối Google Gemini API hiện tạm khóa đối với tài khoản Học sinh/Khách để tuân thủ giới hạn độ tuổi (<18) theo điều khoản dịch vụ của Google.',
    };
  }

  function getChatStorageKey(scope = getScopeKey()) {
    return `${CHAT_STORAGE_PREFIX}${scope}`;
  }

  function loadHistory(scope = getScopeKey()) {
    try {
      const raw = sessionStorage.getItem(getChatStorageKey(scope));
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr) && arr.length) return arr;
      }
    } catch (_) {}
    return [buildWelcomeMessage()];
  }

  function saveHistory(list, scope = getScopeKey()) {
    try {
      sessionStorage.setItem(getChatStorageKey(scope), JSON.stringify(list.slice(-24)));
    } catch (_) {}
  }

  function detectPageContext() {
    const path = window.location.pathname.replace(/\\/g, '/');
    const activeWork = getActiveWork();
    const essayTa = document.getElementById('essayContent');
    const titleEl = document.querySelector(
      '#writingEditorHost h2, #writingEditorHost h3, #studentWorkHost h2, #previewMainHost h2'
    );
    const ctxParts = [];
    let label = '';

    if (path.includes('student-writing')) {
      const promptTitle = titleEl ? titleEl.textContent.trim() : 'Phòng viết nghị luận';
      ctxParts.push(`Đề bài đang luyện: "${promptTitle}".`);
      if (activeWork) {
        ctxParts.push(`Tác phẩm: "${activeWork.title}" (${activeWork.author}) — Chủ đề: ${activeWork.theme}.`);
      }
      if (essayTa && essayTa.value.trim()) {
        const wc = essayTa.value.trim().split(/\s+/).length;
        label = `Đang viết (${wc} từ) · ${promptTitle}`;
        // Chỉ đính kèm văn bản bài làm khi xử lý cục bộ; sẽ được lọc PII nếu dùng nhà cung cấp ngoài
        ctxParts.push(`Đoạn văn đang soạn (${wc} từ): "${essayTa.value.trim().slice(0, 1500)}"`);
      } else {
        label = `Phòng viết · ${promptTitle}`;
      }
    } else if (path.includes('student-work-view') || path.includes('visitor-preview')) {
      if (activeWork) {
        const fullTxt = window.VANFLOW_FULL_TEXTS && window.VANFLOW_FULL_TEXTS[String(activeWork.id)];
        const wc = fullTxt ? fullTxt.trim().split(/\s+/).length : 0;
        ctxParts.push(`Tác phẩm đang đọc: "${activeWork.title}" của ${activeWork.author} (${activeWork.textbookVolume || ('Ngữ văn ' + activeWork.gradeLevel)}).`);
        ctxParts.push(`Chủ đề: ${activeWork.theme}. Tóm tắt: ${activeWork.summary}`);
        if (fullTxt) ctxParts.push(`Trích đầu văn bản (${wc} từ): "${fullTxt.slice(0, 1000)}"`);
        label = `${activeWork.title} — ${activeWork.author}`;
      } else if (titleEl) {
        label = titleEl.textContent.trim();
        ctxParts.push(`Tác phẩm đang xem: "${label}".`);
      }
    } else if (path.includes('student-outline')) {
      label = activeWork ? `Lập dàn ý · ${activeWork.title}` : 'Lập dàn ý 3 bước';
      ctxParts.push(`Đang lập dàn ý.${activeWork ? ` Tác phẩm: "${activeWork.title}" (${activeWork.author}).` : ''}`);
    } else if (path.includes('student-quiz')) {
      label = activeWork ? `Ôn tập Quiz · ${activeWork.title}` : 'Ôn tập Quiz & Flashcards';
      ctxParts.push(`Đang ôn tập Quiz.${activeWork ? ` Tác phẩm: "${activeWork.title}".` : ''}`);
    }

    return { text: ctxParts.join(' '), label };
  }

  function getQuickPrompts() {
    const path = window.location.pathname.replace(/\\/g, '/');
    const activeWork = getActiveWork();
    if (path.includes('student-writing')) {
      return [
        'Gợi ý mở bài hay cho đề này',
        'Rà soát đoạn bài viết tôi đang soạn',
        'Cho 2 nhận định lý luận văn học đắt giá',
        'Gợi ý dẫn chứng NLXH ngắn gọn',
      ];
    }
    if (path.includes('student-work-view') || path.includes('visitor-preview')) {
      const workShort = activeWork ? activeWork.title : 'tác phẩm này';
      return [
        `Tóm tắt nhanh ${workShort}`,
        `Phân tích chi tiết nghệ thuật đắt giá trong ${workShort}`,
        'Cách nêu tác dụng biện pháp ẩn dụ',
        'Định dạng đề thi Ngữ văn THPT',
      ];
    }
    return [
      'Định dạng đề thi Ngữ văn THPT',
      'Gợi ý mở bài gián tiếp ấn tượng',
      'Cách nêu tác dụng biện pháp ẩn dụ',
      'Cho dẫn chứng NLXH về nghị lực sống',
    ];
  }

  /* ========================================================================
     7. GIAO DIỆN TRỢ LÝ NGỮ VĂN
     ======================================================================== */
  function initChatbotWidget() {
    if (document.getElementById('vfChatFab')) return;

    let isOpen = false;
    let isExpanded = false;
    let showSettings = false;
    let isBusy = false;
    let connectionState = 'idle'; // 'idle' | 'connecting' | 'streaming'
    let activeAbort = null;
    let history = loadHistory();

    const fab = document.createElement('button');
    fab.type = 'button';
    fab.id = 'vfChatFab';
    fab.className = 'vf-chat-fab';
    fab.setAttribute('aria-label', 'Mở Trợ lý Ngữ văn VănFlow');
    fab.setAttribute('aria-expanded', 'false');

    const panel = document.createElement('section');
    panel.id = 'vfChatPanel';
    panel.className = 'vf-chat-panel';
    panel.setAttribute('aria-label', 'Cửa sổ hỏi đáp Trợ lý Ngữ văn VănFlow');
    panel.setAttribute('aria-hidden', 'true');
    panel.inert = true;

    panel.innerHTML = `
      <header class="vf-chat-header">
        <div class="vf-chat-header__brand">
          <span class="vf-chat-header__icon" aria-hidden="true">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z" fill="currentColor"/>
            </svg>
          </span>
          <div>
            <h2 class="vf-chat-header__title">Trợ lý Ngữ văn VănFlow</h2>
            <div class="vf-chat-header__status">
              <span class="vf-chat-status-dot" id="vfChatStatusDot"></span>
              <span id="vfChatStatusText"></span>
            </div>
          </div>
        </div>
        <div class="vf-chat-header__actions">
          <button type="button" class="vf-chat-icon-btn vf-chat-expand-btn" id="vfChatExpandBtn" title="Phóng rộng / Thu gọn khung chat" aria-label="Phóng rộng khung chat">⤢</button>
          <button type="button" class="vf-chat-icon-btn" id="vfChatSettingsBtn" aria-controls="vfChatSettingsDrawer" aria-expanded="false" title="Cài đặt nhà cung cấp AI & Tuân thủ" aria-label="Cài đặt nhà cung cấp AI">${window.VF ? window.VF.icon('settings') : '⚙'}</button>
          <button type="button" class="vf-chat-icon-btn" id="vfChatClearBtn" title="Làm mới cuộc trò chuyện" aria-label="Xóa lịch sử chat">↺</button>
          <button type="button" class="vf-chat-icon-btn" id="vfChatMinBtn" title="Thu nhỏ (Esc)" aria-label="Thu nhỏ cửa sổ chat">—</button>
        </div>
      </header>

      <div class="vf-chat-context-bar" id="vfChatContextBar" hidden></div>

      <div class="vf-chat-settings" id="vfChatSettingsDrawer" hidden>
        <div class="flex-between">
          <strong>Nhà cung cấp AI &amp; Tuân thủ giáo dục</strong>
          <span class="vf-chat-provider-pill" id="vfChatRoleBadge"></span>
        </div>

        <div class="vf-chat-settings__row" style="margin-top:8px;">
          <label class="sr-only" for="vfAiProviderSel">Chọn nhà cung cấp AI</label>
          <select id="vfAiProviderSel" class="form-control" style="flex:1;"></select>
        </div>

        <div id="vfComplianceNoticeBox" class="vf-chat-compliance-box" role="status"></div>

        <div id="vfLegacyKeyNotice" class="vf-chat-key-warn" hidden>
          <div>Phát hiện khóa Gemini cũ chưa rõ chủ sở hữu trong bộ nhớ chung (không tự động dùng).</div>
          <button type="button" class="btn btn--sm mt-1" id="vfClearLegacyKeyBtn">Xóa khóa cũ khỏi trình duyệt</button>
        </div>

        <div id="vfGeminiStaffConfig" hidden>
          <label class="vf-chat-remember-row" for="vfStaffTestingOptIn">
            <input type="checkbox" id="vfStaffTestingOptIn">
            <span>Bật chế độ kiểm thử nội bộ Gemini API (chỉ dành cho GV/Quản trị đủ 18+; vẫn khóa với HS/Khách)</span>
          </label>

          <div id="vfGeminiKeyControls" hidden>
            <p class="text-muted" style="margin:6px 0 4px; font-size:0.74rem;">
              Khóa gửi qua header <code>x-goog-api-key</code>, mặc định chỉ lưu tạm trong phiên (<code>sessionStorage</code>) và không gửi thông tin định danh học sinh.
            </p>
            <div class="vf-chat-settings__row">
              <input type="password" id="vfGeminiKeyInput" class="form-control" autocomplete="off" aria-label="Nhập Google Gemini API Key kiểm thử" placeholder="Dán Gemini API Key (AIza...)">
              <button type="button" class="btn btn--sm" id="vfToggleKeyVis" title="Hiện/Ẩn khóa" aria-label="Hiện hoặc ẩn khóa API">${window.VF ? window.VF.icon('eye') : '👁'}</button>
            </div>
            <label class="vf-chat-remember-row" for="vfRememberGeminiKey">
              <input type="checkbox" id="vfRememberGeminiKey">
              <span>Ghi nhớ khóa cho tài khoản này trên thiết bị cá nhân</span>
            </label>
            <div id="vfRememberKeyWarning" class="vf-chat-key-warn" role="alert" hidden>
              <strong>Cảnh báo:</strong> Không bật trên máy dùng chung vì khóa sẽ lưu cục bộ tới khi bạn bấm <strong>Xóa Key</strong>.
            </div>
            <div class="vf-chat-settings__row">
              <select id="vfGeminiModelSel" class="form-control" aria-label="Chọn mô hình Gemini" style="flex:1;"></select>
              <button type="button" class="btn btn--sm" id="vfSyncModelsBtn" title="Tải danh sách mô hình phân trang từ Google" aria-label="Đồng bộ danh sách mô hình">↻</button>
            </div>
            <div class="vf-chat-settings__row">
              <button type="button" class="btn btn--primary btn--sm" id="vfSaveGeminiKey" style="flex:1;">Lưu &amp; Kiểm tra truy cập</button>
              <button type="button" class="btn btn--sm" id="vfRemoveGeminiKey" hidden>Xóa Key</button>
            </div>
            <div id="vfGeminiTestStatus" style="margin-top:6px; font-size:0.76rem;"></div>
          </div>
        </div>
      </div>

      <div class="vf-chat-messages" id="vfChatMessages" role="log" aria-live="polite"></div>
      <div class="vf-chat-prompts" id="vfChatPrompts" aria-label="Câu hỏi gợi ý nhanh"></div>

      <form class="vf-chat-composer" id="vfChatForm">
        <label class="sr-only" for="vfChatInput">Nhập câu hỏi Ngữ văn</label>
        <textarea id="vfChatInput" class="vf-chat-input" rows="1" placeholder="Hỏi về tác phẩm…"></textarea>
        <button type="submit" class="vf-chat-send" id="vfChatSendBtn" aria-label="Gửi câu hỏi">${window.VF ? window.VF.icon('send') : '➤'}</button>
      </form>
    `;

    // Gắn trực tiếp vào body để nút và cửa sổ cùng neo theo khung nhìn.
    fab.setAttribute('aria-controls', panel.id);
    document.body.append(fab, panel);

    // Trên điện thoại, bàn phím có thể thu hẹp phần nhìn thấy mà không đổi 100dvh.
    const viewport = window.visualViewport;
    function fitChatViewport() {
      panel.classList.toggle('is-short', Boolean(isOpen && viewport && viewport.height < 480));
      if (!isOpen || !viewport || viewport.scale !== 1) {
        panel.style.removeProperty('--chat-keyboard');
        panel.style.removeProperty('--chat-visible-height');
        return;
      }
      const covered = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
      panel.style.setProperty('--chat-keyboard', covered + 'px');
      panel.style.setProperty('--chat-visible-height', viewport.height + 'px');
    }

    const statusDot = panel.querySelector('#vfChatStatusDot');
    const statusText = panel.querySelector('#vfChatStatusText');
    const contextBar = panel.querySelector('#vfChatContextBar');
    const settingsDrawer = panel.querySelector('#vfChatSettingsDrawer');
    const roleBadge = panel.querySelector('#vfChatRoleBadge');
    const providerSel = panel.querySelector('#vfAiProviderSel');
    const complianceBox = panel.querySelector('#vfComplianceNoticeBox');
    const legacyKeyNotice = panel.querySelector('#vfLegacyKeyNotice');
    const clearLegacyKeyBtn = panel.querySelector('#vfClearLegacyKeyBtn');
    const staffConfig = panel.querySelector('#vfGeminiStaffConfig');
    const staffOptInChk = panel.querySelector('#vfStaffTestingOptIn');
    const keyControls = panel.querySelector('#vfGeminiKeyControls');
    const keyInput = panel.querySelector('#vfGeminiKeyInput');
    const rememberChk = panel.querySelector('#vfRememberGeminiKey');
    const rememberWarn = panel.querySelector('#vfRememberKeyWarning');
    const modelSel = panel.querySelector('#vfGeminiModelSel');
    const syncModelsBtn = panel.querySelector('#vfSyncModelsBtn');
    const saveKeyBtn = panel.querySelector('#vfSaveGeminiKey');
    const removeKeyBtn = panel.querySelector('#vfRemoveGeminiKey');
    const testStatus = panel.querySelector('#vfGeminiTestStatus');
    const msgBox = panel.querySelector('#vfChatMessages');
    const promptsBox = panel.querySelector('#vfChatPrompts');
    const form = panel.querySelector('#vfChatForm');
    const input = panel.querySelector('#vfChatInput');
    const sendBtn = panel.querySelector('#vfChatSendBtn');
    const expandBtn = panel.querySelector('#vfChatExpandBtn');

    function populateProviderSelect() {
      const curId = getPreferredProviderId();
      const role = getCurrentRole();
      const scope = getScopeKey();
      const opts = Array.from(providers.values()).map((p) => {
        const av = p.getAvailability({ role, scope });
        const suffix = av.available ? '' : ' [Tạm khóa / Chưa cấu hình]';
        return `<option value="${esc(p.id)}" ${p.id === curId ? 'selected' : ''}>${esc(p.label)}${suffix}</option>`;
      });
      providerSel.innerHTML = opts.join('');
    }

    function populateModelSelect(selectedId, overrideMetaList = null) {
      const target = selectedId || getModel();
      const metaList = Array.isArray(overrideMetaList) && overrideMetaList.length ? overrideMetaList : getCachedModelsMeta();
      const byId = new Map();
      metaList.forEach((m) => {
        if (m && m.id && !RETIRED_MODELS.has(m.id)) byId.set(m.id, m);
      });
      FALLBACK_MODELS.forEach((m) => {
        if (!byId.has(m.id)) byId.set(m.id, m);
      });
      if (target && !RETIRED_MODELS.has(target) && !byId.has(target)) {
        byId.set(target, { id: target, displayName: target, stage: detectModelStage(target), billingState: 'unknown' });
      }
      const orderedIds = Array.from(new Set([target, ...metaList.map((m) => m.id), ...FALLBACK_CHAIN]))
        .filter((id) => id && byId.has(id));

      modelSel.innerHTML = orderedIds
        .map((id) => `<option value="${esc(id)}" ${id === target ? 'selected' : ''}>${esc(formatModelLabel(byId.get(id), metaList))}</option>`)
        .join('');
    }

    function getStatusDisplay() {
      const { provider, availability } = resolveActiveProvider();
      if (connectionState === 'connecting') {
        return { text: 'Đang kiểm tra kết nối AI...', dotCls: 'is-connecting' };
      }
      if (connectionState === 'streaming' && provider.isExternal && availability.available) {
        return { text: `Gemini Streaming · ${availability.modelId || getModel()}`, dotCls: 'is-streaming' };
      }
      if (provider.id === 'local-literature') {
        return { text: availability.statusText, dotCls: 'is-local' };
      }
      if (!availability.available) {
        return { text: availability.statusText || 'Nhà cung cấp AI chưa khả dụng', dotCls: 'is-local' };
      }
      return { text: availability.statusText, dotCls: '' };
    }

    function renderFab() {
      const { provider, availability } = resolveActiveProvider();
      const isExternalReady = Boolean(provider.isExternal && availability.available);
      fab.classList.toggle('is-open', isOpen);
      fab.setAttribute('aria-expanded', String(isOpen));
      fab.setAttribute('aria-label', isOpen ? 'Thu nhỏ Trợ lý Ngữ văn' : 'Mở Trợ lý Ngữ văn VănFlow');
      if (isOpen) {
        fab.innerHTML = window.VF ? window.VF.icon('close') : '<span aria-hidden="true">✕</span>';
        fab.title = 'Thu nhỏ Trợ lý Ngữ văn';
      } else {
        fab.innerHTML = `
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <path d="M18 4H12C6 4 2.5 8.3 2.5 15c0 3.6 1.3 6.1 4.2 8.4l-.9 5 6.6-2.8H19c6 0 10-4.2 10-10.6v-1" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
            <path d="M25 1l1.5 4.5L31 7l-4.5 1.5L25 13l-1.5-4.5L19 7l4.5-1.5Z" fill="currentColor"/>
            <path d="M10 20l3.5-9 3.5 9m-5.7-3.2h4.4M21 11v9" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
          </svg>
          <span class="vf-chat-fab__dot ${isExternalReady ? '' : 'is-local'}" aria-hidden="true"></span>
        `;
        fab.title = isExternalReady ? `Trợ lý Ngữ văn (${availability.statusText})` : 'Mở Trợ lý Ngữ văn VănFlow (Ngoại tuyến)';
      }
    }

    function syncHeaderAndContext() {
      const role = getCurrentRole();
      const scope = getScopeKey();
      const roleLabels = (window.VanFlowAuth && window.VanFlowAuth.ROLE_LABELS) || {
        guest: 'Khách', student: 'Học sinh', teacher: 'Giáo viên', admin: 'Quản trị viên',
      };
      const stDisplay = getStatusDisplay();
      statusDot.className = `vf-chat-status-dot ${stDisplay.dotCls}`.trim();
      statusText.textContent = stDisplay.text;
      roleBadge.textContent = `Vai trò: ${roleLabels[role] || role}`;

      const ctx = detectPageContext();
      if (ctx.label) {
        contextBar.hidden = false;
        contextBar.innerHTML = `<span class="vf-chat-context-pill">${window.VF ? window.VF.icon('book') : ''} <span>Ngữ cảnh: <strong>${esc(ctx.label)}</strong></span></span>`;
      } else {
        contextBar.hidden = true;
      }

      populateProviderSelect();
      const { provider, availability } = resolveActiveProvider(scope);
      const staffAllowed = isStaffRole(role);
      const showGeminiPanel = staffAllowed && provider.id === 'gemini-staff-testing';

      if (provider.id === 'local-literature') {
        complianceBox.innerHTML =
          '<strong>Chế độ ngoại tuyến an toàn:</strong> Mọi câu hỏi được xử lý cục bộ từ kho 50 tác phẩm SGK và học liệu ôn thi THPT, không gửi dữ liệu người học ra máy chủ ngoài.';
      } else if (provider.id === 'external-compliant') {
        complianceBox.innerHTML = `<strong>Trạng thái chưa cấu hình:</strong> ${esc(availability.message || '')}`;
      } else if (!staffAllowed) {
        complianceBox.innerHTML = `<strong>Tạm khóa vì tuân thủ điều khoản (&lt;18 tuổi):</strong> ${esc(AI_COMPLIANCE_POLICY.releaseBlockingNotice)}`;
      } else {
        complianceBox.innerHTML =
          '<strong>Môi trường kiểm thử nội bộ (GV/Quản trị):</strong> Tính năng kết nối Gemini API chỉ dùng để kiểm thử trên tài khoản người lớn (18+) và không mở cho tài khoản Học sinh THPT.';
      }

      legacyKeyNotice.hidden = !inspectLegacyApiKey().exists;
      staffConfig.hidden = !showGeminiPanel;
      if (showGeminiPanel) {
        const opted = isStaffTestingOptedIn(scope);
        staffOptInChk.checked = opted;
        keyControls.hidden = !opted;
        const keyRec = getApiKeyRecord(scope);
        removeKeyBtn.hidden = !keyRec.key;
        if (document.activeElement !== keyInput) keyInput.value = keyRec.key;
        if (document.activeElement !== rememberChk) rememberChk.checked = keyRec.persistent;
        rememberWarn.hidden = !rememberChk.checked;
        populateModelSelect(getModel(scope));
      }

      settingsDrawer.hidden = !showSettings;
      const settingsBtn = panel.querySelector('#vfChatSettingsBtn');
      settingsBtn.setAttribute('aria-expanded', String(showSettings));
      settingsBtn.title = showSettings ? 'Quay lại cuộc trò chuyện' : 'Cài đặt nhà cung cấp AI';
      settingsBtn.setAttribute('aria-label', settingsBtn.title);
      settingsBtn.innerHTML = showSettings ? '←' : (window.VF ? window.VF.icon('settings') : '⚙');
      panel.classList.toggle('is-open', isOpen);
      panel.classList.toggle('is-expanded', isExpanded);
      panel.setAttribute('aria-hidden', String(!isOpen));
      panel.inert = !isOpen;
    }

    function syncComposerState() {
      input.disabled = isBusy;
      sendBtn.classList.toggle('is-stop', isBusy);
      if (isBusy) {
        sendBtn.type = 'button';
        sendBtn.setAttribute('aria-label', 'Dừng phản hồi');
        sendBtn.title = 'Dừng phản hồi';
        sendBtn.innerHTML = '<span aria-hidden="true" style="font-size:0.85rem;">■</span>';
      } else {
        sendBtn.type = 'submit';
        sendBtn.setAttribute('aria-label', 'Gửi câu hỏi');
        sendBtn.title = 'Gửi câu hỏi (Enter)';
        sendBtn.innerHTML = window.VF ? window.VF.icon('send') : '➤';
      }
    }

    function renderPrompts() {
      promptsBox.innerHTML = getQuickPrompts()
        .map((p) => `<button type="button" class="vf-chat-chip" data-chat-prompt="${esc(p)}">${esc(p)}</button>`)
        .join('');
    }

    function buildMessageHtml(m, hasEssayEditor) {
      const isUser = m.role === 'user';
      const showMeta = !isUser && m.id !== 'welcome' && !m.isStreaming;
      return `
        <div class="vf-chat-msg vf-chat-msg--${isUser ? 'user' : 'bot'}" data-msg-id="${esc(m.id)}">
          <div class="vf-chat-bubble">
            ${
              m.isStreaming && !m.text
                ? '<div class="vf-chat-typing" aria-label="Đang soạn câu trả lời"><span></span><span></span><span></span></div>'
                : `${renderSafeMarkdown(m.text)}${m.isStreaming ? '<span class="vf-chat-cursor" aria-hidden="true"></span>' : ''}`
            }
          </div>
          ${
            showMeta
              ? `
            <div class="vf-chat-msg__meta">
              <span>${esc(m.source || 'VănFlow Trợ lý')}</span>
              <button type="button" class="vf-chat-mini-btn" data-chat-copy="${esc(m.id)}">${window.VF ? window.VF.icon('scroll') : ''} Chép</button>
              <button type="button" class="vf-chat-mini-btn" data-chat-retry="${esc(m.id)}">↻ Thử lại</button>
              ${
                m.suggestedModel
                  ? `<button type="button" class="vf-chat-mini-btn" data-chat-try-model="${esc(m.suggestedModel)}" data-chat-msg-id="${esc(m.id)}">Thử với ${esc(m.suggestedModel)}</button>`
                  : ''
              }
              ${window.VFToolkit ? `<button type="button" class="vf-chat-mini-btn" data-chat-save="${esc(m.id)}">${window.VF ? window.VF.icon('bookmark') : ''} Lưu Sổ tay</button>` : ''}
              ${hasEssayEditor ? `<button type="button" class="vf-chat-mini-btn" data-chat-insert="${esc(m.id)}">${window.VF ? window.VF.icon('pen') : ''} Chèn vào bài</button>` : ''}
            </div>
          `
              : ''
          }
        </div>
      `;
    }

    function renderMessages(scrollToBottom = true) {
      const hasEssayEditor = !!document.getElementById('essayContent');
      msgBox.innerHTML = history.map((m) => buildMessageHtml(m, hasEssayEditor)).join('');
      if (scrollToBottom) msgBox.scrollTop = history.length === 1 && history[0].id === 'welcome' ? 0 : msgBox.scrollHeight;
    }

    function autoGrowInput() {
      input.style.height = 'auto';
      input.style.height = `${Math.min(104, Math.max(38, input.scrollHeight))}px`;
    }

    providerSel.addEventListener('change', () => {
      setPreferredProviderId(providerSel.value);
      testStatus.innerHTML = '';
      renderFab();
      syncHeaderAndContext();
    });

    staffOptInChk.addEventListener('change', () => {
      setStaffTestingOptIn(staffOptInChk.checked);
      testStatus.innerHTML = '';
      renderFab();
      syncHeaderAndContext();
    });

    clearLegacyKeyBtn.addEventListener('click', () => {
      clearLegacyApiKey();
      syncHeaderAndContext();
      if (window.VF) window.VF.toast('Đã xóa khóa Gemini cũ khỏi bộ nhớ chung trình duyệt.', 'info');
    });

    rememberChk.addEventListener('change', () => {
      rememberWarn.hidden = !rememberChk.checked;
    });

    window.addEventListener('vanflow:user-changed', () => {
      if (activeAbort) activeAbort.abort();
      history = loadHistory();
      testStatus.innerHTML = '';
      connectionState = 'idle';
      renderFab();
      syncHeaderAndContext();
      renderMessages(false);
    });

    msgBox.addEventListener('click', async (e) => {
      const copyBtn = e.target.closest('[data-chat-copy]');
      if (copyBtn) {
        const item = history.find((x) => x.id === copyBtn.dataset.chatCopy);
        if (!item) return;
        if (window.VF && typeof window.VF.copyToClipboard === 'function') {
          await window.VF.copyToClipboard(item.text, {
            successMessage: 'Đã sao chép câu trả lời!',
            errorMessage: 'Không thể sao chép tự động. Hãy bôi đen nội dung và nhấn Ctrl+C.',
          });
        }
        return;
      }

      const tryModelBtn = e.target.closest('[data-chat-try-model]');
      if (tryModelBtn && !isBusy) {
        const nextModel = tryModelBtn.dataset.chatTryModel;
        const msgId = tryModelBtn.dataset.chatMsgId;
        const idx = history.findIndex((x) => x.id === msgId);
        if (idx > 0 && nextModel) {
          const prevUser = [...history.slice(0, idx)].reverse().find((x) => x.role === 'user');
          if (prevUser) {
            setModel(nextModel);
            history.splice(idx, 1);
            if (window.VF) window.VF.toast(`Đã chuyển theo lựa chọn của bạn sang mô hình ${nextModel}.`, 'info');
            sendMessage(prevUser.text, true, nextModel);
          }
        }
        return;
      }

      const retryBtn = e.target.closest('[data-chat-retry]');
      if (retryBtn && !isBusy) {
        const idx = history.findIndex((x) => x.id === retryBtn.dataset.chatRetry);
        if (idx > 0) {
          const prevUser = [...history.slice(0, idx)].reverse().find((x) => x.role === 'user');
          if (prevUser) {
            history.splice(idx, 1);
            sendMessage(prevUser.text, true);
          }
        }
        return;
      }

      const saveBtn = e.target.closest('[data-chat-save]');
      if (saveBtn) {
        const item = history.find((x) => x.id === saveBtn.dataset.chatSave);
        if (!item || !window.VFToolkit) return;
        window.VFToolkit.toggleBookmark({
          id: `ai-${item.id}`,
          kind: 'Trợ lý VănFlow',
          title: 'Ghi chú hỏi đáp',
          content: item.text.replace(/\*\*/g, ''),
        });
        if (window.VF) window.VF.toast('Đã lưu vào Sổ tay ôn thi!', 'success');
        return;
      }

      const insertBtn = e.target.closest('[data-chat-insert]');
      if (insertBtn) {
        const item = history.find((x) => x.id === insertBtn.dataset.chatInsert);
        const ta = document.getElementById('essayContent');
        if (!item || !ta) return;
        if (ta.readOnly) {
          if (window.VF) window.VF.toast('Đề bài này đang ở chế độ chỉ đọc — hãy chọn đề đang mở!', 'info');
          return;
        }
        const clean = item.text.replace(/\*\*/g, '').replace(/^#{1,3}\s+/gm, '');
        ta.value = ta.value.trim() ? `${ta.value.trim()}\n\n${clean}` : clean;
        ta.dispatchEvent(new Event('input', { bubbles: true }));
        if (window.VF) window.VF.toast('Đã chèn gợi ý vào khung viết bài!', 'success');
      }
    });

    promptsBox.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-chat-prompt]');
      if (chip && !isBusy) sendMessage(chip.dataset.chatPrompt);
    });

    function setChatOpen(open) {
      isOpen = open;
      if (!open) showSettings = false;
      if (viewport) {
        const eventMethod = open ? 'addEventListener' : 'removeEventListener';
        viewport[eventMethod]('resize', fitChatViewport);
        viewport[eventMethod]('scroll', fitChatViewport);
      }
      fitChatViewport();
      renderFab();
      syncHeaderAndContext();
      if (open) {
        renderPrompts();
        renderMessages(true);
        // Sau khi trình duyệt gỡ inert và hiện khung, đưa con trỏ vào ô hỏi.
        window.requestAnimationFrame(() => {
          if (!isOpen || panel.contains(document.activeElement)) return;
          const target = showSettings ? providerSel : isBusy ? sendBtn : input;
          target.focus({ preventScroll: true });
        });
      } else {
        fab.focus({ preventScroll: true });
      }
    }

    panel.querySelector('#vfChatMinBtn').addEventListener('click', () => setChatOpen(false));

    expandBtn.addEventListener('click', () => {
      isExpanded = !isExpanded;
      expandBtn.textContent = isExpanded ? '⤡' : '⤢';
      expandBtn.setAttribute('aria-label', isExpanded ? 'Thu gọn khung chat' : 'Phóng rộng khung chat');
      syncHeaderAndContext();
    });

    panel.querySelector('#vfChatSettingsBtn').addEventListener('click', () => {
      showSettings = !showSettings;
      syncHeaderAndContext();
      if (showSettings) {
        providerSel.focus();
      } else {
        renderMessages(true);
        if (!isBusy) input.focus({ preventScroll: true });
      }
    });

    panel.querySelector('#vfChatClearBtn').addEventListener('click', () => {
      if (activeAbort) activeAbort.abort();
      history = [buildWelcomeMessage()];
      try { sessionStorage.removeItem(getChatStorageKey()); } catch (_) {}
      renderMessages();
      if (window.VF) window.VF.toast('Đã làm mới cuộc trò chuyện.', 'info');
    });

    panel.querySelector('#vfToggleKeyVis').addEventListener('click', () => {
      keyInput.type = keyInput.type === 'password' ? 'text' : 'password';
    });

    syncModelsBtn.addEventListener('click', async () => {
      const k = keyInput.value.trim() || getApiKey();
      if (!k) {
        testStatus.innerHTML = '<span style="color:var(--color-warning);">Hãy nhập Gemini API Key trước khi tải danh sách mô hình.</span>';
        return;
      }
      syncModelsBtn.disabled = true;
      connectionState = 'connecting';
      syncHeaderAndContext();
      testStatus.innerHTML = '<span class="text-muted">Đang tải danh sách mô hình (hỗ trợ phân trang) từ Google...</span>';
      try {
        const liveMeta = await discoverGeminiModels(k);
        if (!liveMeta.length) {
          populateModelSelect(getModel());
          testStatus.innerHTML = '<span style="color:var(--color-warning);">API trả về danh sách rỗng — đang giữ danh sách mô hình dự phòng.</span>';
        } else {
          const suggested = pickRecommendedModel(liveMeta);
          // Không tự ý ghi đè lựa chọn mô hình mà không thông báo; chỉ cập nhật danh sách & đề xuất rõ ràng
          populateModelSelect(getModel(), liveMeta);
          testStatus.innerHTML = `<span style="color:var(--color-success); font-weight:600;">✓ Tìm thấy ${liveMeta.length} mô hình hỗ trợ generateContent. Mô hình ổn định gợi ý: <code>${esc(suggested)}</code> (hãy bấm "Lưu &amp; Kiểm tra truy cập" để xác thực).</span>`;
        }
      } catch (err) {
        testStatus.innerHTML = `<span style="color:var(--color-danger); font-weight:600;">✕ ${esc(friendlyGeminiError(err))}</span>`;
      } finally {
        syncModelsBtn.disabled = false;
        connectionState = 'idle';
        syncHeaderAndContext();
      }
    });

    saveKeyBtn.addEventListener('click', async () => {
      const k = keyInput.value.trim();
      const chosen = modelSel.value;
      const shouldPersist = Boolean(rememberChk.checked);
      setModel(chosen);
      if (!k) {
        clearApiKey();
        testStatus.innerHTML = '<span style="color:var(--color-warning);">Đã xóa khóa API.</span>';
        renderFab();
        syncHeaderAndContext();
        return;
      }
      setApiKey(k, { persist: shouldPersist });
      saveKeyBtn.disabled = true;
      saveKeyBtn.textContent = 'Đang kiểm tra...';
      connectionState = 'connecting';
      syncHeaderAndContext();
      testStatus.innerHTML = `<span class="text-muted">Đang kiểm tra quyền truy cập thực tế tới <code>${esc(chosen)}</code>...</span>`;
      try {
        // Kiểm tra quyền truy cập thực tế vào đúng mô hình người dùng chọn (KHÔNG tự ý chuyển sang mô hình khác)
        const accessRes = await verifyModelAccess(k, chosen);
        if (!accessRes.ok) {
          const alt = suggestAlternativeModel(chosen);
          testStatus.innerHTML = `<span style="color:var(--color-danger); font-weight:600;">✕ ${esc(accessRes.message)}</span>${
            alt && (accessRes.errorType === 'model_unavailable' || accessRes.errorType === 'quota')
              ? `<div class="text-muted" style="margin-top:4px;">Bạn có thể tự chọn mô hình thay thế trong danh sách (ví dụ <code>${esc(alt)}</code>) rồi bấm kiểm tra lại.</div>`
              : ''
          }`;
        } else {
          const storageNote = shouldPersist
            ? 'Đã ghi nhớ khóa trên trình duyệt cho tài khoản này.'
            : 'Khóa chỉ lưu tạm trong phiên hiện tại (sessionStorage).';
          testStatus.innerHTML = `<span style="color:var(--color-success); font-weight:600;">✓ Xác thực truy cập thành công với <code>${esc(chosen)}</code>!</span><div class="text-muted" style="margin-top:2px;">${esc(storageNote)}</div>`;
        }
        renderFab();
        syncHeaderAndContext();
      } finally {
        saveKeyBtn.disabled = false;
        saveKeyBtn.textContent = 'Lưu & Kiểm tra truy cập';
        connectionState = 'idle';
        syncHeaderAndContext();
      }
    });

    removeKeyBtn.addEventListener('click', () => {
      clearApiKey();
      keyInput.value = '';
      rememberChk.checked = false;
      rememberWarn.hidden = true;
      testStatus.innerHTML = '';
      renderFab();
      syncHeaderAndContext();
      if (window.VF) window.VF.toast('Đã xóa hoàn toàn khóa API của tài khoản này.', 'info');
    });

    sendBtn.addEventListener('click', () => {
      if (isBusy && activeAbort) activeAbort.abort();
    });

    input.addEventListener('input', autoGrowInput);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        if (!isBusy) form.requestSubmit();
      }
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (isBusy) return;
      const val = input.value.trim();
      if (val) {
        input.value = '';
        autoGrowInput();
        sendMessage(val);
      }
    });

    async function sendMessage(text, skipAppendUser = false, modelOverride = null) {
      if (isBusy || !text) return;
      if (!skipAppendUser) {
        history.push({ id: `u-${Date.now()}`, role: 'user', text });
      }
      const { provider, availability } = resolveActiveProvider();
      const botId = `b-${Date.now()}`;
      const botEntry = { id: botId, role: 'bot', source: provider.label, text: '', isStreaming: true, suggestedModel: null };
      history.push(botEntry);
      saveHistory(history.filter((m) => !m.isStreaming));

      const ctx = detectPageContext();
      isBusy = true;
      activeAbort = new AbortController();
      connectionState = provider.isExternal && availability.available ? 'streaming' : 'idle';
      syncHeaderAndContext();
      syncComposerState();
      renderMessages(true);

      let pendingText = null;
      let rafId = null;
      const flushStreamBubble = () => {
        rafId = null;
        if (pendingText === null) return;
        const bubble = msgBox.querySelector(`[data-msg-id="${botId}"] .vf-chat-bubble`);
        if (bubble) {
          const nearBottom = msgBox.scrollHeight - msgBox.scrollTop - msgBox.clientHeight < 90;
          bubble.innerHTML = `${renderSafeMarkdown(pendingText)}<span class="vf-chat-cursor" aria-hidden="true"></span>`;
          if (nearBottom) msgBox.scrollTop = msgBox.scrollHeight;
        }
      };

      const onStreamChunk = (accumulated) => {
        botEntry.text = accumulated;
        pendingText = accumulated;
        if (!rafId) rafId = window.requestAnimationFrame(flushStreamBubble);
      };

      try {
        if (!availability.available) {
          // Trạng thái tắt/không khả dụng rõ ràng + luôn hỗ trợ tra cứu ngoại tuyến an toàn thay thế
          botEntry.isError = true;
          botEntry.source = 'Trợ lý ngoại tuyến (Dự phòng an toàn)';
          botEntry.text = `**Trạng thái nhà cung cấp AI:** ${availability.message || 'Nhà cung cấp AI đang tắt hoặc chưa được cấu hình.'}\n\n**Kết quả tra cứu ngoại tuyến VănFlow:**\n${buildLocalSmartReply(text)}`;
        } else {
          const historyBeforeCurrent = history.slice(0, -2);
          const res = await provider.sendMessage({
            history: historyBeforeCurrent,
            userMessage: text,
            pageContextText: ctx.text,
            modelOverride,
            onChunk: onStreamChunk,
            signal: activeAbort.signal,
            scope: getScopeKey(),
          });
          botEntry.text = res.text;
          botEntry.source = res.source || provider.label;
        }
      } catch (err) {
        const errInfo = classifyProviderError(err);
        if (errInfo.type === 'aborted') {
          botEntry.text = botEntry.text
            ? `${botEntry.text}\n\n*(Đã dừng phản hồi theo yêu cầu)*`
            : '*(Đã dừng phản hồi theo yêu cầu)*';
        } else {
          botEntry.isError = true;
          botEntry.source = 'Trợ lý ngoại tuyến (Dự phòng)';
          if (
            provider.id === 'gemini-staff-testing' &&
            (errInfo.type === 'model_unavailable' || errInfo.type === 'quota')
          ) {
            botEntry.suggestedModel = suggestAlternativeModel(modelOverride || getModel());
          }
          botEntry.text = `**Không thể gọi nhà cung cấp AI (${errInfo.type}):** ${errInfo.message}${
            botEntry.suggestedModel
              ? `\n*Gợi ý:* Bạn có thể bấm nút **Thử với ${botEntry.suggestedModel}** bên dưới để chuyển mô hình theo ý muốn.`
              : ''
          }\n\n**Gợi ý tạm thời từ kho ngoại tuyến:**\n${buildLocalSmartReply(text)}`;
        }
      } finally {
        if (rafId) window.cancelAnimationFrame(rafId);
        botEntry.isStreaming = false;
        activeAbort = null;
        isBusy = false;
        connectionState = 'idle';
        saveHistory(history);
        syncHeaderAndContext();
        syncComposerState();
        renderMessages(true);
        if (isOpen && !showSettings) input.focus({ preventScroll: true });
      }
    }

    fab.addEventListener('click', () => setChatOpen(!isOpen));

    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !isOpen || document.querySelector('dialog[open]')) return;
      e.preventDefault();
      setChatOpen(false);
    });

    renderFab();
    syncHeaderAndContext();
    syncComposerState();
    renderPrompts();
    renderMessages(false);
  }

  // Xuất giao diện kiểm thử & mở rộng nhà cung cấp AI sạch sẽ
  window.VanFlowAI = {
    AI_COMPLIANCE_POLICY,
    registerProvider,
    listProviders: () => Array.from(providers.keys()),
    getProvider: (id) => providers.get(id) || null,
    getPreferredProviderId,
    setPreferredProviderId,
    resolveActiveProvider,
    checkGeminiCompliance,
    isStaffTestingOptedIn,
    setStaffTestingOptIn,
    getScopeKey,
    inspectLegacyApiKey,
    clearLegacyApiKey,
    getApiKeyRecord,
    setApiKey,
    clearApiKey,
    getModel,
    setModel,
    loadHistory,
    sanitizeTextForExternalProvider,
    isSupportedChatModel,
    detectModelStage,
    detectBillingState,
    classifyAndRankModel,
    rankDiscoveredModels,
    pickRecommendedModel,
    formatModelLabel,
    discoverGeminiModels,
    verifyModelAccess,
    classifyProviderError,
    friendlyGeminiError,
    buildSystemInstruction,
    buildExamOverviewMarkdown,
    renderSafeMarkdown,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initChatbotWidget);
  } else {
    initChatbotWidget();
  }
})(window, document);
