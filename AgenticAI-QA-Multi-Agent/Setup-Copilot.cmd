@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1 || (echo Install Node.js 22.13+ first.& pause & exit /b 1)
call npm install --prefix providers --save-exact @microsoft/copilot-sdk@2.0.8-preview.2 --include=optional || (echo SDK install failed. Check network or package availability. See README.& pause & exit /b 1)
echo Copilot SDK installed. Sign in using an approved Copilot CLI installation: copilot login
node providers/check.cjs
pause
