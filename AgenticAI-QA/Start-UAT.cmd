@echo off
cd /d "%~dp0"
node uat\server.cjs --open
if errorlevel 1 pause
