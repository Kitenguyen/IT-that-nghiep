// Đọc lời thoại tiếng Việt bằng giọng Hải Đăng (VieNeu-TTS chạy trên máy, miễn phí, dùng thương mại được).
// Cách dùng:  npm run giong -- <file-loi.txt> [file-ra.wav] [--giong "Hải Đăng"]
//   file-loi.txt : lời đọc, UTF-8. Viết số và ký hiệu thành chữ ("hai trăm nghìn", không viết "200k").
//   file-ra.wav  : mặc định cùng tên với file lời, đuôi .wav
// Dùng file .wav này cho:  npm run dung -- <mau> ... --giong <file-ra.wav>
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const TTS_DIR = 'D:/tool/VieNeu-TTS';
const args = process.argv.slice(2);
let voice = 'Hải Đăng';
const gi = args.indexOf('--giong');
if (gi >= 0) { voice = args[gi + 1]; args.splice(gi, 2); }
const [input, output] = args;
if (!input || !existsSync(input)) {
  console.error('Thiếu file lời đọc. Ví dụ: npm run giong -- 5-video/xuat/loi-t2.txt');
  process.exit(1);
}
const out = resolve(output || input.replace(/\.[^.\\/]+$/, '') + '.wav');
const py = `${TTS_DIR}/venv/Scripts/python.exe`;
if (!existsSync(py)) { console.error(`Không thấy VieNeu-TTS ở ${TTS_DIR}`); process.exit(1); }

const r = spawnSync(py, ['tao_giong.py', '--file', resolve(input), '--giong', voice, '--ra', out], {
  cwd: TTS_DIR, encoding: 'utf8', env: { ...process.env, PYTHONIOENCODING: 'utf-8' },
});
if (r.status !== 0 || !existsSync(out)) {
  console.error('Tạo giọng lỗi:\n' + (r.stderr || '').split('\n').filter(l => !/HF_TOKEN|unauthenticated/.test(l)).slice(-15).join('\n'));
  process.exit(1);
}
console.log((r.stdout || '').trim().split('\n').pop());
