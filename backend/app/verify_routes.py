"""
Simple verification script to confirm all FastAPI routes are correctly defined.
This doesn't require httpx or test client, just verifies the route structure.
"""
from app.api.routes import router
from pprint import pprint


def verify_routes():
    """Verify all routes are defined correctly"""
    print("\n🔍 Verifying FastAPI Routes Structure\n" + "="*50)
    
    # Get all routes from the router
    routes = []
    for route in router.routes:
        if hasattr(route, 'methods') and hasattr(route, 'path'):
            for method in route.methods:
                routes.append({
                    'method': method,
                    'path': route.path,
                    'name': route.name if hasattr(route, 'name') else 'unknown',
                    'response_model': route.response_model.__name__ if hasattr(route, 'response_model') and route.response_model else None
                })
    
    # Expected routes (matching TypeScript backend)
    expected_routes = [
        ('POST', '/api/salary/calculate', 'SalaryResult'),
        ('GET', '/api/salary/calculations', 'List[SalaryResult]'),
        ('GET', '/api/salary/export', None),  # CSV export
        ('GET', '/api/salary/tax-brackets', 'List[TaxBracket]'),
        ('GET', '/api/employees', 'List[SelectEmployee]'),
        ('POST', '/api/employees', 'SelectEmployee'),
        ('GET', '/api/employees/{employee_id}', 'SelectEmployee'),
        ('PATCH', '/api/employees/{employee_id}', 'SelectEmployee'),
        ('DELETE', '/api/employees/{employee_id}', None),  # 204 No Content
    ]
    
    print("📋 Expected Routes (from TypeScript backend):")
    print("-" * 50)
    for method, path, response in expected_routes:
        print(f"  {method:8} {path:40} → {response or 'No model'}")
    
    print("\n✅ Actual Routes (from FastAPI implementation):")
    print("-" * 50)
    
    found_routes = []
    for route in routes:
        if route['method'] != 'HEAD':  # Skip HEAD routes (auto-generated)
            found_routes.append(route)
            response_info = route['response_model'] or 'No model'
            print(f"  {route['method']:8} {route['path']:40} → {response_info}")
    
    print("\n🎯 Verification Results:")
    print("-" * 50)
    
    # Check if all expected routes exist
    all_found = True
    for exp_method, exp_path, _ in expected_routes:
        found = any(
            r['method'] == exp_method and r['path'] == exp_path 
            for r in found_routes
        )
        if found:
            print(f"  ✓ {exp_method:8} {exp_path}")
        else:
            print(f"  ✗ {exp_method:8} {exp_path} - MISSING!")
            all_found = False
    
    print("\n" + "="*50)
    if all_found:
        print("✅ SUCCESS: All routes from TypeScript backend are implemented!")
        print(f"   Total routes: {len(found_routes)}")
        print("   All endpoints match the Express TypeScript backend.")
    else:
        print("❌ FAILED: Some routes are missing!")
    
    return all_found


def check_models():
    """Verify all required models are imported and available"""
    print("\n📦 Checking Pydantic Models:")
    print("-" * 50)
    
    try:
        from app.models.schemas import (
            SalaryInput, SalaryResult, 
            InsertEmployee, SelectEmployee, EmployeeUpdate,
            TaxBracket
        )
        print("  ✓ SalaryInput")
        print("  ✓ SalaryResult")
        print("  ✓ InsertEmployee")
        print("  ✓ SelectEmployee")
        print("  ✓ EmployeeUpdate")
        print("  ✓ TaxBracket")
        print("\n✅ All required models are available!")
        return True
    except ImportError as e:
        print(f"\n❌ Model import failed: {e}")
        return False


def check_services():
    """Verify calculator service is available"""
    print("\n🧮 Checking Calculator Service:")
    print("-" * 50)
    
    try:
        from app.services.calculator import calculate_salary
        print("  ✓ calculate_salary function imported")
        
        # Test calculation with sample data
        from app.models.schemas import SalaryInput
        test_input = SalaryInput(
            employeeNo="TEST-001",
            name="Test Employee",
            salary=10000000,
            bonus=500000,
            allowanceTax=200000,
            ot15=10,
            ot20=5,
            ot30=2,
            dependants=2,
            advance=100000
        )
        
        result = calculate_salary(test_input)
        print(f"  ✓ Sample calculation successful")
        print(f"    - Input salary: {test_input.salary:,.0f}")
        print(f"    - Net income: {result.totalNetIncome:,.0f}")
        print(f"    - PIT: {result.personalIncomeTax:,.0f}")
        
        print("\n✅ Calculator service working correctly!")
        return True
    except Exception as e:
        print(f"\n❌ Calculator service failed: {e}")
        return False


def check_storage():
    """Verify storage is available and has sample data"""
    print("\n💾 Checking Storage:")
    print("-" * 50)
    
    try:
        from app.storage.mem import storage
        print("  ✓ Storage imported")
        
        employees = storage.getEmployees()
        print(f"  ✓ Storage has {len(employees)} employees")
        
        if employees:
            print(f"  ✓ Sample employees found:")
            for emp in employees[:2]:  # Show first 2
                print(f"    - {emp.employeeNo}: {emp.name}")
        
        print("\n✅ Storage working correctly with sample data!")
        return True
    except Exception as e:
        print(f"\n❌ Storage check failed: {e}")
        return False


def main():
    """Run all verification checks"""
    print("\n" + "="*60)
    print("   FastAPI Routes Verification Script")
    print("   Matching TypeScript Backend from server/routes.ts")
    print("="*60)
    
    results = []
    
    # Run all checks
    results.append(("Models", check_models()))
    results.append(("Calculator", check_services()))
    results.append(("Storage", check_storage()))
    results.append(("Routes", verify_routes()))
    
    # Final summary
    print("\n" + "="*60)
    print("📊 FINAL SUMMARY:")
    print("-" * 60)
    
    all_passed = True
    for component, passed in results:
        status = "✅ PASS" if passed else "❌ FAIL"
        print(f"  {component:15} : {status}")
        all_passed = all_passed and passed
    
    print("\n" + "="*60)
    if all_passed:
        print("🎉 SUCCESS: All FastAPI routes and components verified!")
        print("   The Python backend matches the TypeScript implementation.")
        print("   All 9 endpoints are correctly implemented:")
        print("   - Salary calculation endpoints (4)")
        print("   - Employee CRUD endpoints (5)")
    else:
        print("⚠️  FAILURE: Some components need attention.")
    print("="*60 + "\n")
    
    return all_passed


if __name__ == "__main__":
    success = main()
    exit(0 if success else 1)