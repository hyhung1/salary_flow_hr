"""
Excel file parser for employee data import.
Based on the reference abc.py implementation.
"""
import pandas as pd
import io
from typing import List, Dict, Any
from ..models.schemas import InsertEmployee


def parse_excel_file(file_content: bytes) -> List[Dict[str, Any]]:
    """
    Parse Excel file and extract employee data.
    
    Args:
        file_content: The Excel file content as bytes
    
    Returns:
        List of employee dictionaries ready for database insertion
    """
    # Read Excel file from bytes
    df = pd.read_excel(io.BytesIO(file_content))
    
    # Normalize column headers: merge consecutive spaces and strip
    df.columns = (
        df.columns.astype(str)
                  .str.replace(r"\s+", " ", regex=True)
                  .str.strip()
    )
    
    # List to store parsed employees
    employees = []
    
    # Process each row
    for idx, row in df.iterrows():
        # Convert idx to int for use in string formatting
        row_num = int(idx) + 1 if isinstance(idx, (int, float)) else 1
        
        # Extract employee data from Excel row
        # Map Excel columns to our employee model
        employee_data = {
            "employeeNo": str(row.get("No.", row.get("Employee No", f"EMP-{row_num:03d}"))),
            "name": str(row.get("Name", f"Employee {row_num}")),
            "salary": float(row.get("Salary", 0) or 0),
            "bonus": float(row.get("Bonus", 0) or 0),
            "allowanceTax": float(row.get("Allowance tính thuế", row.get("Allowance", 0)) or 0),
            "ot15": float(row.get("OT ( 1.5 % )", row.get("OT15", 0)) or 0),
            "ot20": float(row.get("OT( 2.0%)", row.get("OT20", 0)) or 0),
            "ot30": float(row.get("OT( 3.0%)", row.get("OT30", 0)) or 0),
            "dependants": float(row.get("Dependants", 0) or 0),
            "advance": float(row.get("Trừ Adv", row.get("Advance", 0)) or 0)
        }
        
        # Add to list if we have at least a name
        if employee_data["name"] and employee_data["name"] != "nan":
            employees.append(employee_data)
    
    return employees


def validate_employee_data(employee_data: Dict[str, Any]) -> InsertEmployee:
    """
    Validate and convert employee data to InsertEmployee model.
    
    Args:
        employee_data: Raw employee data dictionary
    
    Returns:
        Validated InsertEmployee instance
    
    Raises:
        ValueError: If validation fails
    """
    try:
        # Create InsertEmployee model with validation
        return InsertEmployee(**employee_data)
    except Exception as e:
        raise ValueError(f"Invalid employee data: {str(e)}")