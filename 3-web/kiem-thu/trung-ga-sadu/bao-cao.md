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
