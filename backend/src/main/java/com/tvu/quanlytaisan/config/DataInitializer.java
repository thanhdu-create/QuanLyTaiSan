package com.tvu.quanlytaisan.config;

import com.tvu.quanlytaisan.entity.DonVi;
import com.tvu.quanlytaisan.entity.LoaiTaiSan;
import com.tvu.quanlytaisan.entity.NguoiDung;
import com.tvu.quanlytaisan.entity.TrangThaiTaiSan;
import com.tvu.quanlytaisan.entity.ViTri;
import com.tvu.quanlytaisan.enums.VaiTro;
import com.tvu.quanlytaisan.repository.DonViRepository;
import com.tvu.quanlytaisan.repository.LoaiTaiSanRepository;
import com.tvu.quanlytaisan.repository.NguoiDungRepository;
import com.tvu.quanlytaisan.repository.TrangThaiTaiSanRepository;
import com.tvu.quanlytaisan.repository.ViTriRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {
    
    private final NguoiDungRepository nguoiDungRepository;
    private final TrangThaiTaiSanRepository trangThaiTaiSanRepository;
    private final DonViRepository donViRepository;
    private final ViTriRepository viTriRepository;
    private final LoaiTaiSanRepository loaiTaiSanRepository;
    private final PasswordEncoder passwordEncoder;
    
    @Override
    public void run(String... args) {
        log.info("🚀 Bắt đầu khởi tạo dữ liệu...");
        
        // Khởi tạo trạng thái tài sản
        initTrangThaiTaiSan();
        
        // Khởi tạo đơn vị
        initDonVi();
        
        // Khởi tạo vị trí
        initViTri();
        
        // Khởi tạo loại tài sản
        initLoaiTaiSan();
        
        // Khởi tạo người dùng
        initNguoiDung();
        
        log.info("✅ Hoàn tất khởi tạo dữ liệu!");
    }
    
    private void initTrangThaiTaiSan() {
        if (trangThaiTaiSanRepository.count() == 0) {
            log.info("🔧 Khởi tạo dữ liệu Trạng thái tài sản...");
            
            TrangThaiTaiSan[] trangThais = {
                new TrangThaiTaiSan(null, "IN_USE", "Đang sử dụng"),
                new TrangThaiTaiSan(null, "AVAILABLE", "Còn trống"),
                new TrangThaiTaiSan(null, "MAINTENANCE", "Đang bảo trì"),
                new TrangThaiTaiSan(null, "BROKEN", "Hư hỏng")
            };
            
            for (TrangThaiTaiSan tt : trangThais) {
                trangThaiTaiSanRepository.save(tt);
                log.info("  ✅ Created: {} - {}", tt.getMatrangthai(), tt.getTentrangthai());
            }
            
            log.info("✅ Đã khởi tạo {} trạng thái tài sản", trangThais.length);
        } else {
            log.info("ℹ️ Trạng thái tài sản đã tồn tại ({} records)", trangThaiTaiSanRepository.count());
        }
    }
    
    private void initDonVi() {
        if (donViRepository.count() == 0) {
            log.info("🔧 Khởi tạo dữ liệu Đơn vị...");
            
            DonVi[] donVis = {
                createDonVi("DV001", "Phòng Hành chính"),
                createDonVi("DV002", "Phòng Kế toán"),
                createDonVi("DV003", "Phòng Kỹ thuật"),
                createDonVi("DV004", "Phòng Nhân sự"),
                createDonVi("DV005", "Kho tổng")
            };
            
            for (DonVi dv : donVis) {
                donViRepository.save(dv);
                log.info("  ✅ Created: {} - {}", dv.getMadonvi(), dv.getTendonvi());
            }
            
            log.info("✅ Đã khởi tạo {} đơn vị", donVis.length);
        } else {
            log.info("ℹ️ Đơn vị đã tồn tại ({} records)", donViRepository.count());
        }
    }
    
    private void initViTri() {
        if (viTriRepository.count() == 0 && donViRepository.count() > 0) {
            log.info("🔧 Khởi tạo dữ liệu Vị trí...");
            
            // Lấy các đơn vị đã tạo
            DonVi dvHanhChinh = donViRepository.findByMadonvi("DV001").orElse(null);
            DonVi dvKeToan = donViRepository.findByMadonvi("DV002").orElse(null);
            DonVi dvKyThuat = donViRepository.findByMadonvi("DV003").orElse(null);
            DonVi dvKho = donViRepository.findByMadonvi("DV005").orElse(null);
            
            if (dvHanhChinh != null) {
                viTriRepository.save(createViTri("VT001", "Phòng 101", dvHanhChinh));
                viTriRepository.save(createViTri("VT002", "Phòng 102", dvHanhChinh));
                log.info("  ✅ Created vị trí cho: {}", dvHanhChinh.getTendonvi());
            }
            
            if (dvKeToan != null) {
                viTriRepository.save(createViTri("VT003", "Phòng 201", dvKeToan));
                viTriRepository.save(createViTri("VT004", "Phòng 202", dvKeToan));
                log.info("  ✅ Created vị trí cho: {}", dvKeToan.getTendonvi());
            }
            
            if (dvKyThuat != null) {
                viTriRepository.save(createViTri("VT005", "Phòng 301", dvKyThuat));
                viTriRepository.save(createViTri("VT006", "Phòng 302", dvKyThuat));
                log.info("  ✅ Created vị trí cho: {}", dvKyThuat.getTendonvi());
            }
            
            if (dvKho != null) {
                viTriRepository.save(createViTri("VT007", "Khu vực A", dvKho));
                viTriRepository.save(createViTri("VT008", "Khu vực B", dvKho));
                log.info("  ✅ Created vị trí cho: {}", dvKho.getTendonvi());
            }
            
            log.info("✅ Đã khởi tạo {} vị trí", viTriRepository.count());
        } else {
            log.info("ℹ️ Vị trí đã tồn tại ({} records) hoặc chưa có đơn vị", viTriRepository.count());
        }
    }
    
    private void initLoaiTaiSan() {
        if (loaiTaiSanRepository.count() == 0) {
            log.info("🔧 Khởi tạo dữ liệu Loại tài sản...");
            
            String[] loais = {
                "Máy tính",
                "Bàn ghế",
                "Điều hòa",
                "Máy in",
                "Tủ tài liệu",
                "Điện thoại"
            };
            
            for (String tenloai : loais) {
                LoaiTaiSan loai = new LoaiTaiSan();
                loai.setTenloai(tenloai);
                loaiTaiSanRepository.save(loai);
                log.info("  ✅ Created: {}", tenloai);
            }
            
            log.info("✅ Đã khởi tạo {} loại tài sản", loais.length);
        } else {
            log.info("ℹ️ Loại tài sản đã tồn tại ({} records)", loaiTaiSanRepository.count());
        }
    }
    
    private void initNguoiDung() {
        // Tạo user admin mặc định nếu chưa có
        if (!nguoiDungRepository.existsByTendangnhap("admin")) {
            NguoiDung admin = new NguoiDung();
            admin.setTendangnhap("admin");
            admin.setMatkhaumahoa(passwordEncoder.encode("admin123"));
            admin.setHoten("Administrator");
            admin.setEmail("admin@quanlytaisan.com");
            admin.setVaitro(VaiTro.ADMIN);
            admin.setHoatdong(true);
            
            nguoiDungRepository.save(admin);
            log.info("✅ Created default admin user: admin/admin123");
        }
        
        // Tạo user thường mặc định
        if (!nguoiDungRepository.existsByTendangnhap("user")) {
            NguoiDung user = new NguoiDung();
            user.setTendangnhap("user");
            user.setMatkhaumahoa(passwordEncoder.encode("user123"));
            user.setHoten("User Demo");
            user.setEmail("user@quanlytaisan.com");
            user.setVaitro(VaiTro.USER);
            user.setHoatdong(true);
            
            nguoiDungRepository.save(user);
            log.info("✅ Created default user: user/user123");
        }
    }
    
    private DonVi createDonVi(String madonvi, String tendonvi) {
        DonVi dv = new DonVi();
        dv.setMadonvi(madonvi);
        dv.setTendonvi(tendonvi);
        return dv;
    }
    
    private ViTri createViTri(String mavitri, String tenvitri, DonVi donvi) {
        ViTri vt = new ViTri();
        vt.setMavitri(mavitri);
        vt.setTenvitri(tenvitri);
        vt.setDonvi(donvi);
        return vt;
    }
}

