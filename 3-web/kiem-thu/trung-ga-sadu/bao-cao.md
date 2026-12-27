## Lượt 4 — 2026-12-27 — KẾT LUẬN: CHƯA ĐẠT

Trang: `3-web/mau/trung-ga-sadu/` và https://itthatnghiep.cv/mau/trung-ga-sadu/   Commit đang kiểm tra: `b18af8a`

Đã chạy tự động bản máy và live ở 360, 390, 768, 1280px. Bản máy: 0 lỗi tự động. Live: 2 cảnh báo nặng, 6 vừa, 3 nhẹ; cảnh báo nút trứng là báo nhầm vì trò cần ba lần gõ. Đã mở xem ảnh 360px bản máy và live. Playwright chặn `script.google.com` và trả JSON giả; không gửi đơn vào Sheet.

| # | Mức | Màn | Lỗi | Cách tái hiện | Mong muốn | Ảnh |
|---|---|---|---|---|---|---|
| T1 | NẶNG | live 360, 1280 | Bấm gửi hai lần liên tiếp tạo hai POST giống nhau cho gói 4 hộp. Bản máy chỉ tạo một POST. | Điền form hợp lệ, chọn gói 4 hộp, bấm “Đặt hàng” liên tiếp; đếm request bị chặn. | Khóa submit trong lúc gửi/đã nhận; mỗi xác nhận chỉ gửi một POST. | `anh/manual-live-360.jpg` |
| T2 | VỪA | live 360, 390, 768 | Link header cao 20px; logo cao 34px, khó chạm trên điện thoại. | Mở live ở 360px → thử link “Các gói trứng”, “Giao & bảo quản”, “Câu hỏi”, “Đặt hàng”. | Vùng chạm link và logo tối thiểu 40px. | `anh/dt-360-man-dau.jpg` |
| T3 | NHẸ | live 360, 390, 768 | Một số chữ phụ/nhãn game khoảng 11–12px. | Xem hero, trò trứng và chú thích trên live 360px. | Tăng cỡ chữ phụ để đọc dễ trên điện thoại. | `anh/manual-live-360.jpg` |

Đã chơi trò trứng: gõ đủ ba lần (mở trứng), thử chảo nóng, bật/tắt âm thanh, đặt lại. Cảnh báo tự động nút “Gõ nhẹ lên trứng” không phản hồi là báo nhầm; một lần gõ chỉ làm tăng đếm, đủ ba lần thì `data-state=open`. Đã đổi qua cả ba gói: 1 hộp 119.500đ + ship 30.000đ = 149.500đ; 4 hộp 358.500đ freeship + bột ớt 50g; 8 hộp 717.000đ freeship. Form trống báo đủ ba lỗi dễ hiểu. Payload gói 4 hộp đúng giá, phí ship 0, tổng 358.500đ, COD và quà. Live gửi hai POST cho hai lần bấm; local gửi một. Không thấy tràn ngang ở 360px. Đã mock HTTP 500 cho bản máy và live trong lượt này; đều hiện lỗi nhận đơn, giữ link Zalo 0355532863.

Lỗi lượt 3 về gửi trùng và vùng chạm nhỏ: gửi trùng vẫn còn trên live; vùng chạm vẫn dưới 40px. Bản máy đã chặn gửi trùng.

## Lượt 3 — 2026-12-27 — KẾT LUẬN: CHƯA ĐẠT

Trang: `3-web/mau/trung-ga-sadu/` và https://itthatnghiep.cv/mau/trung-ga-sadu/   Commit đang kiểm tra: `b18af8a`

Đã chạy `npm run kiem-thu -- trung-ga-sadu` và `npm run kiem-thu -- https://itthatnghiep.cv/mau/trung-ga-sadu/` ở 360, 390, 768, 1280px. Cảnh báo tự động “Gõ nhẹ lên trứng” là báo nhầm: đã gõ 3 lần và thấy trạng thái mở. Cảnh báo chữ ảnh “12 quả mỗi hộp” bị cắt cũng là báo nhầm sau khi mở ảnh và xác nhận chữ còn nguyên. Đã tự thử bản máy/live ở 360px và 1280px; tất cả request `script.google.com` bị route chặn và trả JSON giả, không có đơn thật.

