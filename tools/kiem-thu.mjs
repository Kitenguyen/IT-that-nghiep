// Kiểm thử tự động một landing như khách thật bấm trên điện thoại và máy tính.
// Cách dùng:  npm run kiem-thu -- <ten-mau>          (thư mục trong 3-web/mau/)
//             npm run kiem-thu -- <duong-dan.html>
//             npm run kiem-thu -- https://itthatnghiep.cv/mau/<ten-mau>/   (kiểm bản đang chạy trên web)
// Kết quả:  3-web/kiem-thu/<ten-mau>/tu-dong.md   (báo cáo lỗi, đọc được ngay)
//           3-web/kiem-thu/<ten-mau>/tu-dong.json
//           3-web/kiem-thu/<ten-mau>/anh/*.jpg    (ảnh chụp, KHÔNG commit — đã gitignore)
// Không gửi đơn thật: mọi request tới script.google.com và mọi POST ra ngoài đều bị chặn và trả về giả "ok".
// Mã thoát 1 nếu có lỗi mức NẶNG.
import { chromium } from 'playwright-core';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const arg = process.argv[2];
if (!arg) { console.error('Thiếu tên mẫu. Ví dụ: npm run kiem-thu -- tra-thao-duoc-kho'); process.exit(1); }

let url, name;
if (/^https?:\/\//.test(arg)) { url = arg; name = arg.replace(/\/+$/, '').split('/').pop() + '-web'; }
else {
  const p = arg.endsWith('.html') ? resolve(arg) : join(root, '3-web', 'mau', arg, 'index.html');
  if (!existsSync(p)) { console.error('Không thấy file: ' + p); process.exit(1); }
  url = pathToFileURL(p).href; name = arg.endsWith('.html') ? basename(dirname(p)) : arg;
}
const out = join(root, '3-web', 'kiem-thu', name), anhDir = join(out, 'anh');
rmSync(anhDir, { recursive: true, force: true }); mkdirSync(anhDir, { recursive: true });

const VIEWS = [
  { ten: 'dt-360', w: 360, h: 740, mobile: true },
  { ten: 'dt-390', w: 390, h: 844, mobile: true },
  { ten: 'tablet-768', w: 768, h: 1024, mobile: true },
  { ten: 'pc-1280', w: 1280, h: 800, mobile: false },
];
const BAM_O = new Set(['dt-390', 'pc-1280']); // bấm thử từng nút ở 2 cỡ này
const loi = []; // {muc: 'NẶNG'|'VỪA'|'NHẸ', o, loai, chi_tiet, anh}
const them = (muc, o, loai, chi_tiet, anh) => loi.push({ muc, o, loai, chi_tiet, anh });

async function launch() {
  for (const channel of ['chrome', 'msedge']) { try { return await chromium.launch({ channel }); } catch { } }
  throw new Error('Không mở được Chrome/Edge');
}
const browser = await launch();

// Đếm mọi thay đổi trên trang để biết nút có "phản hồi" không.
const INIT = () => {
  window.__dem = 0;
  const bat = () => { try { new MutationObserver(m => { window.__dem += m.length; }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true }); } catch { } };
  if (document.documentElement) bat(); else document.addEventListener('DOMContentLoaded', bat);
  window.__mo = []; const o = window.open; window.open = (...a) => { window.__mo.push(String(a[0])); return null; };
  addEventListener('scroll', () => { window.__cuon = (window.__cuon || 0) + 1; }, { passive: true });
};

