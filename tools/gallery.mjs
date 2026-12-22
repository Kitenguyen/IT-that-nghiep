// Tạo trang danh mục index.html liệt kê mọi mẫu trong 3-web/mau/ (đọc info.json).
// Cách dùng: npm run gallery
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, '3-web', 'mau');
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const items = (existsSync(dir) ? readdirSync(dir, { withFileTypes: true }) : [])
  .filter(d => d.isDirectory() && existsSync(join(dir, d.name, 'index.html')))
  .map(d => {
    let info = {};
    try { info = JSON.parse(readFileSync(join(dir, d.name, 'info.json'), 'utf8')); } catch { /* thiếu info.json */ }
    return { slug: d.name, hasVideo: existsSync(join(root, '5-video', 'goc', `${d.name}.mp4`)), ...info };
  });

const cards = items.map(i => `
  <article class="card" style="--c:${esc(i.mau_chu_dao || '#888')}">
    <div class="frame"><iframe src="3-web/mau/${esc(i.slug)}/index.html" loading="lazy" title="${esc(i.ten || i.slug)}"></iframe></div>
    <div class="meta">
      <span class="tag">${esc(i.nganh || 'Khác')}</span>
      <h2>${esc(i.ten || i.slug)}</h2>
      <p>${esc(i.mo_ta || '')}</p>
      <div class="links">
        <a href="3-web/mau/${esc(i.slug)}/index.html" target="_blank">Xem mẫu</a>
        ${i.hasVideo ? `<a href="5-video/goc/${esc(i.slug)}.mp4" target="_blank">Video</a>` : ''}
      </div>
    </div>
  </article>`).join('');

writeFileSync(join(root, 'index.html'), `<!DOCTYPE html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Kho landing page mẫu</title>
<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;600;800&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box}body{margin:0;font-family:'Be Vietnam Pro',sans-serif;background:#f6f5f2;color:#1d1d1f}
header{padding:48px 20px 24px;text-align:center}h1{margin:0;font-size:clamp(28px,5vw,44px);font-weight:800}
header p{color:#666;margin:8px 0 0}
.grid{display:grid;gap:28px;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));max-width:1200px;margin:0 auto;padding:20px}
.card{background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 8px 30px rgba(0,0,0,.07);border-top:5px solid var(--c)}
.frame{height:520px;overflow:hidden;position:relative;background:#eee}
.frame iframe{width:390px;height:844px;border:0;transform:scale(.62);transform-origin:0 0;position:absolute;left:50%;margin-left:-121px;pointer-events:none}
.meta{padding:18px 20px 22px}.tag{font-size:12px;font-weight:600;color:var(--c);text-transform:uppercase;letter-spacing:.08em}
h2{margin:6px 0;font-size:20px}.meta p{margin:0 0 14px;color:#555;font-size:14px}
.links{display:flex;gap:10px}.links a{flex:1;text-align:center;padding:10px;border-radius:999px;text-decoration:none;font-weight:600;font-size:14px;background:var(--c);color:#fff}
.links a+a{background:transparent;color:var(--c);border:2px solid var(--c)}
</style></head><body>
<header><h1>Kho landing page mẫu</h1><p>${items.length} mẫu · bấm "Xem mẫu" để mở bản đầy đủ</p></header>
<main class="grid">${cards || '<p>Chưa có mẫu nào.</p>'}</main>
</body></html>
`);
console.log(`Đã tạo index.html với ${items.length} mẫu.`);
