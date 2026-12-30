package com.tvu.quanlytaisan.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Response DTO cho thống kê kiểm kê theo phòng
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ThongKePhongResponse {
    
    private Integer vitriId;
    private String tenvitri;
    private String tendonvi;
    
    // Thống kê số lượng
    private Long tongTaiSan;
    private Long daQuet;
    private Long chuaQuet;
    
    // Kết quả chi tiết
    private Long coMatDungViTri;
    private Long coMatLechViTri;
    private Long thieu;
    
    // Tài sản dư/lạc
    private Long taiSanLacPhong;      // Tài sản từ phòng khác
    
    // Tỷ lệ hoàn thành
    private Double tyLeHoanThanh;     // (daQuet / tongTaiSan) * 100
    private Double tyLeChinhXac;      // (coMatDungViTri / tongTaiSan) * 100
    
    // Trạng thái
    private Boolean hoanThanh;        // true nếu daQuet = tongTaiSan
}

