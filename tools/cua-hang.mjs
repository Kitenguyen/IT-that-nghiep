// Tạo trang CỬA HÀNG bán landing mẫu: thư mục cua-hang/ (tĩnh, đem lên hosting nào cũng chạy).
// Đọc mọi mẫu trong 3-web/mau/*/ (index.html + info.json), bảng giá trong thuong-hieu/thuong-hieu.txt,
// thông tin nhận tiền trong thuong-hieu/thanh-toan/thanh-toan.json.
// Cách dùng: npm run cua-hang          (chạy lại mỗi khi có mẫu mới — mẫu mới tự lên kệ)
// Muốn ẩn 1 mẫu khỏi cửa hàng: thêm "an_cua_hang": true vào info.json của mẫu đó.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'cua-hang');
const mauDir = join(root, '3-web', 'mau');
const th = readFileSync(join(root, 'thuong-hieu', 'thuong-hieu.txt'), 'utf8');
const tt = JSON.parse(readFileSync(join(root, 'thuong-hieu', 'thanh-toan', 'thanh-toan.json'), 'utf8'));

// ---- bảng giá từ thuong-hieu.txt ----
const line = re => (th.match(re) || [])[1]?.trim() || '';
const goi = [1, 2, 3].map(n => {
  const ten = line(new RegExp(`Gói ${n} - Tên gói:(.*)`));
  const giaChu = line(new RegExp(`Gói ${n} - Giá:(.*)`));
  const gom = line(new RegExp(`Gói ${n} - Gồm những gì:(.*)`));
  const moTaNgan = line(new RegExp(`Gói ${n} - Mô tả ngắn:(.*)`));
  const gia = parseInt(giaChu.replace(/\D/g, ''), 10) || 0;
  return { id: 'g' + n, ten, gia, gom, moTaNgan };
}).filter(g => g.ten && g.gia);
if (!goi.length) { console.error('Không đọc được bảng giá trong thuong-hieu.txt'); process.exit(1); }
const suaFree = line(/Số lần sửa miễn phí:(.*)/);
const giaoTrong = line(/Thời gian giao landing.*?\):(.*)/);
const tenMien = line(/Có làm tên miền \/ hosting không, giá bao nhiêu:(.*)/);
const phanHoiBlock = th.split(/----- PHẢN HỒI KHÁCH THẬT -----/i)[1]?.split(/----- NHẠC NỀN -----/i)[0] || '';
const phanHoi = phanHoiBlock.split(/\r?\n/).map(s => s.trim()).filter(s => s.startsWith('- ')).map(s => s.slice(2).trim());

// ---- danh sách mẫu ----
const mau = readdirSync(mauDir, { withFileTypes: true })
  .filter(d => d.isDirectory() && existsSync(join(mauDir, d.name, 'index.html')))
  .map(d => {
    let info = {};
    try { info = JSON.parse(readFileSync(join(mauDir, d.name, 'info.json'), 'utf8')); } catch { /* thiếu info */ }
    return { slug: d.name, moi: statSync(join(mauDir, d.name, 'index.html')).mtimeMs, ...info };
  })
  .filter(m => !m.an_cua_hang)
  .sort((a, b) => b.moi - a.moi);

