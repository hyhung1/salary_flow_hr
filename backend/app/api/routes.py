"""
FastAPI routes for salary calculation application.
Implements all endpoints matching the Express TypeScript backend.
"""
import csv
import io
from typing import List, Optional
from fastapi import APIRouter, HTTPException, Response, UploadFile, File
from fastapi.responses import StreamingResponse

from ..models.schemas import (
    SalaryInput,
    SalaryResult,
    InsertEmployee,
    SelectEmployee,
    EmployeeUpdate,
    TaxBracket
)
from ..services.calculator import calculate_salary
from ..services.excel_parser import parse_excel_file
from ..services.payslip_excel_generator import generate_payslip_excel
from ..services.batch_payslip_generator import generate_batch_payslip_zip
from ..services.excel_exporter import export_employees_to_excel
from ..storage.mem import storage

# Create router with /api prefix
router = APIRouter(prefix="/api")

# Vietnamese tax brackets for 2024 (for reference endpoint)
TAX_BRACKETS = [
    TaxBracket(limit=5_000_000, rate=0.05, deduction=0),
    TaxBracket(limit=10_000_000, rate=0.10, deduction=250_000),
    TaxBracket(limit=18_000_000, rate=0.15, deduction=750_000),
    TaxBracket(limit=32_000_000, rate=0.20, deduction=1_650_000),
    TaxBracket(limit=52_000_000, rate=0.25, deduction=3_250_000),
    TaxBracket(limit=80_000_000, rate=0.30, deduction=5_850_000),
    TaxBracket(limit=999_999_999_999, rate=0.35, deduction=9_850_000),  # Max value instead of inf
]


# ============ Salary Calculation Endpoints ============

@router.post("/salary/calculate", response_model=SalaryResult)
async def calculate_salary_endpoint(input_data: SalaryInput):
    """
    Calculate salary based on Vietnamese tax laws and regulations.
    
    Args:
        input_data: Salary calculation input with employee information
        
    Returns:
        SalaryResult with all calculated components
        
    Raises:
        HTTPException: If validation fails
    """
    try:
        # Calculate salary using the service
        result = calculate_salary(input_data)
        
        # Save calculation to storage
        storage.addCalculation(result)
        
        return result
    except ValueError as e:
        raise HTTPException(
            status_code=400,
            detail={"message": "Invalid input data", "errors": [str(e)]}
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail={"message": "Failed to calculate salary", "errors": [str(e)]}
        )


@router.get("/salary/calculations", response_model=List[SalaryResult])
async def get_all_calculations():
    """
    Get all stored salary calculations.
    
    Returns:
        List of all salary calculation results
    """
    try:
        calculations = storage.getCalculations()
        return calculations
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail={"message": "Failed to retrieve calculations", "errors": [str(e)]}
        )


@router.get("/salary/export")
async def export_calculations_csv():
    """
    Export all salary calculations as CSV file.
    
    Returns:
        CSV file with salary calculation data
    """
    try:
        # Get all employees from storage
        employees = storage.getEmployees()
        
        if not employees:
            # Return empty CSV with headers only
            output = io.StringIO()
            writer = csv.writer(output)
            writer.writerow(["Employee No", "Name", "Aug's Salary", "Total OT Hours", "Total Net Income"])
            output.seek(0)
            
            return StreamingResponse(
                io.BytesIO(output.getvalue().encode('utf-8-sig')),
                media_type='text/csv',
                headers={
                    'Content-Disposition': 'attachment; filename="salary_calculations.csv"'
                }
            )
        
        # Create CSV in memory
        output = io.StringIO()
        writer = csv.writer(output)
        
        # Write headers
        writer.writerow(["Employee No", "Name", "Aug's Salary", "Total OT Hours", "Total Net Income"])
        
        # Write employee data
        for employee in employees:
            writer.writerow([
                employee.employeeNo,
                employee.name,
                employee.augSalary,
                employee.totalOTHours,
                employee.totalNetIncome
            ])
        
        # Reset stream position
        output.seek(0)
        
        # Return CSV response with UTF-8 BOM for Excel compatibility
        return StreamingResponse(
            io.BytesIO(output.getvalue().encode('utf-8-sig')),
            media_type='text/csv',
            headers={
                'Content-Disposition': 'attachment; filename="salary_calculations.csv"'
            }
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail={"message": "Failed to export calculations", "errors": [str(e)]}
        )


@router.get("/salary/tax-brackets", response_model=List[TaxBracket])
async def get_tax_brackets():
    """
    Get Vietnamese tax brackets for reference.
    
    Returns:
        List of tax brackets with limits, rates, and deductions
    """
    return TAX_BRACKETS


# ============ Employee Management Endpoints ============

