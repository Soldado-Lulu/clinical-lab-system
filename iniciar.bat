@echo off
title Laboratorio Clinico - Servidor
echo Iniciando Backend (API) y Frontend (Web)...
start "API Laboratorio" cmd /k "cd /d %~dp0server && npm run dev"
start "Web Laboratorio" cmd /k "cd /d %~dp0client && npm run dev"
timeout /t 3 /nobreak >nul
start http://localhost:5173
