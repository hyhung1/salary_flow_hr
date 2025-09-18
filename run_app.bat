@echo off
echo Starting VIVN Salary Calculator...
echo.
echo This will start both frontend (port 12000) and backend (port 5000)
echo.
echo Press Ctrl+C to stop the server
echo.

call npm run dev

echo.
echo ========================================
echo Server stopped or encountered an error
echo ========================================
echo.
pause