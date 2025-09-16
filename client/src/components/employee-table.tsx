import { useState } from "react";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Edit, 
  Calculator, 
  Trash2, 
  Users,
  AlertCircle 
} from "lucide-react";
import { SalaryInput, SalaryResult } from "@shared/schema";
import { formatCurrency } from "@/lib/salary-calculator";

interface EmployeeTableProps {
  employees: SalaryInput[];
  results: Map<string, SalaryResult>;
  selectedRows: Set<string>;
  onSelectionChange: (employeeNo: string, selected: boolean) => void;
  onSelectAll: (selected: boolean) => void;
  onEditEmployee: (employee: SalaryInput) => void;
  onCalculateEmployee: (employee: SalaryInput) => void;
  onDeleteEmployee: (employeeNo: string) => void;
}

export function EmployeeTable({
  employees,
  results,
  selectedRows,
  onSelectionChange,
  onSelectAll,
  onEditEmployee,
  onCalculateEmployee,
  onDeleteEmployee,
}: EmployeeTableProps) {
  const allSelected = employees.length > 0 && employees.every(emp => selectedRows.has(emp.employeeNo));
  const someSelected = employees.some(emp => selectedRows.has(emp.employeeNo));

  const getEmployeeStatus = (employee: SalaryInput): 'calculated' | 'pending' | 'none' => {
    const result = results.get(employee.employeeNo);
    if (result) return 'calculated';
    // Check if employee has any significant data beyond basic info
    if (employee.salary > 0 || employee.bonus > 0 || employee.ot15 > 0 || employee.ot20 > 0 || employee.ot30 > 0) {
      return 'pending';
    }
    return 'none';
  };

  const getStatusBadge = (status: 'calculated' | 'pending' | 'none') => {
    switch (status) {
      case 'calculated':
        return <Badge variant="default" className="bg-green-100 text-green-800" data-testid="badge-calculated">Calculated</Badge>;
      case 'pending':
        return <Badge variant="secondary" data-testid="badge-pending">Pending</Badge>;
      case 'none':
        return <Badge variant="outline" data-testid="badge-draft">Draft</Badge>;
    }
  };

  if (employees.length === 0) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <Users className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-muted-foreground mb-2">
            No Employees Added
          </h3>
          <p className="text-sm text-muted-foreground mb-4">
            Start by adding employees to calculate their salaries.
          </p>
          <div className="flex items-center justify-center text-sm text-muted-foreground">
            <AlertCircle className="h-4 w-4 mr-2" />
            Click "Add Employee" to get started
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">
                <Checkbox
                  checked={allSelected}
                  onCheckedChange={onSelectAll}
                  aria-label="Select all employees"
                  data-testid="checkbox-select-all"
                />
              </TableHead>
              <TableHead>Employee No</TableHead>
              <TableHead>Name</TableHead>
              <TableHead className="text-right">Base Salary</TableHead>
              <TableHead className="text-center">Total OT Hours</TableHead>
              <TableHead className="text-right">Net Income</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className="text-center w-32">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {employees.map((employee) => {
              const isSelected = selectedRows.has(employee.employeeNo);
              const status = getEmployeeStatus(employee);
              const result = results.get(employee.employeeNo);
              const totalOTHours = employee.ot15 + employee.ot20 + employee.ot30;

              return (
                <TableRow 
                  key={employee.employeeNo}
                  data-testid={`row-employee-${employee.employeeNo}`}
                  className={isSelected ? "bg-muted/50" : ""}
                >
                  <TableCell>
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={(checked) => onSelectionChange(employee.employeeNo, !!checked)}
                      aria-label={`Select ${employee.name}`}
                      data-testid={`checkbox-employee-${employee.employeeNo}`}
                    />
                  </TableCell>
                  <TableCell className="font-medium" data-testid={`text-employee-no-${employee.employeeNo}`}>
                    {employee.employeeNo}
                  </TableCell>
                  <TableCell data-testid={`text-employee-name-${employee.employeeNo}`}>
                    {employee.name}
                  </TableCell>
                  <TableCell className="text-right" data-testid={`text-base-salary-${employee.employeeNo}`}>
                    {formatCurrency(employee.salary)}
                  </TableCell>
                  <TableCell className="text-center" data-testid={`text-ot-hours-${employee.employeeNo}`}>
                    {totalOTHours > 0 ? totalOTHours : '-'}
                  </TableCell>
                  <TableCell className="text-right" data-testid={`text-net-income-${employee.employeeNo}`}>
                    {result ? formatCurrency(result.totalNetIncome) : '-'}
                  </TableCell>
                  <TableCell className="text-center">
                    {getStatusBadge(status)}
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex justify-center space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEditEmployee(employee)}
                        data-testid={`button-edit-${employee.employeeNo}`}
                        className="h-8 w-8 p-0"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onCalculateEmployee(employee)}
                        data-testid={`button-calculate-${employee.employeeNo}`}
                        className="h-8 w-8 p-0"
                        disabled={status === 'none'}
                      >
                        <Calculator className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDeleteEmployee(employee.employeeNo)}
                        data-testid={`button-delete-${employee.employeeNo}`}
                        className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}