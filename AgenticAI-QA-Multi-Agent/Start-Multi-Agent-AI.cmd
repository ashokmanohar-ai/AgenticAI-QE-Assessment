@echo off
setlocal
cd /d "%~dp0"
echo Start your approved local Ollama service first. Select Ollama in the GUI and load models.
node discovery\server.cjs --open
pause
