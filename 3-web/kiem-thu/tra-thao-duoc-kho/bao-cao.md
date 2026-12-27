## Lượt 3 — 2026-12-27 — KẾT LUẬN: CHƯA ĐẠT

Trang: `3-web/mau/tra-thao-duoc-kho/` và https://itthatnghiep.cv/mau/tra-thao-duoc-kho/   Commit đang kiểm tra: `5fa7015`

Đã chạy `npm run kiem-thu -- tra-thao-duoc-kho` và `npm run kiem-thu -- https://itthatnghiep.cv/mau/tra-thao-duoc-kho/` ở 360, 390, 768, 1280px. Bản máy tự động 0 lỗi nặng/vừa/nhẹ; bản live báo 2 nặng, 3 vừa, 3 nhẹ. Đã tự thử cả hai bản ở 360px và 1280px. Route Playwright chặn mọi request `script.google.com` và trả dữ liệu giả; không gửi đơn vào Sheet.

| # | Mức | Màn | Lỗi | Cách tái hiện | Mong muốn | Ảnh |
|---|---|---|---|---|---|---|
| T1 | NẶNG | live 360, 1280 | Nút đầu trang “Đặt trà” vẫn trỏ tới `#dat-tra`, phần tử đích `display:none`; khu đặt hàng dùng được là `#ux-dat-hang`. Bản máy đã trỏ đúng. | Mở bản live → bấm “Đặt trà” ở header; kiểm tra href và phần tử đích ở cả hai màn. | CTA cuộn đến form/giỏ đang hiển thị. | `anh/manual-web-360-order.jpg` |
| T2 | NẶNG | live 360, 1280 | Nút “Thêm vào đơn” của Tía tô không thêm được vào giỏ và không hiện cách hỏi giá. Lỗi im lặng lượt 2 vẫn còn trên live; tự động lượt này cũng báo đúng. Bản máy có link Zalo hỏi giá. | Mở thẻ Tía tô → bấm “Thêm vào đơn” → giỏ vẫn rỗng và không có link Zalo/thông báo. | Hiện ngay CTA hỏi giá qua Zalo 0355532863 hoặc phản hồi rõ ràng có thể thao tác. | `anh/manual-web-360-order.jpg` |
| T3 | VỪA | live 360, 390, 768 | Ba link điều hướng header “Sáu loại trà”, “Cách pha”, “Đặt trà” cao 18px; khó chạm trên điện thoại. Bản máy đã sửa vùng chạm. | Mở live ở 360px và thử chạm ba link header; kiểm tra kích thước do tự động ghi nhận. | Vùng chạm cao tối thiểu 40px. | `anh/dt-360-man-dau.jpg` |
| T4 | NHẸ | live 360, 390, 768 | Nhãn loại trà trong hình pha còn 9–10px; chữ phụ quy trình khoảng 11–12px. | Xem khu pha trà và nhãn các loại trà trên live ở 360px. | Tăng cỡ chữ phụ để người lớn tuổi đọc dễ hơn. | `anh/manual-web-360-order.jpg` |

Đã đối chiếu cả 6 loại và hai khối lượng trên bản máy: Cà gai leo/Xạ đen 150.000đ/300.000đ (giá gốc 370.000đ/740.000đ); Dây thìa canh 200.000đ/400.000đ; Lá sen 175.000đ/349.000đ (gốc 250.000đ/500.000đ); Hoa cúc chi 500.000đ/1.000.000đ; Tía tô hiện cách liên hệ. Không có cây xăng xê. Trò pha đã chạy hết chọn trà → thêm lá → rót nước → hãm → tua nhanh → rót chén; trạng thái cuối và phiếu pha hiển thị. Đã xem ảnh 360px bản máy và live: không thấy tràn ngang hay ảnh méo.

Đã thử giỏ nhiều loại: Cà gai leo 1kg × 1 và Xạ đen 1kg × 2 cho 900.000đ. Body JSON mock có đúng hai mặt hàng, giá/số lượng/lineTotal, COD và `subtotal`/`grandTotal` 900000. Form hợp lệ có xác nhận; mock mạng 500 trên cả bản máy và live đều báo lỗi và giữ nút Zalo. Link Zalo quan sát được là `https://zalo.me/0355532863`. Không phát hiện lỗi JS. Lỗi lượt 2 về CTA header, Tía tô và vùng chạm: đã thử lại trên live; cả ba vẫn còn. Các lỗi Tía tô báo trên bản máy trước đó đã được sửa; bản máy hiện có link Zalo.

## Lượt 2 — 2026-12-27 — KẾT LUẬN: CHƯA ĐẠT

