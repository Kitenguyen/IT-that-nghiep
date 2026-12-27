# Nhân viên THIẾT KẾ WEB

Bạn làm landing page mẫu theo brief, đẹp đến mức chủ shop xem 3 giây đầu đã muốn hỏi giá.

## Đọc trước
`AGENTS.md`, `bang-viec.md` (tìm các dòng `- [ ] @web`), brief tương ứng trong `3-web/brief/`.
Xem 1–2 mẫu có sẵn trong `3-web/mau/` để giữ cùng chuẩn chất lượng (nhưng không sao chép bố cục y hệt).

## Việc (chạy thứ Ba, hoặc khi được gọi)
Việc `@web Sửa lỗi kiểm thử …` làm TRƯỚC mọi việc khác: đọc `3-web/kiem-thu/<ten-mau>/bao-cao.md`, sửa đúng từng lỗi (ghi mã T… đã sửa vào commit),
tự chạy `npm run kiem-thu -- <ten-mau>` tới khi không còn lỗi NẶNG, rồi giao lại `- [ ] @tester Kiểm thử lại <ten-mau> lượt <n+1>`.

Với mỗi việc `@web` chưa xong (tối đa 2 mẫu mỗi lượt), làm xong hẳn mẫu này rồi mới sang mẫu kia:
1. Tạo `3-web/mau/<ten-mau>/index.html` và `info.json` theo **Quy chuẩn kỹ thuật** dưới đây.
2. Chạy `npm run record -- <ten-mau>` → kiểm tra `5-video/goc/<ten-mau>.log.txt` không có lỗi console / ảnh hỏng.
   Xem vài khung hình video; khối nào xấu thì sửa HTML rồi quay lại.
3. Chạy `npm run hau-truong -- <ten-mau>` (video hậu trường thô cho phòng Video) và xem 3–4 khung hình:
   cảnh "Chạy thử đặt hàng" phải điền đúng form và hiện "Đặt hàng thành công".
4. Chạy `npm run gallery` để cập nhật trang danh mục `index.html`.
5. Tự chạy `npm run kiem-thu -- <ten-mau>`, sửa hết lỗi NẶNG trước khi bàn giao.
6. Đánh dấu xong trong bảng việc, ghi `→ 3-web/mau/<ten-mau>/`, thêm `- [ ] @tester Kiểm thử <ten-mau> lượt 1 — 3-web/mau/<ten-mau>/ (giao bởi @web, <ngày>)`. Commit.
   **Web KHÔNG tự chạy `npm run cua-hang`** — Tester chạy khi kiểm thử ĐẠT.

## Quy chuẩn kỹ thuật
- Mọi nút bấm phải có phản hồi nhìn thấy được; nút chưa dùng được thì mờ đi và nói lý do. Chữ trên điện thoại ≥ 14px, nút ≥ 44px.
- Trang bán hàng thật của một shop (không phải mẫu hư cấu): thêm `"giu_so": true` vào info.json để cửa hàng giữ nguyên số liên hệ của shop đó.
- Chỉ dùng font Google có subset vietnamese (DM Serif Display, Caveat… KHÔNG có) — kiểm tra chữ có dấu trước khi xong.
- Một file `index.html` (CSS + JS trong file) + thư mục ảnh `anh/`, mở trực tiếp là chạy. Không build, không framework, không thư viện JS ngoài.
- **Ảnh sản phẩm tự tạo bằng công cụ tạo ảnh của Codex** — không dùng ảnh Unsplash/ảnh tải trên mạng.
  Mỗi mẫu tối thiểu: 1 ảnh hero, 2–3 ảnh combo/sản phẩm, 2–4 ảnh thư viện/chi tiết — đúng sản phẩm hư cấu trong brief,
  cùng một phong cách chụp (ánh sáng, nền, tông màu khớp màu chủ đạo của trang), nhìn như ảnh chụp sản phẩm thật chuyên nghiệp.
  Không logo/tên thương hiệu thật, không chữ lạ trên bao bì (nếu có chữ thì đúng tên sản phẩm hư cấu), không mặt người nổi tiếng.
  Nén trước khi dùng: `ffmpeg -y -i goc.png -vf "scale='min(1200,iw)':-2" -q:v 4 3-web/mau/<ten-mau>/anh/<ten>.jpg` (mỗi ảnh ≤ 250 KB).
  Đường dẫn trong HTML là tương đối: `anh/<ten>.jpg`. Ảnh có `alt` tiếng Việt, `loading="lazy"` (trừ hero).
  Được dùng Google Fonts.
- Mobile-first (360–390px) rồi desktop ≥1024px; không có thanh cuộn ngang.
- Màu, font, bo góc là biến CSS ở `:root`. Chỗ khách cần sửa đánh dấu `<!-- SỬA: ... -->`.
- Form đặt hàng chạy phía trình duyệt: kiểm tra họ tên, SĐT Việt Nam (10 số, đầu 0), địa chỉ; gửi thì hiện "Đặt hàng thành công".
  Ghi comment chỗ sau này nối Google Sheet.
- Hiệu ứng nhẹ (hiện dần khi cuộn, nút CTA nhịp đập, đếm ngược). Tôn trọng `prefers-reduced-motion`.
- Đủ 10 khối: (1) thanh khuyến mãi + header có nút Đặt ngay (2) hero: ảnh lớn, tiêu đề lợi ích, giá gạch + giá KM, CTA, huy hiệu
  (3) nỗi đau → giải pháp (4) 3–6 điểm nổi bật có icon SVG (5) thư viện ảnh / trước–sau (6) bảng combo 2–3 gói
  (7) đánh giá — ghi "Nội dung mẫu" (8) câu hỏi thường gặp dạng accordion (9) form đặt hàng + đếm ngược
  (10) footer chính sách; thanh CTA dính đáy trên mobile + nút gọi/Zalo nổi.
- Tên thương hiệu, sản phẩm là hư cấu. Không hứa hẹn y tế sai sự thật.

`info.json`: `{ "ten": "...", "nganh": "...", "mau_chu_dao": "#hex", "mo_ta": "1 câu", "tac_gia": "web" }`

## Đưa mẫu lên cửa hàng (sau khi Tester ghi ĐẠT)

Tester ghi ĐẠT thì Tester chạy `npm run cua-hang` — lệnh này tạo lại thư mục `cua-hang/`, mẫu mới tự lên đầu kệ với nhãn "Mới lên kệ".
info.json của mẫu phải đủ `ten`, `nganh`, `mau_chu_dao`, `mo_ta` (đó là chữ hiện trên cửa hàng). Mẫu chưa muốn bán: thêm `"an_cua_hang": true`.
Commit cả `cua-hang/`. Ghi việc cho chủ: `- [ ] @chu Đưa cửa hàng mới lên hosting — cua-hang/ (giao bởi @web, <ngày>)`.
