import { useState, useRef } from "react";
import { SalaryForm } from "@/components/salary-form";
import { SalaryResults } from "@/components/salary-results";
import { EmployeeTable } from "@/components/employee-table";
import { SalaryResult } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Calculator, Download } from "lucide-react";

export default function SalaryCalculator() {
  const [currentResult, setCurrentResult] = useState<SalaryResult | null>(null);

  const handleCalculationComplete = (result: SalaryResult) => {
    setCurrentResult(result);
  };


  const handleClearResults = () => {
    setCurrentResult(null); // Only clear results, don't trigger form reset
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      {/* Header */}
      <header className="bg-card border-b border-border shadow-sm">
        <div className="max-w-[125rem] mx-auto px-4 sm:px-6 lg:px-12">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="bg-primary text-primary-foreground p-2 rounded-lg">
                <Calculator className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-foreground">
                  VIVN Salary Calculator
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
      <main className="max-w-[140rem] mx-auto px-4 sm:px-6 lg:px-12 py-10">
        <div className="grid grid-cols-1 2xl:grid-cols-[65%_35%] gap-16 2xl:pl-12">
          {/* Input Form Section */}
          <SalaryForm 
            onCalculationChange={handleCalculationComplete}
          />

          {/* Employee Table Section */}
          <div className="min-w-0">
            <EmployeeTable currentCalculation={currentResult} />
          </div>
        </div>
      </main>
    </div>
  );
}
