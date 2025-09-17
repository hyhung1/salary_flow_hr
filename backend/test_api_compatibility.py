#!/usr/bin/env python
"""
Test script to verify FastAPI backend compatibility with frontend payloads.
This tests the exact payloads that the React frontend sends to ensure full compatibility.
"""
import os
import sys
import time
import json
import subprocess
import requests
from typing import Dict, Any, Optional

# Add backend to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'backend'))

# ANSI color codes for better output
RED = '\033[91m'
GREEN = '\033[92m'
YELLOW = '\033[93m'
BLUE = '\033[94m'
RESET = '\033[0m'
BOLD = '\033[1m'

def print_colored(message: str, color: str = RESET):
    """Print colored output for better readability."""
    print(f"{color}{message}{RESET}")

def print_test_header(test_name: str):
    """Print a formatted test header."""
    print(f"\n{BOLD}{BLUE}{'='*60}{RESET}")
    print(f"{BOLD}{BLUE}Testing: {test_name}{RESET}")
    print(f"{BOLD}{BLUE}{'='*60}{RESET}")

def start_fastapi_server(port: int = 8000) -> Optional[subprocess.Popen]:
    """Start the FastAPI server in a subprocess."""
    print_colored(f"Starting FastAPI server on port {port}...", YELLOW)
    cmd = [
        sys.executable, "-m", "uvicorn",
        "backend.app.main:app",
        "--host", "0.0.0.0",
        "--port", str(port),
        "--log-level", "error"  # Reduce log noise for testing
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
                print_colored(f"✅ Server started successfully on port {port}", GREEN)
                return process
        except:
            pass
        time.sleep(1)
        
        # Check if process has died
        if process.poll() is not None:
            output, _ = process.communicate()
            print_colored(f"❌ Server failed to start. Output:\n{output}", RED)
            return None
    
    print_colored(f"❌ Server did not respond within 10 seconds", RED)
    process.terminate()
    return None

def test_endpoint(method: str, url: str, data: Dict[str, Any] = None, expected_status: int = 200) -> bool:
    """Test a single endpoint and return success status."""
    try:
        # Make request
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
        
        # Check status
        status_ok = response.status_code == expected_status
        
        if status_ok:
            print_colored(f"✅ {method} {url.split('/')[-1]} - Status: {response.status_code}", GREEN)
            if response.status_code != 204:  # No content
                try:
                    result = response.json()
                    # For successful POST responses, show key fields
                    if method == "POST" and result:
                        if 'totalNetIncome' in result:
                            print(f"   → Total Net Income: {result['totalNetIncome']:,.0f} VND")
                        elif 'id' in result:
                            print(f"   → Created with ID: {result['id']}")
                except:
                    pass
        else:
            print_colored(f"❌ {method} {url.split('/')[-1]} - Expected: {expected_status}, Got: {response.status_code}", RED)
            try:
                error_detail = response.json()
                print(f"   Error: {json.dumps(error_detail, indent=2)}")
            except:
                print(f"   Response: {response.text[:200]}...")
        
        return status_ok
    except Exception as e:
        print_colored(f"❌ {method} {url} - Error: {e}", RED)
        return False

def test_salary_calculation(base_url: str) -> bool:
    """Test salary calculation endpoint with various frontend payloads."""
    print_test_header("Salary Calculation Endpoint")
    
    test_cases = [
        {
            "name": "Basic salary calculation (minimal fields)",
            "payload": {
                "employeeNo": "VIVN-0001",
                "name": "Nguyễn Văn A",
                "salary": 10000000,
                "bonus": 500000,
                "allowanceTax": 200000,
                "ot15": 10,
                "ot20": 5,
                "ot30": 2,
                "dependants": 2,
                "advance": 0
            }
        },
        {
            "name": "With calculated fields (from frontend form)",
            "payload": {
                "employeeNo": "VIVN-0002",
                "name": "Trần Thị B",
                "salary": 15000000,
                "bonus": 1000000,
                "allowanceTax": 300000,
                "ot15": 8,
                "ot20": 4,
                "ot30": 0,
                "dependants": 1,
                "advance": 1000000,
                # These fields may be sent from frontend form
                "personalRelief": 11000000,
                "dependentRelief": 4400000,
                "augSalary": 14285714
            }
        },
        {
            "name": "Zero overtime (common case)",
            "payload": {
                "employeeNo": "VIVN-0003",
                "name": "Lê Văn C",
                "salary": 8000000,
                "bonus": 0,
                "allowanceTax": 0,
                "ot15": 0,
                "ot20": 0,
                "ot30": 0,
                "dependants": 0,
                "advance": 0
            }
        }
    ]
    
    all_passed = True
    for i, test_case in enumerate(test_cases, 1):
        print(f"\n{BOLD}Test Case {i}: {test_case['name']}{RESET}")
        print(f"Payload: {json.dumps(test_case['payload'], indent=2)}")
        
        success = test_endpoint(
            "POST",
            f"{base_url}/api/salary/calculate",
            test_case['payload'],
            200
        )
        
        if success:
            print_colored("✅ Test case passed", GREEN)
        else:
            print_colored("❌ Test case failed", RED)
            all_passed = False
    
    return all_passed

def test_employee_creation(base_url: str) -> bool:
    """Test employee creation endpoint with frontend payloads."""
    print_test_header("Employee Creation Endpoint")
    
    # This represents the data after a salary calculation
    employee_data = {
        "employeeNo": "EMP-TEST-001",
        "name": "Test Employee",
        "augSalary": 9523809.52,
        "totalOTHours": 32,
        "totalNetIncome": 8847691.43,
        "salary": 10000000,
        "bonus": 500000,
        "allowanceTax": 200000,
        "ot15": 10,
        "ot20": 5,
        "ot30": 2,
        "dependants": 2,
        "advance": 0,
        "overtimePayPIT": 496031.75,
        "totalSalary": 10719841.27,
        "personalRelief": 11000000,
        "dependentRelief": 8800000,
        "assessableIncome": 0,
        "personalIncomeTax": 0,
        "employeeInsurance": 1050000,
        "unionFee": 50000,
        "overtimePayNonPIT": 678571.43,
        "calculatedAt": "2025-01-17T08:00:00Z"
    }
    
    print(f"Creating employee with complete calculation data...")
    success = test_endpoint(
        "POST",
        f"{base_url}/api/employees",
        employee_data,
        201
    )
    
    if success:
        # Try to fetch the created employee
        response = requests.get(f"{base_url}/api/employees")
        if response.status_code == 200:
            employees = response.json()
            created = [e for e in employees if e['employeeNo'] == 'EMP-TEST-001']
            if created:
                print_colored(f"✅ Employee successfully created and retrievable", GREEN)
                # Clean up - delete the test employee
                emp_id = created[0]['id']
                requests.delete(f"{base_url}/api/employees/{emp_id}")
                return True
    
    return success

def test_get_endpoints(base_url: str) -> bool:
    """Test all GET endpoints to ensure they're still working."""
    print_test_header("GET Endpoints Verification")
    
    endpoints = [
        ("/health", 200),
        ("/api/salary/tax-brackets", 200),
        ("/api/employees", 200),
        ("/api/salary/calculations", 200),
        ("/api/salary/export", 200),
    ]
    
    all_passed = True
    for endpoint, expected_status in endpoints:
        success = test_endpoint("GET", f"{base_url}{endpoint}", expected_status=expected_status)
        if not success:
            all_passed = False
    
    return all_passed

def test_frontend_integration(base_url: str) -> bool:
    """Test a complete frontend workflow."""
    print_test_header("Frontend Integration Workflow")
    
    print(f"\n{BOLD}Simulating complete frontend workflow:{RESET}")
    
    # 1. Calculate salary
    print("\n1️⃣  Calculate salary (as frontend would):")
    calc_payload = {
        "employeeNo": "FE-TEST-001",
        "name": "Frontend Test User",
        "salary": 12000000,
        "bonus": 600000,
        "allowanceTax": 300000,
        "ot15": 5,
        "ot20": 3,
        "ot30": 1,
        "dependants": 1,
        "advance": 500000
    }
    
    response = requests.post(f"{base_url}/api/salary/calculate", json=calc_payload)
    if response.status_code != 200:
        print_colored("❌ Salary calculation failed", RED)
        return False
    
    result = response.json()
    print_colored(f"✅ Salary calculated: Net Income = {result['totalNetIncome']:,.0f} VND", GREEN)
    
    # 2. Save as employee (using result from calculation)
    print("\n2️⃣  Save calculation as employee record:")
    
    # Create employee data from calculation result
    employee_data = {
        "employeeNo": result["employeeNo"],
        "name": result["name"],
        "augSalary": result["augSalary"],
        "totalOTHours": result["totalOTHours"],
        "totalNetIncome": result["totalNetIncome"],
        "salary": result["salary"],
        "bonus": result["bonus"],
        "allowanceTax": result["allowanceTax"],
        "ot15": result["ot15"],
        "ot20": result["ot20"],
        "ot30": result["ot30"],
        "dependants": result["dependants"],
        "advance": result["advance"],
        "overtimePayPIT": result["overtimePayPIT"],
        "totalSalary": result["totalSalary"],
        "personalRelief": result["personalRelief"],
        "dependentRelief": result["dependentRelief"],
        "assessableIncome": result["assessableIncome"],
        "personalIncomeTax": result["personalIncomeTax"],
        "employeeInsurance": result["employeeInsurance"],
        "unionFee": result["unionFee"],
        "overtimePayNonPIT": result["overtimePayNonPIT"],
        "calculatedAt": result["calculatedAt"]
    }
    
    response = requests.post(f"{base_url}/api/employees", json=employee_data)
    if response.status_code != 201:
        print_colored("❌ Employee creation failed", RED)
        print(f"Response: {response.text}")
        return False
    
    created_employee = response.json()
    print_colored(f"✅ Employee saved with ID: {created_employee['id']}", GREEN)
    
    # 3. Verify in employee list
    print("\n3️⃣  Verify employee appears in list:")
    response = requests.get(f"{base_url}/api/employees")
    if response.status_code == 200:
        employees = response.json()
        found = any(e['id'] == created_employee['id'] for e in employees)
        if found:
            print_colored("✅ Employee found in list", GREEN)
        else:
            print_colored("❌ Employee not found in list", RED)
            return False
    
    # 4. Clean up
    print("\n4️⃣  Cleanup test data:")
    response = requests.delete(f"{base_url}/api/employees/{created_employee['id']}")
    if response.status_code == 204:
        print_colored("✅ Test employee deleted", GREEN)
    
    print_colored("\n✅ Frontend integration workflow completed successfully!", GREEN)
    return True

def main():
    """Main test runner."""
    port = int(os.getenv("PORT", "8000"))
    base_url = f"http://localhost:{port}"
    
    print_colored(f"\n{BOLD}FastAPI Backend Compatibility Test Suite{RESET}", BLUE)
    print_colored(f"{'='*60}\n", BLUE)
    
    # Start the FastAPI server
    server_process = start_fastapi_server(port)
    
    if not server_process:
        print_colored("❌ Failed to start FastAPI server", RED)
        sys.exit(1)
    
    try:
        # Run test suites
        test_results = {
            "GET Endpoints": test_get_endpoints(base_url),
            "Salary Calculation": test_salary_calculation(base_url),
            "Employee Creation": test_employee_creation(base_url),
            "Frontend Integration": test_frontend_integration(base_url)
        }
        
        # Print summary
        print(f"\n{BOLD}{BLUE}{'='*60}{RESET}")
        print(f"{BOLD}{BLUE}Test Summary{RESET}")
        print(f"{BOLD}{BLUE}{'='*60}{RESET}")
        
        all_passed = all(test_results.values())
        for test_name, passed in test_results.items():
            status = "✅ PASSED" if passed else "❌ FAILED"
            color = GREEN if passed else RED
            print_colored(f"{test_name}: {status}", color)
        
        print(f"\n{BOLD}{'='*60}{RESET}")
        if all_passed:
            print_colored("✅ ALL TESTS PASSED! FastAPI backend is fully compatible with frontend.", GREEN)
            print_colored(f"\n🚀 Server is running on {base_url}", BLUE)
            print_colored(f"📖 API Documentation: {base_url}/docs", BLUE)
            print_colored("Press Ctrl+C to stop the server...", YELLOW)
            
            # Keep server running for manual testing
            while True:
                line = server_process.stdout.readline()
                if server_process.poll() is not None:
                    break
                time.sleep(0.1)
        else:
            print_colored("❌ SOME TESTS FAILED. Please review the errors above.", RED)
            
    except KeyboardInterrupt:
        print_colored("\n⏹️  Stopping server...", YELLOW)
    finally:
        server_process.terminate()
        server_process.wait()
        print_colored("Server stopped.", YELLOW)
        
        # Exit with appropriate code
        sys.exit(0 if all(test_results.values()) else 1)

if __name__ == "__main__":
    main()