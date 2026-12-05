# 🧪 HƯỚNG DẪN TEST API KIỂM KÊ TRỰC QUAN

## 🔧 Chuẩn bị

### 1. Start Backend
```bash
cd D:\du\backend
.\mvnw.cmd spring-boot:run
```

### 2. Login để lấy JWT Token
```http
POST http://localhost:8080/auth/login
Content-Type: application/json

{
  "tendangnhap": "admin",
  "matkhau": "admin123"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "type": "Bearer"
}
```

### 3. Lưu token
Thêm vào Header cho tất cả request sau:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 📡 TEST TỪNG API

### API 1: Tạo đợt kiểm kê (đã có sẵn)
```http
POST http://localhost:8080/kiem-ke/dot-kiem-ke
Authorization: Bearer {token}
Content-Type: application/json

{
  "tendot": "Kiểm kê test - Phòng Lab",
  "donviId": null,
  "ngaybatdau": "2026-12-05"
}
```

**Response:** Lưu lại `dotkiemkeId`

---

### API 2: Lấy danh sách tài sản theo phòng
```http
GET http://localhost:8080/kiem-ke/{dotkiemkeId}/phong/{vitriId}/tai-san
Authorization: Bearer {token}
```

**Ví dụ:**
```http
GET http://localhost:8080/kiem-ke/1/phong/5/tai-san
```

**Response mong đợi:**
```json
{
  "success": true,
  "message": "Success",
  "data": [
    {
      "taisanId": 1,
      "mataisan": "TS001",
      "tentaisan": "Máy tính Dell XPS",
      "tenloai": "Máy tính",
      "vitriId": 5,
      "tenvitri": "Phòng Lab 101",
      "tendonvi": "Khoa Công Nghệ",
      "loaisohuu": "DONVI",
      "chitietkiemkeId": 10,
      "ketqua": "CHUAKIEM",
      "loaiphatthien": "DUNGVITRI",
      "vitrithucteId": null,
      "tenvitrithucte": null,
      "tendonvithucte": null,
      "nguoidungId": null,
      "hotennguoikiem": null,
      "thoigiankiem": null,
      "daQuet": false,
      "lacPhong": false,
      "batBuocKiemKe": true
    },
    {
      "taisanId": 2,
      "mataisan": "TS002",
      "tentaisan": "Màn hình LG 24 inch",
      "ketqua": "CHUAKIEM",
      "daQuet": false
    }
  ]
}
```

---

### API 3: Quét nhanh tài sản (QUAN TRỌNG NHẤT)

#### Case 1: Quét đúng vị trí
```http
POST http://localhost:8080/kiem-ke/quet-nhanh
Authorization: Bearer {token}
Content-Type: application/json

{
  "dotkiemkeId": 1,
  "mataisan": "TS001",
  "vitriHienTaiId": 5
}
```

**Response:**
```json
{
  "success": true,
  "message": "Success",
  "data": {
    "success": true,
    "message": "Quét thành công!",
    "taisanId": 1,
    "mataisan": "TS001",
    "tentaisan": "Máy tính Dell XPS",
    "ketqua": "CO",
    "loaiphatthien": "DUNGVITRI",
    "vitriDangKy": "Phòng Lab 101",
    "vitriDangKiem": "Phòng Lab 101",
    "lacPhong": false,
    "canhBao": null
  }
}
```

#### Case 2: Quét lạc phòng
```http
POST http://localhost:8080/kiem-ke/quet-nhanh
Authorization: Bearer {token}
Content-Type: application/json

{
  "dotkiemkeId": 1,
  "mataisan": "TS001",
  "vitriHienTaiId": 7
}
```
*Giả sử TS001 đăng ký ở phòng 5, nhưng đang quét tại phòng 7*

