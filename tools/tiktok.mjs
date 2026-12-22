// Dựng video TikTok KỂ CHUYỆN (dọc 1080x1920) từ một file kịch bản JSON — không có CTA.
// Cách dùng:  npm run tiktok -- 2-content/tiktok/<tuan>/<ten>.json
// Kết quả  :  5-video/xuat/tiktok/<id>.mp4  +  <id>.jpg (ảnh bìa)
//
// Kịch bản (xem mẫu trong nhan-vien/video.md, mục TikTok):
// {
//   "id": "tt-2026-W52-01-dac-san", "mau": "dac-san-que",
//   "kieu": "dem" | "so-tay" | "bang-trang" | "dien-anh",          ← kiểu dựng, mỗi video liền nhau phải khác kiểu
//   "khach": { "ten": "Chị Thảo" },
//   "nhac": "thuong-hieu/nhac/...mp3" (tuỳ chọn), "nhac_dau": "...", "dau_giay": 7 (tuỳ chọn)
//   "canh": [ { "loai": "hook" | "goi-dien" | "tin-nhan" | "ke" | "cau-tu" | "vo-dau" | "phac-thao" | "dung" | "ket",
//               "loi": "lời đọc của cảnh (giọng Hải Đăng)", "giay": độ dài tối thiểu, ...trường riêng từng loại } ]
// }
// Mỗi cảnh tự dài ra cho vừa lời đọc. Phụ đề tự tách từ lời đọc.
import { chromium } from 'playwright-core';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const file = process.argv[2];
if (!file || !existsSync(file)) { console.error('Thiếu file kịch bản. Ví dụ: npm run tiktok -- 2-content/tiktok/2026-W52/01-dac-san.json'); process.exit(1); }
const kb = JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
const CAU_TU = 'Mười lăm năm gõ phím, chưa con cá nào lọt lưới.';
kb.cauTu = kb.cau_tu || CAU_TU;
if (!kb.id || !kb.mau || !Array.isArray(kb.canh)) { console.error('Kịch bản thiếu id / mau / canh.'); process.exit(1); }
if (!existsSync(join(root, '3-web', 'mau', kb.mau, 'index.html'))) { console.error(`Không có mẫu 3-web/mau/${kb.mau}`); process.exit(1); }
kb.kieu = ['dem', 'so-tay', 'bang-trang', 'dien-anh'].includes(kb.kieu) ? kb.kieu : 'dem';
const loaiOK = ['goi-dien', 'hook', 'tin-nhan', 'ke', 'cau-tu', 'vo-dau', 'phac-thao', 'dung', 'ket'];
kb.canh.forEach((c, i) => { if (!loaiOK.includes(c.loai)) { console.error(`Cảnh ${i + 1}: loại "${c.loai}" không có. Dùng: ${loaiOK.join(', ')}`); process.exit(1); } });
if (!kb.canh.some(c => c.loai === 'cau-tu')) console.warn('CẢNH BÁO: kịch bản chưa có cảnh "cau-tu" (câu tủ của ông IT).');
const texts = JSON.stringify(kb.canh, (k, v) => (k === 'anh' ? undefined : v));
const bad = texts.match(/(?<![\w\/-])(web|website|noel)(?![\w-])/i);
if (bad) console.warn(`CẢNH BÁO: kịch bản có chữ "${bad[0]}" — dùng "landing" / "giáng sinh".`);

