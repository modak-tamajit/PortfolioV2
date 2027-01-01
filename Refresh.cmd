@echo off
setlocal
cd /d "%~dp0"
where.exe node >nul 2>&1
if errorlevel 1 (
  echo Install Node.js 22 or later from nodejs.org, then run this file again.
  pause
  exit /b 1
)
if not exist node_modules\esbuild\package.json (
  call npm ci --include=dev
  if errorlevel 1 goto failed
)
call npm run build
if errorlevel 1 goto failed
echo Ready. Open First-PC.html or refresh the preview. See help.md for hosting.
pause
exit /b 0
:failed
echo Build stopped. Read the error above and the troubleshooting section of help.md.
pause
exit /b 1
