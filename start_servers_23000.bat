@echo off
echo ========================================
echo   VIVN Salary Calculator - Dual Server
echo ========================================
echo.
echo This will open TWO terminal windows:
echo 1. FastAPI Backend on port 23000
echo 2. Vite Frontend on port 12000
echo.
echo ========================================
echo.

:: Start FastAPI in a new window
echo Starting FastAPI backend on port 23000...
start "FastAPI Backend - Port 23000" cmd /k "python -m uvicorn backend.app.main:app --port 23000 --host 0.0.0.0 --reload"

:: Wait a moment for FastAPI to initialize
timeout /t 3 /nobreak >nul

:: Start Vite in a new window
echo Starting Vite frontend on port 12000...
start "Vite Frontend - Port 12000" cmd /k "npx vite --port 12000 --host 0.0.0.0"

echo.
echo ========================================
echo Both servers are starting in separate windows!
echo.
echo Frontend: http://localhost:12000
echo Backend:  http://localhost:23000
echo.
echo Close this window when done.
echo Close the other windows to stop the servers.
echo ========================================
echo.
pause