// ---- chép mẫu + ảnh QR ----
rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'mau'), { recursive: true });
for (const m of mau) cpSync(join(mauDir, m.slug), join(out, 'mau', m.slug), { recursive: true, filter: s => !/\.(mp4|mov|psd)$/i.test(s) });
cpSync(join(root, 'thuong-hieu', 'thanh-toan', tt.anh_qr), join(out, 'qr.png'));
// Mẫu trưng bày trên cửa hàng: số điện thoại/Zalo giả trong mẫu đổi thành Zalo của chủ (khách bấm là hỏi được ngay). Ô placeholder giữ nguyên.
const SO = String(tt.zalo).replace(/\D/g, ''), SO_DEP = SO.replace(/^(\d{4})(\d{3})(\d{3})$/, '$1 $2 $3');
const DT = /(^|[^0-9])(0[35789]\d{1,2}[ .]?\d{3}[ .]?\d{3,4})(?![0-9])/g;
// Trang bán hàng thật (info.json có "giu_so": true) giữ nguyên số liên hệ của shop đó.
for (const m of mau) { const f = join(out, 'mau', m.slug, 'index.html'); if (m.giu_so || !existsSync(f)) continue;
  let h = readFileSync(f, 'utf8');
  h = h.replace(/(zalo\.me\/)\d+/g, '$1' + SO).replace(/(tel:)\+?\d+/g, '$1' + SO);
  const giu = []; h = h.replace(/placeholder="[^"]*"/g, x => (giu.push(x), '\u0000' + (giu.length - 1) + '\u0000'));
  h = h.replace(DT, (x, p, so) => p + (/[ .]/.test(so) ? SO_DEP : SO));
  h = h.replace(/\u0000(\d+)\u0000/g, (x, i) => giu[i]);
  writeFileSync(f, h, 'utf8'); }

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const nganh = [...new Set(mau.map(m => m.nganh || 'Khác'))];
const DATA = {
  goi, suaFree, giaoTrong, tenMien, phanHoi,
  tt: { nh: tt.ngan_hang, bin: tt.ma_bin, stk: tt.so_tai_khoan, ten: tt.chu_tai_khoan, zalo: tt.zalo, mess: tt.messenger, fp: tt.fanpage, sheet: tt.sheet_web_app || '' },
  mau: mau.map(m => ({ slug: m.slug, ten: m.ten || m.slug, nganh: m.nganh || 'Khác', mo_ta: m.mo_ta || '', mau: m.mau_chu_dao || '#e11d2e' })),
};