**Response:**
```json
{
  "success": true,
  "message": "Success",
  "data": {
    "success": true,
    "message": "Tài sản lạc phòng!",
    "taisanId": 1,
    "mataisan": "TS001",
    "tentaisan": "Máy tính Dell XPS",
    "ketqua": "LECHVITRI",
    "loaiphatthien": "LACPHONG",
    "vitriDangKy": "Phòng Lab 101",
    "vitriDangKiem": "Phòng Kho",
    "lacPhong": true,
    "canhBao": "Tài sản thuộc Phòng Lab 101, đang quét tại Phòng Kho"
  }
}
```

---

### API 4: Lấy thống kê phòng
```http
GET http://localhost:8080/kiem-ke/{dotkiemkeId}/phong/{vitriId}/thong-ke
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "vitriId": 5,
    "tenvitri": "Phòng Lab 101",
    "tendonvi": "Khoa Công Nghệ",
    "tongTaiSan": 20,
    "daQuet": 15,
    "chuaQuet": 5,
    "coMatDungViTri": 13,
    "coMatLechViTri": 2,
    "thieu": 0,
    "taiSanLacPhong": 2,
    "tyLeHoanThanh": 75.0,
    "tyLeChinhXac": 65.0,
    "hoanThanh": false
  }
}
```

---

### API 5: Lấy danh sách tài sản thiếu
```http
GET http://localhost:8080/kiem-ke/{dotkiemkeId}/phong/{vitriId}/thieu
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "taisanId": 5,
      "mataisan": "TS005",
      "tentaisan": "Bàn phím Logitech",
      "ketqua": "CHUAKIEM",
      "daQuet": false
    }
  ]
}
```

---

### API 6: Lấy danh sách tài sản dư/lạc phòng
```http
GET http://localhost:8080/kiem-ke/{dotkiemkeId}/tai-san-du
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "taisanId": 99,
      "mataisan": "TS099",
      "tentaisan": "Máy in HP",
      "vitriId": 10,
      "tenvitri": "Phòng 203",
      "vitrithucteId": 5,
      "tenvitrithucte": "Phòng Lab 101",
      "ketqua": "LECHVITRI",
      "loaiphatthien": "LACPHONG",
      "lacPhong": true
    }
  ]
}
```

---

### API 7: Chuyển tài sản về đúng phòng
```http
PUT http://localhost:8080/kiem-ke/{dotkiemkeId}/tai-san/{taisanId}/chuyen-phong?vitriMoiId=5
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "message": "Chuyển tài sản thành công",
  "data": {
    "taisanId": 99,
    "mataisan": "TS099",
    "vitriId": 5,
    "loaiphatthien": "DUNGVITRI"
  }
}
```

---

## 🧪 TEST FLOW HOÀN CHỈNH

### Scenario: Kiểm kê Phòng Lab 101

#### Step 1: Tạo đợt kiểm kê
```http
POST /kiem-ke/dot-kiem-ke
{
  "tendot": "Kiểm kê Q4/2026 - Lab",
  "ngaybatdau": "2026-12-05"
}
```
→ Lưu `dotkiemkeId = 1`

#### Step 2: Lấy danh sách tài sản phòng
```http
GET /kiem-ke/1/phong/5/tai-san
```
→ Thấy 20 tài sản, tất cả `ketqua = "CHUAKIEM"`

#### Step 3: Quét tài sản đầu tiên
```http
POST /kiem-ke/quet-nhanh
{
  "dotkiemkeId": 1,
  "mataisan": "TS001",
  "vitriHienTaiId": 5
}
```
→ Response: `ketqua = "CO"`, `loaiphatthien = "DUNGVITRI"`

#### Step 4: Quét tài sản thứ 2
```http
POST /kiem-ke/quet-nhanh
{
  "dotkiemkeId": 1,
  "mataisan": "TS002",
  "vitriHienTaiId": 5
}
```

#### Step 5: Quét tài sản lạc phòng
```http
POST /kiem-ke/quet-nhanh
{
  "dotkiemkeId": 1,
  "mataisan": "TS099",
  "vitriHienTaiId": 5
}
```
→ Response: `lacPhong = true`, `canhBao = "Tài sản thuộc Phòng 203..."`

