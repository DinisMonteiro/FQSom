@echo off
setlocal
title SOM - Servidor
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\servidor.ps1"
set "resultado=%errorlevel%"
echo(
echo Prime uma tecla para fechar.
pause >nul
exit /b %resultado%
