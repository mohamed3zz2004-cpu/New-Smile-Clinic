@echo off
setlocal
cd /d "%~dp0"
title New Smile Dental Clinic
set "api=http://127.0.0.1:5000/api/health"
set "site=http://localhost:3000"
call :check "%api%"
if errorlevel 1 (
    echo Starting Spring Boot...
    start "New Smile - API" cmd /k "npm run dev:server"
)
call :waitFor "%api%"
if errorlevel 1 goto failed
call :check "%site%/api/health"
if errorlevel 1 (
    echo Starting Vite...
    start "New Smile - Client" cmd /k "npm --prefix client run dev -- --strictPort"
)
call :waitFor "%site%/api/health"
if errorlevel 1 goto failed
echo Ready at %site%
if /i not "%~1"=="--no-browser" start "" "%site%/"
exit /b 0

:check
curl.exe --noproxy "*" --fail --silent --max-time 3 "%~1" | findstr /c:"New Smile Dental Core API Engine" >nul
exit /b %errorlevel%

:waitFor
for /l %%i in (1,1,90) do (
    call :check "%~1"
    if not errorlevel 1 exit /b 0
    timeout /t 1 /nobreak >nul
)
exit /b 1

:failed
echo Could not reach New Smile. Check SQL Server, server\.env and the terminal windows.
pause
exit /b 1
