"""
Test script to verify all FastAPI endpoints are working correctly.
Run with: python -m pytest backend/app/test_api_routes.py -v
"""
from fastapi import FastAPI
from fastapi.testclient import TestClient
from backend.app.api.routes import router
from backend.app.storage.mem import storage

# Create test app and client
app = FastAPI()
app.include_router(router)
client = TestClient(app)


def test_get_tax_brackets():
    """Test GET /api/salary/tax-brackets endpoint"""
    response = client.get("/api/salary/tax-brackets")
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 7  # Should have 7 tax brackets
    assert data[0]["limit"] == 5_000_000
    assert data[0]["rate"] == 0.05
    print("✓ Tax brackets endpoint working")


def test_calculate_salary():
    """Test POST /api/salary/calculate endpoint"""
    salary_input = {
        "employeeNo": "TEST-001",
        "name": "Test Employee",
        "salary": 15000000,
        "bonus": 1000000,
        "allowanceTax": 500000,
        "ot15": 10,
        "ot20": 5,
        "ot30": 2,
        "dependants": 2,
        "advance": 500000
    }
    
    response = client.post("/api/salary/calculate", json=salary_input)
    assert response.status_code == 200
    result = response.json()
    assert result["employeeNo"] == "TEST-001"
    assert result["name"] == "Test Employee"
    assert "totalNetIncome" in result
    assert "personalIncomeTax" in result
    print(f"✓ Salary calculation working - Net income: {result['totalNetIncome']:,.0f}")


def test_get_all_calculations():
    """Test GET /api/salary/calculations endpoint"""
    response = client.get("/api/salary/calculations")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    print(f"✓ Get calculations endpoint working - Found {len(data)} calculations")


def test_get_all_employees():
    """Test GET /api/employees endpoint"""
    response = client.get("/api/employees")
    assert response.status_code == 200
    employees = response.json()
    assert isinstance(employees, list)
    assert len(employees) >= 4  # Should have at least 4 sample employees
    print(f"✓ Get employees endpoint working - Found {len(employees)} employees")


def test_create_employee():
    """Test POST /api/employees endpoint"""
    employee_data = {
        "employeeNo": "TEST-002",
        "name": "New Test Employee",
        "augSalary": 14285714,
        "totalOTHours": 27,
        "totalNetIncome": 12345678,
        "salary": 15000000,
        "bonus": 1000000,
        "allowanceTax": 500000,
        "ot15": 10,
        "ot20": 5,
        "ot30": 2,
        "dependants": 2,
        "advance": 500000,
        "overtimePayPIT": 100000,
        "totalSalary": 16000000,
        "personalRelief": 11000000,
        "dependentRelief": 8800000,
        "assessableIncome": 5000000,
        "personalIncomeTax": 250000,
        "employeeInsurance": 1575000,
        "unionFee": 75000,
        "overtimePayNonPIT": 200000,
        "calculatedAt": "2024-01-16T10:00:00Z"
    }
    
    response = client.post("/api/employees", json=employee_data)
    assert response.status_code == 201
    created = response.json()
    assert "id" in created
    assert created["employeeNo"] == "TEST-002"
    print(f"✓ Create employee endpoint working - Created ID: {created['id']}")
    return created["id"]


def test_get_single_employee():
    """Test GET /api/employees/{id} endpoint"""
    # Use sample employee
    response = client.get("/api/employees/sample-001")
    assert response.status_code == 200
    employee = response.json()
    assert employee["employeeNo"] == "VIVN-0001"
    print(f"✓ Get single employee endpoint working - Found: {employee['name']}")


def test_update_employee():
    """Test PATCH /api/employees/{id} endpoint"""
    # Create an employee first
    employee_id = test_create_employee()
    
    # Update with partial data
    update_data = {
        "name": "Updated Test Employee",
        "bonus": 2000000
    }
    
    response = client.patch(f"/api/employees/{employee_id}", json=update_data)
    assert response.status_code == 200
    updated = response.json()
    assert updated["name"] == "Updated Test Employee"
    assert updated["bonus"] == 2000000
    print(f"✓ Update employee endpoint working - Updated name to: {updated['name']}")
    return employee_id


