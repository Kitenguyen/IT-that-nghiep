// Quay video dọc 1080x1920 một landing mẫu: cuộn mượt từ trên xuống dưới.
// Cách dùng:  npm run record -- <ten-mau> [giay]
//   <ten-mau>  tên thư mục trong 3-web/mau/ (hoặc đường dẫn tới file .html)
// Kết quả: 5-video/goc/<ten-mau>.mp4 (video cuộn trang thô, chưa chữ, chưa nhạc)
//   [giay]     độ dài video, mặc định 30
// Dùng Chrome/Edge có sẵn trên máy (không tải trình duyệt), cần ffmpeg trong PATH.
import { chromium } from 'playwright-core';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const arg = process.argv[2];
const seconds = Number(process.argv[3] || 30);
if (!arg) {
  console.error('Thiếu tên mẫu. Ví dụ: npm run record -- my-pham-glow');
  process.exit(1);
}

const htmlPath = arg.endsWith('.html') ? resolve(arg) : join(root, '3-web', 'mau', arg, 'index.html');
if (!existsSync(htmlPath)) {
  console.error(`Không thấy file: ${htmlPath}`);
  process.exit(1);
}
const name = arg.endsWith('.html') ? basename(dirname(htmlPath)) : arg;
const outDir = join(root, '5-video', 'goc');
mkdirSync(outDir, { recursive: true });
const outFile = join(outDir, `${name}.mp4`);

const FPS = 30;
const HOLD_TOP = 1.5;   // giây đứng yên ở hero
const HOLD_END = 1.5;   // giây đứng yên ở cuối
const W = 360, H = 640, SCALE = 3; // 360x640 CSS px  ->  1080x1920 video

async function launch() {
  for (const channel of ['chrome', 'msedge']) {
    try { return await chromium.launch({ channel }); } catch { /* thử trình duyệt kế tiếp */ }
  }
  throw new Error('Không mở được Chrome hoặc Edge.');
}

const browser = await launch();
const page = await browser.newPage({
  viewport: { width: W, height: H },
  deviceScaleFactor: SCALE,
  isMobile: true,
  hasTouch: true,
  reducedMotion: 'no-preference',
});
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });

await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'load' });
// Tải hết ảnh lazy trước khi quay để không lộ khung trống.
await page.evaluate(async () => {
  document.querySelectorAll('img[loading="lazy"]').forEach(i => { i.loading = 'eager'; });
  await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
  await document.fonts.ready;
});
await page.waitForTimeout(800);
const broken = await page.evaluate(() => [...document.images].filter(i => !i.naturalWidth).map(i => i.src));

// Ẩn thanh cuộn cho video sạch.
await page.addStyleTag({ content: 'html{scroll-behavior:auto!important}::-webkit-scrollbar{display:none}' });
const maxScroll = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);

const frames = Math.round(seconds * FPS);
const holdTop = Math.round(HOLD_TOP * FPS), holdEnd = Math.round(HOLD_END * FPS);
const moving = Math.max(1, frames - holdTop - holdEnd);
const ease = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

const tmp = mkdtempSync(join(tmpdir(), 'landing-rec-'));
process.stdout.write(`Đang quay ${name}: ${frames} khung hình`);
for (let f = 0; f < frames; f++) {
  const t = Math.min(1, Math.max(0, (f - holdTop) / moving));
  const y = Math.round(ease(t) * maxScroll);
  await page.evaluate(v => window.scrollTo(0, v), y);
  await page.screenshot({ path: join(tmp, `${String(f).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 92 });
  if (f % 90 === 0) process.stdout.write('.');
}
await browser.close();
console.log(' xong.');

const ff = spawnSync('ffmpeg', [
  '-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(tmp, '%05d.jpg'),
  '-vf', 'scale=1080:1920:flags=lanczos', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18',
  '-pix_fmt', 'yuv420p', '-movflags', '+faststart', outFile,
], { stdio: 'inherit' });
rmSync(tmp, { recursive: true, force: true });
if (ff.status !== 0) { console.error('ffmpeg lỗi — kiểm tra ffmpeg đã cài chưa.'); process.exit(1); }

writeFileSync(join(outDir, `${name}.log.txt`),
  `Lỗi console: ${errors.length ? '\n- ' + errors.join('\n- ') : 'không có'}\n` +
  `Ảnh hỏng: ${broken.length ? '\n- ' + broken.join('\n- ') : 'không có'}\n`);
console.log(`Video: ${outFile}`);
if (errors.length || broken.length) {
  console.log(`CẢNH BÁO: ${errors.length} lỗi console, ${broken.length} ảnh hỏng — xem 5-video/goc/${name}.log.txt`);
}
