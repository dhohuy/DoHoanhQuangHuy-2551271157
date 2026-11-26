/* ==========================================================================
   MODULE MÀN HÌNH 05: KHÁM PHÁ TÁC PHẨM & BẢN ĐỒ SVG TƯƠNG TÁC
   (js/modules/student-work-view.js) — ĐIỂM NHẤN TRUYỀN ĐẠT #1 (MỤC 11)
   Tệp HTML: pages/student-work-view.html | Vai trò: Học sinh | CRUD: R | SV1
   ========================================================================== */

(function () {
  'use strict';

  const host = document.getElementById('workViewHost');
  const searchInput = document.getElementById('workSearch');
  const genreFilter = document.getElementById('workGenreFilter');
  const workSelect = document.getElementById('workSelect');

  let allWorks = [];
  let genres = [];
  let allNodes = [];
  let allCharacters = [];
  let activeTab = 'map'; // 'map' | 'text'

  // Khôi phục cỡ chữ đọc cá nhân hóa
  const savedFont = localStorage.getItem('vanflow_reading_font');
  if (savedFont) document.documentElement.style.setProperty('--reading-size', savedFont);

  document.querySelectorAll('[data-font]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.documentElement.style.setProperty('--reading-size', btn.dataset.font);
      localStorage.setItem('vanflow_reading_font', btn.dataset.font);
      VF.toast('Đã cập nhật cỡ chữ đọc văn bản.');
    });
  });

  async function loadData() {
    VF.renderLoading(host, 'Đang tải văn bản tác phẩm và sơ đồ nhân vật tương tác...');
    try {
      const [workList, genreList, nodeList, charList] = await Promise.all([
        VanFlowAPI.getAll('works', { filters: { status: 'published' } }),
        VanFlowAPI.getAll('genres', { filters: { status: 'visible' }, ignoreDemoState: true }),
        VanFlowAPI.getAll('workNodes', { ignoreDemoState: true }),
        VanFlowAPI.getAll('characters', { ignoreDemoState: true }),
      ]);

      allWorks = workList;
      genres = genreList;
      allNodes = nodeList;
      allCharacters = charList;

      genreFilter.innerHTML = [
        '<option value="all">Tất cả thể loại</option>',
        ...genres.map((g) => `<option value="${g.id}">${VF.escapeHtml(g.name)}</option>`),
      ].join('');

      const params = new URLSearchParams(window.location.search);
      const requestedId = Number(params.get('workId'));
      syncWorkDropdown(requestedId);
    } catch (err) {
      VF.renderError(host, err.message, loadData);
    }
  }

  function getFilteredWorks() {
    const kw = searchInput.value.trim().toLowerCase();
    const gId = genreFilter.value;
    return allWorks.filter((w) => {
      const matchG = gId === 'all' || String(w.genreId) === String(gId);
      const matchKw =
        !kw ||
        String(w.title).toLowerCase().includes(kw) ||
        String(w.author).toLowerCase().includes(kw);
      return matchG && matchKw;
    });
  }

  function syncWorkDropdown(preferredId) {
    const list = getFilteredWorks();
    if (!list.length) {
      workSelect.innerHTML = '<option value="">(Không có tác phẩm khớp)</option>';
      VF.renderEmpty(
        host,
        'Không tìm thấy tác phẩm phù hợp',
        'Hãy thử từ khóa khác hoặc chọn lại tất cả thể loại.',
        'Xóa bộ lọc',
        () => {
          searchInput.value = '';
          genreFilter.value = 'all';
          syncWorkDropdown();
        }
      );
      return;
    }

    const selected = list.find((w) => Number(w.id) === Number(preferredId)) || list[0];
    workSelect.innerHTML = list
      .map((w) => `<option value="${w.id}" ${w.id === selected.id ? 'selected' : ''}>${VF.escapeHtml(w.title)} — ${VF.escapeHtml(w.author)}</option>`)
      .join('');
    renderCurrentWork();
  }

  function renderCurrentWork() {
    const work = allWorks.find((w) => String(w.id) === String(workSelect.value));
    if (!work) return;

    const genreName = (genres.find((g) => Number(g.id) === Number(work.genreId)) || {}).name || 'Văn học';
    const workNodes = allNodes.filter((n) => Number(n.workId) === Number(work.id));
    const workChars = allCharacters.filter((c) => Number(c.workId) === Number(work.id));
    const eventNodes = workNodes.filter((n) => n.type === 'event').sort((a, b) => (a.order || 0) - (b.order || 0));

    host.innerHTML = `
      <article class="card mb-3">
        <div class="flex-between">
          <div>
            <div class="flex-gap mb-2">
              <span class="badge badge--primary">${VF.escapeHtml(genreName)}</span>
              <span class="badge badge--neutral">Lớp ${VF.escapeHtml(work.gradeLevel || 12)}</span>
            </div>
            <h2 style="margin-bottom:4px;">${VF.escapeHtml(work.title)} — <span class="text-muted" style="font-weight:400;">${VF.escapeHtml(work.author)}</span></h2>
            <p class="text-sm" style="margin:0;"><strong>Chủ đề tư tưởng:</strong> ${VF.escapeHtml(work.theme)}</p>
          </div>
          <div class="flex-gap">
            <a class="btn btn--sm" href="student-outline.html?workId=${work.id}">🌿 Lập dàn ý tác phẩm này</a>
            <a class="btn btn--primary btn--sm" href="student-quiz.html?workId=${work.id}">🎯 Làm Quiz ôn tập</a>
          </div>
        </div>
        <p class="text-muted text-sm mt-2" style="margin-bottom:0;">${VF.escapeHtml(work.summary || '')}</p>
      </article>

      <div class="tabs" role="tablist">
        <button type="button" role="tab" class="tab-btn ${activeTab === 'map' ? 'is-active' : ''}" data-viewtab="map">🗺️ Bản đồ Nhân vật &amp; Sự kiện tương tác</button>
        <button type="button" role="tab" class="tab-btn ${activeTab === 'text' ? 'is-active' : ''}" data-viewtab="text">📖 Đọc văn bản &amp; Hồ sơ nhân vật</button>
      </div>

      <section id="tabMapPanel" ${activeTab === 'map' ? '' : 'hidden'}>
        <div class="split-7-5">
          <div class="card">
            <div class="flex-between mb-2">
              <span class="text-sm text-muted">💡 Di chuột xem nhanh Tooltip · Click (hoặc phím Tab + Enter) mở thẻ phân tích sâu</span>
              <button type="button" id="resetHighlightBtn" class="btn btn--sm">Hiện đầy đủ sơ đồ</button>
            </div>
            <div class="svg-map-stage" id="svgStageWrap">
              <svg id="interactiveWorkSvg" viewBox="0 0 680 350" role="group" aria-label="Sơ đồ tương tác nhân vật và sự kiện"></svg>
              <div id="svgTooltip" class="map-tooltip" hidden></div>
            </div>
          </div>

          <aside style="display:flex; flex-direction:column; gap:16px;">
            <div class="card" id="nodeDetailCard" aria-live="polite">
              <h3 class="card__title">Phân tích chi tiết mắt xích</h3>
              <p class="text-muted text-sm">Chọn một nút trên bản đồ bên trái hoặc một mốc sự kiện bên dưới để xem đặc điểm tính cách, ý nghĩa nghệ thuật và câu nói tiêu biểu.</p>
            </div>

            <div class="card">
              <h3 class="card__title mb-2">Dòng sự kiện chính (${eventNodes.length})</h3>
              ${
                eventNodes.length
                  ? `<ol style="padding-left:18px; margin:0; display:flex; flex-direction:column; gap:8px;">
                      ${eventNodes
                        .map(
                          (ev) => `
                        <li>
                          <button type="button" class="btn btn--sm" style="width:100%; justify-content:flex-start; text-align:left;" data-evnode="${ev.id}">
                            ${VF.escapeHtml(ev.label)}
                          </button>
                        </li>`
                        )
                        .join('')}
                    </ol>`
                  : '<p class="text-sm text-muted">Chưa có mốc sự kiện cho tác phẩm này.</p>'
              }
            </div>
          </aside>
        </div>
      </section>

      <section id="tabTextPanel" ${activeTab === 'text' ? '' : 'hidden'}>
        <div class="card mb-3">
          <h3 class="card__title mb-2">Trích đoạn văn bản trọng tâm</h3>
          <div class="work-reader">${VF.escapeHtml(work.content)}</div>
        </div>
        <div class="grid-3">
          ${workChars
            .map(
              (c) => `
            <article class="card">
              <span class="badge badge--primary mb-2">${VF.escapeHtml(c.role)}</span>
              <h3 class="card__title">${VF.escapeHtml(c.name)}</h3>
              <p class="text-sm">${VF.escapeHtml(c.detail)}</p>
              <div class="flex-gap mb-2">
                ${(c.traits || []).map((t) => `<span class="badge badge--neutral">${VF.escapeHtml(t)}</span>`).join('')}
              </div>
              ${c.quote ? `<blockquote class="text-sm text-muted" style="margin:8px 0 0; padding-left:10px; border-left:3px solid var(--color-primary);">“${VF.escapeHtml(c.quote)}”</blockquote>` : ''}
            </article>`
            )
            .join('')}
        </div>
      </section>
    `;

    bindWorkViewInteractions(workNodes, workChars);
  }

  function bindWorkViewInteractions(workNodes, workChars) {
    host.querySelectorAll('[data-viewtab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.viewtab;
        renderCurrentWork();
      });
    });

    const svg = document.getElementById('interactiveWorkSvg');
    const stageWrap = document.getElementById('svgStageWrap');
    const tooltip = document.getElementById('svgTooltip');
    const detailCard = document.getElementById('nodeDetailCard');
    if (!svg) return;

    const NS = 'http://www.w3.org/2000/svg';
    const el = (tag, attrs) => {
      const node = document.createElementNS(NS, tag);
      Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
      return node;
    };

    const visualNodes = workNodes.filter((n) => n.type !== 'relation');
    const relations = workNodes.filter((n) => n.type === 'relation');

    if (!visualNodes.length) {
      const msg = el('text', { x: 340, y: 175, 'text-anchor': 'middle', fill: '#64748b' });
      msg.textContent = 'Giáo viên chưa thêm mắt xích sơ đồ cho tác phẩm này.';
      svg.appendChild(msg);
      return;
    }

    const placed = visualNodes.map((n, i) => ({
      ...n,
      px: n.x || 150 + (i % 3) * 190,
      py: n.y || 110 + Math.floor(i / 3) * 145,
    }));
    const byId = Object.fromEntries(placed.map((n) => [n.id, n]));

    // Vẽ cạnh nối mạch sự kiện & quan hệ nhân vật
    for (let i = 0; i < placed.length - 1; i++) {
      const a = placed[i];
      const b = placed[i + 1];
      svg.appendChild(
        el('line', {
          class: 'map-edge',
          'data-a': a.id,
          'data-b': b.id,
          x1: a.px,
          y1: a.py,
          x2: b.px,
          y2: b.py,
          stroke: '#94a3b8',
          'stroke-width': '2',
          'stroke-dasharray': '6 4',
        })
      );
    }

    relations.forEach((rel) => {
      const from = byId[rel.fromNodeId];
      const to = byId[rel.toNodeId];
      if (!from || !to) return;
      const gEdge = el('g', { class: 'map-edge', 'data-a': from.id, 'data-b': to.id });
      gEdge.appendChild(el('line', { x1: from.px, y1: from.py, x2: to.px, y2: to.py, stroke: '#b45309', 'stroke-width': '2.5' }));
      const mx = (from.px + to.px) / 2;
      const my = (from.py + to.py) / 2 - 8;
      const caption = el('text', { x: mx, y: my, 'text-anchor': 'middle', 'font-size': '11', fill: '#b45309', 'font-weight': '600' });
      caption.textContent = rel.label;
      gEdge.appendChild(caption);
      svg.appendChild(gEdge);
    });

    function selectNode(node) {
      const charInfo = workChars.find((c) => Number(c.id) === Number(node.characterId));
      detailCard.innerHTML = `
        <span class="badge ${node.type === 'character' ? 'badge--primary' : 'badge--warning'} mb-2">
          ${node.type === 'character' ? '👤 Nhân vật' : '⚡ Sự kiện bước ngoặt'}
        </span>
        <h3 class="card__title">${VF.escapeHtml(node.label)}</h3>
        <p class="mt-2">${VF.escapeHtml(node.detail)}</p>
        ${
          charInfo
            ? `<div class="mt-2" style="border-top:1px solid var(--border-color); padding-top:10px;">
                <p class="text-sm" style="margin:0 0 6px;"><strong>Nhân vật liên quan:</strong> ${VF.escapeHtml(charInfo.name)} (${VF.escapeHtml(charInfo.role)})</p>
                <div class="flex-gap mb-2">
                  ${(charInfo.traits || []).map((t) => `<span class="badge badge--neutral">${VF.escapeHtml(t)}</span>`).join('')}
                </div>
                ${charInfo.quote ? `<p class="text-sm text-muted" style="font-style:italic; margin:0;">“${VF.escapeHtml(charInfo.quote)}”</p>` : ''}
              </div>`
            : ''
        }
      `;

      // Làm nổi bật nút đang chọn và các nút liên quan cùng nhân vật
      const relatedIds = new Set([
        node.id,
        ...placed
          .filter((p) => node.characterId && Number(p.characterId) === Number(node.characterId))
          .map((p) => p.id),
      ]);
      svg.querySelectorAll('.map-node').forEach((gn) => {
        gn.classList.toggle('is-dimmed', !relatedIds.has(Number(gn.dataset.nodeid)));
      });
    }

    placed.forEach((node) => {
      const g = el('g', {
        class: 'map-node',
        tabindex: '0',
        role: 'button',
        'data-nodeid': node.id,
        'aria-label': `${node.type === 'character' ? 'Nhân vật' : 'Sự kiện'}: ${node.label}`,
      });

      if (node.type === 'character') {
        g.appendChild(el('circle', { cx: node.px, cy: node.py, r: 40, fill: '#ffffff', stroke: '#0f766e', 'stroke-width': '3.5' }));
      } else {
        g.appendChild(el('rect', { x: node.px - 82, y: node.py - 25, width: 164, height: 50, rx: 10, fill: '#fef3c7', stroke: '#b45309', 'stroke-width': '2.5' }));
      }

      const txt = el('text', {
        x: node.px,
        y: node.py + 5,
        'text-anchor': 'middle',
        'font-size': '12.5',
        'font-weight': '700',
        fill: '#1e293b',
      });
      txt.textContent = node.label.length > 22 ? node.label.slice(0, 21) + '…' : node.label;
      g.appendChild(txt);

      const moveTooltip = (e) => {
        const rect = stageWrap.getBoundingClientRect();
        tooltip.hidden = false;
        tooltip.innerHTML = `<strong>${VF.escapeHtml(node.label)}</strong><br>${VF.escapeHtml(node.detail.slice(0, 85))}...`;
        tooltip.style.left = `${Math.min(rect.width - 220, Math.max(8, e.clientX - rect.left + 12))}px`;
        tooltip.style.top = `${Math.max(8, e.clientY - rect.top + 12)}px`;
      };

      g.addEventListener('mouseenter', moveTooltip);
      g.addEventListener('mousemove', moveTooltip);
      g.addEventListener('mouseleave', () => {
        tooltip.hidden = true;
      });
      g.addEventListener('click', () => selectNode(node));
      g.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectNode(node);
        }
      });

      svg.appendChild(g);
    });

    const resetBtn = document.getElementById('resetHighlightBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        svg.querySelectorAll('.map-node').forEach((gn) => gn.classList.remove('is-dimmed'));
      });
    }

    host.querySelectorAll('[data-evnode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = byId[Number(btn.dataset.evnode)];
        if (found) selectNode(found);
      });
    });
  }

  searchInput.addEventListener('input', () => syncWorkDropdown(workSelect.value));
  genreFilter.addEventListener('change', () => syncWorkDropdown(workSelect.value));
  workSelect.addEventListener('change', renderCurrentWork);

  VF.initRoleLayout({
    pageKey: 'student-work-view',
    allowedRoles: ['student'],
    title: 'Khám phá Tác phẩm & Bản đồ Nhân vật',
    subtitle: 'Trực quan hóa mạch sự kiện và hệ thống nhân vật thay cho cách đọc tuyến tính',
  }).then((user) => {
    if (user) loadData();
  });
})();
