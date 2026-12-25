@echo off
cd /d "%~dp0"
title Dental Clinic - Server & Client Starter
echo ============================================================
echo   Clinic Web Application - New Smile Dental Clinic (New Smile)
echo ============================================================
echo.
echo Starting Backend API Server (Port 5000)...
start "Dental Clinic - Backend" cmd /k "cd server && npm run dev"

timeout /t 2 /nobreak >nul

echo Starting Frontend Web Client (Port 3000)...
start "Dental Clinic - Frontend" cmd /k "cd client && npm run dev -- --port 3000"

timeout /t 3 /nobreak >nul

echo Opening browser at http://localhost:3000 ...
start http://localhost:3000

echo.
echo ============================================================
echo Application started successfully!
echo - Website: http://localhost:3000
echo - Backend API: http://localhost:5000
echo ============================================================
