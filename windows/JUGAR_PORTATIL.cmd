@echo off
setlocal
for %%C in ("%ProgramFiles%\Google\Chrome\Application\chrome.exe" "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" "%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe") do (
 if exist "%%~C" (
  start "" "%%~C" --new-window "%~dp0Imperio_Criminal.html"
  exit /b
 )
)
where chrome.exe >nul 2>nul
if not errorlevel 1 (
 start "" chrome.exe --new-window "%~dp0Imperio_Criminal.html"
 exit /b
)
echo Google Chrome no encontrado. Instala Chrome o abre el HTML desde Chrome.
pause
