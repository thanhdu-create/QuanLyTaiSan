package com.tvu.quanlytaisan.util;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

/**
 * Utility để generate BCrypt hash cho mật khẩu
 * Chạy main() để tạo hash cho mật khẩu mới
 */
public class PasswordHashGenerator {
    
    public static void main(String[] args) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        
        // Danh sách mật khẩu cần hash
        String[] passwords = {
            "admin123",
            "user123",
            "password123"
        };
        
        System.out.println("=== BCrypt Password Hashes ===\n");
        
        for (String password : passwords) {
            String hash = encoder.encode(password);
            System.out.println("Password: " + password);
            System.out.println("Hash:     " + hash);
            System.out.println();
        }
        
        // Verify example
        String testPassword = "admin123";
        String testHash = "$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy";
        boolean matches = encoder.matches(testPassword, testHash);
        System.out.println("=== Verification Test ===");
        System.out.println("Password: " + testPassword);
        System.out.println("Hash:     " + testHash);
        System.out.println("Matches:  " + matches);
    }
}

