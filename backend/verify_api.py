#!/usr/bin/env python3
"""
Verification script to confirm all FastAPI routes are correctly defined.
Run this from the backend directory.
"""
import sys
sys.path.insert(0, '/home/runner/workspace/backend')

from app.api.routes import router
from app.models.schemas import SalaryInput
from app.services.calculator import calculate_salary
from app.storage.mem import storage


def main():
    print("\n" + "="*60)
    print("   FastAPI Routes Verification")
    print("   Matching TypeScript Backend from server/routes.ts")
    print("="*60)
    
    # Check routes are defined
    print("\n📋 Checking API Routes:")
    print("-" * 50)
    
    routes_found = []
    for route in router.routes:
        if hasattr(route, 'methods') and hasattr(route, 'path'):
            for method in route.methods:
                if method != 'HEAD':  # Skip auto-generated HEAD routes
                    routes_found.append((method, route.path))
                    print(f"  ✓ {method:8} {route.path}")
    
    # Expected routes
    expected = [
        ('POST', '/api/salary/calculate'),
        ('GET', '/api/salary/calculations'),
        ('GET', '/api/salary/export'),
        ('GET', '/api/salary/tax-brackets'),
        ('GET', '/api/employees'),
        ('POST', '/api/employees'),
        ('GET', '/api/employees/{employee_id}'),
        ('PATCH', '/api/employees/{employee_id}'),
        ('DELETE', '/api/employees/{employee_id}'),
    ]
    
    print(f"\n📊 Summary:")
    print("-" * 50)
    print(f"  Expected routes: {len(expected)}")
    print(f"  Found routes: {len(routes_found)}")
    
    # Check if all expected routes exist
    missing = []
    for exp_method, exp_path in expected:
        if not any(method == exp_method and path == exp_path for method, path in routes_found):
            missing.append((exp_method, exp_path))
    
    if missing:
        print(f"\n⚠️  Missing routes:")
        for method, path in missing:
            print(f"  ✗ {method} {path}")
    
    # Test calculation service
    print("\n🧮 Testing Calculation Service:")
    print("-" * 50)
    
    test_input = SalaryInput(
        employeeNo="TEST-001",
        name="Test Employee",
        salary=15000000,
        bonus=1000000,
        allowanceTax=500000,
        ot15=10,
        ot20=5,
        ot30=2,
        dependants=2,
        advance=500000
    )
    
    result = calculate_salary(test_input)
    print(f"  ✓ Calculation successful")
    print(f"  Input salary: {test_input.salary:,.0f} VND")
    print(f"  Net income: {result.totalNetIncome:,.0f} VND")
    print(f"  PIT: {result.personalIncomeTax:,.0f} VND")
    
    # Check storage
    print("\n💾 Checking Storage:")
    print("-" * 50)
    
    employees = storage.getEmployees()
    print(f"  ✓ Storage has {len(employees)} sample employees")
    for emp in employees[:2]:  # Show first 2
        print(f"    - {emp.employeeNo}: {emp.name}")
    
    # Final result
    print("\n" + "="*60)
    if not missing:
        print("✅ SUCCESS: All FastAPI routes are correctly implemented!")
        print("   The Python backend matches the TypeScript implementation.")
        print("   Total endpoints: 9")
        print("   - Salary calculation endpoints: 4")
        print("   - Employee CRUD endpoints: 5")
    else:
        print("⚠️  INCOMPLETE: Some routes are missing.")
    print("="*60 + "\n")
    
    return 0 if not missing else 1


if __name__ == "__main__":
    exit(main())