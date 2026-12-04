# 🐛 Hướng dẫn Debug lỗi Camera

## ✅ TRẤN AN: HTTPS LÀ ĐÚNG RỒI!

Theo **Mozilla Developer Network (MDN)** - nguồn chính thức:

> **Camera chỉ hoạt động trên:**
> - ✅ **HTTPS** (như `https://trannhutthien.github.io/quanlytaisan/`)
> - ✅ **localhost** (như `http://localhost:5173/`)
> - ✅ **file:///** (mở file HTML trực tiếp)

**→ Bạn đang dùng HTTPS là ĐÚNG RỒI! 👍**

Lỗi không phải do HTTP/HTTPS, mà có thể do:
1. Quyền camera bị deny
2. Camera đang được app khác dùng
3. iOS Safari cache quyền cũ
4. Config camera không tương thích với iOS

---

## 🎯 Phiên bản mới (commit: 350a255)

**Thay đổi**: Đơn giản hóa config camera - dùng `facingMode` thay vì `deviceId`
- iOS Safari thích `facingMode` hơn
- Tương thích tốt hơn với nhiều camera

---

## 📱 Cách xem Debug Log:

### Bước 1: Truy cập trang Quét QR
```
https://trannhutthien.github.io/quanlytaisan/
```

### Bước 2: Vào trang Quét QR
Menu → Quét QR

### Bước 3: Nhấn nút "Hiện Debug Log"
Ở cuối trang, có nút **"Hiện Debug Log"** (icon 🐛)

### Bước 4: Xem thông tin
Debug log sẽ hiển thị:
- ✅ Số camera tìm thấy
- ✅ Tên và ID của từng camera
- ✅ Camera nào đang được chọn
- ✅ Lỗi chính xác (tên lỗi + message)
- ✅ Config đang dùng

---

## 📸 Chụp màn hình và gửi cho tôi:

Sau khi nhấn "Hiện Debug Log", chụp lại màn hình và gửi cho tôi. Tôi sẽ biết chính xác lỗi gì!

---

## 🔍 Các lỗi thường gặp và nghĩa:

| Tên Lỗi | Nghĩa | Giải pháp |
|----------|-------|-----------|
| **NotAllowedError** | Chưa cấp quyền camera | Settings → Safari → Camera → Allow |
| **NotFoundError** | Không tìm thấy camera | Kiểm tra camera điện thoại có hoạt động không |
| **NotReadableError** | Camera đang được dùng | Đóng app/tab khác đang dùng camera |
| **NotSupportedError** | Trình duyệt không hỗ trợ | Phải dùng HTTPS (đang dùng đúng link chưa?) |
| **OverconstrainedError** | Yêu cầu không phù hợp | Camera không hỗ trợ cấu hình yêu cầu |
| **TypeError** | Lỗi cú pháp/HTTPS | Kiểm tra URL có đúng HTTPS không |

---

## 🧪 Test nhanh:

### Test 1: Kiểm tra HTTPS
Xem thanh địa chỉ có icon 🔒 không?
- ✅ Có → Đúng HTTPS
- ❌ Không có → Sai, phải dùng link: `https://trannhutthien.github.io/quanlytaisan/`

### Test 2: Kiểm tra camera hoạt động
Mở app Camera của điện thoại:
- ✅ Hoạt động → Camera OK, lỗi do website
- ❌ Không hoạt động → Camera điện thoại bị lỗi

### Test 3: Kiểm tra quyền Safari
Settings → Safari → Camera:
- ✅ "Ask" hoặc "Allow" → OK
- ❌ "Deny" → Phải đổi thành "Ask"

### Test 4: Thử trình duyệt khác
- Chrome: Tải từ App Store → Mở link
- Firefox: Tải từ App Store → Mở link

---

## 💡 Nếu "Tìm thấy 7 camera" nhưng vẫn lỗi:

Đây là dấu hiệu:
1. ❌ **KHÔNG PHẢI** lỗi "không có camera"
2. ❌ **KHÔNG PHẢI** lỗi thiết bị
3. ✅ **CÓ THỂ LÀ**:
   - Quyền camera bị deny
   - Camera đang được dùng bởi app khác
   - Cấu hình camera không phù hợp

**→ Xem Debug Log sẽ biết chính xác!**

---

## 🆘 Giải pháp tạm thời:

Nếu vẫn không được, có thể dùng **cách khác**:

### Phương án B: Upload ảnh QR từ gallery
*(Chưa implement, có thể thêm sau)*

### Phương án C: Nhập mã tài sản thủ công
*(Chưa implement, có thể thêm sau)*

---

## 📝 Template báo lỗi:

Khi gửi thông tin cho tôi, hãy bao gồm:

```
1. Trình duyệt: Safari / Chrome / Firefox
2. Phiên bản iOS: (Settings → General → About → Software Version)
3. Link đang truy cập: (copy từ thanh địa chỉ)
4. Debug Log: (chụp màn hình phần Debug Log)
5. Mô tả: (mô tả chi tiết bước bạn đã làm)
```

---

## 🔄 Deploy Status

✅ **Code mới đã push**: commit `350a255`
✅ **Nội dung**: Đơn giản hóa config camera cho iOS Safari
⏱️ **Thời gian deploy**: ~2-3 phút
🌐 **Link test**: https://trannhutthien.github.io/quanlytaisan/

**Kiểm tra workflow**: https://github.com/trannhutthien/quanlytaisan/actions

---

## 📱 Hướng dẫn test phiên bản mới:

1. Mở link: https://trannhutthien.github.io/quanlytaisan/
2. Force reload: 
   - Safari: Giữ nút reload → chọn "Reload Without Content Blockers"
   - Chrome: Settings → Privacy → Clear Browsing Data → Cached images
3. Đăng nhập: user/user123
4. Menu → Quét QR
5. Kéo xuống cuối → Nhấn "Hiện Debug Log"
6. Nhấn "Thử lại" → Xem log hiển thị gì
7. Chụp màn hình → Gửi cho tôi

---

**Lưu ý**: Sau khi GitHub Actions chạy xong (~2-3 phút), nhớ **force reload** trang để tải code mới!
