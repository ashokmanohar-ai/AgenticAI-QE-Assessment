@echo off
setlocal
cd /d "%~dp0"
node -e "const [a,b]=process.versions.node.split('.').map(Number);if(a<22||(a===22&&b<13))process.exit(1)" || (echo Install Node.js 22.13 or later, then reopen this script. & pause & exit /b 1)
if not exist output\node_modules\playwright\cli.js (
  call npm --prefix output ci || goto fail
)
if not exist applications\react-inventory-lab\dist\index.html (
  call npm ci || goto fail
  call npm --prefix applications\react-inventory-lab ci || goto fail
  call npm run app:build || goto fail
)
node scripts\knowledge-graph.js check-approval || goto fail
node -e "const b=require('./uat/engine.cjs').browser();if(b)console.log('Detected browser: '+b);else process.exit(1)"
if errorlevel 1 (
  node output\node_modules\playwright\cli.js install chromium || goto fail
)
echo Setup complete. Double-click AgenticAI-QA.exe.
pause
exit /b 0
:fail
echo Setup failed. Review the errors above.
pause
exit /b 1