#### Step 6: Xem thống kê
```http
GET /kiem-ke/1/phong/5/thong-ke
```
→ Response: `daQuet = 3`, `taiSanLacPhong = 1`

#### Step 7: Xem danh sách thiếu
```http
GET /kiem-ke/1/phong/5/thieu
```
→ Response: Danh sách 17 tài sản chưa quét

#### Step 8: Chuyển tài sản lạc về đúng phòng
```http
PUT /kiem-ke/1/tai-san/99/chuyen-phong?vitriMoiId=5
```
→ Tài sản TS099 giờ thuộc Phòng Lab 101

---

## 🐛 DEBUG

### Nếu API trả về 401 Unauthorized
→ Token hết hạn hoặc sai. Login lại để lấy token mới.

### Nếu API trả về 404 Not Found
→ Check `dotkiemkeId` hoặc `vitriId` có tồn tại không.

### Nếu API trả về 400 Bad Request
→ Check request body format, thiếu trường bắt buộc.

### Nếu response `ketqua = "CHUAKIEM"` luôn
→ Check database đã chạy migration chưa.

---

## 📋 POSTMAN COLLECTION

### Import vào Postman:
1. File → Import
2. Copy nội dung JSON dưới đây:

```json
{
  "info": {
    "name": "Kiểm Kê Trực Quan API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "1. Login",
      "request": {
        "method": "POST",
        "header": [],
        "body": {
          "mode": "raw",
          "raw": "{\"tendangnhap\":\"admin\",\"matkhau\":\"admin123\"}",
          "options": {"raw": {"language": "json"}}
        },
        "url": {"raw": "http://localhost:8080/auth/login"}
      }
    },
    {
      "name": "2. Lấy danh sách tài sản phòng",
      "request": {
        "method": "GET",
        "header": [{"key": "Authorization", "value": "Bearer {{token}}"}],
        "url": {"raw": "http://localhost:8080/kiem-ke/1/phong/5/tai-san"}
      }
    },
    {
      "name": "3. Quét nhanh tài sản",
      "request": {
        "method": "POST",
        "header": [
          {"key": "Authorization", "value": "Bearer {{token}}"},
          {"key": "Content-Type", "value": "application/json"}
        ],
        "body": {
          "mode": "raw",
          "raw": "{\"dotkiemkeId\":1,\"mataisan\":\"TS001\",\"vitriHienTaiId\":5}"
        },
        "url": {"raw": "http://localhost:8080/kiem-ke/quet-nhanh"}
      }
    },
    {
      "name": "4. Thống kê phòng",
      "request": {
        "method": "GET",
        "header": [{"key": "Authorization", "value": "Bearer {{token}}"}],
        "url": {"raw": "http://localhost:8080/kiem-ke/1/phong/5/thong-ke"}
      }
    },
    {
      "name": "5. Danh sách tài sản thiếu",
      "request": {
        "method": "GET",
        "header": [{"key": "Authorization", "value": "Bearer {{token}}"}],
        "url": {"raw": "http://localhost:8080/kiem-ke/1/phong/5/thieu"}
      }
    },
    {
      "name": "6. Danh sách tài sản dư",
      "request": {
        "method": "GET",
        "header": [{"key": "Authorization", "value": "Bearer {{token}}"}],
        "url": {"raw": "http://localhost:8080/kiem-ke/1/tai-san-du"}
      }
    },
    {
      "name": "7. Chuyển tài sản về phòng",
      "request": {
        "method": "PUT",
        "header": [{"key": "Authorization", "value": "Bearer {{token}}"}],
        "url": {"raw": "http://localhost:8080/kiem-ke/1/tai-san/99/chuyen-phong?vitriMoiId=5"}
      }
    }
  ],
  "variable": [
    {"key": "token", "value": ""}
  ]
}
```

---

**Happy Testing! 🚀**