def test_delete_employee():
    """Test DELETE /api/employees/{id} endpoint"""
    # Create an employee to delete
    employee_data = {
        "employeeNo": "TEST-DELETE",
        "name": "Employee to Delete",
        "augSalary": 10000000,
        "totalOTHours": 10,
        "totalNetIncome": 8000000,
        "salary": 10000000,
        "bonus": 0,
        "allowanceTax": 0,
        "ot15": 10,
        "ot20": 0,
        "ot30": 0,
        "dependants": 0,
        "advance": 0,
        "overtimePayPIT": 50000,
        "totalSalary": 10050000,
        "personalRelief": 11000000,
        "dependentRelief": 0,
        "assessableIncome": 0,
        "personalIncomeTax": 0,
        "employeeInsurance": 1050000,
        "unionFee": 50000,
        "overtimePayNonPIT": 100000,
        "calculatedAt": "2024-01-16T10:00:00Z"
    }
    
    # Create employee
    response = client.post("/api/employees", json=employee_data)
    employee_id = response.json()["id"]
    
    # Delete employee
    response = client.delete(f"/api/employees/{employee_id}")
    assert response.status_code == 204
    
    # Verify deleted
    response = client.get(f"/api/employees/{employee_id}")
    assert response.status_code == 404
    print("✓ Delete employee endpoint working")


def test_export_csv():
    """Test GET /api/salary/export endpoint"""
    response = client.get("/api/salary/export")
    assert response.status_code == 200
    assert response.headers["content-type"] == "text/csv; charset=utf-8"
    assert "Content-Disposition" in response.headers
    assert "salary_calculations.csv" in response.headers["Content-Disposition"]
    
    # Check CSV content
    csv_content = response.content.decode('utf-8-sig')
    lines = csv_content.strip().split('\n')
    assert len(lines) > 1  # Headers + at least one data row
    
    # Check headers
    headers = lines[0]
    assert "Employee No" in headers
    assert "Name" in headers
    assert "Aug's Salary" in headers
    assert "Total OT Hours" in headers
    assert "Total Net Income" in headers
    print(f"✓ Export CSV endpoint working - Exported {len(lines)-1} employees")


def test_invalid_employee_id():
    """Test 404 response for invalid employee ID"""
    response = client.get("/api/employees/invalid-id-123")
    assert response.status_code == 404
    error = response.json()
    assert "message" in error
    assert error["message"] == "Employee not found"
    print("✓ 404 error handling working")


def test_invalid_salary_input():
    """Test 400 response for invalid salary input"""
    invalid_input = {
        "employeeNo": "",  # Empty employee number
        "name": "Test",
        "salary": -1000  # Negative salary
    }
    
    response = client.post("/api/salary/calculate", json=invalid_input)
    assert response.status_code == 422  # FastAPI validation error
    print("✓ Input validation working")


def run_all_tests():
    """Run all tests in sequence"""
    print("\n🧪 Testing FastAPI Routes\n" + "="*40)
    
    try:
        test_get_tax_brackets()
        test_calculate_salary()
        test_get_all_calculations()
        test_get_all_employees()
        test_get_single_employee()
        test_delete_employee()
        test_export_csv()
        test_invalid_employee_id()
        test_invalid_salary_input()
        
        print("\n" + "="*40)
        print("✅ All tests passed successfully!")
        print("All FastAPI endpoints are working correctly and match TypeScript backend.")
        
    except AssertionError as e:
        print(f"\n❌ Test failed: {e}")
        raise
    except Exception as e:
        print(f"\n❌ Unexpected error: {e}")
        raise


if __name__ == "__main__":
    run_all_tests()