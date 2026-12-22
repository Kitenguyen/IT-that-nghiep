// Đọc lời thoại tiếng Việt bằng giọng Hải Đăng (VieNeu-TTS chạy trên máy, miễn phí, dùng thương mại được).
// Cách dùng:
//   npm run giong -- <file-loi.txt> [file-ra.wav]                      đọc liền một mạch
//   npm run giong -- <file-loi.txt> [file-ra.wav] --moc 0,4,9,17,25,32  đọc THEO CẢNH: các đoạn cách nhau 1 dòng trống,
//        đoạn thứ i bắt đầu đúng giây thứ i trong --moc (dùng cho video hậu trường: mốc 0,4,9,17,25,32 với video 38 giây)
//   Thêm --giong "Tên giọng" để đổi giọng (mặc định Hải Đăng).
//   Lời đọc: viết số và ký hiệu thành chữ ("hai trăm nghìn", không viết "200k"). Giọng đọc khoảng 4 chữ/giây.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const TTS_DIR = 'D:/tool/VieNeu-TTS';
const args = process.argv.slice(2);
const take = (flag) => { const i = args.indexOf(flag); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
const voice = take('--giong') || 'Hải Đăng';
const moc = take('--moc');
const [input, output] = args;
if (!input || !existsSync(input)) { console.error('Thiếu file lời đọc. Ví dụ: npm run giong -- 5-video/xuat/loi-t2.txt'); process.exit(1); }
const out = resolve(output || input.replace(/\.[^.\\/]+$/, '') + '.wav');
const py = `${TTS_DIR}/venv/Scripts/python.exe`;
if (!existsSync(py)) { console.error(`Không thấy VieNeu-TTS ở ${TTS_DIR}`); process.exit(1); }

function tts(textFile, wav) {
  const r = spawnSync(py, ['tao_giong.py', '--file', textFile, '--giong', voice, '--ra', wav], {
    cwd: TTS_DIR, encoding: 'utf8', env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
  if (r.status !== 0 || !existsSync(wav)) {
    console.error('Tạo giọng lỗi:\n' + (r.stderr || '').split('\n').filter(l => !/HF_TOKEN|unauthenticated/.test(l)).slice(-15).join('\n'));
    process.exit(1);
  }
}
const dur = f => Number(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }).stdout.trim());

if (!moc) {
  tts(resolve(input), out);
  console.log(`${out} | dài ${dur(out).toFixed(1)}s`);
  process.exit(0);
}

// Đọc theo cảnh
const marks = moc.split(',').map(Number);
const parts = readFileSync(input, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n\s*\r?\n/).map(s => s.trim()).filter(Boolean);
if (parts.length > marks.length) { console.error(`Có ${parts.length} đoạn lời nhưng chỉ ${marks.length} mốc.`); process.exit(1); }
const tmp = mkdtempSync(join(tmpdir(), 'giong-'));
const wavs = [];
parts.forEach((p, i) => {
  const tf = join(tmp, `${i}.txt`), wf = join(tmp, `${i}.wav`);
  writeFileSync(tf, p, 'utf8');
  tts(tf, wf);
  const d = dur(wf), room = (marks[i + 1] ?? Infinity) - marks[i];
  console.log(`Đoạn ${i + 1} (giây ${marks[i]}): dài ${d.toFixed(1)}s${d > room - 0.2 ? `  ⚠ DÀI HƠN CẢNH (${room}s) — rút gọn đoạn này` : ''}`);
  wavs.push(wf);
});
const ffArgs = ['-y', '-loglevel', 'error'];
wavs.forEach(w => ffArgs.push('-i', w));
const graph = wavs.map((_, i) => `[${i}:a]adelay=${Math.round(marks[i] * 1000)}:all=1[a${i}]`).join(';') +
  ';' + wavs.map((_, i) => `[a${i}]`).join('') + `amix=inputs=${wavs.length}:normalize=0:duration=longest[o]`;
ffArgs.push('-filter_complex', graph, '-map', '[o]', out);
const r = spawnSync('ffmpeg', ffArgs, { stdio: 'inherit' });
rmSync(tmp, { recursive: true, force: true });
if (r.status !== 0) { console.error('ffmpeg lỗi khi ghép giọng.'); process.exit(1); }
console.log(`${out} | dài ${dur(out).toFixed(1)}s (${parts.length} đoạn theo cảnh)`);
