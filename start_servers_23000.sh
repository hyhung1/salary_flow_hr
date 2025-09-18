#!/bin/bash

echo "========================================"
echo "  VIVN Salary Calculator - Dual Server"
echo "========================================"
echo ""
echo "Starting servers:"
echo "1. FastAPI Backend on port 23000"
echo "2. Vite Frontend on port 12000"
echo ""
echo "========================================"
echo ""

# Start FastAPI backend in background
echo "Starting FastAPI backend on port 23000..."
python -m uvicorn backend.app.main:app --port 23000 --host 0.0.0.0 --reload &
FASTAPI_PID=$!

# Wait for FastAPI to start
sleep 3

# Start Vite frontend
echo "Starting Vite frontend on port 12000..."
npx vite --port 12000 --host 0.0.0.0 &
VITE_PID=$!

echo ""
echo "========================================"
echo "Both servers are running!"
echo ""
echo "Frontend: http://localhost:12000"
echo "Backend:  http://localhost:23000"
echo ""
echo "Press Ctrl+C to stop both servers"
echo "========================================"

# Function to handle shutdown
cleanup() {
    echo ""
    echo "Shutting down servers..."
    kill $FASTAPI_PID 2>/dev/null
    kill $VITE_PID 2>/dev/null
    exit 0
}

# Set up trap to catch Ctrl+C
trap cleanup INT TERM

# Wait for both processes
wait $FASTAPI_PID $VITE_PID
