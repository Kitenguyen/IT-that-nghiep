## Lượt 1 — 2026-12-27 — KẾT LUẬN: CHƯA ĐẠT

Trang: `3-web/mau/tra-thao-duoc-kho/` và https://itthatnghiep.cv/mau/tra-thao-duoc-kho/   Commit đang kiểm tra: `169cf0d`

Đã chạy `npm run kiem-thu -- tra-thao-duoc-kho` và `npm run kiem-thu -- https://itthatnghiep.cv/mau/tra-thao-duoc-kho/`. Đã tự thử trên 360px và 1280px ở bản máy và bản đang chạy; request tới Google Apps Script được chặn, chỉ trả kết quả giả.

| # | Mức | Màn | Lỗi | Cách tái hiện | Mong muốn | Ảnh |
|---|---|---|---|---|---|---|
| T1 | NẶNG | 360, 1280 | Nút đầu trang “Đặt trà” không đưa khách tới giỏ/form. Link trỏ `#dat-tra`, nhưng phần tử đích bị `display:none`; khu đặt hàng đang dùng là `#ux-dat-hang`. | Mở trang → bấm “Đặt trà” ở header → trang không tới phần đặt mua. Đã kiểm tra trên bản máy và bản web. | Nút cuộn tới khu đặt hàng đang hiển thị và có thể đặt trà. | `anh/pc-1280-man-dau.jpg` |
| T2 | VỪA | 360, 390, 768 | Các liên kết điều hướng “Sáu loại trà”, “Cách pha”, “Đặt trà” cao 18px; “Đặt trà” rộng 39px trên 360px. Khó chạm chính xác với người lớn tuổi. | Mở ở 360px → thử chạm các liên kết điều hướng trên header. | Vùng chạm cao tối thiểu 40px, giữ chữ dễ đọc. | `anh/dt-360-man-dau.jpg` |
| T3 | NHẸ | 360, 390 | Một số nhãn lựa chọn trà 9px, chú thích/phiếu pha 11px. | Mở khu pha trà và đọc nhãn dưới từng lựa chọn/phiếu pha. | Tăng cỡ chữ phụ để đọc thoải mái trên điện thoại. | `anh/dt-360-ca-trang.jpg` |

Đã đối chiếu đủ 6 loại, cả 500g và 1kg: giá các loại có giá khớp brief; Tía tô hiện “Giá vui lòng hỏi shop”. Bấm Tía tô mở thông báo “Bạn vui lòng gọi Zalo để hỏi giá loại này.” (không bị im lặng); nên cân nhắc gắn đường liên hệ trực tiếp ngay tại nút. Đã chơi luồng pha từ chọn trà → thêm trà → rót nước → hãm → tua nhanh → rót chén; phiếu pha hiện đúng loại và cách pha mô phỏng.

Đã thử giỏ nhiều mặt hàng và tăng số lượng. Ví dụ Cà gai leo 1kg × 1 + Xạ đen 1kg × 2 cho tạm tính 900.000đ; body JSON bị chặn có đúng hai dòng hàng, đơn giá, số lượng, `lineTotal`, `subtotal` và `grandTotal` 900000, COD mặc định. Form thiếu/sai báo lỗi. Khi mock mạng trả 500, trang báo chưa nhận được đơn và vẫn có nút gửi qua Zalo 0355532863. Không có đơn thật gửi vào Sheet.

Kết quả tự động đánh dấu “Thêm vào đơn” của Tía tô là không phản hồi: **báo nhầm về chức năng**, vì thao tác mở alert yêu cầu liên hệ Zalo; nút vẫn cần CTA rõ hơn. Không ghi lỗi JS. Không thấy tràn ngang ở 360px.

Lỗi lượt trước đã sửa: không có.