async function moTrang(v) {
  const ctx = await browser.newContext({ viewport: { width: v.w, height: v.h }, isMobile: v.mobile, hasTouch: v.mobile, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const loiTrang = [], postBiChan = [];
  page.on('pageerror', e => loiTrang.push('Lỗi JS: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_FAILED|net::/.test(m.text())) loiTrang.push('console.error: ' + m.text().slice(0, 200)); });
  await page.addInitScript(INIT);
  await page.route('**/*', r => {
    const q = r.request(), u = q.url();
    if (/script\.google\.com|script\.googleusercontent\.com/.test(u) || (q.method() !== 'GET' && !u.startsWith('file:'))) {
      postBiChan.push({ url: u.slice(0, 120), body: (q.postData() || '').slice(0, 1500) });
      return r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"success":true,"orderCode":"KIEM-THU","da_tra":false}' });
    }
    if (q.isNavigationRequest() && q.frame() === page.mainFrame() && !u.startsWith(url.split('#')[0]) && !u.startsWith('file:')) {
      return r.fulfill({ status: 200, contentType: 'text/html', body: '<p>chặn chuyển trang</p>' });
    }
    return r.continue();
  });
  await page.goto(url, { waitUntil: 'load', timeout: 45000 });
  await page.waitForTimeout(1200);
  return { ctx, page, loiTrang, postBiChan };
}

// Cuộn hết trang để ảnh lazy & hiệu ứng hiện ra
async function cuonHet(page) {
  await page.evaluate(async () => {
    document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading = 'eager');
    const h = () => document.documentElement.scrollHeight;
    for (let y = 0; y < h(); y += innerHeight * 0.7) { scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); }
    scrollTo(0, 0); await new Promise(r => setTimeout(r, 300));
  });
}

const MO_TA = `el => {
  const t = (el.getAttribute('aria-label') || el.innerText || el.value || el.title || el.getAttribute('alt') || '').trim().replace(/\\s+/g, ' ').slice(0, 40);
  let s = el.tagName.toLowerCase(); if (el.id) s += '#' + el.id; else if (el.classList.length) s += '.' + [...el.classList].slice(0, 2).join('.');
  let ctx = ''; const the = el.closest('article, li, .card, [class*=card], [class*=item], [class*=product]'); if (the && the !== el) { const h = the.querySelector('h2,h3,h4,strong,b'); if (h && !el.contains(h)) ctx = ' trong "' + h.innerText.trim().slice(0, 30) + '"'; }
  return (t ? '"' + t + '" ' : '') + '(' + s + ')' + ctx;
}`;

async function kiemBoCuc(page, v) {
  const r = await page.evaluate(({ mobile, MO_TA }) => {
    const moTa = eval(MO_TA), W = innerWidth, kq = { tran: [], catChu: [], nhoQua: [], chuNho: [], noiChe: [], noiTo: [], anhHong: [], linkHong: [] };
    const hien = el => { const s = getComputedStyle(el); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const biCat = el => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (/(hidden|clip|auto|scroll)/.test(s.overflowX)) { const r = p.getBoundingClientRect(); if (r.right <= W + 1 && r.left >= -1) return true; } } return false; };
    kq.scrollW = document.documentElement.scrollWidth;
    for (const el of document.body.querySelectorAll('*')) {
      if (!hien(el)) continue; const r = el.getBoundingClientRect();
      if ((r.right > W + 2 || r.left < -2) && !biCat(el) && getComputedStyle(el).position !== 'fixed') kq.tran.push(moTa(el) + ` tràn ${Math.round(r.right > W ? r.right - W : -r.left)}px`);
    }
    const bam = [...document.querySelectorAll('button, a[href], [role=button], input:not([type=hidden]), select, textarea, summary')].filter(hien);
    for (const el of bam) {
      const r = el.getBoundingClientRect();
      const chuTrongDoan = el.tagName === 'A' && el.closest('p, li, small');
      const nho = el.tagName === 'INPUT' ? !/radio|checkbox/.test(el.type) && r.height < 40 : (r.height < 40 || r.width < 40);
      if (mobile && !chuTrongDoan && nho) kq.nhoQua.push(moTa(el) + ` ${Math.round(r.width)}×${Math.round(r.height)}px`);
      if (/BUTTON|A|SUMMARY/.test(el.tagName) && (el.scrollWidth > el.clientWidth + 3 || el.scrollHeight > el.clientHeight + 3) && getComputedStyle(el).overflow !== 'visible') kq.catChu.push(moTa(el) + ' chữ bị cắt');
      if (el.tagName === 'A') { const h = el.getAttribute('href'); if (h && h.startsWith('#') && h.length > 1 && !document.getElementById(decodeURIComponent(h.slice(1)))) kq.linkHong.push(moTa(el) + ' trỏ tới ' + h + ' không tồn tại'); if (h === '#' || h === '') kq.linkHong.push(moTa(el) + ' href rỗng'); }
    }
    // chữ có nhiều dòng bị tràn khung (lệch giao diện)
    for (const el of document.querySelectorAll('h1,h2,h3,p,li,span,strong,label,small,div')) {
      if (!hien(el) || el.children.length > 3) continue; const s = getComputedStyle(el);
      if (s.overflow === 'hidden' && el.scrollWidth > el.clientWidth + 3 && s.textOverflow !== 'ellipsis' && el.innerText.trim()) kq.catChu.push(moTa(el) + ' chữ bị cắt');
    }
    if (mobile) for (const el of document.querySelectorAll('p,li,span,a,button,label,small,td')) {
      if (!hien(el) || !el.innerText || !el.innerText.trim() || [...el.childNodes].every(n => n.nodeType !== 3 || !n.textContent.trim())) continue;
      const f = parseFloat(getComputedStyle(el).fontSize); if (f > 0 && f < 13) kq.chuNho.push(moTa(el) + ` ${f}px`);
    }
    // phần tử cố định (fixed/sticky) che màn hình hoặc đè lên nhau
    const co = [...document.querySelectorAll('body *')].filter(el => hien(el) && getComputedStyle(el).position === 'fixed');
    let dt = 0; for (const el of co) { const r = el.getBoundingClientRect(); const a = Math.max(0, Math.min(r.right, W) - Math.max(r.left, 0)) * Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)); dt += a; if (a / (W * innerHeight) > 0.25) kq.noiTo.push(moTa(el) + ` che ${Math.round(a / (W * innerHeight) * 100)}% màn hình`); }
    if (dt / (W * innerHeight) > 0.3) kq.noiTo.push(`Tổng các khối cố định che ${Math.round(dt / (W * innerHeight) * 100)}% màn hình`);
    for (let i = 0; i < co.length; i++) for (let j = i + 1; j < co.length; j++) {
      if (co[i].contains(co[j]) || co[j].contains(co[i])) continue;
      const a = co[i].getBoundingClientRect(), b = co[j].getBoundingClientRect();
      const x = Math.min(a.right, b.right) - Math.max(a.left, b.left), y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (x > 4 && y > 4) kq.noiChe.push(moTa(co[i]) + ' đè lên ' + moTa(co[j]));
    }
    for (const i of document.images) if (i.complete && i.naturalWidth === 0 && i.src) kq.anhHong.push(i.src.split('/').pop());
    return kq;
  }, { mobile: v.mobile, MO_TA });
  const o = v.ten, gioi = a => [...new Set(a)].slice(0, 12);
  if (r.scrollW > v.w + 1) them('NẶNG', o, 'Tràn ngang', `Trang rộng ${r.scrollW}px > màn hình ${v.w}px (vuốt ngang được). Thủ phạm: ${gioi(r.tran).join('; ') || 'chưa rõ'}`);
  else if (r.tran.length) them('VỪA', o, 'Lệch / thò ra ngoài màn hình', gioi(r.tran).join('; '));
  if (r.catChu.length) them('VỪA', o, 'Chữ bị cắt / tràn khung', gioi(r.catChu).join('; '));
  if (r.nhoQua.length) them('VỪA', o, 'Nút/ô quá nhỏ khó bấm (< 40px)', gioi(r.nhoQua).join('; '));
  if (r.chuNho.length) them('NHẸ', o, 'Chữ quá nhỏ (< 13px)', gioi(r.chuNho).join('; '));
  if (r.noiChe.length) them('VỪA', o, 'Khối cố định đè lên nhau', gioi(r.noiChe).join('; '));
  if (r.noiTo.length) them('VỪA', o, 'Khối cố định che quá nhiều màn hình', gioi(r.noiTo).join('; '));
  if (r.anhHong.length) them('NẶNG', o, 'Ảnh hỏng', gioi(r.anhHong).join(', '));
  if (r.linkHong.length) them('VỪA', o, 'Liên kết hỏng', gioi(r.linkHong).join('; '));
}

