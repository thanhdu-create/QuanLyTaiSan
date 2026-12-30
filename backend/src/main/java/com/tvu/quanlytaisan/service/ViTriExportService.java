package com.tvu.quanlytaisan.service;

import com.tvu.quanlytaisan.dto.response.TaiSanResponse;
import com.tvu.quanlytaisan.entity.ViTri;
import com.tvu.quanlytaisan.exception.ResourceNotFoundException;
import com.tvu.quanlytaisan.repository.ViTriRepository;
import lombok.RequiredArgsConstructor;
import org.apache.poi.xwpf.usermodel.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ViTriExportService {
    
    private final ViTriRepository viTriRepository;
    private final TaiSanService taiSanService;
    
    @Transactional(readOnly = true)
    public byte[] exportTaiSanViTriToWord(Integer vitriId) throws IOException {
        // Lấy thông tin vị trí
        ViTri viTri = viTriRepository.findById(vitriId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy vị trí"));
        
        // Force load donvi to avoid lazy loading exception
        String tenDonVi = null;
        if (viTri.getDonvi() != null) {
            tenDonVi = viTri.getDonvi().getTendonvi();
        }
        
        // Lấy danh sách tài sản
        List<TaiSanResponse> taiSanList = taiSanService.getTaiSanByViTri(vitriId);
        
        // Tạo document Word
        XWPFDocument document = new XWPFDocument();
        
        // Tiêu đề
        XWPFParagraph titlePara = document.createParagraph();
        titlePara.setAlignment(ParagraphAlignment.CENTER);
        XWPFRun titleRun = titlePara.createRun();
        titleRun.setText("DANH SÁCH TÀI SẢN THEO VỊ TRÍ");
        titleRun.setBold(true);
        titleRun.setFontSize(16);
        titleRun.setFontFamily("Times New Roman");
        
        // Thông tin vị trí
        addParagraph(document, "");
        addParagraph(document, "I. THÔNG TIN VỊ TRÍ", true, 14);
        addParagraph(document, "");
        addParagraph(document, "Mã vị trí: " + viTri.getMavitri(), false, 12);
        addParagraph(document, "Tên vị trí: " + viTri.getTenvitri(), false, 12);
        if (tenDonVi != null) {
            addParagraph(document, "Đơn vị: " + tenDonVi, false, 12);
        }
        
        // Thống kê
        addParagraph(document, "");
        addParagraph(document, "II. THỐNG KÊ", true, 14);
        addParagraph(document, "");
        addParagraph(document, "Tổng số tài sản: " + taiSanList.size(), false, 12);
        
        long soTaiSanTot = taiSanList.stream()
                .filter(ts -> ts.getTentrangthai() != null && ts.getTentrangthai().toLowerCase().contains("tốt"))
                .count();
        long soTaiSanHong = taiSanList.stream()
                .filter(ts -> ts.getTentrangthai() != null && ts.getTentrangthai().toLowerCase().contains("hỏng"))
                .count();
        
        addParagraph(document, "Tài sản tốt: " + soTaiSanTot, false, 12);
        addParagraph(document, "Tài sản hỏng: " + soTaiSanHong, false, 12);
        
        // Bảng danh sách tài sản
        addParagraph(document, "");
        addParagraph(document, "III. DANH SÁCH TÀI SẢN", true, 14);
        addParagraph(document, "");
        
        if (taiSanList.isEmpty()) {
            addParagraph(document, "Chưa có tài sản nào trong vị trí này.", false, 12);
        } else {
            // Tạo bảng
            XWPFTable table = document.createTable();
            table.setWidth("100%");
            
            // Header row
            XWPFTableRow headerRow = table.getRow(0);
            headerRow.getCell(0).setText("STT");
            headerRow.addNewTableCell().setText("Mã tài sản");
            headerRow.addNewTableCell().setText("Tên tài sản");
            headerRow.addNewTableCell().setText("Loại");
            headerRow.addNewTableCell().setText("Trạng thái");
            headerRow.addNewTableCell().setText("Ngày mua");
            headerRow.addNewTableCell().setText("Giá trị (VNĐ)");
            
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
            for (TaiSanResponse item : taiSanList) {
                XWPFTableRow row = table.createRow();
                row.getCell(0).setText(String.valueOf(stt++));
                row.getCell(1).setText(item.getMataisan());
                row.getCell(2).setText(item.getTentaisan());
                row.getCell(3).setText(item.getTenloai() != null ? item.getTenloai() : "-");
                row.getCell(4).setText(item.getTentrangthai() != null ? item.getTentrangthai() : "-");
                row.getCell(5).setText(item.getNgaymua() != null ? item.getNgaymua().format(DateTimeFormatter.ofPattern("dd/MM/yyyy")) : "-");
                row.getCell(6).setText(item.getGiatri() != null ? String.format("%,.0f", item.getGiatri()) : "-");
                
                // Style data cells
                for (XWPFTableCell cell : row.getTableCells()) {
                    XWPFParagraph para = cell.getParagraphs().get(0);
                    for (XWPFRun run : para.getRuns()) {
                        run.setFontFamily("Times New Roman");
                        run.setFontSize(11);
                    }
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
}

