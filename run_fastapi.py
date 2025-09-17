#!/usr/bin/env python
import subprocess
import sys
import os

# Set the port for FastAPI
os.environ['PORT'] = '8000'

# Run the FastAPI server
subprocess.run([
    sys.executable, '-m', 'uvicorn', 
    'backend.app.main:app',
    '--host', '0.0.0.0',
    '--port', '8000',
    '--reload'
])