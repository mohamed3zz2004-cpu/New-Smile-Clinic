@echo off
setlocal
cd /d "%~dp0"
title New Smile - SMTP
powershell.exe -NoProfile -File "%~dp0server\setup-smtp.ps1"
pause
