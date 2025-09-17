#!/usr/bin/env python
import os
import sys
os.environ['PORT'] = '8000'
sys.path.insert(0, 'backend')

if __name__ == "__main__":
    import uvicorn
    print("Starting FastAPI server on port 8000...")
    uvicorn.run(
        "backend.app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )