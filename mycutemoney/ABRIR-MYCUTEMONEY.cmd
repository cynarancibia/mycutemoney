@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Para abrir MyCuteMoney necesitas Node.js instalado.
  echo Descarga la version LTS desde https://nodejs.org/
  echo Despues vuelve a abrir este archivo.
  pause
  exit /b 1
)
echo Iniciando MyCuteMoney en tu equipo...
echo La ventana del servidor debe permanecer abierta mientras usas la app.
start "MyCuteMoney - servidor local" /min node "tools\serve.mjs"
timeout /t 2 /nobreak >nul
start "" "http://127.0.0.1:8780/"
