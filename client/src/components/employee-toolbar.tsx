import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Plus, 
  Calculator, 
  Download, 
  Trash2, 
  Users,
  AlertTriangle 
} from "lucide-react";

interface EmployeeToolbarProps {
  employeeCount: number;
  selectedCount: number;
  calculatedCount: number;
  onAddEmployee: () => void;
  onCalculateAll: () => void;
  onExportSelected: () => void;
  onExportAll: () => void;
  onClearAll: () => void;
  isCalculatingAll?: boolean;
  isExporting?: boolean;
}

export function EmployeeToolbar({
  employeeCount,
  selectedCount,
  calculatedCount,
  onAddEmployee,
  onCalculateAll,
  onExportSelected,
  onExportAll,
  onClearAll,
  isCalculatingAll = false,
  isExporting = false,
}: EmployeeToolbarProps) {
  const hasEmployees = employeeCount > 0;
  const hasSelection = selectedCount > 0;
  const hasCalculatedResults = calculatedCount > 0;
  const hasPendingCalculations = employeeCount > calculatedCount;

  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 p-4 bg-card border border-border rounded-lg">
      {/* Left side - Stats and Info */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2">
          <Users className="h-5 w-5 text-muted-foreground" />
          <span className="text-sm font-medium">
            {employeeCount} Employee{employeeCount !== 1 ? 's' : ''}
          </span>
        </div>
        
        {hasEmployees && (
          <>
            <div className="h-4 w-px bg-border" />
            <Badge variant="secondary" data-testid="badge-calculated-count">
              {calculatedCount} Calculated
            </Badge>
            
            {hasSelection && (
              <Badge variant="outline" data-testid="badge-selected-count">
                {selectedCount} Selected
              </Badge>
            )}
            
            {hasPendingCalculations && (
              <div className="flex items-center text-amber-600 text-sm">
                <AlertTriangle className="h-4 w-4 mr-1" />
                <span>{employeeCount - calculatedCount} pending calculation</span>
              </div>
            )}
          </>
        )}
      </div>

      {/* Right side - Action buttons */}
      <div className="flex items-center space-x-2">
        <Button
          onClick={onAddEmployee}
          data-testid="button-add-employee"
          className="flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Add Employee</span>
        </Button>

        {hasEmployees && (
          <>
            <Button
              variant="secondary"
              onClick={onCalculateAll}
              disabled={isCalculatingAll || !hasPendingCalculations}
              data-testid="button-calculate-all"
            >
              <Calculator className="h-4 w-4 mr-2" />
              {isCalculatingAll ? "Calculating..." : "Calculate All"}
            </Button>

            <div className="flex items-center space-x-1">
              {hasSelection ? (
                <Button
                  variant="outline"
                  onClick={onExportSelected}
                  disabled={isExporting}
                  data-testid="button-export-selected"
                >
                  <Download className="h-4 w-4 mr-2" />
                  {isExporting ? "Exporting..." : `Export Selected (${selectedCount})`}
                </Button>
              ) : hasCalculatedResults ? (
                <Button
                  variant="outline"
                  onClick={onExportAll}
                  disabled={isExporting}
                  data-testid="button-export-all"
                >
                  <Download className="h-4 w-4 mr-2" />
                  {isExporting ? "Exporting..." : "Export All"}
                </Button>
              ) : null}
            </div>

            <Button
              variant="destructive"
              onClick={onClearAll}
              data-testid="button-clear-all"
              className="ml-2"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Clear All
            </Button>
          </>
        )}
      </div>
    </div>
  );
}