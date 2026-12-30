package com.tvu.quanlytaisan.service;

import com.tvu.quanlytaisan.dto.response.ChiTietKiemKeResponse;
import com.tvu.quanlytaisan.dto.response.DotKiemKeResponse;
import com.tvu.quanlytaisan.enums.KetQuaKiemKe;
import lombok.RequiredArgsConstructor;
import org.apache.poi.xwpf.usermodel.*;
import org.openxmlformats.schemas.wordprocessingml.x2006.main.*;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.math.BigInteger;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
public class KiemKeExportService {
    
    private final KiemKeService kiemKeService;
    
    public byte[] exportDotKiemKeToWord(Long dotkiemkeId) throws IOException {
        // Lấy thông tin đợt kiểm kê và chi tiết
        DotKiemKeResponse dotKiemKe = kiemKeService.getDotKiemKeById(dotkiemkeId);
        List<ChiTietKiemKeResponse> chiTietList = kiemKeService.getChiTietKiemKe(dotkiemkeId);
        
        // Tạo document Word
        XWPFDocument document = new XWPFDocument();
        
        // Tiêu đề
        XWPFParagraph titlePara = document.createParagraph();
        titlePara.setAlignment(ParagraphAlignment.CENTER);
        XWPFRun titleRun = titlePara.createRun();
        titleRun.setText("BÁO CÁO KẾT QUẢ KIỂM KÊ TÀI SẢN");
        titleRun.setBold(true);
        titleRun.setFontSize(16);
        titleRun.setFontFamily("Times New Roman");
        
        // Thông tin đợt kiểm kê
        addParagraph(document, "");
        addParagraph(document, "I. THÔNG TIN ĐỢT KIỂM KÊ", true, 14);
        addParagraph(document, "");
        addParagraph(document, "Tên đợt kiểm kê: " + dotKiemKe.getTendot(), false, 12);
        addParagraph(document, "Đơn vị: " + dotKiemKe.getTendonvi(), false, 12);
        addParagraph(document, "Ngày bắt đầu: " + formatDate(dotKiemKe.getNgaybatdau()), false, 12);
        if (dotKiemKe.getNgayketthuc() != null) {
            addParagraph(document, "Ngày kết thúc: " + formatDate(dotKiemKe.getNgayketthuc()), false, 12);
        }
        addParagraph(document, "Trạng thái: " + dotKiemKe.getTrangthai(), false, 12);
        
        // Thống kê tổng quan
        addParagraph(document, "");
        addParagraph(document, "II. THỐNG KÊ TỔNG QUAN", true, 14);
        addParagraph(document, "");
        addParagraph(document, "Tổng số tài sản: " + dotKiemKe.getTongTaiSan(), false, 12);
        addParagraph(document, "Đã kiểm: " + dotKiemKe.getDaKiem(), false, 12);
        addParagraph(document, "Chưa kiểm: " + dotKiemKe.getChuaKiem(), false, 12);
        
        double tyLeHoanThanh = dotKiemKe.getTongTaiSan() > 0 
            ? Math.round((dotKiemKe.getDaKiem() * 100.0 / dotKiemKe.getTongTaiSan()) * 100) / 100.0
            : 0;
        addParagraph(document, "Tỷ lệ hoàn thành: " + tyLeHoanThanh + "%", false, 12);
        
        // Kết quả chi tiết
        addParagraph(document, "");
        addParagraph(document, "III. KẾT QUẢ CHI TIẾT", true, 14);
        addParagraph(document, "");
        addParagraph(document, "✓ Có mặt đúng vị trí: " + dotKiemKe.getCoMatDungViTri(), false, 12);
        addParagraph(document, "⚠ Có mặt lệch vị trí: " + dotKiemKe.getCoMatLechViTri(), false, 12);
        addParagraph(document, "✗ Thiếu: " + dotKiemKe.getThieu(), false, 12);
        
        double tyLeChinhXac = dotKiemKe.getTongTaiSan() > 0 
            ? Math.round((dotKiemKe.getCoMatDungViTri() * 100.0 / dotKiemKe.getTongTaiSan()) * 100) / 100.0
            : 0;
        addParagraph(document, "Tỷ lệ chính xác: " + tyLeChinhXac + "%", false, 12);
        
        // Bảng danh sách tài sản
        addParagraph(document, "");
        addParagraph(document, "IV. DANH SÁCH TÀI SẢN", true, 14);
        addParagraph(document, "");
        
        // Tạo bảng
        XWPFTable table = document.createTable();
        table.setWidth("100%");
        
        // Header row
        XWPFTableRow headerRow = table.getRow(0);
        headerRow.getCell(0).setText("STT");
        headerRow.addNewTableCell().setText("Mã tài sản");
        headerRow.addNewTableCell().setText("Tên tài sản");
        headerRow.addNewTableCell().setText("Loại");
        headerRow.addNewTableCell().setText("Vị trí đăng ký");
        headerRow.addNewTableCell().setText("Kết quả");
        headerRow.addNewTableCell().setText("Vị trí thực tế");
        headerRow.addNewTableCell().setText("Người kiểm");
        
        // Style header
        for (XWPFTableCell cell : headerRow.getTableCells()) {
            cell.setColor("4472C4");
            XWPFParagraph para = cell.getParagraphs().get(0);
            para.setAlignment(ParagraphAlignment.CENTER);
            XWPFRun run = para.getRuns().get(0);
            run.setBold(true);
            run.setColor("FFFFFF");
            run.setFontFamily("Times New Roman");
            run.setFontSize(11);
        }
        
        // Data rows
        int stt = 1;
        for (ChiTietKiemKeResponse item : chiTietList) {
            XWPFTableRow row = table.createRow();
            row.getCell(0).setText(String.valueOf(stt++));
            row.getCell(1).setText(item.getMataisan());
            row.getCell(2).setText(item.getTentaisan());
            row.getCell(3).setText(item.getTenloai() != null ? item.getTenloai() : "-");
            row.getCell(4).setText(item.getTenvitri() != null ? item.getTenvitri() + "\n" + (item.getTendonvi() != null ? item.getTendonvi() : "") : "-");
            row.getCell(5).setText(getKetQuaLabel(item.getKetqua()));
            row.getCell(6).setText(item.getTenvitrithucte() != null ? item.getTenvitrithucte() + "\n" + (item.getTendonvithucte() != null ? item.getTendonvithucte() : "") : "-");
            row.getCell(7).setText(item.getHotennguoikiem() != null ? item.getHotennguoikiem() : "-");
            
            // Style data cells
            for (XWPFTableCell cell : row.getTableCells()) {
                XWPFParagraph para = cell.getParagraphs().get(0);
                for (XWPFRun run : para.getRuns()) {
                    run.setFontFamily("Times New Roman");
                    run.setFontSize(11);
                }
            }
        }
        
        // Footer - Thời gian xuất báo cáo
        addParagraph(document, "");
        addParagraph(document, "");
        XWPFParagraph footerPara = document.createParagraph();
        footerPara.setAlignment(ParagraphAlignment.RIGHT);
        XWPFRun footerRun = footerPara.createRun();
        footerRun.setText("Xuất báo cáo: " + LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm:ss")));
        footerRun.setFontFamily("Times New Roman");
        footerRun.setFontSize(10);
        footerRun.setItalic(true);
        
        // Chuyển đổi sang byte array
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        document.write(out);
        document.close();
        
        return out.toByteArray();
    }
    
    private void addParagraph(XWPFDocument document, String text, boolean bold, int fontSize) {
        XWPFParagraph para = document.createParagraph();
        XWPFRun run = para.createRun();
        run.setText(text);
        run.setBold(bold);
        run.setFontSize(fontSize);
        run.setFontFamily("Times New Roman");
    }
    
    private void addParagraph(XWPFDocument document, String text) {
        addParagraph(document, text, false, 12);
    }
    
    private String formatDate(java.time.LocalDate date) {
        if (date == null) return "-";
        return date.format(DateTimeFormatter.ofPattern("dd/MM/yyyy"));
    }
    
    private String getKetQuaLabel(KetQuaKiemKe ketqua) {
        if (ketqua == null) return "Chưa kiểm";
        switch (ketqua) {
            case CO:
                return "Có (đúng vị trí)";
            case LECHVITRI:
                return "Lệch vị trí";
            case THIEU:
                return "Thiếu";
            case CHUAKIEM:
            default:
                return "Chưa kiểm";
        }
    }
}

