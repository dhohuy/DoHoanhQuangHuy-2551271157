/* ==========================================================================
   MODULE MÀN HÌNH 02: PREVIEW TÁC PHẨM MẪU (js/modules/visitor-preview.js)
   Tệp HTML: pages/visitor-preview.html | Vai trò: Khách | CRUD: R | SV1
   ========================================================================== */

(function () {
  'use strict';

  const previewHost = document.getElementById('previewHost');
  const workSelect = document.getElementById('previewWorkSelect');
  const gateModal = document.getElementById('authGateModal');
  const gateDesc = document.getElementById('gateModalDesc');
  const closeGateBtn = document.getElementById('closeGateBtn');

  let works = [];
  let nodes = [];
  let characters = [];

  async function initPage() {
    VF.renderLoading(previewHost, 'Đang tải tác phẩm mẫu và sơ đồ nhân vật...');
    try {
      const [workList, nodeList, charList] = await Promise.all([
        VanFlowAPI.getAll('works', { filters: { status: 'published' } }),
        VanFlowAPI.getAll('workNodes', { ignoreDemoState: true }),
        VanFlowAPI.getAll('characters', { ignoreDemoState: true }),
      ]);
      works = workList;
      nodes = nodeList;
      characters = charList;

      if (!works.length) {
        VF.renderEmpty(previewHost, 'Chưa có tác phẩm mẫu công khai', 'Quay lại trang chủ hoặc khôi phục dữ liệu gốc để xem thử.');
        return;
      }

      const params = new URLSearchParams(window.location.search);
      const requestedId = Number(params.get('workId'));
      const initialWork = works.find((w) => Number(w.id) === requestedId) || works[0];

      workSelect.innerHTML = works
        .map((w) => `<option value="${w.id}" ${w.id === initialWork.id ? 'selected' : ''}>${VF.escapeHtml(w.title)} — ${VF.escapeHtml(w.author)}</option>`)
        .join('');

      if (params.get('workId') && !works.some((w) => Number(w.id) === requestedId)) {
        VF.toast('Không tìm thấy mã tác phẩm yêu cầu, đang hiển thị tác phẩm mẫu đầu tiên.', 'info');
      }

      renderWorkPreview(initialWork.id);
    } catch (err) {
      VF.renderError(previewHost, err.message, initPage);
    }
  }

  function renderWorkPreview(workId) {
    const work = works.find((w) => Number(w.id) === Number(workId));
    if (!work) return;
    const workNodes = nodes.filter((n) => Number(n.workId) === Number(work.id));
    const workChars = characters.filter((c) => Number(c.workId) === Number(work.id));

    previewHost.innerHTML = `
      <div class="card mb-3">
        <div class="flex-between">
          <div>
            <h2 style="margin-bottom:4px;">${VF.escapeHtml(work.title)}</h2>
            <p class="text-sm text-muted" style="margin:0;">Tác giả: <strong>${VF.escapeHtml(work.author)}</strong> · Lớp ${VF.escapeHtml(work.gradeLevel || 12)} · Chủ đề: ${VF.escapeHtml(work.theme)}</p>
          </div>
          <div class="flex-gap">
            <button type="button" class="btn btn--sm" data-locked="Lập dàn ý tương tác theo bước">🌿 Lập dàn ý riêng</button>
            <button type="button" class="btn btn--sm" data-locked="Viết bài nghị luận và nhận điểm chấm theo tiêu chí">✍️ Viết bài theo đề</button>
            <button type="button" class="btn btn--primary btn--sm" data-locked="Làm Quiz đố nhanh và lưu lịch sử điểm ôn tập">🎯 Làm Quiz ôn tập</button>
          </div>
        </div>
        <p class="mt-2">${VF.escapeHtml(work.summary || '')}</p>
        <div class="work-reader mt-2">${VF.escapeHtml(work.content)}</div>
      </div>

      <div class="split-7-5">
        <section class="card" aria-label="Bản đồ nhân vật và sự kiện mẫu">
          <h3 class="card__title mb-2">Bản đồ Nhân vật &amp; Sự kiện mẫu (Bấm vào nút để xem)</h3>
          <div class="svg-map-stage">
            <svg id="sampleSvgMap" viewBox="0 0 680 340" role="group" aria-label="Sơ đồ tác phẩm"></svg>
          </div>
        </section>

        <aside class="card" id="sampleNodeDetail" aria-live="polite">
          <h3 class="card__title">Chi tiết mắt xích</h3>
          <p class="text-muted text-sm">Hãy bấm vào một hình tròn (Nhân vật) hoặc thẻ chữ nhật (Sự kiện) bên trái để đọc phân tích mẫu.</p>
          ${
            workChars.length
              ? `<div class="mt-2">${workChars
                  .map((c) => `<p class="text-sm"><strong>• ${VF.escapeHtml(c.name)} (${VF.escapeHtml(c.role)}):</strong> ${VF.escapeHtml(c.detail)}</p>`)
                  .join('')}</div>`
              : ''
          }
        </aside>
      </div>
    `;

    drawPreviewSvg(workNodes);

    previewHost.querySelectorAll('[data-locked]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const user = VF.auth.getCurrentUser();
        if (user && user.role === 'student') {
          window.location.href = VF.url(`student-work-view.html?workId=${work.id}`);
          return;
        }
        gateDesc.textContent = `Tính năng "${btn.dataset.locked}" dành cho tài khoản Học sinh để lưu trữ tiến độ cá nhân. Bạn hãy đăng ký hoặc đăng nhập để bắt đầu nhé!`;
        if (typeof gateModal.showModal === 'function') gateModal.showModal();
      });
    });
  }

  function drawPreviewSvg(workNodes) {
    const svg = document.getElementById('sampleSvgMap');
    const detailBox = document.getElementById('sampleNodeDetail');
    if (!svg) return;

    const NS = 'http://www.w3.org/2000/svg';
    const make = (tag, attrs) => {
      const el = document.createElementNS(NS, tag);
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
      return el;
    };

    const visualNodes = workNodes.filter((n) => n.type !== 'relation');
    const relationNodes = workNodes.filter((n) => n.type === 'relation');

    if (!visualNodes.length) {
      const txt = make('text', { x: 340, y: 170, 'text-anchor': 'middle', fill: 'currentColor' });
      txt.textContent = 'Tác phẩm này đang được cập nhật sơ đồ.';
      svg.appendChild(txt);
      return;
    }

    const positioned = visualNodes.map((n, idx) => ({
      ...n,
      px: n.x || 140 + (idx % 3) * 200,
      py: n.y || 110 + Math.floor(idx / 3) * 140,
    }));
    const byId = Object.fromEntries(positioned.map((n) => [n.id, n]));

    // Vẽ đường nối tuần tự hoặc theo relation
    for (let i = 0; i < positioned.length - 1; i++) {
      const a = positioned[i];
      const b = positioned[i + 1];
      svg.appendChild(
        make('line', {
          x1: a.px,
          y1: a.py,
          x2: b.px,
          y2: b.py,
          stroke: '#94a3b8',
          'stroke-width': '2',
          'stroke-dasharray': '5 4',
        })
      );
    }

    relationNodes.forEach((rel) => {
      const from = byId[rel.fromNodeId];
      const to = byId[rel.toNodeId];
      if (from && to) {
        svg.appendChild(make('line', { x1: from.px, y1: from.py, x2: to.px, y2: to.py, stroke: '#b45309', 'stroke-width': '2.5' }));
      }
    });

    positioned.forEach((node) => {
      const g = make('g', { class: 'map-node', tabindex: '0', role: 'button', 'aria-label': node.label });
      const isChar = node.type === 'character';
      if (isChar) {
        g.appendChild(make('circle', { cx: node.px, cy: node.py, r: 38, fill: '#ffffff', stroke: '#0f766e', 'stroke-width': '3' }));
      } else {
        g.appendChild(make('rect', { x: node.px - 75, y: node.py - 24, width: 150, height: 48, rx: 10, fill: '#fef3c7', stroke: '#b45309', 'stroke-width': '2' }));
      }
      const label = make('text', {
        x: node.px,
        y: node.py + 5,
        'text-anchor': 'middle',
        'font-size': '12.5',
        'font-weight': '600',
        fill: '#1e293b',
      });
      label.textContent = node.label.length > 20 ? node.label.slice(0, 19) + '…' : node.label;
      g.appendChild(label);

      const showInfo = () => {
        detailBox.innerHTML = `
          <span class="badge ${isChar ? 'badge--primary' : 'badge--warning'} mb-2">${isChar ? 'Nhân vật' : 'Sự kiện tiêu biểu'}</span>
          <h3 class="card__title">${VF.escapeHtml(node.label)}</h3>
          <p class="mt-2">${VF.escapeHtml(node.detail)}</p>
        `;
      };
      g.addEventListener('click', showInfo);
      g.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          showInfo();
        }
      });
      svg.appendChild(g);
    });
  }

  workSelect.addEventListener('change', () => renderWorkPreview(workSelect.value));
  closeGateBtn.addEventListener('click', () => gateModal.close());

  VF.initGuestLayout('visitor-preview').then(initPage);
})();
