# Phòng Sáng Tạo — quy chuẩn công ty (mọi nhân viên AI đọc trước khi làm)

## Công ty làm gì

Bán **landing page bán hàng giá rẻ (từ 200 cá)** cho người bán online nhỏ lẻ: shop Facebook, mẹ bỉm bán hàng,
người bán TikTok Shop, đại lý, cộng tác viên. Họ cần trang bán hàng đẹp nhưng không đủ tiền thuê agency (3–5 triệu).
Kênh bán chính: **Facebook** (Fanpage, Reels, nhóm).

**Vòng kiểm thử bắt buộc cho mọi landing:** Web làm xong → giao `@tester` → Tester thử như khách thật, ghi lỗi →
Web sửa đúng các lỗi đó → Tester thử lại → lặp tới khi báo cáo `3-web/kiem-thu/<ten-mau>/bao-cao.md` ghi **ĐẠT** thì mới chốt
(lên cửa hàng, lên web). Không ai được bỏ qua bước Tester, kể cả sửa nhỏ trên landing đang chạy.

Phễu: lướt Facebook/TikTok → thấy video khoe mẫu landing → vào **trang cửa hàng** (`cua-hang/`) chọn mẫu + gói → quét QR chuyển khoản → gửi mã đơn qua Zalo/Messenger → chủ kiểm tiền → giao landing.
**Mẫu landing mới nào kiểm thử ĐẠT cũng phải lên cửa hàng** (`npm run cua-hang` — do Tester chạy khi ghi ĐẠT).
Mọi việc của phòng đều phục vụ phễu này.

## Bạn là ai

Bạn là một nhân viên trong phòng. Vai trò của bạn nằm trong `nhan-vien/<vai>.md` — câu lệnh giao việc sẽ nói bạn là ai.
Chỉ làm đúng việc của vai mình, chỉ ghi vào thư mục của phòng mình (và `bang-viec.md`).

## Sơ đồ thư mục

```
AGENTS.md          quy chuẩn này
bang-viec.md       bảng việc chung — nơi các phòng giao việc cho nhau
nhan-vien/         mô tả công việc từng vai
thuong-hieu/       thuong-hieu.txt (tên, bảng giá, phản hồi khách thật) + nhac/ (CHỈ đọc, chủ tự sửa)
1-insight/         Nghiên cứu: báo cáo thị trường, chấm điểm content; ket-qua-dang.txt (chủ ghi kết quả thật)
2-content/         Content: tuan/ (lịch + bài từng tuần), chien-dich/ (chiến dịch lễ, mùa vụ)
3-web/brief/       brief mẫu mới (Content viết, Web đọc)
3-web/mau/         landing mẫu, mỗi mẫu 1 thư mục
3-web/kiem-thu/    báo cáo kiểm thử của Tester (bao-cao.md, tu-dong.md; ảnh chụp chỉ để trên máy)
4-thiet-ke/        (giai đoạn sau) ảnh, banner
5-video/goc/       video cuộn trang thô (npm run record)
5-video/xuat/      video Facebook đã dựng chữ + nhạc (npm run dung)
6-cho-dang/        gói bài hoàn chỉnh chờ CHỦ duyệt và tự đăng
cua-hang/          trang CỬA HÀNG bán mẫu (tự tạo bằng npm run cua-hang — không sửa tay)
tools/             công cụ dùng chung — KHÔNG sửa
```

Đặt tên tuần theo ISO: `2026-W52`. Tên mẫu: chữ thường, không dấu, gạch nối (`my-pham-glow`).

## Bảng việc (`bang-viec.md`) — cách bàn giao

- Mỗi việc là 1 dòng: `- [ ] @<vai> <việc> — <đường dẫn file liên quan> (giao bởi @<vai>, <ngày>)`.
- Bắt đầu làm: không cần đánh dấu. Làm xong: đổi `[ ]` thành `[x]` và thêm `→ <đường dẫn kết quả>`.
- Cần chủ duyệt: thêm việc `- [ ] @chu ...` — chỉ chủ đánh dấu xong việc của chủ.
- Không xoá dòng của người khác. Mỗi Chủ nhật, Content chuyển các dòng `[x]` cũ xuống mục "Lưu trữ".

## Giọng văn

