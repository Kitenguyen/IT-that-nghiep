# tra-thao-duoc-kho

Ngành: Trà thảo dược dạng khô   Sản phẩm hư cấu: “Trà Bếp Mộc” (6 loại trà khô)   Giá mẫu: giá shop cập nhật

Khách của shop là ai: Người thích pha trà tại nhà, muốn nhìn rõ nguyên liệu và cách pha; người mua quà nhỏ cho gia đình, đồng nghiệp.

Phong cách: màu, font, cảm giác
- Ngọc bích #287A68, xanh nhạt #DCEBE3, đất nung #B76645, màu kem ấm #F7F2E8, mực trà #302D28. Cảm giác như góc bếp gỗ có nắng, mộc mạc và sạch.
- Dùng Google Fonts có hỗ trợ subset tiếng Việt: Be Vietnam Pro cho nội dung, Lora cho tiêu đề. Khai báo `&subset=vietnamese`; dự phòng sans-serif/serif hệ thống.
- Ảnh sản phẩm chân thực, ánh sáng cửa sổ dịu, không logo/chữ trên ảnh; ảnh thao tác pha phải rõ trên màn hình nhỏ.

3 điểm nhấn riêng:
1. Pha trà tương tác với ấm trong suốt, nước đổi màu và hoa/lá nở theo loại đã chọn.
2. Kệ 6 hũ để chọn nhanh và chế độ pha phối hợp 2 loại.
3. Phiếu pha có thông số cụ thể, nút đặt đúng loại; bảng so sánh giúp chọn theo vị và thời điểm uống.

Bố cục BẮT BUỘC đúng thứ tự (các thẻ cấp cao nhất trong body, không lồng): header, 8 section, footer =
0 header · 1 hero “Một nhúm trà, một ấm nước, một phút chậm lại” · 2 “Pha trà ngay trên landing” (điểm nhấn tương tác) · 3 “Sáu hũ trà trên kệ” (chọn loại; thông tin pha từng loại) · 4 “Pha đôi, phối vị” (chọn 2 loại, hiển thị màu hòa trộn và ghi rõ đây là mô phỏng) · 5 “Chọn trà theo lúc trong ngày” (bảng so sánh đủ 6 loại) · 6 “Một ấm trà có gì?” (ảnh nguyên liệu, cách bảo quản; không công dụng chữa bệnh) · 7 đánh giá (mọi nội dung ghi “Nội dung mẫu”) · 8 form/nút đặt trà (giá “giá shop cập nhật”, không tự đặt giá) · 9 footer.

Sáu sản phẩm (chính xác 6 loại; mỗi thẻ và bảng so sánh đều có đủ các trường):

| Tên | Nguyên liệu | Mùi vị | Màu nước | Nhiệt độ và thời gian hãm | Hợp lúc nào trong ngày |
|---|---|---|---|---|---|
| Cúc Vườn | Hoa cúc vàng sấy khô | Thơm dịu, vị thanh nhẹ | Vàng nhạt | 90°C, 4 phút | Buổi chiều hoặc tối sớm |
| Atiso Đồi | Hoa atiso đỏ khô | Chua dịu, thơm quả nhẹ | Đỏ hồng | 95°C, 5 phút | Sau bữa trưa hoặc chiều |
| Lá Vối Bếp Nhà | Lá vối khô | Mùi lá rang, vị chát dịu | Nâu hổ phách | 95°C, 5 phút | Buổi sáng hoặc đầu giờ chiều |
| Gừng Sả Ấm | Gừng lát khô, sả khô | Cay thơm, the nhẹ | Vàng nâu | 95°C, 5 phút | Buổi sáng hoặc ngày mưa |
| Đậu Biếc Mây Lam | Hoa đậu biếc khô | Dịu, hương hoa nhẹ | Xanh lam; thêm lát chanh chuyển tím | 90°C, 3 phút | Buổi chiều |
| Kỷ Tử Táo Đỏ | Kỷ tử khô, táo đỏ khô lát | Ngọt dịu tự nhiên, thơm quả | Vàng hổ phách | 95°C, 6 phút | Buổi tối sớm |

Chỉ mô tả hương vị và cảm giác thư giãn; không gán tác dụng điều trị, phòng bệnh hay thay thế tư vấn y tế. Thời gian/nhiệt độ là hướng dẫn pha mẫu, cho phép shop chỉnh theo sản phẩm thực tế.

