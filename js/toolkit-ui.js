/* Tra cứu khi vấn đáp · Tìm theo tên hàm trong docs/bao-ve.md
   loadState → saveArtifact → saveSelfAssessment → getWorkProgress → syncDerivedProgress → renderWorkStudyPath → renderJourneyHub */
/* ==========================================================================
   VĂNFLOW — ĐỘNG CƠ GIAO DIỆN CÔNG CỤ ÔN THI NGỮ VĂN (js/toolkit-ui.js)
   --------------------------------------------------------------------------
   Phụ thuộc: assets/data/literature-toolkit.js & js/ui.js
   Lưu tiến độ cá nhân (Sổ tay, Streak, Flashcards, Luyện Đọc hiểu) vào
   LocalStorage riêng (vanflow_study_notebook_v1) — KHÔNG sửa db.json.
   ========================================================================== */

(function (window, document) {
  'use strict';

  const LEGACY_NOTEBOOK_KEY = 'vanflow_study_notebook_v1';
  const NOTEBOOK_PREFIX = 'vanflow_study_notebook_v2_';
  const CORRUPTED_BACKUP_PREFIX = 'vanflow_study_notebook_corrupted_v2_';
  const PROGRESS_SCHEMA_VERSION = 3;

  /* DANH MỤC 7 BƯỚC HÀNH TRÌNH HỌC TẬP VĂNFLOW V3.0 (NGUỒN CHÂN LÝ DUY NHẤT) */
  const STUDY_STEPS = Object.freeze([
    {
      key: 'read',
      number: 1,
      short: 'Đọc tác phẩm',
      compactShort: 'Đọc',
      label: 'Đọc tác phẩm',
      subtitle: 'Tìm hiểu nội dung, tác giả, bối cảnh',
      icon: 'book',
      manualAllowed: true,
      nextActionLabel: 'Đọc kỹ tác phẩm và xác nhận hoàn thành',
    },
    {
      key: 'map',
      number: 2,
      short: 'Khám phá bản đồ',
      compactShort: 'Bản đồ',
      label: 'Khám phá bản đồ SVG',
      subtitle: 'Nhân vật, sự kiện & mối liên hệ',
      icon: 'map',
      manualAllowed: true,
      nextActionLabel: 'Khám phá nhân vật, sự kiện trên bản đồ SVG',
    },
    {
      key: 'analysis',
      number: 3,
      short: 'Phân tích',
      compactShort: 'Phân tích',
      label: 'Phân tích tác phẩm',
      subtitle: 'Chủ đề, nghệ thuật & dẫn chứng',
      icon: 'chart',
      requiresStudent: true,
      manualAllowed: false,
      nextActionLabel: 'Hoàn thiện phiếu phân tích chủ đề và nghệ thuật',
    },
    {
      key: 'quiz',
      number: 4,
      short: 'Kiểm tra kiến thức',
      compactShort: 'Quiz',
      label: 'Kiểm tra kiến thức (Quiz)',
      subtitle: 'Trắc nghiệm theo tác phẩm & gợi ý ôn',
      icon: 'target',
      requiresStudent: true,
      manualAllowed: false,
      nextActionLabel: 'Làm bài Quiz kiểm tra kiến thức tác phẩm',
    },
    {
      key: 'outline',
      number: 5,
      short: 'Lập dàn ý',
      compactShort: 'Dàn ý',
      label: 'Lập dàn ý bài viết',
      subtitle: 'Sắp xếp luận điểm & dẫn chứng',
      icon: 'list',
      requiresStudent: true,
      manualAllowed: false,
      nextActionLabel: 'Lập và hoàn thành dàn ý từ học liệu đã lưu',
    },
    {
      key: 'write',
      number: 6,
      short: 'Luyện viết',
      compactShort: 'Luyện viết',
      label: 'Luyện viết nghị luận',
      subtitle: 'Soạn thảo & nộp bài chấm điểm',
      icon: 'pen',
      requiresStudent: true,
      manualAllowed: false,
      nextActionLabel: 'Viết và nộp bài nghị luận hoàn chỉnh',
    },
    {
      key: 'selfReview',
      number: 7,
      short: 'Tự đánh giá',
      compactShort: 'Tự đánh giá',
      label: 'Tự đánh giá (Rubric)',
      subtitle: 'Đối chiếu 8 tiêu chí & đúc kết',
      icon: 'award',
      requiresStudent: true,
      manualAllowed: false,
      nextActionLabel: 'Hoàn thành tự đánh giá 8 tiêu chí và đúc kết',
    },
  ]);

  const ALL_STEP_KEYS = STUDY_STEPS.map((s) => s.key);
  const ACTIVITY_GATED_STEPS = Object.freeze(['analysis', 'quiz', 'outline', 'write', 'selfReview']);

  const STAGE_STATE_META = Object.freeze({
    completed:    { key: 'completed',    label: 'Đã hoàn thành', badgeCls: 'badge--success' },
    needs_review: { key: 'needs_review', label: 'Cần sửa lại',   badgeCls: 'badge--danger' },
    in_progress:  { key: 'in_progress',  label: 'Đang học',      badgeCls: 'badge--primary' },
    available:    { key: 'available',    label: 'Sẵn sàng',      badgeCls: 'badge--neutral' },
    not_started:  { key: 'not_started',  label: 'Chưa bắt đầu',  badgeCls: 'badge--neutral' },
  });

  const ANALYSIS_CATEGORIES = Object.freeze([
    { key: 'theme',      label: 'A. Chủ đề & Tư tưởng',         short: 'Chủ đề',      prompt: 'Chủ đề trung tâm, thông điệp tác giả và giá trị nhân đạo/hiện thực là gì?' },
    { key: 'characters', label: 'B. Nhân vật & Tâm lý',         short: 'Nhân vật',    prompt: 'Nhân vật chính/phụ, diễn biến tâm lý, hành động tiêu biểu và mối quan hệ?' },
    { key: 'events',     label: 'C. Sự kiện & Cao trào',        short: 'Sự kiện',     prompt: 'Tình huống truyện, xung đột, bước ngoặt và kết thúc mang ý nghĩa gì?' },
    { key: 'techniques', label: 'D. Nghệ thuật & Bút pháp',     short: 'Nghệ thuật',  prompt: 'Ngôi kể, điểm nhìn, giọng điệu, hình ảnh biểu tượng, ngôn ngữ, kết cấu?' },
    { key: 'evidence',   label: 'E. Dẫn chứng & Trích dẫn',     short: 'Dẫn chứng',   prompt: 'Câu văn/câu thơ đắt giá, chi tiết nghệ thuật và lý giải riêng của bạn.' },
  ]);

  const QUIZ_CATEGORIES = Object.freeze({
    author_context: { key: 'author_context', label: 'Tác giả & Bối cảnh',    reviewTab: 'read',     actionLabel: 'Xem lại bối cảnh & phần mở đầu tác phẩm' },
    comprehension:  { key: 'comprehension',  label: 'Đọc hiểu nội dung',     reviewTab: 'read',     actionLabel: 'Đọc lại văn bản và ghi chú chi tiết chính' },
    character:      { key: 'character',      label: 'Phân tích nhân vật',    reviewTab: 'map',      actionLabel: 'Mở lại Bản đồ nhân vật & diễn biến tâm lý' },
    event:          { key: 'event',          label: 'Sự kiện & Cốt truyện',  reviewTab: 'map',      actionLabel: 'Xem lại mạch sự kiện trên Bản đồ SVG' },
    techniques:     { key: 'techniques',     label: 'Nghệ thuật & Bút pháp', reviewTab: 'analysis', actionLabel: 'Ôn lại mục Nghệ thuật trong Phiếu phân tích' },
    theme:          { key: 'theme',          label: 'Chủ đề & Ý nghĩa',      reviewTab: 'analysis', actionLabel: 'Đọc lại mục Chủ đề trọng tâm & giá trị tư tưởng' },
    interpretation: { key: 'interpretation', label: 'Bình luận nâng cao',    reviewTab: 'analysis', actionLabel: 'Bổ sung chiều sâu bình luận tại bước Phân tích' },
  });

  const SELF_RUBRIC_CRITERIA = Object.freeze([
    { key: 'understanding', label: '1. Hiểu đúng yêu cầu đề bài',         max: 1.25, hint: 'Xác định đúng phạm vi tác phẩm, kiểu bài và trọng tâm nghị luận.' },
    { key: 'thesis',        label: '2. Luận điểm chính & định hướng',      max: 1.5,  hint: 'Nêu rõ luận đề xuyên suốt, các luận điểm nhánh rành mạch.' },
    { key: 'organization',  label: '3. Bố cục & tổ chức đoạn văn',         max: 1.25, hint: 'Đủ 3 phần Mở – Thân – Kết, mỗi luận điểm tách đoạn hợp lý, có câu chuyển ý.' },
    { key: 'evidence',      label: '4. Chọn lọc dẫn chứng văn bản',        max: 1.25, hint: 'Trích dẫn chính xác chi tiết, câu văn/câu thơ tiêu biểu từ tác phẩm.' },
    { key: 'analysisDepth', label: '5. Chiều sâu phân tích văn học',       max: 1.75, hint: 'Không chỉ kể lại cốt truyện mà cắt nghĩa nghệ thuật và tâm lý sâu sắc.' },
    { key: 'accuracy',      label: '6. Kiến thức văn học & độ chính xác',  max: 1.0,  hint: 'Đúng tên tác giả, hoàn cảnh sáng tác, tên nhân vật và kiến thức cơ bản.' },
    { key: 'expression',    label: '7. Ngôn ngữ, giọng văn & diễn đạt',    max: 1.25, hint: 'Từ ngữ giàu sức biểu cảm, câu văn mạch lạc, tránh lặp từ.' },
    { key: 'mechanics',     label: '8. Chính tả, dấu câu & trình bày',     max: 0.75, hint: 'Ít lỗi chính tả, ngắt câu đúng chuẩn và trình bày sạch rõ.' },
  ]);

  const SELF_RUBRIC_LEVELS = Object.freeze([
    { key: 'needs_work', label: 'Chưa đạt', ratio: 0.4 },
    { key: 'basic',      label: 'Đạt',      ratio: 0.65 },
    { key: 'good',       label: 'Khá',      ratio: 0.85 },
    { key: 'excellent',  label: 'Tốt',      ratio: 1.0 },
  ]);

  /* QUY TẮC HOÀN THÀNH TƯỜNG MINH CHO LỘ TRÌNH HỌC TẬP (P0 / V3.0) */
  const COMPLETED_ESSAY_STATUSES = Object.freeze(['submitted', 'late', 'graded']);

  function isOutlineCompleted(outline) {
    return Boolean(outline && outline.status === 'done');
  }

  function isEssayCompleted(submission) {
    return Boolean(submission && COMPLETED_ESSAY_STATUSES.includes(String(submission.status || '')));
  }

  function isQuizCompletedForWork(quizResult, workId) {
    if (!quizResult || quizResult.status === 'archived' || quizResult.scope === 'combined') return false;
    return Number(quizResult.workId) > 0 && (workId === undefined || Number(quizResult.workId) === Number(workId));
  }

  function getTK() {
    return window.VANFLOW_TOOLKIT || {};
  }

  function getExamConfig() {
    return (
      (window.VF && window.VF.EXAM_CONFIG) ||
      window.VANFLOW_EXAM_CONFIG ||
      getTK().EXAM_CONFIG || {
        programShort: 'GDPT 2018',
        shortLabel: 'Định dạng đề thi THPT (GDPT 2018)',
        durationMinutes: 120,
        readingScore: '4,0',
        readingQuestions: 5,
        timeAllocation: { readingMinutes: 25 },
      }
    );
  }

  function esc(s) {
    return window.VF ? window.VF.escapeHtml(s) : String(s ?? '');
  }

  function getUserScopeKey() {
    if (window.VanFlowAuth && typeof window.VanFlowAuth.getUserScopeKey === 'function') {
      return window.VanFlowAuth.getUserScopeKey();
    }
    try {
      const raw = localStorage.getItem('vanflow_current_user_v2');
      const u = raw ? JSON.parse(raw) : null;
      if (u && u.id !== undefined && u.id !== null) return `u_${String(u.id).trim()}`;
    } catch (_) {}
    return 'guest';
  }

  function getNotebookStorageKey(scopeKey = getUserScopeKey()) {
    return `${NOTEBOOK_PREFIX}${scopeKey}`;
  }

  function getCorruptedBackupKey(scopeKey = getUserScopeKey()) {
    return `${CORRUPTED_BACKUP_PREFIX}${scopeKey}`;
  }

  function getLocalDateKeyFallback(dateInput = new Date()) {
    if (window.VF && typeof window.VF.getLocalDateKey === 'function') {
      return window.VF.getLocalDateKey(dateInput);
    }
    const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function diffCalendarDaysFallback(fromKey, toKey) {
    if (window.VF && typeof window.VF.diffCalendarDays === 'function') {
      return window.VF.diffCalendarDays(fromKey, toKey);
    }
    const parse = (k) => {
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(k || '').trim());
      return m ? Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
    };
    const a = parse(fromKey);
    const b = parse(toKey);
    return a !== null && b !== null ? Math.round((b - a) / 86400000) : null;
  }

  /**
   * Chuẩn hóa 1 mục bước học sang cấu trúc lưu nguồn gốc (provenance):
   * - manual: người dùng tự đánh dấu (hoặc tương tác đọc/bản đồ) -> luôn được bảo toàn
   * - derived: tính tự động từ bản ghi đã hoàn tất thực sự (outline done, quiz riêng, essay submitted/late/graded)
   * - legacy: mốc cũ từ phiên bản trước chưa phân biệt nguồn gốc (cách ly trên outline/quiz/write cho tới khi đối chiếu lại)
   */
  function normalizeStepEntry(rawVal, stepKey) {
    if (!rawVal) return null;
    if (typeof rawVal === 'object') {
      const manual = typeof rawVal.manual === 'string' && rawVal.manual ? rawVal.manual : null;
      const derived = typeof rawVal.derived === 'string' && rawVal.derived ? rawVal.derived : null;
      const legacy = typeof rawVal.legacy === 'string' && rawVal.legacy ? rawVal.legacy : null;
      if (!manual && !derived && !legacy) return null;
      return { manual, derived, legacy };
    }
    if (typeof rawVal === 'string') {
      // Phiên bản cũ lưu chuỗi thời gian trần: read/map là tương tác trực tiếp của người dùng;
      // outline/quiz/write có thể bị đánh dấu sai từ bản nháp cũ -> cách ly vào legacy để tính lại chính xác.
      if (stepKey === 'read' || stepKey === 'map') {
        return { manual: rawVal, derived: null, legacy: null };
      }
      return { manual: null, derived: null, legacy: rawVal };
    }
    return null;
  }

  function isStepEntryCompleted(entry, stepKey) {
    if (!entry) return false;
    // Các bước bắt buộc hoạt động học thật (analysis/quiz/outline/write/selfReview)
    // chỉ tính hoàn thành từ dấu derived (xác nhận từ bản ghi/học liệu thật)
    if (stepKey && ACTIVITY_GATED_STEPS.includes(stepKey)) {
      return Boolean(entry.derived);
    }
    return Boolean(entry.manual || entry.derived);
  }

  function normalizeWorkProgressMap(rawMap) {
    const out = {};
    if (!rawMap || typeof rawMap !== 'object') return out;
    Object.entries(rawMap).forEach(([wid, stepsObj]) => {
      if (!stepsObj || typeof stepsObj !== 'object') return;
      const cleanRec = {};
      ALL_STEP_KEYS.forEach((k) => {
        const norm = normalizeStepEntry(stepsObj[k], k);
        if (norm) cleanRec[k] = norm;
      });
      if (Object.keys(cleanRec).length) out[String(wid)] = cleanRec;
    });
    return out;
  }

  function normalizeJourneyRecord(raw, wid, ownerScope) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const now = new Date().toISOString();
    const readSrc = src.reading && typeof src.reading === 'object' ? src.reading : {};
    const mapSrc = src.mapExploration && typeof src.mapExploration === 'object' ? src.mapExploration : {};
    const quizSrc = src.quizSummary && typeof src.quizSummary === 'object' ? src.quizSummary : null;
    const uniqArr = (arr) => (Array.isArray(arr) ? Array.from(new Set(arr.map((x) => String(x)).filter(Boolean))) : []);
    return {
      studentId: String(src.studentId || ownerScope || ''),
      workId: Number(wid),
      schemaVersion: PROGRESS_SCHEMA_VERSION,
      currentStep: ALL_STEP_KEYS.includes(src.currentStep) ? src.currentStep : 'read',
      createdAt: typeof src.createdAt === 'string' && src.createdAt ? src.createdAt : now,
      updatedAt: typeof src.updatedAt === 'string' && src.updatedAt ? src.updatedAt : now,
      reading: {
        startedAt: typeof readSrc.startedAt === 'string' ? readSrc.startedAt : null,
        scrollPct: Math.max(0, Math.min(100, Number(readSrc.scrollPct) || 0)),
        scrollTop: Math.max(0, Number(readSrc.scrollTop) || 0),
        completedAt: typeof readSrc.completedAt === 'string' ? readSrc.completedAt : null,
      },
      mapExploration: {
        characters: uniqArr(mapSrc.characters),
        events: uniqArr(mapSrc.events),
        relations: uniqArr(mapSrc.relations),
        lastInteractionAt: typeof mapSrc.lastInteractionAt === 'string' ? mapSrc.lastInteractionAt : null,
        confirmedAt: typeof mapSrc.confirmedAt === 'string' ? mapSrc.confirmedAt : null,
      },
      quizSummary: quizSrc
        ? {
            attemptId: quizSrc.attemptId || null,
            score: Number(quizSrc.score) || 0,
            total: Number(quizSrc.total) || 0,
            pct: Math.max(0, Math.min(100, Number(quizSrc.pct) || 0)),
            masteryLevel: typeof quizSrc.masteryLevel === 'string' ? quizSrc.masteryLevel : '',
            weakCategories: Array.isArray(quizSrc.weakCategories) ? quizSrc.weakCategories.slice(0, 7) : [],
            categoryBreakdown: quizSrc.categoryBreakdown && typeof quizSrc.categoryBreakdown === 'object' ? { ...quizSrc.categoryBreakdown } : {},
            completedAt: typeof quizSrc.completedAt === 'string' ? quizSrc.completedAt : null,
          }
        : null,
      outlineState: ['not_started', 'in_progress', 'completed'].includes(src.outlineState) ? src.outlineState : 'not_started',
      latestOutlineId: src.latestOutlineId || null,
      latestOutlineTitle: typeof src.latestOutlineTitle === 'string' ? src.latestOutlineTitle : '',
      writeState: ['not_started', 'in_progress', 'completed', 'needs_review'].includes(src.writeState) ? src.writeState : 'not_started',
      latestSubmissionId: src.latestSubmissionId || null,
      latestSubmissionStatus: typeof src.latestSubmissionStatus === 'string' ? src.latestSubmissionStatus : '',
      latestSubmissionScore: typeof src.latestSubmissionScore === 'number' ? src.latestSubmissionScore : null,
      latestTaskId: src.latestTaskId || null,
      selfReviewId: typeof src.selfReviewId === 'string' ? src.selfReviewId : null,
    };
  }

  function normalizeArtifactRecord(raw, ownerScope) {
    if (!raw || typeof raw !== 'object') return null;
    const wid = Number(raw.workId);
    if (!wid) return null;
    const now = new Date().toISOString();
    const id =
      typeof raw.artifactId === 'string' && raw.artifactId.trim()
        ? raw.artifactId.trim()
        : `art_${String(raw.artifactType || 'note')}_${wid}_${Date.now()}`;
    return {
      artifactId: id,
      studentId: String(raw.studentId || ownerScope || ''),
      workId: wid,
      stepKey: ALL_STEP_KEYS.includes(raw.stepKey) ? raw.stepKey : 'analysis',
      artifactType: String(raw.artifactType || 'analysis_worksheet'),
      category: typeof raw.category === 'string' ? raw.category : '',
      title: typeof raw.title === 'string' ? raw.title : '',
      content: typeof raw.content === 'string' ? raw.content : '',
      data: raw.data && typeof raw.data === 'object' ? { ...raw.data } : {},
      referenceId: raw.referenceId !== undefined ? raw.referenceId : null,
      createdAt: typeof raw.createdAt === 'string' && raw.createdAt ? raw.createdAt : now,
      updatedAt: typeof raw.updatedAt === 'string' && raw.updatedAt ? raw.updatedAt : now,
    };
  }

  function normalizeStateObject(parsed) {
    const ownerScope = typeof parsed.ownerScope === 'string' ? parsed.ownerScope : '';
    const workProgress = normalizeWorkProgressMap(parsed.workProgress);
    const journeys = {};
    if (parsed.journeys && typeof parsed.journeys === 'object') {
      Object.entries(parsed.journeys).forEach(([wid, rec]) => {
        if (Number(wid) > 0) journeys[String(wid)] = normalizeJourneyRecord(rec, wid, ownerScope);
      });
    }
    const artifacts = [];
    const seenArt = new Set();
    if (Array.isArray(parsed.artifacts)) {
      parsed.artifacts.forEach((raw) => {
        const norm = normalizeArtifactRecord(raw, ownerScope);
        if (norm && !seenArt.has(norm.artifactId)) {
          seenArt.add(norm.artifactId);
          artifacts.push(norm);
        }
      });
    }

    // Đảm bảo tương thích ngược từ v2 -> v3: bảo toàn tiến độ hợp lệ sẵn có cho 5 bước cũ,
    // KHÔNG tự đánh dấu hoàn thành cho 2 bước mới (analysis, selfReview).
    Object.entries(workProgress).forEach(([wid, stepsObj]) => {
      if (!journeys[wid]) journeys[wid] = normalizeJourneyRecord({}, wid, ownerScope);
      if (stepsObj.read && stepsObj.read.manual && !journeys[wid].reading.completedAt) {
        journeys[wid].reading.completedAt = stepsObj.read.manual;
      }
      if (stepsObj.map && stepsObj.map.manual && !journeys[wid].mapExploration.confirmedAt) {
        journeys[wid].mapExploration.confirmedAt = stepsObj.map.manual;
      }
    });

    return {
      schemaVersion: PROGRESS_SCHEMA_VERSION,
      ownerScope,
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      masteredCards: Array.isArray(parsed.masteredCards) ? Array.from(new Set(parsed.masteredCards)) : [],
      completedDrills: Array.isArray(parsed.completedDrills) ? Array.from(new Set(parsed.completedDrills)) : [],
      drillAnswers: parsed.drillAnswers && typeof parsed.drillAnswers === 'object' ? { ...parsed.drillAnswers } : {},
      streakDays: Math.max(0, Number(parsed.streakDays) || 0),
      lastStudyDate: parsed.lastStudyDate
        ? window.VF && window.VF.extractDateKey
          ? window.VF.extractDateKey(parsed.lastStudyDate)
          : String(parsed.lastStudyDate).slice(0, 10)
        : '',
      workProgress,
      journeys,
      artifacts,
      lastActivity: parsed.lastActivity && typeof parsed.lastActivity === 'object' ? { ...parsed.lastActivity } : null,
      migrationMeta: parsed.migrationMeta && typeof parsed.migrationMeta === 'object' ? { ...parsed.migrationMeta } : {},
    };
  }

  function emptyState(scopeKey = getUserScopeKey()) {
    return {
      schemaVersion: PROGRESS_SCHEMA_VERSION,
      ownerScope: scopeKey,
      bookmarks: [],
      masteredCards: [],
      completedDrills: [],
      drillAnswers: {},
      streakDays: 0,
      lastStudyDate: '',
      workProgress: {},
      journeys: {},
      artifacts: [],
      lastActivity: null,
      migrationMeta: {},
    };
  }

  /** Kiểm tra dữ liệu Sổ tay cũ (vanflow_study_notebook_v1) mà KHÔNG tự ý xóa hay gán nhầm chủ sở hữu */
  function inspectLegacyNotebook() {
    let raw = null;
    try {
      raw = localStorage.getItem(LEGACY_NOTEBOOK_KEY);
    } catch (_) {
      return { exists: false, corrupted: false, knownOwnerScope: null };
    }
    if (!raw) return { exists: false, corrupted: false, knownOwnerScope: null };
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') {
        return { exists: true, corrupted: true, knownOwnerScope: null };
      }
      const knownOwnerScope =
        typeof parsed.ownerScope === 'string' && parsed.ownerScope.trim()
          ? parsed.ownerScope.trim()
          : parsed.ownerId !== undefined && parsed.ownerId !== null && String(parsed.ownerId).trim() !== ''
            ? `u_${String(parsed.ownerId).trim()}`
            : null;
      return {
        exists: true,
        corrupted: false,
        knownOwnerScope,
        bookmarksCount: Array.isArray(parsed.bookmarks) ? parsed.bookmarks.length : 0,
        masteredCount: Array.isArray(parsed.masteredCards) ? parsed.masteredCards.length : 0,
        drillsCount: Array.isArray(parsed.completedDrills) ? parsed.completedDrills.length : 0,
        worksCount: parsed.workProgress && typeof parsed.workProgress === 'object' ? Object.keys(parsed.workProgress).length : 0,
        parsed,
      };
    } catch (_) {
      return { exists: true, corrupted: true, knownOwnerScope: null };
    }
  }

  function mergeNotebookStates(baseState, incomingState, targetScope) {
    const base = normalizeStateObject(baseState || {});
    const inc = normalizeStateObject(incomingState || {});
    const merged = normalizeStateObject(base);
    merged.ownerScope = targetScope;

    // Gộp bookmarks không trùng id
    const seenBm = new Set(merged.bookmarks.map((b) => b && b.id));
    inc.bookmarks.forEach((b) => {
      if (b && b.id && !seenBm.has(b.id)) {
        seenBm.add(b.id);
        merged.bookmarks.push(b);
      }
    });

    merged.masteredCards = Array.from(new Set([...merged.masteredCards, ...inc.masteredCards]));
    merged.completedDrills = Array.from(new Set([...merged.completedDrills, ...inc.completedDrills]));
    merged.drillAnswers = { ...inc.drillAnswers, ...merged.drillAnswers };

    // Gộp tiến độ 7 bước theo nguồn gốc (bảo toàn mọi dấu manual/derived hợp lệ hiện có)
    Object.entries(inc.workProgress).forEach(([wid, incSteps]) => {
      if (!merged.workProgress[wid]) merged.workProgress[wid] = {};
      Object.entries(incSteps).forEach(([stepKey, incEntry]) => {
        const cur = merged.workProgress[wid][stepKey] || { manual: null, derived: null, legacy: null };
        merged.workProgress[wid][stepKey] = {
          manual: cur.manual || incEntry.manual || null,
          derived: cur.derived || incEntry.derived || null,
          legacy: cur.legacy || incEntry.legacy || null,
        };
      });
    });

    // Gộp dữ liệu hành trình học tập (journeys) theo từng tác phẩm
    Object.entries(inc.journeys || {}).forEach(([wid, incJ]) => {
      const curJ = merged.journeys[wid];
      if (!curJ) {
        merged.journeys[wid] = normalizeJourneyRecord({ ...incJ, studentId: targetScope }, wid, targetScope);
      } else {
        merged.journeys[wid] = normalizeJourneyRecord(
          {
            ...curJ,
            studentId: targetScope,
            reading: {
              startedAt: curJ.reading.startedAt || incJ.reading.startedAt,
              scrollPct: Math.max(curJ.reading.scrollPct || 0, incJ.reading.scrollPct || 0),
              scrollTop: curJ.reading.scrollTop || incJ.reading.scrollTop || 0,
              completedAt: curJ.reading.completedAt || incJ.reading.completedAt,
            },
            mapExploration: {
              characters: Array.from(new Set([...curJ.mapExploration.characters, ...incJ.mapExploration.characters])),
              events: Array.from(new Set([...curJ.mapExploration.events, ...incJ.mapExploration.events])),
              relations: Array.from(new Set([...curJ.mapExploration.relations, ...incJ.mapExploration.relations])),
              lastInteractionAt: curJ.mapExploration.lastInteractionAt || incJ.mapExploration.lastInteractionAt,
              confirmedAt: curJ.mapExploration.confirmedAt || incJ.mapExploration.confirmedAt,
            },
            quizSummary: curJ.quizSummary || incJ.quizSummary,
            selfReviewId: curJ.selfReviewId || incJ.selfReviewId,
          },
          wid,
          targetScope
        );
      }
    });

    // Gộp học liệu (artifacts) không trùng artifactId
    const seenArtIds = new Set((merged.artifacts || []).map((a) => a.artifactId));
    (inc.artifacts || []).forEach((art) => {
      if (art && art.artifactId && !seenArtIds.has(art.artifactId)) {
        seenArtIds.add(art.artifactId);
        merged.artifacts.push({ ...art, studentId: targetScope });
      }
    });

    if (inc.lastStudyDate && (!merged.lastStudyDate || inc.lastStudyDate > merged.lastStudyDate)) {
      merged.lastStudyDate = inc.lastStudyDate;
    }
    merged.streakDays = Math.max(merged.streakDays, inc.streakDays);
    if (!merged.lastActivity && inc.lastActivity) merged.lastActivity = inc.lastActivity;
    return merged;
  }

  function saveState(st, scopeKey = getUserScopeKey(), options = {}) {
    const payload = normalizeStateObject(st || {});
    payload.ownerScope = scopeKey;
    try {
      localStorage.setItem(getNotebookStorageKey(scopeKey), JSON.stringify(payload));
      return { ok: true, error: null };
    } catch (err) {
      if (!options.silent && window.VF && typeof window.VF.toast === 'function') {
        window.VF.toast(
          'Không thể lưu Sổ tay ôn thi vào bộ nhớ trình duyệt (bộ nhớ đầy hoặc bị chặn). Hãy xuất tệp sao lưu JSON để tránh mất dữ liệu.',
          'error'
        );
      }
      return { ok: false, error: err };
    }
  }

  /**
   * Nhập/di chuyển dữ liệu Sổ tay cũ an toàn & lũy đẳng (idempotent):
   * - Giữ nguyên bản gốc cho tới khi ghi vào khóa đích thành công (saveRes.ok === true).
   * - Không tự động gán dữ liệu cũ chưa rõ chủ sở hữu cho phiên Khách (guest).
   */
  function importLegacyNotebook(targetScope = getUserScopeKey(), options = {}) {
    const scope = String(targetScope || getUserScopeKey());
    if (scope === 'guest' && !options.allowGuest) {
      return {
        ok: false,
        reason: 'guest_blocked',
        message: 'Phiên Khách không tự nhận dữ liệu Sổ tay chưa rõ chủ sở hữu. Hãy đăng nhập vào đúng tài khoản để nhập.',
      };
    }

    const info = inspectLegacyNotebook();
    if (!info.exists) {
      return { ok: false, reason: 'not_found', message: 'Không có dữ liệu Sổ tay phiên bản cũ cần nhập.' };
    }
    if (info.corrupted) {
      return { ok: false, reason: 'corrupted', message: 'Dữ liệu Sổ tay cũ bị hỏng định dạng JSON nên không thể tự nhập.' };
    }
    if (options.requireKnownOwner && info.knownOwnerScope !== scope) {
      return { ok: false, reason: 'unknown_owner', message: 'Dữ liệu cũ chưa xác định đúng chủ sở hữu.' };
    }

    const currentRaw = (() => {
      try {
        const r = localStorage.getItem(getNotebookStorageKey(scope));
        return r ? JSON.parse(r) : null;
      } catch (_) {
        return null;
      }
    })();

    const merged = mergeNotebookStates(currentRaw || emptyState(scope), info.parsed, scope);
    merged.migrationMeta = {
      ...(merged.migrationMeta || {}),
      legacyV1ImportedAt: new Date().toISOString(),
      legacyV1MigrationVersion: PROGRESS_SCHEMA_VERSION,
    };

    // Ghi dữ liệu đã gộp TRƯỚC; CHỈ xóa bản gốc khi ghi thành công 100% (chống mất dữ liệu nếu bị gián đoạn)
    const writeRes = saveState(merged, scope, { silent: Boolean(options.silent) });
    if (!writeRes.ok) {
      return {
        ok: false,
        reason: 'save_failed',
        error: writeRes.error,
        message: 'Không thể lưu dữ liệu sau khi gộp — bản dữ liệu cũ vẫn được giữ nguyên vẹn.',
      };
    }

    if (options.removeLegacy !== false) {
      try {
        localStorage.removeItem(LEGACY_NOTEBOOK_KEY);
      } catch (_) {}
    }

    return {
      ok: true,
      reason: 'imported',
      stats: {
        bookmarks: info.bookmarksCount,
        masteredCards: info.masteredCount,
        completedDrills: info.drillsCount,
        works: info.worksCount,
      },
      message: 'Đã nhập an toàn dữ liệu Sổ tay cũ vào tài khoản hiện tại!',
    };
  }

  function dismissLegacyNotebook() {
    try {
      localStorage.removeItem(LEGACY_NOTEBOOK_KEY);
      return true;
    } catch (_) {
      return false;
    }
  }

  /** Chỉ tự động di chuyển khi dữ liệu cũ có gắn đúng ownerScope khớp tài khoản đã đăng nhập (KHÔNG bao giờ tự gán cho guest) */
  function autoMigrateKnownOwnerLegacy(scopeKey) {
    if (!scopeKey || scopeKey === 'guest') return;
    const info = inspectLegacyNotebook();
    if (info.exists && !info.corrupted && info.knownOwnerScope === scopeKey) {
      importLegacyNotebook(scopeKey, { requireKnownOwner: true, removeLegacy: true, silent: true });
    }
  }

  function hasCorruptedBackup(scopeKey = getUserScopeKey()) {
    try {
      return Boolean(localStorage.getItem(getCorruptedBackupKey(scopeKey)));
    } catch (_) {
      return false;
    }
  }

  function getCorruptedBackupRaw(scopeKey = getUserScopeKey()) {
    try {
      return localStorage.getItem(getCorruptedBackupKey(scopeKey)) || '';
    } catch (_) {
      return '';
    }
  }

  function clearCorruptedBackup(scopeKey = getUserScopeKey()) {
    try {
      localStorage.removeItem(getCorruptedBackupKey(scopeKey));
    } catch (_) {}
  }

  function loadState(scopeKey = getUserScopeKey()) {
    autoMigrateKnownOwnerLegacy(scopeKey);
    const storageKey = getNotebookStorageKey(scopeKey);
    let raw = null;
    try {
      raw = localStorage.getItem(storageKey);
    } catch (_) {
      return emptyState(scopeKey);
    }
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          const needsSchemaUpgrade = Number(parsed.schemaVersion || 0) < PROGRESS_SCHEMA_VERSION;
          const normalized = normalizeStateObject(parsed);
          normalized.ownerScope = scopeKey;
          if (needsSchemaUpgrade) {
            saveState(normalized, scopeKey, { silent: true });
          }
          return normalized;
        }
      } catch (_) {
        // Bảo toàn nguyên văn chuỗi JSON lỗi sang khóa dự phòng thay vì lặng lẽ xóa mất dữ liệu người dùng
        try {
          if (!localStorage.getItem(getCorruptedBackupKey(scopeKey))) {
            localStorage.setItem(getCorruptedBackupKey(scopeKey), raw);
          }
        } catch (_) {}
      }
    }
    return emptyState(scopeKey);
  }

  /** Xuất Sổ tay học tập dạng JSON chuẩn để sao lưu/chuyển thiết bị */
  function exportNotebookJson(scopeKey = getUserScopeKey()) {
    const st = loadState(scopeKey);
    return JSON.stringify(
      {
        format: 'vanflow-study-notebook',
        schemaVersion: PROGRESS_SCHEMA_VERSION,
        exportedAt: new Date().toISOString(),
        ownerScope: scopeKey,
        data: st,
      },
      null,
      2
    );
  }

  function downloadNotebookJson(scopeKey = getUserScopeKey()) {
    try {
      const json = exportNotebookJson(scopeKey);
      const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `vanflow-sotay-${scopeKey}-${getLocalDateKeyFallback()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      if (window.VF) window.VF.toast('Đã xuất tệp sao lưu Sổ tay học tập (.json)!', 'success');
      return { ok: true };
    } catch (err) {
      if (window.VF) window.VF.toast('Không thể xuất tệp Sổ tay trên trình duyệt này.', 'error');
      return { ok: false, error: err };
    }
  }

  /** Nhập Sổ tay từ tệp JSON sao lưu (kiểm tra cấu trúc hợp lệ, gộp an toàn) */
  function importNotebookJson(jsonString, options = {}) {
    const scope = options.scopeKey || getUserScopeKey();
    const merge = options.merge !== false;
    let parsed = null;
    try {
      parsed = JSON.parse(String(jsonString || ''));
    } catch (_) {
      return { ok: false, message: 'Tệp không đúng định dạng JSON hợp lệ.' };
    }
    const payload =
      parsed && parsed.format === 'vanflow-study-notebook' && parsed.data && typeof parsed.data === 'object'
        ? parsed.data
        : parsed && typeof parsed === 'object' && (Array.isArray(parsed.bookmarks) || Array.isArray(parsed.masteredCards) || (parsed.workProgress && typeof parsed.workProgress === 'object'))
          ? parsed
          : null;

    if (!payload) {
      return { ok: false, message: 'Tệp JSON không phải dữ liệu Sổ tay VănFlow hợp lệ.' };
    }

    const nextState = merge ? mergeNotebookStates(loadState(scope), payload, scope) : normalizeStateObject(payload);
    nextState.ownerScope = scope;
    const res = saveState(nextState, scope, { silent: Boolean(options.silent) });
    if (!res.ok) {
      return { ok: false, message: 'Không thể lưu dữ liệu Sổ tay vừa nhập vào trình duyệt.' };
    }
    return {
      ok: true,
      message: `Đã nhập thành công ${nextState.bookmarks.length} ghi chú và ${nextState.masteredCards.length} thẻ ghi nhớ!`,
      stats: {
        bookmarks: nextState.bookmarks.length,
        masteredCards: nextState.masteredCards.length,
        completedDrills: nextState.completedDrills.length,
      },
    };
  }

  /** Cập nhật chuỗi ngày ôn tập theo đúng ngày lịch địa phương (không dùng UTC toISOString) */
  function touchStreak(nowDate = new Date()) {
    const scopeKey = getUserScopeKey();
    const st = loadState(scopeKey);
    const today = getLocalDateKeyFallback(nowDate);
    if (!today) return st;

    if (st.lastStudyDate === today) {
      if (st.streakDays < 1) {
        st.streakDays = 1;
        saveState(st, scopeKey);
      }
      return st;
    }

    if (st.lastStudyDate) {
      const diffDays = diffCalendarDaysFallback(st.lastStudyDate, today);
      if (diffDays === 1) {
        st.streakDays = Math.max(1, st.streakDays) + 1;
      } else if (diffDays !== null && diffDays > 1) {
        st.streakDays = 1;
      } else if (diffDays !== null && diffDays < 0) {
        return st;
      } else {
        st.streakDays = Math.max(1, st.streakDays);
      }
    } else {
      st.streakDays = 1;
    }
    st.lastStudyDate = today;
    saveState(st, scopeKey);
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
    if (window.VF && typeof window.VF.copyToClipboard === 'function') {
      return window.VF.copyToClipboard(text, { successMessage: label || 'Đã sao chép vào bộ nhớ tạm!' });
    }
    return Promise.resolve({ ok: false, method: 'unavailable', error: new Error('VF.copyToClipboard unavailable') });
  }

  /* ------------------------------------------------------------------------
     1. CLOSE READING — ĐỌC PHÂN TÍCH SÂU KIỂU GENIUS + LITCHARTS
     ------------------------------------------------------------------------ */
  // Chỉ hiện thao tác cho vùng chọn nằm trọn trong văn bản đang đọc.
  function bindQuoteSelection(reader, tray, onSave) {
    let text = '';
    let frame = 0;
    const hide = () => { tray.hidden = true; text = ''; };
    function positionTray() {
      frame = 0;
      const selection = window.getSelection();
      if (!reader.isConnected || !reader.offsetWidth || !selection?.rangeCount || selection.isCollapsed
        || !reader.contains(selection.anchorNode) || !reader.contains(selection.focusNode)) {
        if (!tray.contains(document.activeElement)) hide();
        return;
      }
      const value = selection.toString().trim();
      if (value.length < 6) return hide();
      const box = selection.getRangeAt(0).getBoundingClientRect();
      if (box.bottom < 0 || box.top > innerHeight) return hide();
      text = value;
      tray.hidden = false;
      const x = Math.max(10, Math.min(innerWidth - tray.offsetWidth - 10, box.left + (box.width - tray.offsetWidth) / 2));
      const y = box.bottom + 12 + tray.offsetHeight < innerHeight - 10
        ? box.bottom + 12 : Math.max(66, box.top - tray.offsetHeight - 12);
      tray.style.left = Math.round(x) + 'px';
      tray.style.top = Math.round(y) + 'px';
    }
    function queuePosition() {
      if (!frame) frame = requestAnimationFrame(positionTray);
    }
    function escape(e) { if (e.key === 'Escape') hide(); }
    tray.addEventListener('mousedown', e => e.preventDefault());
    tray.addEventListener('click', e => {
      const btn = e.target.closest('button');
      if (!btn) return;
      if (btn.dataset.quoteAction === 'close') return hide();
      if (text && onSave(text, btn.dataset.quoteAction === 'analysis')) {
        window.getSelection()?.removeAllRanges();
        hide();
      }
    });
    document.addEventListener('selectionchange', queuePosition);
    document.addEventListener('keydown', escape);
    window.addEventListener('resize', queuePosition);
    window.addEventListener('scroll', hide, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('selectionchange', queuePosition);
      document.removeEventListener('keydown', escape);
      window.removeEventListener('resize', queuePosition);
      window.removeEventListener('scroll', hide);
    };
  }

  function renderCloseReading(hostEl, work, options = {}) {
    if (!hostEl || !work) return;
    const tk = getTK();
    const notes = (tk.CLOSE_READING && tk.CLOSE_READING[Number(work.id)]) || [];
    const themes = tk.THEME_STYLES || {};
    const onProgressChange = typeof options.onProgressChange === 'function' ? options.onProgressChange : null;
    const onNextStage = typeof options.onNextStage === 'function' ? options.onNextStage : null;
    const isStudent = Boolean(options.isStudent);

    let activeTheme = 'all';
    let selectedNoteId = notes.length ? notes[0].id : null;
    let closeModeOn = true;

    if (typeof hostEl._vfReadCleanup === 'function') {
      hostEl._vfReadCleanup();
      hostEl._vfReadCleanup = null;
    }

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
      const unsavedNote = hostEl.querySelector('#vfPersonalNoteInput')?.value || '';
      const unsavedQuote = hostEl.querySelector('#vfQuoteSaveInput')?.value || '';
      const presentThemes = Array.from(new Set(notes.map((n) => n.themeKey)));
      const currentNote = notes.find((n) => n.id === selectedNoteId) || notes[0] || null;
      const saved = currentNote ? isBookmarked(currentNote.id) : false;

      const fullRawText =
        !work.isCustomContent && window.VANFLOW_FULL_TEXTS && window.VANFLOW_FULL_TEXTS[String(work.id)]
          ? window.VANFLOW_FULL_TEXTS[String(work.id)]
          : (work.content || '');
      const totalWords = fullRawText.trim() ? fullRawText.trim().split(/\s+/).length : 0;
      const readMins = Math.max(1, Math.round(totalWords / 210));

      const stNow = loadState();
      const personalNotes = stNow.bookmarks.filter((b) => b.id && b.id.startsWith(`pnote-${work.id}-`));
      const savedQuotes = getWorkArtifacts(work.id, { artifactType: 'quotation' });
      const prog = getWorkProgress(work.id);
      const isReadDone = Boolean(prog.record.read);
      const readPct = Math.max(0, Math.min(100, (prog.journey && prog.journey.reading && prog.journey.reading.scrollPct) || 0));
      const savedScrollTop = (prog.journey && prog.journey.reading && prog.journey.reading.scrollTop) || 0;

      hostEl.innerHTML = `
        <div id="vfCrReadingToolbar"></div>
        <div id="vfQuoteTray" class="vf-quote-tray" role="group" aria-label="Trích dẫn đã chọn" hidden>
          <button type="button" class="btn btn--primary btn--sm" data-quote-action="save">Lưu trích dẫn</button>
          ${onNextStage ? '<button type="button" class="btn btn--sm" data-quote-action="analysis">Lưu và phân tích</button>' : ''}
          <button type="button" class="btn btn--sm" data-quote-action="close" aria-label="Đóng thao tác trích dẫn">×</button>
        </div>

        <div class="vf-read-meta-strip zen-hide">
          <div class="flex-between" style="flex-wrap:wrap; gap:8px;">
            <div class="text-sm text-muted">
              ${
                totalWords > 0
                  ? `Văn bản theo SGK · <strong>${totalWords.toLocaleString('vi-VN')} từ</strong> · Ước tính đọc ~${readMins} phút`
                  : 'Toàn văn tác phẩm Ngữ văn THPT'
              }
              ${work.era ? ` · Bối cảnh: <strong>${esc(work.era)}</strong>` : ''}
            </div>
            <div class="flex-gap">
              <span class="badge ${isReadDone ? 'badge--success' : 'badge--primary'}" id="vfReadProgressBadge">
                ${isReadDone ? '✓ Đã hoàn thành đọc' : `Tiến độ đọc: ${readPct}%`}
              </span>
              ${
                savedScrollTop > 180
                  ? '<button type="button" class="btn btn--sm" id="vfBtnRestoreScroll">↻ Tiếp tục vị trí đọc cũ</button>'
                  : ''
              }
            </div>
          </div>
          <div class="bar-track mt-1" style="height:5px;" role="progressbar" aria-label="Tiến độ cuộn đọc tác phẩm" aria-valuenow="${isReadDone ? 100 : readPct}" aria-valuemin="0" aria-valuemax="100">
            <div class="bar-fill" id="vfReadProgressFill" style="width:${isReadDone ? 100 : readPct}%; background:${isReadDone ? 'var(--color-success)' : 'var(--color-primary)'};"></div>
          </div>
        </div>

        <details class="vf-read-guide zen-hide" ${window.matchMedia('(max-width: 768px)').matches ? '' : 'open'}>
          <summary class="vf-read-guide__summary">
            <span>${window.VF ? window.VF.icon('bulb') : ''} <strong>Gợi ý định hướng khi đọc tác phẩm</strong> (giúp thu thập học liệu cho Bước 3 Phân tích)</span>
            <span class="text-sm text-muted">Thu gọn / Mở</span>
          </summary>
          <ul class="vf-read-guide__list">
            <li>Chú ý <strong>nhân vật chính</strong>, ngoại hình, hành động và những biến chuyển tâm lý quan trọng.</li>
            <li>Theo dõi các <strong>sự kiện then chốt</strong>, xung đột và bước ngoặt tạo nên mạch truyện/mạch cảm xúc.</li>
            <li>Nhận diện các <strong>hình ảnh lặp lại, biểu tượng</strong> và chi tiết nghệ thuật đắt giá.</li>
            <li>Quan sát <strong>người kể chuyện, ngôi kể và điểm nhìn</strong> trần thuật (hoặc giọng điệu trữ tình).</li>
            <li>Ghi chép lại những <strong>trích dẫn tiêu biểu</strong> bên dưới để tái sử dụng khi phân tích và lập dàn ý.</li>
          </ul>
        </details>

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
          <article class="work-reader" tabindex="-1" id="vfWorkReaderBody" aria-label="Nội dung tác phẩm ${esc(work.title)}">${buildAnnotatedHtml(fullRawText)}</article>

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
                  ${window.VF ? window.VF.icon('pen') : ''} Câu bình mẫu tham khảo:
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

        <section class="card card--heritage vf-stage-confirm-bar zen-hide" aria-label="Xác nhận hoàn thành Bước 1 Đọc tác phẩm">
          <div class="flex-between" style="flex-wrap:wrap; gap:12px;">
            <div>
              <div class="flex-gap mb-1">
                <span class="badge ${isReadDone ? 'badge--success' : 'badge--primary'}">Bước 1 / 7 · Đọc tác phẩm</span>
                <span class="text-sm text-muted">${isReadDone ? 'Bạn đã xác nhận đọc xong văn bản này.' : 'Việc mở trang chỉ ghi nhận đang đọc — hãy xác nhận khi bạn đã đọc xong.'}</span>
              </div>
              <strong style="font-size:1.02rem; color:var(--text-heading);">
                ${isReadDone ? 'Hoàn thành Bước 1! Sẵn sàng khám phá tuyến nhân vật trên Bản đồ SVG.' : 'Đã đọc xong tác phẩm và ghi chú những chi tiết quan trọng?'}
              </strong>
            </div>
            <div class="flex-gap">
              <button
                type="button"
                id="vfBtnConfirmRead"
                class="btn ${isReadDone ? 'btn--secondary' : 'btn--primary'}"
                aria-pressed="${isReadDone}"
              >
                ${window.VF ? window.VF.icon('check') : '✓'}
                ${isReadDone ? 'Đã hoàn thành đọc (Bỏ xác nhận)' : 'Xác nhận đã đọc xong tác phẩm'}
              </button>
              ${
                onNextStage
                  ? `<button type="button" id="vfBtnNextToMap" class="btn btn--sm">Bước 2: Khám phá bản đồ →</button>`
                  : `<a class="btn btn--sm" href="${getStepUrl(work.id, 'map', isStudent)}">Bước 2: Khám phá bản đồ →</a>`
              }
            </div>
          </div>
        </section>

        <div class="grid-2 mt-3 zen-hide">
          <section class="vf-personal-notes" style="margin:0;" aria-labelledby="vfPersonalNotesHeading">
            <div class="mb-2">
              <h3 id="vfPersonalNotesHeading" class="card__title" style="font-size:1rem;">${window.VF ? window.VF.icon('bookmark') : ''} Ghi chú cá nhân cho “${esc(work.title)}” (${personalNotes.length})</h3>
              <p class="text-sm text-muted" style="margin:2px 0 0;">Tự đồng bộ sang Bước 3 (Phân tích), Bước 5 (Lập dàn ý) và Sổ tay ôn thi.</p>
            </div>
            <form id="vfPersonalNoteForm" class="flex-gap mb-2" style="align-items:stretch;" novalidate>
              <label class="sr-only" for="vfPersonalNoteInput">Nhập ghi chú cá nhân cho tác phẩm</label>
              <input id="vfPersonalNoteInput" class="form-control" type="text" placeholder="VD: Chú ý điệp ngữ và hình ảnh ánh sáng trong đoạn kết..." style="flex:1; min-width:180px;" required>
              <button type="submit" class="btn btn--primary btn--sm">+ Lưu ghi chú</button>
            </form>
            ${
              personalNotes.length
                ? `
              <div style="display:grid; gap:8px;">
                ${personalNotes
                  .map(
                    (n) => `
                  <div class="outline-item flex-between" style="margin:0; padding:9px 12px;">
                    <div class="text-sm" style="flex:1; min-width:0; color:var(--text-heading);">${esc(n.content)}</div>
                    <div class="flex-gap">
                      <button type="button" class="btn btn--sm" data-pnote-copy="${esc(n.content)}">Chép</button>
                      <button type="button" class="btn btn--danger btn--sm" data-pnote-del="${esc(n.id)}">Xóa</button>
                    </div>
                  </div>
                `
                  )
                  .join('')}
              </div>
            `
                : '<p class="text-sm text-muted" style="margin:0;">Chưa có ghi chú cá nhân nào cho tác phẩm này.</p>'
            }
          </section>

          <section class="vf-personal-notes" style="margin:0;" aria-labelledby="vfSavedQuotesHeading">
            <div class="mb-2">
              <h3 id="vfSavedQuotesHeading" class="card__title" style="font-size:1rem;">${window.VF ? window.VF.icon('scroll') : ''} Trích dẫn &amp; Chi tiết đắt giá đã chọn (${savedQuotes.length})</h3>
              <p class="text-sm text-muted" style="margin:2px 0 0;">Lưu lại câu văn/câu thơ tiêu biểu để mang trực tiếp sang bước Phân tích &amp; Dàn ý.</p>
            </div>
            <form id="vfQuoteSaveForm" class="flex-gap mb-2" style="align-items:stretch;" novalidate>
              <label class="sr-only" for="vfQuoteSaveInput">Nhập trích dẫn quan trọng từ tác phẩm</label>
              <input id="vfQuoteSaveInput" class="form-control" type="text" placeholder="Dán câu văn / câu thơ đắt giá từ văn bản..." style="flex:1; min-width:180px;" required>
              <button type="submit" class="btn btn--secondary btn--sm">+ Lưu trích dẫn</button>
            </form>
            ${
              savedQuotes.length
                ? `
              <div style="display:grid; gap:8px;">
                ${savedQuotes
                  .map(
                    (q) => `
                  <div class="outline-item flex-between" style="margin:0; padding:9px 12px;">
                    <div class="text-sm" style="flex:1; min-width:0; font-style:italic; color:var(--text-heading);">“${esc(q.content)}”</div>
                    <div class="flex-gap">
                      <button type="button" class="btn btn--sm" data-pnote-copy="${esc(q.content)}">Chép</button>
                      <button type="button" class="btn btn--danger btn--sm" data-quote-del="${esc(q.artifactId)}">Xóa</button>
                    </div>
                  </div>
                `
                  )
                  .join('')}
              </div>
            `
                : '<p class="text-sm text-muted" style="margin:0;">Chưa lưu trích dẫn nào. Bạn có thể bôi đen/dán câu văn hay vào ô trên.</p>'
            }
          </section>
        </div>
      `;

      window.VF.reading.mountReadingToolbar(hostEl.querySelector('#vfCrReadingToolbar'));

      // Dùng Range để tìm đầu đoạn mà không sửa văn bản hay phá chú giải.
      const reader = hostEl.querySelector('#vfWorkReaderBody');
      let positionLabel = null;
      if (totalWords >= 450) {
        const bar = document.createElement('div');
        bar.className = 'vf-reading-index';
        const select = document.createElement('select');
        select.setAttribute('aria-label', 'Mục lục theo đoạn văn');
        select.className = 'form-control';
        select.add(new Option('Mục lục theo đoạn', ''));
        const source = reader.textContent;
        let after = 0, paragraph = 0;
        for (const line of source.matchAll(/[^\n]+/g)) {
          const title = line[0].trim();
          if (!title) continue;
          paragraph++;
          if (line.index < after || source.length - line.index < 260) continue;
          const label = title.length > 45 ? title.slice(0, 44) + '…' : title;
          select.add(new Option('Đoạn ' + paragraph + ' · ' + label, String(line.index)));
          after = line.index + Math.max(800, Math.floor(source.length / 16));
        }
        positionLabel = document.createElement('span');
        positionLabel.textContent = 'Vị trí 0%';
        bar.append(select, positionLabel);
        if (select.options.length > 2) reader.parentElement.before(bar);
        select.addEventListener('change', () => {
          if (!select.value) return;
          let offset = Number(select.value);
          select.selectedIndex = 0;
          const walk = document.createTreeWalker(reader, NodeFilter.SHOW_TEXT);
          while (walk.nextNode()) {
            const node = walk.currentNode;
            if (offset >= node.length) { offset -= node.length; continue; }
            const range = document.createRange();
            range.setStart(node, offset);
            range.setEnd(node, offset + 1);
            const head = document.querySelector('.topbar, .guest-header');
            const inset = (head?.offsetHeight || 0) + bar.offsetHeight + 28;
            const top = window.scrollY + range.getBoundingClientRect().top - inset;
            window.scrollTo({ top, behavior:'instant' });
            break;
          }
        });
      }

      const quoteField = hostEl.querySelector('#vfQuoteSaveInput');
      const noteField = hostEl.querySelector('#vfPersonalNoteInput');
      if (quoteField) quoteField.value = unsavedQuote;
      if (noteField) noteField.value = unsavedNote;
      function saveQuote(text, analyze, fromInput = false) {
        const existing = getWorkArtifacts(work.id, { artifactType: 'quotation' }).some(q => q.content === text);
        if (!existing) {
          const res = saveArtifact({
            workId: work.id, stepKey: 'read', artifactType: 'quotation',
            category: 'evidence', title: `Trích dẫn · ${work.title}`, content: text,
          });
          if (!res.ok) return false;
        }
        if (fromInput && quoteField) quoteField.value = '';
        window.VF.toast(existing ? 'Trích dẫn đã có trong học liệu.' : 'Đã lưu trích dẫn cho ' + work.title + '.', 'success');
        if (onProgressChange) onProgressChange();
        render();
        if (analyze && onNextStage) onNextStage('analysis', text);
        return true;
      }

      // Theo dõi tiến độ cuộn đọc nhẹ nhàng (KHÔNG tự đánh dấu hoàn thành)
      let scrollSaveTimer = null;
      let savePosition = null;
      function flushPosition() {
        clearTimeout(scrollSaveTimer);
        const write = savePosition;
        savePosition = null;
        if (write) write();
      }
      const onScrollTrack = (event) => {
        const readerEl = hostEl.querySelector('#vfWorkReaderBody');
        if (!readerEl || hostEl.offsetParent === null) return;
        const rect = readerEl.getBoundingClientRect();
        const totalSpan = Math.max(1, readerEl.offsetHeight - window.innerHeight * 0.45);
        const passed = Math.max(0, window.innerHeight * 0.55 - rect.top);
        const pct = Math.max(0, Math.min(100, Math.round((passed / totalSpan) * 100)));
        if (positionLabel) positionLabel.textContent = 'Vị trí ' + pct + '%';
        // Không ghi đè mốc đọc bằng cuộn của thanh điều hướng hoặc lúc mở trang.
        if (!event || !passed || rect.bottom < 0) return;
        const fill = hostEl.querySelector('#vfReadProgressFill');
        const badge = hostEl.querySelector('#vfReadProgressBadge');
        if (fill && !isReadDone) {
          fill.parentElement.setAttribute('aria-valuenow', String(pct));
          fill.style.width = `${pct}%`;
        }
        if (badge && !isReadDone) {
          badge.textContent = `Tiến độ đọc: ${pct}%`;
        }
        if (scrollSaveTimer) window.clearTimeout(scrollSaveTimer);
        const y = window.scrollY;
        const scope = getUserScopeKey();
        savePosition = () => {
          if (scope !== getUserScopeKey()) return;
          recordReadingProgress(
            work.id,
            { scrollPct: pct, scrollTop: Math.max(0, Math.round(y)) },
            { title: work.title, author: work.author }
          );
        };
        scrollSaveTimer = window.setTimeout(flushPosition, 550);
      };
      if (typeof hostEl._vfReadCleanup === 'function') hostEl._vfReadCleanup();
      const disposeSelection = bindQuoteSelection(
        hostEl.querySelector('#vfWorkReaderBody'), hostEl.querySelector('#vfQuoteTray'), saveQuote
      );
      if (positionLabel) requestAnimationFrame(() => onScrollTrack());
      window.addEventListener('scroll', onScrollTrack, { passive: true });
      window.addEventListener('pagehide', flushPosition);
      hostEl._vfReadCleanup = () => {
        disposeSelection();
        flushPosition();
        window.removeEventListener('pagehide', flushPosition);
        window.removeEventListener('scroll', onScrollTrack);
        if (scrollSaveTimer) window.clearTimeout(scrollSaveTimer);
      };

      const restoreScrollBtn = hostEl.querySelector('#vfBtnRestoreScroll');
      if (restoreScrollBtn && savedScrollTop > 180) {
        restoreScrollBtn.addEventListener('click', () => {
          const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          window.scrollTo({ top: savedScrollTop, behavior: reduced ? 'auto' : 'smooth' });
        });
      }

      const confirmReadBtn = hostEl.querySelector('#vfBtnConfirmRead');
      if (confirmReadBtn) {
        confirmReadBtn.addEventListener('click', () => {
          const curDone = Boolean(getWorkProgress(work.id).record.read);
          if (curDone) {
            unconfirmReadingComplete(work.id);
            if (window.VF) window.VF.toast('Đã chuyển Bước 1 về trạng thái Đang đọc để bạn đọc lại.', 'info');
          } else {
            const res = confirmReadingComplete(work.id, { title: work.title, author: work.author });
            if (res.ok && window.VF) {
              window.VF.toast('Tuyệt vời! Đã hoàn thành Bước 1 — Đọc tác phẩm!', 'success');
            }
          }
          if (onProgressChange) onProgressChange();
          render();
        });
      }

      const nextMapBtn = hostEl.querySelector('#vfBtnNextToMap');
      if (nextMapBtn && onNextStage) {
        nextMapBtn.addEventListener('click', () => onNextStage('map'));
      }

      const pNoteForm = hostEl.querySelector('#vfPersonalNoteForm');
      if (pNoteForm) {
        pNoteForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const inp = hostEl.querySelector('#vfPersonalNoteInput');
          const txt = inp ? inp.value.trim() : '';
          if (txt.length < 4) {
            if (window.VF) window.VF.toast('Ghi chú cá nhân cần tối thiểu 4 ký tự.', 'error');
            if (inp) inp.focus();
            return;
          }
          const noteId = `pnote-${work.id}-${Date.now()}`;
          const result = saveArtifact({
            artifactId: `art_${noteId}`, workId: work.id, stepKey: 'read',
            artifactType: 'reading_note', category: 'notes',
            title: `Ghi chú đọc · ${work.title}`, content: txt, referenceId: noteId,
          }, {
            bookmark: { id: noteId, kind: `Ghi chú cá nhân · ${work.title}`, title: work.title, content: txt },
          });
          if (!result.ok) return;
          inp.value = '';
          if (window.VF) window.VF.toast('Đã lưu ghi chú cá nhân vào Sổ tay và Hành trình học!', 'success');
          if (onProgressChange) onProgressChange();
          render();
        });
      }

      const quoteForm = hostEl.querySelector('#vfQuoteSaveForm');
      if (quoteForm) {
        quoteForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const inp = hostEl.querySelector('#vfQuoteSaveInput');
          const txt = inp ? inp.value.trim() : '';
          if (txt.length < 6) {
            if (window.VF) window.VF.toast('Trích dẫn cần tối thiểu 6 ký tự.', 'error');
            if (inp) inp.focus();
            return;
          }
          saveQuote(txt, false, true);
        });
      }

      hostEl.querySelectorAll('[data-quote-del]').forEach((b) => {
        b.addEventListener('click', () => {
          if (!deleteArtifact(b.dataset.quoteDel).ok) return;
          if (window.VF) window.VF.toast('Đã gỡ trích dẫn đã lưu.', 'info');
          if (onProgressChange) onProgressChange();
          render();
        });
      });

      hostEl.querySelectorAll('[data-pnote-copy]').forEach((b) => {
        b.addEventListener('click', () => copyText(b.dataset.pnoteCopy, 'Đã chép nội dung!'));
      });
      hostEl.querySelectorAll('[data-pnote-del]').forEach((b) => {
        b.addEventListener('click', async () => {
          const ok = window.VF && typeof window.VF.confirmDialog === 'function'
            ? await window.VF.confirmDialog({
                title: 'Xóa ghi chú cá nhân?',
                message: 'Ghi chú này sẽ bị gỡ khỏi tác phẩm và Sổ tay ôn thi cá nhân.',
                confirmLabel: 'Xóa ghi chú',
                cancelLabel: 'Hủy',
                danger: true,
              })
            : true;
          if (!ok) return;
          if (!deleteArtifact(`art_${b.dataset.pnoteDel}`, { bookmarkId: b.dataset.pnoteDel }).ok) return;
          if (window.VF) window.VF.toast('Đã xóa ghi chú cá nhân.', 'info');
          if (onProgressChange) onProgressChange();
          render();
        });
      });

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
          if (!fromCardPicker && window.getSelection()?.toString().trim()) return;
          selectedNoteId = btn.dataset.crId;
          touchStreak();
          render();
          if (fromCardPicker) {
            const targetMark = hostEl.querySelector(`.work-reader [data-cr-id="${selectedNoteId}"]`);
            if (targetMark && typeof targetMark.scrollIntoView === 'function') {
              targetMark.scrollIntoView({ block: 'center' });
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
          if (added) {
            saveArtifact({
              artifactId: `art_cr_${currentNote.id}`,
              workId: work.id,
              stepKey: 'read',
              artifactType: 'quotation',
              category: 'techniques',
              title: `${currentNote.device} (${work.title})`,
              content: `“${currentNote.phrase}” — ${currentNote.modelSentence}`,
              referenceId: currentNote.id,
            });
          } else {
            deleteArtifact(`art_cr_${currentNote.id}`);
          }
          window.VF.toast(added ? 'Đã lưu câu bình vào Sổ tay & Học liệu phân tích!' : 'Đã gỡ khỏi Sổ tay ôn thi.', added ? 'success' : 'info');
          if (onProgressChange) onProgressChange();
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

    const examCfgInit = getExamConfig();
    const drillDefaultSec = ((examCfgInit.timeAllocation && examCfgInit.timeAllocation.readingMinutes) || 25) * 60;
    let activeTab = 'devices'; // 'devices' | 'quotes' | 'formulas' | 'drills'
    let deviceQuery = '';
    let quoteSub = 'theory'; // 'theory' | 'social'
    let selectedDrillId = drills.length ? drills[0].id : '';
    const openRubrics = new Set();
    let drillAnswersCache = { ...(loadState().drillAnswers || {}) };
    let drillSaveTimer = null;
    let drillRemainingSec = drillDefaultSec;
    let drillDeadlineMs = null;
    let drillTimerRunning = false;
    let drillTimerId = null;

    const onDrillVisChange = () => {
      if (document.visibilityState === 'visible') recalcDrillTimer();
    };
    const onDrillFocus = () => recalcDrillTimer();

    if (typeof hostEl._vfHubCleanup === 'function') {
      hostEl._vfHubCleanup();
    }
    hostEl._vfHubCleanup = () => {
      if (drillTimerId) {
        window.clearInterval(drillTimerId);
        drillTimerId = null;
      }
      if (drillSaveTimer) {
        window.clearTimeout(drillSaveTimer);
        drillSaveTimer = null;
      }
      document.removeEventListener('visibilitychange', onDrillVisChange);
      window.removeEventListener('focus', onDrillFocus);
    };
    document.addEventListener('visibilitychange', onDrillVisChange);
    window.addEventListener('focus', onDrillFocus);

    function formatDrillClock(sec) {
      const s = Math.max(0, Math.floor(sec));
      return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    }

    function persistDrillAnswers() {
      const stNow = loadState();
      stNow.drillAnswers = { ...drillAnswersCache };
      saveState(stNow);
    }

    function stopDrillTimer() {
      drillTimerRunning = false;
      drillDeadlineMs = null;
      if (drillTimerId) {
        window.clearInterval(drillTimerId);
        drillTimerId = null;
      }
    }

    function syncDrillClockUi() {
      const clk = hostEl.querySelector('#hubDrillClock');
      const btn = hostEl.querySelector('#hubDrillTimerToggle');
      const readMins = Math.round(drillDefaultSec / 60);
      if (clk) {
        clk.textContent = formatDrillClock(drillRemainingSec);
        clk.classList.toggle('is-urgent', drillRemainingSec <= 180);
      }
      if (btn) {
        btn.textContent = drillTimerRunning ? '⏸ Tạm dừng' : `▶ Bấm giờ ${readMins} phút`;
      }
    }

    function recalcDrillTimer() {
      if (!drillTimerRunning || drillDeadlineMs === null) return;
      const msLeft = drillDeadlineMs - Date.now();
      drillRemainingSec = Math.max(0, Math.ceil(msLeft / 1000));
      syncDrillClockUi();
      if (msLeft <= 0) {
        stopDrillTimer();
        drillRemainingSec = 0;
        syncDrillClockUi();
        const readMins = Math.round(drillDefaultSec / 60);
        if (window.VF) window.VF.toast(`Hết ${readMins} phút làm phần Đọc hiểu! Hãy mở Barem để tự đối chiếu đáp án.`, 'info');
      }
    }

    function startDrillTimerLoop() {
      if (drillRemainingSec <= 0) drillRemainingSec = drillDefaultSec;
      if (drillTimerId) window.clearInterval(drillTimerId);
      drillTimerRunning = true;
      drillDeadlineMs = Date.now() + drillRemainingSec * 1000;
      syncDrillClockUi();
      drillTimerId = window.setInterval(recalcDrillTimer, 250);
    }

    function pauseDrillTimer() {
      if (drillTimerRunning && drillDeadlineMs !== null) {
        drillRemainingSec = Math.max(0, Math.ceil((drillDeadlineMs - Date.now()) / 1000));
      }
      stopDrillTimer();
      syncDrillClockUi();
    }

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
      const examCfg = getExamConfig();
      const hubPanelId = `${hostEl.id || 'vfToolkit'}-panel`;
      const hubTabIdMap = { devices: 'hubTab-devices', quotes: 'hubTab-quotes', formulas: 'hubTab-formulas', drills: 'hubTab-drills' };

      hostEl.innerHTML = `
        <div class="tabs" role="tablist" aria-label="Bộ công cụ chuyên sâu ôn thi Ngữ văn THPT">
          <button type="button" id="hubTab-devices" class="tab-btn ${activeTab === 'devices' ? 'is-active' : ''}" role="tab" aria-selected="${activeTab === 'devices'}" aria-controls="${esc(hubPanelId)}" tabindex="${activeTab === 'devices' ? '0' : '-1'}" data-hub-tab="devices">
            ${window.VF ? window.VF.icon('book') : ''} Sổ tay 12 Biện pháp tu từ
          </button>
          <button type="button" id="hubTab-quotes" class="tab-btn ${activeTab === 'quotes' ? 'is-active' : ''}" role="tab" aria-selected="${activeTab === 'quotes'}" aria-controls="${esc(hubPanelId)}" tabindex="${activeTab === 'quotes' ? '0' : '-1'}" data-hub-tab="quotes">
            ${window.VF ? window.VF.icon('gem') : ''} Kho Lý luận &amp; Dẫn chứng NLXH (${theories.length + evidences.length})
          </button>
          <button type="button" id="hubTab-formulas" class="tab-btn ${activeTab === 'formulas' ? 'is-active' : ''}" role="tab" aria-selected="${activeTab === 'formulas'}" aria-controls="${esc(hubPanelId)}" tabindex="${activeTab === 'formulas' ? '0' : '-1'}" data-hub-tab="formulas">
            ${window.VF ? window.VF.icon('pen') : ''} Công thức Mở – Kết bài (${formulas.length})
          </button>
          <button type="button" id="hubTab-drills" class="tab-btn ${activeTab === 'drills' ? 'is-active' : ''}" role="tab" aria-selected="${activeTab === 'drills'}" aria-controls="${esc(hubPanelId)}" tabindex="${activeTab === 'drills' ? '0' : '-1'}" data-hub-tab="drills">
            ${window.VF ? window.VF.icon('list') : ''} Luyện Đọc hiểu ngoài SGK ${esc(examCfg.readingScore)}đ (${drills.length} đề)
          </button>
        </div>

        <div id="${esc(hubPanelId)}" role="tabpanel" aria-labelledby="${hubTabIdMap[activeTab] || 'hubTab-devices'}">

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
                <h3 class="card__title">Luyện Đọc hiểu Ngữ liệu ngoài SGK · ${esc(examCfg.shortLabel)}</h3>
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
              <span class="badge badge--neutral" id="hubDrillAnsweredBadge">
                Đã viết: ${currentDrill.questions.filter((q) => (drillAnswersCache[`${currentDrill.id}-${q.num}`] || '').trim()).length}/${currentDrill.questions.length} câu
              </span>
              <span class="badge badge--success">
                Tiến độ: ${st.completedDrills.length}/${drills.length} đề
              </span>
              ${st.completedDrills.includes(currentDrill.id) ? '<span class="badge badge--success">✓ Đã luyện đề này</span>' : ''}
            </div>

            <div class="drill-toolbar" role="region" aria-label="Đồng hồ luyện đề Đọc hiểu 25 phút">
              <div class="flex-gap">
                <span class="text-sm" style="font-weight:600;">Thời gian gợi ý (Đọc hiểu 4,0đ):</span>
                <span id="hubDrillClock" class="drill-timer-clock ${drillRemainingSec <= 180 ? 'is-urgent' : ''}">${formatDrillClock(drillRemainingSec)}</span>
              </div>
              <div class="flex-gap">
                <button type="button" id="hubDrillTimerToggle" class="btn btn--sm btn--primary">${drillTimerRunning ? '⏸ Tạm dừng' : '▶ Bấm giờ 25 phút'}</button>
                <button type="button" id="hubDrillTimerReset" class="btn btn--sm">↻ Đặt lại giờ</button>
                <button type="button" id="hubDrillClearAnswers" class="btn btn--sm">Xóa nháp đề này</button>
              </div>
            </div>

            <div class="drill-passage-box">${esc(currentDrill.passage)}</div>

            <div style="display:grid; gap:12px;">
              ${currentDrill.questions
                .map((q) => {
                  const key = `${currentDrill.id}-${q.num}`;
                  const isOpen = openRubrics.has(key);
                  const savedVal = drillAnswersCache[key] || '';
                  return `
                    <article class="outline-item" style="margin:0;">
                      <div class="flex-between mb-2">
                        <label for="drillAns-${esc(key)}" style="font-weight:700; color:var(--text-heading);">Câu ${q.num}. ${esc(q.q)}</label>
                        <span class="badge badge--warning">${esc(q.level)}</span>
                      </div>
                      <textarea id="drillAns-${esc(key)}" data-drill-ans="${esc(key)}" class="form-control" rows="2" placeholder="Nhập nhanh ý trả lời của bạn (tự động lưu cục bộ khi đối chiếu Barem)...">${esc(savedVal)}</textarea>
                      <div class="mt-2">
                        <button type="button" class="btn btn--sm ${isOpen ? 'btn--secondary' : 'btn--primary'}" data-drill-rubric="${esc(key)}" aria-expanded="${isOpen}">
                          ${isOpen ? 'Ẩn Barem đáp án' : '✓ Đối chiếu Barem & Thang điểm'}
                        </button>
                      </div>
                      <div class="drill-rubric-box" data-drill-rubric-box="${esc(key)}" ${isOpen ? '' : 'hidden'}><strong>Gợi ý đáp án chuẩn:</strong>
${esc(q.rubric)}</div>
                    </article>
                  `;
                })
                .join('')}
            </div>

            <div class="flex-between mt-3">
              <span class="text-sm text-muted">Bài làm nháp của bạn được lưu cục bộ — mở Barem sẽ không làm mất nội dung đã gõ.</span>
              <button type="button" class="btn btn--primary btn--sm" data-drill-complete="${esc(currentDrill.id)}">
                ${st.completedDrills.includes(currentDrill.id) ? '✓ Đã ghi nhận hoàn thành' : '✓ Đánh dấu đã luyện xong đề này'}
              </button>
            </div>
          </div>
        `
            : ''
        }
        </div>
      `;

      if (window.VF && typeof window.VF.enhanceTablist === 'function') {
        window.VF.enhanceTablist(hostEl.querySelector('[role="tablist"]'));
      }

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
          stopDrillTimer();
          drillRemainingSec = 25 * 60;
          render();
        });
      }

      // Lưu câu trả lời từng câu ngay khi gõ & chỉ ẩn/hiện hộp Barem tại chỗ (KHÔNG xóa mất chữ học sinh đang gõ!)
      hostEl.querySelectorAll('[data-drill-ans]').forEach((ta) => {
        ta.addEventListener('input', () => {
          drillAnswersCache[ta.dataset.drillAns] = ta.value;
          if (drillSaveTimer) window.clearTimeout(drillSaveTimer);
          drillSaveTimer = window.setTimeout(persistDrillAnswers, 220);
          const ansBadge = hostEl.querySelector('#hubDrillAnsweredBadge');
          if (ansBadge && currentDrill) {
            const doneQ = currentDrill.questions.filter((q) => (drillAnswersCache[`${currentDrill.id}-${q.num}`] || '').trim()).length;
            ansBadge.textContent = `Đã viết: ${doneQ}/${currentDrill.questions.length} câu`;
          }
        });
      });

      hostEl.querySelectorAll('[data-drill-rubric]').forEach((b) => {
        b.addEventListener('click', () => {
          const k = b.dataset.drillRubric;
          const willOpen = !openRubrics.has(k);
          if (willOpen) openRubrics.add(k);
          else openRubrics.delete(k);
          b.className = `btn btn--sm ${willOpen ? 'btn--secondary' : 'btn--primary'}`;
          b.setAttribute('aria-expanded', String(willOpen));
          b.textContent = willOpen ? 'Ẩn Barem đáp án' : '✓ Đối chiếu Barem & Thang điểm';
          const box = hostEl.querySelector(`[data-drill-rubric-box="${k}"]`);
          if (box) box.hidden = !willOpen;
        });
      });

      const timerToggle = hostEl.querySelector('#hubDrillTimerToggle');
      if (timerToggle) {
        timerToggle.addEventListener('click', () => {
          if (drillTimerRunning) pauseDrillTimer();
          else startDrillTimerLoop();
        });
      }

      const timerReset = hostEl.querySelector('#hubDrillTimerReset');
      if (timerReset) {
        timerReset.addEventListener('click', () => {
          stopDrillTimer();
          drillRemainingSec = drillDefaultSec;
          syncDrillClockUi();
        });
      }

      const clearAnsBtn = hostEl.querySelector('#hubDrillClearAnswers');
      if (clearAnsBtn && currentDrill) {
        clearAnsBtn.addEventListener('click', async () => {
          const ok = window.VF && typeof window.VF.confirmDialog === 'function'
            ? await window.VF.confirmDialog({
                title: 'Xóa nháp câu trả lời đề Đọc hiểu?',
                message: `Toàn bộ câu trả lời nháp bạn đã gõ trong "${currentDrill.title}" sẽ bị xóa.`,
                confirmLabel: 'Xóa nháp',
                cancelLabel: 'Giữ lại',
                danger: true,
              })
            : true;
          if (!ok) return;
          currentDrill.questions.forEach((q) => {
            delete drillAnswersCache[`${currentDrill.id}-${q.num}`];
          });
          persistDrillAnswers();
          window.VF.toast('Đã xóa nháp câu trả lời của đề này.', 'info');
          render();
        });
      }

      const doneBtn = hostEl.querySelector('[data-drill-complete]');
      if (doneBtn) {
        doneBtn.addEventListener('click', () => {
          persistDrillAnswers();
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
              <option value="0" ${scope === '0' ? 'selected' : ''}>Kỹ năng làm đề THPT (${esc(getExamConfig().programShort || 'GDPT 2018')})</option>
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
              <div class="flashcard-3d ${flipped ? 'is-flipped' : ''}" id="vfFlashcardBox" role="button" tabindex="0" aria-pressed="${flipped}" aria-label="Nhấp hoặc nhấn Space để lật thẻ ghi nhớ">
                <div class="flashcard-face">
                  <div class="flex-between">
                    <span class="badge badge--primary">${esc(card.workId ? workMap.get(Number(card.workId)) || 'Ngữ văn THPT' : 'Kỹ năng thi THPT')}</span>
                    <span class="badge badge--warning">${esc(card.tag)} · Thẻ ${idx + 1}/${deck.length}</span>
                  </div>
                  <div class="flashcard-prompt">${esc(card.front)}</div>
                  <div class="flex-between text-sm text-muted">
                    <span>Nhấp hoặc nhấn Space để lật · Vuốt / ← → đổi thẻ</span>
                    <span>${isMastered ? '✓ Đã thuộc lòng' : 'Đang ôn tập'}</span>
                  </div>
                </div>
                <div class="flashcard-face flashcard-face--back">
                  <div class="flex-between">
                    <span class="badge badge--success">Gợi ý ghi nhớ chuẩn kiến thức</span>
                    <span class="text-sm text-muted">Thẻ ${idx + 1}/${deck.length}</span>
                  </div>
                  <div class="flashcard-answer">${esc(card.back)}</div>
                  <div class="text-sm text-muted">Nhấp lại để quay về câu hỏi · Phím M đánh dấu đã thuộc</div>
                </div>
              </div>
            </div>

            <div class="flex-between" style="max-width:720px; margin:0 auto;">
              <div class="flex-gap">
                <button type="button" id="fcPrevBtn" class="btn btn--sm" ${idx <= 0 ? 'disabled' : ''}>← Thẻ trước</button>
                <button type="button" id="fcNextBtn" class="btn btn--sm" ${idx >= deck.length - 1 ? 'disabled' : ''}>Thẻ sau →</button>
              </div>
              <div class="flex-gap">
                <button type="button" id="fcFlipBtn" class="btn btn--sm">↻ Lật thẻ (Space)</button>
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
        let touchStartX = 0;
        let touchStartY = 0;
        let swiped = false;

        const doFlip = () => {
          flipped = !flipped;
          cardBox.classList.toggle('is-flipped', flipped);
          cardBox.setAttribute('aria-pressed', String(flipped));
        };
        const goPrev = () => {
          if (idx > 0) {
            idx -= 1;
            flipped = false;
            render();
          }
        };
        const goNext = () => {
          if (idx < deck.length - 1) {
            idx += 1;
            flipped = false;
            render();
          }
        };
        const toggleMaster = () => {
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
        };

        cardBox.addEventListener('click', () => {
          if (swiped) {
            swiped = false;
            return;
          }
          doFlip();
        });
        cardBox.addEventListener('keydown', (e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            doFlip();
          }
        });
        cardBox.addEventListener(
          'touchstart',
          (e) => {
            if (!e.touches || !e.touches.length) return;
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
            swiped = false;
          },
          { passive: true }
        );
        cardBox.addEventListener(
          'touchend',
          (e) => {
            if (!e.changedTouches || !e.changedTouches.length) return;
            const dx = e.changedTouches[0].clientX - touchStartX;
            const dy = e.changedTouches[0].clientY - touchStartY;
            if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.25) {
              swiped = true;
              if (dx < 0) goNext();
              else goPrev();
            }
          },
          { passive: true }
        );

        hostEl.querySelector('#fcFlipBtn').addEventListener('click', doFlip);
        hostEl.querySelector('#fcPrevBtn').addEventListener('click', goPrev);
        hostEl.querySelector('#fcNextBtn').addEventListener('click', goNext);
        hostEl.querySelector('#fcMasterBtn').addEventListener('click', toggleMaster);

        // Phím tắt toàn vùng khi bộ Flashcards đang hiển thị (Space lật, ←/→ đổi thẻ, M đánh dấu đã thuộc)
        if (hostEl._vfFcKeyHandler) {
          document.removeEventListener('keydown', hostEl._vfFcKeyHandler);
        }
        hostEl._vfFcKeyHandler = (e) => {
          if (!document.body.contains(hostEl) || hostEl.hidden || hostEl.offsetParent === null) return;
          if (e.ctrlKey || e.metaKey || e.altKey) return;
          const activeEl = document.activeElement;
          if (activeEl && /INPUT|TEXTAREA|SELECT/.test(activeEl.tagName)) return;
          if (document.querySelector('dialog[open]')) return;

          if (e.key === ' ' && activeEl !== cardBox && !(activeEl && activeEl.tagName === 'BUTTON')) {
            e.preventDefault();
            doFlip();
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            goPrev();
          } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            goNext();
          } else if (e.key.toLowerCase() === 'm') {
            e.preventDefault();
            toggleMaster();
          }
        };
        document.addEventListener('keydown', hostEl._vfFcKeyHandler);
      } else if (hostEl._vfFcKeyHandler) {
        document.removeEventListener('keydown', hostEl._vfFcKeyHandler);
        hostEl._vfFcKeyHandler = null;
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
     7. HỆ THỐNG HÀNH TRÌNH HỌC TẬP 7 BƯỚC TÍCH HỢP (VĂNFLOW V3.0)
        Nguồn chân lý duy nhất: read -> map -> analysis -> quiz -> outline -> write -> selfReview
     ------------------------------------------------------------------------ */
  function getStepDef(stepKey) {
    return STUDY_STEPS.find((s) => s.key === stepKey) || STUDY_STEPS[0];
  }

  /** Tạo đường dẫn điều hướng chuẩn cho từng bước trong hành trình 7 bước của một tác phẩm */
  function getStepUrl(workId, stepKey, isStudent) {
    const id = Number(workId) || 1;
    const u = (file) => (window.VF && typeof window.VF.url === 'function' ? window.VF.url(file) : file);
    if (stepKey === 'read') {
      return isStudent ? `${u('student-work-view.html')}?workId=${id}&tab=read` : `${u('visitor-preview.html')}?workId=${id}#previewReadHeading`;
    }
    if (stepKey === 'map') {
      return isStudent ? `${u('student-work-view.html')}?workId=${id}&tab=map` : `${u('visitor-preview.html')}?workId=${id}#previewMapHeading`;
    }
    if (stepKey === 'analysis') {
      return `${u('student-work-view.html')}?workId=${id}&tab=analysis`;
    }
    if (stepKey === 'quiz') return `${u('student-quiz.html')}?workId=${id}`;
    if (stepKey === 'outline') return `${u('student-outline.html')}?workId=${id}`;
    if (stepKey === 'write' || stepKey === 'selfReview') {
      const journey = isStudent ? getJourney(id) : null;
      const taskId = Number(journey?.latestTaskId);
      const task = taskId ? '&taskId=' + taskId : '';
      const review = stepKey === 'selfReview' ? '&step=self-review' : '';
      return `${u('student-writing.html')}?workId=${id}${task}${review}`;
    }
    return isStudent ? `${u('student-work-view.html')}?workId=${id}` : `${u('visitor-preview.html')}?workId=${id}`;
  }

  function ensureJourneyInState(st, workId, scopeKey = getUserScopeKey()) {
    const wid = Number(workId);
    const key = String(wid);
    if (!st.journeys || typeof st.journeys !== 'object') st.journeys = {};
    if (!st.journeys[key]) {
      st.journeys[key] = normalizeJourneyRecord({}, wid, scopeKey);
    }
    return st.journeys[key];
  }

  function getJourney(workId, scopeKey = getUserScopeKey()) {
    const st = loadState(scopeKey);
    const key = String(Number(workId));
    return st.journeys && st.journeys[key]
      ? normalizeJourneyRecord(st.journeys[key], workId, scopeKey)
      : normalizeJourneyRecord({}, workId, scopeKey);
  }

  /** Đọc toàn bộ học liệu (LearningArtifacts) của một tác phẩm thuộc đúng tài khoản hiện tại */
  function getWorkArtifacts(workId, filter = {}) {
    const wid = Number(workId);
    const st = loadState();
    let list = (st.artifacts || []).filter((a) => Number(a.workId) === wid);
    if (filter.stepKey) list = list.filter((a) => a.stepKey === filter.stepKey);
    if (filter.artifactType) list = list.filter((a) => a.artifactType === filter.artifactType);
    if (filter.category) list = list.filter((a) => a.category === filter.category);
    return list.sort((a, b) => String(b.updatedAt || b.createdAt || '').localeCompare(String(a.updatedAt || a.createdAt || '')));
  }

  /** Lưu hoặc cập nhật một học liệu (LearningArtifact) an toàn, trả về { ok, artifact, error } */
  function saveArtifact(payload, options = {}) {
    const scopeKey = getUserScopeKey();
    const st = touchStreak();
    if (!Array.isArray(st.artifacts)) st.artifacts = [];
    const now = new Date().toISOString();
    const wid = Number(payload && payload.workId);
    if (!wid) return { ok: false, artifact: null, error: new Error('Thiếu mã tác phẩm (workId).') };

    const existingIdx = payload.artifactId
      ? st.artifacts.findIndex((a) => a.artifactId === payload.artifactId)
      : -1;
    const artifactId =
      payload.artifactId ||
      `art_${String(payload.artifactType || 'item')}_${wid}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const prev = existingIdx >= 0 ? st.artifacts[existingIdx] : null;
    const record = normalizeArtifactRecord(
      {
        ...(prev || {}),
        ...payload,
        artifactId,
        studentId: scopeKey,
        workId: wid,
        createdAt: prev ? prev.createdAt : now,
        updatedAt: now,
      },
      scopeKey
    );

    if (existingIdx >= 0) st.artifacts[existingIdx] = record;
    else st.artifacts.unshift(record);
    // Ghi chú và học liệu phải được lưu cùng một lần để tránh chỉ ghi được một phần.
    if (options.bookmark) st.bookmarks.unshift({ ...options.bookmark, savedAt: now });

    const j = ensureJourneyInState(st, wid, scopeKey);
    j.updatedAt = now;
    const writeRes = saveState(st, scopeKey, { silent: Boolean(options.silent) });
    if (!writeRes.ok) {
      return { ok: false, artifact: null, error: writeRes.error };
    }
    return { ok: true, artifact: record, error: null };
  }

  function deleteArtifact(artifactId, options = {}) {
    const scopeKey = getUserScopeKey();
    const st = loadState(scopeKey);
    const before = (st.artifacts || []).length;
    const target = (st.artifacts || []).find((a) => a.artifactId === artifactId) || null;
    st.artifacts = (st.artifacts || []).filter((a) => a.artifactId !== artifactId);
    if (options.bookmarkId) st.bookmarks = st.bookmarks.filter(b => b.id !== options.bookmarkId);
    if (st.artifacts.length === before && !options.bookmarkId) return { ok: true, removed: false };

    // Nếu xóa hết phiếu phân tích của tác phẩm thì tính lại bước 3 (không để trạng thái hoàn thành giả)
    if (target && target.artifactType === 'analysis_worksheet') {
      const remaining = st.artifacts.filter(
        (a) => Number(a.workId) === Number(target.workId) && a.artifactType === 'analysis_worksheet'
      );
      if (!remaining.length && st.workProgress[String(target.workId)]) {
        delete st.workProgress[String(target.workId)].analysis;
      }
    }
    if (target && target.artifactType === 'self_assessment') {
      const remaining = st.artifacts.filter(
        (a) => Number(a.workId) === Number(target.workId) && a.artifactType === 'self_assessment'
      );
      if (!remaining.some(a => reviewMatches(a, st.journeys[String(target.workId)] || {}))) {
        if (st.workProgress[String(target.workId)]) delete st.workProgress[String(target.workId)].selfReview;
        const j = ensureJourneyInState(st, target.workId, scopeKey);
        j.selfReviewId = null;
      }
    }

    const writeRes = saveState(st, scopeKey, { silent: Boolean(options.silent) });
    return { ok: writeRes.ok, removed: writeRes.ok, error: writeRes.error };
  }

  /* --- CÁC THAO TÁC CHUYÊN BIỆT CHO TỪNG BƯỚC TRONG HÀNH TRÌNH 7 BƯỚC --- */

  /** Bước 1 (Read): ghi nhận tiến độ cuộn đọc (chỉ tính in_progress, TUYỆT ĐỐI KHÔNG tự hoàn thành) */
  function recordReadingProgress(workId, { scrollPct = 0, scrollTop = null } = {}, meta = null) {
    const wid = Number(workId);
    if (!wid) return { ok: false };
    const scopeKey = getUserScopeKey();
    const st = loadState(scopeKey);
    const j = ensureJourneyInState(st, wid, scopeKey);
    const now = new Date().toISOString();
    if (!j.reading.startedAt) j.reading.startedAt = now;
    j.reading.scrollPct = Math.max(j.reading.scrollPct || 0, Math.min(100, Math.round(Number(scrollPct) || 0)));
    if (scrollTop !== null) j.reading.scrollTop = Math.max(0, Math.round(Number(scrollTop) || 0));
    j.currentStep = 'read';
    j.updatedAt = now;
    if (meta && meta.title) {
      st.lastActivity = {
        workId: wid,
        title: String(meta.title),
        author: String(meta.author || ''),
        stepKey: 'read',
        updatedAt: now,
      };
    }
    return saveState(st, scopeKey, { silent: true });
  }

  /** Bước 1 (Read): xác nhận tường minh đã đọc xong tác phẩm */
  function confirmReadingComplete(workId, meta = null) {
    const wid = Number(workId);
    if (!wid) return { ok: false };
    const scopeKey = getUserScopeKey();
    const st = touchStreak();
    const now = new Date().toISOString();
    const j = ensureJourneyInState(st, wid, scopeKey);
    if (!j.reading.startedAt) j.reading.startedAt = now;
    j.reading.completedAt = now;
    j.reading.scrollPct = Math.max(j.reading.scrollPct || 0, 100);
    j.currentStep = 'read';
    j.updatedAt = now;

    const key = String(wid);
    if (!st.workProgress[key]) st.workProgress[key] = {};
    st.workProgress[key].read = { manual: now, derived: null, legacy: null };
    if (meta && meta.title) {
      st.lastActivity = {
        workId: wid,
        title: String(meta.title),
        author: String(meta.author || ''),
        stepKey: 'read',
        updatedAt: now,
      };
    }
    const writeRes = saveState(st, scopeKey);
    return { ok: writeRes.ok, progress: getWorkProgress(wid), error: writeRes.error };
  }

  function unconfirmReadingComplete(workId) {
    const wid = Number(workId);
    if (!wid) return { ok: false };
    const scopeKey = getUserScopeKey();
    const st = loadState(scopeKey);
    const j = ensureJourneyInState(st, wid, scopeKey);
    j.reading.completedAt = null;
    j.updatedAt = new Date().toISOString();
    if (st.workProgress[String(wid)]) {
      delete st.workProgress[String(wid)].read;
    }
    const writeRes = saveState(st, scopeKey);
    return { ok: writeRes.ok, progress: getWorkProgress(wid) };
  }

  /**
   * Bước 2 (Map): ghi nhận tương tác khám phá có ý nghĩa trên Bản đồ SVG
   * - Mở bản đồ chỉ là in_progress.
   * - Tự hoàn thành khi học sinh khám phá tối thiểu 1 nhân vật VÀ 1 sự kiện/mối liên hệ
   *   (hoặc >= 2 mắt xích khác nhau với tác phẩm thơ/chính luận không có nút nhân vật riêng).
   */
  function recordMapExploration(workId, { kind = 'event', id, totalNodes = 2, hasCharacters = true } = {}, meta = null) {
    const wid = Number(workId);
    if (!wid || id === undefined || id === null) return { ok: false, justCompleted: false, progress: getWorkProgress(wid) };
    const scopeKey = getUserScopeKey();
    const st = touchStreak();
    const now = new Date().toISOString();
    const j = ensureJourneyInState(st, wid, scopeKey);
    const m = j.mapExploration;
    const itemId = String(id);
    if (kind === 'character' && !m.characters.includes(itemId)) m.characters.push(itemId);
    else if (kind === 'relation' && !m.relations.includes(itemId)) m.relations.push(itemId);
    else if (kind === 'event' && !m.events.includes(itemId)) m.events.push(itemId);
    m.lastInteractionAt = now;
    j.currentStep = 'map';
    j.updatedAt = now;

    const totalExplored = m.characters.length + m.events.length + m.relations.length;
    const meaningfulReached =
      (m.characters.length >= 1 && (m.events.length >= 1 || m.relations.length >= 1)) ||
      (!hasCharacters && totalExplored >= Math.min(2, Math.max(1, Number(totalNodes) || 2))) ||
      totalExplored >= Math.min(3, Math.max(2, Number(totalNodes) || 2));

    const key = String(wid);
    const wasDone = isStepEntryCompleted(st.workProgress[key] && st.workProgress[key].map, 'map');
    let justCompleted = false;
    if (meaningfulReached && !wasDone) {
      if (!st.workProgress[key]) st.workProgress[key] = {};
      st.workProgress[key].map = { manual: null, derived: now, legacy: null };
      m.confirmedAt = now;
      justCompleted = true;
    }

    if (meta && meta.title) {
      st.lastActivity = {
        workId: wid,
        title: String(meta.title),
        author: String(meta.author || ''),
        stepKey: 'map',
        updatedAt: now,
      };
    }

    const writeRes = saveState(st, scopeKey);
    return {
      ok: writeRes.ok,
      justCompleted: writeRes.ok && justCompleted,
      exploredCounts: {
        characters: m.characters.length,
        events: m.events.length,
        relations: m.relations.length,
        total: totalExplored,
      },
      progress: getWorkProgress(wid),
    };
  }

  /** Bước 2 (Map): xác nhận hoàn thành khám phá bản đồ sau khi đã tương tác ít nhất 1 mắt xích */
  function confirmMapExploration(workId, meta = null) {
    const wid = Number(workId);
    const scopeKey = getUserScopeKey();
    const st = loadState(scopeKey);
    const j = ensureJourneyInState(st, wid, scopeKey);
    const m = j.mapExploration;
    const totalExplored = m.characters.length + m.events.length + m.relations.length;
    if (totalExplored < 1) {
      return {
        ok: false,
        reason: 'no_exploration',
        message: 'Hãy nhấp khám phá ít nhất 1 nhân vật, sự kiện hoặc mối liên hệ trên bản đồ trước khi xác nhận hoàn thành.',
        progress: getWorkProgress(wid),
      };
    }
    const now = new Date().toISOString();
    m.confirmedAt = now;
    j.updatedAt = now;
    const key = String(wid);
    if (!st.workProgress[key]) st.workProgress[key] = {};
    st.workProgress[key].map = { manual: now, derived: (st.workProgress[key].map && st.workProgress[key].map.derived) || now, legacy: null };
    if (meta && meta.title) {
      st.lastActivity = {
        workId: wid,
        title: String(meta.title),
        author: String(meta.author || ''),
        stepKey: 'map',
        updatedAt: now,
      };
    }
    const writeRes = saveState(st, scopeKey);
    return {
      ok: writeRes.ok,
      message: writeRes.ok ? 'Đã xác nhận hoàn thành Bước 2 — Khám phá bản đồ SVG!' : 'Không thể lưu tiến độ bản đồ.',
      progress: getWorkProgress(wid),
    };
  }

  /** Bước 2 -> Bước 3: lưu nhận xét từ mắt xích bản đồ sang học liệu phân tích */
  function saveMapInsight(workId, { nodeId, kind, label, detail, note = '' }, meta = null) {
    const wid = Number(workId);
    const content = note.trim() ? `${label}: ${note.trim()} (${detail})` : `${label}: ${detail}`;
    return saveArtifact({
      artifactId: `art_map_${wid}_${nodeId}`,
      workId: wid,
      stepKey: 'map',
      artifactType: 'map_insight',
      category: kind === 'character' ? 'characters' : kind === 'relation' ? 'characters' : 'events',
      title: `${label}${meta && meta.title ? ` (${meta.title})` : ''}`,
      content,
      data: { nodeId, kind, label, detail, note: note.trim() },
      referenceId: nodeId,
    });
  }

  /**
   * Bước 3 (Analysis): lưu Phiếu phân tích tác phẩm có cấu trúc.
   * Chỉ đánh dấu Bước 3 hoàn thành khi dữ liệu hợp lệ VÀ ghi bộ nhớ thành công 100%.
   */
  function saveAnalysisWorksheet(workId, worksheet, meta = null) {
    const wid = Number(workId);
    const cat = String((worksheet && worksheet.category) || '').trim();
    const mainIdea = String((worksheet && worksheet.mainIdea) || '').trim();
    const evidence = String((worksheet && worksheet.evidence) || '').trim();
    const explanation = String((worksheet && worksheet.explanation) || '').trim();
    const significance = String((worksheet && worksheet.significance) || '').trim();
    const relatedEntity = String((worksheet && worksheet.relatedEntity) || '').trim();
    const reflection = String((worksheet && worksheet.reflection) || '').trim();

    if (!ANALYSIS_CATEGORIES.some((c) => c.key === cat)) {
      return { ok: false, message: 'Vui lòng chọn mục phân tích hợp lệ (Chủ đề / Nhân vật / Sự kiện / Nghệ thuật / Dẫn chứng).' };
    }
    if (mainIdea.length < 6) {
      return { ok: false, message: 'Ý chính / luận điểm phân tích cần tối thiểu 6 ký tự.' };
    }
    if (!evidence && explanation.length < 8) {
      return { ok: false, message: 'Hãy điền ít nhất Dẫn chứng minh họa hoặc Phần lý giải cá nhân (tối thiểu 8 ký tự).' };
    }

    const catDef = ANALYSIS_CATEGORIES.find((c) => c.key === cat);
    const res = saveArtifact({
      artifactId: worksheet.artifactId || undefined,
      workId: wid,
      stepKey: 'analysis',
      artifactType: 'analysis_worksheet',
      category: cat,
      title: `${catDef ? catDef.short : 'Phân tích'}: ${mainIdea.slice(0, 80)}`,
      content: [mainIdea, evidence ? `Dẫn chứng: ${evidence}` : '', explanation].filter(Boolean).join(' — '),
      data: {
        category: cat,
        mainIdea,
        evidence,
        explanation,
        significance,
        relatedEntity,
        reflection,
      },
    });

    if (!res.ok) {
      return {
        ok: false,
        message: 'Không thể lưu phiếu phân tích vào bộ nhớ trình duyệt. Nội dung bạn đang nhập vẫn được giữ nguyên.',
        error: res.error,
      };
    }

    // Đánh dấu hoàn thành Bước 3 (derived từ phiếu phân tích đã lưu thành công)
    const scopeKey = getUserScopeKey();
    const st = loadState(scopeKey);
    const now = new Date().toISOString();
    const key = String(wid);
    if (!st.workProgress[key]) st.workProgress[key] = {};
    st.workProgress[key].analysis = { manual: null, derived: now, legacy: null };
    const j = ensureJourneyInState(st, wid, scopeKey);
    j.currentStep = 'analysis';
    j.updatedAt = now;
    if (meta && meta.title) {
      st.lastActivity = {
        workId: wid,
        title: String(meta.title),
        author: String(meta.author || ''),
        stepKey: 'analysis',
        updatedAt: now,
      };
    }
    const markRes = saveState(st, scopeKey);
    if (!markRes.ok) {
      return { ok: false, message: 'Không thể cập nhật tiến độ Bước 3 do bộ nhớ đầy.', error: markRes.error };
    }
    return { ok: true, artifact: res.artifact, progress: getWorkProgress(wid), message: 'Đã lưu phiếu phân tích và cập nhật Bước 3 hoàn thành!' };
  }

  /** Bước 4 (Quiz): lưu tóm tắt kết quả Quiz theo tác phẩm & vùng cần ôn lại (KHÔNG gọi cho chế độ Tổng hợp) */
  function saveQuizWorkSummary(workId, summary, meta = null) {
    const wid = Number(workId);
    if (!wid || !summary) return { ok: false };
    const scopeKey = getUserScopeKey();
    const st = touchStreak();
    const now = new Date().toISOString();
    const pct = Math.max(0, Math.min(100, Number(summary.pct) || 0));
    const masteryLevel = Number(summary.total) <= 1 ? 'Kết quả lượt này' : pct >= 85 ? 'Vững kiến thức' : pct >= 65 ? 'Khá — nên rà điểm yếu' : 'Cần ôn củng cố thêm';
    const j = ensureJourneyInState(st, wid, scopeKey);
    j.quizSummary = {
      attemptId: summary.attemptId || null,
      score: Number(summary.score) || 0,
      total: Number(summary.total) || 0,
      pct,
      masteryLevel,
      weakCategories: Array.isArray(summary.weakCategories) ? summary.weakCategories : [],
      categoryBreakdown: summary.categoryBreakdown && typeof summary.categoryBreakdown === 'object' ? summary.categoryBreakdown : {},
      completedAt: now,
    };
    j.currentStep = 'quiz';
    j.updatedAt = now;

    const key = String(wid);
    if (!st.workProgress[key]) st.workProgress[key] = {};
    st.workProgress[key].quiz = { manual: null, derived: now, legacy: null };
    if (meta && meta.title) {
      st.lastActivity = {
        workId: wid,
        title: String(meta.title),
        author: String(meta.author || ''),
        stepKey: 'quiz',
        updatedAt: now,
      };
    }

    const writeRes = saveState(st, scopeKey);
    if (!writeRes.ok) return { ok: false, error: writeRes.error };

    // Lưu hoặc cập nhật học liệu quiz_weakness để Bước 5 Dàn ý hiển thị nhắc điểm cần bổ sung
    if (Array.isArray(summary.weakCategories) && summary.weakCategories.length) {
      const labels = summary.weakCategories.map((c) => (QUIZ_CATEGORIES[c] ? QUIZ_CATEGORIES[c].label : c));
      saveArtifact(
        {
          artifactId: `art_quiz_weak_${wid}`,
          workId: wid,
          stepKey: 'quiz',
          artifactType: 'quiz_weakness',
          category: 'quiz',
          title: `Điểm cần củng cố sau Quiz (${summary.score}/${summary.total} · ${pct}%)`,
          content: `Nên bổ sung dẫn chứng và lập luận sâu hơn ở nhóm: ${labels.join(', ')}.`,
          data: {
            attemptId: summary.attemptId || null,
            score: summary.score,
            total: summary.total,
            pct,
            weakCategories: summary.weakCategories,
          },
          referenceId: summary.attemptId || null,
        },
        { silent: true }
      );
    }
    return { ok: true, progress: getWorkProgress(wid) };
  }

  /**
   * Bước 7 (Self-Assessment): lưu bản tự đánh giá 8 tiêu chí & đúc kết cá nhân của học sinh.
   * Giữ tách biệt tuyệt đối với điểm chấm của Giáo viên; chỉ hoàn thành Bước 7 khi lưu thành công.
   */
  function saveSelfAssessment(workId, payload, meta = null) {
    const wid = Number(workId);
    if (!wid || !payload) return { ok: false, message: 'Thiếu thông tin tác phẩm để lưu tự đánh giá.' };

    const ratings = Array.isArray(payload.ratings) ? payload.ratings : [];
    const missingCriteria = SELF_RUBRIC_CRITERIA.filter(
      (c) => !ratings.some((r) => r && r.key === c.key && SELF_RUBRIC_LEVELS.some((lv) => lv.key === r.level))
    );
    if (missingCriteria.length) {
      return {
        ok: false,
        message: `Vui lòng chọn mức tự đánh giá cho đủ 8 tiêu chí (còn thiếu: ${missingCriteria[0].label}).`,
      };
    }

    const wellDone = String(payload.wellDone || '').trim();
    const needsWork = String(payload.needsWork || '').trim();
    const supportingEvidence = String(payload.supportingEvidence || '').trim();
    const improvements = String(payload.improvements || '').trim();
    const nextGoal = String(payload.nextGoal || '').trim();
    const ref = payload.reflection && typeof payload.reflection === 'object' ? payload.reflection : {};
    const learned = String(ref.learned || '').trim();
    const strongestArg = String(ref.strongestArg || '').trim();
    const toImprove = String(ref.toImprove || '').trim();
    const nextTime = String(ref.nextTime || '').trim();

    if (wellDone.length < 6 || needsWork.length < 6) {
      return { ok: false, message: 'Hãy ghi rõ ít nhất 1 điểm bạn làm tốt và 1 điểm chưa tốt (tối thiểu 6 ký tự mỗi ô).' };
    }
    if (learned.length < 6 || toImprove.length < 6) {
      return { ok: false, message: 'Hãy hoàn thành phần Đúc kết cuối hành trình (học được gì & khía cạnh cần cải thiện).' };
    }

    // Tính điểm tự đánh giá tham khảo thang 10 từ 8 tiêu chí (tách biệt hoàn toàn với điểm Giáo viên!)
    let selfTotal = 0;
    const normalizedRatings = SELF_RUBRIC_CRITERIA.map((c) => {
      const picked = ratings.find((r) => r.key === c.key);
      const lv = SELF_RUBRIC_LEVELS.find((x) => x.key === picked.level) || SELF_RUBRIC_LEVELS[1];
      const estimatedScore = +(c.max * lv.ratio).toFixed(2);
      selfTotal += estimatedScore;
      return {
        key: c.key,
        label: c.label,
        max: c.max,
        level: lv.key,
        levelLabel: lv.label,
        estimatedScore,
        note: String(picked.note || '').trim(),
      };
    });
    selfTotal = Math.min(10, +selfTotal.toFixed(2));

    if (!payload.linkedTaskId || !payload.linkedSubmissionId) {
      return { ok: false, message: 'Hãy nộp bài trước khi hoàn thành bước 7.' };
    }
    const artId = ['art_self_review', wid, payload.linkedTaskId || 0, payload.linkedSubmissionId || 0].join('_');
    const res = saveArtifact({
      artifactId: artId,
      workId: wid,
      stepKey: 'selfReview',
      artifactType: 'self_assessment',
      category: 'selfReview',
      title: `Tự đánh giá bài viết (${selfTotal.toFixed(2)}/10 tham khảo)`,
      content: `Làm tốt: ${wellDone} · Cần cải thiện: ${needsWork}${nextGoal ? ` · Mục tiêu: ${nextGoal}` : ''}`,
      data: {
        ratings: normalizedRatings,
        selfTotalScore: selfTotal,
        wellDone,
        needsWork,
        supportingEvidence,
        improvements,
        nextGoal,
        reflection: { learned, strongestArg, toImprove, nextTime },
        linkedTaskId: payload.linkedTaskId ? Number(payload.linkedTaskId) : null,
        linkedSubmissionId: payload.linkedSubmissionId ? Number(payload.linkedSubmissionId) : null,
      },
      referenceId: payload.linkedSubmissionId ? Number(payload.linkedSubmissionId) : null,
    });

    if (!res.ok) {
      return {
        ok: false,
        message: 'Không thể lưu bản tự đánh giá vào bộ nhớ trình duyệt. Nội dung bạn nhập vẫn được giữ nguyên.',
        error: res.error,
      };
    }

    const scopeKey = getUserScopeKey();
    const st = loadState(scopeKey);
    const now = new Date().toISOString();
    const key = String(wid);
    if (!st.workProgress[key]) st.workProgress[key] = {};
    const j = ensureJourneyInState(st, wid, scopeKey);
    if (reviewMatches(res.artifact, j)) {
      st.workProgress[key].selfReview = { manual: null, derived: now, legacy: null };
      j.selfReviewId = artId;
    }
    j.currentStep = 'selfReview';
    j.updatedAt = now;
    if (meta && meta.title) {
      st.lastActivity = {
        workId: wid,
        title: String(meta.title),
        author: String(meta.author || ''),
        stepKey: 'selfReview',
        updatedAt: now,
      };
    }
    const writeRes = saveState(st, scopeKey);
    if (!writeRes.ok) {
      return { ok: false, message: 'Không thể cập nhật tiến độ Bước 7 do bộ nhớ trình duyệt đầy.', error: writeRes.error };
    }

    return {
      ok: true,
      artifact: res.artifact,
      selfTotalScore: selfTotal,
      progress: getWorkProgress(wid),
      message: 'Đã lưu bản tự đánh giá 8 tiêu chí & hoàn thành Bước 7!',
    };
  }

  // Danh sách học liệu đã được cô lập theo tài khoản và tác phẩm.
  function reviewMatches(a, journey) {
    return a.artifactType === 'self_assessment' && journey.latestTaskId && journey.latestSubmissionId
      && Number(a.data?.linkedTaskId) === Number(journey.latestTaskId)
      && Number(a.data?.linkedSubmissionId) === Number(journey.latestSubmissionId)
      && isEssayCompleted({ status: journey.latestSubmissionStatus });
  }

  function getSelfAssessment(workId, taskId, submissionId) {
    const list = getWorkArtifacts(workId, { artifactType: 'self_assessment' });
    if (taskId) return list.find(a => Number(a.data?.linkedTaskId) === Number(taskId)
      && Number(a.data?.linkedSubmissionId || 0) === Number(submissionId)) || null;
    const journey = getJourney(workId);
    return list.find(a => reviewMatches(a, journey)) || null;
  }

  /**
   * NGUỒN CHÂN LÝ DUY NHẤT tính toàn bộ trạng thái 7 bước của 1 tác phẩm:
   * - Hỗ trợ 5 trạng thái chuẩn: completed | needs_review | in_progress | available | not_started
   * - Không tính bản nháp hay cờ thủ công tùy tiện ở các bước đòi hỏi hoạt động thật.
   */
  function getWorkProgress(workId, context = null) {
    const wid = Number(workId) || 1;
    const scopeKey = getUserScopeKey();
    const st = loadState(scopeKey);
    const key = String(wid);
    const rawRec = (st.workProgress && st.workProgress[key]) || {};
    const j = st.journeys && st.journeys[key]
      ? normalizeJourneyRecord(st.journeys[key], wid, scopeKey)
      : normalizeJourneyRecord({}, wid, scopeKey);

    const workArtifacts = (st.artifacts || []).filter((a) => Number(a.workId) === wid);
    const personalNotes = (st.bookmarks || []).filter((b) => b && b.id && b.id.startsWith(`pnote-${wid}-`));
    const quotations = workArtifacts.filter((a) => a.artifactType === 'quotation');
    const mapInsights = workArtifacts.filter((a) => a.artifactType === 'map_insight');
    const analysisItems = workArtifacts.filter((a) => a.artifactType === 'analysis_worksheet');
    // Một tác phẩm có thể có nhiều đề. Trong phòng viết, ưu tiên đề đang mở.
    if (context) {
      const sub = context.submission;
      j.latestTaskId = context.taskId;
      j.latestSubmissionId = sub?.id || null;
      j.latestSubmissionStatus = sub?.status || '';
      j.latestSubmissionScore = sub?.score ?? null;
      j.writeState = isEssayCompleted(sub) ? 'completed' : sub?.status === 'revision' ? 'needs_review'
        : sub?.status === 'draft' ? 'in_progress' : 'not_started';
    }
    const selfReviewItem = workArtifacts.find(a => reviewMatches(a, j)) || null;
    j.selfReviewId = selfReviewItem?.artifactId || null;

    const record = {};
    const details = {};

    STUDY_STEPS.forEach((s) => {
      const entry = normalizeStepEntry(rawRec[s.key], s.key);
      let done = isStepEntryCompleted(entry, s.key);
      // Đối chiếu chéo trực tiếp với học liệu đã lưu cho bước 3 & bước 7
      if (s.key === 'analysis') {
        done = done && analysisItems.length > 0;
        if (!done && analysisItems.length > 0) done = true;
      }
      if (s.key === 'selfReview') {
        done = Boolean(selfReviewItem);
      }
      if (s.key === 'write' && context) done = isEssayCompleted(context.submission);
      if (s.key === 'write' && j.writeState === 'needs_review') {
        done = false;
      }

      const ts = s.key === 'selfReview' ? selfReviewItem?.updatedAt :
        (entry && (entry.derived || entry.manual)) ||
        (s.key === 'analysis' && analysisItems[0] ? analysisItems[0].updatedAt : null);

      if (done) record[s.key] = ts || new Date().toISOString();

      let state = 'not_started';
      if (done) {
        state = 'completed';
      } else if (s.key === 'write' && j.writeState === 'needs_review') {
        state = 'needs_review';
      } else if (
        (s.key === 'read' && (j.reading.startedAt || j.reading.scrollPct > 0 || personalNotes.length > 0 || quotations.length > 0)) ||
        (s.key === 'map' && (j.mapExploration.lastInteractionAt || j.mapExploration.characters.length + j.mapExploration.events.length + j.mapExploration.relations.length > 0)) ||
        (s.key === 'outline' && j.outlineState === 'in_progress') ||
        (s.key === 'write' && j.writeState === 'in_progress')
      ) {
        state = 'in_progress';
      }

      details[s.key] = {
        done,
        state,
        manual: entry ? entry.manual : null,
        derived: entry ? entry.derived : null,
        legacy: entry ? entry.legacy : null,
        timestamp: ts,
      };
    });

    // Gán trạng thái 'available' cho bước tiếp theo hợp lệ chưa bắt đầu
    let firstIncompleteAssigned = false;
    const steps = STUDY_STEPS.map((s) => {
      const det = details[s.key];
      let finalState = det.state;
      if (finalState === 'not_started') {
        if (!firstIncompleteAssigned) {
          finalState = 'available';
          firstIncompleteAssigned = true;
        } else if (s.key === 'read' || s.key === 'map') {
          finalState = 'available';
        }
      } else if (finalState === 'in_progress' || finalState === 'needs_review') {
        firstIncompleteAssigned = true;
      }
      det.state = finalState;
      const metaState = STAGE_STATE_META[finalState] || STAGE_STATE_META.not_started;
      let stateLabel = metaState.label;
      if (s.key === 'write' && finalState === 'needs_review') stateLabel = 'Cần sửa & nộp lại';
      if (s.key === 'outline' && finalState === 'in_progress') stateLabel = 'Đang soạn nháp';
      if (s.key === 'write' && finalState === 'in_progress') stateLabel = 'Đang viết nháp';
      return {
        ...s,
        done: det.done,
        state: finalState,
        stateLabel,
        badgeCls: metaState.badgeCls,
        timestamp: det.timestamp,
      };
    });

    const completedKeys = steps.filter((s) => s.done).map((s) => s.key);
    const doneCount = completedKeys.length;
    const total = STUDY_STEPS.length;
    const pct = Math.round((doneCount / total) * 100);
    const isAllCompleted = doneCount >= total;

    const needsReviewStep = steps.find((s) => s.state === 'needs_review') || null;
    const inProgressStep = steps.find((s) => s.state === 'in_progress') || null;
    const firstIncomplete = steps.find((s) => !s.done) || steps[steps.length - 1];
    const nextStep = needsReviewStep || firstIncomplete;
    const currentStep = needsReviewStep || inProgressStep || firstIncomplete;

    // Sinh gợi ý học tập ngữ cảnh thông minh cho dải "Gợi ý học tập"
    let recommendation = {
      stepKey: nextStep.key,
      title: 'Gợi ý học tập tiếp theo',
      text: nextStep.nextActionLabel,
      ctaLabel: `${nextStep.short} →`,
    };
    if (needsReviewStep && needsReviewStep.key === 'write') {
      recommendation = {
        stepKey: 'write',
        title: 'Giáo viên yêu cầu sửa lại bài viết',
        text: 'Đọc kỹ nhận xét Rubric, đối chiếu dàn ý cá nhân và cập nhật bài viết để nộp lại hoàn chỉnh.',
        ctaLabel: 'Mở bài để sửa ngay →',
      };
    } else if (isAllCompleted) {
      recommendation = {
        stepKey: 'selfReview',
        title: 'Xuất sắc! Bạn đã hoàn thành trọn vẹn 7/7 bước',
        text: 'Xem lại bảng tổng kết học liệu đã tích lũy hoặc chọn tác phẩm tiếp theo trong 6 tập SGK.',
        ctaLabel: 'Xem lại Tự đánh giá →',
      };
    } else if (j.quizSummary && Array.isArray(j.quizSummary.weakCategories) && j.quizSummary.weakCategories.length && !record.outline) {
      const weakKey = j.quizSummary.weakCategories[0];
      const weakInfo = QUIZ_CATEGORIES[weakKey];
      recommendation = {
        stepKey: weakInfo ? weakInfo.reviewTab : 'analysis',
        title: `Củng cố điểm yếu sau Quiz (${weakInfo ? weakInfo.label : weakKey})`,
        text: `${weakInfo ? weakInfo.actionLabel : 'Xem lại phân tích tác phẩm'} trước khi lập dàn ý bài nghị luận.`,
        ctaLabel: 'Ôn lại ngay →',
      };
    } else if (!record.map && record.read) {
      recommendation = {
        stepKey: 'map',
        title: 'Gợi ý học tập',
        text: 'Bạn đã đọc xong tác phẩm! Hãy khám phá Bản đồ SVG để nắm rõ tuyến nhân vật và mạch sự kiện.',
        ctaLabel: 'Khám phá bản đồ →',
      };
    } else if (!record.analysis && record.map) {
      recommendation = {
        stepKey: 'analysis',
        title: 'Gợi ý học tập',
        text: 'Mang các chi tiết vừa khám phá trên bản đồ vào Phiếu phân tích để chuẩn bị luận điểm sắc nét.',
        ctaLabel: 'Mở Không gian Phân tích →',
      };
    }

    return {
      workId: wid,
      steps,
      record,
      details,
      completedKeys,
      doneCount,
      total,
      pct,
      isAllCompleted,
      currentStep,
      nextStep,
      journey: j,
      artifactCounts: {
        notes: personalNotes.length,
        quotations: quotations.length,
        mapInsights: mapInsights.length,
        analysis: analysisItems.length,
        selfReview: selfReviewItem ? 1 : 0,
        totalSaved: personalNotes.length + quotations.length + mapInsights.length + analysisItems.length,
      },
      recommendation,
    };
  }

  /** Thống kê tiến độ tổng hợp trên toàn bộ danh sách tác phẩm (chỉ đếm bước thực sự hoàn thành) */
  function summarizeAllWorksProgress(works = []) {
    const st = loadState();
    const idSet = new Set(
      works.length
        ? works.map((w) => Number(w.id))
        : [...Object.keys(st.workProgress || {}), ...Object.keys(st.journeys || {})].map((k) => Number(k)).filter(Boolean)
    );
    let startedWorksCount = 0;
    let completedWorksCount = 0;
    let totalStepsDone = 0;
    idSet.forEach((wid) => {
      const p = getWorkProgress(wid);
      if (p.doneCount > 0 || p.steps.some((s) => s.state === 'in_progress' || s.state === 'needs_review')) {
        startedWorksCount += 1;
      }
      if (p.isAllCompleted) completedWorksCount += 1;
      totalStepsDone += p.doneCount;
    });
    return {
      startedWorksCount,
      completedWorksCount,
      totalStepsDone,
      totalWorks: works.length || idSet.size,
    };
  }

  /**
   * Cập nhật dấu hoàn thành bước học với cơ chế CHỐNG LÁCH LUẬT (anti-bypass):
   * - Bước 3, 4, 5, 6, 7 (ACTIVITY_GATED_STEPS) CHỈ nhận options.source === 'derived' từ bản ghi thật.
   * - Bước 1 (read) và Bước 2 (map) nhận xác nhận tường minh (manual/derived).
   */
  function markWorkStep(workId, stepKey, done = true, meta = null, options = {}) {
    const wid = Number(workId);
    if (!wid || !ALL_STEP_KEYS.includes(stepKey)) return getWorkProgress(wid);
    const source = options.source === 'derived' ? 'derived' : 'manual';

    // Chặn đánh dấu thủ công tùy tiện ở các bước đòi hỏi hoạt động học thật
    if (ACTIVITY_GATED_STEPS.includes(stepKey) && source !== 'derived') {
      return getWorkProgress(wid);
    }

    const scopeKey = getUserScopeKey();
    const st = touchStreak();
    if (!st.workProgress || typeof st.workProgress !== 'object') st.workProgress = {};
    const key = String(wid);
    const workRec = st.workProgress[key] && typeof st.workProgress[key] === 'object' ? { ...st.workProgress[key] } : {};
    const prev = normalizeStepEntry(workRec[stepKey], stepKey) || { manual: null, derived: null, legacy: null };
    const now = new Date().toISOString();

    const nextEntry = {
      manual: prev.manual,
      derived: prev.derived,
      legacy: null,
    };

    if (source === 'derived') {
      nextEntry.derived = done ? (prev.derived || now) : null;
    } else {
      nextEntry.manual = done ? (prev.manual || now) : null;
    }

    if (nextEntry.manual || nextEntry.derived) {
      workRec[stepKey] = nextEntry;
    } else {
      delete workRec[stepKey];
    }
    st.workProgress[key] = workRec;

    const j = ensureJourneyInState(st, wid, scopeKey);
    j.currentStep = stepKey;
    j.updatedAt = now;
    if (stepKey === 'read') j.reading.completedAt = done ? now : null;
    if (stepKey === 'map' && done) j.mapExploration.confirmedAt = now;

    if (meta && meta.title) {
      st.lastActivity = {
        workId: wid,
        title: String(meta.title),
        author: String(meta.author || ''),
        stepKey,
        updatedAt: now,
      };
    }
    saveState(st, scopeKey);
    return getWorkProgress(wid);
  }

  /** Bảo vệ nút đánh dấu cũ: chỉ cho phép read/map, từ chối đánh dấu giả ở các bước đòi hỏi hoạt động thật */
  function toggleWorkStep(workId, stepKey, meta = null) {
    if (ACTIVITY_GATED_STEPS.includes(stepKey)) {
      return {
        done: Boolean(getWorkProgress(workId).record[stepKey]),
        blocked: true,
        derivedLocked: true,
        reason: 'activity_required',
        progress: getWorkProgress(workId),
      };
    }
    if (stepKey === 'read') {
      const cur = getWorkProgress(workId);
      if (cur.record.read) {
        unconfirmReadingComplete(workId);
        return { done: false, blocked: false, progress: getWorkProgress(workId) };
      }
      const res = confirmReadingComplete(workId, meta);
      return { done: Boolean(res.ok), blocked: false, progress: getWorkProgress(workId) };
    }
    if (stepKey === 'map') {
      const res = confirmMapExploration(workId, meta);
      return { done: Boolean(res.ok), blocked: !res.ok, message: res.message, progress: getWorkProgress(workId) };
    }
    return { done: false, blocked: true, progress: getWorkProgress(workId) };
  }

  /** Ghi nhận hoạt động học gần nhất cho thẻ "Tiếp tục học" (KHÔNG tự đánh dấu hoàn thành bước) */
  function recordStudyActivity({ workId, title, author = '', stepKey = 'read' }) {
    const wid = Number(workId);
    if (!wid || !title) return null;
    const scopeKey = getUserScopeKey();
    const st = touchStreak();
    const validStep = ALL_STEP_KEYS.includes(stepKey) ? stepKey : 'read';
    const now = new Date().toISOString();
    const j = ensureJourneyInState(st, wid, scopeKey);
    j.currentStep = validStep;
    j.updatedAt = now;
    if (validStep === 'read' && !j.reading.startedAt) j.reading.startedAt = now;

    st.lastActivity = {
      workId: wid,
      title: String(title),
      author: String(author || ''),
      stepKey: validStep,
      updatedAt: now,
    };
    saveState(st, scopeKey);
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

  /**
   * Đối chiếu & tính lại chính xác toàn bộ tiến độ tự động (derived) cho cả 7 bước:
   * - Bước 3 (analysis): có >= 1 phiếu phân tích hợp lệ trong artifacts
   * - Bước 4 (quiz): có lượt Quiz tác phẩm riêng (KHÔNG tính combined / archived)
   * - Bước 5 (outline): status === 'done' -> completed; 'draft' -> in_progress (KHÔNG completed!)
   * - Bước 6 (write): bản ghi MỚI NHẤT của đề: submitted/late/graded -> completed; revision -> needs_review; draft -> in_progress
   * - Bước 7 (selfReview): có bản tự đánh giá đã lưu trong artifacts
   * - Lũy đẳng (idempotent): chạy nhiều lần không làm hỏng hay nhân bản dữ liệu.
   */
  function syncDerivedProgress({ outlines = null, quizResults = null, submissions = null, tasks = [] } = {}) {
    const scopeKey = getUserScopeKey();
    const st = loadState(scopeKey);
    if (!st.workProgress || typeof st.workProgress !== 'object') st.workProgress = {};
    if (!st.journeys || typeof st.journeys !== 'object') st.journeys = {};
    let changed = false;

    const doneOutlines = new Map();
    const outlineInfoByWork = new Map();
    if (Array.isArray(outlines)) {
      const sortedOl = outlines
        .filter((o) => o && o.status !== 'archived' && Number(o.workId) > 0)
        .slice()
        .sort((a, b) => String(b.updatedAt || b.createdAt || '').localeCompare(String(a.updatedAt || a.createdAt || '')));
      sortedOl.forEach((o) => {
        const wid = String(Number(o.workId));
        if (!outlineInfoByWork.has(wid)) {
          outlineInfoByWork.set(wid, {
            id: o.id,
            title: o.title || '',
            state: isOutlineCompleted(o) ? 'completed' : 'in_progress',
          });
        }
        if (isOutlineCompleted(o)) {
          const ts = o.updatedAt || o.createdAt || new Date().toISOString();
          if (!doneOutlines.has(wid)) doneOutlines.set(wid, ts);
          outlineInfoByWork.get(wid).state = 'completed';
        }
      });
    }

    const doneQuizzes = new Map();
    const latestQuizByWork = new Map();
    if (Array.isArray(quizResults)) {
      const sortedQ = quizResults
        .filter((q) => isQuizCompletedForWork(q))
        .slice()
        .sort((a, b) => String(b.createdAt || b.updatedAt || '').localeCompare(String(a.createdAt || a.updatedAt || '')));
      sortedQ.forEach((q) => {
        const wid = String(Number(q.workId));
        const ts = q.createdAt || q.updatedAt || new Date().toISOString();
        if (!doneQuizzes.has(wid)) doneQuizzes.set(wid, ts);
        if (!latestQuizByWork.has(wid)) {
          const pct = q.total ? Math.round((Number(q.score || 0) / Number(q.total)) * 100) : 0;
          latestQuizByWork.set(wid, {
            attemptId: q.id || null,
            score: Number(q.score || 0),
            total: Number(q.total || 0),
            pct,
            completedAt: ts,
          });
        }
      });
    }

    const doneWrites = new Map();
    const writeInfoByWork = new Map();
    if (Array.isArray(submissions)) {
      const student = window.VF?.auth?.getCurrentUser();
      const assigned = student?.role === 'student' ? (tasks || []).filter(t => window.VF.isAssignedTask(t, student)) : (tasks || []);
      const taskWorkMap = new Map(assigned.map(t => [Number(t.id), Number(t.workId)]));
      const latestSubs =
        window.VF && window.VF.submissions
          ? window.VF.submissions.normalize(submissions, { includeDrafts: true, includeArchived: false }).latestList
          : submissions.filter((s) => s && s.status !== 'archived');

      latestSubs.forEach((s) => {
        if (student?.role === 'student' && Number(s.studentId) !== Number(student.id)) return;
        const widNum = taskWorkMap.get(Number(s.taskId));
        if (!(widNum > 0)) return;
        const wid = String(widNum);
        const stStr = String(s.status || '');
        const existing = writeInfoByWork.get(wid);
        const rank = (status) => (status === 'revision' ? 4 : isEssayCompleted({ status }) ? 3 : status === 'draft' ? 2 : 1);
        if (!existing || rank(stStr) > rank(existing.status)) {
          const writeState =
            stStr === 'revision' ? 'needs_review' : isEssayCompleted(s) ? 'completed' : stStr === 'draft' ? 'in_progress' : 'not_started';
          writeInfoByWork.set(wid, {
            id: s.id,
            taskId: s.taskId,
            status: stStr,
            score: typeof s.score === 'number' ? s.score : null,
            writeState,
          });
        }
        if (isEssayCompleted(s)) {
          const ts = s.submittedAt || s.updatedAt || s.createdAt || new Date().toISOString();
          if (!doneWrites.has(wid)) doneWrites.set(wid, ts);
        }
      });
      // Nếu tác phẩm có bài bị yêu cầu sửa lại (revision), ưu tiên trạng thái needs_review thay vì completed
      writeInfoByWork.forEach((info, wid) => {
        if (info.writeState === 'needs_review') {
          doneWrites.delete(wid);
        }
      });
    }

    const analysisWorks = new Map();
    const selfReviewWorks = new Map();
    (st.artifacts || []).forEach((a) => {
      const wid = String(Number(a.workId));
      if (a.artifactType === 'analysis_worksheet' && !analysisWorks.has(wid)) {
        analysisWorks.set(wid, a.updatedAt || a.createdAt);
      }
      if (a.artifactType === 'self_assessment') {
        if (!selfReviewWorks.has(wid)) selfReviewWorks.set(wid, []);
        selfReviewWorks.get(wid).push(a);
      }
    });

    const allWorkIds = new Set([
      ...Object.keys(st.workProgress),
      ...Object.keys(st.journeys),
      ...doneOutlines.keys(),
      ...outlineInfoByWork.keys(),
      ...doneQuizzes.keys(),
      ...doneWrites.keys(),
      ...writeInfoByWork.keys(),
      ...analysisWorks.keys(),
      ...selfReviewWorks.keys(),
    ]);

    const reconcileDerivedOnly = (workRec, stepKey, targetTs) => {
      const prev = normalizeStepEntry(workRec[stepKey], stepKey);
      const nextDerived = targetTs ? (prev && prev.derived ? prev.derived : targetTs) : null;
      const hadLegacy = Boolean(prev && prev.legacy);
      const hadManual = Boolean(prev && prev.manual);
      const prevDerived = prev ? prev.derived : null;

      if (hadLegacy || hadManual || prevDerived !== nextDerived) {
        changed = true;
      }

      if (nextDerived) {
        workRec[stepKey] = { manual: null, derived: nextDerived, legacy: null };
      } else if (workRec[stepKey]) {
        delete workRec[stepKey];
        changed = true;
      }
    };

    allWorkIds.forEach((wid) => {
      const workRec = st.workProgress[wid] && typeof st.workProgress[wid] === 'object' ? { ...st.workProgress[wid] } : {};
      const j = ensureJourneyInState(st, wid, scopeKey);

      reconcileDerivedOnly(workRec, 'analysis', analysisWorks.get(wid) || null);
      if (Array.isArray(outlines)) {
        reconcileDerivedOnly(workRec, 'outline', doneOutlines.get(wid) || null);
        const olInfo = outlineInfoByWork.get(wid);
        const nextOlState = olInfo ? olInfo.state : 'not_started';
        if (j.outlineState !== nextOlState || j.latestOutlineId !== (olInfo ? olInfo.id : null)) {
          j.outlineState = nextOlState;
          j.latestOutlineId = olInfo ? olInfo.id : null;
          j.latestOutlineTitle = olInfo ? olInfo.title : '';
          changed = true;
        }
      }

      if (Array.isArray(quizResults)) {
        reconcileDerivedOnly(workRec, 'quiz', doneQuizzes.get(wid) || null);
        const qInfo = latestQuizByWork.get(wid);
        if (qInfo && (!j.quizSummary || j.quizSummary.attemptId !== qInfo.attemptId)) {
          j.quizSummary = {
            ...(j.quizSummary || {}),
            ...qInfo,
            masteryLevel: Number(qInfo.total) <= 1 ? 'Kết quả lượt này' : qInfo.pct >= 85 ? 'Vững kiến thức' : qInfo.pct >= 65 ? 'Khá' : 'Cần ôn củng cố',
            weakCategories: (j.quizSummary && j.quizSummary.weakCategories) || [],
            categoryBreakdown: (j.quizSummary && j.quizSummary.categoryBreakdown) || {},
          };
          changed = true;
        }
      }

      if (Array.isArray(submissions)) {
        reconcileDerivedOnly(workRec, 'write', doneWrites.get(wid) || null);
        const wInfo = writeInfoByWork.get(wid);
        const nextWState = wInfo ? wInfo.writeState : 'not_started';
        const nextSubId = wInfo ? wInfo.id : null;
        const nextSubStatus = wInfo ? wInfo.status : '';
        const nextSubScore = wInfo ? wInfo.score : null;
        const nextTaskId = wInfo ? wInfo.taskId : null;
        if (
          j.writeState !== nextWState ||
          j.latestSubmissionId !== nextSubId ||
          j.latestSubmissionStatus !== nextSubStatus ||
          j.latestSubmissionScore !== nextSubScore ||
          j.latestTaskId !== nextTaskId
        ) {
          j.writeState = nextWState;
          j.latestSubmissionId = nextSubId;
          j.latestSubmissionStatus = nextSubStatus;
          j.latestSubmissionScore = nextSubScore;
          j.latestTaskId = nextTaskId;
          changed = true;
        }
      }

      // Đối chiếu sau khi đã cập nhật lượt nộp, không lấy phiếu cũ để cộng bước 7.
      const sr = (selfReviewWorks.get(wid) || []).find(a => reviewMatches(a, j));
      if ((sr?.artifactId || null) !== j.selfReviewId) {
        j.selfReviewId = sr?.artifactId || null;
        delete workRec.selfReview;
        changed = true;
      }
      reconcileDerivedOnly(workRec, 'selfReview', sr?.updatedAt || sr?.createdAt);
      if (Object.keys(workRec).length) {
        st.workProgress[wid] = workRec;
      } else if (st.workProgress[wid]) {
        delete st.workProgress[wid];
        changed = true;
      }
    });

    if (changed) {
      saveState(st, scopeKey, { silent: true });
    }
    return st;
  }

  /* ------------------------------------------------------------------------
     8. THÀNH PHẦN GIAO DIỆN HÀNH TRÌNH 7 BƯỚC THỐNG NHẤT (VĂNFLOW V3.0)
        Sử dụng chuẩn <progress> ring (Modern Web Guidance) + bảng màu Nord Frost × Aurora
     ------------------------------------------------------------------------ */
  function renderProgressRingHtml(pct, centerMain, centerSub = '', ariaLabel = 'Tiến độ học tập', size = 84) {
    const safePct = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
    const valText = centerSub ? `${centerMain} ${centerSub} (${safePct}%)` : `${centerMain} (${safePct}%)`;
    return `
      <div class="vf-ring-wrap" style="--ring-size:${size}px;">
        <progress
          class="vf-progress-ring sr-only"
          value="${safePct}"
          max="100"
          aria-label="${esc(ariaLabel)}"
          aria-valuetext="${esc(valText)}"
        ></progress>
        <div
          class="vf-ring-arc ${safePct >= 100 ? 'is-complete' : ''}"
          aria-hidden="true"
          style="--value:${safePct}; --size:${size}px;"
        ></div>
        <div class="vf-ring-content" aria-hidden="true">
          <strong class="vf-ring-main">${esc(centerMain)}</strong>
          ${centerSub ? `<span class="vf-ring-sub">${esc(centerSub)}</span>` : ''}
        </div>
      </div>
    `;
  }

  /**
   * Thành phần thanh Hành trình 7 bước dùng chung cho tất cả trang học (Tác phẩm, Quiz, Dàn ý, Viết, Tự đánh giá).
   * - Không có nút đánh dấu thủ công tùy tiện ở các bước 3–7.
   * - Hiển thị vòng tròn tiến độ + 7 chặng nối tiếp nhau + thẻ gợi ý Bước tiếp theo.
   */
  function renderWorkStudyPath(hostEl, work, options = {}) {
    if (!hostEl || !work) return;
    const activeStep = ALL_STEP_KEYS.includes(options.activeStep) ? options.activeStep : 'read';
    const user = window.VF && window.VF.auth ? window.VF.auth.getCurrentUser() : null;
    const isStudent = typeof options.isStudent === 'boolean' ? options.isStudent : Boolean(user && user.role === 'student');
    const onSelectInPageStep = typeof options.onSelectInPageStep === 'function' ? options.onSelectInPageStep : null;
    const inPageKeys = Array.isArray(options.inPageSteps) ? options.inPageSteps : ['read', 'map', 'analysis'];

    function render() {
      const prog = getWorkProgress(work.id, options.writingContext);
      const nextStep = prog.nextStep;
      const nextHref = getStepUrl(work.id, nextStep.key, isStudent);
      const current = prog.steps.find(s => s.key === activeStep);
      const expanded = hostEl.querySelector('details')?.open || false;
      const nextIsInPage = Boolean(onSelectInPageStep && inPageKeys.includes(nextStep.key));

      hostEl.innerHTML = `
        <section class="vf-journey-bar card" aria-label="Hành trình 7 bước học tác phẩm ${esc(work.title)}">
          <div class="vf-journey-bar__head">
            <div class="vf-journey-bar__meta">
              ${renderProgressRingHtml(prog.pct, `${prog.doneCount}/${prog.total}`, '', `Tiến độ học tác phẩm ${work.title}`, 58)}
              <div style="min-width:0;">
                <div class="vf-journey-bar__eyebrow">Bước ${current.number}/7 · ${esc(current.compactShort)} · ${esc(work.title)}</div>
                <div class="vf-journey-bar__summary">
                  ${
                    prog.isAllCompleted
                      ? '<strong>Hoàn thành 7/7 bước (100%)</strong> — Bạn đã chinh phục trọn vẹn tác phẩm này!'
                      : `Hoàn thành <strong>${prog.doneCount}/${prog.total} bước (${prog.pct}%)</strong> · Gợi ý: <strong>${nextStep.number}. ${esc(nextStep.short)}</strong>`
                  }
                </div>
              </div>
            </div>

            <div class="vf-journey-bar__cta">
              ${
                nextIsInPage
                  ? `<button type="button" class="btn btn--primary btn--sm" data-sp-inpage="${esc(nextStep.key)}">${prog.isAllCompleted ? 'Xem lại hành trình' : `Tiếp: ${esc(nextStep.compactShort)} →`}</button>`
                  : `<a class="btn btn--primary btn--sm" href="${nextHref}">${prog.isAllCompleted ? 'Xem Tự đánh giá →' : `Tiếp: ${esc(nextStep.compactShort)} →`}</a>`
              }
            </div>
          </div>

          <details class="vf-fold vf-journey-steps" ${expanded ? 'open' : ''}>
            <summary>Xem 7 bước</summary>
          <ol class="vf-stepper-7" aria-label="Danh sách 7 bước học tác phẩm">
            ${prog.steps
              .map((step) => {
                const isCurrent = step.key === activeStep;
                const lockedForGuest = Boolean(step.requiresStudent && !isStudent);
                const href = getStepUrl(work.id, step.key, isStudent);
                const useInPageBtn = Boolean(onSelectInPageStep && inPageKeys.includes(step.key));
                const stateCls = [
                  `is-state-${step.state}`,
                  step.done ? 'is-done' : '',
                  isCurrent ? 'is-active' : '',
                  lockedForGuest ? 'is-guest-note' : '',
                ]
                  .filter(Boolean)
                  .join(' ');
                const nodeContent = step.done
                  ? (window.VF ? window.VF.icon('check') : '✓')
                  : String(step.number);
                const statusText = lockedForGuest
                  ? 'Đăng nhập HS'
                  : isCurrent && !step.done && step.state !== 'needs_review'
                    ? 'Đang học'
                    : step.stateLabel;
                const innerHtml = `
                  <span class="vf-stepper-7__node" aria-hidden="true">${nodeContent}</span>
                  <span class="vf-stepper-7__card">
                    <span class="vf-stepper-7__icon" aria-hidden="true">${window.VF ? window.VF.icon(step.icon) : ''}</span>
                    <span class="vf-stepper-7__name">${step.number}. ${esc(step.compactShort)}</span>
                    <span class="vf-stepper-7__pill">${esc(statusText)}</span>
                  </span>
                `;

                if (useInPageBtn) {
                  return `
                    <li class="vf-stepper-7__item ${stateCls}">
                      <button
                        type="button"
                        class="vf-stepper-7__link ${stateCls}"
                        data-sp-inpage="${esc(step.key)}"
                        ${isCurrent ? 'aria-current="step"' : ''}
                      >${innerHtml}</button>
                    </li>
                  `;
                }
                return `
                  <li class="vf-stepper-7__item ${stateCls}">
                    <a
                      class="vf-stepper-7__link ${stateCls}"
                      href="${href}"
                      ${isCurrent ? 'aria-current="step"' : ''}
                    >${innerHtml}</a>
                  </li>
                `;
              })
              .join('')}
          </ol>
          </details>
        </section>
      `;

      hostEl.querySelectorAll('[data-sp-inpage]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (onSelectInPageStep) onSelectInPageStep(btn.dataset.spInpage);
        });
      });

      // Cuộn nhẹ bước hiện tại vào vùng nhìn thấy trên mobile (chỉ cuộn container ngang, không giật trang)
      const disclosure = hostEl.querySelector('details');
      const alignStep = () => {
        const strip = disclosure.querySelector('ol');
        const item = strip.querySelector('[aria-current="step"]')?.closest('li');
        if (item && disclosure.open) strip.scrollLeft = item.offsetLeft - (strip.clientWidth - item.offsetWidth) / 2;
      };
      disclosure.addEventListener('toggle', alignStep);
      if (expanded) requestAnimationFrame(alignStep);
    }

    render();
  }

  /**
   * Trung tâm "Hành trình học tập" 7 bước đầy đủ cho Student Dashboard (lấy cảm hứng bố cục từ 4 ảnh demo):
   * - Khối tác phẩm đang học + Vòng tròn tiến độ (X/7 bước hoàn thành)
   * - Đường lộ trình 7 bước nối tiếp nhau + Thẻ "Bước tiếp theo" bên phải
   * - 3 thẻ tóm tắt học liệu (Ghi chú & Phân tích / Điểm Quiz gần nhất / Dàn ý gần nhất)
   * - Dải "Gợi ý học tập" ngữ cảnh + Khối Tổng kết hoàn thành 7/7 khi đạt đủ 7 bước!
   */
  function renderJourneyHub(hostEl, work, options = {}) {
    if (!hostEl || !work) return;
    const works = Array.isArray(options.works) ? options.works : [];
    const genreName = options.genreName || 'Ngữ văn THPT';
    const isStudent = options.isStudent !== false;
    const onChangeWork = typeof options.onChangeWork === 'function' ? options.onChangeWork : null;
    const prog = getWorkProgress(work.id);
    const nextStep = prog.nextStep;
    const nextHref = getStepUrl(work.id, nextStep.key, isStudent);
    const rec = prog.recommendation;
    const recHref = getStepUrl(work.id, rec.stepKey, isStudent);
    const quizSum = prog.journey && prog.journey.quizSummary;
    const selfRev = getSelfAssessment(work.id);
    const nextWorkSuggestion = works.find((w) => Number(w.id) !== Number(work.id) && !getWorkProgress(w.id).isAllCompleted) || null;

    const volShort = work.textbookVolume
      ? String(work.textbookVolume).replace(/^SGK Ngữ văn\s*/i, 'Lớp ').replace(/\s*—\s*/g, ' · ')
      : `Lớp ${work.gradeLevel || '10–12'}`;

    hostEl.innerHTML = `
      <section class="vf-hub card card--heritage mb-3" aria-labelledby="vfJourneyHubTitle">
        <div class="vf-hub__header">
          <div>
            <span class="vf-hub__eyebrow">Hành trình học tập 7 bước</span>
            <h2 id="vfJourneyHubTitle" class="vf-hub__title">Khám phá – Phân tích – Luyện viết theo lộ trình khoa học</h2>
          </div>
          ${
            works.length > 1 && onChangeWork
              ? `
            <div class="vf-hub__picker">
              <label class="sr-only" for="vfHubWorkSelect">Chọn tác phẩm theo dõi hành trình 7 bước</label>
              <select id="vfHubWorkSelect" class="util-select">
                ${works
                  .map((w) => {
                    const wp = getWorkProgress(w.id);
                    return `<option value="${w.id}" ${Number(w.id) === Number(work.id) ? 'selected' : ''}>${esc(w.title)} (${wp.doneCount}/7)</option>`;
                  })
                  .join('')}
              </select>
            </div>
          `
              : ''
          }
        </div>

        <div class="vf-hub__work-card">
          <div class="vf-hub__work-main">
            <div class="vf-hub__cover">
              ${
                work.coverImage
                  ? `<img src="${window.VF ? window.VF.asset(work.coverImage) : work.coverImage}" alt="Bìa tác phẩm ${esc(work.title)}">`
                  : window.VF
                    ? window.VF.renderBookCover(work, genreName, { size: 'compact' })
                    : ''
              }
            </div>
            <div class="vf-hub__work-info">
              <span class="badge badge--primary mb-1">Tác phẩm đang học</span>
              <h3 class="vf-hub__work-name">${esc(work.title)}</h3>
              <p class="text-sm text-muted" style="margin:2px 0 0;">— ${esc(work.author)}</p>
            </div>
          </div>

          <div class="vf-hub__work-meta">
            <div class="vf-hub__meta-col">
              <span class="vf-hub__meta-lbl">${window.VF ? window.VF.icon('book') : ''} Khối / Tập SGK</span>
              <strong>${esc(volShort)}</strong>
            </div>
            <div class="vf-hub__meta-col">
              <span class="vf-hub__meta-lbl">${window.VF ? window.VF.icon('tag') : ''} Thể loại</span>
              <strong>${esc(genreName)}</strong>
            </div>
          </div>

          <div class="vf-hub__ring-box">
            ${renderProgressRingHtml(prog.pct, `${prog.doneCount}/${prog.total}`, '', `Tiến độ ${work.title}`, 76)}
            <div>
              <strong style="display:block; font-size:0.98rem; color:var(--text-heading);">bước hoàn thành</strong>
              <span class="text-sm text-muted">
                ${prog.isAllCompleted ? 'Hoàn tất 100% lộ trình!' : `${prog.pct}% · Cố gắng tiếp tục nhé!`}
              </span>
            </div>
          </div>
        </div>

        <div class="vf-hub__main-grid">
          <ol class="vf-stepper-7 vf-stepper-7--hub" aria-label="7 bước học tác phẩm ${esc(work.title)}">
            ${prog.steps
              .map((step) => {
                const isNext = step.key === nextStep.key && !prog.isAllCompleted;
                const stateCls = [
                  `is-state-${step.state}`,
                  step.done ? 'is-done' : '',
                  isNext ? 'is-active' : '',
                ]
                  .filter(Boolean)
                  .join(' ');
                const nodeContent = step.done
                  ? (window.VF ? window.VF.icon('check') : '✓')
                  : String(step.number);
                return `
                  <li class="vf-stepper-7__item ${stateCls}">
                    <a class="vf-stepper-7__link ${stateCls}" href="${getStepUrl(work.id, step.key, isStudent)}">
                      <span class="vf-stepper-7__node" aria-hidden="true">${nodeContent}</span>
                      <span class="vf-stepper-7__card">
                        <span class="vf-stepper-7__icon" aria-hidden="true">${window.VF ? window.VF.icon(step.icon) : ''}</span>
                        <span class="vf-stepper-7__name">${step.number}. ${esc(step.compactShort)}</span>
                        <span class="vf-stepper-7__pill">${esc(step.stateLabel)}</span>
                      </span>
                    </a>
                  </li>
                `;
              })
              .join('')}
          </ol>

          <aside class="vf-hub__next-card" aria-label="Bước tiếp theo được gợi ý">
            <div class="vf-hub__next-head">
              ${window.VF ? window.VF.icon('target') : ''}
              <span>Bước tiếp theo</span>
            </div>
            <div class="vf-hub__next-step-num">Bước ${nextStep.number} / 7</div>
            <p class="vf-hub__next-desc">${esc(nextStep.nextActionLabel)}</p>
            <a class="btn btn--primary btn--sm" style="width:100%;" href="${nextHref}">
              ${prog.isAllCompleted ? 'Xem lại Tự đánh giá →' : 'Tiếp tục học →'}
            </a>
          </aside>
        </div>

        <div class="vf-hub__artifacts-row">
          <a class="vf-hub__stat-tile" href="${getStepUrl(work.id, 'analysis', isStudent)}">
            <span class="vf-hub__stat-icon is-teal" aria-hidden="true">${window.VF ? window.VF.icon('bookmark') : ''}</span>
            <span class="vf-hub__stat-body">
              <span class="vf-hub__stat-lbl">Ghi chú &amp; Phân tích đã lưu</span>
              <strong>${prog.artifactCounts.totalSaved} học liệu</strong>
            </span>
            <span class="vf-hub__stat-arrow" aria-hidden="true">›</span>
          </a>

          <a class="vf-hub__stat-tile" href="${getStepUrl(work.id, 'quiz', isStudent)}">
            <span class="vf-hub__stat-icon is-amber" aria-hidden="true">${window.VF ? window.VF.icon('award') : ''}</span>
            <span class="vf-hub__stat-body">
              <span class="vf-hub__stat-lbl">Điểm Quiz gần nhất</span>
              <strong>${quizSum && quizSum.total > 0 ? `${quizSum.pct}% (${quizSum.score}/${quizSum.total})` : 'Chưa làm Quiz'}</strong>
            </span>
            <span class="vf-hub__stat-arrow" aria-hidden="true">›</span>
          </a>

          <a class="vf-hub__stat-tile" href="${getStepUrl(work.id, 'outline', isStudent)}">
            <span class="vf-hub__stat-icon is-blue" aria-hidden="true">${window.VF ? window.VF.icon('list') : ''}</span>
            <span class="vf-hub__stat-body">
              <span class="vf-hub__stat-lbl">Dàn ý gần nhất</span>
              <strong>${prog.journey.latestOutlineTitle ? esc(prog.journey.latestOutlineTitle) : prog.journey.outlineState === 'completed' ? 'Đã hoàn thành' : 'Chưa tạo dàn ý'}</strong>
            </span>
            <span class="vf-hub__stat-arrow" aria-hidden="true">›</span>
          </a>
        </div>

        <div class="vf-hub__tip-banner">
          <div class="vf-hub__tip-text">
            <span class="vf-hub__tip-icon" aria-hidden="true">${window.VF ? window.VF.icon('bulb') : ''}</span>
            <div>
              <strong>${esc(rec.title)}</strong>
              <p class="text-sm text-muted" style="margin:2px 0 0;">${esc(rec.text)}</p>
            </div>
          </div>
          <a class="btn btn--sm" href="${recHref}">${esc(rec.ctaLabel)}</a>
        </div>

        ${
          prog.isAllCompleted
            ? `
          <div class="vf-completed-summary" role="region" aria-label="Tổng kết hoàn thành 7/7 bước tác phẩm ${esc(work.title)}">
            <div class="flex-between mb-2" style="flex-wrap:wrap; gap:10px;">
              <div>
                <span class="badge badge--success mb-1">✓ Hoàn thành xuất sắc 7 / 7 bước</span>
                <h3 class="card__title" style="margin:0;">Tổng kết hành trình học “${esc(work.title)}”</h3>
              </div>
              <div class="flex-gap">
                <a class="btn btn--sm" href="${getStepUrl(work.id, 'selfReview', isStudent)}">Xem bản Tự đánh giá</a>
                ${
                  nextWorkSuggestion
                    ? `<a class="btn btn--primary btn--sm" href="${getStepUrl(nextWorkSuggestion.id, 'read', isStudent)}">Học tác phẩm tiếp: ${esc(nextWorkSuggestion.title)} →</a>`
                    : ''
                }
              </div>
            </div>
            <div class="grid-3 text-sm">
              <div class="outline-item" style="margin:0;">
                <strong>Học liệu đã tạo</strong>
                <div class="text-muted mt-1">${prog.artifactCounts.analysis} phiếu phân tích · ${prog.artifactCounts.notes} ghi chú · ${prog.artifactCounts.quotations} trích dẫn · ${prog.artifactCounts.mapInsights} điểm nhấn bản đồ.</div>
              </div>
              <div class="outline-item" style="margin:0;">
                <strong>Kết quả Quiz</strong>
                <div class="text-muted mt-1">${quizSum && quizSum.total ? `${quizSum.score}/${quizSum.total} câu đúng (${quizSum.pct}%) — ${esc(quizSum.masteryLevel || 'Đã hoàn thành')}.` : 'Đã hoàn thành lượt kiểm tra kiến thức.'}</div>
              </div>
              <div class="outline-item" style="margin:0;">
                <strong>Viết bài &amp; Tự đánh giá</strong>
                <div class="text-muted mt-1">
                  ${typeof prog.journey.latestSubmissionScore === 'number' ? `Điểm GV: <strong>${prog.journey.latestSubmissionScore.toFixed(2)}/10</strong> · ` : 'Bài viết đã nộp · '}
                  ${selfRev && selfRev.data && typeof selfRev.data.selfTotalScore === 'number' ? `Tự đánh giá: <strong>${selfRev.data.selfTotalScore.toFixed(2)}/10</strong>` : 'Đã hoàn thành đúc kết.'}
                </div>
              </div>
            </div>
          </div>
        `
            : ''
        }
      </section>
    `;

    const sel = hostEl.querySelector('#vfHubWorkSelect');
    if (sel && onChangeWork) {
      sel.addEventListener('change', () => onChangeWork(Number(sel.value)));
    }
  }

  /**
   * Thẻ "Tiếp tục học" cho Trang chủ & Dashboard (V3.0 — 7 bước):
   * Hiển thị rõ: "Bạn đang học <Tác phẩm> · Tiến độ: X/7 bước · Bước tiếp theo gợi ý: <Next Step>"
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
    const recommendedStep = prog.isAllCompleted
      ? prog.steps[prog.steps.length - 1]
      : !isStudent && prog.nextStep.requiresStudent
        ? (prog.steps.find((s) => !s.done && !s.requiresStudent) || prog.nextStep)
        : prog.nextStep;
    const ctaHref = getStepUrl(activity.workId, recommendedStep.key, isStudent);
    const ctaLabel = prog.isAllCompleted ? 'Xem tổng kết hành trình →' : 'Tiếp tục học →';

    hostEl.hidden = false;
    hostEl.innerHTML = `
      <section class="card card--heritage continue-card" aria-labelledby="vfContinueTitle">
        <div class="continue-card__ring">
          ${renderProgressRingHtml(prog.pct, `${prog.doneCount}/${prog.total}`, '', `Tiến độ học ${title}`, 68)}
        </div>
        <div class="continue-card__main">
          <div class="continue-card__eyebrow">
            ${window.VF ? window.VF.icon('bookmark') : ''}
            <span>Bạn đang học</span>
            <span class="continue-card__count">Tiến độ: ${prog.doneCount}/${prog.total} bước (${prog.pct}%)</span>
          </div>
          <h2 id="vfContinueTitle" class="continue-card__title">${esc(title)}${author ? ` <span class="text-sm text-muted" style="font-weight:500;">— ${esc(author)}</span>` : ''}</h2>
          <p class="text-sm text-muted continue-card__meta">
            ${
              prog.isAllCompleted
                ? 'Bạn đã hoàn thành trọn vẹn <strong>7/7 bước</strong> của tác phẩm này!'
                : `Bước tiếp theo gợi ý: <strong>${recommendedStep.number}. ${esc(recommendedStep.nextActionLabel)}</strong>${!isStudent && recommendedStep.requiresStudent ? ' (cần đăng nhập Học sinh)' : ''}`
            }
          </p>
          <div class="continue-card__dots" aria-label="Tiến độ 7 bước của tác phẩm">
            ${prog.steps
              .map((s) => {
                const isRec = s.key === recommendedStep.key && !prog.isAllCompleted;
                return `<span class="continue-card__pill ${s.done ? 'is-done' : ''} ${isRec ? 'is-current' : ''} ${s.state === 'needs_review' ? 'is-review' : ''}">${s.done && window.VF ? window.VF.icon('check') : `<span>${s.number}.</span>`}<span>${esc(s.compactShort)}</span></span>`;
              })
              .join('')}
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

  /**
   * Dải giới thiệu "Lộ trình học một tác phẩm theo 7 bước khoa học" cho Trang chủ (index.html).
   */
  function renderHomepageJourneyPreview(hostEl, options = {}) {
    if (!hostEl) return;
    const user = window.VF && window.VF.auth ? window.VF.auth.getCurrentUser() : null;
    const isStudent = Boolean(user && user.role === 'student');
    const saved = getLastStudyActivity();
    const targetWorkId = Number(options.workId || (saved && saved.workId) || 1);
    const prog = getWorkProgress(targetWorkId);

    hostEl.innerHTML = `
      <section class="vf-home-journey card card--heritage mb-3" aria-labelledby="vfHomeJourneyTitle">
        <div class="flex-between mb-2" style="flex-wrap:wrap; gap:10px;">
          <div>
            <span class="vf-hub__eyebrow">Lộ trình học một tác phẩm</span>
            <h2 id="vfHomeJourneyTitle" style="font-size:1.35rem; margin:2px 0 4px;">Hành trình 7 bước liên kết — Từ đọc hiểu đến tự đánh giá</h2>
            <p class="text-sm text-muted" style="margin:0;">Mỗi bước tạo ra học liệu thật được mang thẳng sang bước kế tiếp: ghi chú đọc, điểm nhấn bản đồ, phiếu phân tích, dàn ý và bài viết.</p>
          </div>
          <a class="btn btn--primary btn--sm" href="${getStepUrl(targetWorkId, isStudent ? prog.nextStep.key : 'read', isStudent)}">
            ${isStudent ? `Bắt đầu từ Bước ${prog.nextStep.number} →` : 'Trải nghiệm Bước 1 ngay →'}
          </a>
        </div>

        <ol class="vf-stepper-7 vf-stepper-7--home" aria-label="Tổng quan 7 bước học một tác phẩm trên VănFlow">
          ${prog.steps
            .map((step) => {
              const href = getStepUrl(targetWorkId, step.key, isStudent);
              const lockedNote = step.requiresStudent && !isStudent;
              const stateCls = [
                step.done ? 'is-done' : '',
                step.key === prog.nextStep.key && !prog.isAllCompleted ? 'is-active' : '',
              ]
                .filter(Boolean)
                .join(' ');
              return `
                <li class="vf-stepper-7__item ${stateCls}">
                  <a class="vf-stepper-7__link ${stateCls}" href="${href}">
                    <span class="vf-stepper-7__node" aria-hidden="true">${step.done && window.VF ? window.VF.icon('check') : step.number}</span>
                    <span class="vf-stepper-7__card">
                      <span class="vf-stepper-7__icon" aria-hidden="true">${window.VF ? window.VF.icon(step.icon) : ''}</span>
                      <span class="vf-stepper-7__name">${step.number}. ${esc(step.compactShort)}</span>
                      <span class="vf-stepper-7__sub">${esc(step.subtitle)}</span>
                      <span class="vf-stepper-7__pill">${esc(lockedNote ? 'Tài khoản HS' : step.done ? 'Đã xong' : step.stateLabel)}</span>
                    </span>
                  </a>
                </li>
              `;
            })
            .join('')}
        </ol>
      </section>
    `;
  }

  window.VFToolkit = {
    STUDY_STEPS,
    STAGE_STATE_META,
    ANALYSIS_CATEGORIES,
    QUIZ_CATEGORIES,
    SELF_RUBRIC_CRITERIA,
    SELF_RUBRIC_LEVELS,
    PROGRESS_SCHEMA_VERSION,
    COMPLETION_RULES: {
      isOutlineCompleted,
      isEssayCompleted,
      isQuizCompletedForWork,
    },
    isOutlineCompleted,
    isEssayCompleted,
    isQuizCompletedForWork,
    getUserScopeKey,
    getNotebookStorageKey,
    loadState,
    saveState,
    inspectLegacyNotebook,
    importLegacyNotebook,
    dismissLegacyNotebook,
    hasCorruptedBackup,
    getCorruptedBackupRaw,
    clearCorruptedBackup,
    exportNotebookJson,
    downloadNotebookJson,
    importNotebookJson,
    touchStreak,
    isBookmarked,
    toggleBookmark,
    copyText,
    getStepDef,
    getStepUrl,
    getJourney,
    getWorkArtifacts,
    saveArtifact,
    deleteArtifact,
    recordReadingProgress,
    confirmReadingComplete,
    unconfirmReadingComplete,
    recordMapExploration,
    confirmMapExploration,
    saveMapInsight,
    saveAnalysisWorksheet,
    deleteAnalysisWorksheet: deleteArtifact,
    saveQuizWorkSummary,
    saveSelfAssessment,
    getSelfAssessment,
    getWorkProgress,
    summarizeAllWorksProgress,
    markWorkStep,
    toggleWorkStep,
    recordStudyActivity,
    getLastStudyActivity,
    clearLastStudyActivity,
    syncDerivedProgress,
    renderProgressRingHtml,
    renderWorkStudyPath,
    renderJourneyHub,
    renderContinueLearningCard,
    renderHomepageJourneyPreview,
    renderCloseReading,
    renderCompareWorks,
    renderStudyToolkitHub,
    renderFlashcardsDeck,
    analyzeEssay,
    renderWritingAssistant,
  };
})(window, document);
