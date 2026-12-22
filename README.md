# Phòng Sáng Tạo — "IT thất nghiệp" làm landing page giá rẻ

4 nhân viên AI làm việc theo tuần, bàn giao qua `bang-viec.md`. Chủ chỉ duyệt và đăng.

| Lịch | Nhân viên | Agent | Làm gì | Ra đâu |
|---|---|---|---|---|
| CN 20:00 | Nghiên cứu | Codex | Nghiên cứu thị trường tuần sau | `1-insight/` |
| T2 08:30 | Content | Claude | Lịch đăng 7 ngày, viết bài kể chuyện, đặt 2 mẫu mới | `2-content/tuan/`, `3-web/brief/` |
| T2 10:30 | Nghiên cứu | Codex | Chấm điểm bài, giao việc sửa nếu < 7/10 | `1-insight/` |
| T2 14:00 | Content | Claude | Sửa bài theo đánh giá (bỏ qua nếu không có) | `2-content/` |
| T3 08:30 | Web | Codex | Làm mẫu theo brief, quay video thô (bỏ qua nếu không có) | `3-web/mau/`, `5-video/goc/` |
| T5 08:30 | Video | Antigravity | Giọng Hải Đăng + nhạc + chữ → Reels, đóng gói bài (bỏ qua nếu không có) | `5-video/xuat/`, `6-cho-dang/` |
| Hằng ngày | **Chủ** | — | Duyệt dòng @chu, đăng bài trong `6-cho-dang/`, ghi kết quả vào `1-insight/ket-qua-dang.txt` | Facebook |

Lệnh dùng chung:
- `npm run record -- <mau> [giay]` — quay video cuộn trang
- `npm run giong -- <loi.txt>` — đọc lời bằng giọng Hải Đăng (D:\tool\VieNeu-TTS)
- `npm run dung -- <mau> --hook "..|.." --cta "..|.." [--giong loi.wav]` — dựng Reels
- `npm run gallery` — cập nhật trang danh mục mẫu `index.html`

Nhạc nền: tạo bằng ACE Music (`D:\tool\ACE-Music-Mo.bat`), bỏ file vào `thuong-hieu/nhac/`.

Gọi lẻ một nhân viên trong Orca: mở chat trong dự án này và gõ
`Bạn là nhân viên CONTENT. Đọc AGENTS.md và nhan-vien/content.md, rồi <việc cần làm>.`
