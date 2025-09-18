#!/usr/bin/env python
"""Start the FastAPI backend server on port 23000"""

import uvicorn
import sys
import os

# Add the project root to the path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

if __name__ == "__main__":
    # Get port from environment variable, default to 23000
    port = int(os.getenv("PORT", "23000"))
    print(f"Starting FastAPI server on port {port}")
    
    # Run the FastAPI app
    uvicorn.run(
        "backend.app.main:app",
        host="0.0.0.0",
        port=port,
        reload=True,
        log_level="info"
    )