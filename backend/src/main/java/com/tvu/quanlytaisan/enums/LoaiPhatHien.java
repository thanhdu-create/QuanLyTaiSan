package com.tvu.quanlytaisan.enums;

/**
 * Enum phân loại cách phát hiện tài sản khi kiểm kê
 * - DUNGVITRI: Tài sản nằm đúng vị trí đăng ký
 * - LACPHONG: Tài sản thuộc phòng khác trong cùng đơn vị
 * - KHONGTHEODOTKIEMKE: Tài sản không thuộc phạm vi kiểm kê này
 */
public enum LoaiPhatHien {
    DUNGVITRI,              // Tài sản đúng vị trí đăng ký
    LACPHONG,               // Tài sản lạc từ phòng khác trong cùng đơn vị
    KHONGTHEODOTKIEMKE      // Tài sản không thuộc đợt kiểm kê này
}

