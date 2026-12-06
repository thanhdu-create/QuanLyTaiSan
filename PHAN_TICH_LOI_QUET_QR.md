# 🔍 Phân tích lỗi "Không tìm thấy tài sản" khi quét QR

## 📋 Hiện tượng
- Quét mã QR trong đợt kiểm kê bằng điện thoại → Báo lỗi "Không tìm thấy tài sản"
- Quét QR trong tab "Quét QR" thông thường → Thấy được thông tin tài sản bình thường

## 🕵️ Phân tích so sánh 2 luồng

### Tab "Quét kiểm kê (Cũ)" - ✅ HOẠT ĐỘNG BÌNH THƯỜNG
**File:** `frontend/src/pages/kiemke/tabs/QuetKiemKe.jsx`

**Luồng xử lý:**
```javascript
const handleScan = async (mataisan) => {
  // 1. Gọi API tìm tài sản theo mã
  const response = await taisanApi.getByMa(mataisan)  // ✅ API riêng
  setScannedTaiSan(response)
  
  // 2. Hiển thị thông tin tài sản
  // 3. Người dùng chọn kết quả kiểm tra
  // 4. Gọi API lưu kết quả
  await kiemkeApi.kiemTraTaiSan(payload)
}
```

**API được gọi:**
- `GET /tai-san/ma/{mataisan}` → Trả về thông tin tài sản đầy đủ

---

### Tab "Kiểm kê trực quan" - ❌ LỖI
**File:** `frontend/src/pages/kiemke/components/KiemKeTheoPhong.jsx`

**Luồng xử lý:**
```javascript
const handleQuetQR = async (mataisan) => {
  // Gọi API quét nhanh - ALL-IN-ONE
  const response = await kiemkeApi.quetNhanhTaiSan({
    dotkiemkeId: dotKiemKe.dotkiemkeId,
    mataisan: mataisan,
    vitriHienTaiId: viTri.vitriId,
  })
  
  // API tự động:
  // - Tìm tài sản
  // - Xác định trạng thái
  // - Lưu kết quả
  // - Trả về response
}
```

**API được gọi:**
- `POST /kiem-ke/quet-nhanh` → Tìm tài sản + Lưu kết quả cùng lúc

---

## 🎯 NGUYÊN NHÂN GỐC RỄ

### Backend Service: `KiemKeVisualService.quetNhanhTaiSan()`
**File:** `backend/src/main/java/com/tvu/quanlytaisan/service/KiemKeVisualService.java`

```java
// Bước 2: Tìm tài sản theo mã
TaiSan taiSan = taiSanRepository.findByMataisan(request.getMataisan())
    .orElseThrow(() -> new ResourceNotFoundException(
        "Không tìm thấy tài sản với mã: " + request.getMataisan()));
```

**❌ VẤN ĐỀ:**
1. **Mã QR có thể chứa format khác nhau:**
   - `TS001` (mã thuần)
   - `https://domain.com/assets/TS001` (URL)
   - `{"mataisan":"TS001","type":"asset"}` (JSON)
   - `TS001\n` (có ký tự xuống dòng)
   - `TS001 ` (có khoảng trắng)

2. **Backend tìm kiếm chính xác 100%:**
   - `findByMataisan()` không trim, không parse
   - Nếu QR = `"TS001\n"` nhưng DB = `"TS001"` → Không tìm thấy!

3. **Tab cũ hoạt động vì:**
   - Có thể frontend đã trim mã trước khi gửi
   - Hoặc người dùng nhập tay → không có ký tự thừa

---

## 🔧 GIẢI PHÁP ĐỀ XUẤT

### Giải pháp 1: Xử lý ở Frontend (Nhanh, dễ)
**File:** `frontend/src/pages/kiemke/components/KiemKeTheoPhong.jsx`

