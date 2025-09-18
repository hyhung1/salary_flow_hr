@echo off
echo ========================================
echo   VIVN Salary Calculator
echo ========================================
echo.
echo Starting FastAPI Backend on port 5000
echo Starting Vite Frontend on port 12000
echo.
echo Press Ctrl+C to stop the servers
echo ========================================
echo.

:: Set environment variable for Windows
set NODE_ENV=development

:: Run the TypeScript file directly with npx, bypassing npm scripts
npx tsx server/index.ts

echo.
echo ========================================
echo Application stopped
echo ========================================
echo.
pause