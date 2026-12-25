/* ==========================================================================
   VĂNFLOW — CHATBOT GIA SƯ NGỮ VĂN AI LIÊN KẾT TRỰC TIẾP GEMINI (ai-chatbot.js)
   --------------------------------------------------------------------------
   - Nút tròn thu gọn ở góc dưới bên phải, nhấp để mở cửa sổ hỏi đáp mượt mà.
   - Kết nối trực tiếp Google Gemini REST API (gemini-2.5-flash / gemini-2.0-flash)
     bằng API Key người dùng tự lưu cục bộ trên trình duyệt (localStorage — KHÔNG
     lộ khóa trong mã nguồn repo).
   - Tự động nhận diện ngữ cảnh trang hiện tại (tác phẩm đang đọc, đề viết đang
     soạn) và tự động dự phòng sang Trợ lý Ngữ văn cục bộ (tra cứu 50 tác phẩm
     SGK, 12 biện pháp tu từ, kho lý luận & dẫn chứng) khi chưa nhập API Key.
   ========================================================================== */

(function (window, document) {
  'use strict';

  const KEY_STORAGE = 'vanflow_gemini_api_key';
  const MODEL_STORAGE = 'vanflow_gemini_model';
  const MODELS_CACHE_STORAGE = 'vanflow_gemini_models_cache_v1';
  const CHAT_STORAGE = 'vanflow_ai_chat_history_v1';
  const DEFAULT_MODEL = 'gemini-3.8-flash';
  const FALLBACK_CHAIN = [
    'gemini-3.8-flash',
    'gemini-flash-latest',
    'gemini-3.5-flash-lite',
    'gemini-2.5-flash',
  ];
  const RETIRED_MODELS = new Set(['gemini-2.0-flash', 'gemini-1.5-flash', 'gemini-1.5-pro', 'gemini-pro']);

  const SYSTEM_INSTRUCTION = [
    'Bạn là Gia sư AI chuyên môn Ngữ văn THPT trên nền tảng VănFlow (Việt Nam).',
    'Phong cách: thân thiện, rõ ràng, thực dụng, chuẩn kiến thức 6 tập SGK Ngữ văn 10-11-12 và cấu trúc đề thi Tốt nghiệp THPT 2025-2026 (Đọc hiểu 4đ ngữ liệu ngoài SGK + Đoạn 200 chữ 2đ + Bài 600 chữ 4đ).',
    'Khi học sinh hỏi về tác phẩm, nhân vật, biện pháp tu từ, mở bài/kết bài hay nhờ góp ý bài viết: hãy trình bày ngắn gọn có gạch đầu dòng, nêu rõ dẫn chứng xác thực và gợi ý cách viết nâng điểm 8-9+.',
    'Trả lời bằng tiếng Việt tự nhiên, súc tích (ưu tiên dưới 260 từ trừ khi người dùng yêu cầu phân tích dài).',
  ].join(' ');

  function esc(str) {
    return String(str ?? '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[ch]));
  }

  /** Chuyển đổi Markdown cơ bản sang HTML an toàn 100% chống XSS (luôn thoát HTML trước khi tạo thẻ) */
  function renderSafeMarkdown(rawText) {
    const safe = esc(String(rawText ?? ''));
    const lines = safe.split(/\r?\n/);
    let html = '';
    let inList = false;

    const formatInline = (s) =>
      s
        .replace(/`([^`\n]+?)`/g, '<code>$1</code>')
        .replace(/\*\*([^*\n]+?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*([^*\n]+?)\*/g, '<em>$1</em>');

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) {
        if (inList) {
          html += '</ul>';
          inList = false;
        }
        continue;
      }
      if (/^[-•*]\s+/.test(trimmed)) {
        if (!inList) {
          html += '<ul>';
          inList = true;
        }
        html += `<li>${formatInline(trimmed.replace(/^[-•*]\s+/, ''))}</li>`;
      } else {
        if (inList) {
          html += '</ul>';
          inList = false;
        }
        html += `<p>${formatInline(trimmed)}</p>`;
      }
    }
    if (inList) html += '</ul>';
    return html || `<p>${safe}</p>`;
  }

  function getApiKey() {
    try { return (localStorage.getItem(KEY_STORAGE) || '').trim(); } catch (_) { return ''; }
  }

  function setApiKey(val) {
    try {
      const clean = String(val || '').trim();
      if (clean) localStorage.setItem(KEY_STORAGE, clean);
      else localStorage.removeItem(KEY_STORAGE);
    } catch (_) {}
  }

  function getModel() {
    try {
      const saved = (localStorage.getItem(MODEL_STORAGE) || '').trim();
      if (!saved || RETIRED_MODELS.has(saved)) return DEFAULT_MODEL;
      return saved;
    } catch (_) {
      return DEFAULT_MODEL;
    }
  }

  function setModel(m) {
    try {
      const clean = String(m || DEFAULT_MODEL).replace(/^models\//, '').trim();
      localStorage.setItem(MODEL_STORAGE, clean || DEFAULT_MODEL);
    } catch (_) {}
  }

  function getCachedModels() {
    try {
      const raw = localStorage.getItem(MODELS_CACHE_STORAGE);
      const parsed = raw ? JSON.parse(raw) : null;
      if (Array.isArray(parsed) && parsed.length) return parsed;
    } catch (_) {}
    return [...FALLBACK_CHAIN];
  }

  function saveCachedModels(list) {
    try {
      if (Array.isArray(list) && list.length) {
        localStorage.setItem(MODELS_CACHE_STORAGE, JSON.stringify(list.slice(0, 10)));
      }
    } catch (_) {}
  }

  /** Tự động hỏi Google ListModels để lấy danh sách model đang hoạt động mới nhất (gửi khóa qua header x-goog-api-key) */
  async function discoverGeminiModels(apiKey) {
    const url = 'https://generativelanguage.googleapis.com/v1beta/models';
    const res = await fetch(url, {
      method: 'GET',
      headers: { 'x-goog-api-key': apiKey },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = (data.error && data.error.message) || `HTTP ${res.status}`;
      const err = new Error(msg);
      err.status = res.status;
      throw err;
    }
    const rawModels = Array.isArray(data.models) ? data.models : [];
    const usable = rawModels
      .filter((m) => {
        const methods = m.supportedGenerationMethods || [];
        const id = String(m.name || '').replace(/^models\//, '');
        if (!methods.includes('generateContent')) return false;
        if (!id.startsWith('gemini-')) return false;
        if (RETIRED_MODELS.has(id)) return false;
        if (/(tts|image|audio|embedding|veo|imagen|aqa|robotics|computer-use|deep-research)/i.test(id)) return false;
        return true;
      })
      .map((m) => String(m.name || '').replace(/^models\//, ''));

    // Xếp hạng ưu tiên: flash mới nhất lên đầu -> flash-lite -> pro
    const score = (id) => {
      if (id === 'gemini-3.8-flash') return 1000;
      if (id === 'gemini-flash-latest') return 950;
      const verMatch = id.match(/^gemini-(\d+(?:\.\d+)?)/);
      const ver = verMatch ? parseFloat(verMatch[1]) * 100 : 100;
      const flashBonus = id.includes('flash') ? 60 : 20;
      const litePenalty = id.includes('lite') ? -10 : 0;
      const expPenalty = /(exp|preview|001|002)/.test(id) ? -15 : 0;
      return ver + flashBonus + litePenalty + expPenalty;
    };

    usable.sort((a, b) => score(b) - score(a));
    if (usable.length) saveCachedModels(usable);
    return usable;
  }

  function loadHistory() {
    try {
      const raw = sessionStorage.getItem(CHAT_STORAGE);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr) && arr.length) return arr;
      }
    } catch (_) {}
    return [
      {
        id: 'welcome',
        role: 'bot',
        source: 'VănFlow AI',
        text: 'Chào bạn! Mình là **Gia sư VănFlow AI** kết nối trực tiếp với **Google Gemini**.\n- Nhập câu hỏi về tác phẩm, nhân vật, biện pháp tu từ, mở bài hoặc nhờ sửa đoạn văn ngay bên dưới.\n- Bấm nút **Cài đặt** trên thanh tiêu đề để dán **Gemini API Key** miễn phí và bật trả lời trực tiếp từ Gemini nhé!',
      },
    ];
  }

  function saveHistory(list) {
    try {
      sessionStorage.setItem(CHAT_STORAGE, JSON.stringify(list.slice(-24)));
    } catch (_) {}
  }

  /** Đọc ngữ cảnh trang hiện tại để trợ lý trả lời đúng trọng tâm bài học */
  function detectPageContext() {
    const path = window.location.pathname.replace(/\\/g, '/');
    const titleEl = document.querySelector(
      '#studentWorkHost h1, #studentWorkHost h2, #previewMainHost h1, #previewMainHost h2, #writingEditorHost h2, #writingEditorHost h3'
    );
    const essayTa = document.getElementById('essayContent');
    const ctxParts = [];

    if (path.includes('student-writing')) {
      ctxParts.push('Người dùng đang ở màn hình Viết bài nghị luận.');
      if (titleEl) ctxParts.push(`Đề bài đang mở: "${titleEl.textContent.trim()}".`);
      if (essayTa && essayTa.value.trim()) {
        ctxParts.push(`Đoạn bài viết hiện tại (${essayTa.value.trim().split(/\s+/).length} từ): "${essayTa.value.trim().slice(0, 900)}"`);
      }
    } else if (path.includes('student-work-view') || path.includes('visitor-preview')) {
      ctxParts.push('Người dùng đang đọc & phân tích tác phẩm.');
      if (titleEl) ctxParts.push(`Tác phẩm đang xem: "${titleEl.textContent.trim()}".`);
    } else if (path.includes('student-outline')) {
      ctxParts.push('Người dùng đang lập dàn ý 3 bước.');
    } else if (path.includes('student-quiz')) {
      ctxParts.push('Người dùng đang ôn tập Quiz & Flashcards.');
    }
    return ctxParts.join(' ');
  }

  function getQuickPrompts() {
    const path = window.location.pathname.replace(/\\/g, '/');
    if (path.includes('student-writing')) {
      return [
        'Gợi ý mở bài hay cho đề này',
        'Rà soát đoạn bài viết tôi đang soạn',
        'Cho 2 nhận định lý luận văn học đắt giá',
        'Gợi ý dẫn chứng NLXH ngắn gọn',
      ];
    }
    if (path.includes('student-work-view') || path.includes('visitor-preview')) {
      return [
        'Tóm tắt nhanh tác phẩm đang mở',
        'Phân tích chi tiết nghệ thuật đắt giá',
        'Lập dàn ý phân tích nhân vật chính',
        'Mẹo phân tích tác dụng biện pháp tu từ',
      ];
    }
    return [
      'Cấu trúc đề thi Văn THPT 2025–2026',
      'Gợi ý mở bài gián tiếp điểm 9+',
      'Cách nêu tác dụng biện pháp ẩn dụ',
      'Cho dẫn chứng NLXH về nghị lực sống',
    ];
  }

  /** Gọi trực tiếp Google Gemini REST API từ trình duyệt (gửi khóa qua header x-goog-api-key, không đặt trên URL) */
  async function callGeminiDirect(apiKey, modelName, history, userMsg, pageCtx) {
    const cleanModel = String(modelName || DEFAULT_MODEL).replace(/^models\//, '');
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cleanModel)}:generateContent`;

    const recentTurns = history
      .filter((m) => m.id !== 'welcome')
      .slice(-8)
      .map((m) => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }],
      }));

    const fullUserPrompt = pageCtx
      ? `[Ngữ cảnh trang hiện tại: ${pageCtx}]\n\nCâu hỏi của học sinh: ${userMsg}`
      : userMsg;

    recentTurns.push({ role: 'user', parts: [{ text: fullUserPrompt }] });

    const body = {
      systemInstruction: {
        parts: [{ text: SYSTEM_INSTRUCTION }],
      },
      contents: recentTurns,
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 2048,
      },
    };

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify(body),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = (data.error && data.error.message) || `HTTP ${res.status}`;
      const err = new Error(msg);
      err.status = res.status;
      throw err;
    }

    const parts =
      data.candidates &&
      data.candidates[0] &&
      data.candidates[0].content &&
      data.candidates[0].content.parts;
    const visibleParts = Array.isArray(parts)
      ? parts.filter((p) => !p.thought && typeof p.text === 'string')
      : [];
    const text = visibleParts.map((p) => p.text).join('\n').trim();
    if (!text) throw new Error('Gemini không trả về nội dung văn bản.');
    return text;
  }

  /** Tự động thử model ưu tiên + tự dò model khả dụng nếu model cũ bị ngừng hỗ trợ */
  async function callGeminiWithAutoFallback(apiKey, preferredModel, history, userMsg, pageCtx) {
    const tried = new Set();
    const queue = [preferredModel, ...getCachedModels(), ...FALLBACK_CHAIN]
      .map((m) => String(m || '').replace(/^models\//, '').trim())
      .filter((m) => m && !RETIRED_MODELS.has(m));

    let lastErr = null;
    for (let idx = 0; idx < queue.length; idx++) {
      const candidate = queue[idx];
      if (tried.has(candidate)) continue;
      tried.add(candidate);
      try {
        const text = await callGeminiDirect(apiKey, candidate, history, userMsg, pageCtx);
        if (candidate !== preferredModel) setModel(candidate);
        return { text, modelUsed: candidate };
      } catch (err) {
        lastErr = err;
        // Nếu lỗi xác thực (API Key sai / bị khóa), dừng ngay không thử lặp
        if (err.status === 401 || err.status === 403 || /API key not valid/i.test(err.message)) {
          throw err;
        }
        // Nếu Google gợi ý trực tiếp model mới trong thông báo lỗi, đưa lên thử ngay lập tức
        const suggested = String(err.message || '').match(/models\/(gemini-[a-z0-9._-]+)/i);
        if (suggested && suggested[1] && !tried.has(suggested[1]) && !queue.includes(suggested[1])) {
          queue.splice(idx + 1, 0, suggested[1]);
        }
        // Nếu lỗi model bị ngừng hỗ trợ / 404, gọi ListModels 1 lần để cập nhật model sống
        if (tried.size === 1 && (err.status === 404 || /no longer available|not found|not supported/i.test(err.message))) {
          try {
            const liveModels = await discoverGeminiModels(apiKey);
            for (const lm of liveModels) {
              if (!tried.has(lm) && !queue.includes(lm)) queue.push(lm);
            }
          } catch (_) {}
        }
      }
    }
    throw lastErr || new Error('Không tìm thấy model Gemini khả dụng cho khóa API này.');
  }

  /** Trợ lý Ngữ văn cục bộ thông minh khi chưa nhập Gemini API Key (100% offline, 0 lỗi) */
  function buildLocalSmartReply(query) {
    const q = query.toLowerCase();
    const tk = window.VANFLOW_TOOLKIT || {};

    // 1. Nếu hỏi rà soát bài đang viết
    if ((q.includes('rà soát') || q.includes('sửa bài') || q.includes('nhận xét')) && document.getElementById('essayContent')) {
      const ta = document.getElementById('essayContent');
      if (ta.value.trim() && window.VFToolkit) {
        const rep = window.VFToolkit.analyzeEssay(ta.value, 200);
        const lines = rep.checks.map((c) => `- ${c.ok ? '[Đạt]' : '[Cần bổ sung]'} ${c.text}`).join('\n');
        return `**Kết quả rà soát nhanh bài viết hiện tại (${rep.wordCount} từ · Đạt ${rep.readinessPct}% tiêu chí):**\n${lines}\n\n*Mẹo:* Dán **Gemini API Key** ở nút **Cài đặt** góc trên để Gemini góp ý chi tiết từng câu văn và gợi ý cách diễn đạt mượt hơn!`;
      }
      return 'Khung soạn thảo hiện đang trống — bạn hãy viết vài dòng trước rồi hỏi lại mình nhé!';
    }

    // 2. Cấu trúc đề thi THPT 2025-2026
    if (q.includes('cấu trúc') || q.includes('đề thi') || q.includes('2025') || q.includes('2026')) {
      return '**Cấu trúc đề thi Tốt nghiệp THPT môn Ngữ văn (120 phút — 100% ngữ liệu ngoài SGK):**\n- **Phần I — Đọc hiểu (4,0 điểm · 5 câu):** 2 câu Nhận biết (1đ) → 2 câu Thông hiểu (2đ) → 1 câu Vận dụng (1đ).\n- **Phần II — Viết (6,0 điểm):** Câu 1 viết **đoạn văn ~200 chữ** (2,0 điểm) và Câu 2 viết **bài văn ~600 chữ** (4,0 điểm), hoán đổi linh hoạt giữa NLXH & NLVH.\n- **Phân bổ giờ vàng:** 25 phút Đọc hiểu · 25 phút đoạn 200 chữ · 65 phút bài 600 chữ · 5 phút rà lỗi.';
    }

    // 3. Tra cứu biện pháp tu từ
    if (Array.isArray(tk.LITERARY_DEVICES)) {
      const dev = tk.LITERARY_DEVICES.find((d) => q.includes(d.name.toLowerCase().split(' ')[0]));
      if (dev || q.includes('tu từ')) {
        const target = dev || tk.LITERARY_DEVICES[0];
        return `**Biện pháp tu từ: ${target.name}** (${target.group})\n- **Dấu hiệu nhận biết:** ${target.sign}\n- **Ví dụ THPT:** *${target.example}*\n- **Công thức nêu tác dụng ăn trọn điểm:** ${target.effectTemplate}`;
      }
    }

    // 4. Mở bài / Kết bài
    if (q.includes('mở bài') || q.includes('kết bài')) {
      const f = (tk.INTRO_OUTRO_FORMULAS || [])[q.includes('kết bài') ? 4 : 0];
      if (f) {
        return `**Gợi ý ${f.kind}:**\n*${f.template}*\n\nBạn có thể bấm **Chèn vào bài** (nếu đang ở trang viết bài) hoặc **Sao chép** để tùy biến ngay!`;
      }
    }

    // 5. Dẫn chứng NLXH
    if (q.includes('dẫn chứng') || q.includes('nlxh') || q.includes('xã hội') || q.includes('nghị lực')) {
      const evs = (tk.SOCIAL_EVIDENCE || []).slice(0, 2);
      if (evs.length) {
        return `**2 dẫn chứng Nghị luận Xã hội sắc bén gợi ý cho bạn:**\n${evs.map((e) => `- **${e.title} (${e.topic}):** ${e.summary}`).join('\n')}`;
      }
    }

    // 6. Lý luận văn học
    if (q.includes('lý luận') || q.includes('nhận định')) {
      const qs = (tk.LITERARY_THEORY_QUOTES || []).slice(0, 2);
      if (qs.length) {
        return `**2 nhận định Lý luận Văn học đắt giá:**\n${qs.map((it) => `- **${it.author}:** *"${it.quote}"* — ${it.usage}`).join('\n')}`;
      }
    }

    // 7. Tìm khớp trong 50 tác phẩm SGK (đồng bộ khóa lưu trữ mới nhất từ js/api.js)
    const storageKey = (window.VanFlowAPI && window.VanFlowAPI.STORAGE_KEY) || 'vanflow_db_v7_diacritics';
    const dbRaw =
      localStorage.getItem(storageKey) ||
      localStorage.getItem('vanflow_db_v6_gallery') ||
      localStorage.getItem('vanflow_db_v5_covers') ||
      localStorage.getItem('vanflow_db_v4_sgk');
    let works = [];
    try { works = (JSON.parse(dbRaw || '{}').works) || []; } catch (_) {}
    if (!works.length && window.VANFLOW_SEED_DB) works = window.VANFLOW_SEED_DB.works || [];

    const pageTitleEl = document.querySelector('#studentWorkHost h2, #previewMainHost h2');
    const pageWorkTitle = pageTitleEl ? pageTitleEl.textContent.trim().toLowerCase() : '';
    const matchedWork =
      works.find((w) => q.includes(w.title.toLowerCase().split('(')[0].trim())) ||
      (pageWorkTitle ? works.find((w) => pageWorkTitle.includes(w.title.toLowerCase().split('(')[0].trim())) : null);

    if (matchedWork) {
      const quoteStr = matchedWork.featuredQuote && matchedWork.featuredQuote.text ? `\n- **Trích dẫn đắt giá:** *"${matchedWork.featuredQuote.text}"*` : '';
      return `**${matchedWork.title}** — *${matchedWork.author}* (${matchedWork.textbookVolume || ('Ngữ văn ' + matchedWork.gradeLevel)})\n- **Chủ đề trọng tâm:** ${matchedWork.theme}\n- **Khái quát nội dung:** ${matchedWork.summary}${quoteStr}\n\n*Để phân tích sâu hơn theo đúng câu hỏi riêng của bạn, hãy bấm nút **Cài đặt** và nhập **Gemini API Key** miễn phí!*`;
    }

    return 'Mình đang chạy ở **Chế độ cục bộ** (chưa nhập Gemini API Key), nên hiện mới hỗ trợ tra cứu nhanh **50 tác phẩm SGK, 12 biện pháp tu từ, cấu trúc đề thi 2025–2026, nhận định lý luận, dẫn chứng NLXH và rà soát bài viết**.\n\nBấm nút **Cài đặt** góc trên khung chat để dán **Google Gemini API Key** (miễn phí tại aistudio.google.com/apikey) để trò chuyện tự do mọi câu hỏi trực tiếp với **Gemini** nhé!';
  }

  function initChatbotWidget() {
    if (document.getElementById('vfChatFab')) return;

    let isOpen = false;
    let showSettings = false;
    let isBusy = false;
    let history = loadHistory();

    // Nút thu nhỏ góc phải dưới (FAB)
    const fab = document.createElement('button');
    fab.type = 'button';
    fab.id = 'vfChatFab';
    fab.className = 'vf-chat-fab';
    fab.setAttribute('aria-label', 'Mở trợ lý AI Ngữ văn Gemini');
    fab.setAttribute('aria-expanded', 'false');

    // Cửa sổ hỏi đáp nổi góc phải dưới
    const panel = document.createElement('section');
    panel.id = 'vfChatPanel';
    panel.className = 'vf-chat-panel';
    panel.setAttribute('aria-label', 'Cửa sổ hỏi đáp Gia sư AI Gemini');
    panel.setAttribute('aria-hidden', 'true');

    document.body.appendChild(fab);
    document.body.appendChild(panel);

    function renderFab() {
      const hasKey = !!getApiKey();
      fab.classList.toggle('is-open', isOpen);
      fab.setAttribute('aria-expanded', String(isOpen));
      if (isOpen) {
        fab.innerHTML = window.VF ? window.VF.icon('close') : '<span aria-hidden="true">✕</span>';
        fab.title = 'Thu nhỏ Gia sư AI';
      } else {
        fab.innerHTML = `
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z" fill="currentColor"/>
          </svg>
          <span class="vf-chat-fab__label">Hỏi AI Gemini</span>
          <span class="vf-chat-fab__dot ${hasKey ? '' : 'is-local'}" aria-hidden="true"></span>
        `;
        fab.title = hasKey ? 'Gia sư AI (Đã nối Gemini Live)' : 'Mở Gia sư AI VănFlow (Gemini)';
      }
    }

    function renderPanel() {
      const hasKey = !!getApiKey();
      const curModel = getModel();
      const quickPrompts = getQuickPrompts();
      const hasEssayEditor = !!document.getElementById('essayContent');

      panel.classList.toggle('is-open', isOpen);
      panel.setAttribute('aria-hidden', String(!isOpen));
      panel.inert = !isOpen;

      panel.innerHTML = `
        <header class="vf-chat-header">
          <div class="vf-chat-header__brand">
            <span class="vf-chat-header__icon" aria-hidden="true">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z" fill="currentColor"/>
              </svg>
            </span>
            <div>
              <h2 class="vf-chat-header__title">Gia sư VănFlow AI</h2>
              <div class="vf-chat-header__status">
                <span class="vf-chat-status-dot ${hasKey ? '' : 'is-local'}"></span>
                <span>${hasKey ? `Gemini Live · ${esc(curModel)}` : 'Chế độ cục bộ · Bấm Cài đặt nối Gemini'}</span>
              </div>
            </div>
          </div>
          <div class="vf-chat-header__actions">
            <button type="button" class="vf-chat-icon-btn" id="vfChatSettingsBtn" title="Cài đặt Gemini API Key" aria-label="Cài đặt Gemini API Key">${window.VF ? window.VF.icon('settings') : ''}</button>
            <button type="button" class="vf-chat-icon-btn" id="vfChatClearBtn" title="Làm mới cuộc trò chuyện" aria-label="Xóa lịch sử chat">↺</button>
            <button type="button" class="vf-chat-icon-btn" id="vfChatMinBtn" title="Thu nhỏ (Esc)" aria-label="Thu nhỏ cửa sổ chat">—</button>
          </div>
        </header>

        <div class="vf-chat-settings" id="vfChatSettingsDrawer" ${showSettings ? '' : 'hidden'}>
          <div class="flex-between">
            <strong>Kết nối trực tiếp Google Gemini</strong>
            <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" style="font-size:0.78rem; font-weight:600;">Lấy Key miễn phí ↗</a>
          </div>
          <p class="text-muted" style="margin:4px 0 6px; font-size:0.76rem;">
            API Key chỉ lưu cục bộ trên trình duyệt của bạn, gửi qua tiêu đề bảo mật <code>x-goog-api-key</code> và tuyệt đối không gửi về máy chủ khác.
          </p>
          <div class="vf-chat-settings__row">
            <input type="password" id="vfGeminiKeyInput" class="form-control" aria-label="Nhập Google Gemini API Key" value="${esc(getApiKey())}" placeholder="Dán Gemini API Key (AIza... hoặc AQ....)">
            <button type="button" class="btn btn--sm" id="vfToggleKeyVis" title="Hiện/Ẩn khóa" aria-label="Hiện hoặc ẩn khóa API">${window.VF ? window.VF.icon('eye') : ''}</button>
          </div>
          <div class="vf-chat-settings__row">
            <select id="vfGeminiModelSel" class="form-control" aria-label="Chọn phiên bản mô hình Gemini" style="flex:1;">
              ${Array.from(new Set([curModel, ...getCachedModels(), ...FALLBACK_CHAIN]))
                .filter((m) => m && !RETIRED_MODELS.has(m))
                .map((m, idx) => `<option value="${esc(m)}" ${curModel === m ? 'selected' : ''}>${esc(m)}${idx === 0 ? ' (Khuyên dùng)' : ''}</option>`)
                .join('')}
            </select>
            <button type="button" class="btn btn--primary btn--sm" id="vfSaveGeminiKey">Lưu &amp; Kiểm tra</button>
            ${hasKey ? '<button type="button" class="btn btn--sm" id="vfRemoveGeminiKey">Xóa</button>' : ''}
          </div>
          <div id="vfGeminiTestStatus" style="margin-top:6px; font-size:0.77rem;"></div>
        </div>

        <div class="vf-chat-messages" id="vfChatMessages" role="log" aria-live="polite">
          ${history
            .map(
              (m) => `
            <div class="vf-chat-msg vf-chat-msg--${m.role === 'user' ? 'user' : 'bot'}">
              <div class="vf-chat-bubble">${renderSafeMarkdown(m.text)}</div>
              ${
                m.role === 'bot' && m.id !== 'welcome'
                  ? `
                <div class="vf-chat-msg__meta">
                  <span>${esc(m.source || 'VănFlow AI')}</span>
                  <button type="button" class="vf-chat-mini-btn" data-chat-copy="${esc(m.id)}">${window.VF ? window.VF.icon('scroll') : ''} Chép</button>
                  ${window.VFToolkit ? `<button type="button" class="vf-chat-mini-btn" data-chat-save="${esc(m.id)}">${window.VF ? window.VF.icon('bookmark') : ''} Lưu Sổ tay</button>` : ''}
                  ${hasEssayEditor ? `<button type="button" class="vf-chat-mini-btn" data-chat-insert="${esc(m.id)}">${window.VF ? window.VF.icon('pen') : ''} Chèn vào bài</button>` : ''}
                </div>
              `
                  : ''
              }
            </div>
          `
            )
            .join('')}
          ${
            isBusy
              ? `
            <div class="vf-chat-msg vf-chat-msg--bot">
              <div class="vf-chat-bubble">
                <div class="vf-chat-typing" aria-label="Gia sư AI đang soạn câu trả lời"><span></span><span></span><span></span></div>
              </div>
            </div>
          `
              : ''
          }
        </div>

        <div class="vf-chat-prompts" aria-label="Câu hỏi gợi ý nhanh">
          ${quickPrompts.map((p) => `<button type="button" class="vf-chat-chip" data-chat-prompt="${esc(p)}">${esc(p)}</button>`).join('')}
        </div>

        <form class="vf-chat-composer" id="vfChatForm">
          <label class="sr-only" for="vfChatInput">Nhập câu hỏi Ngữ văn cho AI Gemini</label>
          <textarea id="vfChatInput" class="vf-chat-input" rows="1" placeholder="Hỏi về tác phẩm, dẫn chứng, mở bài..." ${isBusy ? 'disabled' : ''}></textarea>
          <button type="submit" class="vf-chat-send" aria-label="Gửi câu hỏi" ${isBusy ? 'disabled' : ''}>${window.VF ? window.VF.icon('send') : ''}</button>
        </form>
      `;

      // Cuộn xuống cuối tin nhắn mới nhất
      const msgBox = panel.querySelector('#vfChatMessages');
      if (msgBox) msgBox.scrollTop = msgBox.scrollHeight;

      // Gắn sự kiện Header & Settings
      panel.querySelector('#vfChatMinBtn').addEventListener('click', () => {
        isOpen = false;
        renderFab();
        renderPanel();
        fab.focus();
      });

      panel.querySelector('#vfChatSettingsBtn').addEventListener('click', () => {
        showSettings = !showSettings;
        renderPanel();
        if (showSettings) {
          const inp = panel.querySelector('#vfGeminiKeyInput');
          if (inp) inp.focus();
        }
      });

      panel.querySelector('#vfChatClearBtn').addEventListener('click', () => {
        history = loadHistory().slice(0, 1);
        try { sessionStorage.removeItem(CHAT_STORAGE); } catch (_) {}
        renderPanel();
        if (window.VF) window.VF.toast('Đã làm mới cuộc trò chuyện AI.', 'info');
      });

      const toggleVis = panel.querySelector('#vfToggleKeyVis');
      const keyInput = panel.querySelector('#vfGeminiKeyInput');
      if (toggleVis && keyInput) {
        toggleVis.addEventListener('click', () => {
          keyInput.type = keyInput.type === 'password' ? 'text' : 'password';
        });
      }

      const saveKeyBtn = panel.querySelector('#vfSaveGeminiKey');
      const modelSel = panel.querySelector('#vfGeminiModelSel');
      const testStatus = panel.querySelector('#vfGeminiTestStatus');
      if (saveKeyBtn && keyInput && modelSel) {
        saveKeyBtn.addEventListener('click', async () => {
          const k = keyInput.value.trim();
          const m = modelSel.value;
          setModel(m);
          if (!k) {
            setApiKey('');
            testStatus.innerHTML = '<span style="color:var(--color-warning);">Đã chuyển về chế độ cục bộ (chưa nhập API Key).</span>';
            renderFab();
            return;
          }
          setApiKey(k);
          saveKeyBtn.disabled = true;
          saveKeyBtn.textContent = 'Đang kiểm tra...';
          testStatus.innerHTML = '<span class="text-muted">Đang dò model mới nhất &amp; kiểm tra kết nối Google Gemini...</span>';
          try {
            let targetModel = m;
            try {
              const liveModels = await discoverGeminiModels(k);
              if (liveModels.length && !liveModels.includes(targetModel)) {
                targetModel = liveModels[0];
              }
            } catch (_) {}
            const res = await callGeminiWithAutoFallback(k, targetModel, [], 'Chào ngắn gọn 1 câu xác nhận kết nối.', '');
            setModel(res.modelUsed);
            testStatus.innerHTML = `<span style="color:var(--color-success); font-weight:600;">✓ Kết nối thành công với <code>${esc(res.modelUsed)}</code>!</span>`;
            renderFab();
            setTimeout(() => {
              showSettings = false;
              renderPanel();
            }, 900);
          } catch (err) {
            testStatus.innerHTML = `<span style="color:var(--color-danger); font-weight:600;">✕ Lỗi kết nối Gemini: ${esc(err.message)}</span>`;
            saveKeyBtn.disabled = false;
            saveKeyBtn.textContent = 'Lưu & Kiểm tra';
          }
        });
      }

      const removeKeyBtn = panel.querySelector('#vfRemoveGeminiKey');
      if (removeKeyBtn) {
        removeKeyBtn.addEventListener('click', () => {
          setApiKey('');
          renderFab();
          renderPanel();
          if (window.VF) window.VF.toast('Đã xóa Gemini API Key khỏi trình duyệt.', 'info');
        });
      }

      // Gắn nút Chép / Lưu Sổ tay / Chèn vào bài viết
      panel.querySelectorAll('[data-chat-copy]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = history.find((x) => x.id === btn.dataset.chatCopy);
          if (!item) return;
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(item.text).catch(() => {});
          }
          if (window.VF) window.VF.toast('Đã sao chép câu trả lời của AI!', 'success');
        });
      });

      panel.querySelectorAll('[data-chat-save]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = history.find((x) => x.id === btn.dataset.chatSave);
          if (!item || !window.VFToolkit) return;
          window.VFToolkit.toggleBookmark({
            id: `ai-${item.id}`,
            kind: 'Gia sư AI Gemini',
            title: 'Ghi chú hỏi đáp AI',
            content: item.text.replace(/\*\*/g, ''),
          });
          if (window.VF) window.VF.toast('Đã lưu nội dung AI vào Sổ tay ôn thi!', 'success');
        });
      });

      panel.querySelectorAll('[data-chat-insert]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = history.find((x) => x.id === btn.dataset.chatInsert);
          const ta = document.getElementById('essayContent');
          if (!item || !ta) return;
          if (ta.readOnly) {
            if (window.VF) window.VF.toast('Đề bài này đã nộp/chấm điểm — hãy chọn đề đang mở (như Bài viết số 3) để chèn vào bài!', 'info');
            return;
          }
          const clean = item.text.replace(/\*\*/g, '');
          ta.value = ta.value.trim() ? `${ta.value.trim()}\n\n${clean}` : clean;
          ta.dispatchEvent(new Event('input', { bubbles: true }));
          if (window.VF) window.VF.toast('Đã chèn gợi ý AI vào khung viết bài!', 'success');
        });
      });

      // Gợi ý nhanh
      panel.querySelectorAll('[data-chat-prompt]').forEach((chip) => {
        chip.addEventListener('click', () => sendMessage(chip.dataset.chatPrompt));
      });

      // Gửi tin nhắn (Enter gửi, Shift+Enter xuống dòng)
      const form = panel.querySelector('#vfChatForm');
      const input = panel.querySelector('#vfChatInput');
      if (input) {
        input.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            form.requestSubmit();
          }
        });
      }
      if (form && input) {
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const val = input.value.trim();
          if (val) sendMessage(val);
        });
      }
    }

    async function sendMessage(text) {
      if (isBusy || !text) return;
      history.push({ id: `u-${Date.now()}`, role: 'user', text });
      saveHistory(history);
      isBusy = true;
      renderPanel();

      const apiKey = getApiKey();
      const model = getModel();
      const pageCtx = detectPageContext();

      try {
        let replyText = '';
        let sourceLabel = 'Trợ lý VănFlow cục bộ';

        if (apiKey) {
          try {
            const res = await callGeminiWithAutoFallback(apiKey, model, history.slice(0, -1), text, pageCtx);
            replyText = res.text;
            sourceLabel = `Google Gemini (${res.modelUsed})`;
          } catch (apiErr) {
            replyText = `Gemini API báo lỗi: *${apiErr.message}*. Bạn hãy kiểm tra lại API Key tại nút **Cài đặt**.\n\n**Gợi ý tạm thời từ kho cục bộ:**\n${buildLocalSmartReply(text)}`;
          }
        } else {
          await new Promise((r) => setTimeout(r, 260));
          replyText = buildLocalSmartReply(text);
        }

        history.push({ id: `b-${Date.now()}`, role: 'bot', source: sourceLabel, text: replyText });
        saveHistory(history);
      } finally {
        isBusy = false;
        renderPanel();
        const inp = panel.querySelector('#vfChatInput');
        if (inp && isOpen) inp.focus();
      }
    }

    fab.addEventListener('click', () => {
      isOpen = !isOpen;
      renderFab();
      renderPanel();
      if (isOpen) {
        const inp = panel.querySelector('#vfChatInput');
        if (inp) inp.focus();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen) {
        isOpen = false;
        renderFab();
        renderPanel();
        fab.focus();
      }
    });

    renderFab();
    renderPanel();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initChatbotWidget);
  } else {
    initChatbotWidget();
  }
})(window, document);
