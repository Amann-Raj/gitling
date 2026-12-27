@echo off
cd /d "%~dp0"
if not exist node_modules\next\package.json (
  call npm.cmd ci
  if errorlevel 1 goto failed
)
if not exist .next\BUILD_ID (
  call npm.cmd run build
  if errorlevel 1 goto failed
)
echo Open http://127.0.0.1:3220 in your browser when ready.
call npm.cmd run start -- --hostname 127.0.0.1 --port 3220
if not errorlevel 1 exit /b
:failed
pause
