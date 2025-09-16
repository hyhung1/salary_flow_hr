import { useEffect } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { SalaryForm } from "@/components/salary-form";
import { SalaryInput, SalaryResult } from "@shared/schema";

interface EmployeeDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingEmployee: SalaryInput | null;
  onSaveEmployee: (employee: SalaryInput) => void;
  onCalculationComplete: (result: SalaryResult) => void;
}

export function EmployeeDrawer({
  open,
  onOpenChange,
  editingEmployee,
  onSaveEmployee,
  onCalculationComplete,
}: EmployeeDrawerProps) {
  const isEditing = !!editingEmployee;

  // Generate next employee number when adding new employee
  const generateEmployeeNo = () => {
    const now = new Date();
    const timestamp = now.getTime().toString().slice(-6);
    return `VIVN-${timestamp}`;
  };

  const handleCalculationComplete = (result: SalaryResult) => {
    // Save the employee data first
    const employeeData: SalaryInput = {
      employeeNo: result.employeeNo,
      name: result.name,
      salary: result.salary,
      bonus: result.bonus,
      allowanceTax: result.allowanceTax,
      ot15: result.ot15,
      ot20: result.ot20,
      ot30: result.ot30,
      dependants: result.dependants,
      advance: result.advance,
    };
    
    onSaveEmployee(employeeData);
    onCalculationComplete(result);
    
    // Close drawer after successful calculation
    onOpenChange(false);
  };

  const handleFormSubmit = (employee: SalaryInput) => {
    // This is for save without calculation
    onSaveEmployee(employee);
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent 
        side="right" 
        className="w-[600px] sm:w-[700px] overflow-y-auto"
        data-testid="drawer-employee"
      >
        <SheetHeader className="pb-4">
          <SheetTitle data-testid="text-drawer-title">
            {isEditing ? "Edit Employee" : "Add New Employee"}
          </SheetTitle>
          <SheetDescription data-testid="text-drawer-description">
            {isEditing 
              ? "Update employee details and recalculate salary if needed." 
              : "Enter employee information and calculate salary."
            }
          </SheetDescription>
        </SheetHeader>

        <div className="mt-4">
          <SalaryForm
            onCalculationComplete={handleCalculationComplete}
            onClear={() => {}} // Not needed in drawer context
            resetTrigger={0} // Not used in drawer context
            initialValues={editingEmployee || {
              employeeNo: generateEmployeeNo(),
              name: "",
              salary: 0,
              bonus: 0,
              allowanceTax: 0,
              ot15: 0,
              ot20: 0,
              ot30: 0,
              dependants: 0,
              advance: 0,
            }}
            onSave={handleFormSubmit}
            mode={isEditing ? "edit" : "add"}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}