# 📱 Hướng dẫn quét QR trên điện thoại

## ✅ Cách sử dụng

### Bước 1: Truy cập từ điện thoại
Mở trình duyệt trên điện thoại và truy cập:
```
https://trannhutthien.github.io/quanlytaisan/
```

> ⚠️ **QUAN TRỌNG**: Phải truy cập qua **HTTPS** (link trên), không dùng HTTP hoặc IP local.

### Bước 2: Đăng nhập
- Username: `user` hoặc `admin`
- Password: `user123` hoặc `admin123`

### Bước 3: Vào menu "Quét QR"
- Nhấn vào icon menu ☰ (góc trên bên trái)
- Chọn "Quét QR" (có icon QR code)

### Bước 4: Cho phép truy cập camera
Khi hệ thống yêu cầu quyền truy cập camera:
- Chọn **"Cho phép" / "Allow"**
- Nếu không thấy popup, xem hướng dẫn bên dưới

### Bước 5: Quét mã QR
- Hướng camera vào mã QR trên tài sản
- Giữ camera ổn định và đủ ánh sáng
- Hệ thống sẽ tự động đọc và chuyển đến trang chi tiết tài sản

---

## 🔧 Khắc phục lỗi "Không thể mở camera"

### Lỗi 1: "Vui lòng cấp quyền truy cập camera"

**Nguyên nhân**: Website chưa được cấp quyền camera

**Giải pháp**:

#### Trên Android (Chrome):
1. Nhấn vào icon **🔒** hoặc **ⓘ** bên trái thanh địa chỉ
2. Tìm mục **Camera**
3. Chọn **Allow** / **Cho phép**
4. Reload lại trang

Hoặc:
1. Vào **Settings** (Cài đặt)
2. **Apps** → **Chrome** (hoặc trình duyệt bạn dùng)
3. **Permissions** → **Camera**
4. Bật quyền **Allow**

#### Trên iOS (Safari):
1. Vào **Settings** (Cài đặt)
2. Kéo xuống tìm **Safari**
3. Tìm mục **Camera**
4. Chọn **Ask** hoặc **Allow**
5. Reload lại trang và chọn Allow khi được hỏi

---

### Lỗi 2: "Trình duyệt không hỗ trợ hoặc cần HTTPS"

**Nguyên nhân**: Đang truy cập qua HTTP hoặc IP local

**Giải pháp**: 
Bắt buộc phải dùng link HTTPS:
```
https://trannhutthien.github.io/quanlytaisan/
```

❌ **KHÔNG dùng**:
- `http://localhost:5173/quanlytaisan/`
- `http://192.168.x.x:5173/quanlytaisan/`
- Bất kỳ địa chỉ HTTP nào

---

### Lỗi 3: "Camera đang được sử dụng bởi ứng dụng khác"

**Nguyên nhân**: Camera đang bật ở tab/app khác

**Giải pháp**:
1. Đóng tất cả tab trình duyệt khác đang dùng camera
2. Đóng các app camera/video call khác
3. Khởi động lại trình duyệt
4. Thử lại

---

### Lỗi 4: "Không tìm thấy camera trên thiết bị"

**Nguyên nhân**: Thiết bị không có camera hoặc camera bị lỗi

**Giải pháp**:
1. Kiểm tra camera bằng app Camera mặc định của điện thoại
2. Nếu camera hoạt động bình thường, thử trình duyệt khác (Chrome, Firefox, Safari)
3. Khởi động lại điện thoại

---

## 🧪 Test camera ngay

Truy cập link này để test camera có hoạt động không:
```
https://html5-qrcode-playground.scanapp.org/
```

Nếu link trên hoạt động được nghĩa là camera điện thoại OK, chỉ cần cấp quyền cho website của mình.

---

## 📝 Checklist khắc phục

- [ ] Đang truy cập qua HTTPS (không phải HTTP hoặc IP)
- [ ] Đã cấp quyền camera cho trình duyệt trong Settings
- [ ] Đã cấp quyền camera cho website khi popup hỏi
- [ ] Không có app/tab nào khác đang dùng camera
- [ ] Camera hoạt động bình thường (test bằng app Camera)
- [ ] Đang dùng trình duyệt hiện đại (Chrome, Safari, Firefox)
- [ ] Có đủ ánh sáng để quét QR

---

## 🆘 Vẫn không được?

Nếu làm theo tất cả các bước trên mà vẫn không được, hãy:

1. **Thử trình duyệt khác**: Chrome → Firefox → Safari
2. **Xem console log**: 
   - Mở DevTools trên mobile (Chrome: menu → More tools → Remote devices)
   - Xem lỗi cụ thể trong tab Console
3. **Thử thiết bị khác**: Có thể do phần cứng/phần mềm điện thoại

---

## 📸 Ảnh minh họa cấp quyền camera

### Android Chrome:
1. Nhấn icon 🔒 bên trái thanh địa chỉ
2. Chọn "Permissions" 
3. Camera → Allow

### iOS Safari:
1. Settings → Safari → Camera → Ask
2. Khi vào trang quét QR, chọn Allow

---

## 💡 Lưu ý quan trọng

- Camera **CHỈ hoạt động trên HTTPS** vì lý do bảo mật của trình duyệt
- Lần đầu truy cập sẽ hỏi quyền camera, nhớ chọn **Allow/Cho phép**
- Nếu chọn Deny/Block thì phải vào Settings để bật lại
- Khuyến nghị dùng Chrome trên Android hoặc Safari trên iOS

---

## 🔄 Cập nhật mới

**Version mới (đã cải thiện)**:
- ✅ Hiển thị lỗi chi tiết khi không mở được camera
- ✅ Nút "Thử lại" khi gặp lỗi
- ✅ Tự động chọn camera sau (back camera) cho mobile
- ✅ Responsive QR box theo kích thước màn hình
- ✅ Hiển thị danh sách camera tìm thấy
- ✅ Cảnh báo nếu đang truy cập qua HTTP

---

**📧 Liên hệ hỗ trợ**: [GitHub Issues](https://github.com/trannhutthien/quanlytaisan/issues)
