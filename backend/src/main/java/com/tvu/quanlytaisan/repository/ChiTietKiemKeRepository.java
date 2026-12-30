package com.tvu.quanlytaisan.repository;

import com.tvu.quanlytaisan.entity.ChiTietKiemKe;
import com.tvu.quanlytaisan.enums.KetQuaKiemKe;
import com.tvu.quanlytaisan.enums.LoaiPhatHien;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ChiTietKiemKeRepository extends JpaRepository<ChiTietKiemKe, Long> {
    List<ChiTietKiemKe> findByDotkiemkeDotkiemkeId(Long dotkiemkeId);
    
    Optional<ChiTietKiemKe> findByDotkiemkeDotkiemkeIdAndTaisanTaisanId(Long dotkiemkeId, Long taisanId);
    
    Long countByDotkiemkeDotkiemkeId(Long dotkiemkeId);
    
    Long countByDotkiemkeDotkiemkeIdAndKetqua(Long dotkiemkeId, KetQuaKiemKe ketqua);
    
    @Query("SELECT COUNT(c) FROM ChiTietKiemKe c WHERE c.dotkiemke.dotkiemkeId = :dotkiemkeId AND c.ketqua != 'CHUAKIEM'")
    Long countDaKiem(@Param("dotkiemkeId") Long dotkiemkeId);
    
    // ========== QUERY MỚI CHO KIỂM KÊ TRỰC QUAN ==========
    
    /**
     * Lấy danh sách tài sản theo đợt kiểm kê và vị trí
     */
    @Query("SELECT c FROM ChiTietKiemKe c " +
           "JOIN FETCH c.taisan t " +
           "LEFT JOIN FETCH t.loaitaisan " +
           "LEFT JOIN FETCH t.vitri v " +
           "LEFT JOIN FETCH v.donvi " +
           "LEFT JOIN FETCH c.vitrithucte vt " +
           "LEFT JOIN FETCH vt.donvi " +
           "LEFT JOIN FETCH c.nguoidung " +
           "WHERE c.dotkiemke.dotkiemkeId = :dotkiemkeId " +
           "AND t.vitri.vitriId = :vitriId " +
           "ORDER BY c.ketqua ASC, t.mataisan ASC")
    List<ChiTietKiemKe> findByDotkiemkeAndVitri(
        @Param("dotkiemkeId") Long dotkiemkeId, 
        @Param("vitriId") Integer vitriId
    );
    
    /**
     * Lấy danh sách tài sản chưa kiểm theo đợt và vị trí
     */
    @Query("SELECT c FROM ChiTietKiemKe c " +
           "JOIN FETCH c.taisan t " +
           "LEFT JOIN FETCH t.loaitaisan " +
           "LEFT JOIN FETCH t.vitri v " +
           "WHERE c.dotkiemke.dotkiemkeId = :dotkiemkeId " +
           "AND t.vitri.vitriId = :vitriId " +
           "AND c.ketqua = 'CHUAKIEM' " +
           "ORDER BY t.mataisan ASC")
    List<ChiTietKiemKe> findTaiSanChuaKiem(
        @Param("dotkiemkeId") Long dotkiemkeId, 
        @Param("vitriId") Integer vitriId
    );
    
    /**
     * Lấy danh sách tài sản lạc phòng (không thuộc vị trí đang kiểm kê)
     */
    @Query("SELECT c FROM ChiTietKiemKe c " +
           "JOIN FETCH c.taisan t " +
           "LEFT JOIN FETCH t.loaitaisan " +
           "LEFT JOIN FETCH t.vitri v " +
           "LEFT JOIN FETCH v.donvi " +
           "WHERE c.dotkiemke.dotkiemkeId = :dotkiemkeId " +
           "AND c.loaiphatthien = :loaiPhatHien " +
           "ORDER BY t.mataisan ASC")
    List<ChiTietKiemKe> findByDotkiemkeAndLoaiPhatHien(
        @Param("dotkiemkeId") Long dotkiemkeId, 
        @Param("loaiPhatHien") LoaiPhatHien loaiPhatHien
    );
    
    /**
     * Đếm số tài sản đã quét theo vị trí
     */
    @Query("SELECT COUNT(c) FROM ChiTietKiemKe c " +
           "WHERE c.dotkiemke.dotkiemkeId = :dotkiemkeId " +
           "AND c.taisan.vitri.vitriId = :vitriId " +
           "AND c.ketqua != 'CHUAKIEM'")
    Long countDaQuetByVitri(
        @Param("dotkiemkeId") Long dotkiemkeId, 
        @Param("vitriId") Integer vitriId
    );
    
    /**
     * Đếm tổng số tài sản theo vị trí
     */
    @Query("SELECT COUNT(c) FROM ChiTietKiemKe c " +
           "WHERE c.dotkiemke.dotkiemkeId = :dotkiemkeId " +
           "AND c.taisan.vitri.vitriId = :vitriId")
    Long countTongTaiSanByVitri(
        @Param("dotkiemkeId") Long dotkiemkeId, 
        @Param("vitriId") Integer vitriId
    );
    
    /**
     * Lấy danh sách tài sản thiếu (đánh dấu THIEU)
     */
    @Query("SELECT c FROM ChiTietKiemKe c " +
           "JOIN FETCH c.taisan t " +
           "LEFT JOIN FETCH t.loaitaisan " +
           "LEFT JOIN FETCH t.vitri v " +
           "WHERE c.dotkiemke.dotkiemkeId = :dotkiemkeId " +
           "AND t.vitri.vitriId = :vitriId " +
           "AND c.ketqua = 'THIEU' " +
           "ORDER BY t.mataisan ASC")
    List<ChiTietKiemKe> findTaiSanThieu(
        @Param("dotkiemkeId") Long dotkiemkeId, 
        @Param("vitriId") Integer vitriId
    );
}

