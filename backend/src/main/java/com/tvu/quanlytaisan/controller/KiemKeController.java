package com.tvu.quanlytaisan.controller;

import com.tvu.quanlytaisan.dto.request.DotKiemKeRequest;
import com.tvu.quanlytaisan.dto.request.KiemKeRequest;
import com.tvu.quanlytaisan.dto.request.QuetNhanhRequest;
import com.tvu.quanlytaisan.dto.response.*;
import com.tvu.quanlytaisan.entity.NguoiDung;
import com.tvu.quanlytaisan.enums.TrangThaiDotKiemKe;
import com.tvu.quanlytaisan.exception.ResourceNotFoundException;
import com.tvu.quanlytaisan.repository.NguoiDungRepository;
import com.tvu.quanlytaisan.service.KiemKeService;
import com.tvu.quanlytaisan.service.KiemKeVisualService;
import com.tvu.quanlytaisan.service.KiemKeExportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/kiem-ke")
@RequiredArgsConstructor
public class KiemKeController {
    
    private final KiemKeService kiemKeService;
    private final KiemKeVisualService kiemKeVisualService;
    private final KiemKeExportService kiemKeExportService;
    private final NguoiDungRepository nguoiDungRepository;
    
    @PostMapping("/dot-kiem-ke")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('PERM_KIEMKE')")
    public ResponseEntity<ApiResponse<DotKiemKeResponse>> createDotKiemKe(
            @RequestBody DotKiemKeRequest request,
            Authentication authentication) {
        Long nguoidungId = getNguoidungIdFromAuthentication(authentication);
        DotKiemKeResponse response = kiemKeService.createDotKiemKe(request, nguoidungId);
        return ResponseEntity.ok(ApiResponse.success(response));
    }
    
    @GetMapping("/dot-kiem-ke")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public ResponseEntity<ApiResponse<List<DotKiemKeResponse>>> getAllDotKiemKe(
            @RequestParam(required = false) TrangThaiDotKiemKe trangthai) {
        List<DotKiemKeResponse> response;
        if (trangthai != null) {
            response = kiemKeService.getDotKiemKeByTrangthai(trangthai);
        } else {
            response = kiemKeService.getAllDotKiemKe();
        }
        return ResponseEntity.ok(ApiResponse.success(response));
    }
    
    @GetMapping("/dot-kiem-ke/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public ResponseEntity<ApiResponse<DotKiemKeResponse>> getDotKiemKeById(@PathVariable Long id) {
        DotKiemKeResponse response = kiemKeService.getDotKiemKeById(id);
        return ResponseEntity.ok(ApiResponse.success(response));
    }
    
    @GetMapping("/dot-kiem-ke/{id}/chi-tiet")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public ResponseEntity<ApiResponse<List<ChiTietKiemKeResponse>>> getChiTietKiemKe(@PathVariable Long id) {
        List<ChiTietKiemKeResponse> response = kiemKeService.getChiTietKiemKe(id);
        return ResponseEntity.ok(ApiResponse.success(response));
    }
    
    @PostMapping("/kiem-tra")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public ResponseEntity<ApiResponse<ChiTietKiemKeResponse>> kiemTraTaiSan(
            @RequestBody KiemKeRequest request,
            Authentication authentication) {
        Long nguoidungId = getNguoidungIdFromAuthentication(authentication);
        ChiTietKiemKeResponse response = kiemKeService.kiemTraTaiSan(request, nguoidungId);
        return ResponseEntity.ok(ApiResponse.success(response));
    }
    
    @PutMapping("/dot-kiem-ke/{id}/dong")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('PERM_KIEMKE')")
    public ResponseEntity<ApiResponse<DotKiemKeResponse>> dongDotKiemKe(@PathVariable Long id) {
        DotKiemKeResponse response = kiemKeService.dongDotKiemKe(id);
        return ResponseEntity.ok(ApiResponse.success(response));
    }
    