@router.get("/employees", response_model=List[SelectEmployee])
async def get_all_employees():
    """
    Get all employees from storage.
    
    Returns:
        List of all employees
    """
    try:
        employees = storage.getEmployees()
        return employees
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail={"message": "Failed to retrieve employees", "errors": [str(e)]}
        )


@router.post("/employees", response_model=SelectEmployee, status_code=201)
async def create_employee(employee_data: InsertEmployee):
    """
    Create a new employee from calculation result.
    
    Args:
        employee_data: Employee data to save
        
    Returns:
        Created employee with generated ID
        
    Raises:
        HTTPException: If validation fails
    """
    try:
        # Save employee to storage
        saved_employee = storage.addEmployee(employee_data)
        return saved_employee
    except ValueError as e:
        raise HTTPException(
            status_code=400,
            detail={"message": "Invalid employee data", "errors": [str(e)]}
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail={"message": "Failed to create employee", "errors": [str(e)]}
        )


@router.get("/employees/export-excel")
async def export_employees_excel():
    """
    Export all employees as Excel file in the Vietnamese salary format.
    
    Returns:
        Excel file with all employee data formatted for Vietnamese salary calculations
    """
    from datetime import datetime
    
    try:
        # Get all employees from storage
        employees = storage.getEmployees()
        
        if not employees:
            raise HTTPException(
                status_code=404,
                detail={"message": "No employees to export"}
            )
        
        # Generate Excel file
        excel_content = export_employees_to_excel(employees)
        
        # Create filename with timestamp
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"payroll_{timestamp}.xlsx"
        
        # Return Excel file as streaming response (no local saving)
        return StreamingResponse(
            io.BytesIO(excel_content),
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            headers={
                "Content-Disposition": f"attachment; filename={filename}"
            }
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail={"message": f"Failed to export employees to Excel: {str(e)}"}
        )


@router.get("/employees/export-json")
async def export_employees_json():
    """
    Export all employees as JSON in the specific Vietnamese salary format.
    
    Returns:
        JSON file with all employee data formatted for Vietnamese salary calculations
    """
    import json
    from datetime import datetime
    
    try:
        # Get all employees from storage
        employees = storage.getEmployees()
        
        if not employees:
            return {
                "success": False,
                "message": "No employees to export",
                "data": []
            }
        
        # Format each employee in the Vietnamese salary format
        formatted_employees = []
        for emp in employees:
            formatted_emp = {
                "No.": emp.employeeNo,
                "Name": emp.name,
                "Salary": emp.salary,
                "Aug's salary": emp.augSalary,
                "Bonus": emp.bonus,
                "Allowance tính thuế": emp.allowanceTax,
                "Over time Pay PIT": emp.overtimePayPIT,
                "Total Salary": emp.totalSalary,
                "Dependants": emp.dependants,
                "Personal relief": emp.personalRelief,
                "Dependent relief": emp.dependentRelief,
                "Assessable income": emp.assessableIncome,
                "thu nhập ko tính thuế (PIT)": 0,  # This field is not in our model
                "Personal Income tax": emp.personalIncomeTax,
                "Insurance contribution - Company's pay (21.5%)": emp.companyInsurance,
                "Insurance contribution - Employee' s pay (10,5%)": emp.employeeInsurance,
                "Đoàn phí": emp.unionFee,
                "Over time none pay PIT": emp.overtimePayNonPIT,
                "Trừ Adv": emp.advance,
                "Total Net Income": emp.totalNetIncome,
                "He so": emp.heSo,
                "OT ( 1.5 % )": emp.ot15,
                "OT( 2.0%)": emp.ot20,
                "OT( 3.0%)": emp.ot30,
                "Total OT hours": emp.totalOTHours
            }
            formatted_employees.append(formatted_emp)
        
        # Return the JSON data for download (no local saving)
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"payroll_{timestamp}.json"
        return {
            "success": True,
            "message": f"Exported {len(employees)} employees",
            "filename": filename,
            "data": formatted_employees
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail={"message": f"Failed to export employees: {str(e)}"}
        )


@router.get("/employees/{employee_id}", response_model=SelectEmployee)
async def get_employee(employee_id: str):
    """
    Get a single employee by ID.
    
    Args:
        employee_id: The employee ID to lookup
        
    Returns:
        Employee data if found
        
    Raises:
        HTTPException: If employee not found
    """
    employee = storage.getEmployee(employee_id)
    if not employee:
        raise HTTPException(
            status_code=404,
            detail={"message": "Employee not found"}
        )
    return employee


