@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1 || (echo Install Node.js LTS 22.13 or newer first.& pause & exit /b 1)
node -e "const [a,b]=process.versions.node.split('.').map(Number);if(a<22||(a===22&&b<13))process.exit(1)" || (echo Node.js 22.13 or newer is required.& pause & exit /b 1)
call npm ci || (echo Dependency installation failed.& pause & exit /b 1)
call npm run browser:install || (echo Browser installation failed. Contact your IT administrator if network access is restricted.& pause & exit /b 1)
call npm run check || (echo Self-check failed.& pause & exit /b 1)
echo Setup complete. Double-click AgenticAI-QA-Multi-Agent.exe.
pause