| # | Mức | Màn | Lỗi | Cách tái hiện | Mong muốn | Ảnh |
|---|---|---|---|---|---|---|
| T1 | NẶNG | live 360, 1280 | Bản live vẫn gửi 2 POST giống hệt nhau cho một đơn khi bấm nút hai lần liền; bản máy chỉ gửi 1 POST. Lỗi lượt 2 chưa được sửa trên live. | Điền form hợp lệ → chọn 4 hộp → bấm “Đặt hàng” liên tiếp; đếm POST đã bị chặn và so hai body. | Khóa submit khi đang gửi và sau khi đã nhận thành công; mỗi đơn chỉ tạo 1 POST. | `anh/manual-web-360-order.jpg` |
| T2 | VỪA | live 360, 390 | Link điều hướng header cao 20px; logo cao 34px; vùng chạm khó dùng. Bản máy đã được chỉnh. | Mở bản live ở 360px → thử các link “Các gói trứng”, “Giao & bảo quản”, “Câu hỏi”, “Đặt hàng”. | Tăng vùng chạm link lên ít nhất 40px, giữ header gọn và dễ bấm. | `anh/dt-360-man-dau.jpg` |
| T3 | NHẸ | live 360, 390, 768 | Chữ phụ ở mô tả, nhãn trò trứng, đơn vị giá và nút Zalo còn khoảng 12px. | Mở ảnh chụp live 360px; đọc phần hero, trò trứng và giá. | Tăng cỡ chữ phụ để đọc dễ hơn trên điện thoại. | `anh/manual-web-360-order.jpg` |

Đã chơi hết trò đập trứng trên cả hai kích thước: gõ đủ ba lần, chạm lòng đỏ, thử chảo, bật/tắt âm thanh, đặt lại và kéo thanh so sánh. Trò phản hồi đúng; hai cảnh báo tự động về nút trứng và chữ ảnh được xác nhận là báo nhầm. Đã chọn cả 3 gói: 1 hộp 119.500đ + ship 30.000đ = 149.500đ; 4 hộp 358.500đ freeship, tặng bột ớt SADU 50g; 8 hộp 717.000đ freeship. Bản máy và live hiển thị đúng tổng. Form trống báo lỗi từng trường; body JSON mock của gói 4 có `price: 358500`, `shippingFee: 0`, `grandTotal: 358500`, COD và quà trong ghi chú. Mock mạng lỗi hiện thông báo và giữ đường Zalo 0355532863. Không thấy lỗi JS hay tràn ngang khi xem ảnh.

Lỗi lượt 2 về gửi trùng đã thử lại: bản máy sửa xong, live còn gửi trùng. Vùng chạm và chữ phụ nhỏ vẫn còn trên live. Vì T1 NẶNG và T2 VỪA còn tồn tại nên chưa đạt.

## Lượt 2 — 2026-12-27 — KẾT LUẬN: CHƯA ĐẠT

Trang: `3-web/mau/trung-ga-sadu/` và https://itthatnghiep.cv/mau/trung-ga-sadu/   Commit bản máy: `7033b29`

Đã chạy `npm run kiem-thu -- trung-ga-sadu` và `npm run kiem-thu -- https://itthatnghiep.cv/mau/trung-ga-sadu/` (360, 390, 768, 1280px). Đã tự thử bản máy và bản đang chạy ở 360px, 1280px. Mọi request tới `script.google.com` bị chặn bằng route Playwright và chỉ nhận phản hồi giả; không có đơn thật.