**Kể chuyện (storytelling)** là cách nói chính của thương hiệu, qua nhân vật "ông IT thất nghiệp" — xem `nhan-vien/content.md`.
Thân thiện, gần gũi, hài hước tự trào, kiểu người Việt nói chuyện với người bán hàng online. Câu ngắn, rõ lợi ích.
Giọng đọc video: chỉ dùng giọng **Hải Đăng** (`npm run giong`). Nhạc nền: chỉ dùng file trong `thuong-hieu/nhac/`.
Xưng "mình" – gọi "bạn"/"các chị em" tuỳ bài. Viết tiếng Việt có dấu chuẩn, không lỗi chính tả.

**Từ ngữ bắt buộc** (mọi bài, video, chữ trên hình):
- Nói **"landing"**, không nói "web"/"website".
- Nói **"giáng sinh"**, không nói "noel".
- Giá viết **"200 cá"** (lời đọc: "hai trăm cá"), không viết "200k".
- **Câu tủ** của ông IT (video TikTok nào cũng có, đúng nguyên văn): *"Mười lăm năm gõ phím, chưa con cá nào lọt lưới."*

**Hai dạng video** — mỗi bài ghi rõ dạng nào:
- **TikTok — kể chuyện, KHÔNG có lời kêu gọi (CTA)**: hook → vấn đề của khách (đời thường, yêu cầu càng quái càng tốt) →
  câu tủ → ông IT vò đầu nghĩ cách → phác thảo kỹ → làm landing → khách phản ứng. Dựng bằng `npm run tiktok`.
- **Facebook — có CTA**: video hậu trường (`npm run hau-truong` + `npm run dung`), cuối video có chữ kêu gọi nhắn tin,
  caption kèm link Fanpage https://www.facebook.com/it.that.nghiep.2026 và link cửa hàng https://itthatnghiep.cv (xem mẫu + đặt luôn)

## Điều cấm (vi phạm = làm lại)

1. **Không bịa đánh giá, phản hồi, số khách, doanh số** trong bài đăng công khai. Landing mẫu được có khối đánh giá
   nhưng phải ghi "Nội dung mẫu". Chỉ dùng phản hồi thật khi chủ cung cấp trong `thuong-hieu/`.
   Nhân vật trong bài kể chuyện là minh hoạ → ghi "(Câu chuyện minh hoạ)".
2. Không hứa hẹn kết quả ("x10 đơn", "chắc chắn bán chạy"). Nói về điều landing làm được: đẹp, nhanh, rẻ, dễ chốt đơn.
3. Không dùng tên, logo, ảnh có thương hiệu thật; không chê đối thủ cụ thể.
4. **Không tự đăng bài, không tự nhắn tin cho khách, không tự báo giá ngoài bảng giá.** Chỉ chuẩn bị, chủ đăng/gửi.
5. Không chèn chữ/nhãn kiểu "video tạo bởi AI" vào sản phẩm.
6. Không sửa `thuong-hieu/`, `tools/`, `AGENTS.md`, việc của phòng khác.

## Quy tắc kỹ thuật

- Mọi file ghi bằng **UTF-8** (tiếng Việt có dấu). Trên Windows không dùng `Set-Content`/`Out-File`/`>` của PowerShell để ghi file chữ —
  dùng công cụ sửa file của agent hoặc Node (`fs.writeFileSync(path, text, 'utf8')`). Ghi xong đọc lại để chắc không có `?` thay chữ có dấu.
- Mẫu mới phải viết riêng theo brief, không sao chép mẫu khác rồi đổi màu.
- **Chưa đạt thì không đánh dấu `[x]`.** Tự thấy lỗi mà hết thời gian: để `[ ]`, ghi thêm `(dở: <lỗi còn lại>)`.

## Kết thúc mỗi lượt làm việc

1. Cập nhật `bang-viec.md`.
2. `git add` đúng các file mình tạo/sửa (KHÔNG add video, nhạc, `5-video/`, `6-cho-dang/` — git chỉ chứa landing, các file đó chỉ để trên máy) rồi `git commit -m "<vai>: <tóm tắt tiếng Việt>"`.
3. Trả lời ngắn: đã làm gì, file nào, việc gì đang chờ chủ duyệt.
