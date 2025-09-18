"""
Excel file exporter for employee salary data.
Generates Excel files with Vietnamese salary format.
"""
import pandas as pd
import io
from typing import List
from datetime import datetime
from ..models.schemas import SelectEmployee


def export_employees_to_excel(employees: List[SelectEmployee]) -> bytes:
    """
    Export employees to Excel format with Vietnamese salary structure.
    
    Args:
        employees: List of employee records to export
        
    Returns:
        Excel file content as bytes
    """
    # Prepare data for DataFrame
    excel_data = []
    
    for idx, emp in enumerate(employees, start=1):
        row = {
            "STT": idx,  # Ordinal number starting from 1
            "No.": emp.employeeNo,
            "Name ": emp.name,
            "Salary ": emp.salary,
            "Aug's salary ": emp.augSalary,
            "Bonus ": emp.bonus,
            "Allowance tính thuế ": emp.allowanceTax,
            "Over time Pay PIT": emp.overtimePayPIT,
            "Total Salary ": emp.totalSalary,
            "Dependants ": emp.dependants,
            "Personal \nrelief": emp.personalRelief,
            "Dependent \nrelief": emp.dependentRelief,
            "Assessable income": emp.assessableIncome,
            "thu nhập \nko tính thuế (PIT)": 0,  # This field is not in our model
            "Personal Income tax": emp.personalIncomeTax,
            "Insurance contribution - Company's pay (21.5%)": emp.companyInsurance,
            "Insurance contribution - Employee' s pay (10,5%)": emp.employeeInsurance,
            "Đoàn phí ": emp.unionFee,
            "Over time none pay PIT": emp.overtimePayNonPIT,
            "Trừ Adv ": emp.advance,
            "Total Net Income ": emp.totalNetIncome,
            "He so ": emp.heSo,
            "OT ( 1.5 % ) ": emp.ot15,
            "OT( 2.0%)": emp.ot20,
            "OT( 3.0%) ": emp.ot30,
            "Total OT hours ": emp.totalOTHours
        }
        excel_data.append(row)
    
    # Create DataFrame
    df = pd.DataFrame(excel_data)
    
    # Create Excel file in memory
    output = io.BytesIO()
    
    # Write to Excel with formatting
    with pd.ExcelWriter(output, engine='openpyxl', mode='w') as writer:
        df.to_excel(writer, sheet_name='Salary Data', index=False, startrow=0)
        
        # Get the workbook and worksheet
        workbook = writer.book
        worksheet = writer.sheets['Salary Data']
        
        # Adjust column widths based on content
        for column in worksheet.columns:
            max_length = 0
            column_letter = column[0].column_letter
            
            for cell in column:
                try:
                    if cell.value:
                        # Convert to string to measure length
                        cell_str = str(cell.value)
                        # Handle multi-line headers
                        max_line_length = max(len(line) for line in cell_str.split('\n'))
                        max_length = max(max_length, max_line_length)
                except:
                    pass
            
            # Set minimum width to 10, maximum to 30
            adjusted_width = min(max(max_length + 2, 10), 30)
            worksheet.column_dimensions[column_letter].width = adjusted_width
        
        # Format numbers (currency and regular numbers)
        for row in worksheet.iter_rows(min_row=2):  # Skip header row
            for idx, cell in enumerate(row):
                if cell.value is not None and isinstance(cell.value, (int, float)):
                    # Currency columns (VND format)
                    if idx in [3, 4, 5, 6, 7, 8, 10, 11, 12, 14, 15, 16, 17, 18, 19, 20]:
                        cell.number_format = '#,##0'
                    # Regular number columns
                    elif idx in [9, 21, 22, 23, 24, 25]:
                        cell.number_format = '0.00'
        
        # Apply header formatting
        for cell in worksheet[1]:
            cell.font = cell.font.copy(bold=True)
            from openpyxl.styles import Alignment
            cell.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)
    
    # Get the Excel file bytes
    output.seek(0)
    return output.read()