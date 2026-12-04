# ⚙️ Cấu hình Git - Push lên 2 repo cùng lúc

## 📋 Cấu hình hiện tại

```bash
origin  https://github.com/trannhutthien/quanlytaisan.git (fetch)
origin  https://github.com/trannhutthien/quanlytaisan.git (push)
origin  https://github.com/thanhdu-create/QuanLyTaiSan.git (push)
```

## ✅ Kết quả

Khi chạy `git push origin main`, code sẽ được đẩy lên:
1. ✅ **trannhutthien/quanlytaisan** → Chạy GitHub Actions → Deploy lên GitHub Pages
2. ✅ **thanhdu-create/QuanLyTaiSan** → Backup/Lưu trữ

## 🌐 Link truy cập

### Production (GitHub Pages):
```
https://trannhutthien.github.io/quanlytaisan/
```

### GitHub Actions:
```
https://github.com/trannhutthien/quanlytaisan/actions
```

### Repo backup:
```
https://github.com/thanhdu-create/QuanLyTaiSan
```

## 🔧 Các lệnh hữu ích

### Xem cấu hình remote:
```bash
git remote -v
```

### Push lên cả 2 repo:
```bash
git push origin main
```

### Push chỉ lên trannhutthien (chạy Actions):
```bash
git push https://github.com/trannhutthien/quanlytaisan.git main
```

### Push chỉ lên thanhdu-create (backup):
```bash
git push https://github.com/thanhdu-create/QuanLyTaiSan.git main
```

## 📝 Cách cấu hình lại (nếu cần)

```bash
# Xóa remote origin
git remote remove origin

# Thêm origin mới (fetch từ trannhutthien)
git remote add origin https://github.com/trannhutthien/quanlytaisan.git

# Thêm push URL cho cả 2 repo
git remote set-url --add --push origin https://github.com/trannhutthien/quanlytaisan.git
git remote set-url --add --push origin https://github.com/thanhdu-create/QuanLyTaiSan.git

# Kiểm tra
git remote -v
```

## 🎯 Workflow

1. Viết code
2. `git add .`
3. `git commit -m "message"`
4. `git push origin main` → Tự động đẩy lên CẢ HAI repo
5. Kiểm tra GitHub Actions tại: https://github.com/trannhutthien/quanlytaisan/actions
6. Sau 2-3 phút, website cập nhật tại: https://trannhutthien.github.io/quanlytaisan/

---

**Cập nhật lần cuối**: $(Get-Date -Format "yyyy-MM-dd HH:mm")
