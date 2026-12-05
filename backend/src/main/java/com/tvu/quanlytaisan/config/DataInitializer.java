package com.tvu.quanlytaisan.config;

import com.tvu.quanlytaisan.entity.NguoiDung;
import com.tvu.quanlytaisan.entity.TrangThaiTaiSan;
import com.tvu.quanlytaisan.enums.VaiTro;
import com.tvu.quanlytaisan.repository.NguoiDungRepository;
import com.tvu.quanlytaisan.repository.TrangThaiTaiSanRepository;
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
    private final PasswordEncoder passwordEncoder;
    
    @Override
    public void run(String... args) {
        // Khởi tạo trạng thái tài sản nếu chưa có
        initTrangThaiTaiSan();
        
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
}
