# Hướng dẫn: Dual Push lên 2 GitHub Accounts

## Cấu hình hiện tại

### Remote "origin"
- **Fetch:** https://github.com/trannhutthien/quanlytaisan.git (repo chính)
- **Push 1:** https://github.com/trannhutthien/quanlytaisan.git (repo chính)
- **Push 2:** https://github.com/thanhdu-create/QuanLyTaiSan.git (repo phụ)

### Remote "QuanLyTaiSan"
- **Fetch/Push:** https://github.com/thanhdu-create/QuanLyTaiSan.git (dự phòng)

## Cách sử dụng

### Push đồng thời lên cả 2 repos
```bash
git add .
git commit -m "feat: Mô tả thay đổi"
git push origin main
```
→ Tự động push lên **trannhutthien** VÀ **thanhdu-create** cùng lúc

### Kiểm tra cấu hình remote
```bash
git remote -v
```

### Xem log push gần nhất
```bash
git log --oneline -5
```

## Lợi ích

✅ **Tự động**: Mỗi lần push chỉ cần 1 lệnh, cập nhật cả 2 repos  
✅ **GitHub Actions**: Cả 2 accounts đều nhận code mới → Chạy Actions độc lập  
✅ **Backup**: Code được lưu trên 2 accounts khác nhau  
✅ **Deploy**: Mỗi account có thể deploy riêng (VD: trannhutthien → production, thanhdu → staging)

## Cấu hình thêm push URL (nếu cần)

Nếu muốn thêm repo thứ 3:
```bash
git remote set-url --add --push origin https://github.com/<account>/<repo>.git
```

## Xóa 1 push URL
```bash
git remote set-url --delete --push origin https://github.com/thanhdu-create/QuanLyTaiSan.git
```

## Lưu ý

- **Fetch** chỉ từ repo chính (trannhutthien)
- **Push** đồng thời lên cả 2 repos
- Nếu 1 trong 2 repos bị lỗi (VD: conflict, permission), cả 2 đều không push được
- Cần đảm bảo cả 2 accounts đều có quyền write

## GitHub Actions

### Repo chính (trannhutthien/quanlytaisan)
- Tạo file: `.github/workflows/deploy-production.yml`
- Trigger: `push` to `main` branch
- Deploy đến: Production environment

### Repo phụ (thanhdu-create/QuanLyTaiSan)
- Tạo file: `.github/workflows/deploy-staging.yml`
- Trigger: `push` to `main` branch
- Deploy đến: Staging/Testing environment

Cả 2 workflows sẽ **tự động chạy song song** mỗi khi bạn push code.

## Test thử

```bash
# Thay đổi file bất kỳ
echo "# Test dual push" >> README.md

# Commit và push
git add README.md
git commit -m "test: Kiểm tra dual push"
git push origin main

# Kiểm tra trên GitHub
# → Vào cả 2 repos xem commit mới nhất
```

---
**Ngày tạo:** $(Get-Date -Format "dd/MM/yyyy HH:mm")  
**Trạng thái:** ✅ Đã cấu hình và test thành công
