
# Hướng dẫn triển khai hệ thống

## Thông tin đồ án

- Sinh viên: Nguyễn Thành Dự
- Trường: Đại học Trà Vinh
- Đề tài: Hệ thống quản lý tài sản bằng mã QR

## Cấu hình GitHub Actions

- deploy.yml: Triển khai thủ công khi cần thiết.
- deploy-thanhdu.yml: Tự động triển khai khi cập nhật nhánh main.

## Quy trình triển khai

1. Cập nhật mã nguồn lên GitHub.
2. GitHub Actions thiết lập môi trường Node.js.
3. Cài đặt các thư viện cần thiết.
4. Build giao diện ReactJS.
5. Triển khai lên GitHub Pages.
6. Kiểm tra kết quả trên website trực tuyến.

## Địa chỉ truy cập

- Website: https://thanhdu-create.github.io/QuanLyTaiSan/
- GitHub: https://github.com/thanhdu-create/QuanLyTaiSan

## Kiểm tra khi triển khai thất bại

- Kiểm tra nhật ký trong tab Actions.
- Kiểm tra cấu hình VITE_API_URL.
- Kiểm tra kết nối đến Backend trên Render.
- Kiểm tra đường dẫn base trong vite.config.js.
