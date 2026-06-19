@echo off
setlocal
cd /d "%~dp0"
set PORT=5518
set URL=http://127.0.0.1:%PORT%/?preview=premium-v5

echo ==================================================
echo  PICMORY STUDIO - PREMIUM MEMBERSHIP V5
echo ==================================================
echo.
echo Aplikasi akan dibuka langsung ke halaman Premium:
echo %URL%
echo.
echo Biarkan jendela server tetap terbuka selama aplikasi digunakan.
echo.

where py >nul 2>nul
if %errorlevel%==0 (
  start "PicMory Server V5" cmd /k "cd /d ""%~dp0"" ^&^& py -m http.server %PORT% --bind 127.0.0.1"
) else (
  start "PicMory Server V5" cmd /k "cd /d ""%~dp0"" ^&^& python -m http.server %PORT% --bind 127.0.0.1"
)

timeout /t 2 /nobreak >nul
start "" "%URL%"

echo PicMory Premium dibuka di port %PORT%.
echo Jendela ini boleh ditutup. Jangan tutup jendela server.
pause
endlocal
