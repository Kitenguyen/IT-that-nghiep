# Kiểm thử tự động — trung-ga-sadu

Trang: file:///D:/tool/skill/phong-sang-tao/3-web/mau/trung-ga-sadu/index.html
Lúc: 17:41:42 27/12/2026
Cỡ màn: dt-360, dt-390, tablet-768, pc-1280 · bấm thử từng nút ở dt-390, pc-1280

**Tổng: 2 nặng · 0 vừa · 3 nhẹ** → CHƯA ĐẠT

## Lỗi

1. **[NẶNG] Nút bấm không phản hồi** (dt-390) — "Gõ nhẹ lên trứng, 0 trên 3 lần" (button#eggButton)
2. **[NẶNG] Nút bấm không phản hồi** (pc-1280) — "Gõ nhẹ lên trứng, 0 trên 3 lần" (button#eggButton)
3. **[NHẸ] Chữ quá nhỏ (< 13px)** (dt-360) — "Lòng đỏ đỏ cam, bữa nhà thêm ngon mắt." (p) 12.32px; "Trả tiền khi nhận" (span) 12px; "Zalo" (a.ux-zalo) 12.32px
4. **[NHẸ] Chữ quá nhỏ (< 13px)** (dt-390) — "Lòng đỏ đỏ cam, bữa nhà thêm ngon mắt." (p) 12.32px; "Trả tiền khi nhận" (span) 12px; "Zalo" (a.ux-zalo) 12.32px
5. **[NHẸ] Chữ quá nhỏ (< 13px)** (tablet-768) — "Lòng đỏ đỏ cam, bữa nhà thêm ngon mắt." (p) 12.32px

## Bấm thử ở dt-390

- ✓ "SADU về đầu trang" (a.brand)
- ✓ "Đặt ngay ↗" (a.btn)
- ✓ "Chọn gói trứng ↗" (a.btn)
- ✓ "Đập trứng thử" (a.btn.ghost)
- ✓ "Thử chảo nóng" (button#panBtn)
- ✓ "Âm thanh: tắt" (button#soundBtn)
- ✗ "Gõ nhẹ lên trứng, 0 trên 3 lần" (button#eggButton) — KHÔNG PHẢN HỒI
- ✓ "Bắt đầu lại" (button#resetEgg)
- ✓ "Xem các gói trứng" (a.btn.alt)
- ✓ "Tính thử" (button#calcBtn)
- ✓ "Chọn 1 hộp" (button.btn.ghost) trong "1 hộp"
- ✓ "Chọn 4 hộp" (button.btn.alt) trong "4 hộp"
- ✓ "Chọn 8 hộp" (button.btn.ghost) trong "8 hộp"
- ✓ "Gà ăn những gì?" (summary)
- ✓ "Giao hàng như thế nào?" (summary)
- ✓ "Mình có được kiểm tra hàng? Nếu vỡ thì s" (summary)
- ✓ "Bảo quản trứng được bao lâu?" (summary)
- ✓ "Gói nào có quà kèm?" (summary)
- ✓ "Có chuẩn bị túi quà biếu không?" (summary)
- ✓ "Thông tin nào chưa có trên landing?" (summary)
- ✓ "bank" (input) trong "Thông tin nhận hàng"
- ✓ "🥚 Trứng Gà Thảo Dược SADU" (a.brand)
- ✓ "Các gói trứng" (a)
- ✓ "Giao & bảo quản" (a)
- ✓ "Câu hỏi" (a)
- ✓ "Đặt hàng" (a)
- ✓ "Đặt hàng" (a.btn)
- ↗ "Zalo" (a.ux-zalo)

- form 1: đã gửi 1 request (bị chặn, không vào sheet thật); có báo xác nhận
-   dữ liệu gửi: {"customer":{"name":"Khách Kiểm Thử","phone":"0912345678","address":"12 Phố Huế, Hai Bà Trưng, Hà Nội","note":"Tặng 1 gói bột ớt SADU 50g"},"paymentMethod":"cod","payment_method":"cod","items":[{"id":"trung-4h","sku":"TRUNG-4H","name":"4 hộp · 48 quả","price":358500,"quantity":1,"lineTotal":358500}],"subtotal":358500,"shippingFee":0,"discount":0,"grandTotal":358500,"sourcePage":"file:///D:/tool/skill/phong-sang-tao/3-web/mau/trung-ga-sadu/index.html"}

## Bấm thử ở pc-1280

- ✓ "SADU về đầu trang" (a.brand)
- ✓ "Hành trình" (a)
- ✓ "Chọn gói" (a)
- ✓ "Giao & bảo quản" (a)
- ✓ "Đặt ngay ↗" (a.btn)
- ↗ "Mở Zalo" (a#floatZalo)
- ✓ "Chọn gói trứng ↗" (a.btn)
- ✓ "Đập trứng thử" (a.btn.ghost)
- ✓ "Thử chảo nóng" (button#panBtn)
- ✓ "Âm thanh: tắt" (button#soundBtn)
- ✗ "Gõ nhẹ lên trứng, 0 trên 3 lần" (button#eggButton) — KHÔNG PHẢN HỒI
- ✓ "Bắt đầu lại" (button#resetEgg)
- ✓ "Xem các gói trứng" (a.btn.alt)
- ✓ "Tính thử" (button#calcBtn)
- ✓ "Chọn 1 hộp" (button.btn.ghost) trong "1 hộp"
- ✓ "Chọn 4 hộp" (button.btn.alt) trong "4 hộp"
- ✓ "Chọn 8 hộp" (button.btn.ghost) trong "8 hộp"
- ✓ "Gà ăn những gì?" (summary)
- ✓ "Giao hàng như thế nào?" (summary)
- ✓ "Mình có được kiểm tra hàng? Nếu vỡ thì s" (summary)
- ✓ "Bảo quản trứng được bao lâu?" (summary)
- ✓ "Gói nào có quà kèm?" (summary)
- ✓ "Có chuẩn bị túi quà biếu không?" (summary)
- ✓ "Thông tin nào chưa có trên landing?" (summary)
- ✓ "bank" (input) trong "Thông tin nhận hàng"
- ✓ "🥚 Trứng Gà Thảo Dược SADU" (a.brand)
- ✓ "Các gói trứng" (a)
- ✓ "Giao & bảo quản" (a)
- ✓ "Câu hỏi" (a)
- ✓ "Đặt hàng" (a)

- form 1: đã gửi 1 request (bị chặn, không vào sheet thật); có báo xác nhận
-   dữ liệu gửi: {"customer":{"name":"Khách Kiểm Thử","phone":"0912345678","address":"12 Phố Huế, Hai Bà Trưng, Hà Nội","note":"Tặng 1 gói bột ớt SADU 50g"},"paymentMethod":"cod","payment_method":"cod","items":[{"id":"trung-4h","sku":"TRUNG-4H","name":"4 hộp · 48 quả","price":358500,"quantity":1,"lineTotal":358500}],"subtotal":358500,"shippingFee":0,"discount":0,"grandTotal":358500,"sourcePage":"file:///D:/tool/skill/phong-sang-tao/3-web/mau/trung-ga-sadu/index.html"}

Ảnh chụp: 3-web/kiem-thu/trung-ga-sadu/anh/ (mở xem màn đầu, cả trang, sau khi gửi form).

> Công cụ chỉ bắt được lỗi máy đo được. Tester vẫn phải tự xem ảnh và tự thử như khách thật (xem nhan-vien/tester.md).
