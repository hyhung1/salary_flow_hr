#!/usr/bin/env python
"""
Test script to start and test the FastAPI backend server.
"""
import os
import sys
import time
import json
import subprocess
import requests
from typing import Dict, Any

# Add backend to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'backend'))

def start_fastapi_server(port: int = 8000):
    """Start the FastAPI server in a subprocess."""
    print(f"Starting FastAPI server on port {port}...")
    cmd = [
        sys.executable, "-m", "uvicorn",
        "backend.app.main:app",
        "--host", "0.0.0.0",
        "--port", str(port),
        "--log-level", "info"
    ]
    
    # Start server in background
    process = subprocess.Popen(
        cmd,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        universal_newlines=True,
        bufsize=1
    )
    
    # Wait for server to start
    for i in range(10):
        try:
            response = requests.get(f"http://localhost:{port}/health", timeout=1)
            if response.status_code == 200:
                print(f"✅ Server started successfully on port {port}")
                return process
        except:
            pass
        time.sleep(1)
        
        # Check if process has died
        if process.poll() is not None:
            output, _ = process.communicate()
            print(f"❌ Server failed to start. Output:\n{output}")
            return None
    
    print(f"❌ Server did not respond within 10 seconds")
    process.terminate()
    return None

def test_endpoint(method: str, url: str, data: Dict[str, Any] = None, expected_status: int = 200):
    """Test a single endpoint."""
    try:
        if method == "GET":
            response = requests.get(url)
        elif method == "POST":
            response = requests.post(url, json=data)
        elif method == "PATCH":
            response = requests.patch(url, json=data)
        elif method == "DELETE":
            response = requests.delete(url)
        else:
            raise ValueError(f"Unsupported method: {method}")
        
        status_ok = response.status_code == expected_status
        
        if status_ok:
            print(f"✅ {method} {url} - Status: {response.status_code}")
            if response.status_code != 204:  # No content
                try:
                    result = response.json()
                    print(f"   Response: {json.dumps(result)[:100]}...")
                except:
                    print(f"   Response: {response.text[:100]}...")
        else:
            print(f"❌ {method} {url} - Expected: {expected_status}, Got: {response.status_code}")
            print(f"   Response: {response.text[:200]}...")
        
        return status_ok
    except Exception as e:
        print(f"❌ {method} {url} - Error: {e}")
        return False

def run_tests(port: int = 8000):
    """Run all API tests."""
    base_url = f"http://localhost:{port}"
    print(f"\n🧪 Testing FastAPI endpoints on {base_url}...")
    
    # Test health check
    print("\n1. Testing health check:")
    test_endpoint("GET", f"{base_url}/health")
    
    # Test tax brackets
    print("\n2. Testing tax brackets:")
    test_endpoint("GET", f"{base_url}/api/salary/tax-brackets")
    
    # Test salary calculation
    print("\n3. Testing salary calculation:")
    sample_data = {
        "employeeNo": "EMP001",
        "name": "Test Employee",
        "position": "Developer",
        "baseSalary": 20000000,
        "allowances": {
            "housing": 2000000,
            "transportation": 1000000,
            "meal": 500000
        },
        "insurance": {
            "socialInsuranceSalary": 20000000,
            "employeeContribRate": 0.105,
            "employerContribRate": 0.215
        },
        "dependents": 2
    }
    test_endpoint("POST", f"{base_url}/api/salary/calculate", sample_data)
    
    # Test get employees
    print("\n4. Testing get employees:")
    test_endpoint("GET", f"{base_url}/api/employees")
    
    # Test create employee
    print("\n5. Testing create employee:")
    employee_data = {
        "employeeNo": "EMP002",
        "name": "New Employee",
        "augSalary": 25000000,
        "totalOTHours": 40,
        "totalNetIncome": 22000000
    }
    test_endpoint("POST", f"{base_url}/api/employees", employee_data, 201)
    
    # Test get calculations
    print("\n6. Testing get calculations:")
    test_endpoint("GET", f"{base_url}/api/salary/calculations")
    
    # Test export CSV
    print("\n7. Testing CSV export:")
    test_endpoint("GET", f"{base_url}/api/salary/export")
    
    # Test API documentation (if in development)
    if os.getenv("NODE_ENV", "development") == "development":
        print("\n8. Testing API documentation:")
        test_endpoint("GET", f"{base_url}/docs")
    
    print("\n✨ Testing complete!")

def main():
    """Main function to start server and run tests."""
    port = int(os.getenv("PORT", "8000"))
    
    # Start the FastAPI server
    server_process = start_fastapi_server(port)
    
    if server_process:
        try:
            # Run tests
            run_tests(port)
            
            # Keep server running for manual testing
            print(f"\n🚀 Server is running on http://localhost:{port}")
            print(f"📖 API Documentation: http://localhost:{port}/docs")
            print("Press Ctrl+C to stop the server...")
            
            # Stream server output
            while True:
                line = server_process.stdout.readline()
                if line:
                    print(f"[Server] {line.rstrip()}")
                if server_process.poll() is not None:
                    break
                    
        except KeyboardInterrupt:
            print("\n⏹️  Stopping server...")
        finally:
            server_process.terminate()
            server_process.wait()
            print("Server stopped.")
    else:
        print("❌ Failed to start FastAPI server")
        sys.exit(1)

if __name__ == "__main__":
    main()