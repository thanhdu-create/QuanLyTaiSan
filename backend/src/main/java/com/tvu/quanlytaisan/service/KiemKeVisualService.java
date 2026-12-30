package com.tvu.quanlytaisan.service;

import com.tvu.quanlytaisan.dto.request.QuetNhanhRequest;
import com.tvu.quanlytaisan.dto.response.QuetNhanhResponse;
import com.tvu.quanlytaisan.dto.response.TaiSanKiemKeResponse;
import com.tvu.quanlytaisan.dto.response.ThongKePhongResponse;
import com.tvu.quanlytaisan.entity.*;
import com.tvu.quanlytaisan.enums.KetQuaKiemKe;
import com.tvu.quanlytaisan.enums.LoaiPhatHien;
import com.tvu.quanlytaisan.enums.LoaiSoHuu;
import com.tvu.quanlytaisan.enums.TrangThaiDotKiemKe;
import com.tvu.quanlytaisan.exception.BadRequestException;
import com.tvu.quanlytaisan.exception.ResourceNotFoundException;
import com.tvu.quanlytaisan.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Service xử lý kiểm kê theo phòng với UI trực quan
 * - Hiển thị danh sách tài sản theo phòng
 * - Quét nhanh và tự động cập nhật trạng thái
 * - Phát hiện tài sản lạc phòng/dư
 * - Thống kê theo phòng
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class KiemKeVisualService {
    
    private final DotKiemKeRepository dotKiemKeRepository;
    private final ChiTietKiemKeRepository chiTietKiemKeRepository;
    private final TaiSanRepository taiSanRepository;
    private final ViTriRepository viTriRepository;
    private final NguoiDungRepository nguoiDungRepository;
    
    /**
     * Lấy danh sách tài sản theo phòng để hiển thị trực quan
     */
    @Transactional(readOnly = true)
    public List<TaiSanKiemKeResponse> getDanhSachTaiSanTheoPhong(Long dotkiemkeId, Integer vitriId) {
        log.info("Lấy danh sách tài sản - Đợt: {}, Phòng: {}", dotkiemkeId, vitriId);
        
        // Validate đợt kiểm kê
        DotKiemKe dotKiemKe = dotKiemKeRepository.findById(dotkiemkeId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đợt kiểm kê"));
        
        // Validate vị trí
        ViTri viTri = viTriRepository.findById(vitriId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy vị trí/phòng"));
        
        // Lấy danh sách chi tiết kiểm kê theo phòng
        List<ChiTietKiemKe> danhSach = chiTietKiemKeRepository.findByDotkiemkeAndVitri(dotkiemkeId, vitriId);
        
        return danhSach.stream()
                .map(this::convertToTaiSanKiemKeResponse)
                .collect(Collectors.toList());
    }
    
    /**
     * Quét nhanh tài sản - tự động xác định trạng thái
     */
    @Transactional
    public QuetNhanhResponse quetNhanhTaiSan(QuetNhanhRequest request, Long nguoidungId) {
        log.info("Quét nhanh tài sản - Mã gốc: {}, Đợt: {}, Vị trí hiện tại: {}", 
                request.getMataisan(), request.getDotkiemkeId(), request.getVitriHienTaiId());
        
        // 1. Validate đợt kiểm kê
        DotKiemKe dotKiemKe = dotKiemKeRepository.findById(request.getDotkiemkeId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đợt kiểm kê"));
        
        if (dotKiemKe.getTrangthai() == TrangThaiDotKiemKe.DADONG) {
            throw new BadRequestException("Đợt kiểm kê đã đóng, không thể cập nhật");
        }
        
        // 2. Làm sạch mã tài sản (xử lý các ký tự thừa từ QR scan)
        String mataisan = cleanMaTaiSan(request.getMataisan());
        log.info("Mã sau khi làm sạch: {}", mataisan);
        
        // 3. Tìm tài sản theo mã
        TaiSan taiSan = taiSanRepository.findByMataisan(mataisan)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy tài sản với mã: " + mataisan));
        
        // 3. Lấy người dùng
        NguoiDung nguoiDung = nguoiDungRepository.findById(nguoidungId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người dùng"));
        
        // 4. Tìm hoặc tạo chi tiết kiểm kê
        ChiTietKiemKe chiTiet = chiTietKiemKeRepository
                .findByDotkiemkeDotkiemkeIdAndTaisanTaisanId(request.getDotkiemkeId(), taiSan.getTaisanId())
                .orElseGet(() -> {
                    ChiTietKiemKe newChiTiet = new ChiTietKiemKe();
                    newChiTiet.setDotkiemke(dotKiemKe);
                    newChiTiet.setTaisan(taiSan);
                    return newChiTiet;
                });
        
        // 5. Xác định loại phát hiện và kết quả
        KetQuaKiemKe ketqua;
        LoaiPhatHien loaiPhatHien;
        String canhBao = null;
        boolean lacPhong = false;
        
        Integer vitriDangKyId = taiSan.getVitri() != null ? taiSan.getVitri().getVitriId() : null;
        Integer vitriHienTaiId = request.getVitriHienTaiId();
        
        if (vitriDangKyId == null) {
            // Tài sản chưa có vị trí đăng ký
            ketqua = KetQuaKiemKe.CO;
            loaiPhatHien = LoaiPhatHien.KHONGTHEODOTKIEMKE;
            canhBao = "Tài sản chưa được phân bổ vị trí";
        } else if (vitriHienTaiId == null) {
            // Không xác định được vị trí đang kiểm kê
            ketqua = KetQuaKiemKe.CO;
            loaiPhatHien = LoaiPhatHien.DUNGVITRI;
        } else if (vitriDangKyId.equals(vitriHienTaiId)) {
            // Tài sản đúng vị trí
            ketqua = KetQuaKiemKe.CO;
            loaiPhatHien = LoaiPhatHien.DUNGVITRI;
        } else {
            // Tài sản không đúng vị trí
            ketqua = KetQuaKiemKe.LECHVITRI;
            loaiPhatHien = LoaiPhatHien.LACPHONG;
            lacPhong = true;
            
            ViTri viTriDangKy = viTriRepository.findById(vitriDangKyId).orElse(null);
            ViTri viTriHienTai = viTriRepository.findById(vitriHienTaiId).orElse(null);
            
            String tenPhongDangKy = viTriDangKy != null ? viTriDangKy.getTenvitri() : "Không rõ";
            String tenPhongHienTai = viTriHienTai != null ? viTriHienTai.getTenvitri() : "Không rõ";
            
            canhBao = String.format("Tài sản thuộc %s, đang quét tại %s", tenPhongDangKy, tenPhongHienTai);
            
            // Cập nhật vị trí thực tế
            chiTiet.setVitrithucte(viTriHienTai);
        }
        
        // 6. Cập nhật chi tiết kiểm kê
        chiTiet.setKetqua(ketqua);
        chiTiet.setLoaiphatthien(loaiPhatHien);
        chiTiet.setNguoidung(nguoiDung);
        chiTiet.setThoigiankiem(LocalDateTime.now());
        
        ChiTietKiemKe saved = chiTietKiemKeRepository.save(chiTiet);
        
        // 7. Build response
        return QuetNhanhResponse.builder()
                .success(true)
                .message(lacPhong ? "Tài sản lạc phòng!" : "Quét thành công!")
                .taisanId(taiSan.getTaisanId())
                .mataisan(taiSan.getMataisan())
                .tentaisan(taiSan.getTentaisan())
                .ketqua(ketqua)
                .loaiphatthien(loaiPhatHien)
                .vitriDangKy(taiSan.getVitri() != null ? taiSan.getVitri().getTenvitri() : null)
                .vitriDangKiem(request.getVitriHienTaiId() != null 
                        ? viTriRepository.findById(request.getVitriHienTaiId())
                                .map(ViTri::getTenvitri).orElse(null) 
                        : null)
                .lacPhong(lacPhong)
                .canhBao(canhBao)
                .build();
    }
    
    /**
     * Lấy danh sách tài sản chưa kiểm (thiếu)
     */
    @Transactional(readOnly = true)
    public List<TaiSanKiemKeResponse> getDanhSachTaiSanThieu(Long dotkiemkeId, Integer vitriId) {
        log.info("Lấy danh sách tài sản thiếu - Đợt: {}, Phòng: {}", dotkiemkeId, vitriId);
        
        List<ChiTietKiemKe> danhSachChuaKiem = chiTietKiemKeRepository.findTaiSanChuaKiem(dotkiemkeId, vitriId);
        
        return danhSachChuaKiem.stream()
                .map(this::convertToTaiSanKiemKeResponse)
                .collect(Collectors.toList());
    }
    
    /**
     * Lấy danh sách tài sản dư/lạc phòng
     */
    @Transactional(readOnly = true)
    public List<TaiSanKiemKeResponse> getDanhSachTaiSanDu(Long dotkiemkeId) {
        log.info("Lấy danh sách tài sản lạc phòng - Đợt: {}", dotkiemkeId);
        
        List<ChiTietKiemKe> danhSachLacPhong = chiTietKiemKeRepository
                .findByDotkiemkeAndLoaiPhatHien(dotkiemkeId, LoaiPhatHien.LACPHONG);
        
        return danhSachLacPhong.stream()
                .map(this::convertToTaiSanKiemKeResponse)
                .collect(Collectors.toList());
    }
    
    /**
     * Lấy thống kê kiểm kê theo phòng
     */
    @Transactional(readOnly = true)
    public ThongKePhongResponse getThongKePhong(Long dotkiemkeId, Integer vitriId) {
        log.info("Lấy thống kê phòng - Đợt: {}, Phòng: {}", dotkiemkeId, vitriId);
        
        ViTri viTri = viTriRepository.findById(vitriId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy vị trí/phòng"));
        
        Long tongTaiSan = chiTietKiemKeRepository.countTongTaiSanByVitri(dotkiemkeId, vitriId);
        Long daQuet = chiTietKiemKeRepository.countDaQuetByVitri(dotkiemkeId, vitriId);
        Long chuaQuet = tongTaiSan - daQuet;
        
        // Đếm theo kết quả
        Long coMatDungViTri = countByViTriAndKetQua(dotkiemkeId, vitriId, KetQuaKiemKe.CO);
        Long coMatLechViTri = countByViTriAndKetQua(dotkiemkeId, vitriId, KetQuaKiemKe.LECHVITRI);
        Long thieu = countByViTriAndKetQua(dotkiemkeId, vitriId, KetQuaKiemKe.THIEU);
        
        // Đếm tài sản lạc phòng (quét được nhưng không thuộc phòng này)
        Long taiSanLacPhong = countByViTriAndLoaiPhatHien(dotkiemkeId, vitriId, LoaiPhatHien.LACPHONG);
        
        // Tính tỷ lệ
        double tyLeHoanThanh = tongTaiSan > 0 ? (daQuet * 100.0 / tongTaiSan) : 0.0;
        double tyLeChinhXac = tongTaiSan > 0 ? (coMatDungViTri * 100.0 / tongTaiSan) : 0.0;
        
        return ThongKePhongResponse.builder()
                .vitriId(vitriId)
                .tenvitri(viTri.getTenvitri())
                .tendonvi(viTri.getDonvi() != null ? viTri.getDonvi().getTendonvi() : null)
                .tongTaiSan(tongTaiSan)
                .daQuet(daQuet)
                .chuaQuet(chuaQuet)
                .coMatDungViTri(coMatDungViTri)
                .coMatLechViTri(coMatLechViTri)
                .thieu(thieu)
                .taiSanLacPhong(taiSanLacPhong)
                .tyLeHoanThanh(Math.round(tyLeHoanThanh * 100.0) / 100.0)
                .tyLeChinhXac(Math.round(tyLeChinhXac * 100.0) / 100.0)
                .hoanThanh(daQuet.equals(tongTaiSan))
                .build();
    }
    
    /**
     * Chuyển tài sản về đúng phòng (cập nhật vị trí)
     */
    @Transactional
    public TaiSanKiemKeResponse chuyenTaiSanVePhong(Long dotkiemkeId, Long taisanId, Integer vitriMoiId, Long nguoidungId) {
        log.info("Chuyển tài sản {} về phòng {}", taisanId, vitriMoiId);
        
        TaiSan taiSan = taiSanRepository.findById(taisanId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài sản"));
        
        ViTri viTriMoi = viTriRepository.findById(vitriMoiId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy vị trí mới"));
        
        // Cập nhật vị trí tài sản
        taiSan.setVitri(viTriMoi);
        taiSanRepository.save(taiSan);
        
        // Cập nhật chi tiết kiểm kê
        ChiTietKiemKe chiTiet = chiTietKiemKeRepository
                .findByDotkiemkeDotkiemkeIdAndTaisanTaisanId(dotkiemkeId, taisanId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy chi tiết kiểm kê"));
        
        chiTiet.setLoaiphatthien(LoaiPhatHien.DUNGVITRI);
        chiTiet.setVitrithucte(null);
        ChiTietKiemKe saved = chiTietKiemKeRepository.save(chiTiet);
        
        return convertToTaiSanKiemKeResponse(saved);
    }
    
    // =========== HELPER METHODS ===========
    
    private TaiSanKiemKeResponse convertToTaiSanKiemKeResponse(ChiTietKiemKe chiTiet) {
        TaiSan taiSan = chiTiet.getTaisan();
        
        return TaiSanKiemKeResponse.builder()
                .taisanId(taiSan.getTaisanId())
                .mataisan(taiSan.getMataisan())
                .tentaisan(taiSan.getTentaisan())
                .tenloai(taiSan.getLoaitaisan() != null ? taiSan.getLoaitaisan().getTenloai() : null)
                .vitriId(taiSan.getVitri() != null ? taiSan.getVitri().getVitriId() : null)
                .tenvitri(taiSan.getVitri() != null ? taiSan.getVitri().getTenvitri() : null)
                .tendonvi(taiSan.getVitri() != null && taiSan.getVitri().getDonvi() != null 
                        ? taiSan.getVitri().getDonvi().getTendonvi() : null)
                .loaisohuu(taiSan.getLoaisohuu())
                .chitietkiemkeId(chiTiet.getChitietkiemkeId())
                .ketqua(chiTiet.getKetqua())
                .loaiphatthien(chiTiet.getLoaiphatthien())
                .vitrithucteId(chiTiet.getVitrithucte() != null ? chiTiet.getVitrithucte().getVitriId() : null)
                .tenvitrithucte(chiTiet.getVitrithucte() != null ? chiTiet.getVitrithucte().getTenvitri() : null)
                .tendonvithucte(chiTiet.getVitrithucte() != null && chiTiet.getVitrithucte().getDonvi() != null 
                        ? chiTiet.getVitrithucte().getDonvi().getTendonvi() : null)
                .nguoidungId(chiTiet.getNguoidung() != null ? chiTiet.getNguoidung().getNguoidungId() : null)
                .hotennguoikiem(chiTiet.getNguoidung() != null ? chiTiet.getNguoidung().getHoten() : null)
                .thoigiankiem(chiTiet.getThoigiankiem())
                .daQuet(chiTiet.getKetqua() != KetQuaKiemKe.CHUAKIEM)
                .lacPhong(chiTiet.getLoaiphatthien() == LoaiPhatHien.LACPHONG)
                .batBuocKiemKe(taiSan.getLoaisohuu() == LoaiSoHuu.DONVI)
                .build();
    }
    
    private Long countByViTriAndKetQua(Long dotkiemkeId, Integer vitriId, KetQuaKiemKe ketqua) {
        return chiTietKiemKeRepository.findByDotkiemkeAndVitri(dotkiemkeId, vitriId)
                .stream()
                .filter(c -> c.getKetqua() == ketqua)
                .count();
    }
    
    private Long countByViTriAndLoaiPhatHien(Long dotkiemkeId, Integer vitriId, LoaiPhatHien loaiPhatHien) {
        return chiTietKiemKeRepository.findByDotkiemkeAndVitri(dotkiemkeId, vitriId)
                .stream()
                .filter(c -> c.getLoaiphatthien() == loaiPhatHien)
                .count();
    }
    
    /**
     * Làm sạch mã tài sản từ QR scan
     * - Trim khoảng trắng và ký tự xuống dòng
     * - Remove ký tự đặc biệt
     * - Uppercase để đảm bảo khớp với DB
     */
    private String cleanMaTaiSan(String mataisan) {
        if (mataisan == null) {
            return null;
        }
        
        // 1. Trim khoảng trắng và các ký tự điều khiển
        String cleaned = mataisan.trim();
        
        // 2. Remove line breaks, tabs, và các ký tự whitespace khác
        cleaned = cleaned.replaceAll("[\\r\\n\\t\\s]+", "");
        
        // 3. Uppercase để khớp với convention trong DB
        // (Nếu DB lưu lowercase thì bỏ bước này)
        cleaned = cleaned.toUpperCase();
        
        log.debug("cleanMaTaiSan: '{}' -> '{}'", mataisan, cleaned);
        
        return cleaned;
    }
}
