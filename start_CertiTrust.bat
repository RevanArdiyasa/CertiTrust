@echo off
title CertiTrust - Full Stack Web3
color 0B

cd /d "%~dp0"

echo ====================================
echo       CERTITRUST FULL STACK WEB3
echo ====================================
echo.

echo [1/3] Starting IPFS...
start "CertiTrust IPFS" /D "D:\kubo" cmd /k ipfs daemon --offline

timeout /t 3 /nobreak >nul

echo [2/3] Starting Backend...
start "CertiTrust Backend" /D "%~dp0backend" cmd /k node server.js

timeout /t 3 /nobreak >nul

echo [3/3] Opening Firefox...
start "" "C:\Program Files\Mozilla Firefox\firefox.exe" "http://127.0.0.1:8001"

echo.
echo CertiTrust startup completed.
timeout /t 2 /nobreak >nul

exit