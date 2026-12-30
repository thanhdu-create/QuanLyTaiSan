@echo off
echo ========================================
echo   Khoi dong lai Frontend (Clear Cache)
echo ========================================
echo.

echo [1/3] Dung cac tien trinh Node...
taskkill /F /IM node.exe >nul 2>&1
timeout /t 2 /nobreak >nul

echo [2/3] Xoa cache build...
if exist dist rmdir /s /q dist
if exist node_modules\.vite rmdir /s /q node_modules\.vite

echo [3/3] Khoi dong dev server...
echo.
echo ========================================
echo   Server dang khoi dong...
echo   Mo trinh duyet va nhan Ctrl+Shift+R
echo ========================================
echo.

npm run dev

