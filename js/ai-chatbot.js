/* ==========================================================================
   VĂNFLOW — GIA SƯ NGỮ VĂN AI LIÊN KẾT TRỰC TIẾP GEMINI (js/ai-chatbot.js)
   --------------------------------------------------------------------------
   - Cập nhật danh sách mô hình Gemini mới nhất (Gemini 3.8 Flash, Gemini 3.5
     Flash-Lite, Gemini 3.1 Pro Preview, Gemini 4 Carbon/Neon, Flash Latest)
     kèm đồng bộ trực tiếp qua ListModels API (không bao giờ lỗi thời).
   - Hỗ trợ phản hồi luồng thời gian thực (SSE Streaming streamGenerateContent),
     nút Dừng (AbortController), nút Thử lại, tự động chuyển model dự phòng khi
     gặp giới hạn tốc độ (429) hoặc model ngừng hỗ trợ (404).
   - Bảo mật: chỉ gửi API Key qua header x-goog-api-key (không đặt trên URL),
     lưu cục bộ trình duyệt (localStorage), thoát HTML 100% chống XSS trước khi
     dựng Markdown (tiêu đề, danh sách, trích dẫn, in đậm/nghiêng, mã).
   - Tự động nhận diện ngữ cảnh bài học hiện tại (tác phẩm SGK, toàn văn, đề
     viết, đoạn văn đang soạn) và có Trợ lý cục bộ không dấu chạy 100% offline.
   ========================================================================== */

