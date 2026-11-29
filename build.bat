@echo off
chcp 65001 >nul
where node >nul 2>nul
if errorlevel 1 (
  echo Install Node.js first from https://nodejs.org then run this file again
  pause
  exit /b
)
call npm install
call npm run dist
echo.
echo Done. Your program is in the dist folder: Yawmiyat.exe
pause
