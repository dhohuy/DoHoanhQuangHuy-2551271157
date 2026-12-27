#!/usr/bin/env node
/* ==========================================================================
   VĂNFLOW — TẬP TRUNG ĐỒNG BỘ PHIÊN BẢN CACHE-BUSTING (scripts/sync-version.js)
   Đọc phiên bản duy nhất từ package.json (vd: 2.18.0 -> ?v=2.18) và đồng bộ
   đều cho toàn bộ CSS/JS/SVG tĩnh trên index.html và pages/*.html.
   Giữ nguyên toàn bộ đường dẫn tương đối tương thích GitHub Pages & file://.
   ========================================================================== */

const fs = require('fs');
const path = require('path');

const repoRoot = path.resolve(__dirname, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(repoRoot, 'package.json'), 'utf8'));
const versionTag = String(pkg.version || '2.18.0').split('.').slice(0, 2).join('.');

const htmlFiles = [path.join(repoRoot, 'index.html')].concat(
  fs
    .readdirSync(path.join(repoRoot, 'pages'))
    .filter((f) => f.endsWith('.html'))
    .map((f) => path.join(repoRoot, 'pages', f))
);

// Đồng bộ mọi tài nguyên nội bộ (css/*, js/*, assets/data/*, assets/icons/*) dùng chung 1 ?v=<versionTag>
const assetRe = /((?:href|src)=["'])((?:\.\.\/)?(?:css|js|assets\/data|assets\/icons)\/[^"'?]+\.(?:css|js|svg))(?:\?v=[0-9.]+)?(["'])/g;

let updatedHtml = 0;
for (const filePath of htmlFiles) {
  const before = fs.readFileSync(filePath, 'utf8');
  const after = before.replace(assetRe, `$1$2?v=${versionTag}$3`);
  if (after !== before) {
    fs.writeFileSync(filePath, after, 'utf8');
    updatedHtml += 1;
  }
}

// Đồng bộ hằng APP_VERSION trong js/ui.js khớp với package.json
const uiPath = path.join(repoRoot, 'js', 'ui.js');
const uiBefore = fs.readFileSync(uiPath, 'utf8');
const uiAfter = uiBefore.replace(/const APP_VERSION = '[^']+';/, `const APP_VERSION = '${versionTag}';`);
if (uiAfter !== uiBefore) {
  fs.writeFileSync(uiPath, uiAfter, 'utf8');
}

console.log(`Synced release version ?v=${versionTag} across ${updatedHtml}/${htmlFiles.length} HTML files.`);
