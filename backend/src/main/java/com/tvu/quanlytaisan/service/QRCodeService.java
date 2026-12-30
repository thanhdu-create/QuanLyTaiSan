package com.tvu.quanlytaisan.service;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.EncodeHintType;
import com.google.zxing.WriterException;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import com.google.zxing.qrcode.decoder.ErrorCorrectionLevel;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;

@Service
@Slf4j
public class QRCodeService {
    
    private static final int QR_CODE_SIZE = 300; // Kích thước QR code (pixels)
    
    /**
     * Tạo QR code dưới dạng base64 string
     * @param data Dữ liệu để encode (thường là mã tài sản)
     * @return Base64 string của QR code image
     */
    public String generateQRCodeBase64(String data) {
        try {
            // Cấu hình QR code
            Map<EncodeHintType, Object> hints = new HashMap<>();
            hints.put(EncodeHintType.ERROR_CORRECTION, ErrorCorrectionLevel.H);
            hints.put(EncodeHintType.CHARACTER_SET, "UTF-8");
            hints.put(EncodeHintType.MARGIN, 1);
            
            // Tạo QR code matrix
            QRCodeWriter qrCodeWriter = new QRCodeWriter();
            BitMatrix bitMatrix = qrCodeWriter.encode(
                data, 
                BarcodeFormat.QR_CODE, 
                QR_CODE_SIZE, 
                QR_CODE_SIZE, 
                hints
            );
            
            // Chuyển matrix thành BufferedImage
            BufferedImage qrImage = MatrixToImageWriter.toBufferedImage(bitMatrix);
            
            // Chuyển image thành byte array
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            ImageIO.write(qrImage, "PNG", baos);
            byte[] imageBytes = baos.toByteArray();
            
            // Encode thành base64
            String base64Image = Base64.getEncoder().encodeToString(imageBytes);
            
            return "data:image/png;base64," + base64Image;
            
        } catch (WriterException | IOException e) {
            log.error("Lỗi khi tạo QR code cho dữ liệu: {}", data, e);
            throw new RuntimeException("Không thể tạo QR code: " + e.getMessage());
        }
    }
    
    /**
     * Tạo QR code cho tài sản.
     * Nội dung QR code là MÃ TÀI SẢN (mataisan) để dùng cho kiểm kê.
     * Ví dụ: QR code chứa "TS001" thay vì URL hoặc ID.
     *
     * @param taisanId Id tài sản (không dùng, giữ lại để tương thích API)
     * @param mataisan Mã tài sản - đây là nội dung QR code
     * @return Base64 string của QR code image
     */
    public String generateQRCodeForTaiSan(Long taisanId, String mataisan) {
        // Luôn trả về QR code chứa MÃ TÀI SẢN
        // Phù hợp cho kiểm kê bằng điện thoại
        log.info("Tạo QR code cho tài sản ID: {}, Mã: {}", taisanId, mataisan);
        return generateQRCodeBase64(mataisan);
    }
}