// Bấm thử từng nút: nút phải bấm được (không bị che) và phải có phản hồi.
async function kiemNut(page, v) {
  const ds = await page.evaluate(MO_TA_SRC => {
    const moTa = eval(MO_TA_SRC);
    const hien = el => { const s = getComputedStyle(el); if (s.display === 'none' || s.visibility === 'hidden') return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    return [...document.querySelectorAll('button, a[href], [role=button], summary, input[type=radio], input[type=checkbox], [onclick]')]
      .filter(el => hien(el) && !el.closest('form') || (hien(el) && /radio|checkbox/.test(el.type || '')) || (hien(el) && el.tagName === 'BUTTON' && el.type === 'button'))
      .map((el, i) => { el.setAttribute('data-kt', i); return { i, ten: moTa(el), href: el.getAttribute('href') || '', chon: /radio|checkbox/.test(el.type || ''), tat: !!el.disabled || el.getAttribute('aria-disabled') === 'true' || (el.type === 'radio' && el.checked) }; });
  }, MO_TA);
  const ketQua = [];
  for (const n of ds) {
    if (n.tat) continue;
    if (/^(https?:|tel:|mailto:|sms:)/.test(n.href) && !n.href.includes('#')) { ketQua.push({ ...n, kq: 'link ngoài' }); continue; }
    const loc = page.locator(`[data-kt="${n.i}"]`);
    if (!(await loc.count())) continue;
    try { await loc.scrollIntoViewIfNeeded({ timeout: 2000 }); } catch { }
    await page.waitForTimeout(150);
    const che = await loc.evaluate(el => {
      const r = el.getBoundingClientRect(); if (r.width === 0) return 'ẩn';
      const x = Math.min(Math.max(r.left + r.width / 2, 1), innerWidth - 1), y = Math.min(Math.max(r.top + r.height / 2, 1), innerHeight - 1);
      if (r.top + r.height / 2 > innerHeight || r.top + r.height / 2 < 0) return null;
      const t = document.elementFromPoint(x, y); if (!t || el === t || el.contains(t) || t.contains(el) && t.tagName === 'LABEL') return null;
      if (el.labels && [...el.labels].some(l => l.contains(t))) return null;
      return (t.innerText || t.className || t.tagName).toString().trim().slice(0, 40) + ' (' + t.tagName.toLowerCase() + ')';
    }).catch(() => null);
    if (che && che !== 'ẩn') { ketQua.push({ ...n, kq: 'bị che bởi ' + che }); continue; }
    if (n.href.startsWith('#') && n.href.length > 1) await page.evaluate(() => scrollTo(0, 0));
    const daChon0 = n.chon ? await loc.isChecked().catch(() => null) : null;
    const truoc = await page.evaluate(() => ({ d: window.__dem, y: scrollY, h: location.hash, c: window.__cuon || 0, mo: window.__mo.length, f: document.activeElement && document.activeElement.tagName }));
    let lo = null;
    try { await loc.click({ timeout: 2500 }); } catch (e) { lo = e.message.split('\n')[0].slice(0, 120); }
    await page.waitForTimeout(700);
    const sau = await page.evaluate(() => ({ d: window.__dem, y: scrollY, h: location.hash, c: window.__cuon || 0, mo: window.__mo.length }));
    const dichHien = n.href.startsWith('#') && n.href.length > 1 ? await page.evaluate(h => { const e = document.getElementById(decodeURIComponent(h.slice(1))); if (!e) return false; const r = e.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }, n.href) : false;
    const doiChon = n.chon ? (await loc.isChecked().catch(() => null)) !== daChon0 : false;
    const coPhanHoi = dichHien || doiChon || sau.d > truoc.d || Math.abs(sau.y - truoc.y) > 5 || sau.h !== truoc.h || sau.c > truoc.c || sau.mo > truoc.mo;
    ketQua.push({ ...n, kq: lo ? 'không bấm được: ' + lo : coPhanHoi ? 'ok' : 'KHÔNG PHẢN HỒI' });
    await page.keyboard.press('Escape').catch(() => { });
  }
  const khong = ketQua.filter(k => k.kq === 'KHÔNG PHẢN HỒI'), biChe = ketQua.filter(k => /^bị che|^không bấm/.test(k.kq));
  if (khong.length) them('NẶNG', v.ten, 'Nút bấm không phản hồi', khong.map(k => k.ten).slice(0, 15).join('; '));
  if (biChe.length) them('NẶNG', v.ten, 'Nút bị che / không bấm được', biChe.map(k => k.ten + ' → ' + k.kq).slice(0, 15).join('; '));
  return ketQua;
}

// Điền form như khách: bỏ trống → phải báo lỗi; điền đủ → phải có xác nhận.
async function kiemForm(page, v, postBiChan) {
  const n = await page.locator('form').count(); const kq = [];
  for (let i = 0; i < n; i++) {
    const f = page.locator('form').nth(i);
    if (!(await f.isVisible().catch(() => false))) continue;
    const nut = f.locator('button[type=submit], button:not([type]), input[type=submit]').last();
    if (!(await nut.count())) { kq.push(`form ${i + 1}: không có nút gửi`); them('NẶNG', v.ten, 'Form không có nút gửi', `form thứ ${i + 1}`); continue; }
    const soPost0 = postBiChan.length;
    await nut.scrollIntoViewIfNeeded().catch(() => { });
    const d0 = await page.evaluate(() => window.__dem);
    await nut.click({ timeout: 3000 }).catch(() => { });
    await page.waitForTimeout(700);
    const baoLoi = await f.evaluate(form => { const inv = form.querySelector(':invalid'); const txt = [...form.querySelectorAll('[role=alert], .error, .loi, [class*=error], [class*=loi], small, .hint')].map(e => e.innerText.trim()).filter(Boolean).join(' | '); return { inv: !!inv, txt: txt.slice(0, 200) }; });
    if (postBiChan.length > soPost0) them('NẶNG', v.ten, 'Form gửi đi khi còn trống', `form ${i + 1} gửi request dù chưa điền gì`);
    else if (!baoLoi.txt && !baoLoi.inv && (await page.evaluate(() => window.__dem)) === d0) them('VỪA', v.ten, 'Bấm gửi form trống không thấy báo gì', `form ${i + 1}: khách không biết mình thiếu gì`);
    // điền đủ
    await f.evaluate(form => {
      const dat = (el, val) => { const p = Object.getPrototypeOf(el); const d = Object.getOwnPropertyDescriptor(p, 'value'); d.set.call(el, val); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); };
      for (const el of form.querySelectorAll('input, textarea')) {
        if (el.disabled || el.readOnly || /hidden|submit|button|radio|checkbox/.test(el.type)) continue;
        const k = (el.name + ' ' + el.id + ' ' + el.autocomplete + ' ' + el.type + ' ' + (el.placeholder || '') + ' ' + (el.labels && el.labels[0] ? el.labels[0].innerText : '')).toLowerCase();
        if (/phone|tel|sdt|điện thoại|dien-thoai/.test(k)) dat(el, '0912345678');
        else if (/mail/.test(k)) dat(el, 'kiemthu@example.com');
        else if (/addr|dia-chi|địa chỉ|street/.test(k)) dat(el, '12 Phố Huế, Hai Bà Trưng, Hà Nội');
        else if (/name|ten|tên|họ/.test(k)) dat(el, 'Khách Kiểm Thử');
        else if (el.type === 'number') dat(el, el.min || '1');
        else if (el.tagName === 'TEXTAREA') dat(el, '');
        else if (el.required) dat(el, 'Kiểm thử');
      }
      for (const el of form.querySelectorAll('input[type=checkbox][required]')) el.checked = true;
    });
    const soPost1 = postBiChan.length, d1 = await page.evaluate(() => window.__dem);
    await nut.click({ timeout: 3000 }).catch(() => { });
    await page.waitForTimeout(1800);
    const thanhCong = await page.evaluate(() => /thành công|đã nhận|đã gửi|sẵn sàng|mã đơn|cảm ơn|xác nhận/i.test(document.body.innerText));
    const coDoi = (await page.evaluate(() => window.__dem)) > d1;
    const gui = postBiChan.slice(soPost1);
    kq.push(`form ${i + 1}: ${gui.length ? 'đã gửi ' + gui.length + ' request (bị chặn, không vào sheet thật)' : 'không gửi request'}; ${thanhCong ? 'có báo xác nhận' : 'KHÔNG thấy xác nhận'}`);
    if (!coDoi && !gui.length) them('NẶNG', v.ten, 'Gửi form không phản hồi', `form ${i + 1}: điền đủ rồi bấm gửi mà trang không đổi gì`);
    else if (!thanhCong) them('VỪA', v.ten, 'Gửi form không báo kết quả rõ', `form ${i + 1}: không thấy chữ xác nhận (thành công / mã đơn / cảm ơn)`);
    for (const g of gui) { try { const j = JSON.parse(g.body); kq.push('  dữ liệu gửi: ' + JSON.stringify(j).slice(0, 600)); } catch { kq.push('  dữ liệu gửi: ' + g.body.slice(0, 300)); } }
    await page.screenshot({ path: join(anhDir, `${v.ten}-sau-gui-form-${i + 1}.jpg`), type: 'jpeg', quality: 55 });
  }
  return kq;
}

