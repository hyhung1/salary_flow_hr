@echo off
title VIVN Salary Calculator
color 0A

echo ========================================
echo   VIVN Salary Calculator Launcher
echo ========================================
echo.
echo Frontend will run on: http://localhost:12000
echo Backend will run on:  http://localhost:5000
echo.
echo Press Ctrl+C to stop the server when running
echo ========================================
echo.

:: Check if npm is installed
where npm >nul 2>nul
if %errorlevel% neq 0 (
    echo ERROR: npm is not installed or not in PATH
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

echo Starting the application...
echo.

:: Run npm with error handling
call npm run dev 2>&1

:: Check the exit code
if %errorlevel% neq 0 (
    echo.
    echo ========================================
    echo ERROR: The application failed to start
    echo Error code: %errorlevel%
    echo ========================================
    echo.
    echo Possible solutions:
    echo 1. Run 'npm install' to install dependencies
    echo 2. Check if ports 5000 and 12000 are available
    echo 3. Check the error messages above
    echo.
) else (
    echo.
    echo ========================================
    echo Application stopped successfully
    echo ========================================
    echo.
)

echo Press any key to exit...
pause >nul