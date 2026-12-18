@echo off
rem Abre el sitio con un servidor local (necesario para YouTube, el microfono y compartir audio).
rem Haz doble clic en este archivo. Para cerrar el servidor, cierra esta ventana.
cd /d "%~dp0"
set PORT=8000

where py >nul 2>nul
if %errorlevel%==0 (
  start "" http://localhost:%PORT%/avatars/
  py -m http.server %PORT%
  goto :eof
)

where python >nul 2>nul
if %errorlevel%==0 (
  python -c "import sys" >nul 2>nul
  if %errorlevel%==0 (
    start "" http://localhost:%PORT%/avatars/
    python -m http.server %PORT%
    goto :eof
  )
)

where npx >nul 2>nul
if %errorlevel%==0 (
  start "" http://localhost:%PORT%/avatars/
  npx --yes serve -l %PORT% .
  goto :eof
)

echo.
echo No encontre Python ni Node.js en este equipo.
echo Instala Python desde https://www.python.org/downloads/ (marca "Add python.exe to PATH")
echo y vuelve a hacer doble clic en este archivo.
echo.
pause