// ---------- giọng Hải Đăng theo từng cảnh (có lưu tạm để chạy lại nhanh) ----------
const TTS_DIR = 'D:/tool/VieNeu-TTS', py = `${TTS_DIR}/venv/Scripts/python.exe`;
const cache = join(root, '5-video', 'tam', 'giong'); mkdirSync(cache, { recursive: true });
const dur = f => Number(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }).stdout.trim());
function tts(text) {
  const h = createHash('md5').update('Hải Đăng|' + text).digest('hex').slice(0, 16), wav = join(cache, h + '.wav');
  if (existsSync(wav)) return wav;
  const tf = join(cache, h + '.txt'); writeFileSync(tf, text, 'utf8');
  const r = spawnSync(py, ['tao_giong.py', '--file', tf, '--giong', 'Hải Đăng', '--ra', wav], { cwd: TTS_DIR, encoding: 'utf8', env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
  if (r.status !== 0 || !existsSync(wav)) { console.error('Tạo giọng lỗi:\n' + (r.stderr || '').split('\n').slice(-12).join('\n')); process.exit(1); }
  return wav;
}
const LEAD = 0.35, TAIL = 0.45, MIN = { 'goi-dien': 5, hook: 2.5, 'tin-nhan': 6, ke: 4, 'cau-tu': 4.5, 'vo-dau': 7, 'phac-thao': 13, dung: 6, ket: 7 };
function chunks(text) {
  const words = text.split(/\s+/).filter(Boolean), out = []; let cur = [];
  for (const w of words) { const end = /[.,!?…:;]$/.test(w);
    if (end && !cur.length && out.length) { out[out.length - 1] += ' ' + w; continue; }
    cur.push(w); if (cur.length >= 5 || (end && cur.length >= 2)) { out.push(cur.join(' ')); cur = []; } }
  if (cur.length) { if (out.length && cur.length < 2) out[out.length - 1] += ' ' + cur.join(' '); else out.push(cur.join(' ')); }
  return out;
}
let t = 0; const voices = [];
console.log(`Kịch bản ${kb.id} · mẫu ${kb.mau} · kiểu dựng "${kb.kieu}"`);
for (const [i, c] of kb.canh.entries()) {
  let vd = 0;
  if (c.loi) { process.stdout.write(`  đọc cảnh ${i + 1}… `); const w = tts(c.loi); vd = dur(w); voices.push({ w, at: t + LEAD }); console.log(vd.toFixed(1) + 's'); }
  c.start = t; c.dur = Math.max(c.giay || 0, MIN[c.loai] || 3, vd ? vd + LEAD + TAIL : 0);
  if (c.loi) { const parts = chunks(c.loi), wts = parts.map(p => p.length + 4), sum = wts.reduce((a, b) => a + b, 0); let a = t + LEAD;
    c.caps = parts.map((p, j) => { const d = vd * wts[j] / sum, cap = { t0: a, t1: a + d, text: p.replace(/[.,;:]+$/, '') }; a += d; return cap; });
    c.caps[c.caps.length - 1].t1 = Math.min(t + c.dur, c.caps[c.caps.length - 1].t1 + .3); }
  if (c.loai === 'cau-tu') c.an_phu_de = true;
  t += c.dur;
}
const T = t;
console.log('Dòng thời gian: ' + kb.canh.map(c => `${c.loai} ${c.start.toFixed(1)}→${(c.start + c.dur).toFixed(1)}`).join(' | ') + `  (tổng ${T.toFixed(1)}s)`);
const pt = kb.canh.find(c => c.loai === 'phac-thao'); if (!pt) console.warn('CẢNH BÁO: chưa có cảnh phác thảo.');

// ---------- quay ----------
const studio = readFileSync(join(root, 'tools', 'tiktok-studio.html'), 'utf8');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.gif': 'image/gif' };
const server = createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  if (url === '/__studio.html') { res.writeHead(200, { 'content-type': TYPES['.html'] }); return res.end(studio); }
  if (url === '/__kb.json') { res.writeHead(200, { 'content-type': TYPES['.json'] }); return res.end(JSON.stringify(kb)); }
  const f = normalize(join(root, url));
  if (!f.startsWith(root) || !existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[extname(f).toLowerCase()] || 'application/octet-stream' }); res.end(readFileSync(f));
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;
let browser; for (const channel of ['chrome', 'msedge']) { try { browser = await chromium.launch({ channel }); break; } catch { } }
if (!browser) { console.error('Không mở được Chrome/Edge.'); process.exit(1); }
const page = await browser.newPage({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3 });
const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('dialog', d => d.dismiss().catch(() => {}));
await page.goto(`${base}/__studio.html`, { waitUntil: 'load' });
await page.evaluate(() => window.setup()); await page.waitForTimeout(500);
const FPS = 30, frames = Math.round(T * FPS), tmp = mkdtempSync(join(tmpdir(), 'tiktok-'));
process.stdout.write(`Đang quay ${frames} khung hình`);
for (let f = 0; f < frames; f++) {
  await page.evaluate(x => window.render(x), f / FPS);
  await page.screenshot({ path: join(tmp, `${String(f).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 92 });
  if (f % 150 === 0) process.stdout.write('.');
}
await browser.close(); server.close(); console.log(' xong.');

// ---------- ghép hình + giọng + nhạc ----------
const outDir = join(root, '5-video', 'xuat', 'tiktok'); mkdirSync(outDir, { recursive: true });
const out = join(outDir, `${kb.id}.mp4`);
const args = ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(tmp, '%05d.jpg')];
const graph = [], T2 = T.toFixed(2); let idx = 1;
voices.forEach(v => { args.push('-i', v.w); graph.push(`[${idx}:a]adelay=${Math.round(v.at * 1000)}:all=1,volume=1.6[v${idx}]`); idx++; });
const vLabels = voices.map((_, i) => `[v${i + 1}]`).join('');
graph.push(`${vLabels}amix=inputs=${voices.length}:normalize=0:duration=longest,apad,atrim=0:${T2}[g]`);
let music = kb.nhac ? resolve(root, kb.nhac) : null;
const nd = join(root, 'thuong-hieu', 'nhac');
if (!music && existsSync(nd)) { const f = readdirSync(nd).find(n => /\.(mp3|m4a|wav)$/i.test(n)); if (f) music = join(nd, f); }
const loopOf = m => { const j = JSON.parse(spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=sample_rate:format=duration', '-of', 'json', m], { encoding: 'utf8' }).stdout || '{}');
  const L = Number(j.format?.duration || 0), sr = Number(j.streams?.[0]?.sample_rate || 44100), keep = L > 16 ? L - 6 : L;
  return keep ? `atrim=0:${keep.toFixed(2)},asetpts=N/SR/TB,aloop=loop=-1:size=${Math.round(keep * sr)},` : ''; };
const mParts = [];
if (kb.nhac_dau && existsSync(resolve(root, kb.nhac_dau))) { const D = kb.dau_giay || 7; args.push('-i', resolve(root, kb.nhac_dau));
  graph.push(`[${idx}:a]${loopOf(resolve(root, kb.nhac_dau))}volume=0.3,atrim=0:${D + 1.5},afade=t=out:st=${Math.max(0, D - .5)}:d=2,apad,atrim=0:${T2}[m${idx}]`); mParts.push(`[m${idx}]`); idx++;
  if (music) { args.push('-i', music); graph.push(`[${idx}:a]${loopOf(music)}volume=0.3,atrim=0:${(T - D + .5).toFixed(2)},afade=t=in:d=2,adelay=${Math.round((D - .5) * 1000)}:all=1,apad,atrim=0:${T2}[m${idx}]`); mParts.push(`[m${idx}]`); idx++; } }
else if (music) { args.push('-i', music); graph.push(`[${idx}:a]${loopOf(music)}volume=0.3,atrim=0:${T2},afade=t=in:d=1[m${idx}]`); mParts.push(`[m${idx}]`); idx++; }
if (mParts.length) {
  graph.push(`${mParts.join('')}amix=inputs=${mParts.length}:normalize=0:duration=first,afade=t=out:st=${(T - 2).toFixed(2)}:d=2[m]`,
    '[g]asplit=2[g1][g2]', '[m][g1]sidechaincompress=threshold=0.02:ratio=12:attack=15:release=500[md]', '[md][g2]amix=inputs=2:duration=first:normalize=0[a]');
} else graph.push('[g]anull[a]');
args.push('-filter_complex', graph.join(';'), '-map', '0:v', '-map', '[a]', '-t', T2,
  '-vf', 'scale=1080:1920:flags=lanczos', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-profile:v', 'high', '-level', '4.1',
  '-c:a', 'aac', '-b:a', '192k', '-ar', '44100', '-ac', '2', '-movflags', '+faststart', out);
const ff = spawnSync('ffmpeg', args, { stdio: 'inherit' });
rmSync(tmp, { recursive: true, force: true });
if (ff.status !== 0) { console.error('ffmpeg lỗi.'); process.exit(1); }
spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', '1.3', '-i', out, '-frames:v', '1', '-q:v', '3', out.replace(/\.mp4$/, '.jpg')]);
if (errors.length) console.log('Lỗi trong trang: ' + errors.slice(0, 5).join(' | '));
console.log(`Xong: ${out} (${T.toFixed(1)}s)`);
