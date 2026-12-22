// Quay video "HẬU TRƯỜNG" kể quá trình làm một landing mẫu (dọc 1080x1920), để ghép giọng kể + nhạc bằng npm run dung.
//   Cảnh 1  Thành phẩm      — điện thoại cuộn nhanh trang đã xong (chỗ này npm run dung chèn chữ hook)
//   Cảnh 2  Bước 1 Đọc đề   — tờ đề bài lấy từ 3-web/brief/<mau>.md
//   Cảnh 3  Bước 2 Viết code— mã nguồn thật của trang hiện ra (tua nhanh)
//   Cảnh 4  Bước 3 Ráp giao diện — các khối trang hiện dần từ khung xám thành trang thật
//   Cảnh 5  Bước 4 Chạy thử — điền form đặt hàng và bấm gửi
//   Cảnh 6  Bước 5 Bàn giao — trang hoàn chỉnh + dấu "chỉ từ 200 cá" (npm run dung chèn chữ CTA)
// Cách dùng:  npm run hau-truong -- <ten-mau> [giay=45]
// Kết quả :   5-video/goc/<ten-mau>-hau-truong.mp4   → dựng tiếp: npm run dung -- <ten-mau>-hau-truong --hook ... --cta ... --giong ...
import { chromium } from 'playwright-core';
import { spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const slug = process.argv[2];
const seconds = Number(process.argv[3] || 45);
if (!slug) { console.error('Thiếu tên mẫu. Ví dụ: npm run hau-truong -- noel-qua-tang'); process.exit(1); }
const pagePath = join(root, '3-web', 'mau', slug, 'index.html');
if (!existsSync(pagePath)) { console.error(`Không thấy ${pagePath}`); process.exit(1); }

// Đề bài: lấy vài dòng đầu của brief (bỏ ký hiệu markdown).
const briefFile = join(root, '3-web', 'brief', `${slug}.md`);
const briefLines = existsSync(briefFile)
  ? readFileSync(briefFile, 'utf8').split('\n').map(l => l.replace(/^#+\s*|\*\*|`/g, '').replace(/\s*\(.*?GẤP.*?\)/, '').trim()).filter(Boolean).slice(1, 6)
  : ['Làm landing page bán hàng đẹp, chuẩn điện thoại', 'Có form đặt hàng, nút gọi và Zalo'];
const info = (() => { try { return JSON.parse(readFileSync(join(root, '3-web', 'mau', slug, 'info.json'), 'utf8')); } catch { return {}; } })();

// ---------- trang "trường quay" ----------
const studio = `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@500;700;800;900&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0}
html,body{width:360px;height:640px;overflow:hidden}
body{font-family:'Be Vietnam Pro',sans-serif;color:#fff;background:radial-gradient(120% 70% at 50% 0%,#5a0b14 0%,#1a0507 45%,#0b0b0b 100%)}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px);background-size:24px 24px}
#brand{position:absolute;top:22px;left:0;right:0;text-align:center;font-size:10px;letter-spacing:3px;font-weight:800;color:#ff5a6e}
#brand b{color:#fff}
#step{position:absolute;top:118px;left:22px;right:22px;height:62px}
#step .no{display:inline-block;background:#e11d2e;color:#fff;font-weight:900;font-size:10px;letter-spacing:2px;padding:4px 9px;border-radius:99px}
#step .t{font-size:23px;font-weight:900;line-height:1.15;margin-top:6px;text-shadow:0 2px 12px rgba(0,0,0,.6)}
.box{position:absolute;left:30px;top:192px;width:300px;height:430px}
#phone{border-radius:38px;background:#050505;padding:8px;box-shadow:0 0 0 2px #2b2b2b,0 24px 60px rgba(0,0,0,.7),0 0 80px rgba(225,29,46,.25)}
#screen{width:284px;height:414px;border-radius:30px;overflow:hidden;position:relative;background:#fff}
#screen iframe{width:360px;height:525px;border:0;transform:scale(.78889);transform-origin:0 0}
#notch{position:absolute;top:8px;left:50%;width:84px;height:18px;margin-left:-42px;background:#050505;border-radius:0 0 12px 12px;z-index:3}
#editor{border-radius:14px;background:#0d1117;border:1px solid #30363d;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.7)}
#editor .bar{height:26px;background:#161b22;display:flex;align-items:center;gap:5px;padding:0 10px;font:600 9px 'JetBrains Mono',monospace;color:#8b949e}
#editor .bar i{width:8px;height:8px;border-radius:50%;display:block}
#code{position:absolute;left:0;right:0;top:26px;bottom:0;overflow:hidden}
#code pre{position:absolute;left:0;right:0;bottom:6px;padding:0 10px;font:400 7.2px/1.45 'JetBrains Mono',monospace;color:#c9d1d9;white-space:pre-wrap;word-break:break-all}
.tg{color:#ff7b72}.st{color:#a5d6ff}.cm{color:#8b949e}
#caret{display:inline-block;width:4px;height:8px;background:#ff5a6e;vertical-align:-1px}
#speed{position:absolute;right:10px;top:34px;background:#e11d2e;color:#fff;font:800 10px 'Be Vietnam Pro';padding:4px 8px;border-radius:6px;z-index:2}
#lines{position:absolute;left:10px;top:34px;font:600 9px 'JetBrains Mono',monospace;color:#7ee787;z-index:2;background:#0d1117cc;padding:3px 6px;border-radius:4px}
#brief{border-radius:16px;background:#fffdf7;color:#222;padding:22px 20px;box-shadow:0 24px 60px rgba(0,0,0,.7);background-image:repeating-linear-gradient(#fffdf7 0 25px,#e9e4d8 25px 26px)}
#brief h3{font-size:15px;font-weight:900;color:#b3121f;margin-bottom:12px;line-height:26px}
#brief p{font-size:11.5px;line-height:26px;font-weight:600}
#brief .pin{position:absolute;top:-10px;left:50%;margin-left:-10px;width:20px;height:20px;border-radius:50%;background:#e11d2e;box-shadow:0 3px 6px rgba(0,0,0,.4)}
#finger{position:absolute;width:26px;height:26px;border-radius:50%;background:rgba(255,255,255,.55);border:2px solid #fff;box-shadow:0 0 0 6px rgba(225,29,46,.35);z-index:5;pointer-events:none;margin:-13px 0 0 -13px}
#sticker{position:absolute;right:14px;top:176px;z-index:6;background:#ffd400;color:#111;font-weight:900;font-size:13px;padding:9px 12px;border-radius:12px;transform:rotate(8deg);box-shadow:0 8px 20px rgba(0,0,0,.5);text-align:center;line-height:1.1}
#sticker small{display:block;font-size:9px;font-weight:800}
</style></head><body>
<div class="grid"></div>
<div id="brand">IT THẤT NGHIỆP <b>·</b> HẬU TRƯỜNG</div>
<div id="step"><span class="no"></span><div class="t"></div></div>
<div id="brief" class="box"><div class="pin"></div><h3>ĐỀ BÀI: ${(info.ten || slug).replace(/</g, '')}</h3>${briefLines.map(l => `<p>${l.replace(/</g, '&lt;')}</p>`).join('')}</div>
<div id="editor" class="box"><div class="bar"><i style="background:#ff5f56"></i><i style="background:#ffbd2e"></i><i style="background:#27c93f"></i>&nbsp; ${slug}/index.html</div>
  <div id="lines"></div><div id="speed">TUA NHANH ×60</div><div id="code"><pre></pre></div></div>
<div id="phone" class="box"><div id="notch"></div><div id="screen"><iframe src="/3-web/mau/${slug}/index.html"></iframe></div></div>
<div id="finger"></div>
<div id="sticker">CHỈ TỪ<br>200 CÁ<small>giao nhanh</small></div>
<script>
const T = ${seconds}, k = T / 45;
// mốc cảnh (giây, theo bản 45s rồi co giãn) — khớp --moc 0,7,11,17,25,33
const S = { brief: 7*k, code: 11*k, build: 17*k, demo: 25*k, done: 33*k };
const STEPS = [[S.brief,'BƯỚC 1','Nghe shop kể đề bài'],[S.code,'BƯỚC 2','Code chay từng dòng'],[S.build,'BƯỚC 3','Ráp từng khúc'],[S.demo,'BƯỚC 4','Test như khách thật'],[S.done,'BƯỚC 5','Lên sóng ✔']];
// dừng ngắm từng điểm rồi mới trượt sang điểm sau (giữ ~45% thời gian mỗi đoạn)
const tour = (p, stops) => { const n = stops.length; if (n < 2) return stops[0] || 0; p = clamp(p/.92);
  const seg = 1/(n-1), i = Math.min(n-2, Math.floor(p/seg)), q = (p - i*seg)/seg;
  return stops[i] + (stops[i+1]-stops[i]) * ease(clamp((q-.45)/.55)); };
let openStops = [0], endStops = [0];
const ease = x => x<=0?0:x>=1?1:(x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2);
const clamp = (x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const $ = s => document.querySelector(s);
let doc, win, blocks = [], maxScroll = 0, src = '', inputs = [], form = null, submitted = false;
const SC = .78889, PX = 38, PY = 200; // vị trí màn hình điện thoại trong trang quay
window.setup = async () => {
  const fr = $('iframe'); win = fr.contentWindow; doc = fr.contentDocument;
  doc.querySelectorAll('img[loading="lazy"]').forEach(i => i.loading = 'eager');
  const st = doc.createElement('style');
  st.textContent = 'html{scroll-behavior:auto!important}::-webkit-scrollbar{display:none}[class*="reveal"],[class*="fade"],[data-reveal],[data-aos],[class*="animate"]{opacity:1!important;transform:none!important}';
  doc.head.appendChild(st);
  await Promise.all([...doc.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
  await doc.fonts.ready; await document.fonts.ready;
  maxScroll = doc.documentElement.scrollHeight - win.innerHeight;
  blocks = [...doc.querySelectorAll('header, section, footer')].filter(e => !e.parentElement.closest('section, header, footer') && e.offsetHeight > 30);
  blocks.forEach(b => b._top = b.getBoundingClientRect().top + win.scrollY);
  // khúc có ảnh sản phẩm (bỏ khúc đầu trang) → điểm dừng ngắm
  const pics = blocks.slice(1).filter(b => b.querySelector('img') && b.tagName !== 'FOOTER').map(b => Math.min(maxScroll, Math.max(0, b._top - 20)));
  openStops = [0, ...pics.slice(0, 2)];
  endStops = [0, ...pics.slice(0, 4)];
  form = doc.querySelector('form');
  if (form) inputs = [...form.querySelectorAll('input, textarea, select')].filter(e => !['hidden','submit','button','checkbox','radio'].includes(e.type) && e.offsetParent);
  src = await (await fetch('/3-web/mau/${slug}/index.html')).text();
  // mã viết dồn một dòng → xuống dòng cho dễ nhìn trên video
  if (src.length / src.split('\\n').length > 160) src = src.replace(/>\\s*</g, '>\\n<').replace(/([{;}])(?=\\S)/g, '$1\\n  ');
  win.alert = () => {};
};
const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const hl = s => esc(s).replace(/("[^"\\n]*")/g,'<span class="st">$1</span>').replace(/(&lt;\\/?[\\w-]+)/g,'<span class="tg">$1</span>');
const fake = e => { const n=(e.name+' '+e.id+' '+(e.placeholder||'')+' '+e.type).toLowerCase();
  if (e.tagName==='SELECT') return null;
  if (/tel|phone|sdt|dien/.test(n)) return '0912 345 678';
  if (/mail/.test(n)) return 'minhanh@email.com';
  if (/addr|dia|chi/.test(n)) return '12 Nguyễn Trãi, Hà Nội';
  if (/name|(^|\\W)(ten|ho)(\\W|$)|họ|tên/.test(n)) return 'Nguyễn Minh Anh';
  if (/(^|\\s)number/.test(n) || e.type==='number') return '1';
  if (e.tagName==='TEXTAREA') return 'Giao giờ hành chính giúp mình nhé';
  const ph = (e.placeholder||'').replace(/^ví dụ:?\\s*/i,'');
  if (ph.includes('/')) return ph.split('/')[0].trim();
  return ph || 'Mình cần tư vấn thêm'; };
const show = (el, o) => { el.style.opacity = o; el.style.visibility = o > 0.01 ? 'visible' : 'hidden'; };
const fadeWin = (t, a, b, d=.35) => Math.min(clamp((t-a)/d), clamp((b-t)/d));
window.render = (t) => {
  // tiêu đề bước
  let cur = null; for (const s of STEPS) if (t >= s[0]) cur = s;
  const stepEl = $('#step');
  if (cur) { stepEl.querySelector('.no').textContent = cur[1]; stepEl.querySelector('.t').textContent = cur[2];
    const p = ease(clamp((t-cur[0])/.4)); stepEl.style.opacity = p; stepEl.style.transform = 'translateX('+((1-p)*-30)+'px)'; }
  else stepEl.style.opacity = 0;
  show($('#brief'), fadeWin(t, S.brief, S.code));
  show($('#editor'), fadeWin(t, S.code, S.build));
  show($('#phone'), Math.max(fadeWin(t, -1, S.brief), fadeWin(t, S.build, T+1)));
  $('#brief').style.transform = 'rotate('+(-2+2*ease(clamp((t-S.brief)/.6)))+'deg)';
  [...$('#brief').querySelectorAll('p')].forEach((p,i) => p.style.opacity = clamp((t - S.brief - .4 - i*.7*k)/.3));
  // cảnh 1: thành phẩm cuộn nhanh
  if (t < S.brief) { blocks.forEach(b => { b.style.opacity=''; b.style.filter=''; b.style.transform=''; b.style.outline=''; });
    win.scrollTo(0, tour(t/S.brief, openStops)); }
  // cảnh 3: code
  if (t >= S.code && t < S.build) { const p = ease(clamp((t-S.code)/(S.build-S.code-.4))); const n = Math.max(1, Math.round(src.length*p));
    const part = src.slice(Math.max(0, n-2600), n); $('#code pre').innerHTML = hl(part) + '<span id="caret"></span>';
    $('#lines').textContent = 'dòng ' + src.slice(0,n).split('\\n').length + ' · ' + n.toLocaleString('vi-VN') + ' ký tự'; }
  // cảnh 4: ráp giao diện
  if (t >= S.build && t < S.demo) { const dur = S.demo - S.build - .8, n = blocks.length || 1;
    blocks.forEach((b,i) => { const at = S.build + .3 + i*dur/n, p = ease(clamp((t-at)/.45));
      b.style.opacity = .18 + .82*p; b.style.filter = 'grayscale('+(1-p)+')'; b.style.transform = 'translateY('+((1-p)*18)+'px)';
      b.style.outline = p<1 ? '2px dashed rgba(225,29,46,'+(1-p)+')' : ''; b.style.outlineOffset = '-4px'; });
    const i = Math.min(n-1, Math.floor((t-S.build-.3)/(dur/n))); const b = blocks[Math.max(0,i)];
    if (b) { const target = clamp(b._top - 40, 0, maxScroll); const y = win.scrollY + (target - win.scrollY)*.18; win.scrollTo(0, y); } }
  // cảnh 5: chạy thử form
  const f = $('#finger'); f.style.display = 'none';
  if (t >= S.demo && t < S.done) { blocks.forEach(b => { b.style.opacity=''; b.style.filter=''; b.style.transform=''; b.style.outline=''; });
    if (form) { const ft = clamp(form.getBoundingClientRect().top + win.scrollY - 30, 0, maxScroll);
      const p = ease(clamp((t-S.demo)/1.2)); if (p < 1) win.scrollTo(0, win.scrollY + (ft - win.scrollY)*Math.max(.2,p));
      const span = S.done - S.demo - 2.6, per = span / Math.max(1, inputs.length);
      inputs.forEach((e,i) => { const a = S.demo + 1.3 + i*per, q = clamp((t-a)/(per*.8)); const v = fake(e);
        if (e.tagName === 'SELECT') { if (q > .5 && e.options.length > 1 && e.selectedIndex < 1) e.selectedIndex = 1; }
        else if (v) e.value = q <= 0 ? '' : v.slice(0, Math.ceil(v.length*q));
        if (t >= a && t < a + per) { const r = e.getBoundingClientRect(); if (r.top > -5 && r.bottom < win.innerHeight) {
          win.scrollTo(0, win.scrollY); } else win.scrollTo(0, clamp(r.top + win.scrollY - 140, 0, maxScroll));
          const r2 = e.getBoundingClientRect(); f.style.display='block'; f.style.left = (PX + (r2.left + Math.min(r2.width*.7, 40 + q*r2.width*.5))*SC)+'px'; f.style.top = (PY + (r2.top + r2.height/2)*SC)+'px'; } });
      const btn = form.querySelector('[type=submit], button:not([type=button])');
      const at = S.done - 1.2;
      if (btn && t >= at - 1 && t < at) { const r = btn.getBoundingClientRect(); if (r.bottom > win.innerHeight || r.top < 0) win.scrollTo(0, clamp(r.top + win.scrollY - 200, 0, maxScroll));
        const r2 = btn.getBoundingClientRect(); f.style.display='block'; f.style.left=(PX+(r2.left+r2.width/2)*SC)+'px'; f.style.top=(PY+(r2.top+r2.height/2)*SC)+'px'; f.style.transform='scale('+(t>at-.3?.7:1)+')'; }
      if (!submitted && t >= at) { submitted = true; try { form.requestSubmit(btn || undefined); } catch (e) { form.dispatchEvent(new Event('submit', {cancelable:true})); } } } }
  // cảnh 6: bàn giao
  const sk = $('#sticker'); const sp = ease(clamp((t - S.done - .6)/.4)); sk.style.opacity = sp; sk.style.transform = 'rotate(8deg) scale('+(.6+.4*sp)+')';
  if (t >= S.done) { const p = clamp((t-S.done)/(T-S.done)); if (p < .08) { if (!window._fromY) window._fromY = win.scrollY; win.scrollTo(0, window._fromY*(1-ease(p/.08))); }
    else win.scrollTo(0, tour((p-.08)/.92, endStops)); }
};
</script></body></html>`;

// ---------- máy chủ tạm để trang quay đọc được trang mẫu ----------
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.gif': 'image/gif', '.mp4': 'video/mp4' };
const server = createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  if (url === '/__studio.html') { res.writeHead(200, { 'content-type': TYPES['.html'] }); return res.end(studio); }
  const file = normalize(join(root, url));
  if (!file.startsWith(root) || !existsSync(file)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[extname(file).toLowerCase()] || 'application/octet-stream' });
  res.end(readFileSync(file));
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

async function launch() {
  for (const channel of ['chrome', 'msedge']) { try { return await chromium.launch({ channel }); } catch { /* thử tiếp */ } }
  throw new Error('Không mở được Chrome hoặc Edge.');
}
const FPS = 30;
const browser = await launch();
const page = await browser.newPage({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3 });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('dialog', d => d.dismiss().catch(() => {}));
await page.goto(`${base}/__studio.html`, { waitUntil: 'load' });
await page.evaluate(() => window.setup());
await page.waitForTimeout(600);

const outDir = join(root, '5-video', 'goc');
mkdirSync(outDir, { recursive: true });
const outFile = join(outDir, `${slug}-hau-truong.mp4`);
const tmp = mkdtempSync(join(tmpdir(), 'hau-truong-'));
const frames = Math.round(seconds * FPS);
process.stdout.write(`Đang quay hậu trường ${slug}: ${frames} khung hình`);
for (let f = 0; f < frames; f++) {
  await page.evaluate(t => window.render(t), f / FPS);
  await page.screenshot({ path: join(tmp, `${String(f).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 92 });
  if (f % 90 === 0) process.stdout.write('.');
}
await browser.close();
server.close();
console.log(' xong.');
const ff = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(tmp, '%05d.jpg'),
  '-vf', 'scale=1080:1920:flags=lanczos', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', outFile], { stdio: 'inherit' });
rmSync(tmp, { recursive: true, force: true });
if (ff.status !== 0) { console.error('ffmpeg lỗi.'); process.exit(1); }
if (errors.length) console.log('Lỗi trong trang: ' + errors.slice(0, 5).join(' | '));
console.log(`Video: ${outFile}`);