@router.patch("/employees/bulk-update")
async def bulk_update_employees(bulk_data: dict):
    """
    Update a specific field for all employees.
    
    Args:
        bulk_data: Dictionary containing 'field' and 'value' to update
        
    Returns:
        Success status with count of updated employees
        
    Raises:
        HTTPException: If invalid field or update fails
    """
    try:
        field = bulk_data.get('field')
        value = bulk_data.get('value')
        
        if not field or value is None:
            raise HTTPException(
                status_code=400,
                detail={"message": "Missing field or value in request"}
            )
        
        # Allowed fields for bulk update
        allowed_fields = ['bonus', 'personalRelief', 'dependentRelief', 'allowanceTax']
        if field not in allowed_fields:
            raise HTTPException(
                status_code=400,
                detail={"message": f"Field '{field}' is not allowed for bulk update"}
            )
        
        # Get all employees
        employees = storage.getEmployees()
        updated_count = 0
        
        # Update each employee with the new field value
        for employee in employees:
            # Create update data with just the field to update
            update_data = EmployeeUpdate(**{field: value})
            
            # Recalculate the employee's salary with the new value
            # Get existing employee data and update the field
            employee_dict = employee.model_dump()
            employee_dict[field] = value
            
            # Create calculation input from updated data
            calc_input = SalaryInput(
                employeeNo=employee.employeeNo,
                name=employee.name,
                salary=employee.salary,
                bonus=employee_dict.get('bonus', employee.bonus),
                allowanceTax=employee_dict.get('allowanceTax', employee.allowanceTax),
                ot15=employee.ot15,
                ot20=employee.ot20,
                ot30=employee.ot30,
                dependants=employee.dependants,
                advance=employee.advance,
                personalRelief=employee_dict.get('personalRelief', employee.personalRelief),
                dependentRelief=employee_dict.get('dependentRelief', employee.dependentRelief)
            )
            
            # Calculate the new result
            result = calculate_salary(calc_input)
            
            # Update employee with full recalculated data
            storage.updateEmployee(employee.id, result)
            updated_count += 1
        
        return {
            "success": True,
            "message": f"Successfully updated {field} for {updated_count} employees",
            "updatedCount": updated_count
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail={"message": f"Failed to bulk update employees: {str(e)}"}
        )


@router.patch("/employees/{employee_id}", response_model=SelectEmployee)
async def update_employee(employee_id: str, update_data: EmployeeUpdate):
    """
    Update employee with partial data (PATCH operation).
    
    Args:
        employee_id: The employee ID to update
        update_data: Partial employee data to update
        
    Returns:
        Updated employee data
        
    Raises:
        HTTPException: If employee not found or validation fails
    """
    try:
        updated_employee = storage.updateEmployee(employee_id, update_data)
        if not updated_employee:
            raise HTTPException(
                status_code=404,
                detail={"message": "Employee not found"}
            )
        return updated_employee
    except ValueError as e:
        raise HTTPException(
            status_code=400,
            detail={"message": "Invalid employee data", "errors": [str(e)]}
        )
    except Exception as e:
        if "not found" in str(e).lower():
            raise HTTPException(
                status_code=404,
                detail={"message": "Employee not found"}
            )
        raise HTTPException(
            status_code=500,
            detail={"message": "Failed to update employee", "errors": [str(e)]}
        )


@router.delete("/employees/{employee_id}", status_code=204)
async def delete_employee(employee_id: str):
    """
    Delete an employee by ID.
    
    Args:
        employee_id: The employee ID to delete
        
    Returns:
        Empty response with 204 status on success
        
    Raises:
        HTTPException: If employee not found
    """
    try:
        success = storage.deleteEmployee(employee_id)
        if not success:
            raise HTTPException(
                status_code=404,
                detail={"message": "Employee not found"}
            )
        # Return 204 No Content on successful deletion
        return Response(status_code=204)
    except Exception as e:
        if "not found" in str(e).lower():
            raise HTTPException(
                status_code=404,
                detail={"message": "Employee not found"}
            )
        raise HTTPException(
            status_code=500,
            detail={"message": "Failed to delete employee", "errors": [str(e)]}
        )


