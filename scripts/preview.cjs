// Máy chủ xem trước tùy chọn, chỉ phục vụ tệp tĩnh trên máy này.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const host = '127.0.0.1';
const port = Number(process.argv[2] || 8310);
const prefix = '/DoHoanhQuangHuy-2551271157/';
const mime = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
};
const server = http.createServer((req, res) => {
  if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405).end();
  let url;
  try { url = decodeURIComponent(new URL(req.url, 'http://' + host).pathname); }
  catch (_) { return res.writeHead(400).end(); }
  if (url.startsWith(prefix)) url = url.slice(prefix.length - 1);
  if (url === '/') url = '/index.html';
  const file = path.resolve(root, '.' + url);
  const type = mime[path.extname(file).toLowerCase()];
  const allowed = /^\/(index\.html|404\.html|db\.json|pages\/[\w-]+\.html|(?:assets|css|js)\/[\w./-]+)$/.test(url);
  const exists = allowed && type && file.startsWith(root + path.sep) &&
    !url.split('/').includes('..') && fs.statSync(file, { throwIfNoEntry: false })?.isFile();
  res.writeHead(exists ? 200 : 404, {
    'Content-Type': exists ? type : mime['.html'],
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(exists ? file : path.join(root, '404.html'))
    .on('error', () => res.destroy()).pipe(res);
});
server.on('error', err => {
  console.error(err.code === 'EADDRINUSE' ? 'Cổng đang được sử dụng. Kiểm tra http://' + host + ':' + port + '/' : err.message);
  process.exitCode = 1;
});
server.listen(port, host, () => console.log('Mở VănFlow tại http://' + host + ':' + port + '/   (Ctrl+C để dừng)'));