    /**
     * Export báo cáo đợt kiểm kê ra file Word
     * GET /kiem-ke/dot-kiem-ke/{id}/export-word
     */
    @GetMapping("/dot-kiem-ke/{id}/export-word")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public ResponseEntity<byte[]> exportDotKiemKeToWord(@PathVariable Long id) {
        try {
            DotKiemKeResponse dotKiemKe = kiemKeService.getDotKiemKeById(id);
            byte[] wordFile = kiemKeExportService.exportDotKiemKeToWord(id);
            
            // Tạo tên file
            String filename = "BaoCaoKiemKe_" + dotKiemKe.getTendot().replaceAll("[^a-zA-Z0-9]", "_") + ".docx";
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", filename);
            headers.setContentLength(wordFile.length);
            
            return ResponseEntity.ok()
                    .headers(headers)
                    .body(wordFile);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }
    
    // ========== API MỚI CHO KIỂM KÊ TRỰC QUAN ==========
    
    /**
     * API 1: Lấy danh sách tài sản theo phòng để hiển thị trực quan
     * GET /kiem-ke/{dotkiemkeId}/phong/{vitriId}/tai-san
     */
    @GetMapping("/{dotkiemkeId}/phong/{vitriId}/tai-san")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public ResponseEntity<ApiResponse<List<TaiSanKiemKeResponse>>> getDanhSachTaiSanTheoPhong(
            @PathVariable Long dotkiemkeId,
            @PathVariable Integer vitriId) {
        List<TaiSanKiemKeResponse> response = kiemKeVisualService.getDanhSachTaiSanTheoPhong(dotkiemkeId, vitriId);
        return ResponseEntity.ok(ApiResponse.success(response));
    }
    
    /**
     * API 2: Quét nhanh tài sản - tự động cập nhật trạng thái
     * POST /kiem-ke/quet-nhanh
     */
    @PostMapping("/quet-nhanh")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public ResponseEntity<ApiResponse<QuetNhanhResponse>> quetNhanhTaiSan(
            @Valid @RequestBody QuetNhanhRequest request,
            Authentication authentication) {
        Long nguoidungId = getNguoidungIdFromAuthentication(authentication);
        QuetNhanhResponse response = kiemKeVisualService.quetNhanhTaiSan(request, nguoidungId);
        return ResponseEntity.ok(ApiResponse.success(response));
    }
    
    /**
     * API 3: Lấy danh sách tài sản chưa kiểm (thiếu)
     * GET /kiem-ke/{dotkiemkeId}/phong/{vitriId}/thieu
     */
    @GetMapping("/{dotkiemkeId}/phong/{vitriId}/thieu")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public ResponseEntity<ApiResponse<List<TaiSanKiemKeResponse>>> getDanhSachTaiSanThieu(
            @PathVariable Long dotkiemkeId,
            @PathVariable Integer vitriId) {
        List<TaiSanKiemKeResponse> response = kiemKeVisualService.getDanhSachTaiSanThieu(dotkiemkeId, vitriId);
        return ResponseEntity.ok(ApiResponse.success(response));
    }
    
    /**
     * API 4: Lấy danh sách tài sản dư/lạc phòng
     * GET /kiem-ke/{dotkiemkeId}/tai-san-du
     */
    @GetMapping("/{dotkiemkeId}/tai-san-du")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public ResponseEntity<ApiResponse<List<TaiSanKiemKeResponse>>> getDanhSachTaiSanDu(
            @PathVariable Long dotkiemkeId) {
        List<TaiSanKiemKeResponse> response = kiemKeVisualService.getDanhSachTaiSanDu(dotkiemkeId);
        return ResponseEntity.ok(ApiResponse.success(response));
    }
    
    /**
     * API 5: Lấy thống kê kiểm kê theo phòng
     * GET /kiem-ke/{dotkiemkeId}/phong/{vitriId}/thong-ke
     */
    @GetMapping("/{dotkiemkeId}/phong/{vitriId}/thong-ke")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public ResponseEntity<ApiResponse<ThongKePhongResponse>> getThongKePhong(
            @PathVariable Long dotkiemkeId,
            @PathVariable Integer vitriId) {
        ThongKePhongResponse response = kiemKeVisualService.getThongKePhong(dotkiemkeId, vitriId);
        return ResponseEntity.ok(ApiResponse.success(response));
    }
    
    /**
     * API 6: Chuyển tài sản về đúng phòng
     * PUT /kiem-ke/{dotkiemkeId}/tai-san/{taisanId}/chuyen-phong
     */
    @PutMapping("/{dotkiemkeId}/tai-san/{taisanId}/chuyen-phong")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public ResponseEntity<ApiResponse<TaiSanKiemKeResponse>> chuyenTaiSanVePhong(
            @PathVariable Long dotkiemkeId,
            @PathVariable Long taisanId,
            @RequestParam Integer vitriMoiId,
            Authentication authentication) {
        Long nguoidungId = getNguoidungIdFromAuthentication(authentication);
        TaiSanKiemKeResponse response = kiemKeVisualService.chuyenTaiSanVePhong(
                dotkiemkeId, taisanId, vitriMoiId, nguoidungId);
        return ResponseEntity.ok(ApiResponse.success(response));
    }
    
    /**
     * Helper method to get nguoidungId from authentication
     */
    private Long getNguoidungIdFromAuthentication(Authentication authentication) {
        String username = authentication.getName();
        NguoiDung nguoiDung = nguoiDungRepository.findByTendangnhap(username)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người dùng"));
        return nguoiDung.getNguoidungId();
    }
}

