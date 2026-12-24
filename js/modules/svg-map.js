/* ==========================================================================
   VĂNFLOW — ĐỘNG CƠ BẢN ĐỒ TÁC PHẨM & NHÂN VẬT TƯƠNG TÁC SVG (js/modules/svg-map.js)
   Phụ trách: SV1 & SV2 (Cách truyền đạt 1 — Mục 11)
   Tái sử dụng trên cả visitor-preview.html (Bước 3) và student-work-view.html (Bước 4).
   ========================================================================== */

(function (window, document) {
  'use strict';

  const TYPE_META = {
    character: { label: 'Nhân vật',    icon: '👤', fill: '#713c46', stroke: '#d48a95', badgeCls: 'badge--primary' },
    event:     { label: 'Sự kiện',     icon: '📜', fill: '#8a6840', stroke: '#cca876', badgeCls: 'badge--warning' },
    relation:  { label: 'Mối liên hệ', icon: '🔗', fill: '#5b6952', stroke: '#9ca891', badgeCls: 'badge--success' },
  };

  function truncate(str, max) {
    const s = String(str || '').trim();
    return s.length > max ? `${s.slice(0, max - 1)}…` : s;
  }

  /**
   * Gắn bản đồ SVG tương tác vào vùng chứa.
   * @param {Object} opts
   * @param {HTMLElement} opts.stageEl - Vùng hiển thị SVG + tooltip
   * @param {HTMLElement} opts.detailEl - Vùng hiển thị chi tiết nút được chọn
   * @param {HTMLElement} [opts.filterEl] - Thanh lọc loại nút (tuỳ chọn)
   * @param {Array} opts.nodes - Danh sách workNodes của tác phẩm
   * @param {Array} [opts.characters] - Danh sách characters để bổ sung đặc điểm & trích dẫn
   * @param {string} [opts.workTitle] - Tên tác phẩm
   */
  function mountInteractiveMap({ stageEl, detailEl, filterEl, nodes, characters = [], workTitle = '' }) {
    if (!stageEl) return;

    const list = (nodes || []).slice().sort((a, b) => (a.order || 0) - (b.order || 0));
    if (!list.length) {
      window.VF.renderEmpty(
        stageEl,
        'Chưa có mắt xích bản đồ',
        'Giáo viên chưa dựng các nút nhân vật hoặc sự kiện cho tác phẩm này.'
      );
      if (detailEl) {
        detailEl.innerHTML = '<p class="text-muted text-sm" style="margin:0;">Chọn tác phẩm khác để trải nghiệm sơ đồ tương tác.</p>';
      }
      return;
    }

    const nodeById = new Map(list.map((n) => [Number(n.id), n]));
    const charById = new Map((characters || []).map((c) => [Number(c.id), c]));

    // Tạo danh sách cạnh nối: (1) cạnh từ nút relation; (2) cạnh nối sự kiện -> nhân vật liên quan
    const edges = [];
    const seenEdge = new Set();

    function addEdge(fromId, toId, kind, viaId) {
      const a = nodeById.get(Number(fromId));
      const b = nodeById.get(Number(toId));
      if (!a || !b || a.id === b.id) return;
      const key = `${Math.min(a.id, b.id)}-${Math.max(a.id, b.id)}-${kind}`;
      if (seenEdge.has(key)) return;
      seenEdge.add(key);
      edges.push({ a, b, kind, viaId: viaId || null });
    }

    list.forEach((n) => {
      if (n.type === 'relation' && n.fromNodeId && n.toNodeId) {
        addEdge(n.fromNodeId, n.toNodeId, 'relation', n.id);
      } else if (n.type === 'event' && n.characterId) {
        const charNode = list.find((c) => c.type === 'character' && Number(c.characterId) === Number(n.characterId));
        if (charNode) addEdge(charNode.id, n.id, 'event-link', null);
      }
    });

    // Nếu tác phẩm chỉ có các sự kiện nối tiếp (như thơ Tây Tiến), nối mạch diễn biến
    const mainNodes = list.filter((n) => n.type !== 'relation');
    if (!edges.length && mainNodes.length > 1) {
      for (let i = 0; i < mainNodes.length - 1; i++) {
        addEdge(mainNodes[i].id, mainNodes[i + 1].id, 'sequence', null);
      }
    }

    let activeFilter = 'all';
    let selectedId = list[0].id;

    if (filterEl) {
      filterEl.innerHTML = `
        <div class="flex-gap" role="group" aria-label="Lọc loại mắt xích bản đồ">
          <button type="button" class="chip-btn is-active" data-map-filter="all">Tất cả (${list.length})</button>
          <button type="button" class="chip-btn" data-map-filter="character">👤 Nhân vật</button>
          <button type="button" class="chip-btn" data-map-filter="event">📜 Sự kiện</button>
          <button type="button" class="chip-btn" data-map-filter="relation">🔗 Mối liên hệ</button>
        </div>
      `;
    }

    function computeBoxWidth(label, type) {
      const len = truncate(label, 28).length;
      const base = type === 'relation' ? 160 : 136;
      return Math.min(248, Math.max(base, len * 7.4 + 38));
    }

    function renderSvg() {
      const edgeSvg = edges
        .map((e) => {
          const midX = (e.a.x + e.b.x) / 2;
          const midY = (e.a.y + e.b.y) / 2 - (e.kind === 'relation' ? 0 : 18);
          const stroke = e.kind === 'relation' ? 'var(--color-primary)' : 'var(--color-accent)';
          const dash = e.kind === 'relation' ? '' : 'stroke-dasharray="6 5"';
          const width = e.kind === 'relation' ? 2.6 : 1.9;
          return `
            <path
              class="map-edge"
              data-from="${e.a.id}"
              data-to="${e.b.id}"
              data-via="${e.viaId || ''}"
              d="M ${e.a.x} ${e.a.y} Q ${midX} ${midY} ${e.b.x} ${e.b.y}"
              fill="none"
              stroke="${stroke}"
              stroke-width="${width}"
              stroke-linecap="round"
              opacity="0.78"
              ${dash}
            />
          `;
        })
        .join('');

      const nodeSvg = list
        .map((n) => {
          const meta = TYPE_META[n.type] || TYPE_META.event;
          const w = computeBoxWidth(n.label, n.type);
          const h = n.type === 'character' ? 46 : 44;
          const rx = n.type === 'character' ? 23 : n.type === 'relation' ? 14 : 8;
          const x = Math.max(14, Math.min(680 - w - 14, n.x - w / 2));
          const y = Math.max(14, Math.min(350 - h - 14, n.y - h / 2));
          const isSelected = Number(n.id) === Number(selectedId);
          const strokeW = isSelected ? 3.2 : 1.8;

          return `
            <g
              class="map-node ${isSelected ? 'is-selected' : ''}"
              data-node-id="${n.id}"
              data-node-type="${n.type}"
              tabindex="0"
              role="button"
              aria-label="${window.VF.escapeHtml(meta.label + ': ' + n.label)}"
              aria-pressed="${isSelected}"
            >
              <rect
                x="${x}"
                y="${y}"
                width="${w}"
                height="${h}"
                rx="${rx}"
                fill="${meta.fill}"
                stroke="${isSelected ? '#fcfaf6' : meta.stroke}"
                stroke-width="${strokeW}"
              />
              ${
                isSelected
                  ? `<rect x="${x - 3}" y="${y - 3}" width="${w + 6}" height="${h + 6}" rx="${rx + 2}" fill="none" stroke="${meta.stroke}" stroke-width="2" stroke-dasharray="4 3" />`
                  : ''
              }
              <text
                x="${x + w / 2}"
                y="${y + h / 2 + 5}"
                text-anchor="middle"
                fill="#fcfaf6"
                font-size="12.5"
                font-weight="600"
                font-family="Be Vietnam Pro, Segoe UI, Arial, sans-serif"
              >${window.VF.escapeHtml(meta.icon + ' ' + truncate(n.label, 27))}</text>
            </g>
          `;
        })
        .join('');

      stageEl.innerHTML = `
        <div class="svg-map-stage">
          <svg viewBox="0 0 680 350" role="img" aria-label="Bản đồ tương tác tác phẩm ${window.VF.escapeHtml(workTitle)}">
            <defs>
              <pattern id="vfMapGrid" width="34" height="34" patternUnits="userSpaceOnUse">
                <path d="M 34 0 L 0 0 0 34" fill="none" stroke="var(--border-strong)" stroke-opacity="0.32" stroke-width="1"/>
              </pattern>
            </defs>
            <rect width="680" height="350" rx="6" fill="url(#vfMapGrid)" />
            <text x="16" y="24" font-size="11.5" font-weight="600" fill="var(--color-gold-text)" font-family="Be Vietnam Pro, Segoe UI, Arial, sans-serif">
              SƠ ĐỒ CẤU TRÚC: ${window.VF.escapeHtml(workTitle.toUpperCase())}
            </text>
            <g class="map-edges-layer">${edgeSvg}</g>
            <g class="map-nodes-layer">${nodeSvg}</g>
          </svg>
          <div class="map-tooltip" id="vfMapTooltip" hidden></div>
        </div>
        <div class="flex-gap mt-2 text-sm text-muted">
          <span><strong style="color:var(--color-primary);">●</strong> Nhân vật</span>
          <span><strong style="color:var(--color-gold);">■</strong> Sự kiện then chốt</span>
          <span><strong style="color:var(--color-bamboo);">◆</strong> Mối liên hệ</span>
          <span>· Di chuột xem nhanh, nhấp hoặc nhấn Enter để mở phân tích chi tiết.</span>
        </div>
      `;

      applyFilterVisuals();
      bindSvgEvents();
    }

    function applyFilterVisuals() {
      stageEl.querySelectorAll('.map-node').forEach((g) => {
        const match = activeFilter === 'all' || g.dataset.nodeType === activeFilter;
        g.classList.toggle('is-dimmed', !match);
      });
      stageEl.querySelectorAll('.map-edge').forEach((p) => {
        const fromNode = nodeById.get(Number(p.dataset.from));
        const toNode = nodeById.get(Number(p.dataset.to));
        const viaNode = p.dataset.via ? nodeById.get(Number(p.dataset.via)) : null;
        const match =
          activeFilter === 'all' ||
          (fromNode && fromNode.type === activeFilter) ||
          (toNode && toNode.type === activeFilter) ||
          (viaNode && viaNode.type === activeFilter);
        p.classList.toggle('is-dimmed', !match);
      });
    }

    function renderDetail(node) {
      if (!detailEl || !node) return;
      const meta = TYPE_META[node.type] || TYPE_META.event;
      const linkedChar = node.characterId ? charById.get(Number(node.characterId)) : null;
      const fromNode = node.fromNodeId ? nodeById.get(Number(node.fromNodeId)) : null;
      const toNode = node.toNodeId ? nodeById.get(Number(node.toNodeId)) : null;

      detailEl.innerHTML = `
        <div class="flex-between mb-2">
          <span class="badge ${meta.badgeCls}">${meta.icon} ${meta.label}</span>
          <span class="text-sm text-muted">Mắt xích #${node.order || node.id}</span>
        </div>
        <h3 class="card__title mb-2">${window.VF.escapeHtml(node.label)}</h3>
        <p style="margin-top:0;">${window.VF.escapeHtml(node.detail)}</p>
        ${
          fromNode && toNode
            ? `<p class="text-sm text-muted"><strong>Kết nối:</strong> ${window.VF.escapeHtml(fromNode.label)} ⇄ ${window.VF.escapeHtml(toNode.label)}</p>`
            : ''
        }
        ${
          linkedChar
            ? `
            <div style="margin-top:12px; padding-top:12px; border-top:1px dashed var(--border-strong);">
              <div class="text-sm"><strong>Hồ sơ nhân vật liên kết:</strong> ${window.VF.escapeHtml(linkedChar.name)} (${window.VF.escapeHtml(linkedChar.role)})</div>
              <div class="flex-gap mt-1">
                ${(linkedChar.traits || [])
                  .map((t) => `<span class="badge badge--neutral">${window.VF.escapeHtml(t)}</span>`)
                  .join('')}
              </div>
              <p class="text-sm text-muted mt-1" style="margin-bottom:0;"><strong>Quan hệ:</strong> ${window.VF.escapeHtml(linkedChar.relation)}</p>
              ${linkedChar.quote ? window.VF.renderBlockquote(linkedChar.quote, linkedChar.name) : ''}
            </div>
          `
            : ''
        }
      `;
    }

    function bindSvgEvents() {
      const tooltip = stageEl.querySelector('#vfMapTooltip');
      const stageBox = stageEl.querySelector('.svg-map-stage');

      stageEl.querySelectorAll('.map-node').forEach((g) => {
        const node = nodeById.get(Number(g.dataset.nodeId));
        if (!node) return;

        const showTip = (clientX, clientY) => {
          if (!tooltip || !stageBox) return;
          const rect = stageBox.getBoundingClientRect();
          tooltip.textContent = `${node.label}: ${truncate(node.detail, 92)}`;
          tooltip.hidden = false;
          const left = Math.min(rect.width - 230, Math.max(10, clientX - rect.left + 12));
          const top = Math.min(rect.height - 64, Math.max(10, clientY - rect.top - 10));
          tooltip.style.left = `${left}px`;
          tooltip.style.top = `${top}px`;
        };

        g.addEventListener('mouseenter', (e) => showTip(e.clientX, e.clientY));
        g.addEventListener('mousemove', (e) => showTip(e.clientX, e.clientY));
        g.addEventListener('mouseleave', () => {
          if (tooltip) tooltip.hidden = true;
        });

        const selectNode = () => {
          selectedId = node.id;
          renderSvg();
          renderDetail(node);
        };

        g.addEventListener('click', selectNode);
        g.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            selectNode();
          }
        });
      });
    }

    if (filterEl) {
      filterEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-map-filter]');
        if (!btn) return;
        activeFilter = btn.dataset.mapFilter;
        filterEl.querySelectorAll('[data-map-filter]').forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.style.background = active ? 'var(--color-primary-btn-bg)' : '';
          b.style.color = active ? 'var(--color-primary-btn-text)' : '';
          b.style.borderColor = active ? 'var(--color-primary-btn-bg)' : '';
        });
        applyFilterVisuals();
      });
      const firstBtn = filterEl.querySelector('[data-map-filter="all"]');
      if (firstBtn) {
        firstBtn.style.background = 'var(--color-primary-btn-bg)';
        firstBtn.style.color = 'var(--color-primary-btn-text)';
        firstBtn.style.borderColor = 'var(--color-primary-btn-bg)';
      }
    }

    renderSvg();
    renderDetail(list[0]);
  }

  window.VanFlowSvgMap = { mountInteractiveMap };
})(window, document);
