@echo off
cd /d "%~dp0"
where python >nul 2>&1
if errorlevel 1 goto pylauncher
python avvia.py
goto end
:pylauncher
py -3 avvia.py
:end
if errorlevel 1 pause
