@echo off
chcp 65001 >nul
powershell -NoProfile -ExecutionPolicy Bypass -File "D:\pocket_photo_album\scripts\start-editor.ps1"
echo.
pause
