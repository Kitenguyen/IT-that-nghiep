// Dựng video Facebook Reels từ video cuộn trang thô: chữ hook đầu video, chữ CTA cuối video, nhạc nền, ảnh bìa.
// Cách dùng:
//   npm run dung -- <ten-mau> --hook "Dòng 1|Dòng 2" --cta "Nhắn tin|nhận mẫu này" [--ten ban-a] [--nhac duong/dan.mp3]
//   Dấu | để xuống dòng, mỗi dòng tối đa ~20 ký tự. Không có --nhac thì lấy file nhạc đầu tiên trong thuong-hieu/nhac/ (nếu có).
// Đầu vào : 5-video/goc/<ten-mau>.mp4  (tạo bằng npm run record -- <ten-mau>)
// Đầu ra  : 5-video/xuat/<ten-mau>-<ten>.mp4  và  .jpg (ảnh bìa)
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const [slug, ...rest] = process.argv.slice(2);
const opt = {};
for (let i = 0; i < rest.length; i += 2) opt[rest[i].replace(/^--/, '')] = rest[i + 1];
if (!slug || !opt.hook || !opt.cta) {
  console.error('Thiếu tham số. Ví dụ: npm run dung -- my-pham-glow --hook "Landing 200k|đẹp thế này?" --cta "Nhắn tin|nhận mẫu"');
  process.exit(1);
}
const src = join(root, '5-video', 'goc', `${slug}.mp4`);
if (!existsSync(src)) { console.error(`Chưa có video thô: ${src} — chạy npm run record -- ${slug} trước.`); process.exit(1); }

let music = opt.nhac ? resolve(opt.nhac) : null;
const musicDir = join(root, 'thuong-hieu', 'nhac');
if (!music && existsSync(musicDir)) {
  const f = readdirSync(musicDir).find(n => /\.(mp3|m4a|wav|aac|ogg)$/i.test(n));
  if (f) music = join(musicDir, f);
}

const outDir = join(root, '5-video', 'xuat');
mkdirSync(outDir, { recursive: true });
const base = join(outDir, `${slug}-${opt.ten || 'fb'}`);

const probe = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src], { encoding: 'utf8' });
const dur = Number(probe.stdout.trim());
if (!dur) { console.error('Không đọc được độ dài video (cần ffprobe).'); process.exit(1); }

// Mỗi dòng chữ là một lớp riêng, canh giữa; chữ ghi vào file tạm để tiếng Việt không lỗi thoát chuỗi.
const MAX_CHARS = 20, SIZE = 72, LINE_H = 118;
const tmp = mkdtempSync(join(tmpdir(), 'dung-video-'));
const font = ['C:/Windows/Fonts/segoeuib.ttf', 'C:/Windows/Fonts/arialbd.ttf'].find(existsSync);
if (!font) { console.error('Không tìm thấy font Segoe UI Bold / Arial Bold.'); process.exit(1); }
const ff = p => p.replace(/\\/g, '/').replace(/:/g, '\\:');
const ctaStart = Math.max(0, dur - 4).toFixed(2);
const layers = [];
const block = (name, raw, top, enable) => {
  raw.split('|').map(s => s.trim()).filter(Boolean).forEach((line, i) => {
    if ([...line].length > MAX_CHARS) console.warn(`CẢNH BÁO: dòng "${line}" dài hơn ${MAX_CHARS} ký tự, có thể tràn mép — tách thêm dấu |`);
    const file = join(tmp, `${name}-${i}.txt`);
    writeFileSync(file, line, 'utf8');
    layers.push(`drawtext=fontfile='${ff(font)}':textfile='${ff(file)}':fontsize=${SIZE}:fontcolor=white:` +
      `box=1:boxcolor=black@0.6:boxborderw=22:x=(w-text_w)/2:y=${top}+${i * LINE_H}:enable='${enable}'`);
  });
};
block('hook', opt.hook, 'h*0.15', 'lt(t,3.5)');
block('cta', opt.cta, 'h*0.66', `gte(t,${ctaStart})`);
const vf = layers.join(',');

const args = ['-y', '-loglevel', 'error', '-i', src];
if (music) args.push('-stream_loop', '-1', '-i', music);
args.push('-vf', vf);
if (music) {
  args.push('-filter_complex', `[1:a]volume=0.35,afade=t=in:d=1,afade=t=out:st=${(dur - 2).toFixed(2)}:d=2[a]`,
    '-map', '0:v', '-map', '[a]', '-c:a', 'aac', '-b:a', '192k', '-shortest');
}
args.push('-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', `${base}.mp4`);

const run = spawnSync('ffmpeg', args, { stdio: 'inherit' });
if (run.status !== 0) { rmSync(tmp, { recursive: true, force: true }); console.error('ffmpeg lỗi.'); process.exit(1); }
spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', '1', '-i', `${base}.mp4`, '-frames:v', '1', '-q:v', '2', `${base}.jpg`]);
rmSync(tmp, { recursive: true, force: true });
console.log(`Xong: ${base}.mp4 (${dur.toFixed(1)}s, ${music ? 'có nhạc: ' + music : 'KHÔNG có nhạc — thêm file vào thuong-hieu/nhac/'})`);
console.log(`Ảnh bìa: ${base}.jpg`);