| # | Mức | Màn | Lỗi | Cách tái hiện | Mong muốn | Ảnh |
|---|---|---|---|---|---|---|
| T1 | NẶNG | web 360, 1280 | Bấm gửi liên tiếp tạo 2 POST giống nhau trên bản đang chạy. Bản máy chỉ gửi 1 POST trong cùng thao tác. | Bản web → nhập thông tin hợp lệ → chọn gói 4 hộp → bấm “Đặt hàng” hai lần liền khi nút hoạt động lại → route chặn ghi 2 body giống nhau. | Chặn submit lần hai sau khi đã gửi/đang gửi; một xác nhận chỉ tạo một đơn. | `anh/manual-web-360-order.jpg` |
| T2 | VỪA | web 360, 390 | Header có link cao 20px; logo cao 34px. Khó bấm chính xác trên điện thoại. Bản máy đã sửa vùng chạm. | Mở bản đang chạy ở 360px → thử link “Các gói trứng”, “Giao & bảo quản”, “Câu hỏi”, “Đặt hàng”. | Link cao ít nhất 40px, logo có vùng chạm thoải mái. | `anh/dt-360-man-dau.jpg` |
| T3 | NHẸ | web 360, 390 | Chữ phụ như nhãn trò trứng, đơn vị giá và ghi chú còn khoảng 11–12px. | Xem hero, trò đập trứng và chú thích trên bản đang chạy ở 360px. | Tăng cỡ nhãn/chú thích để đọc dễ hơn. | `anh/manual-web-360-order.jpg` |

Đã chơi trò đập trứng từ đầu tới cuối ở 360px và 1280px: gõ đủ 3 lần, xác nhận trứng mở, chạm lòng đỏ, thử chảo, bật/tắt âm thanh, làm lại; thanh so sánh đổi được. Cảnh báo tự động “nút trứng không phản hồi” là báo nhầm do chỉ thử một lần trong khi trò cần ba lần. Nhãn “Ảnh minh hoạ 12 quả mỗi hộp” hiển thị đầy đủ khi mở ảnh; cảnh báo cắt chữ là báo nhầm.

Đã chọn lần lượt cả 3 gói ở bản máy và bản web. Tổng tóm tắt/sticky khớp brief: 1 hộp 119.500đ + ship 30.000đ = 149.500đ; 4 hộp 358.500đ freeship và tặng bột ớt 50g; 8 hộp 717.000đ freeship. Body JSON gói 4 bị chặn có `price:358500`, `shippingFee:0`, `grandTotal:358500`, COD và quà trong ghi chú. Form trống báo lỗi rõ ngay dưới trường; mock mạng 500 báo lỗi và còn link Zalo 0355532863. Không có lỗi JS.

Đã xem ảnh chụp 360px bản máy và web; không thấy tràn ngang. Lỗi gửi trùng lượt 1: **đã sửa trên bản máy, chưa sửa trên bản đang chạy**. Bản đang chạy còn lỗi T1/T2 nên chưa đạt.

## Lượt 1 — 2026-12-27 — KẾT LUẬN: CHƯA ĐẠT

Trang: `3-web/mau/trung-ga-sadu/` và https://itthatnghiep.cv/mau/trung-ga-sadu/   Commit đang kiểm tra: `169cf0d`

Đã chạy `npm run kiem-thu -- trung-ga-sadu` và `npm run kiem-thu -- https://itthatnghiep.cv/mau/trung-ga-sadu/`. Đã tự thử trên 360px và 1280px ở bản máy và bản đang chạy; request tới Google Apps Script được chặn, chỉ trả kết quả giả.

| # | Mức | Màn | Lỗi | Cách tái hiện | Mong muốn | Ảnh |
|---|---|---|---|---|---|---|
| T1 | NẶNG | 360, 1280 | Bấm nút gửi liên tiếp có thể tạo hai POST giống nhau. Thử với mock phản hồi thành công nhanh, `sent` ghi nhận 2 request cùng đơn/gói 4 hộp. Form bật lại nút ngay sau khi nhận response nên khách có thể tạo đơn trùng. Tái hiện trên bản máy và bản web. | Điền form hợp lệ, chọn gói 4 hộp → bấm “Đặt hàng” rồi bấm lại ngay khi nút hoạt động → quan sát request bị chặn. | Mỗi lần xác nhận chỉ gửi một đơn; chặn submit lặp bằng trạng thái đang gửi/đã gửi. | `anh/manual-local-360-order.jpg` |
| T2 | VỪA | 360, 390 | Một số vùng chạm điều hướng nhỏ: logo cao 34px; các link “Các gói trứng”, “Giao & bảo quản”, “Câu hỏi”, “Đặt hàng” cao 20px. Khó chạm chính xác trên điện thoại. | Mở trang ở 360px → thử chạm các liên kết ở header. | Vùng chạm tối thiểu 40px, không làm chật header. | `anh/dt-360-man-dau.jpg` |
| T3 | NHẸ | 360, 390, 768 | Một số chữ phụ dưới 13px (nhãn trạng thái trứng, mô tả phụ, đơn vị giá và nhãn nút). | Đọc phần hero, trò đập trứng và chú thích ở 360px. | Tăng cỡ chữ phụ để đọc dễ hơn trên điện thoại. | `anh/manual-local-360-order.jpg` |

