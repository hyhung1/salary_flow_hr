#!/usr/bin/env python
"""
Start script for the FastAPI backend server.
"""
import os
import sys
import uvicorn

# Set the Python path to include the backend directory
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'backend'))

from backend.app.main import app

if __name__ == "__main__":
    # Get port from environment or use 8000 as default
    port = int(os.getenv("PORT", "8000"))
    host = "0.0.0.0"
    
    print(f"Starting FastAPI server on http://{host}:{port}")
    print(f"API Documentation: http://localhost:{port}/docs")
    
    # Run the server
    uvicorn.run(
        app,
        host=host,
        port=port,
        reload=True,
        log_level="info",
        access_log=True,
    )