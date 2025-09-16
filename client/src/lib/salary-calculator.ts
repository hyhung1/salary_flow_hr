import { SalaryInput, SalaryResult, BatchSalaryResult } from "@shared/schema";

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('vi-VN').format(amount);
}

export function formatCurrencyWithUnit(amount: number): string {
  return `${formatCurrency(amount)} VND`;
}

// Vietnamese tax brackets for reference
export const TAX_BRACKETS = [
  { range: "Up to 5,000,000", rate: "5%" },
  { range: "5,000,001 - 10,000,000", rate: "10%" },
  { range: "10,000,001 - 18,000,000", rate: "15%" },
  { range: "18,000,001 - 32,000,000", rate: "20%" },
  { range: "32,000,001 - 52,000,000", rate: "25%" },
  { range: "52,000,001 - 80,000,000", rate: "30%" },
  { range: "Above 80,000,000", rate: "35%" },
];

export function downloadJsonFile(data: any, filename: string = 'salary_calculations.json') {
  const blob = new Blob([JSON.stringify(data, null, 2)], { 
    type: 'application/json' 
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Helper function to calculate batch totals from results
export function calculateBatchTotals(results: SalaryResult[]) {
  return results.reduce(
    (totals, result) => ({
      totalGross: totals.totalGross + result.totalSalary,
      totalPIT: totals.totalPIT + result.personalIncomeTax,
      totalInsurance: totals.totalInsurance + result.employeeInsurance,
      totalUnion: totals.totalUnion + result.unionFee,
      totalNet: totals.totalNet + result.totalNetIncome,
    }),
    {
      totalGross: 0,
      totalPIT: 0,
      totalInsurance: 0,
      totalUnion: 0,
      totalNet: 0,
    }
  );
}

// Generate a simple runId for client-side exports
export function generateRunId(): string {
  return `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Build client-side export data in BatchSalaryResult format
export function buildExportData(
  results: Map<string, SalaryResult>,
  selectedEmployeeIds?: string[],
  period?: string
): { exportData: BatchSalaryResult; resultCount: number } {
  // Filter results based on selection
  let resultsToExport: SalaryResult[];
  
  if (selectedEmployeeIds && selectedEmployeeIds.length > 0) {
    // Export only selected employees that have calculated results
    resultsToExport = selectedEmployeeIds
      .map(id => results.get(id))
      .filter((result): result is SalaryResult => result !== undefined);
  } else {
    // Export all calculated results
    resultsToExport = Array.from(results.values());
  }

  // Calculate totals
  const totals = calculateBatchTotals(resultsToExport);
  
  // Build BatchSalaryResult format
  const exportData: BatchSalaryResult = {
    runId: generateRunId(),
    period,
    results: resultsToExport,
    totals,
    generatedAt: new Date().toISOString(),
  };

  return { exportData, resultCount: resultsToExport.length };
}

// Validate export conditions and return user-friendly error messages
export function validateExportConditions(
  results: Map<string, SalaryResult>,
  selectedEmployeeIds?: string[]
): { valid: boolean; errorMessage?: string } {
  // Check if any calculations exist
  if (results.size === 0) {
    return {
      valid: false,
      errorMessage: "No salary calculations available to export. Please calculate some employee salaries first."
    };
  }

  // For selected export, check if any selected employees have results
  if (selectedEmployeeIds && selectedEmployeeIds.length > 0) {
    const selectedWithResults = selectedEmployeeIds.filter(id => results.has(id));
    
    if (selectedWithResults.length === 0) {
      return {
        valid: false,
        errorMessage: "None of the selected employees have calculated results. Please calculate their salaries first."
      };
    }
    
    if (selectedWithResults.length < selectedEmployeeIds.length) {
      const missingCount = selectedEmployeeIds.length - selectedWithResults.length;
      return {
        valid: true,
        errorMessage: `Warning: ${missingCount} selected employee(s) don't have calculated results and will be excluded from export.`
      };
    }
  }

  return { valid: true };
}
