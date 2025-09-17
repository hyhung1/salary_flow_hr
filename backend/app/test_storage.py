"""
Test script to verify MemStorage implementation works correctly
"""
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.storage import MemStorage
from app.models.schemas import InsertEmployee, EmployeeUpdate, SalaryResult
from datetime import datetime


def test_mem_storage():
    """Test all MemStorage methods"""
    storage = MemStorage()
    
    print("Testing MemStorage implementation...")
    print("=" * 50)
    
    # Test 1: Get initial employees (should have 4 seed employees)
    print("\n1. Testing getEmployees() - should have 4 initial employees:")
    employees = storage.getEmployees()
    assert len(employees) == 4, f"Expected 4 employees, got {len(employees)}"
    print(f"✓ Found {len(employees)} employees")
    for emp in employees:
        print(f"  - {emp.employeeNo}: {emp.name} (Net Income: {emp.totalNetIncome:,.0f} VND)")
    
    # Test 2: Get specific employee
    print("\n2. Testing getEmployee() with valid ID:")
    employee = storage.getEmployee("sample-001")
    assert employee is not None, "Employee sample-001 not found"
    assert employee.name == "Nguyễn Văn A", f"Wrong employee name: {employee.name}"
    print(f"✓ Found employee: {employee.name} ({employee.employeeNo})")
    
    # Test 3: Get non-existent employee
    print("\n3. Testing getEmployee() with invalid ID:")
    employee = storage.getEmployee("invalid-id")
    assert employee is None, "Should return None for invalid ID"
    print("✓ Returns None for invalid ID")
    
    # Test 4: Add new employee
    print("\n4. Testing addEmployee():")
    new_employee_data = InsertEmployee(
        employeeNo="VIVN-0005",
        name="Test Employee",
        augSalary=9523809.52,
        totalOTHours=20,
        totalNetIncome=8500000,
        salary=10000000,
        bonus=500000,
        allowanceTax=200000,
        ot15=10,
        ot20=5,
        ot30=0,
        dependants=1,
        advance=100000,
        overtimePayPIT=100000,
        totalSalary=10323809,
        personalRelief=11000000,
        dependentRelief=4400000,
        assessableIncome=0,
        personalIncomeTax=0,
        employeeInsurance=1050000,
        unionFee=50000,
        overtimePayNonPIT=150000,
        calculatedAt=datetime.now().isoformat()
    )
    new_employee = storage.addEmployee(new_employee_data)
    assert new_employee.id is not None, "New employee should have ID"
    assert new_employee.name == "Test Employee", "Employee name mismatch"
    print(f"✓ Added employee: {new_employee.name} (ID: {new_employee.id})")
    
    # Verify we now have 5 employees
    employees = storage.getEmployees()
    assert len(employees) == 5, f"Expected 5 employees after adding, got {len(employees)}"
    print(f"✓ Total employees now: {len(employees)}")
    
    # Test 5: Update employee
    print("\n5. Testing updateEmployee():")
    update_data = EmployeeUpdate(
        name="Updated Test Employee",
        bonus=1000000
    )
    updated = storage.updateEmployee(new_employee.id, update_data)
    assert updated is not None, "Update failed"
    assert updated.name == "Updated Test Employee", "Name not updated"
    assert updated.bonus == 1000000, "Bonus not updated"
    assert updated.salary == 10000000, "Salary should remain unchanged"
    print(f"✓ Updated employee: {updated.name} (Bonus: {updated.bonus:,.0f})")
    
    # Test 6: Delete employee
    print("\n6. Testing deleteEmployee():")
    result = storage.deleteEmployee(new_employee.id)
    assert result is True, "Delete should return True"
    employees = storage.getEmployees()
    assert len(employees) == 4, f"Expected 4 employees after delete, got {len(employees)}"
    print(f"✓ Deleted employee, remaining: {len(employees)}")
    
    # Test delete non-existent
    result = storage.deleteEmployee("invalid-id")
    assert result is False, "Delete non-existent should return False"
    print("✓ Delete non-existent returns False")
    
    # Test 7: Add calculation
    print("\n7. Testing addCalculation():")
    calc_result = SalaryResult(
        employeeNo="VIVN-0001",
        name="Nguyễn Văn A",
        salary=10000000,
        bonus=500000,
        allowanceTax=200000,
        ot15=10,
        ot20=5,
        ot30=2,
        dependants=2,
        advance=0,
        augSalary=9523809.52,
        overtimePayPIT=103895,
        totalSalary=10327705,
        personalRelief=11000000,
        dependentRelief=8800000,
        assessableIncome=0,
        personalIncomeTax=0,
        employeeInsurance=1050000,
        unionFee=50000,
        overtimePayNonPIT=155843,
        hesoCoeff=12,
        totalOTHours=29,
        totalNetIncome=9383548,
        calculatedAt=datetime.now().isoformat()
    )
    storage.addCalculation(calc_result)
    print("✓ Added calculation")
    
    # Test 8: Get calculations
    print("\n8. Testing getCalculations():")
    calculations = storage.getCalculations()
    assert len(calculations) == 1, f"Expected 1 calculation, got {len(calculations)}"
    print(f"✓ Found {len(calculations)} calculation(s)")
    
    # Test 9: Get specific calculation
    print("\n9. Testing getCalculation():")
    calc = storage.getCalculation(0)
    assert calc is not None, "Calculation not found"
    assert calc.name == "Nguyễn Văn A", f"Wrong calculation name: {calc.name}"
    print(f"✓ Found calculation for: {calc.name}")
    
    # Test 10: Clear all
    print("\n10. Testing clearAll():")
    storage.clearAll()
    employees = storage.getEmployees()
    calculations = storage.getCalculations()
    assert len(employees) == 4, "Should re-initialize with 4 employees after clear"
    assert len(calculations) == 0, "Calculations should be empty after clear"
    print(f"✓ Clear successful - {len(employees)} employees (re-initialized), {len(calculations)} calculations")
    
    print("\n" + "=" * 50)
    print("✓ All tests passed successfully!")
    return True


if __name__ == "__main__":
    try:
        test_mem_storage()
    except AssertionError as e:
        print(f"\n✗ Test failed: {e}")
        sys.exit(1)
    except Exception as e:
        print(f"\n✗ Unexpected error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)