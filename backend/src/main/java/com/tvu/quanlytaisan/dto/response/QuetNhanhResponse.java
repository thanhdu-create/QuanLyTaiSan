package com.tvu.quanlytaisan.dto.response;

import com.tvu.quanlytaisan.enums.KetQuaKiemKe;
import com.tvu.quanlytaisan.enums.LoaiPhatHien;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Response DTO sau khi quét nhanh tài sản
 * Trả về trạng thái và thông báo cho UI
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QuetNhanhResponse {
    
    private Boolean success;
    private String message;
    
    // Thông tin tài sản vừa quét
    private Long taisanId;
    private String mataisan;
    private String tentaisan;
    
    // Kết quả kiểm kê
    private KetQuaKiemKe ketqua;
    private LoaiPhatHien loaiphatthien;
    
    // Thông tin vị trí
    private String vitriDangKy;       // Vị trí đăng ký của tài sản
    private String vitriDangKiem;     // Vị trí đang kiểm kê
    
    // Cảnh báo
    private Boolean lacPhong;
    private String canhBao;           // Thông báo cảnh báo nếu có
}