writeFileSync(join(out, 'index.html'), `<!DOCTYPE html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>200 cá — Chọn landing, chuyển khoản, có trang bán hàng</title>
<meta name="description" content="Kho landing page bán hàng làm sẵn, chỉ từ 200 cá. Chọn mẫu, chuyển khoản, ông IT thay chữ – ảnh – giá – Zalo cho shop bạn.">
<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;700;900&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;font-family:'Be Vietnam Pro',sans-serif;background:#0e0e10;color:#f4f4f5}
a{color:inherit}button{font:inherit;cursor:pointer}
.wrap{max-width:1200px;margin:0 auto;padding:0 20px}
nav{position:sticky;top:0;z-index:20;background:rgba(14,14,16,.88);backdrop-filter:blur(10px);border-bottom:1px solid #222}
nav .wrap{display:flex;align-items:center;gap:16px;height:60px}
.logo{font-weight:900;font-size:20px;letter-spacing:-.5px}.logo b{color:#ff2d3d}
nav .sp{flex:1}nav a.n{font-size:14px;text-decoration:none;opacity:.8}
.hero{padding:64px 0 36px;text-align:center}
.hero h1{margin:0;font-size:clamp(32px,6vw,58px);font-weight:900;line-height:1.08;letter-spacing:-1px}
.hero h1 em{font-style:normal;color:#ff2d3d}
.hero p{max-width:620px;margin:16px auto 0;color:#b4b4bb;font-size:17px;line-height:1.6}
.steps{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin:28px 0 0}
.steps span{background:#1a1a1e;border:1px solid #2a2a30;border-radius:999px;padding:9px 16px;font-size:14px}
.steps b{color:#ff2d3d;margin-right:6px}
.goi{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px;margin:44px 0 10px}
.goi div{background:#17171a;border:1px solid #2a2a30;border-radius:18px;padding:20px}
.goi>div:nth-child(2){border:2px solid #ff2d3d;box-shadow:0 0 28px #ff2d3d2b;position:relative}
.goi .popular{display:inline-block;margin-bottom:8px;background:#ff2d3d;color:white;border-radius:999px;padding:4px 9px;font-size:11px;font-weight:900}
.goi h3{margin:0;font-size:17px}.goi .g{font-size:28px;font-weight:900;color:#ff2d3d;margin:6px 0}
.goi p{margin:0;color:#c4c4ca;font-size:14px;line-height:1.5}.goi p + p{margin-top:8px;color:#85858e;font-size:12px}
.note{color:#71717a;font-size:13px;text-align:center;margin:10px 0 0}
.reviews{margin:24px auto 0;max-width:900px;text-align:left}.reviews h2{text-align:center;font-size:22px;margin:0 0 14px}.review-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px}.review-grid blockquote{margin:0;padding:14px 16px;border:1px solid #2a2a30;background:#17171a;border-radius:14px;color:#d4d4d8;font-size:14px}
.how{margin:10px auto 0;max-width:900px;text-align:left}.how h2{text-align:center;font-size:22px;margin:0 0 14px}.how ol{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;padding:0;list-style:none}.how li{padding:14px;border:1px solid #2a2a30;background:#17171a;border-radius:14px;color:#d4d4d8;font-size:14px;line-height:1.5}.how b{color:#ff2d3d}
.loc{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:46px 0 22px}
.loc button{background:#1a1a1e;color:#d4d4d8;border:1px solid #2a2a30;border-radius:999px;padding:8px 14px;font-size:14px}
@media(max-width:640px){.loc{flex-wrap:nowrap;overflow-x:auto;justify-content:flex-start;padding-bottom:6px;scrollbar-width:none}.loc button{flex:none}}
.loc button.on{background:#ff2d3d;border-color:#ff2d3d;color:#fff}
.grid{display:grid;gap:26px;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));padding-bottom:80px}
.card{background:#17171a;border:1px solid #26262b;border-radius:20px;overflow:hidden;display:flex;flex-direction:column}
.frame{height:470px;overflow:hidden;position:relative;background:#fff;border-bottom:4px solid var(--c)}
.frame iframe{width:390px;height:780px;border:0;transform:scale(.6);transform-origin:0 0;position:absolute;left:50%;margin-left:-117px;pointer-events:none}
.badge{position:absolute;top:12px;left:12px;background:#ff2d3d;color:#fff;font-size:12px;font-weight:700;padding:4px 10px;border-radius:999px;z-index:2}
.meta{padding:16px 18px 18px;display:flex;flex-direction:column;gap:8px;flex:1}
.tag{font-size:12px;font-weight:700;color:var(--c);filter:brightness(1.6);text-transform:uppercase;letter-spacing:.08em}
.meta h2{margin:0;font-size:19px}.meta p{margin:0;color:#a1a1aa;font-size:14px;line-height:1.5;flex:1}
.act{display:flex;gap:10px;margin-top:6px}
.act a,.act button{flex:1;text-align:center;padding:11px;border-radius:12px;text-decoration:none;font-weight:700;font-size:14px;border:0}
.act a{background:#26262b;color:#fff}.act button{background:#ff2d3d;color:#fff}
.act .zalo{background:#2559d6;color:white}
footer{border-top:1px solid #222;padding:28px 0;color:#71717a;font-size:13px;text-align:center}
/* hộp đặt mua */
#dlg{position:fixed;inset:0;z-index:50;background:rgba(0,0,0,.7);display:none;align-items:flex-start;justify-content:center;overflow:auto;padding:24px 12px}
#dlg.on{display:flex}
.box{background:#fff;color:#18181b;border-radius:22px;width:100%;max-width:480px;padding:24px;position:relative}
.box h3{margin:0 0 4px;font-size:21px}.box .sub{margin:0 0 18px;color:#71717a;font-size:14px}
.x{position:absolute;top:12px;right:14px;background:none;border:0;font-size:26px;color:#a1a1aa}
.opt{display:flex;flex-direction:column;gap:10px;margin-bottom:16px}
.opt label{display:flex;gap:12px;align-items:flex-start;border:2px solid #e4e4e7;border-radius:14px;padding:12px 14px;cursor:pointer}
.opt label:has(input:checked){border-color:#ff2d3d;background:#fff5f5}
.opt input{margin-top:4px;accent-color:#ff2d3d}.opt b{display:block}.opt small{color:#71717a;line-height:1.45;display:block}
.opt .p{margin-left:auto;font-weight:900;color:#ff2d3d;white-space:nowrap}
.deposit{display:flex;gap:9px;align-items:center;border:1px solid #e4e4e7;border-radius:12px;padding:11px 12px;margin:0 0 14px;font-size:14px}.deposit input{accent-color:#ff2d3d}
.f{display:flex;flex-direction:column;gap:10px}
.f input,.f textarea{width:100%;border:1.5px solid #d4d4d8;border-radius:12px;padding:12px;font:inherit;font-size:15px}
.f textarea{min-height:70px;resize:vertical}
.btn{width:100%;margin-top:14px;padding:14px;border:0;border-radius:14px;background:#ff2d3d;color:#fff;font-weight:900;font-size:16px}
.btn.alt{background:#18181b}.btn.ghost{background:#f4f4f5;color:#18181b}
.err{color:#dc2626;font-size:13px;min-height:18px;margin-top:6px}
.qr{display:block;width:240px;height:240px;margin:6px auto 10px;border-radius:14px;border:1px solid #e4e4e7;object-fit:contain;background:#fff}
.tk{background:#f4f4f5;border-radius:14px;padding:4px 14px}
.tk div{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:9px 0;border-bottom:1px dashed #d4d4d8;font-size:14px}
.tk div:last-child{border:0}.tk span{color:#71717a}.tk b{text-align:right}
.cp{border:0;background:#18181b;color:#fff;border-radius:8px;font-size:12px;padding:4px 8px;margin-left:6px}
.warn{background:#fff7ed;color:#9a3412;border-radius:12px;padding:10px 12px;font-size:13px;line-height:1.5;margin-top:12px}
.done{text-align:center}.done .ic{font-size:52px}
</style></head><body>
<nav><div class="wrap"><div class="logo"><b>200</b> cá</div><div class="sp"></div>
<a class="n" href="#kho">Kho mẫu</a><a class="n" href="#gia">Bảng giá</a></div></nav>

<section class="hero wrap">
  <h1>Shop nhỏ cũng có <em>landing</em><br>đẹp như shop lớn</h1>
  <p>Chọn một mẫu bạn ưng, chuyển khoản, ông IT thay chữ – ảnh – giá – Zalo thành của shop bạn. Không cần biết code.</p>
  <div class="steps"><span><b>1</b>Chọn mẫu</span><span><b>2</b>Chọn gói & quét QR</span><span><b>3</b>Gửi mã đơn qua Zalo</span><span><b>4</b>Nhận landing</span></div>
  <div class="goi" id="gia"></div>
  <p class="note" id="gnote"></p>
  <p class="note">Gói 500 cá và 1 triệu: có thể đặt cọc 50% trước</p>
  <section class="reviews" id="reviews"></section>
  <section class="how"><h2>Mua thế nào?</h2><ol><li><b>1. Chọn mẫu</b><br>Xem thử mẫu hợp với shop bạn.</li><li><b>2. Chọn gói</b><br>Chọn mức chỉnh sửa phù hợp.</li><li><b>3. Chuyển khoản</b><br>Quét QR và gửi mã đơn qua Zalo hoặc Messenger.</li><li><b>4. Gửi tư liệu</b><br>Ông IT nhận chữ, ảnh, giá rồi làm landing cho shop.</li></ol></section>
</section>

<section class="wrap" id="kho">
  <div class="loc" id="loc"></div>
  <div class="grid" id="grid"></div>
</section>

<footer><div class="wrap">200 cá · IT thất nghiệp · <a href="${esc(tt.fanpage)}" target="_blank" rel="noopener">Fanpage</a> · Zalo ${esc(tt.zalo)}<br>Ảnh, chữ, đánh giá trong các mẫu là nội dung mẫu — sẽ được thay bằng thông tin thật của shop bạn.</div></footer>

<div id="dlg"><div class="box" id="box"></div></div>

<script>
const D = ${JSON.stringify(DATA)};
const $ = s => document.querySelector(s);
const vnd = n => n.toLocaleString('vi-VN') + 'đ';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// bảng giá
$('#gia').innerHTML = D.goi.map((g, i) => '<div>' + (i === 1 ? '<span class="popular">Nhiều người chọn</span>' : '') + '<h3>' + esc(g.ten) + '</h3><div class="g">' + vnd(g.gia) + '</div><p>' + esc(g.moTaNgan || g.gom) + '</p></div>').join('');
$('#gnote').textContent = ['Sửa miễn phí ' + D.suaFree + ' lần', D.tenMien && 'Không gồm tên miền (đăng ký hộ nếu cần)', D.giaoTrong && ('Giao trong ' + D.giaoTrong)].filter(Boolean).join(' · ');
$('#reviews').innerHTML = D.phanHoi.length ? '<h2>Khách nói gì?</h2><div class="review-grid">' + D.phanHoi.map(r => '<blockquote>“' + esc(r) + '”</blockquote>').join('') + '</div>' : '';

// kho mẫu + lọc ngành
const nganh = ['Tất cả', ...new Set(D.mau.map(m => m.nganh))];
let loc = 'Tất cả';
function ve() {
  $('#loc').innerHTML = nganh.map(n => '<button class="' + (n === loc ? 'on' : '') + '">' + esc(n) + '</button>').join('');
  [...$('#loc').children].forEach((b, i) => b.onclick = () => { loc = nganh[i]; ve(); });
  $('#grid').innerHTML = D.mau.filter(m => loc === 'Tất cả' || m.nganh === loc).map((m, i) =>
    '<article class="card" style="--c:' + esc(m.mau) + '"><div class="frame">' + (D.mau.indexOf(m) < 2 ? '<span class="badge">Mới lên kệ</span>' : '') +
    '<iframe src="mau/' + esc(m.slug) + '/index.html" loading="lazy" title="' + esc(m.ten) + '"></iframe></div>' +
    '<div class="meta"><span class="tag">' + esc(m.nganh) + '</span><h2>' + esc(m.ten) + '</h2><p>' + esc(m.mo_ta) + '</p>' +
    '<div class="act"><a href="mau/' + esc(m.slug) + '/index.html" target="_blank">Xem thử</a><a class="zalo" href="https://zalo.me/' + esc(D.tt.zalo) + '" target="_blank" rel="noopener">Hỏi Zalo</a><button data-s="' + esc(m.slug) + '">Lấy mẫu này</button></div></div></article>').join('');
  $('#grid').querySelectorAll('button[data-s]').forEach(b => b.onclick = () => mo(b.dataset.s));
}
ve();

// đặt mua
const dlg = $('#dlg'), box = $('#box');
dlg.onclick = e => { if (e.target === dlg) dong(); };
function dong() { dlg.classList.remove('on'); document.body.style.overflow = ''; }
function maDon() { const c = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 5; i++) s += c[Math.floor(Math.random() * c.length)]; return 'LP' + s; }

function mo(slug) {
  const m = D.mau.find(x => x.slug === slug);
  const cu = JSON.parse(localStorage.getItem('don200ca') || 'null');
  dlg.classList.add('on'); document.body.style.overflow = 'hidden';
  box.innerHTML = '<button class="x" onclick="dong()">×</button><h3>Lấy mẫu: ' + esc(m.ten) + '</h3><p class="sub">Bước 1/2 · Chọn gói và để lại thông tin để ông IT liên hệ</p>' +
    '<div class="opt">' + D.goi.map((g, i) => '<label><input type="radio" name="goi" value="' + g.id + '"' + (i === 0 ? ' checked' : '') + '><span><b>' + esc(g.ten) + (i === 1 ? ' · Nhiều người chọn' : '') + '</b><small>' + esc(g.moTaNgan || g.gom) + '</small></span><span class="p">' + vnd(g.gia) + '</span></label>').join('') + '</div>' +
    '<label class="deposit" id="depwrap" style="display:none"><input id="deposit" type="checkbox"> Cọc 50% — chuyển trước một nửa</label>' +
    '<div class="f"><input id="ten" placeholder="Tên của bạn *" value="' + esc(cu?.ten || '') + '"><input id="sdt" inputmode="tel" placeholder="Số Zalo / điện thoại *" value="' + esc(cu?.sdt || '') + '">' +
    '<input id="shop" placeholder="Tên shop / sản phẩm bạn bán" value="' + esc(cu?.shop || '') + '"><textarea id="ghi" placeholder="Muốn thêm gì? (màu, chữ, tính năng…)"></textarea></div>' +
    '<div class="err" id="err"></div><button class="btn" id="tiep">Tiếp tục — tới bước chuyển khoản</button>';
  $('#tiep').onclick = () => {
    const ten = $('#ten').value.trim(), sdt = $('#sdt').value.replace(/[^\\d+]/g, '');
    if (!ten) return $('#err').textContent = 'Bạn điền tên giúp nhé.';
    if (sdt.replace(/\\D/g, '').length < 9) return $('#err').textContent = 'Số Zalo/điện thoại chưa đúng.';
    const g = D.goi.find(x => x.id === box.querySelector('input[name=goi]:checked').value);
    const coc = ['g2', 'g3'].includes(g.id) && $('#deposit').checked;
    const don = { ma: maDon(), slug, mau: m.ten, goi: g.ten, gia: coc ? g.gia / 2 : g.gia, giaGoi: g.gia, coc, ten, sdt, shop: $('#shop').value.trim(), ghi: $('#ghi').value.trim(), luc: new Date().toLocaleString('vi-VN') };
    localStorage.setItem('don200ca', JSON.stringify(don));
    guiSheet(don);
    traTien(don);
  };
  box.querySelectorAll('input[name=goi]').forEach(r => r.onchange = () => { $('#depwrap').style.display = ['g2', 'g3'].includes(r.value) && r.checked ? 'flex' : (box.querySelector('input[name=goi]:checked').value === 'g2' || box.querySelector('input[name=goi]:checked').value === 'g3' ? 'flex' : 'none'); });
}

function ndCk(d) { return d.ma + ' ' + d.sdt.replace(/\\D/g, '').slice(-4); }
// gửi đơn về Google Sheet của chủ (Apps Script)
function guiSheet(d) {
  if (!D.tt.sheet) return;
  fetch(D.tt.sheet, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(Object.assign({ loai: 'don', nd: ndCk(d) }, d)) }).catch(() => {});
}
// hỏi sheet xem tiền đã về chưa (SePay báo về sheet)
let hoi = null;
function choTien(d) {
  clearInterval(hoi); if (!D.tt.sheet) return;
  const bd = Date.now();
  hoi = setInterval(() => {
    if (!dlg.classList.contains('on') || Date.now() - bd > 20 * 60e3) return clearInterval(hoi);
    fetch(D.tt.sheet + '?ma=' + d.ma).then(r => r.json()).then(r => { if (r.da_tra) { clearInterval(hoi); daNhan(d); } }).catch(() => {});
  }, 6000);
}
function daNhan(d) {
  box.innerHTML = '<button class="x" onclick="dong()">×</button><div class="done"><div class="ic">✅</div><h3>Đã nhận ' + vnd(d.gia) + '!</h3>' +
    '<p class="sub">Đơn <b>' + esc(d.ma) + '</b> · ' + esc(d.mau) + ' · Gói ' + esc(d.goi) + '.<br>Ông IT sẽ nhắn Zalo <b>' + esc(d.sdt) + '</b> để lấy chữ, ảnh, giá của shop bạn. Muốn gửi luôn thì bấm dưới.</p></div>' +
    '<a class="btn" style="display:block;text-align:center;text-decoration:none" href="https://zalo.me/' + esc(D.tt.zalo) + '" target="_blank" rel="noopener">Gửi tư liệu qua Zalo ' + esc(D.tt.zalo) + '</a>';
}
function traTien(d) {
  const nd = ndCk(d);
  choTien(d);
  const qr = 'https://img.vietqr.io/image/' + D.tt.bin + '-' + D.tt.stk + '-qr_only.png?amount=' + d.gia + '&addInfo=' + encodeURIComponent(nd) + '&accountName=' + encodeURIComponent(D.tt.ten);
  box.innerHTML = '<button class="x" onclick="dong()">×</button><h3>Chuyển khoản ' + vnd(d.gia) + '</h3><p class="sub">Bước 2/2 · Mở app ngân hàng, quét mã — số tiền và nội dung đã điền sẵn</p>' +
    '<img class="qr" src="' + qr + '" alt="Mã QR chuyển khoản" onerror="this.onerror=null;this.src=\\'qr.png\\';document.getElementById(\\'qrw\\').style.display=\\'block\\'">' +
    '<div class="warn" id="qrw" style="display:none">Mã QR này chưa có sẵn số tiền — bạn nhập tay <b>' + vnd(d.gia) + '</b> và nội dung <b>' + esc(nd) + '</b> nhé.</div>' +
    '<div class="tk"><div><span>Ngân hàng</span><b>' + esc(D.tt.nh) + '</b></div>' +
    '<div><span>Số tài khoản</span><b>' + esc(D.tt.stk) + '<button class="cp" data-c="' + esc(D.tt.stk) + '">Chép</button></b></div>' +
    '<div><span>Chủ tài khoản</span><b>' + esc(D.tt.ten) + '</b></div>' +
    '<div><span>Số tiền</span><b>' + vnd(d.gia) + '<button class="cp" data-c="' + d.gia + '">Chép</button></b></div>' +
    '<div><span>Nội dung</span><b>' + esc(nd) + '<button class="cp" data-c="' + esc(nd) + '">Chép</button></b></div></div>' +
    '<div class="warn">Ghi <b>đúng nội dung ' + esc(nd) + '</b> để ông IT khớp đơn của bạn. Mẫu: ' + esc(d.mau) + ' · Gói ' + esc(d.goi) + '.</div>' +
    '<button class="btn" id="xong">Mình đã chuyển khoản</button><button class="btn ghost" id="lai">← Đổi gói / thông tin</button>';
  box.querySelectorAll('.cp').forEach(b => b.onclick = () => { navigator.clipboard?.writeText(b.dataset.c); b.textContent = 'Đã chép'; setTimeout(() => b.textContent = 'Chép', 1500); });
  $('#lai').onclick = () => mo(d.slug);
  $('#xong').onclick = () => { clearInterval(hoi); xong(d, nd); };
  if (D.tt.sheet) box.querySelector('.warn:last-of-type').insertAdjacentHTML('afterend', '<p class="sub" style="text-align:center;margin-top:10px">⏳ Đang chờ tiền về… chuyển xong trang sẽ tự báo.</p>');
}

function xong(d, nd) {
  const tin = 'Chào ông IT, mình vừa chuyển khoản ' + (d.coc ? 'CỌC 50% ' : '') + vnd(d.gia) + ' (nội dung: ' + nd + ').\\nMẫu: ' + d.mau + ' (' + d.slug + ')\\nGói: ' + d.goi + (d.coc ? ' — CỌC 50% của ' + vnd(d.giaGoi) : '') + '\\nTên: ' + d.ten + ' · Zalo: ' + d.sdt + (d.shop ? '\\nShop: ' + d.shop : '') + (d.ghi ? '\\nGhi chú: ' + d.ghi : '');
  navigator.clipboard?.writeText(tin);
  box.innerHTML = '<button class="x" onclick="dong()">×</button><div class="done"><div class="ic">🐟</div><h3>Đơn ' + esc(d.ma) + ' đã sẵn sàng</h3>' +
    '<p class="sub">Tin nhắn đơn hàng đã được chép sẵn. Bấm một nút bên dưới, <b>dán</b> vào khung chat và gửi — ông IT kiểm tra tiền về rồi bắt tay làm landing cho bạn.</p></div>' +
    '<div class="tk" style="white-space:pre-wrap;font-size:13px;padding:12px 14px;color:#3f3f46">' + esc(tin) + '</div>' +
    '<a class="btn" style="display:block;text-align:center;text-decoration:none" href="https://zalo.me/' + esc(D.tt.zalo) + '" target="_blank" rel="noopener">Gửi qua Zalo ' + esc(D.tt.zalo) + '</a>' +
    '<a class="btn alt" style="display:block;text-align:center;text-decoration:none" href="' + esc(D.tt.mess) + '" target="_blank" rel="noopener">Gửi qua Messenger Fanpage</a>' +
    '<button class="btn ghost" id="cp2">Chép lại tin nhắn</button>';
  $('#cp2').onclick = () => { navigator.clipboard?.writeText(tin); $('#cp2').textContent = 'Đã chép ✓'; };
}
</script>
</body></html>
`);
console.log(`Cửa hàng: ${mau.length} mẫu, ${goi.length} gói → ${out}\\index.html`);
