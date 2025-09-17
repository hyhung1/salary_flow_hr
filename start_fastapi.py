#!/usr/bin/env python
"""Start the FastAPI backend server on port 5000"""

import uvicorn
import sys
import os

# Add the project root to the path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

if __name__ == "__main__":
    # Run the FastAPI app on port 5000 (replacing Express)
    uvicorn.run(
        "backend.app.main:app",
        host="0.0.0.0",
        port=5000,
        reload=True,
        log_level="info"
    )