Đã chơi trọn trò đập trứng trên 360px và 1280px: ba lần gõ, vỏ tách, chạm lòng đỏ, thử chảo nóng, âm thanh bật/tắt, làm lại; thanh so sánh đổi được bằng điều khiển range. Các nút phản hồi. Báo cáo tự động nói nút trứng không phản hồi: **báo nhầm**, vì nó chỉ bấm một lần rồi đánh giá, trong khi tương tác yêu cầu ba lần; đã bấm đủ ba lần và xác nhận trạng thái tách. Cảnh báo “Ảnh minh hoạ 12 quả mỗi hộp” bị cắt cũng là **báo nhầm** sau khi mở ảnh: nhãn hiện đầy đủ trong ảnh hero.

Đã chọn lần lượt cả ba gói. Tóm tắt và sticky khớp brief: 1 hộp 119.500đ + ship 30.000đ = 149.500đ; 4 hộp 358.500đ freeship, tặng bột ớt 50g; 8 hộp 717.000đ freeship. Form thiếu trường hiện lỗi ngay dưới ô. Payload mock của gói 4 có `price:358500`, `shippingFee:0`, `grandTotal:358500`, COD và quà trong ghi chú. Khi mock mạng trả 500, trang báo lỗi mạng và giữ nút gửi đơn qua Zalo 0355532863. Không có đơn thật gửi vào Sheet.

Lỗi lượt trước đã sửa: không có.
## Lượt 5 — 2026-12-27 — KẾT LUẬN: ĐẠT

Trang: `3-web/mau/trung-ga-sadu/` (chỉ kiểm bản local)   Commit đang kiểm: `fcecbcf`

Đã chạy `npm run kiem-thu -- trung-ga-sadu`: 0 lỗi nặng, 0 vừa, 0 nhẹ trên 360, 390, 768, 1280px. Đã tự thử bản local ở 360px và 1280px; route chặn mọi request tới Google Apps Script/POST và trả JSON giả, không gửi đơn thật.

| # | Mức | Màn | Lỗi | Cách tái hiện | Mong muốn | Ảnh |
|---|---|---|---|---|---|---|
| — | — | — | Không phát hiện lỗi cần sửa trên bản local lượt này. | — | — | `anh/luot5-360.jpg` |

Đã mở xem ảnh 360px bản local; không thấy tràn ngang, các khối chính và vùng đặt hàng nằm trong khung. Đã chơi trọn trò: gõ 3 lần để mở trứng, chạm lòng đỏ thấy phản hồi nảy, thử chảo và trở lại chén, bật/tắt âm thanh, kéo thanh so sánh, bắt đầu lại rồi chơi lại. Các điều khiển phản hồi trên cả 360px và 1280px.

Đã đổi đủ gói: 1 hộp 119.500đ + ship 30.000đ = 149.500đ; 4 hộp 358.500đ freeship, tặng bột ớt 50g; 8 hộp 717.000đ freeship. Body JSON mock gói 4 có đúng SKU, giá, số lượng, quà trong ghi chú, ship 0, COD và tổng 358.500đ. Bấm gửi hai lần liên tiếp chỉ tạo 1 request mock và hiện xác nhận. HTTP 500 hiện thông báo chưa nhận được đơn và vẫn có CTA Zalo 0355532863. Không có lỗi JS.

Lỗi lượt 4 trên bản máy (submit trùng, vùng chạm nhỏ, chữ phụ nhỏ) đã thử lại trên local: không tái hiện; tự động báo 0 lỗi. Lỗi chỉ còn trên bản đang chạy không được kiểm trong lượt này theo phạm vi giao việc.\n