const tong = { url, luc: new Date().toISOString(), oCo: {} };
for (const v of VIEWS) {
  const { ctx, page, loiTrang, postBiChan } = await moTrang(v);
  await page.screenshot({ path: join(anhDir, `${v.ten}-man-dau.jpg`), type: 'jpeg', quality: 60 });
  await cuonHet(page);
  await kiemBoCuc(page, v);
  await page.screenshot({ path: join(anhDir, `${v.ten}-ca-trang.jpg`), type: 'jpeg', quality: 45, fullPage: true });
  let nut = [], form = [];
  if (BAM_O.has(v.ten)) { nut = await kiemNut(page, v); await page.goto(url); await page.waitForTimeout(1000); form = await kiemForm(page, v, postBiChan); }
  for (const l of [...new Set(loiTrang)].slice(0, 10)) them('NẶNG', v.ten, 'Lỗi trang', l);
  tong.oCo[v.ten] = { nut, form };
  await ctx.close();
}
await browser.close();

const thu = { 'NẶNG': 0, 'VỪA': 1, 'NHẸ': 2 };
loi.sort((a, b) => thu[a.muc] - thu[b.muc]);
const dem = m => loi.filter(l => l.muc === m).length;
let md = `# Kiểm thử tự động — ${name}\n\nTrang: ${url}\nLúc: ${new Date().toLocaleString('vi-VN')}\nCỡ màn: ${VIEWS.map(v => v.ten).join(', ')} · bấm thử từng nút ở ${[...BAM_O].join(', ')}\n\n`;
md += `**Tổng: ${dem('NẶNG')} nặng · ${dem('VỪA')} vừa · ${dem('NHẸ')} nhẹ** → ${dem('NẶNG') ? 'CHƯA ĐẠT' : dem('VỪA') ? 'CẦN XEM' : 'ĐẠT (phần tự động)'}\n\n`;
md += `## Lỗi\n\n` + (loi.length ? loi.map((l, i) => `${i + 1}. **[${l.muc}] ${l.loai}** (${l.o}) — ${l.chi_tiet}`).join('\n') : 'Không thấy lỗi tự động.') + '\n\n';
for (const [o, { nut, form }] of Object.entries(tong.oCo)) {
  if (!nut.length && !form.length) continue;
  md += `## Bấm thử ở ${o}\n\n` + nut.map(n => `- ${n.kq === 'ok' ? '✓' : n.kq === 'link ngoài' ? '↗' : '✗'} ${n.ten}${n.kq === 'ok' || n.kq === 'link ngoài' ? '' : ' — ' + n.kq}`).join('\n') + '\n\n' + form.map(f => '- ' + f).join('\n') + '\n\n';
}
md += `Ảnh chụp: 3-web/kiem-thu/${name}/anh/ (mở xem màn đầu, cả trang, sau khi gửi form).\n\n` +
  `> Công cụ chỉ bắt được lỗi máy đo được. Tester vẫn phải tự xem ảnh và tự thử như khách thật (xem nhan-vien/tester.md).\n`;
writeFileSync(join(out, 'tu-dong.md'), md, 'utf8');
writeFileSync(join(out, 'tu-dong.json'), JSON.stringify({ ...tong, loi }, null, 2), 'utf8');
console.log(md.split('## Bấm thử')[0]);
console.log('→ ' + join(out, 'tu-dong.md'));
process.exit(dem('NẶNG') ? 1 : 0);
