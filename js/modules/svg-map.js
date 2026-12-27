/* ==========================================================================
   VĂNFLOW — ĐỘNG CƠ BẢN ĐỒ TÁC PHẨM & NHÂN VẬT TƯƠNG TÁC SVG (js/modules/svg-map.js)
   Phụ trách: Đỗ Hoành Quang Huy và Trương Quốc Nhật (Cách truyền đạt trực quan tác phẩm Ngữ văn THPT)
   Tái sử dụng trên: visitor-preview.html, student-work-view.html, teacher-work-manage.html.
   - Dưới 640 px: bố cục dọc, cỡ chữ hiển thị >= 12 px, tự ngắt dòng không cắt chữ.
   - Từ 640 px trở lên: giữ nguyên tọa độ x/y đã lưu của các nút nhân vật & sự kiện.
   - Mối liên hệ hiển thị dạng nhãn chọn được trên đường nối, nổi bật kết nối của nút đang chọn.
   ========================================================================== */

(function (window, document) {
  'use strict';

  const TYPE_META = {
    character: { label: 'Nhân vật',    iconName: 'user',   fill: '#356396', stroke: '#88c0d0', badgeCls: 'badge--primary' },
    event:     { label: 'Sự kiện',     iconName: 'scroll', fill: '#bd5342', stroke: '#ebcb8b', badgeCls: 'badge--warning' },
    relation:  { label: 'Mối liên hệ', iconName: 'link',   fill: '#2d7f85', stroke: '#a3be8c', badgeCls: 'badge--success' },
  };

  function truncate(str, max) {
    const s = String(str || '').trim();
    return s.length > max ? `${s.slice(0, max - 1)}…` : s;
  }

  /**
   * Ngắt nhãn dài theo ranh giới từ tiếng Việt để không bị cắt mất chữ trong hộp SVG.
   */
  function wrapLabel(text, maxCharsPerLine, maxLines = 3) {
    const clean = String(text || '').trim().replace(/\s+/g, ' ');
    if (!clean) return [''];
    const words = clean.split(' ');
    const lines = [];
    let current = '';

    for (let i = 0; i < words.length; i++) {
      const word = words[i];
      const next = current ? `${current} ${word}` : word;
      if (next.length <= maxCharsPerLine || !current) {
        current = next;
      } else {
        lines.push(current);
        current = word;
        if (lines.length === maxLines - 1) {
          const rest = [current].concat(words.slice(i + 1)).join(' ');
          lines.push(truncate(rest, maxCharsPerLine + 2));
          return lines;
        }
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  /**
   * Tính danh sách cạnh nối & gắn các nút mối liên hệ (type === 'relation') thành nhãn trên cạnh.
   */
  function buildGraphData(list) {
    const nodeById = new Map(list.map((n) => [Number(n.id), n]));
    const primaryNodes = list.filter((n) => n.type !== 'relation');
    const relationNodes = list.filter((n) => n.type === 'relation');

    const edges = [];
    const seenEdge = new Set();
    const attachedRelationIds = new Set();
    const relationEndpoints = new Map(); // relationId -> { a, b }

    function addEdge(fromNode, toNode, kind, relationNode) {
      if (!fromNode || !toNode || Number(fromNode.id) === Number(toNode.id)) return;
      const aId = Number(fromNode.id);
      const bId = Number(toNode.id);
      const relId = relationNode ? Number(relationNode.id) : 0;
      const key = `${Math.min(aId, bId)}-${Math.max(aId, bId)}-${kind}-${relId}`;
      if (seenEdge.has(key)) return;
      seenEdge.add(key);
      edges.push({
        idx: edges.length,
        a: fromNode,
        b: toNode,
        kind,
        relationNode: relationNode || null,
        viaId: relId || null,
      });
    }

    // 1. Nối các mối liên hệ (relation) thành đường nối có nhãn chọn được
    relationNodes.forEach((rel) => {
      let a = rel.fromNodeId ? nodeById.get(Number(rel.fromNodeId)) : null;
      let b = rel.toNodeId ? nodeById.get(Number(rel.toNodeId)) : null;

      // Trường hợp dữ liệu chỉ ghi 1 đầu mối hoặc chưa ghi đủ 2 đầu mối:
      // ghép thông minh với các nút chính trong cùng tác phẩm
      if (a && !b) {
        b = primaryNodes.find((p) => Number(p.id) !== Number(a.id)) || null;
      } else if (!a && b) {
        a = primaryNodes.find((p) => Number(p.id) !== Number(b.id)) || null;
      } else if (!a && !b && primaryNodes.length >= 2) {
        a = primaryNodes[0];
        b = primaryNodes[primaryNodes.length - 1];
      }

      if (a && b && Number(a.id) !== Number(b.id)) {
        addEdge(a, b, 'relation', rel);
        attachedRelationIds.add(Number(rel.id));
        relationEndpoints.set(Number(rel.id), { a, b });
      } else if (a || primaryNodes.length === 1) {
        // Tác phẩm chỉ có 1 nút sự kiện + 1 nút mối liên hệ: nối trực tiếp hai nút với nhau
        const anchor = a || primaryNodes[0];
        addEdge(anchor, rel, 'relation-standalone', null);
        relationEndpoints.set(Number(rel.id), { a: anchor, b: rel });
      }
    });

    // 2. Nối sự kiện -> nhân vật (theo characterId hoặc fromNodeId/toNodeId nếu có)
    primaryNodes.forEach((n) => {
      if (n.type === 'event' && n.characterId) {
        const charNode = primaryNodes.find(
          (c) => c.type === 'character' && Number(c.characterId) === Number(n.characterId)
        );
        if (charNode) addEdge(charNode, n, 'event-link', null);
      }
      if (n.fromNodeId) {
        const fromNode = nodeById.get(Number(n.fromNodeId));
        if (fromNode && fromNode.type !== 'relation') {
          const alreadyHasRel = edges.some(
            (e) =>
              e.kind === 'relation' &&
              ((Number(e.a.id) === Number(fromNode.id) && Number(e.b.id) === Number(n.id)) ||
                (Number(e.b.id) === Number(fromNode.id) && Number(e.a.id) === Number(n.id)))
          );
          if (!alreadyHasRel) addEdge(fromNode, n, 'event-link', null);
        }
      }
      if (n.toNodeId) {
        const toNode = nodeById.get(Number(n.toNodeId));
        if (toNode && toNode.type !== 'relation') {
          addEdge(n, toNode, 'event-link', null);
        }
      }
    });

    // 3. Nếu tác phẩm chỉ có các sự kiện nối tiếp (thơ, chính luận), nối mạch diễn biến tuần tự
    const nonRelEdges = edges.filter((e) => e.kind !== 'relation');
    if (!edges.length && primaryNodes.length > 1) {
      for (let i = 0; i < primaryNodes.length - 1; i++) {
        addEdge(primaryNodes[i], primaryNodes[i + 1], 'sequence', null);
      }
    } else if (!nonRelEdges.length && primaryNodes.length > 2) {
      // Bảo đảm nút sự kiện không bị cô lập nếu chỉ có 1 cạnh relation giữa 2 nhân vật
      const connectedPrimary = new Set();
      edges.forEach((e) => {
        connectedPrimary.add(Number(e.a.id));
        connectedPrimary.add(Number(e.b.id));
      });
      primaryNodes.forEach((p, idx) => {
        if (!connectedPrimary.has(Number(p.id)) && idx > 0) {
          addEdge(primaryNodes[idx - 1], p, 'sequence', null);
        }
      });
    }

    // Các nút hiển thị thành hộp chính (gồm character, event và relation đứng độc lập nếu có)
    const boxNodes = list.filter((n) => !attachedRelationIds.has(Number(n.id)));

    return { nodeById, primaryNodes, relationNodes, boxNodes, edges, attachedRelationIds, relationEndpoints };
  }

  /**
   * Gắn bản đồ SVG tương tác vào vùng chứa.
   */
  function mountInteractiveMap({
    stageEl,
    detailEl,
    filterEl,
    nodes,
    characters = [],
    workTitle = '',
    onExplore = null,
    onSaveInsight = null,
  }) {
    if (!stageEl) return;

    // Gỡ lắng nghe media query cũ nếu đang chuyển sang tác phẩm khác trong cùng vùng chứa
    if (typeof stageEl._vfMapCleanup === 'function') {
      stageEl._vfMapCleanup();
      stageEl._vfMapCleanup = null;
    }

    const list = (nodes || []).slice().sort((a, b) => (a.order || 0) - (b.order || 0));
    if (!list.length) {
      window.VF.renderEmpty(
        stageEl,
        'Chưa có mắt xích bản đồ',
        'Giáo viên chưa dựng các nút nhân vật hoặc sự kiện cho tác phẩm này.'
      );
      if (detailEl) {
        detailEl.innerHTML =
          '<p class="text-muted text-sm" style="margin:0;">Chọn tác phẩm khác để trải nghiệm sơ đồ tương tác.</p>';
      }
      return;
    }

    const graph = buildGraphData(list);
    const { nodeById, boxNodes, edges, relationEndpoints } = graph;
    const charById = new Map((characters || []).map((c) => [Number(c.id), c]));

    let activeFilter = 'all';
    let selectedId = Number(list[0].id);
    let zoomPct = 100;
    const ZOOM_MIN = 75;
    const ZOOM_MAX = 160;
    const ZOOM_STEP = 15;
    const hasCharacters = list.some((n) => n.type === 'character');
    const exploredSessionIds = new Set();

    function emitExplore(node) {
      if (!node) return;
      exploredSessionIds.add(Number(node.id));
      if (typeof onExplore === 'function') {
        onExplore({
          kind: node.type || 'event',
          id: Number(node.id),
          label: node.label || '',
          detail: node.detail || '',
          totalNodes: list.length,
          hasCharacters,
        });
      }
    }

    const mqMobile = window.matchMedia ? window.matchMedia('(max-width: 639px)') : null;
    const isMobileLayout = () => (mqMobile ? mqMobile.matches : window.innerWidth < 640);
    const supportsHoverTip = () =>
      window.matchMedia ? window.matchMedia('(hover: hover) and (pointer: fine)').matches : true;

    if (filterEl) {
      filterEl.innerHTML = `
        <div class="flex-gap" role="group" aria-label="Lọc loại mắt xích bản đồ">
          <button type="button" class="chip-btn is-active" data-map-filter="all">Tất cả (${list.length})</button>
          <button type="button" class="chip-btn" data-map-filter="character">${window.VF.icon('user')} Nhân vật</button>
          <button type="button" class="chip-btn" data-map-filter="event">${window.VF.icon('scroll')} Sự kiện</button>
          <button type="button" class="chip-btn" data-map-filter="relation">${window.VF.icon('link')} Mối liên hệ</button>
        </div>
      `;
    }

    /** Dựng bố cục DESKTOP (>= 640 px): giữ nguyên tọa độ x/y đã lưu */
    function computeDesktopLayout() {
      const W = 680;
      const H = 370;
      const nodeRects = new Map();

      // 1. Đặt các nút chính theo đúng tọa độ x/y đã lưu (giới hạn an toàn trong khung viewBox)
      boxNodes.forEach((n) => {
        const isStandaloneRel = n.type === 'relation';
        const fontSize = isStandaloneRel ? 13 : 13.5;
        const lineHeight = isStandaloneRel ? 16.5 : 17.5;
        const lines = wrapLabel(n.label, isStandaloneRel ? 20 : 19, 3);
        const longest = Math.max(...lines.map((l) => l.length));
        const w = clamp(Math.round(longest * 8.1 + 48), 136, 232);
        const h = Math.max(48, Math.round(lines.length * lineHeight + 22));
        const cx = clamp(Number(n.x) || W / 2, w / 2 + 12, W - w / 2 - 12);
        const cy = clamp(Number(n.y) || H / 2, h / 2 + 14, H - h / 2 - 14);
        nodeRects.set(Number(n.id), { node: n, cx, cy, x: cx - w / 2, y: cy - h / 2, w, h, lines, fontSize, lineHeight });
      });

      // 2. Dựng đường nối & nhãn mối liên hệ chọn được đặt ngay trên cung đường nối
      const renderedEdges = [];
      const edgeLabels = [];

      edges.forEach((e) => {
        const ra = nodeRects.get(Number(e.a.id));
        const rb = nodeRects.get(Number(e.b.id));
        if (!ra || !rb) return;

        if (e.kind === 'relation' && e.relationNode) {
          const rel = e.relationNode;
          const lines = wrapLabel(rel.label, 19, 2);
          const longest = Math.max(...lines.map((l) => l.length));
          const fontSize = 12.8;
          const lineHeight = 16;
          const w = clamp(Math.round(longest * 7.2 + 30), 124, 188);
          const h = Math.max(32, Math.round(lines.length * lineHeight + 14));

          // Tọa độ điểm giữa đường cong lấy từ tọa độ đã lưu của relation hoặc trung điểm 2 nút
          let lx = Number.isFinite(Number(rel.x)) ? Number(rel.x) : (ra.cx + rb.cx) / 2;
          let ly = Number.isFinite(Number(rel.y)) ? Number(rel.y) : (ra.cy + rb.cy) / 2;

          // Nếu nhãn nằm quá sát 1 nút khác, dịch nhẹ về trung điểm đường nối
          const hitsBox = (px, py) =>
            Array.from(nodeRects.values()).some(
              (b) =>
                px + w / 2 > b.x - 4 &&
                px - w / 2 < b.x + b.w + 4 &&
                py + h / 2 > b.y - 4 &&
                py - h / 2 < b.y + b.h + 4
            );
          if (hitsBox(lx, ly)) {
            lx = (ra.cx + rb.cx) / 2;
            ly = (ra.cy + rb.cy) / 2;
          }
          lx = clamp(lx, w / 2 + 12, W - w / 2 - 12);
          ly = clamp(ly, h / 2 + 12, H - h / 2 - 12);

          // Tính điểm điều khiển Bézier bậc 2 sao cho đường cong đi qua chính giữa nhãn (t = 0.5)
          const qx = 2 * lx - 0.5 * (ra.cx + rb.cx);
          const qy = 2 * ly - 0.5 * (ra.cy + rb.cy);
          const d = `M ${ra.cx.toFixed(1)} ${ra.cy.toFixed(1)} Q ${qx.toFixed(1)} ${qy.toFixed(1)} ${rb.cx.toFixed(1)} ${rb.cy.toFixed(1)}`;

          renderedEdges.push({ edge: e, d });
          edgeLabels.push({
            node: rel,
            edgeIdx: e.idx,
            cx: lx,
            cy: ly,
            x: lx - w / 2,
            y: ly - h / 2,
            w,
            h,
            lines,
            fontSize,
            lineHeight,
          });
        } else {
          const midX = (ra.cx + rb.cx) / 2;
          const midY = (ra.cy + rb.cy) / 2 - 18;
          const d = `M ${ra.cx.toFixed(1)} ${ra.cy.toFixed(1)} Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${rb.cx.toFixed(1)} ${rb.cy.toFixed(1)}`;
          renderedEdges.push({ edge: e, d });
        }
      });

      return { W, H, nodeRects, renderedEdges, edgeLabels, compact: false };
    }

    /** Dựng bố cục DỌC cho điện thoại (< 640 px): tỉ lệ ~1:1, chữ hiển thị >= 12 px kể cả mốc 360 px */
    function computeMobileLayout() {
      const W = 320;
      const spineX = 172; // Chừa 42 px bên trái làm đường ray nối các nút không kề nhau
      const boxW = 250;   // 172 - 125 = 47 (trái) ... 297 (phải) -> lề phải 23 px
      const nodeFontSize = 15;
      const nodeLineHeight = 20;
      const relFontSize = 14.5;
      const relLineHeight = 19;

      // Xác định cặp nút chính liền kề có nhãn mối liên hệ để chừa khoảng trống hợp lý giữa 2 nút
      const nodeIndexMap = new Map(boxNodes.map((n, idx) => [Number(n.id), idx]));
      const inlineRelAfterIndex = new Map(); // index -> [relationEdge]
      const extraRelEdges = [];

      edges.forEach((e) => {
        if (e.kind !== 'relation' || !e.relationNode) return;
        const ia = nodeIndexMap.get(Number(e.a.id));
        const ib = nodeIndexMap.get(Number(e.b.id));
        if (ia === undefined || ib === undefined) return;
        if (Math.abs(ia - ib) === 1) {
          const slot = Math.min(ia, ib);
          if (!inlineRelAfterIndex.has(slot)) inlineRelAfterIndex.set(slot, []);
          inlineRelAfterIndex.get(slot).push(e);
        } else {
          extraRelEdges.push({ edge: e, minIdx: Math.min(ia, ib), maxIdx: Math.max(ia, ib) });
        }
      });

      const nodeRects = new Map();
      const renderedEdges = [];
      const edgeLabels = [];

      let cursorY = 18;
      boxNodes.forEach((n, idx) => {
        const lines = wrapLabel(n.label, 25, 3);
        const h = Math.max(50, Math.round(lines.length * nodeLineHeight + 22));
        const cx = spineX;
        const cy = cursorY + h / 2;
        nodeRects.set(Number(n.id), {
          node: n,
          cx,
          cy,
          x: cx - boxW / 2,
          y: cursorY,
          w: boxW,
          h,
          lines,
          fontSize: nodeFontSize,
          lineHeight: nodeLineHeight,
        });
        cursorY += h;

        // Nếu ngay sau nút này có nhãn mối liên hệ nối tới nút kế tiếp -> chừa khoảng rộng cho nhãn + dây nối rõ
        const inlineRels = inlineRelAfterIndex.get(idx) || [];
        if (inlineRels.length) {
          inlineRels.forEach((relEdge) => {
            const rel = relEdge.relationNode;
            const rLines = wrapLabel(rel.label, 21, 2);
            const rLongest = Math.max(...rLines.map((l) => l.length));
            const rw = clamp(Math.round(rLongest * 7.8 + 30), 154, 238);
            const rh = Math.max(38, Math.round(rLines.length * relLineHeight + 14));
            cursorY += 20;
            const rcy = cursorY + rh / 2;
            edgeLabels.push({
              node: rel,
              edgeIdx: relEdge.idx,
              cx: spineX,
              cy: rcy,
              x: spineX - rw / 2,
              y: cursorY,
              w: rw,
              h: rh,
              lines: rLines,
              fontSize: relFontSize,
              lineHeight: relLineHeight,
            });
            cursorY += rh + 20;
          });
        } else if (idx < boxNodes.length - 1) {
          cursorY += 28;
        }
      });

      // Dựng nhãn cho các mối liên hệ nối 2 nút không liền kề (nằm gọn dưới cùng có đường ray nối bên trái)
      let railOffset = 0;
      extraRelEdges.forEach(({ edge: relEdge }) => {
        const ra = nodeRects.get(Number(relEdge.a.id));
        const rb = nodeRects.get(Number(relEdge.b.id));
        if (!ra || !rb) return;

        const rel = relEdge.relationNode;
        const rLines = wrapLabel(rel.label, 21, 2);
        const rLongest = Math.max(...rLines.map((l) => l.length));
        const rw = clamp(Math.round(rLongest * 7.8 + 30), 158, 240);
        const rh = Math.max(38, Math.round(rLines.length * relLineHeight + 14));

        cursorY += 22;
        const rcy = cursorY + rh / 2;
        const rxLeft = spineX - rw / 2;
        edgeLabels.push({
          node: rel,
          edgeIdx: relEdge.idx,
          cx: spineX,
          cy: rcy,
          x: rxLeft,
          y: cursorY,
          w: rw,
          h: rh,
          lines: rLines,
          fontSize: relFontSize,
          lineHeight: relLineHeight,
        });

        // Đường ray nối mượt bên trái từ nút A -> nút B -> vòng xuống nhãn mối liên hệ
        const railX = clamp(16 + railOffset * 10, 12, 36);
        railOffset += 1;
        const d = [
          `M ${ra.x} ${ra.cy.toFixed(1)}`,
          `H ${railX}`,
          `V ${rcy.toFixed(1)}`,
          `H ${rxLeft.toFixed(1)}`,
          `M ${rb.x} ${rb.cy.toFixed(1)}`,
          `H ${railX}`,
        ].join(' ');
        renderedEdges.push({ edge: relEdge, d });
        cursorY += rh;
      });

      // Dựng đường nối cho các cạnh liền kề và cạnh sự kiện / trình tự
      let sideLane = 0;
      edges.forEach((e) => {
        if (renderedEdges.some((re) => re.edge.idx === e.idx)) return;
        const ra = nodeRects.get(Number(e.a.id));
        const rb = nodeRects.get(Number(e.b.id));
        if (!ra || !rb) return;

        const ia = nodeIndexMap.get(Number(e.a.id));
        const ib = nodeIndexMap.get(Number(e.b.id));

        if (ia !== undefined && ib !== undefined && Math.abs(ia - ib) === 1) {
          const topBox = ra.cy < rb.cy ? ra : rb;
          const botBox = ra.cy < rb.cy ? rb : ra;
          const d = `M ${spineX} ${(topBox.y + topBox.h).toFixed(1)} L ${spineX} ${botBox.y.toFixed(1)}`;
          renderedEdges.push({ edge: e, d });
        } else {
          // Nối 2 nút cách nhau bằng đường cong gọn bên lề trái, không cắt ngang chữ
          const railX = clamp(24 + (sideLane % 3) * 7, 14, 40);
          sideLane += 1;
          const d = `M ${ra.x} ${ra.cy.toFixed(1)} C ${railX} ${ra.cy.toFixed(1)}, ${railX} ${rb.cy.toFixed(1)}, ${rb.x} ${rb.cy.toFixed(1)}`;
          renderedEdges.push({ edge: e, d });
        }
      });

      const H = Math.max(200, Math.round(cursorY + 22));
      return { W, H, nodeRects, renderedEdges, edgeLabels, compact: true };
    }

    /** Vẽ nội dung chữ nhiều dòng (<tspan>) căn giữa theo cả chiều ngang và chiều dọc */
    function renderMultilineText(cx, cy, lines, fontSize, lineHeight, fill, weight = 600) {
      const startY = cy - ((lines.length - 1) * lineHeight) / 2 + fontSize * 0.35;
      return `
        <text
          x="${cx.toFixed(1)}"
          y="${startY.toFixed(1)}"
          text-anchor="middle"
          fill="${fill}"
          font-size="${fontSize}"
          font-weight="${weight}"
          font-family="Be Vietnam Pro, Segoe UI, Arial, sans-serif"
        >${lines
          .map(
            (line, i) =>
              `<tspan x="${cx.toFixed(1)}" ${i === 0 ? '' : `dy="${lineHeight}"`}>${window.VF.escapeHtml(line)}</tspan>`
          )
          .join('')}</text>
      `;
    }

    /** Tính tập các cạnh và nút lân cận kết nối trực tiếp với nút đang chọn */
    function getConnectedSets(selId) {
      const connectedEdges = new Set();
      const neighborNodes = new Set([Number(selId)]);

      edges.forEach((e) => {
        const isDirectNode = Number(e.a.id) === Number(selId) || Number(e.b.id) === Number(selId);
        const isEdgeRelation = e.viaId && Number(e.viaId) === Number(selId);
        if (isDirectNode || isEdgeRelation) {
          connectedEdges.add(e.idx);
          neighborNodes.add(Number(e.a.id));
          neighborNodes.add(Number(e.b.id));
          if (e.viaId) neighborNodes.add(Number(e.viaId));
        }
      });

      return { connectedEdges, neighborNodes };
    }

    /** Cập nhật nổi bật nút đang chọn + kết nối liên quan + bộ lọc ngay trên DOM (giữ nguyên focus bàn phím) */
    function updateVisualStates() {
      const { connectedEdges, neighborNodes } = getConnectedSets(selectedId);
      const hasConnections = connectedEdges.size > 0;

      stageEl.querySelectorAll('.map-node').forEach((g) => {
        const nid = Number(g.dataset.nodeId);
        const ntype = g.dataset.nodeType;
        const isSelected = nid === Number(selectedId);
        const isNeighbor = !isSelected && neighborNodes.has(nid);
        const filterMatch = activeFilter === 'all' || ntype === activeFilter;

        g.classList.toggle('is-selected', isSelected);
        g.classList.toggle('is-neighbor', isNeighbor);
        g.classList.toggle('is-dimmed', !filterMatch);
        g.classList.toggle('is-unrelated', filterMatch && hasConnections && !isSelected && !isNeighbor);
        g.setAttribute('aria-pressed', String(isSelected));

        const ring = g.querySelector('.map-node__ring');
        if (ring) ring.style.display = isSelected ? '' : 'none';
      });

      stageEl.querySelectorAll('.map-edge').forEach((p) => {
        const eidx = Number(p.dataset.edgeIdx);
        const fromNode = nodeById.get(Number(p.dataset.from));
        const toNode = nodeById.get(Number(p.dataset.to));
        const viaNode = p.dataset.via ? nodeById.get(Number(p.dataset.via)) : null;

        const filterMatch =
          activeFilter === 'all' ||
          (fromNode && fromNode.type === activeFilter) ||
          (toNode && toNode.type === activeFilter) ||
          (viaNode && viaNode.type === activeFilter);
        const isConnected = connectedEdges.has(eidx);

        p.classList.toggle('is-connected', isConnected);
        p.classList.toggle('is-dimmed', !filterMatch);
        p.classList.toggle('is-unrelated', filterMatch && hasConnections && !isConnected);
      });
    }

    function renderSvg() {
      const layout = isMobileLayout() ? computeMobileLayout() : computeDesktopLayout();
      const { W, H, nodeRects, renderedEdges, edgeLabels, compact } = layout;

      const edgeSvg = renderedEdges
        .map(({ edge: e, d }) => {
          const isRel = e.kind === 'relation' || e.kind === 'relation-standalone';
          const cls = isRel ? 'map-edge map-edge--relation' : 'map-edge map-edge--link';
          const stroke = isRel ? 'var(--color-olive)' : 'var(--color-accent)';
          const width = isRel ? 2.4 : 1.9;
          const dash = isRel ? '' : 'stroke-dasharray="5 4"';
          return `
            <path
              class="${cls}"
              data-edge-idx="${e.idx}"
              data-from="${e.a.id}"
              data-to="${e.b.id}"
              data-via="${e.viaId || ''}"
              d="${d}"
              fill="none"
              stroke="${stroke}"
              stroke-width="${width}"
              stroke-linecap="round"
              stroke-linejoin="round"
              ${dash}
            />
          `;
        })
        .join('');

      const nodeSvg = Array.from(nodeRects.values())
        .map((box) => {
          const n = box.node;
          const meta = TYPE_META[n.type] || TYPE_META.event;
          const rx = n.type === 'character' ? Math.min(24, box.h / 2) : n.type === 'relation' ? 14 : 8;
          const isSelected = Number(n.id) === Number(selectedId);
          const typeTag = n.type === 'character' ? '●' : n.type === 'relation' ? '◆' : '■';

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
                class="map-node__box"
                x="${box.x.toFixed(1)}"
                y="${box.y.toFixed(1)}"
                width="${box.w.toFixed(1)}"
                height="${box.h.toFixed(1)}"
                rx="${rx}"
                fill="${meta.fill}"
                stroke="${meta.stroke}"
                stroke-width="1.8"
              />
              <rect
                class="map-node__ring"
                x="${(box.x - 4).toFixed(1)}"
                y="${(box.y - 4).toFixed(1)}"
                width="${(box.w + 8).toFixed(1)}"
                height="${(box.h + 8).toFixed(1)}"
                rx="${rx + 3}"
                fill="none"
                stroke="var(--color-primary)"
                stroke-width="2.2"
                stroke-dasharray="5 3"
                style="${isSelected ? '' : 'display:none;'}"
              />
              <text
                x="${(box.x + 9).toFixed(1)}"
                y="${(box.y + 13).toFixed(1)}"
                fill="${meta.stroke}"
                font-size="${compact ? 9.5 : 8.5}"
                aria-hidden="true"
              >${typeTag}</text>
              ${renderMultilineText(box.cx, box.cy, box.lines, box.fontSize, box.lineHeight, '#f3f6fa', 600)}
            </g>
          `;
        })
        .join('');

      // Nhãn mối liên hệ nằm trên đường nối: gọn, nền giấy sáng/tối theo theme, chọn được như nút
      const edgeLabelSvg = edgeLabels
        .map((lbl) => {
          const n = lbl.node;
          const isSelected = Number(n.id) === Number(selectedId);
          const rx = Math.min(16, lbl.h / 2);
          return `
            <g
              class="map-node map-edge-label ${isSelected ? 'is-selected' : ''}"
              data-node-id="${n.id}"
              data-node-type="relation"
              data-edge-idx="${lbl.edgeIdx}"
              tabindex="0"
              role="button"
              aria-label="${window.VF.escapeHtml('Mối liên hệ: ' + n.label)}"
              aria-pressed="${isSelected}"
            >
              <rect
                class="map-edge-label__bg"
                x="${lbl.x.toFixed(1)}"
                y="${lbl.y.toFixed(1)}"
                width="${lbl.w.toFixed(1)}"
                height="${lbl.h.toFixed(1)}"
                rx="${rx}"
                fill="var(--bg-surface)"
                stroke="var(--color-olive)"
                stroke-width="1.8"
              />
              <rect
                class="map-node__ring"
                x="${(lbl.x - 3.5).toFixed(1)}"
                y="${(lbl.y - 3.5).toFixed(1)}"
                width="${(lbl.w + 7).toFixed(1)}"
                height="${(lbl.h + 7).toFixed(1)}"
                rx="${rx + 2.5}"
                fill="none"
                stroke="var(--color-primary)"
                stroke-width="2"
                stroke-dasharray="4 3"
                style="${isSelected ? '' : 'display:none;'}"
              />
              ${renderMultilineText(lbl.cx, lbl.cy, lbl.lines, lbl.fontSize, lbl.lineHeight, 'var(--text-heading)', 600)}
            </g>
          `;
        })
        .join('');

      const eventTimelineNodes = list
        .filter((n) => n.type === 'event')
        .sort((a, b) => (a.order || 0) - (b.order || 0));

      stageEl.innerHTML = `
        <div class="svg-map-stage ${compact ? 'is-vertical' : 'is-desktop'}">
          <div class="svg-map-stage__head">
            <div class="svg-map-stage__title">
              Sơ đồ cấu trúc: <strong>${window.VF.escapeHtml(workTitle)}</strong>
            </div>
            ${
              compact
                ? `
              <button type="button" class="btn btn--sm" data-map-overview="1" aria-label="Quay về toàn cảnh bản đồ">↻ Toàn cảnh</button>
            `
                : `
              <div class="svg-map-zoom" role="group" aria-label="Phóng to thu nhỏ và quay về toàn cảnh bản đồ SVG">
                <button type="button" class="svg-map-zoom__btn" data-map-zoom="out" aria-label="Thu nhỏ bản đồ" ${zoomPct <= ZOOM_MIN ? 'disabled' : ''}>−</button>
                <span class="svg-map-zoom__pct" id="vfMapZoomPct">${zoomPct}%</span>
                <button type="button" class="svg-map-zoom__btn" data-map-zoom="in" aria-label="Phóng to bản đồ" ${zoomPct >= ZOOM_MAX ? 'disabled' : ''}>+</button>
                <button type="button" class="svg-map-zoom__btn" data-map-zoom="reset" aria-label="Đặt lại tỉ lệ 100%" ${zoomPct === 100 ? 'disabled' : ''}>Vừa</button>
                <button type="button" class="svg-map-zoom__btn" data-map-overview="1" aria-label="Quay về toàn cảnh bản đồ">Toàn cảnh</button>
              </div>
            `
            }
          </div>
          <div class="svg-map-viewport">
            <svg
              viewBox="0 0 ${W} ${H}"
              class="svg-map-canvas"
              style="${compact ? '' : `width:${zoomPct}%; max-width:none;`}"
              role="img"
              aria-label="Bản đồ tương tác tác phẩm ${window.VF.escapeHtml(workTitle)}"
            >
              <title>Bản đồ tương tác tác phẩm ${window.VF.escapeHtml(workTitle)}</title>
              <defs>
                <pattern id="vfMapGrid-${W}" width="32" height="32" patternUnits="userSpaceOnUse">
                  <path d="M 32 0 L 0 0 0 32" fill="none" stroke="var(--border-strong)" stroke-opacity="0.28" stroke-width="1"/>
                </pattern>
              </defs>
              <rect width="${W}" height="${H}" rx="6" fill="url(#vfMapGrid-${W})" />
              <g class="map-edges-layer">${edgeSvg}</g>
              <g class="map-nodes-layer">${nodeSvg}</g>
              <g class="map-edge-labels-layer">${edgeLabelSvg}</g>
            </svg>
          </div>
          <div class="map-tooltip" id="vfMapTooltip" hidden></div>
        </div>
        ${
          eventTimelineNodes.length >= 2
            ? `
          <div class="svg-map-timeline" role="region" aria-label="Mạch sự kiện chính theo trình tự">
            <span class="svg-map-timeline__label">Mạch sự kiện:</span>
            ${eventTimelineNodes
              .map(
                (ev, idx) =>
                  `<button type="button" class="chip-btn ${Number(ev.id) === Number(selectedId) ? 'is-active' : ''}" data-timeline-node="${ev.id}">${idx + 1}. ${window.VF.escapeHtml(truncate(ev.label, 24))}</button>`
              )
              .join('')}
          </div>
        `
            : ''
        }
        <div class="svg-map-meta">
          <div class="svg-map-legend" aria-label="Chú giải ký hiệu bản đồ">
            <span><strong style="color:var(--color-primary);">●</strong> Nhân vật</span>
            <span><strong style="color:var(--color-gold-text);">■</strong> Sự kiện then chốt</span>
            <span><strong style="color:var(--color-olive-text);">◆</strong> Mối liên hệ trên đường nối</span>
          </div>
          <p class="svg-map-hint svg-map-hint--pointer">Di chuột xem nhanh, nhấp hoặc dùng phím mũi tên / Enter vào nút hoặc nhãn liên hệ để mở phân tích chi tiết.</p>
          <p class="svg-map-hint svg-map-hint--touch">Chạm vào từng nút hoặc nhãn mối liên hệ để xem phân tích chi tiết và các kết nối liên quan.</p>
        </div>
      `;

      updateVisualStates();
      bindSvgEvents();
    }

    function renderDetail(node) {
      if (!detailEl || !node) return;
      const meta = TYPE_META[node.type] || TYPE_META.event;
      const linkedChar = node.characterId ? charById.get(Number(node.characterId)) : null;
      const relPair = relationEndpoints.get(Number(node.id));
      const fromNode = relPair ? relPair.a : node.fromNodeId ? nodeById.get(Number(node.fromNodeId)) : null;
      const toNode = relPair ? relPair.b : node.toNodeId ? nodeById.get(Number(node.toNodeId)) : null;

      // Liệt kê các nút/mối liên hệ đang kết nối trực tiếp với nút này để người đọc dễ chuyển qua lại
      const relatedItems = [];
      const seenRelIds = new Set([Number(node.id)]);
      edges.forEach((e) => {
        if (Number(e.a.id) === Number(node.id) || Number(e.b.id) === Number(node.id)) {
          const other = Number(e.a.id) === Number(node.id) ? e.b : e.a;
          if (!seenRelIds.has(Number(other.id))) {
            seenRelIds.add(Number(other.id));
            relatedItems.push(other);
          }
          if (e.relationNode && !seenRelIds.has(Number(e.relationNode.id))) {
            seenRelIds.add(Number(e.relationNode.id));
            relatedItems.push(e.relationNode);
          }
        } else if (e.viaId && Number(e.viaId) === Number(node.id)) {
          [e.a, e.b].forEach((endNode) => {
            if (!seenRelIds.has(Number(endNode.id))) {
              seenRelIds.add(Number(endNode.id));
              relatedItems.push(endNode);
            }
          });
        }
      });

      detailEl.innerHTML = `
        <div class="flex-between mb-2">
          <span class="badge ${meta.badgeCls}">${window.VF.icon(meta.iconName)} ${meta.label}</span>
          <span class="text-sm text-muted">Mắt xích #${node.order || node.id}</span>
        </div>
        <h3 class="card__title mb-2">${window.VF.escapeHtml(node.label)}</h3>
        <p style="margin-top:0;">${window.VF.escapeHtml(node.detail)}</p>
        ${
          fromNode && toNode && Number(fromNode.id) !== Number(toNode.id)
            ? `<p class="text-sm text-muted"><strong>Kết nối:</strong> ${window.VF.escapeHtml(fromNode.label)} ⇄ ${window.VF.escapeHtml(toNode.label)}</p>`
            : ''
        }
        ${
          relatedItems.length
            ? `
            <div class="svg-map-connections">
              <div class="text-sm text-muted" style="margin-bottom:6px;"><strong>Mắt xích liên quan:</strong></div>
              <div class="flex-gap">
                ${relatedItems
                  .map(
                    (it) =>
                      `<button type="button" class="chip-btn" data-jump-node="${it.id}">${window.VF.escapeHtml(truncate(it.label, 34))}</button>`
                  )
                  .join('')}
              </div>
            </div>
          `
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
        ${
          typeof onSaveInsight === 'function'
            ? `
            <div style="margin-top:12px; padding-top:12px; border-top:1px dashed var(--border-strong);">
              <form id="vfMapInsightForm" style="display:grid; gap:8px;" novalidate>
                <label class="text-sm" for="vfMapInsightInput" style="font-weight:600; color:var(--text-heading);">
                  ${window.VF.icon('bookmark')} Lưu nhận xét về mắt xích này sang Bước 3 (Phân tích):
                </label>
                <input id="vfMapInsightInput" type="text" class="form-control" placeholder="Thêm ghi chú nhanh của bạn (tùy chọn)..." />
                <button type="submit" class="btn btn--primary btn--sm" data-save-map-insight="${node.id}">
                  + Lưu điểm nhấn vào học liệu Phân tích
                </button>
              </form>
            </div>
          `
            : ''
        }
      `;

      const insightForm = detailEl.querySelector('#vfMapInsightForm');
      if (insightForm && typeof onSaveInsight === 'function') {
        insightForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const inp = detailEl.querySelector('#vfMapInsightInput');
          const noteVal = inp ? inp.value.trim() : '';
          onSaveInsight({
            nodeId: Number(node.id),
            kind: node.type || 'event',
            label: node.label || '',
            detail: node.detail || '',
            note: noteVal,
          });
          if (inp) inp.value = '';
        });
      }

      detailEl.querySelectorAll('[data-jump-node]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const targetNode = nodeById.get(Number(btn.dataset.jumpNode));
          if (!targetNode) return;
          selectedId = Number(targetNode.id);
          updateVisualStates();
          syncTimelineChips();
          renderDetail(targetNode);
          emitExplore(targetNode);
        });
      });
    }

    function syncTimelineChips() {
      stageEl.querySelectorAll('[data-timeline-node]').forEach((btn) => {
        const active = Number(btn.dataset.timelineNode) === Number(selectedId);
        btn.classList.toggle('is-active', active);
        btn.style.background = active ? 'var(--color-primary-btn-bg)' : '';
        btn.style.color = active ? 'var(--color-primary-btn-text)' : '';
        btn.style.borderColor = active ? 'var(--color-primary-btn-bg)' : '';
      });
    }

    function bindSvgEvents() {
      const tooltip = stageEl.querySelector('#vfMapTooltip');
      const stageBox = stageEl.querySelector('.svg-map-stage');
      const canvasSvg = stageEl.querySelector('.svg-map-canvas');
      const pctEl = stageEl.querySelector('#vfMapZoomPct');
      const zoomOutBtn = stageEl.querySelector('[data-map-zoom="out"]');
      const zoomInBtn = stageEl.querySelector('[data-map-zoom="in"]');
      const zoomResetBtn = stageEl.querySelector('[data-map-zoom="reset"]');

      function applyZoom(nextPct) {
        zoomPct = clamp(nextPct, ZOOM_MIN, ZOOM_MAX);
        if (canvasSvg) canvasSvg.style.width = `${zoomPct}%`;
        if (pctEl) pctEl.textContent = `${zoomPct}%`;
        if (zoomOutBtn) zoomOutBtn.disabled = zoomPct <= ZOOM_MIN;
        if (zoomInBtn) zoomInBtn.disabled = zoomPct >= ZOOM_MAX;
        if (zoomResetBtn) zoomResetBtn.disabled = zoomPct === 100;
      }

      if (zoomOutBtn) zoomOutBtn.addEventListener('click', () => applyZoom(zoomPct - ZOOM_STEP));
      if (zoomInBtn) zoomInBtn.addEventListener('click', () => applyZoom(zoomPct + ZOOM_STEP));
      if (zoomResetBtn) zoomResetBtn.addEventListener('click', () => applyZoom(100));

      const overviewBtn = stageEl.querySelector('[data-map-overview]');
      if (overviewBtn) {
        overviewBtn.addEventListener('click', () => {
          activeFilter = 'all';
          applyZoom(100);
          selectedId = Number(list[0].id);
          if (filterEl) {
            filterEl.querySelectorAll('[data-map-filter]').forEach((b) => {
              const active = b.dataset.mapFilter === 'all';
              b.classList.toggle('is-active', active);
              b.style.background = active ? 'var(--color-primary-btn-bg)' : '';
              b.style.color = active ? 'var(--color-primary-btn-text)' : '';
              b.style.borderColor = active ? 'var(--color-primary-btn-bg)' : '';
            });
          }
          updateVisualStates();
          syncTimelineChips();
          renderDetail(list[0]);
          if (window.VF) window.VF.toast('Đã quay về toàn cảnh bản đồ tác phẩm.', 'info');
        });
      }

      stageEl.querySelectorAll('[data-timeline-node]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const target = nodeById.get(Number(btn.dataset.timelineNode));
          if (!target) return;
          selectedId = Number(target.id);
          updateVisualStates();
          syncTimelineChips();
          renderDetail(target);
          emitExplore(target);
        });
      });
      syncTimelineChips();

      const allNodeEls = Array.from(stageEl.querySelectorAll('.map-node'));

      allNodeEls.forEach((g, idx) => {
        const node = nodeById.get(Number(g.dataset.nodeId));
        if (!node) return;

        const showTip = (clientX, clientY) => {
          if (!supportsHoverTip() || !tooltip || !stageBox) return;
          const rect = stageBox.getBoundingClientRect();
          tooltip.textContent = `${node.label}: ${truncate(node.detail, 92)}`;
          tooltip.hidden = false;
          const left = clamp(clientX - rect.left + 12, 10, Math.max(10, rect.width - 245));
          const top = clamp(clientY - rect.top - 10, 10, Math.max(10, rect.height - 64));
          tooltip.style.left = `${left}px`;
          tooltip.style.top = `${top}px`;
        };

        g.addEventListener('mouseenter', (e) => showTip(e.clientX, e.clientY));
        g.addEventListener('mousemove', (e) => showTip(e.clientX, e.clientY));
        g.addEventListener('mouseleave', () => {
          if (tooltip) tooltip.hidden = true;
        });

        const selectNode = () => {
          selectedId = Number(node.id);
          if (tooltip) tooltip.hidden = true;
          updateVisualStates();
          syncTimelineChips();
          renderDetail(node);
          emitExplore(node);
        };

        g.addEventListener('click', selectNode);
        g.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            selectNode();
          } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
            e.preventDefault();
            const nextEl = allNodeEls[(idx + 1) % allNodeEls.length];
            if (nextEl) {
              nextEl.focus();
              const nextNode = nodeById.get(Number(nextEl.dataset.nodeId));
              if (nextNode) {
                selectedId = Number(nextNode.id);
                updateVisualStates();
                syncTimelineChips();
                renderDetail(nextNode);
                emitExplore(nextNode);
              }
            }
          } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
            e.preventDefault();
            const prevEl = allNodeEls[(idx - 1 + allNodeEls.length) % allNodeEls.length];
            if (prevEl) {
              prevEl.focus();
              const prevNode = nodeById.get(Number(prevEl.dataset.nodeId));
              if (prevNode) {
                selectedId = Number(prevNode.id);
                updateVisualStates();
                syncTimelineChips();
                renderDetail(prevNode);
                emitExplore(prevNode);
              }
            }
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
        updateVisualStates();
      });
      const firstBtn = filterEl.querySelector('[data-map-filter="all"]');
      if (firstBtn) {
        firstBtn.style.background = 'var(--color-primary-btn-bg)';
        firstBtn.style.color = 'var(--color-primary-btn-text)';
        firstBtn.style.borderColor = 'var(--color-primary-btn-bg)';
      }
    }

    // Tự động chuyển đổi giữa bố cục dọc (< 640 px) và tọa độ desktop (>= 640 px) khi đổi kích thước màn hình
    if (mqMobile) {
      const onMediaChange = () => renderSvg();
      if (typeof mqMobile.addEventListener === 'function') {
        mqMobile.addEventListener('change', onMediaChange);
        stageEl._vfMapCleanup = () => mqMobile.removeEventListener('change', onMediaChange);
      } else if (typeof mqMobile.addListener === 'function') {
        mqMobile.addListener(onMediaChange);
        stageEl._vfMapCleanup = () => mqMobile.removeListener(onMediaChange);
      }
    }

    renderSvg();
    renderDetail(list[0]);
  }

  window.VanFlowSvgMap = { mountInteractiveMap };
})(window, document);
