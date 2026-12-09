@echo off
cd /d "%~dp0"
if "%UAT_OLLAMA_MODEL%"=="" set UAT_OLLAMA_MODEL=qwen2.5:7b
node uat\server.cjs --open
if errorlevel 1 pause