Yêu cầu quái của khách (PHẢI có trên trang và chạy được):
2. “PHA TRÀ NGAY TRÊN LANDING”: phần tương tác hoạt động bằng chạm, kéo và nút bấm, không phụ thuộc hover hay rê chuột. Trên điện thoại có thể chạm chọn nhúm trà và giữ nút rót; trên máy tính có thể kéo hoặc bấm.
   - Bước 1: khách chọn một trong sáu hũ thủy tinh trên kệ. Tên trà, nguyên liệu và hướng dẫn pha cập nhật theo lựa chọn.
   - Bước 2: kéo/chạm một nhúm trà khô thả vào ấm thủy tinh; có trạng thái “đã cho trà” và thao tác làm lại.
   - Bước 3: kéo hoặc nhấn giữ ấm siêu tốc để rót; vòi hiện dòng nước, mực nước trong ấm dâng lên. Khi chạm/giữ không tiện, có nút “Rót nước” thay thế. Âm thanh rót có nút bật/tắt, mặc định tắt.
   - Bước 4: bắt đầu đồng hồ hãm đúng thời lượng của loại đang chọn. Đồng hồ chạy theo thời gian thật; có nút “Tua nhanh” để hoàn tất mô phỏng ngay, không khóa người mua vào thời gian chờ. Có nút dừng/làm lại.
   - Bước 5: trong lúc hãm, màu nước chuyển dần đúng màu được mô tả; cánh hoa/lá nở bung; hơi nước nhẹ hiện cùng chữ gợi mùi, ví dụ “hương cúc dịu”. Đậu biếc có nút “Thêm chanh” để chuyển xanh lam sang tím. Không phát mùi thật hoặc mô tả như người dùng có thể ngửi qua thiết bị.
   - Bước 6: khi xong, rót trà ra chén và hiện phiếu pha gồm tên trà, lượng trà (gợi ý mô phỏng: 1 thìa nhỏ/250 ml; ghi rõ shop xác nhận định lượng), nhiệt độ, thời gian. Nút “Đặt mua loại này” chọn đúng sản phẩm và cuộn tới phần đặt hàng.
   - Chế độ “Pha 2 loại”: chọn hai hũ, thả hai nhúm riêng; nước phối màu theo hai màu cơ sở. Hiển thị “màu phối mô phỏng”, không gọi đây là công thức vị đã thử nghiệm. Cả hai tên trà xuất hiện trong phiếu pha và đơn.
   - Bảng so sánh đủ sáu loại, có thể cuộn ngang trên điện thoại; giữ tên cột rõ ràng và có cách đọc bằng trình đọc màn hình.
   - Tôn trọng `prefers-reduced-motion`: thay dòng nước, nở hoa, đổi màu và hơi nước bằng chuyển trạng thái tĩnh/ít chuyển động; không tự phát âm thanh. Có nhãn truy cập cho nút, trạng thái và đồng hồ; thao tác bàn phím dùng được.

Tiêu chí Web tự kiểm “đạt”:
- Đếm đúng 6 loại ở kệ, bảng, bộ chọn đơn và bộ chọn pha đôi; mọi trường trong bảng khớp thông tin sản phẩm ở trên.
- Có thể hoàn tất luồng pha bằng chạm trên màn hình hẹp và bằng bàn phím/chuột trên máy tính; không có bước bắt buộc kéo chính xác.
- Kiểm tra đồng hồ thật, tua nhanh, làm lại, bật/tắt âm thanh (mặc định tắt), chọn chanh cho đậu biếc, phiếu pha và nút mua đúng sản phẩm.
- Chế độ giảm chuyển động không làm mất thông tin hoặc chức năng; âm thanh không tự phát.
- Hiển thị tốt ở viewport 360 px và màn hình desktop; bảng so sánh dùng được trên điện thoại.
- Không có tuyên bố chữa bệnh, đánh giá thật giả, số khách/doanh số bịa hoặc giá bịa; khối đánh giá có chữ “Nội dung mẫu”.

Ảnh cần tạo bằng công cụ tạo ảnh của Codex (ảnh riêng, không lấy ảnh mạng; giao Web tạo/lưu vào thư mục mẫu):
- Sáu ảnh chân thực riêng: hoa cúc khô, atiso đỏ khô, lá vối khô, gừng và sả khô, hoa đậu biếc khô, kỷ tử cùng táo đỏ khô; mỗi ảnh đặt nguyên liệu trong hũ thủy tinh/chén gốm mộc, nền sạch, không chữ/logo.
- Một ảnh ấm thủy tinh và chén trà trên bàn gỗ sáng, thấy rõ nước trà và hơi nước nhẹ; không có nhãn thương hiệu.
- Giữ màu nguyên liệu và màu nước tự nhiên, không dựng công dụng sức khỏe. Tạo ảnh ở tỉ lệ ngang cho hero và tỉ lệ vuông cho sáu sản phẩm; ảnh hero có khoảng trống để đặt tiêu đề.
