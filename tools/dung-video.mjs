// Dựng video Facebook Reels từ video cuộn trang thô: chữ hook đầu video, chữ CTA cuối video, nhạc nền, ảnh bìa.
// Cách dùng:
//   npm run dung -- <ten-mau> --hook "Dòng 1|Dòng 2" --cta "Nhắn tin|nhận mẫu này" [--ten ban-a] [--nhac duong/dan.mp3]
//   Thêm giọng đọc: --giong 5-video/xuat/loi-xxx.wav  (tạo bằng npm run giong -- loi-xxx.txt)
//   Nhạc riêng đoạn mở đầu (lễ, mùa vụ): --nhac-dau thuong-hieu/nhac/le/noel-01.mp3 [--dau-giay 7]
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
  console.error('Thiếu tham số. Ví dụ: npm run dung -- my-pham-glow --hook "Landing 200 cá|đẹp thế này?" --cta "Nhắn tin|nhận mẫu"');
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

// Âm thanh: nhạc nền (lặp cho đủ dài) + giọng đọc. Có giọng thì nhạc nhỏ lại để nghe rõ lời.
const voice = opt.giong ? resolve(opt.giong) : null;
if (voice && !existsSync(voice)) { console.error(`Không thấy file giọng: ${voice}`); process.exit(1); }
if (voice) {
  const vd = Number(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', voice], { encoding: 'utf8' }).stdout.trim());
  if (vd > dur - 0.5) console.warn(`CẢNH BÁO: giọng đọc dài ${vd.toFixed(1)}s, video chỉ ${dur.toFixed(1)}s — lời sẽ bị cắt. Rút gọn lời hoặc quay video dài hơn (npm run record -- ${slug} ${Math.ceil(vd + 2)}).`);
}
const args = ['-y', '-loglevel', 'error', '-i', src];
const graph = [`[0:v]${vf}[v]`];
const mix = [];
let idx = 1;
// --nhac-dau <file> [--dau-giay 7]: nhạc riêng cho đoạn mở đầu (vd nhạc Noel), rồi chuyển mềm sang nhạc thương hiệu.
const intro = opt['nhac-dau'] ? resolve(opt['nhac-dau']) : null;
if (intro && !existsSync(intro)) { console.error(`Không thấy file nhạc đoạn đầu: ${intro}`); process.exit(1); }
const D = Math.min(Number(opt['dau-giay'] || 7), dur);
const D2 = dur.toFixed(2);
if (intro) {
  args.push('-stream_loop', '-1', '-i', intro);
  const fadeAt = Math.max(0, D - 0.5).toFixed(2);
  graph.push(`[${idx}:a]volume=0.35,atrim=0:${(D + 1.5).toFixed(2)},afade=t=in:d=0.5,afade=t=out:st=${fadeAt}:d=2,apad,atrim=0:${D2}[mi]`);
  idx++;
}
if (music && (!intro || D < dur - 1)) {
  // bài nhạc thường tự nhỏ dần ở 3–4 giây cuối → bỏ đoạn đó rồi mới lặp, để cuối video không bị im
  const mp = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=sample_rate:format=duration', '-of', 'json', music], { encoding: 'utf8' });
  let L = 0, sr = 44100; try { const j = JSON.parse(mp.stdout); L = Number(j.format.duration); sr = Number(j.streams[0].sample_rate) || sr; } catch {}
  const keep = L > 16 ? L - 6 : L;
  args.push('-i', music);
  const start = intro ? Math.max(0, D - 0.5) : 0;
  const loop = keep ? `atrim=0:${keep.toFixed(2)},asetpts=N/SR/TB,aloop=loop=-1:size=${Math.round(keep * sr)},` : '';
  graph.push(`[${idx}:a]${loop}volume=0.35,atrim=0:${(dur - start).toFixed(2)},afade=t=in:d=${intro ? 2 : 1}` +
    (start ? `,adelay=${Math.round(start * 1000)}:all=1` : '') + `,apad,atrim=0:${D2},afade=t=out:st=${(dur - 2).toFixed(2)}:d=2[mm]`);
  idx++;
  if (intro) graph.push('[mi][mm]amix=inputs=2:duration=first:normalize=0[m]'); else graph.push('[mm]anull[m]');
  mix.push('[m]');
} else if (intro) { graph.push('[mi]anull[m]'); mix.push('[m]'); }
if (voice) {
  args.push('-i', voice);
  graph.push(`[${idx}:a]adelay=500|500,volume=1.6,apad,atrim=0:${dur.toFixed(2)}[g]`);
  mix.push('[g]'); idx++;
}
// Có cả nhạc và giọng: nhạc tự nhỏ khi có lời (sidechain), hết lời tự to lại.
if (mix.length === 2) graph.push('[g]asplit=2[g1][g2]', '[m][g1]sidechaincompress=threshold=0.02:ratio=12:attack=15:release=500[md]',
  '[md][g2]amix=inputs=2:duration=first:normalize=0[a]');
else if (mix.length === 1) graph.push(`${mix[0]}anull[a]`);
args.push('-filter_complex', graph.join(';'), '-map', '[v]');
if (mix.length) args.push('-map', '[a]', '-c:a', 'aac', '-b:a', '192k', '-ar', '44100', '-ac', '2');
args.push('-t', dur.toFixed(2), '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-profile:v', 'high', '-level', '4.1', '-movflags', '+faststart', `${base}.mp4`);

const run = spawnSync('ffmpeg', args, { stdio: 'inherit' });
if (run.status !== 0) { rmSync(tmp, { recursive: true, force: true }); console.error('ffmpeg lỗi.'); process.exit(1); }
spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', '1', '-i', `${base}.mp4`, '-frames:v', '1', '-q:v', '2', `${base}.jpg`]);
rmSync(tmp, { recursive: true, force: true });
console.log(`Xong: ${base}.mp4 (${dur.toFixed(1)}s, ${music ? 'có nhạc: ' + music : 'KHÔNG có nhạc — thêm file vào thuong-hieu/nhac/'}${voice ? ', có giọng đọc' : ''})`);
console.log(`Ảnh bìa: ${base}.jpg`);
