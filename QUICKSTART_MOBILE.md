# 📱 Hướng dẫn nhanh quét QR trên điện thoại

## ⚡ 3 bước đơn giản:

### 1️⃣ Mở link trên điện thoại
```
https://trannhutthien.github.io/quanlytaisan/
```
(hoặc scan QR code này để mở)

### 2️⃣ Đăng nhập
- Username: `user`
- Password: `user123`

### 3️⃣ Quét QR
- Nhấn menu ☰ → chọn "Quét QR"
- Cho phép camera khi được hỏi
- Hướng camera vào mã QR tài sản

## ⚠️ Lỗi thường gặp:

### "Không thể mở camera"
✅ **Giải pháp**: Cho phép quyền camera
- Nhấn icon 🔒 ở thanh địa chỉ
- Camera → Allow

### "Trình duyệt không hỗ trợ"
✅ **Giải pháp**: Dùng link HTTPS (không dùng HTTP hoặc IP)
- Link đúng: `https://trannhutthien.github.io/quanlytaisan/`
- ❌ Không dùng: `http://...` hoặc `192.168.x.x`

## 📖 Hướng dẫn chi tiết
Xem file: `HUONG_DAN_QUET_QR_MOBILE.md`

---

## 🔄 Cập nhật mới nhất

**Đã cải thiện** (commit: de3ecf9):
- ✅ Hiển thị lỗi chi tiết + hướng dẫn khắc phục
- ✅ Nút "Thử lại" khi gặp lỗi
- ✅ Tự động chọn camera sau (back camera) 
- ✅ QR box responsive theo màn hình
- ✅ Hiển thị số camera tìm thấy
- ✅ Cảnh báo nếu không dùng HTTPS

## ✨ Tính năng mới

### Component QrScanner đã nâng cấp:
1. **Xử lý lỗi thông minh**: Phân loại 6 loại lỗi camera khác nhau
2. **UI thân thiện**: Alert hiển thị lỗi + hướng dẫn + nút retry
3. **Multi-camera support**: Tự động chọn camera tốt nhất
4. **Responsive**: QR box tự động điều chỉnh theo kích thước màn hình
5. **Debug info**: Hiển thị danh sách camera để debug

### Trang QuetQR đã nâng cấp:
1. **Hướng dẫn rõ ràng**: 4 bước sử dụng
2. **Cảnh báo HTTPS**: Tự động phát hiện và cảnh báo nếu không dùng HTTPS
3. **Copy link nhanh**: Nút copy link HTTPS

---

## 🧪 Test ngay

Sau khi push code, website sẽ tự động deploy qua GitHub Actions.

**Thời gian deploy**: ~2-3 phút

**Kiểm tra**:
1. Vào: https://github.com/[username]/quanlytaisan/actions
2. Xem workflow "Deploy frontend" đã xong chưa
3. Mở link trên điện thoại và test

---

## 💻 Deploy đã hoàn tất

✅ Code đã push: commit `de3ecf9`
✅ GitHub Actions đang build & deploy tự động
✅ Website sẽ cập nhật sau 2-3 phút

**Link kiểm tra workflow**:
```
https://github.com/trannhutthien/quanlytaisan/actions
```

Sau khi workflow chạy xong (màu xanh ✓), mở link trên điện thoại để test.
