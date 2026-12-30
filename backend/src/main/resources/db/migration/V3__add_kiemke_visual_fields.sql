-- Migration: Thêm các trường hỗ trợ kiểm kê trực quan
-- Version: V3
-- Date: 2026-01-05

-- 1. Thêm trường loaisohuu vào bảng taisan
-- Phân biệt tài sản của đơn vị và tài sản cá nhân
ALTER TABLE taisan 
ADD COLUMN loaisohuu VARCHAR(20) NOT NULL DEFAULT 'DONVI'
COMMENT 'Loại sở hữu: DONVI (của đơn vị - bắt buộc kiểm kê), CANHAN (cá nhân - không bắt buộc)';

-- Tạo index cho trường loaisohuu để tăng tốc query
CREATE INDEX idx_taisan_loaisohuu ON taisan(loaisohuu);

-- 2. Thêm trường loaiphatthien vào bảng chitietkiemke
-- Phân biệt cách phát hiện tài sản: đúng vị trí, lạc phòng, không thuộc đợt kiểm kê
ALTER TABLE chitietkiemke 
ADD COLUMN loaiphatthien VARCHAR(30) DEFAULT 'DUNGVITRI'
COMMENT 'Loại phát hiện: DUNGVITRI (đúng vị trí), LACPHONG (lạc từ phòng khác), KHONGTHEODOTKIEMKE (không thuộc đợt này)';

-- Tạo index cho trường loaiphatthien để tăng tốc query
CREATE INDEX idx_chitietkiemke_loaiphatthien ON chitietkiemke(loaiphatthien);

-- 3. Tạo index composite để tối ưu query theo phòng
CREATE INDEX idx_chitietkiemke_dotkiemke_ketqua ON chitietkiemke(dotkiemke_id, ketqua);
CREATE INDEX idx_chitietkiemke_dotkiemke_loaiphatthien ON chitietkiemke(dotkiemke_id, loaiphatthien);

-- 4. Comment cho các bảng
COMMENT ON COLUMN taisan.loaisohuu IS 'DONVI: Tài sản của đơn vị, bắt buộc kiểm kê | CANHAN: Tài sản cá nhân, không bắt buộc kiểm kê';
COMMENT ON COLUMN chitietkiemke.loaiphatthien IS 'DUNGVITRI: Đúng vị trí đăng ký | LACPHONG: Lạc từ phòng khác | KHONGTHEODOTKIEMKE: Không thuộc phạm vi kiểm kê';

