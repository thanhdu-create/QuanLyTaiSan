# Hướng dẫn: Cấu hình GitHub Actions cho Repo thanhdu

## 🎯 Mục tiêu
- **Repo trannhutthien/quanlytaisan**: ❌ Không tự động chạy GitHub Actions
- **Repo thanhdu-create/QuanLyTaiSan**: ✅ Tự động build & deploy khi push code

## 📁 Cấu trúc workflows

```
.github/workflows/
├── deploy.yml           → ❌ KHÔNG tự động chạy (đã comment push trigger)
└── deploy-thanhdu.yml   → ✅ CHỈ chạy trên repo thanhdu-create/QuanLyTaiSan
```

## 🔧 Cấu hình trên GitHub (repo thanhdu-create/QuanLyTaiSan)

### Bước 1: Bật GitHub Pages

1. Vào repo: https://github.com/thanhdu-create/QuanLyTaiSan
2. Click **Settings** (góc trên bên phải)
3. Sidebar trái → Click **Pages**
4. **Source** → Chọn: **GitHub Actions**
5. Click **Save**

### Bước 2: Thêm biến môi trường (tùy chọn)

1. Trong **Settings** → Click **Secrets and variables** → **Actions**
2. Tab **Variables** → Click **New repository variable**
3. Thêm biến:
   - **Name**: `VITE_API_URL`
   - **Value**: `https://your-backend-api.com/api` (thay bằng URL backend thật)
4. Click **Add variable**

### Bước 3: Kiểm tra Permissions

1. **Settings** → **Actions** → **General**
2. Scroll xuống **Workflow permissions**
3. Chọn: **Read and write permissions**
4. Tick vào: **Allow GitHub Actions to create and approve pull requests**
5. Click **Save**

## 🚀 Cách hoạt động

### Khi bạn push code:

```bash
git add .
git commit -m "feat: Thêm tính năng mới"
git push origin main
```

**Kết quả:**

| Repo | GitHub Actions | Deploy |
|------|----------------|--------|
| trannhutthien/quanlytaisan | ⏭️ Bỏ qua (không chạy) | ❌ Không |
| thanhdu-create/QuanLyTaiSan | ✅ Tự động chạy | ✅ Deploy lên GitHub Pages |

### Workflow thanhdu sẽ:
1. ✅ Kiểm tra xem có phải repo `thanhdu-create/QuanLyTaiSan` không
2. ✅ Checkout code
3. ✅ Cài đặt Node.js 20
4. ✅ Chạy `npm ci` (cài dependencies)
5. ✅ Chạy `npm run build` (build frontend React)
6. ✅ Upload artifact
7. ✅ Deploy lên GitHub Pages

## 🔍 Xem kết quả

### Xem workflow đang chạy:
1. Vào repo: https://github.com/thanhdu-create/QuanLyTaiSan
2. Click tab **Actions** (góc trên)
3. Bạn sẽ thấy workflow "Deploy to thanhdu (Auto Run)" đang chạy

### Truy cập website sau khi deploy:
- URL: https://thanhdu-create.github.io/QuanLyTaiSan/

## ⚙️ Tùy chỉnh nâng cao

### Chạy workflow thủ công (nếu cần):

1. Vào tab **Actions**
2. Click workflow **Deploy to thanhdu (Auto Run)**
3. Click nút **Run workflow** (bên phải)
4. Click **Run workflow** (xanh)

### Tắt hoàn toàn GitHub Actions trên repo trannhutthien:

1. Vào https://github.com/trannhutthien/quanlytaisan
2. **Settings** → **Actions** → **General**
3. **Actions permissions** → Chọn: **Disable actions**
4. Click **Save**

## 🐛 Troubleshooting

### Workflow không chạy?
- Kiểm tra tab **Actions** có bật không (Settings → Actions → General)
- Kiểm tra file `.github/workflows/deploy-thanhdu.yml` có tồn tại

### Build bị lỗi?
- Xem logs chi tiết trong tab **Actions** → Click vào workflow run bị lỗi
- Thường do:
  - `npm ci` lỗi → Kiểm tra `package-lock.json`
  - `npm run build` lỗi → Kiểm tra code frontend
  - Thiếu biến `VITE_API_URL` → Thêm trong Settings → Variables

### Deploy lỗi "Pages not enabled"?
- Vào **Settings** → **Pages** → Source: **GitHub Actions**

## 📊 So sánh 2 repos

| Chức năng | trannhutthien | thanhdu-create |
|-----------|---------------|----------------|
| **Mục đích** | Lưu trữ code chính | Chạy CI/CD & Deploy |
| **GitHub Actions** | ❌ Tắt (không tự động) | ✅ Bật (tự động) |
| **Deploy** | ❌ Không | ✅ GitHub Pages |
| **Push code** | ✅ Nhận code | ✅ Nhận code |
| **Chi phí** | 🆓 Miễn phí | 🆓 Miễn phí (2000 phút/tháng) |

## 📝 Lưu ý quan trọng

1. **Cả 2 repos đều nhận code giống nhau** khi bạn push
2. **Chỉ repo thanhdu chạy Actions** → Tiết kiệm quota
3. **Repo trannhutthien** chỉ dùng để lưu trữ
4. **Nếu cần deploy production**, có thể bật lại Actions cho trannhutthien

---
**Trạng thái:** ✅ Đã cấu hình xong workflows
**Cần làm:** Bật GitHub Pages trên repo thanhdu-create/QuanLyTaiSan