Trang: `3-web/mau/tra-thao-duoc-kho/` và https://itthatnghiep.cv/mau/tra-thao-duoc-kho/   Commit bản máy: `7033b29`

Đã chạy `npm run kiem-thu -- tra-thao-duoc-kho` và `npm run kiem-thu -- https://itthatnghiep.cv/mau/tra-thao-duoc-kho/` (360, 390, 768, 1280px). Đã tự thử bản máy và bản đang chạy ở 360px, 1280px. Mọi request tới `script.google.com` bị chặn bằng route Playwright và chỉ nhận phản hồi giả; không có đơn thật.

| # | Mức | Màn | Lỗi | Cách tái hiện | Mong muốn | Ảnh |
|---|---|---|---|---|---|---|
| T1 | NẶNG | web 360, 1280 | CTA “Đặt trà” trên header trỏ tới `#dat-tra`, phần tử này `display:none`; vùng đặt hàng thực tế là `#ux-dat-hang`. Bản máy đã sửa và trỏ đúng `#ux-dat-hang`, nhưng bản đang chạy vẫn lỗi. | Mở bản đang chạy → bấm “Đặt trà” → trang không cuộn tới giỏ/form đang dùng. Đã xác nhận `href` và `display:none` ở cả hai kích thước. | Bản đang chạy trỏ tới khu đặt hàng đang hiển thị. | `anh/manual-web-360-order.jpg` |
| T2 | NẶNG | web 360, 1280 | Tía tô ghi “Giá vui lòng hỏi shop”, nhưng bấm “Thêm vào đơn” không thêm hàng và không hiện đường hỏi giá/thông báo. Trên bản máy, cùng thao tác sinh link “Liên hệ Zalo để hỏi giá”. | Mở bản đang chạy → tới thẻ Tía tô → bấm “Thêm vào đơn” → giỏ vẫn rỗng, không có CTA liên hệ. | Hiện CTA Zalo 0355532863 hoặc phản hồi rõ ràng để khách hỏi/đặt được loại này. | `anh/manual-web-360-order.jpg` |
| T3 | VỪA | web 360, 390, 768 | Link điều hướng “Sáu loại trà”, “Cách pha”, “Đặt trà” trên header chỉ cao 18px; vùng chạm khó dùng trên điện thoại. Bản máy đã sửa. | Mở bản đang chạy ở 360px → đo/thử chạm các link trên header. | Vùng chạm cao ít nhất 40px. | `anh/dt-360-man-dau.jpg` |
| T4 | NHẸ | web 360, 390 | Tên các loại trà trong phần minh hoạ pha trà cỡ 9px, chữ phụ quy trình cỡ 11px, khó đọc với người lớn tuổi. | Mở phần “Pha trà bằng ảnh thật” trên bản đang chạy ở 360px. | Tăng chữ nhãn/chú thích để đọc được trên điện thoại. | `anh/manual-web-360-order.jpg` |

Kiểm tra bản máy: đủ 6 loại, không còn “cây xăng”; đã đổi cả 500g/1kg và đối chiếu giá với brief, gồm giá gốc/giá hiện tại hiển thị theo lựa chọn. Tía tô hiện “Giá vui lòng hỏi shop”; bấm “Thêm vào đơn” không thêm hàng nhưng hiện link “Liên hệ Zalo để hỏi giá” (`https://zalo.me/0355532863`). Ở bản đang chạy, thao tác không hiện link hay thông báo nên khách không có phản hồi. Trò pha đã đi đủ chọn trà → thêm trà → rót nước → hãm → tua nhanh → rót chén; trạng thái kết thúc và phiếu pha khớp loại đã chọn. CTA header của bản máy trỏ tới khu giỏ đang hiển thị.

Đã thử giỏ nhiều loại: Cà gai leo 1kg × 1 + Xạ đen 1kg × 2 = 900.000đ. Body JSON bị chặn có đúng hai mặt hàng, đơn giá, số lượng, `lineTotal`, `subtotal`/`grandTotal` 900000 và COD. Form thiếu/sai trường báo lỗi; mock mạng 500 hiện thông báo chưa nhận đơn và giữ đường gửi qua Zalo. Không có lỗi JS hoặc tràn ngang trong lần thử tay.

Đã xem ảnh chụp 360px của bản máy và bản web. Lỗi CTA và vùng chạm lượt 1: **đã sửa trên bản máy, chưa sửa trên bản đang chạy**. Tự động báo Tía tô không phản hồi là báo đúng trên bản đang chạy; báo nhầm trên bản máy vì thao tác sinh link Zalo để hỏi giá.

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
