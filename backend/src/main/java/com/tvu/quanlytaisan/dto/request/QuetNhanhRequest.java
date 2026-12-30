package com.tvu.quanlytaisan.dto.request;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

/**
 * Request DTO cho việc quét nhanh tài sản trong kiểm kê
 * Chỉ cần mã tài sản, hệ thống tự động xử lý logic
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class QuetNhanhRequest {
    
    @NotNull(message = "ID đợt kiểm kê không được để trống")
    private Long dotkiemkeId;
    
    @NotBlank(message = "Mã tài sản không được để trống")
    private String mataisan;
    
    // Vị trí hiện tại đang kiểm kê (để kiểm tra lạc phòng)
    private Integer vitriHienTaiId;
}

