@echo off
title VIVN Salary Calculator
color 0A

echo ========================================
echo   VIVN Salary Calculator (Windows)
echo ========================================
echo.
echo Frontend: http://localhost:12000
echo Backend:  http://localhost:5000 (FastAPI)
echo.
echo Press Ctrl+C to stop the servers
echo ========================================
echo.

:: Set environment variable for Windows
set NODE_ENV=development

:: Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed
    echo Please install Node.js from https://nodejs.org/
    echo.
    pause
    exit /b 1
)

:: Check if Python is installed
where python >nul 2>nul
if %errorlevel% neq 0 (
    echo ERROR: Python is not installed
    echo Please install Python from https://python.org/
    echo.
    pause
    exit /b 1
)

:: Check if tsx is installed
where tsx >nul 2>nul
if %errorlevel% neq 0 (
    echo Installing tsx...
    call npm install -g tsx
)

:: Check if we're in the right directory
if not exist "package.json" (
    echo ERROR: package.json not found
    echo Please run this script from the project root directory
    echo.
    pause
    exit /b 1
)

echo Starting the application with FastAPI backend...
echo.

:: Run the server using tsx directly (bypasses npm script issue)
call npx tsx server/index.ts

:: After server stops
echo.
echo ========================================
if %errorlevel% neq 0 (
    echo ERROR: Application failed (Error code: %errorlevel%)
) else (
    echo Application stopped successfully
)
echo ========================================
echo.
pause