```javascript
const handleQuetQR = async (mataisan) => {
  try {
    setScanning(true)
    
    // ✅ THÊM: Làm sạch mã QR
    let cleanMa = mataisan
    
    // 1. Trim khoảng trắng và ký tự xuống dòng
    cleanMa = cleanMa.trim()
    
    // 2. Nếu là URL, extract mã
    if (cleanMa.includes('http://') || cleanMa.includes('https://')) {
      const urlParts = cleanMa.split('/')
      cleanMa = urlParts[urlParts.length - 1]
    }
    
    // 3. Nếu là JSON, parse
    if (cleanMa.startsWith('{')) {
      try {
        const json = JSON.parse(cleanMa)
        cleanMa = json.mataisan || json.ma || cleanMa
      } catch (e) {
        // Không phải JSON hợp lệ, giữ nguyên
      }
    }
    
    // 4. Uppercase để đảm bảo
    cleanMa = cleanMa.toUpperCase()
    
    const response = await kiemkeApi.quetNhanhTaiSan({
      dotkiemkeId: dotKiemKe.dotkiemkeId,
      mataisan: cleanMa,  // ✅ Dùng mã đã làm sạch
      vitriHienTaiId: viTri.vitriId,
    })
    
    // ... rest of code
  } catch (error) {
    message.error(error.response?.data?.message || 'Không tìm thấy tài sản')
  } finally {
    setScanning(false)
  }
}
```

### Giải pháp 2: Xử lý ở Backend (Chuẩn, an toàn)
**File:** `backend/src/main/java/com/tvu/quanlytaisan/service/KiemKeVisualService.java`

```java
public QuetNhanhResponse quetNhanhTaiSan(QuetNhanhRequest request, Long nguoidungId) {
    // ✅ THÊM: Làm sạch mã tài sản
    String mataisan = request.getMataisan();
    
    // 1. Trim
    mataisan = mataisan.trim();
    
    // 2. Uppercase để khớp với DB
    mataisan = mataisan.toUpperCase();
    
    // 3. Remove các ký tự đặc biệt
    mataisan = mataisan.replaceAll("[\\r\\n\\t]", "");
    
    log.info("Quét nhanh tài sản - Mã gốc: {}, Mã đã xử lý: {}", 
            request.getMataisan(), mataisan);
    
    // 2. Tìm tài sản theo mã (đã làm sạch)
    TaiSan taiSan = taiSanRepository.findByMataisan(mataisan)
            .orElseThrow(() -> new ResourceNotFoundException(
                    "Không tìm thấy tài sản với mã: " + mataisan));
    
    // ... rest of code
}
```

### Giải pháp 3: Thêm API tìm kiếm mềm (Tối ưu nhất)
Thêm repository method tìm kiếm không phân biệt hoa thường:

```java
@Query("SELECT t FROM TaiSan t WHERE UPPER(TRIM(t.mataisan)) = UPPER(TRIM(:mataisan))")
Optional<TaiSan> findByMataisanIgnoreCaseAndTrim(@Param("mataisan") String mataisan);
```

---

## 📊 Kiểm chứng giả thuyết

### Test case cần thử:
1. ✅ Quét QR trong tab cũ → Lấy mã từ console
2. ✅ Nhập tay mã đó vào tab mới → Xem có lỗi không
3. ✅ So sánh byte-by-byte giữa mã quét được vs mã trong DB

### Debug steps:
```javascript
// Thêm vào handleQuetQR
console.log('Mã QR quét được:', mataisan)
console.log('Length:', mataisan.length)
console.log('Bytes:', Array.from(mataisan).map(c => c.charCodeAt(0)))
console.log('Mã sau trim:', mataisan.trim())
```

---

## 🎬 Kế hoạch fix

1. **Ngay lập tức:** Thêm logic làm sạch mã ở frontend (Giải pháp 1)
2. **Dài hạn:** Refactor backend để xử lý robust (Giải pháp 2 + 3)
3. **Thêm logging:** Log mã gốc vs mã đã xử lý để debug sau này

---

## 📝 Ghi chú
- Tab cũ hoạt động bình thường → Có thể đang có logic clean ở đâu đó
- Cần test với QR thật trên điện thoại để xác nhận
- Có thể do component QrScanner trả về format khác nhau trên mobile vs desktop

