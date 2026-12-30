package com.tvu.quanlytaisan.dto.response;

import com.tvu.quanlytaisan.enums.KetQuaKiemKe;
import com.tvu.quanlytaisan.enums.LoaiPhatHien;
import com.tvu.quanlytaisan.enums.LoaiSoHuu;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Response DTO cho danh sách tài sản trong kiểm kê theo phòng
 * Hiển thị trạng thái trực quan cho UI
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TaiSanKiemKeResponse {
    
    // Thông tin tài sản cơ bản
    private Long taisanId;
    private String mataisan;
    private String tentaisan;
    private String tenloai;
    
    // Vị trí đăng ký
    private Integer vitriId;
    private String tenvitri;
    private String tendonvi;
    
    // Loại sở hữu
    private LoaiSoHuu loaisohuu;
    
    // Thông tin kiểm kê
    private Long chitietkiemkeId;
    private KetQuaKiemKe ketqua;
    private LoaiPhatHien loaiphatthien;
    
    // Vị trí thực tế (nếu lệch)
    private Integer vitrithucteId;
    private String tenvitrithucte;
    private String tendonvithucte;
    
    // Người kiểm và thời gian
    private Long nguoidungId;
    private String hotennguoikiem;
    private LocalDateTime thoigiankiem;
    
    // UI Helper fields
    private Boolean daQuet;          // true nếu ketqua != CHUAKIEM
    private Boolean lacPhong;        // true nếu loaiphatthien = LACPHONG
    private Boolean batBuocKiemKe;   // true nếu loaisohuu = DONVI
}