(function (window, document) {
  'use strict';

  const KEY_STORAGE = 'vanflow_gemini_api_key';
  const MODEL_STORAGE = 'vanflow_gemini_model';
  const MODELS_CACHE_STORAGE = 'vanflow_gemini_models_cache_v2';
  const CHAT_STORAGE = 'vanflow_ai_chat_history_v2';
  const REQUEST_TIMEOUT_MS = 35000;

  // Danh sách model Gemini mới nhất (ưu tiên tốc độ + chất lượng cho ôn thi Ngữ văn)
  const CURATED_MODELS = [
    { id: 'gemini-3.8-flash',       label: 'Gemini 3.8 Flash — Nhanh & thông minh nhất (Khuyên dùng)' },
    { id: 'gemini-3.5-flash-lite',  label: 'Gemini 3.5 Flash-Lite — Siêu nhẹ, tiết kiệm hạn mức' },
    { id: 'gemini-flash-latest',    label: 'Gemini Flash Latest — Tự động bản Flash mới nhất' },
    { id: 'gemini-3.1-pro-preview', label: 'Gemini 3.1 Pro — Phân tích chuyên sâu & nghị luận dài' },
    { id: 'gemini-4-carbon',        label: 'Gemini 4 Carbon — Thế hệ mới, suy luận cân bằng' },
    { id: 'gemini-4-neon',          label: 'Gemini 4 Neon — Thế hệ mới, lập luận nâng cao' },
    { id: 'gemini-2.5-flash-lite',  label: 'Gemini 2.5 Flash-Lite — Dự phòng ổn định' },
  ];

  const DEFAULT_MODEL = CURATED_MODELS[0].id;
  const FALLBACK_CHAIN = CURATED_MODELS.map((m) => m.id);

  // Các phiên bản cũ đã ngừng hỗ trợ hoặc bị định tuyến lại tự động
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

  const SYSTEM_INSTRUCTION = [
    'Bạn là Gia sư AI chuyên môn Ngữ văn THPT trên nền tảng VănFlow (Việt Nam).',
    'Phong cách: thân thiện, súc tích, chuẩn kiến thức 6 tập SGK Ngữ văn 10-11-12 và cấu trúc đề thi Tốt nghiệp THPT 2025-2026 (Đọc hiểu 4đ ngữ liệu ngoài SGK + Đoạn 200 chữ 2đ + Bài 600 chữ 4đ).',
    'Khi học sinh hỏi về tác phẩm, nhân vật, biện pháp tu từ, mở bài/kết bài hay nhờ sửa đoạn văn: trình bày rõ ràng bằng gạch đầu dòng, nêu đúng dẫn chứng xác thực từ văn bản và gợi ý nâng điểm 8-9+.',
    'Nếu có đoạn trích ngữ cảnh đi kèm, bám sát chính xác chi tiết trong ngữ cảnh đó. Trả lời bằng tiếng Việt tự nhiên (ưu tiên gọn dưới 280 từ trừ khi người dùng yêu cầu phân tích chi tiết).',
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

  function normalizeVN(str) {
    return String(str || '')
      .replace(/[đĐ]/g, 'd')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  /** Chuyển đổi Markdown sang HTML an toàn 100% chống XSS (luôn thoát HTML trước khi dựng thẻ) */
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
      if (!saved || RETIRED_MODELS.has(saved)) {
        if (saved && RETIRED_MODELS.has(saved)) localStorage.setItem(MODEL_STORAGE, DEFAULT_MODEL);
        return DEFAULT_MODEL;
      }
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
      if (Array.isArray(parsed) && parsed.length) {
        return parsed.filter((id) => id && !RETIRED_MODELS.has(id));
      }
    } catch (_) {}
    return [...FALLBACK_CHAIN];
  }

  function saveCachedModels(list) {
    try {
      if (Array.isArray(list) && list.length) {
        localStorage.setItem(MODELS_CACHE_STORAGE, JSON.stringify(list.slice(0, 12)));
      }
    } catch (_) {}
  }

  function formatModelLabel(id) {
    const curated = CURATED_MODELS.find((m) => m.id === id);
    if (curated) return curated.label;
    return id;
  }

  /** Tự động hỏi Google ListModels để lấy danh sách model đang hoạt động mới nhất (header x-goog-api-key) */
  async function discoverGeminiModels(apiKey) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models', {
        method: 'GET',
        headers: { 'x-goog-api-key': apiKey },
        signal: controller.signal,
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
          if (/(tts|image|audio|embedding|veo|imagen|aqa|robotics|computer-use|deep-research|live|nano)/i.test(id)) return false;
          return true;
        })
        .map((m) => String(m.name || '').replace(/^models\//, ''));

      // Xếp hạng ưu tiên: Gemini 3.8 Flash -> Gemini 4 -> Flash mới -> Pro -> Lite
      const score = (id) => {
        if (id === 'gemini-3.8-flash') return 1200;
        if (id === 'gemini-flash-latest') return 1120;
        if (id === 'gemini-4-carbon') return 1080;
        if (id === 'gemini-4-neon') return 1060;
        if (id === 'gemini-3.5-flash-lite') return 1040;
        if (id === 'gemini-3.1-pro-preview') return 1000;
        const verMatch = id.match(/^gemini-(\d+(?:\.\d+)?)/);
        const ver = verMatch ? parseFloat(verMatch[1]) * 180 : 100;
        const flashBonus = id.includes('flash') ? 80 : 30;
        const litePenalty = id.includes('lite') ? -15 : 0;
        const expPenalty = /(exp|001|002)/.test(id) ? -25 : 0;
        return ver + flashBonus + litePenalty + expPenalty;
      };

      usable.sort((a, b) => score(b) - score(a));
      if (usable.length) saveCachedModels(usable);
      return usable;
    } finally {
      clearTimeout(timer);
    }
  }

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
        text: 'Chào bạn! Mình là **Gia sư VănFlow AI** kết nối trực tiếp với **Google Gemini** thế hệ mới (`gemini-3.8-flash` & phản hồi trực tiếp theo luồng).\n- Hỏi bất cứ điều gì về 50 tác phẩm SGK, nhân vật, biện pháp tu từ, mở bài hay nhờ sửa đoạn văn đang viết.\n- Bấm nút **Cài đặt** góc trên để dán **Gemini API Key** miễn phí và đồng bộ danh sách model mới nhất nhé!',
      },
    ];
  }

  function saveHistory(list) {
    try {
      sessionStorage.setItem(CHAT_STORAGE, JSON.stringify(list.slice(-24)));
    } catch (_) {}
  }

  /** Đọc sâu ngữ cảnh trang hiện tại (tác phẩm + toàn văn SGK + bài đang viết) */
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
      ctxParts.push(`Người dùng đang ở màn hình Viết bài nghị luận. Đề bài: "${promptTitle}".`);
      if (activeWork) {
        ctxParts.push(`Tác phẩm liên quan: "${activeWork.title}" (${activeWork.author}) — Chủ đề: ${activeWork.theme}.`);
      }
      if (essayTa && essayTa.value.trim()) {
        const wc = essayTa.value.trim().split(/\s+/).length;
        ctxParts.push(`Đoạn bài viết hiện tại (${wc} từ): "${essayTa.value.trim().slice(0, 2000)}"`);
        label = `Đang viết (${wc} từ) · ${promptTitle}`;
      } else {
        label = `Phòng viết · ${promptTitle}`;
      }
    } else if (path.includes('student-work-view') || path.includes('visitor-preview')) {
      if (activeWork) {
        const fullTxt = window.VANFLOW_FULL_TEXTS && window.VANFLOW_FULL_TEXTS[String(activeWork.id)];
        const wc = fullTxt ? fullTxt.trim().split(/\s+/).length : 0;
        ctxParts.push(`Người dùng đang đọc tác phẩm "${activeWork.title}" của ${activeWork.author} (${activeWork.textbookVolume || ('Ngữ văn ' + activeWork.gradeLevel)}).`);
        ctxParts.push(`Chủ đề: ${activeWork.theme}. Tóm tắt: ${activeWork.summary}`);
        const selectedCr = document.querySelector('.cr-note-panel p');
        if (selectedCr) {
          ctxParts.push(`Chú giải học sinh đang xem: ${selectedCr.textContent.trim()}`);
        }
        if (fullTxt) {
          ctxParts.push(`Trích đầu toàn văn SGK (${wc} từ): "${fullTxt.slice(0, 1200)}"`);
        }
        label = `${activeWork.title} — ${activeWork.author}${wc ? ` (${wc.toLocaleString('vi-VN')} từ SGK)` : ''}`;
      } else if (titleEl) {
        label = titleEl.textContent.trim();
        ctxParts.push(`Tác phẩm đang xem: "${label}".`);
      }
    } else if (path.includes('student-outline')) {
      label = activeWork ? `Lập dàn ý · ${activeWork.title}` : 'Lập dàn ý 3 bước';
      ctxParts.push(`Người dùng đang ở trang Lập dàn ý 3 bước.${activeWork ? ` Tác phẩm: "${activeWork.title}" (${activeWork.author}).` : ''}`);
    } else if (path.includes('student-quiz')) {
      label = activeWork ? `Ôn tập Quiz · ${activeWork.title}` : 'Ôn tập Quiz & Flashcards';
      ctxParts.push(`Người dùng đang ôn tập Quiz & Flashcards.${activeWork ? ` Tác phẩm: "${activeWork.title}".` : ''}`);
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
        `Lập dàn ý phân tích nhân vật chính`,
        'Mẹo nêu tác dụng biện pháp tu từ ăn trọn điểm',
      ];
    }
    return [
      'Cấu trúc đề thi Văn THPT 2025–2026',
      'Gợi ý mở bài gián tiếp điểm 9+',
      'Cách nêu tác dụng biện pháp ẩn dụ',
      'Cho dẫn chứng NLXH về nghị lực sống',
    ];
  }

  function buildGeminiPayload(history, userMsg, pageCtxText) {
    const recentTurns = history
      .filter((m) => m.id !== 'welcome' && !m.isError)
      .slice(-10)
      .map((m) => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }],
      }));

    const fullUserPrompt = pageCtxText
      ? `[Ngữ cảnh học tập hiện tại: ${pageCtxText}]\n\nCâu hỏi của học sinh: ${userMsg}`
      : userMsg;

    recentTurns.push({ role: 'user', parts: [{ text: fullUserPrompt }] });

    return {
      systemInstruction: {
        parts: [{ text: SYSTEM_INSTRUCTION }],
      },
      contents: recentTurns,
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 2048,
      },
    };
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

  /** Gọi Google Gemini SSE Streaming (streamGenerateContent?alt=sse) với bảo mật header x-goog-api-key */
  async function callGeminiStream(apiKey, modelName, payload, onChunk, externalSignal) {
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
        const err = new Error(msg);
        err.status = res.status;
        throw err;
      }

      if (!res.body || typeof res.body.getReader !== 'function') {
        // Fallback nếu trình duyệt cũ không hỗ trợ ReadableStream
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
          } catch (_) {
            // Bỏ qua khung SSE dở dang
          }
        }
      }

      // Xử lý phần dư cuối buffer nếu có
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

  /** Gọi Gemini không streaming (dùng cho nút Kiểm tra kết nối nhanh) */
  async function callGeminiQuickCheck(apiKey, modelName) {
    const cleanModel = String(modelName || DEFAULT_MODEL).replace(/^models\//, '');
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cleanModel)}:generateContent`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: 'Chào 1 câu ngắn xác nhận kết nối.' }] }],
          generationConfig: { maxOutputTokens: 64 },
        }),
        signal: controller.signal,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = (data.error && data.error.message) || `HTTP ${res.status}`;
        const err = new Error(msg);
        err.status = res.status;
        throw err;
      }
      const txt = extractVisibleTextFromCandidate(data).trim();
      if (!txt) throw new Error('Gemini không trả về nội dung văn bản.');
      return txt;
    } finally {
      clearTimeout(timer);
    }
  }

  function friendlyGeminiError(err) {
    const msg = String((err && err.message) || '');
    if (err && err.isUserAbort) return 'Đã dừng câu trả lời.';
    if (err && (err.status === 401 || err.status === 403) || /API key not valid|API_KEY_INVALID|permission/i.test(msg)) {
      return 'API Key không hợp lệ hoặc chưa được cấp quyền Gemini API. Hãy tạo khóa mới miễn phí tại aistudio.google.com/apikey.';
    }
    if (err && err.status === 429 || /quota|rate limit|resource_exhausted/i.test(msg)) {
      return 'Hết hạn mức miễn phí tạm thời trên model này (429). Hãy chờ vài giây hoặc chuyển sang `gemini-3.5-flash-lite` trong Cài đặt.';
    }
    if (err && err.status === 408) {
      return 'Kết nối quá thời gian chờ. Hãy kiểm tra mạng và bấm **Thử lại**.';
    }
    if (/Failed to fetch|NetworkError/i.test(msg)) {
      return 'Không thể kết nối máy chủ Google Gemini (kiểm tra kết nối Internet hoặc tiện ích chặn quảng cáo).';
    }
    return msg || 'Lỗi kết nối Gemini không xác định.';
  }

  /** Tự động thử model ưu tiên + tự động chuyển model dự phòng nếu 404/429/model ngừng hỗ trợ */
  async function callGeminiWithAutoFallback(apiKey, preferredModel, history, userMsg, pageCtxText, onChunk, externalSignal) {
    const tried = new Set();
    const queue = [preferredModel, ...getCachedModels(), ...FALLBACK_CHAIN]
      .map((m) => String(m || '').replace(/^models\//, '').trim())
      .filter((m) => m && !RETIRED_MODELS.has(m));

    const payload = buildGeminiPayload(history, userMsg, pageCtxText);
    let lastErr = null;

    for (let idx = 0; idx < queue.length; idx++) {
      const candidate = queue[idx];
      if (tried.has(candidate)) continue;
      tried.add(candidate);
      try {
        const text = await callGeminiStream(apiKey, candidate, payload, onChunk, externalSignal);
        if (candidate !== preferredModel) setModel(candidate);
        return { text, modelUsed: candidate };
      } catch (err) {
        lastErr = err;
        if (err.isUserAbort) throw err;
        // Dừng ngay nếu lỗi khóa API sai hoặc bị chặn quyền
        if (err.status === 401 || err.status === 403 || /API key not valid|API_KEY_INVALID/i.test(err.message)) {
          throw err;
        }
        // Nếu Google gợi ý trực tiếp model mới trong thông báo lỗi, ưu tiên thử ngay
        const suggested = String(err.message || '').match(/models\/(gemini-[a-z0-9._-]+)/i);
        if (suggested && suggested[1] && !tried.has(suggested[1]) && !queue.includes(suggested[1])) {
          queue.splice(idx + 1, 0, suggested[1]);
        }
        // Nếu model không tồn tại / ngừng hỗ trợ, gọi ListModels 1 lần để cập nhật danh sách sống
        if (tried.size === 1 && (err.status === 404 || /no longer available|not found|not supported/i.test(err.message))) {
          try {
            const liveModels = await discoverGeminiModels(apiKey);
            for (const lm of liveModels) {
              if (!tried.has(lm) && !queue.includes(lm)) queue.push(lm);
            }
          } catch (_) {}
        }
        // Chỉ tiếp tục fallback trên lỗi 404 / 429 / 503 / model lỗi; giới hạn tối đa 4 lượt thử
        if (tried.size >= 4) break;
      }
    }
    throw lastErr || new Error('Không tìm thấy model Gemini khả dụng cho khóa API này.');
  }

  /** Trợ lý Ngữ văn cục bộ thông minh (tìm kiếm không dấu + đọc toàn văn SGK + Close Reading, 100% offline) */
  function buildLocalSmartReply(query) {
    const qNorm = normalizeVN(query);
    const tk = window.VANFLOW_TOOLKIT || {};

    // 1. Rà soát bài viết hiện tại
    if ((qNorm.includes('ra soat') || qNorm.includes('sua bai') || qNorm.includes('nhan xet')) && document.getElementById('essayContent')) {
      const ta = document.getElementById('essayContent');
      if (ta.value.trim() && window.VFToolkit) {
        const rep = window.VFToolkit.analyzeEssay(ta.value, 200);
        const lines = rep.checks.map((c) => `- ${c.ok ? '[Đạt]' : '[Cần bổ sung]'} ${c.text}`).join('\n');
        return `### Kết quả rà soát nhanh (${rep.wordCount} từ · Đạt ${rep.readinessPct}% tiêu chí)\n${lines}\n\n*Mẹo:* Kết nối **Gemini API Key** ở nút **Cài đặt** để Gemini góp ý chi tiết từng câu văn và gợi ý diễn đạt mượt hơn!`;
      }
      return 'Khung soạn thảo hiện đang trống — bạn hãy viết vài dòng trước rồi hỏi lại mình nhé!';
    }

    // 2. Cấu trúc đề thi THPT 2025-2026
    if (qNorm.includes('cau truc') || qNorm.includes('de thi') || qNorm.includes('2025') || qNorm.includes('2026')) {
      return '### Cấu trúc đề thi Tốt nghiệp THPT môn Ngữ văn (120 phút)\n- **Phần I — Đọc hiểu (4,0 điểm · 5 câu):** 100% ngữ liệu ngoài SGK (2 câu Nhận biết 1đ → 2 câu Thông hiểu 2đ → 1 câu Vận dụng 1đ).\n- **Phần II — Viết (6,0 điểm):** Câu 1 viết **đoạn văn ~200 chữ** (2,0 điểm) và Câu 2 viết **bài văn ~600 chữ** (4,0 điểm), hoán đổi linh hoạt NLXH & NLVH.\n- **Phân bổ thời gian chuẩn:** 25 phút Đọc hiểu · 25 phút đoạn 200 chữ · 65 phút bài 600 chữ · 5 phút rà lỗi.';
    }

    // 3. Tra cứu biện pháp tu từ (không dấu)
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

    // 4. Mở bài / Kết bài
    if (qNorm.includes('mo bai') || qNorm.includes('ket bai')) {
      const f = (tk.INTRO_OUTRO_FORMULAS || [])[qNorm.includes('ket bai') ? 4 : 0];
      if (f) {
        return `### Gợi ý ${f.kind}\n> ${f.template}\n\nBạn có thể bấm **Chèn vào bài** (nếu đang ở trang viết bài) hoặc **Chép** để tùy biến ngay!`;
      }
    }

    // 5. Dẫn chứng NLXH
    if (qNorm.includes('dan chung') || qNorm.includes('nlxh') || qNorm.includes('xa hoi') || qNorm.includes('nghi luc')) {
      const evs = (tk.SOCIAL_EVIDENCE || []).slice(0, 2);
      if (evs.length) {
        return `### 2 dẫn chứng Nghị luận Xã hội sắc bén\n${evs.map((e) => `- **${e.title} (${e.topic}):** ${e.summary}`).join('\n')}`;
      }
    }

    // 6. Lý luận văn học
    if (qNorm.includes('ly luan') || qNorm.includes('nhan dinh')) {
      const qs = (tk.LITERARY_THEORY_QUOTES || []).slice(0, 2);
      if (qs.length) {
        return `### 2 nhận định Lý luận Văn học điểm 9+\n${qs.map((it) => `- **${it.author}:** *"${it.quote}"* — ${it.usage}`).join('\n')}`;
      }
    }

    // 7. Khớp không dấu trong 50 tác phẩm SGK + chú giải phân tích sâu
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
      return `### ${matchedWork.title} — ${matchedWork.author}\n- **Thuộc tập:** ${matchedWork.textbookVolume || ('Ngữ văn ' + matchedWork.gradeLevel)}${wc ? ` · Toàn văn SGK **${wc.toLocaleString('vi-VN')} từ**` : ''}\n- **Chủ đề trọng tâm:** ${matchedWork.theme}\n- **Nội dung chính:** ${matchedWork.summary}${crStr}${quoteStr}\n\n*Để hỏi đáp tự do và phân tích sâu từng luận điểm, hãy bấm **Cài đặt** và dán **Gemini API Key** miễn phí!*`;
    }

    return 'Mình đang chạy ở **Chế độ cục bộ** (chưa nhập Gemini API Key), hỗ trợ tra cứu không dấu **50 tác phẩm SGK, 12 biện pháp tu từ, cấu trúc đề thi 2025–2026, nhận định lý luận, dẫn chứng NLXH và rà soát bài viết**.\n\nBấm nút **Cài đặt** góc trên khung chat để dán **Google Gemini API Key** (miễn phí tại aistudio.google.com/apikey) để trò chuyện trực tiếp cùng **Gemini 3.8 Flash** nhé!';
  }

  function initChatbotWidget() {
    if (document.getElementById('vfChatFab')) return;

    let isOpen = false;
    let isExpanded = false;
    let showSettings = false;
    let isBusy = false;
    let activeAbort = null;
    let history = loadHistory();

    // Nút thu gọn góc phải dưới (FAB)
    const fab = document.createElement('button');
    fab.type = 'button';
    fab.id = 'vfChatFab';
    fab.className = 'vf-chat-fab';
    fab.setAttribute('aria-label', 'Mở trợ lý AI Ngữ văn Gemini');
    fab.setAttribute('aria-expanded', 'false');

    // Cửa sổ hỏi đáp nổi góc phải dưới (dựng khung 1 lần duy nhất -> tối ưu DOM, không nháy khi stream)
    const panel = document.createElement('section');
    panel.id = 'vfChatPanel';
    panel.className = 'vf-chat-panel';
    panel.setAttribute('aria-label', 'Cửa sổ hỏi đáp Gia sư AI Gemini');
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
            <h2 class="vf-chat-header__title">Gia sư VănFlow AI</h2>
            <div class="vf-chat-header__status">
              <span class="vf-chat-status-dot" id="vfChatStatusDot"></span>
              <span id="vfChatStatusText"></span>
            </div>
          </div>
        </div>
        <div class="vf-chat-header__actions">
          <button type="button" class="vf-chat-icon-btn vf-chat-expand-btn" id="vfChatExpandBtn" title="Phóng rộng / Thu gọn khung chat" aria-label="Phóng rộng khung chat">⤢</button>
          <button type="button" class="vf-chat-icon-btn" id="vfChatSettingsBtn" title="Cài đặt Gemini API Key & Model" aria-label="Cài đặt Gemini API Key">${window.VF ? window.VF.icon('settings') : '⚙'}</button>
          <button type="button" class="vf-chat-icon-btn" id="vfChatClearBtn" title="Làm mới cuộc trò chuyện" aria-label="Xóa lịch sử chat">↺</button>
          <button type="button" class="vf-chat-icon-btn" id="vfChatMinBtn" title="Thu nhỏ (Esc)" aria-label="Thu nhỏ cửa sổ chat">—</button>
        </div>
      </header>

      <div class="vf-chat-context-bar" id="vfChatContextBar" hidden></div>

      <div class="vf-chat-settings" id="vfChatSettingsDrawer" hidden>
        <div class="flex-between">
          <strong>Kết nối trực tiếp Google Gemini</strong>
          <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" style="font-size:0.78rem; font-weight:600;">Lấy Key miễn phí ↗</a>
        </div>
        <p class="text-muted" style="margin:4px 0 6px; font-size:0.75rem;">
          API Key chỉ lưu cục bộ trên trình duyệt, gửi qua header <code>x-goog-api-key</code> và không gửi về máy chủ nào khác.
        </p>
        <div class="vf-chat-settings__row">
          <input type="password" id="vfGeminiKeyInput" class="form-control" aria-label="Nhập Google Gemini API Key" placeholder="Dán Gemini API Key (AIza... hoặc AQ....)">
          <button type="button" class="btn btn--sm" id="vfToggleKeyVis" title="Hiện/Ẩn khóa" aria-label="Hiện hoặc ẩn khóa API">${window.VF ? window.VF.icon('eye') : '👁'}</button>
        </div>
        <div class="vf-chat-settings__row">
          <select id="vfGeminiModelSel" class="form-control" aria-label="Chọn phiên bản mô hình Gemini" style="flex:1;"></select>
          <button type="button" class="btn btn--sm" id="vfSyncModelsBtn" title="Tải danh sách model mới nhất trực tiếp từ Google" aria-label="Đồng bộ danh sách model mới nhất">↻</button>
        </div>
        <div class="vf-chat-settings__row">
          <button type="button" class="btn btn--primary btn--sm" id="vfSaveGeminiKey" style="flex:1;">Lưu &amp; Kiểm tra kết nối</button>
          <button type="button" class="btn btn--sm" id="vfRemoveGeminiKey" hidden>Xóa Key</button>
        </div>
        <div id="vfGeminiTestStatus" style="margin-top:6px; font-size:0.77rem;"></div>
      </div>

      <div class="vf-chat-messages" id="vfChatMessages" role="log" aria-live="polite"></div>
      <div class="vf-chat-prompts" id="vfChatPrompts" aria-label="Câu hỏi gợi ý nhanh"></div>

      <form class="vf-chat-composer" id="vfChatForm">
        <label class="sr-only" for="vfChatInput">Nhập câu hỏi Ngữ văn cho AI Gemini</label>
        <textarea id="vfChatInput" class="vf-chat-input" rows="1" placeholder="Hỏi về tác phẩm, dẫn chứng, mở bài..."></textarea>
        <button type="submit" class="vf-chat-send" id="vfChatSendBtn" aria-label="Gửi câu hỏi">${window.VF ? window.VF.icon('send') : '➤'}</button>
      </form>
    `;

    document.body.appendChild(fab);
    document.body.appendChild(panel);

    const statusDot = panel.querySelector('#vfChatStatusDot');
    const statusText = panel.querySelector('#vfChatStatusText');
    const contextBar = panel.querySelector('#vfChatContextBar');
    const settingsDrawer = panel.querySelector('#vfChatSettingsDrawer');
    const keyInput = panel.querySelector('#vfGeminiKeyInput');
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

    function populateModelSelect(selectedId) {
      const target = selectedId || getModel();
      const merged = Array.from(new Set([target, ...FALLBACK_CHAIN, ...getCachedModels()]))
        .filter((m) => m && !RETIRED_MODELS.has(m));
      modelSel.innerHTML = merged
        .map((m) => `<option value="${esc(m)}" ${m === target ? 'selected' : ''}>${esc(formatModelLabel(m))}</option>`)
        .join('');
    }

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
        fab.title = hasKey ? `Gia sư AI (Gemini Live · ${getModel()})` : 'Mở Gia sư AI VănFlow (Gemini)';
      }
    }

    function syncHeaderAndContext() {
      const hasKey = !!getApiKey();
      const curModel = getModel();
      statusDot.classList.toggle('is-local', !hasKey);
      statusText.textContent = hasKey
        ? `Gemini Live · ${curModel}`
        : 'Chế độ cục bộ · Bấm Cài đặt nối Gemini';

      const ctx = detectPageContext();
      if (ctx.label) {
        contextBar.hidden = false;
        contextBar.innerHTML = `<span class="vf-chat-context-pill">${window.VF ? window.VF.icon('book') : ''} <span>Ngữ cảnh: <strong>${esc(ctx.label)}</strong></span></span>`;
      } else {
        contextBar.hidden = true;
      }

      removeKeyBtn.hidden = !hasKey;
      keyInput.value = getApiKey();
      populateModelSelect(curModel);
      settingsDrawer.hidden = !showSettings;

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
        sendBtn.setAttribute('aria-label', 'Dừng câu trả lời AI');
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
      const quickPrompts = getQuickPrompts();
      promptsBox.innerHTML = quickPrompts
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
                ? '<div class="vf-chat-typing" aria-label="Gia sư AI đang soạn câu trả lời"><span></span><span></span><span></span></div>'
                : `${renderSafeMarkdown(m.text)}${m.isStreaming ? '<span class="vf-chat-cursor" aria-hidden="true"></span>' : ''}`
            }
          </div>
          ${
            showMeta
              ? `
            <div class="vf-chat-msg__meta">
              <span>${esc(m.source || 'VănFlow AI')}</span>
              <button type="button" class="vf-chat-mini-btn" data-chat-copy="${esc(m.id)}">${window.VF ? window.VF.icon('scroll') : ''} Chép</button>
              <button type="button" class="vf-chat-mini-btn" data-chat-retry="${esc(m.id)}">↻ Thử lại</button>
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
      if (scrollToBottom) msgBox.scrollTop = msgBox.scrollHeight;
    }

    function autoGrowInput() {
      input.style.height = 'auto';
      input.style.height = `${Math.min(104, Math.max(38, input.scrollHeight))}px`;
    }

    // Ủy quyền sự kiện tin nhắn (1 listener duy nhất -> không rò rỉ bộ nhớ)
    msgBox.addEventListener('click', (e) => {
      const copyBtn = e.target.closest('[data-chat-copy]');
      if (copyBtn) {
        const item = history.find((x) => x.id === copyBtn.dataset.chatCopy);
        if (!item) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(item.text).catch(() => {});
        }
        if (window.VF) window.VF.toast('Đã sao chép câu trả lời của AI!', 'success');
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
          kind: 'Gia sư AI Gemini',
          title: 'Ghi chú hỏi đáp AI',
          content: item.text.replace(/\*\*/g, ''),
        });
        if (window.VF) window.VF.toast('Đã lưu nội dung AI vào Sổ tay ôn thi!', 'success');
        return;
      }

      const insertBtn = e.target.closest('[data-chat-insert]');
      if (insertBtn) {
        const item = history.find((x) => x.id === insertBtn.dataset.chatInsert);
        const ta = document.getElementById('essayContent');
        if (!item || !ta) return;
        if (ta.readOnly) {
          if (window.VF) window.VF.toast('Đề bài này đã nộp/chấm điểm — hãy chọn đề đang mở để chèn vào bài!', 'info');
          return;
        }
        const clean = item.text.replace(/\*\*/g, '').replace(/^#{1,3}\s+/gm, '');
        ta.value = ta.value.trim() ? `${ta.value.trim()}\n\n${clean}` : clean;
        ta.dispatchEvent(new Event('input', { bubbles: true }));
        if (window.VF) window.VF.toast('Đã chèn gợi ý AI vào khung viết bài!', 'success');
      }
    });

    promptsBox.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-chat-prompt]');
      if (chip && !isBusy) sendMessage(chip.dataset.chatPrompt);
    });

    panel.querySelector('#vfChatMinBtn').addEventListener('click', () => {
      isOpen = false;
      renderFab();
      syncHeaderAndContext();
      fab.focus();
    });

    expandBtn.addEventListener('click', () => {
      isExpanded = !isExpanded;
      expandBtn.textContent = isExpanded ? '⤡' : '⤢';
      syncHeaderAndContext();
    });

    panel.querySelector('#vfChatSettingsBtn').addEventListener('click', () => {
      showSettings = !showSettings;
      syncHeaderAndContext();
      if (showSettings) keyInput.focus();
    });

    panel.querySelector('#vfChatClearBtn').addEventListener('click', () => {
      if (activeAbort) activeAbort.abort();
      history = loadHistory().slice(0, 1);
      try { sessionStorage.removeItem(CHAT_STORAGE); } catch (_) {}
      renderMessages();
      if (window.VF) window.VF.toast('Đã làm mới cuộc trò chuyện AI.', 'info');
    });

    panel.querySelector('#vfToggleKeyVis').addEventListener('click', () => {
      keyInput.type = keyInput.type === 'password' ? 'text' : 'password';
    });

    syncModelsBtn.addEventListener('click', async () => {
      const k = keyInput.value.trim() || getApiKey();
      if (!k) {
        testStatus.innerHTML = '<span style="color:var(--color-warning);">Hãy dán Gemini API Key trước khi đồng bộ danh sách model từ Google.</span>';
        return;
      }
      syncModelsBtn.disabled = true;
      testStatus.innerHTML = '<span class="text-muted">Đang tải danh sách model Gemini mới nhất từ Google...</span>';
      try {
        const live = await discoverGeminiModels(k);
        populateModelSelect(live[0] || getModel());
        testStatus.innerHTML = `<span style="color:var(--color-success); font-weight:600;">✓ Đã cập nhật ${live.length} model hoạt động (ưu tiên <code>${esc(live[0] || DEFAULT_MODEL)}</code>).</span>`;
      } catch (err) {
        testStatus.innerHTML = `<span style="color:var(--color-danger); font-weight:600;">✕ ${esc(friendlyGeminiError(err))}</span>`;
      } finally {
        syncModelsBtn.disabled = false;
      }
    });

    saveKeyBtn.addEventListener('click', async () => {
      const k = keyInput.value.trim();
      const chosen = modelSel.value;
      setModel(chosen);
      if (!k) {
        setApiKey('');
        testStatus.innerHTML = '<span style="color:var(--color-warning);">Đã chuyển về chế độ cục bộ (chưa nhập API Key).</span>';
        renderFab();
        syncHeaderAndContext();
        return;
      }
      setApiKey(k);
      saveKeyBtn.disabled = true;
      saveKeyBtn.textContent = 'Đang kiểm tra...';
      testStatus.innerHTML = '<span class="text-muted">Đang đồng bộ model mới nhất &amp; kiểm tra kết nối Google Gemini...</span>';
      try {
        let targetModel = chosen;
        try {
          const liveModels = await discoverGeminiModels(k);
          if (liveModels.length) {
            if (!liveModels.includes(targetModel)) targetModel = liveModels[0];
            populateModelSelect(targetModel);
          }
        } catch (_) {}

        try {
          await callGeminiQuickCheck(k, targetModel);
          setModel(targetModel);
        } catch (firstErr) {
          if (firstErr.status === 401 || firstErr.status === 403) throw firstErr;
          const res = await callGeminiWithAutoFallback(k, targetModel, [], 'Chào 1 câu ngắn xác nhận kết nối.', '', null, null);
          targetModel = res.modelUsed;
          setModel(targetModel);
        }

        testStatus.innerHTML = `<span style="color:var(--color-success); font-weight:600;">✓ Kết nối thành công với <code>${esc(targetModel)}</code>!</span>`;
        renderFab();
        syncHeaderAndContext();
        setTimeout(() => {
          showSettings = false;
          syncHeaderAndContext();
        }, 900);
      } catch (err) {
        testStatus.innerHTML = `<span style="color:var(--color-danger); font-weight:600;">✕ ${esc(friendlyGeminiError(err))}</span>`;
      } finally {
        saveKeyBtn.disabled = false;
        saveKeyBtn.textContent = 'Lưu & Kiểm tra kết nối';
      }
    });

    removeKeyBtn.addEventListener('click', () => {
      setApiKey('');
      testStatus.innerHTML = '';
      renderFab();
      syncHeaderAndContext();
      if (window.VF) window.VF.toast('Đã xóa Gemini API Key khỏi trình duyệt.', 'info');
    });

    sendBtn.addEventListener('click', () => {
      if (isBusy && activeAbort) {
        activeAbort.abort();
      }
    });

    input.addEventListener('input', autoGrowInput);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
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

    async function sendMessage(text, skipAppendUser = false) {
      if (isBusy || !text) return;
      if (!skipAppendUser) {
        history.push({ id: `u-${Date.now()}`, role: 'user', text });
      }
      const botId = `b-${Date.now()}`;
      const botEntry = { id: botId, role: 'bot', source: 'Google Gemini', text: '', isStreaming: true };
      history.push(botEntry);
      saveHistory(history.filter((m) => !m.isStreaming));

      isBusy = true;
      activeAbort = new AbortController();
      syncComposerState();
      renderMessages(true);

      const apiKey = getApiKey();
      const model = getModel();
      const ctx = detectPageContext();

      // Tối ưu vẽ luồng bằng requestAnimationFrame (mượt 60fps, không dựng lại toàn bảng)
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
        if (apiKey) {
          try {
            const historyBeforeCurrent = history.slice(0, -2);
            const res = await callGeminiWithAutoFallback(
              apiKey,
              model,
              historyBeforeCurrent,
              text,
              ctx.text,
              onStreamChunk,
              activeAbort.signal
            );
            botEntry.text = res.text;
            botEntry.source = `Google Gemini (${res.modelUsed})`;
          } catch (apiErr) {
            if (apiErr && apiErr.isUserAbort) {
              botEntry.text = botEntry.text
                ? `${botEntry.text}\n\n*(Đã dừng phản hồi theo yêu cầu)*`
                : '*(Đã dừng phản hồi theo yêu cầu)*';
              botEntry.source = `Google Gemini (${model})`;
            } else {
              botEntry.isError = true;
              botEntry.source = 'Trợ lý cục bộ (Dự phòng)';
              botEntry.text = `**Lưu ý kết nối Gemini:** ${friendlyGeminiError(apiErr)}\n\n**Gợi ý tạm thời từ kho cục bộ:**\n${buildLocalSmartReply(text)}`;
            }
          }
        } else {
          await new Promise((r) => setTimeout(r, 220));
          botEntry.text = buildLocalSmartReply(text);
          botEntry.source = 'Trợ lý VănFlow cục bộ';
        }
      } finally {
        if (rafId) window.cancelAnimationFrame(rafId);
        botEntry.isStreaming = false;
        activeAbort = null;
        isBusy = false;
        saveHistory(history);
        syncHeaderAndContext();
        syncComposerState();
        renderMessages(true);
        if (isOpen) input.focus();
      }
    }

    fab.addEventListener('click', () => {
      isOpen = !isOpen;
      renderFab();
      syncHeaderAndContext();
      if (isOpen) {
        renderPrompts();
        renderMessages(true);
        input.focus();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen) {
        isOpen = false;
        renderFab();
        syncHeaderAndContext();
        fab.focus();
      }
    });

    renderFab();
    syncHeaderAndContext();
    syncComposerState();
    renderPrompts();
    renderMessages(false);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initChatbotWidget);
  } else {
    initChatbotWidget();
  }
})(window, document);
