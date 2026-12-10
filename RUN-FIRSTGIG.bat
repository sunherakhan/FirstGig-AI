@echo off
title FirstGig AI Launcher

echo Starting FirstGig AI...

set "BACKEND_PY=python"
if exist "%~dp0backend\.venv\Scripts\python.exe" (
    set "BACKEND_PY=%~dp0backend\.venv\Scripts\python.exe"
)

set "NPM_CMD=npm.cmd"
if exist "C:\Program Files\nodejs\npm.cmd" (
    set "NPM_CMD=C:\Program Files\nodejs\npm.cmd"
)

start "FirstGig Backend" powershell.exe -NoExit -Command "Set-Location -LiteralPath '%~dp0backend'; & '%BACKEND_PY%' -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload"

start "FirstGig Frontend" powershell.exe -NoExit -Command "if (Test-Path 'C:\Program Files\nodejs') { $env:Path = 'C:\Program Files\nodejs;' + $env:Path }; Set-Location -LiteralPath '%~dp0frontend'; & '%NPM_CMD%' run dev"

timeout /t 5 /nobreak >nul

start "" http://localhost:5173
