// Kiểm tra bảng việc còn việc chưa xong cho một vai (dùng làm "precheck" của lịch tự chạy: không có việc thì bỏ qua lượt, đỡ tốn hạn mức).
// Cách dùng: node tools/co-viec.mjs <vai> [tu-khoa]    → thoát 0 nếu có việc "- [ ] @<vai> <tu-khoa>...", ngược lại thoát 1
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const [vai, tu = ''] = process.argv.slice(2);
const text = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'bang-viec.md'), 'utf8');
const open = text.split('## Lưu trữ')[0].split('\n').filter(l => l.startsWith(`- [ ] @${vai} ${tu}`));
console.log(`${open.length} việc mở cho @${vai}${tu ? ' (' + tu + ')' : ''}`);
process.exit(open.length ? 0 : 1);