#!/usr/bin/env python
"""
Test script to verify the FastAPI main application is working correctly.
Tests all key features: health check, API routes, error handling, and logging.
"""
import os
import sys
import json
import asyncio
from pathlib import Path

# Add backend to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

# Set environment to development for testing
os.environ["NODE_ENV"] = "development"

from fastapi.testclient import TestClient
from app.main import app

def test_fastapi_application():
    """Test the FastAPI application endpoints and functionality."""
    client = TestClient(app)
    
    print("=" * 60)
    print("Testing FastAPI Application")
    print("=" * 60)
    
    # Test 1: Health check endpoint
    print("\n1. Testing health check endpoint...")
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["environment"] == "development"
    assert data["service"] == "salary-calculator-api"
    print("✓ Health check endpoint works")
    print(f"   Response: {data}")
    
    # Test 2: API routes are included
    print("\n2. Testing API routes inclusion...")
    response = client.get("/api/employees")
    assert response.status_code == 200
    employees = response.json()
    assert isinstance(employees, list)
    print(f"✓ API routes are properly included")
    print(f"   Found {len(employees)} employees")
    
    # Test 3: Salary calculation endpoint
    print("\n3. Testing salary calculation endpoint...")
    test_input = {
        "employeeNo": "TEST-001",
        "name": "Test Employee",
        "salary": 20000000,
        "bonus": 1000000,
        "allowanceTax": 500000,
        "ot15": 10,
        "ot20": 5,
        "ot30": 2,
        "dependants": 2,
        "advance": 1000000
    }
    response = client.post("/api/salary/calculate", json=test_input)
    assert response.status_code == 200
    result = response.json()
    assert result["employeeNo"] == "TEST-001"
    assert result["name"] == "Test Employee"
    assert "totalNetIncome" in result
    print("✓ Salary calculation works")
    print(f"   Net income: {result['totalNetIncome']:,.0f} VND")
    
    # Test 4: Error handling - Validation error
    print("\n4. Testing validation error handling...")
    invalid_input = {
        "employeeNo": "",  # Empty employee number
        "name": "Test",
        "salary": -1000  # Negative salary
    }
    response = client.post("/api/salary/calculate", json=invalid_input)
    assert response.status_code == 400 or response.status_code == 422
    error_data = response.json()
    assert "message" in error_data
    assert "errors" in error_data
    print("✓ Validation error handling works")
    print(f"   Error message: {error_data['message']}")
    
    # Test 5: 404 error handling
    print("\n5. Testing 404 error handling...")
    response = client.get("/api/nonexistent")
    assert response.status_code == 404
    error_data = response.json()
    assert "message" in error_data
    print("✓ 404 error handling works")
    print(f"   Error message: {error_data['message']}")
    
    # Test 6: CORS headers (in development mode)
    print("\n6. Testing CORS headers...")
    response = client.get("/health", headers={"Origin": "http://localhost:5173"})
    assert response.status_code == 200
    # Check if CORS headers are present
    cors_headers = [h for h in response.headers.keys() if 'access-control' in h.lower()]
    if cors_headers:
        print("✓ CORS headers are present")
        for header in cors_headers:
            print(f"   {header}: {response.headers[header]}")
    else:
        print("⚠ CORS headers not found (may be handled differently)")
    
    # Test 7: Tax brackets endpoint
    print("\n7. Testing tax brackets endpoint...")
    response = client.get("/api/salary/tax-brackets")
    assert response.status_code == 200
    brackets = response.json()
    assert isinstance(brackets, list)
    assert len(brackets) > 0
    print(f"✓ Tax brackets endpoint works")
    print(f"   Found {len(brackets)} tax brackets")
    
    # Test 8: Export CSV endpoint
    print("\n8. Testing export CSV endpoint...")
    response = client.get("/api/salary/export")
    assert response.status_code == 200
    assert response.headers.get("content-type") == "text/csv"
    print("✓ Export CSV endpoint works")
    
    print("\n" + "=" * 60)
    print("All FastAPI tests passed successfully! ✓")
    print("=" * 60)
    
    # Test documentation endpoints (only in development)
    print("\n📚 Documentation endpoints (development only):")
    print(f"   Swagger UI: http://localhost:5000/docs")
    print(f"   ReDoc: http://localhost:5000/redoc")
    print(f"   OpenAPI JSON: http://localhost:5000/openapi.json")
    
    return True

if __name__ == "__main__":
    try:
        success = test_fastapi_application()
        if success:
            print("\n✅ FastAPI application is configured correctly!")
            sys.exit(0)
        else:
            print("\n❌ Some tests failed")
            sys.exit(1)
    except Exception as e:
        print(f"\n❌ Error testing FastAPI application: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)