@router.post("/employees/upload-excel")
async def upload_excel_file(file: UploadFile = File(...)):
    """
    Upload an Excel file to import multiple employees.
    
    Args:
        file: Excel file containing employee data
        
    Returns:
        List of created employees and any errors
        
    Raises:
        HTTPException: If file is invalid or processing fails
    """
    # Validate file extension
    if not file.filename or not file.filename.endswith(('.xlsx', '.xls')):
        raise HTTPException(
            status_code=400,
            detail={"message": "Invalid file type. Please upload an Excel file (.xlsx or .xls)"}
        )
    
    try:
        # Read file content
        content = await file.read()
        
        # Parse Excel file
        employee_data_list = parse_excel_file(content)
        
        if not employee_data_list:
            raise HTTPException(
                status_code=400,
                detail={"message": "No valid employee data found in the Excel file"}
            )
        
        # Clear all existing employees before importing new ones
        deleted_count = storage.clearAllEmployees()
        
        # Process each employee
        created_employees = []
        errors = []
        
        for idx, employee_data in enumerate(employee_data_list):
            try:
                # First, create SalaryInput from the employee data to calculate results
                salary_input = SalaryInput(**employee_data)
                
                # Calculate salary to get all the computed fields
                calculated_result = calculate_salary(salary_input)
                
                # Convert SalaryResult to InsertEmployee (they have the same fields)
                insert_data = InsertEmployee(**calculated_result.model_dump())
                
                # Add employee to storage
                created_employee = storage.addEmployee(insert_data)
                created_employees.append(created_employee)
                
            except Exception as e:
                errors.append({
                    "row": idx + 1,
                    "employeeNo": employee_data.get("employeeNo", "Unknown"),
                    "name": employee_data.get("name", "Unknown"),
                    "error": str(e)
                })
        
        # Return result summary
        return {
            "success": True,
            "message": f"Cleared {deleted_count} existing employees. Successfully imported {len(created_employees)} new employees",
            "imported": len(created_employees),
            "failed": len(errors),
            "deleted": deleted_count,
            "employees": created_employees,
            "errors": errors
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail={"message": f"Failed to process Excel file: {str(e)}"}
        )


@router.post("/payslip/download-excel")
async def download_payslip_excel(calculation_data: dict):
    """
    Generate and download a personalized pay slip Excel file.
    
    Args:
        calculation_data: Dictionary containing all calculation values from frontend
        
    Returns:
        Excel file as StreamingResponse
        
    Raises:
        HTTPException: If generation fails
    """
    try:
        # Generate the Excel file
        excel_bytes = generate_payslip_excel(calculation_data)
        
        # Get employee name for filename, with fallback
        employee_name = calculation_data.get('name', 'Employee')
        
        # Create ASCII-safe filename for compatibility
        import unicodedata
        import re
        
        # Convert Vietnamese characters to ASCII equivalents
        ascii_name = unicodedata.normalize('NFKD', employee_name)
        ascii_name = ''.join(c for c in ascii_name if not unicodedata.combining(c))
        # Clean filename - keep only alphanumeric, spaces, hyphens, underscores
        safe_name = re.sub(r'[^\w\s-]', '', ascii_name).strip()
        safe_name = re.sub(r'[-\s]+', '_', safe_name)
        filename = f"Payslip_{safe_name}.xlsx"
        
        # Create proper Content-Disposition header with both ASCII and UTF-8 versions
        from urllib.parse import quote
        
        # ASCII filename for old browsers
        ascii_header = f'attachment; filename="{filename}"'
        
        # UTF-8 filename for modern browsers (RFC 5987)
        utf8_filename = f"Payslip_{employee_name}.xlsx"
        utf8_encoded = quote(utf8_filename.encode('utf-8'))
        utf8_header = f"filename*=UTF-8''{utf8_encoded}"
        
        # Combine both for maximum compatibility
        content_disposition = f"{ascii_header}; {utf8_header}"
        
        # Create a streaming response
        def generate():
            yield excel_bytes
            
        response = StreamingResponse(
            generate(),
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            headers={"Content-Disposition": content_disposition}
        )
        return response
        
    except FileNotFoundError as e:
        raise HTTPException(
            status_code=500,
            detail={"message": f"Template file not found: {str(e)}"}
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail={"message": f"Failed to generate pay slip: {str(e)}"}
        )


@router.get("/payslips/download-all-excel")
async def download_all_payslips_excel():
    """
    Generate and download a ZIP file containing Excel pay slips for all employees.
    
    Returns:
        ZIP file containing individual Excel pay slips for each employee
        
    Raises:
        HTTPException: If generation fails or no employees found
    """
    try:
        # Get all employees
        employees = storage.getEmployees()
        
        if not employees:
            raise HTTPException(
                status_code=404,
                detail={"message": "No employees found to generate pay slips"}
            )
        
        # Generate ZIP file with all pay slips
        zip_bytes = generate_batch_payslip_zip(employees)
        
        if not zip_bytes:
            raise HTTPException(
                status_code=500,
                detail={"message": "Failed to generate any pay slip files"}
            )
        
        # Create filename with current date
        from datetime import datetime
        current_date = datetime.now().strftime("%Y%m%d")
        filename = f"All_Payslips_{current_date}.zip"
        
        # Return ZIP file as download
        def generate():
            yield zip_bytes
            
        return StreamingResponse(
            generate(),
            media_type="application/zip",
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail={"message": f"Failed to generate pay slips: {str(e)}"}
        )


