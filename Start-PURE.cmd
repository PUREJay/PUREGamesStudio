@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1 || (echo Install Node.js 24 with npm. & goto fail)
where cargo >nul 2>&1 || (echo Install Rust with Cargo and MSVC build tools. & goto fail)
cd backend || goto fail
if not exist node_modules\yaml call npm ci --legacy-peer-deps --no-audit --no-fund
if errorlevel 1 goto fail
cd ..\app || goto fail
if not exist node_modules\.bin\tauri.cmd call npm ci --legacy-peer-deps --no-audit --no-fund
if errorlevel 1 goto fail
call npm run cli:build || goto fail
call npm run desktop || goto fail
exit /b 0
:fail
echo PURE Games Studio failed to start. Check the error above.
pause
exit /b 1
