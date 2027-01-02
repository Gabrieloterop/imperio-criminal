@echo off
setlocal
cd /d "%~dp0"
where py.exe >nul 2>nul
if not errorlevel 1 (
 py -3 -c "import sys;sys.exit(sys.version_info[:2] < (3,10))" >nul 2>nul
 if not errorlevel 1 (
  py -3 vesper.py
  if errorlevel 1 pause
  exit /b
 )
)
where python.exe >nul 2>nul
if not errorlevel 1 (
 python -c "import sys;sys.exit(sys.version_info[:2] < (3,10))" >nul 2>nul
 if not errorlevel 1 (
  python vesper.py
  if errorlevel 1 pause
  exit /b
 )
)
echo Python 3.10 o superior no disponible. Se abrira el modo sin servidor.
call "%~dp0JUGAR_PORTATIL.cmd"
