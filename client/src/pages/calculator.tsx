import { useState, useCallback } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { EmployeeTable } from "@/components/employee-table";
import { EmployeeDrawer } from "@/components/employee-drawer";
import { EmployeeToolbar } from "@/components/employee-toolbar";
import { SalaryResults } from "@/components/salary-results";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  Calculator, 
  BarChart3, 
  TrendingUp,
  DollarSign,
  Users 
} from "lucide-react";
import { 
  SalaryInput, 
  SalaryResult 
} from "@shared/schema";
import { 
  formatCurrencyWithUnit, 
  downloadJsonFile, 
  buildExportData, 
  validateExportConditions 
} from "@/lib/salary-calculator";

export default function SalaryCalculator() {
  // State for employees and results
  const [employees, setEmployees] = useState<SalaryInput[]>([]);
  const [results, setResults] = useState<Map<string, SalaryResult>>(new Map());
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  
  // State for drawer
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<SalaryInput | null>(null);
  
  // State for selected employee results display
  const [selectedEmployeeResult, setSelectedEmployeeResult] = useState<SalaryResult | null>(null);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Calculate aggregate statistics
  const totalEmployees = employees.length;
  const calculatedCount = results.size;
  const selectedCount = selectedRows.size;
  
  const aggregateStats = {
    totalGross: Array.from(results.values()).reduce((sum, result) => sum + result.totalSalary, 0),
    totalNet: Array.from(results.values()).reduce((sum, result) => sum + result.totalNetIncome, 0),
    totalTax: Array.from(results.values()).reduce((sum, result) => sum + result.personalIncomeTax, 0),
    totalInsurance: Array.from(results.values()).reduce((sum, result) => sum + result.employeeInsurance, 0),
  };

  // Mutations for batch operations
  const calculateAllMutation = useMutation({
    mutationFn: async (employeeList: SalaryInput[]) => {
      // Use the batch endpoint for better efficiency
      const response = await apiRequest("POST", "/api/salary/calculate/batch", employeeList);
      return response.json();
    },
    onSuccess: (batchResult: any) => {
      // Extract results from BatchSalaryResult and update state
      const newResults = new Map(results);
      batchResult.results.forEach((result: SalaryResult) => {
        newResults.set(result.employeeNo, result);
      });
      setResults(newResults);
      toast({
        title: "Batch Calculation Complete",
        description: `Successfully calculated salaries for ${batchResult.results.length} employees.`,
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Batch Calculation Failed",
        description: error.message || "Failed to calculate salaries for some employees.",
      });
    },
  });

  const exportSelectedMutation = useMutation({
    mutationFn: async (employeeIds: string[]) => {
      // Client-side export logic
      const validation = validateExportConditions(results, employeeIds);
      
      if (!validation.valid) {
        throw new Error(validation.errorMessage);
      }
      
      // Show warning if some employees will be excluded
      if (validation.errorMessage) {
        toast({
          title: "Export Warning",
          description: validation.errorMessage,
          variant: "default",
        });
      }
      
      const { exportData, resultCount } = buildExportData(results, employeeIds);
      
      return { exportData, resultCount };
    },
    onSuccess: ({ exportData, resultCount }) => {
      const filename = `salary_calculations_selected_${new Date().toISOString().split('T')[0]}.json`;
      downloadJsonFile(exportData, filename);
      toast({
        title: "Export Successful",
        description: `Exported ${resultCount} calculated salary results to JSON file.`,
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Export Failed",
        description: error.message || "Failed to export selected calculations. Please try again.",
      });
    },
  });

  const exportAllMutation = useMutation({
    mutationFn: async () => {
      // Client-side export logic for all results
      const validation = validateExportConditions(results);
      
      if (!validation.valid) {
        throw new Error(validation.errorMessage);
      }
      
      const { exportData, resultCount } = buildExportData(results);
      
      return { exportData, resultCount };
    },
    onSuccess: ({ exportData, resultCount }) => {
      const filename = `salary_calculations_all_${new Date().toISOString().split('T')[0]}.json`;
      downloadJsonFile(exportData, filename);
      toast({
        title: "Export Successful",
        description: `Exported all ${resultCount} calculated salary results to JSON file.`,
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Export Failed",
        description: error.message || "Failed to export all calculations. Please try again.",
      });
    },
  });

  // Employee management handlers
  const handleAddEmployee = useCallback(() => {
    setEditingEmployee(null);
    setDrawerOpen(true);
  }, []);

  const handleEditEmployee = useCallback((employee: SalaryInput) => {
    setEditingEmployee(employee);
    setDrawerOpen(true);
  }, []);

  const handleSaveEmployee = useCallback((employee: SalaryInput) => {
    setEmployees(prev => {
      const existingIndex = prev.findIndex(emp => emp.employeeNo === employee.employeeNo);
      if (existingIndex >= 0) {
        // Update existing employee
        const updated = [...prev];
        updated[existingIndex] = employee;
        return updated;
      } else {
        // Add new employee
        return [...prev, employee];
      }
    });
    
    toast({
      title: editingEmployee ? "Employee Updated" : "Employee Added",
      description: `${employee.name} has been ${editingEmployee ? 'updated' : 'added'} successfully.`,
    });
  }, [editingEmployee, toast]);

  const handleDeleteEmployee = useCallback((employeeNo: string) => {
    setEmployees(prev => prev.filter(emp => emp.employeeNo !== employeeNo));
    setResults(prev => {
      const newResults = new Map(prev);
      newResults.delete(employeeNo);
      return newResults;
    });
    setSelectedRows(prev => {
      const newSelection = new Set(prev);
      newSelection.delete(employeeNo);
      return newSelection;
    });
    toast({
      title: "Employee Deleted",
      description: "Employee has been removed from the list.",
    });
  }, [toast]);

  const handleCalculateEmployee = useCallback(async (employee: SalaryInput) => {
    try {
      const response = await apiRequest("POST", "/api/salary/calculate", employee);
      const result = await response.json();
      setResults(prev => new Map(prev).set(employee.employeeNo, result));
      setSelectedEmployeeResult(result);
      toast({
        title: "Calculation Complete",
        description: `Salary calculated for ${employee.name}.`,
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Calculation Failed",
        description: error.message || "Failed to calculate salary.",
      });
    }
  }, [queryClient, toast]);

  // Selection handlers
  const handleSelectionChange = useCallback((employeeNo: string, selected: boolean) => {
    setSelectedRows(prev => {
      const newSelection = new Set(prev);
      if (selected) {
        newSelection.add(employeeNo);
      } else {
        newSelection.delete(employeeNo);
      }
      return newSelection;
    });
  }, []);

  const handleSelectAll = useCallback((selected: boolean) => {
    if (selected) {
      setSelectedRows(new Set(employees.map(emp => emp.employeeNo)));
    } else {
      setSelectedRows(new Set());
    }
  }, [employees]);

  // Bulk operation handlers
  const handleCalculateAll = useCallback(() => {
    const pendingEmployees = employees.filter(emp => !results.has(emp.employeeNo));
    if (pendingEmployees.length > 0) {
      calculateAllMutation.mutate(pendingEmployees);
    }
  }, [employees, results, calculateAllMutation]);

  const handleExportSelected = useCallback(() => {
    const selectedEmployeeIds = Array.from(selectedRows);
    
    // Basic selection check
    if (selectedEmployeeIds.length === 0) {
      toast({
        variant: "destructive",
        title: "No Selection",
        description: "Please select employees to export their salary calculations.",
      });
      return;
    }
    
    // Detailed validation and export handled by mutation
    exportSelectedMutation.mutate(selectedEmployeeIds);
  }, [selectedRows, exportSelectedMutation, toast]);

  const handleExportAll = useCallback(() => {
    // Validation handled by mutation for better error messages
    exportAllMutation.mutate();
  }, [exportAllMutation]);

  const handleClearAll = useCallback(() => {
    setEmployees([]);
    setResults(new Map());
    setSelectedRows(new Set());
    setSelectedEmployeeResult(null);
    toast({
      title: "All Data Cleared",
      description: "All employees and calculations have been removed.",
    });
  }, [toast]);

  const handleCalculationComplete = useCallback((result: SalaryResult) => {
    setResults(prev => new Map(prev).set(result.employeeNo, result));
    setSelectedEmployeeResult(result);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      {/* Header */}
      <header className="bg-card border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="bg-primary text-primary-foreground p-2 rounded-lg">
                <Calculator className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-foreground">
                  Vietnam Salary Calculator
                </h1>
                <p className="text-sm text-muted-foreground">
                  Professional payroll calculation tool
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* Summary Cards */}
          {calculatedCount > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2">
                    <Users className="h-4 w-4 text-blue-500" />
                    <div>
                      <p className="text-sm text-muted-foreground">Total Employees</p>
                      <p className="text-lg font-semibold" data-testid="text-summary-employees">
                        {totalEmployees}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2">
                    <DollarSign className="h-4 w-4 text-green-500" />
                    <div>
                      <p className="text-sm text-muted-foreground">Total Gross</p>
                      <p className="text-lg font-semibold" data-testid="text-summary-gross">
                        {formatCurrencyWithUnit(aggregateStats.totalGross)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="h-4 w-4 text-primary" />
                    <div>
                      <p className="text-sm text-muted-foreground">Total Net</p>
                      <p className="text-lg font-semibold" data-testid="text-summary-net">
                        {formatCurrencyWithUnit(aggregateStats.totalNet)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2">
                    <BarChart3 className="h-4 w-4 text-red-500" />
                    <div>
                      <p className="text-sm text-muted-foreground">Total Tax</p>
                      <p className="text-lg font-semibold" data-testid="text-summary-tax">
                        {formatCurrencyWithUnit(aggregateStats.totalTax)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Toolbar */}
          <EmployeeToolbar
            employeeCount={totalEmployees}
            selectedCount={selectedCount}
            calculatedCount={calculatedCount}
            onAddEmployee={handleAddEmployee}
            onCalculateAll={handleCalculateAll}
            onExportSelected={handleExportSelected}
            onExportAll={handleExportAll}
            onClearAll={handleClearAll}
            isCalculatingAll={calculateAllMutation.isPending}
            isExporting={exportSelectedMutation.isPending || exportAllMutation.isPending}
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Employee Table */}
            <div className="lg:col-span-2">
              <EmployeeTable
                employees={employees}
                results={results}
                selectedRows={selectedRows}
                onSelectionChange={handleSelectionChange}
                onSelectAll={handleSelectAll}
                onEditEmployee={handleEditEmployee}
                onCalculateEmployee={handleCalculateEmployee}
                onDeleteEmployee={handleDeleteEmployee}
              />
            </div>

            {/* Results Panel */}
            <div className="lg:col-span-1">
              <SalaryResults result={selectedEmployeeResult} />
            </div>
          </div>
        </div>
      </main>

      {/* Employee Drawer */}
      <EmployeeDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        editingEmployee={editingEmployee}
        onSaveEmployee={handleSaveEmployee}
        onCalculationComplete={handleCalculationComplete}
      />
    </div>
  );
}