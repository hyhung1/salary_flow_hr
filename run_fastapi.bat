@echo off
title VIVN Salary Calculator - FastAPI Backend
color 0A

echo ========================================
echo   VIVN Salary Calculator (FastAPI Direct)
echo ========================================
echo.
echo This will start FastAPI backend and Vite frontend
echo Frontend: http://localhost:12000
echo Backend:  http://localhost:5000 (FastAPI)
echo.
echo Press Ctrl+C to stop the servers
echo ========================================
echo.

:: Check Python
where python >nul 2>nul
if %errorlevel% neq 0 (
    echo ERROR: Python is not installed
    echo Please install Python from https://python.org/
    echo.
    pause
    exit /b 1
)

:: Check Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed
    echo Please install Node.js from https://nodejs.org/
    echo.
    pause
    exit /b 1
)

:: Check if we're in the right directory
if not exist "package.json" (
    echo ERROR: package.json not found
    echo Please run this script from the project root directory
    echo.
    pause
    exit /b 1
)

echo Installing dependencies if needed...
call npm install

echo.
echo Starting FastAPI backend on port 5000...
start /B cmd /c "python start_fastapi.py"

echo Starting Vite frontend on port 12000...
call npx vite --port 12000 --host 0.0.0.0

echo.
echo ========================================
echo Servers stopped
echo ========================================
echo.
pause