@echo off
echo Starting VIVN Salary Calculator...
echo.
echo This will start both frontend (port 12000) and FastAPI backend (port 5000)
echo.
echo Press Ctrl+C to stop the server
echo.

:: Set NODE_ENV for Windows
set NODE_ENV=development

:: Run using cross-env (now installed) or direct tsx
call npx cross-env NODE_ENV=development tsx server/index.ts

echo.
echo ========================================
echo Server stopped or encountered an error
echo ========================================
echo.
pause