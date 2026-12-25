@echo off
chcp 65001 >nul
powershell -NoProfile -ExecutionPolicy Bypass -File "D:\pocket_photo_album\scripts\publish-to-github.ps1"
echo.
pause
