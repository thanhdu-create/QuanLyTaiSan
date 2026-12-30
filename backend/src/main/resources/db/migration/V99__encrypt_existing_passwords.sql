-- Migration: Mã hóa mật khẩu hiện tại bằng BCrypt
-- Lưu ý: Script này chỉ chạy 1 lần, nếu mật khẩu đã được mã hóa thì không cần chạy lại

-- Cập nhật mật khẩu cho admin (mật khẩu: admin123)
-- BCrypt hash của "admin123" với strength 10
UPDATE nguoidung 
SET matkhaumahoa = '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy'
WHERE tendangnhap = 'admin' 
  AND matkhaumahoa = 'admin123';

-- Nếu có user khác với mật khẩu plain text, cập nhật ở đây
-- Ví dụ: user 'user1' với mật khẩu 'password123'
-- UPDATE nguoidung 
-- SET matkhaumahoa = '$2a$10$...' 
-- WHERE tendangnhap = 'user1' AND matkhaumahoa = 'password123';

-- Ghi chú:
-- Sau migration này, tất cả mật khẩu mới sẽ được tự động mã hóa bởi BCryptPasswordEncoder
-- Các user cần đổi mật khẩu nếu muốn set mật khẩu mới

