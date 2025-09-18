@echo off
echo ========================================
echo   VIVN Salary Calculator - Dual Server
echo ========================================
echo.
echo This will open TWO terminal windows:
echo 1. FastAPI Backend on port 5000
echo 2. Vite Frontend on port 12000
echo.
echo ========================================
echo.

:: Start FastAPI in a new window
echo Starting FastAPI backend in new window...
start "FastAPI Backend - Port 5000" cmd /k python start_fastapi.py

:: Wait a moment for FastAPI to initialize
timeout /t 3 /nobreak >nul

:: Start Vite in a new window
echo Starting Vite frontend in new window...
start "Vite Frontend - Port 12000" cmd /k npx vite --port 12000 --host 0.0.0.0

echo.
echo ========================================
echo Both servers are starting in separate windows!
echo.
echo Frontend: http://localhost:12000
echo Backend:  http://localhost:5000
echo.
echo Close this window when done.
echo Close the other windows to stop the servers.
echo ========================================
echo.
pause