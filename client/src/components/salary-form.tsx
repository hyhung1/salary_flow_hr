import { useState, useEffect, useCallback, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Calculator, Eraser, Edit } from "lucide-react";
import { salaryInputSchema, type SalaryInput, type SalaryResult } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { formatNumber, parseFormattedNumber } from "@/lib/salary-calculator";

interface SalaryFormProps {
  onCalculationComplete: (result: SalaryResult) => void;
  onClear?: () => void;
  resetTrigger?: number;
}

export interface SalaryFormRef {
  reset: () => void;
}

export function SalaryForm({ onCalculationComplete, onClear, resetTrigger }: SalaryFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [rawInputValues, setRawInputValues] = useState<Record<string, string>>({});

  const emptyValues = useMemo(() => ({
    employeeNo: "",
    name: "",
    salary: 0,
    bonus: 0,
    allowanceTax: 0,
    ot15: 0,
    ot20: 0,
    ot30: 0,
    dependants: 0,
    advance: 0,
  }), []);

  const form = useForm<SalaryInput>({
    resolver: zodResolver(salaryInputSchema),
    defaultValues: {
      employeeNo: "VIVN-0001",
      name: "Nguyễn Văn A",
      salary: 15000000,
      bonus: 800000,
      allowanceTax: 300000,
      ot15: 8,
      ot20: 4,
      ot30: 2,
      dependants: 2,
      advance: 0,
    },
  });

  const calculateMutation = useMutation({
    mutationFn: async (data: SalaryInput) => {
      const response = await apiRequest("POST", "/api/salary/calculate", data);
      return response.json();
    },
    onSuccess: (result: SalaryResult) => {
      onCalculationComplete(result);
      queryClient.invalidateQueries({ queryKey: ["/api/salary/calculations"] });
      toast({
        title: "Calculation Complete",
        description: "Salary has been calculated successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Calculation Failed",
        description: error.message || "Failed to calculate salary. Please check your input.",
      });
    },
  });
  
  // Helper function for handling formatted number input with cursor position management
  const handleFormattedNumberChange = useCallback((
    e: React.ChangeEvent<HTMLInputElement>, 
    fieldName: string
  ) => {
    const input = e.target;
    const value = input.value;
    const cursorPosition = input.selectionStart || 0;
    
    // Count digits before cursor
    let digitsBefore = 0;
    for (let i = 0; i < cursorPosition; i++) {
      if (/\d/.test(value[i])) {
        digitsBefore++;
      }
    }
    
    // Parse and update the value
    const parsedValue = parseFormattedNumber(value);
    form.setValue(fieldName as any, parsedValue, { shouldValidate: true });
    
    // Restore cursor position after React updates the DOM
    setTimeout(() => {
      const formattedValue = formatNumber(parsedValue);
      let newPosition = 0;
      let digitsCount = 0;
      
      // Find position after counting the same number of digits
      for (let i = 0; i < formattedValue.length; i++) {
        if (/\d/.test(formattedValue[i])) {
          digitsCount++;
          if (digitsCount === digitsBefore) {
            newPosition = i + 1;
            break;
          }
        }
        if (digitsCount < digitsBefore) {
          newPosition = i + 1;
        }
      }
      
      // If we've processed all digits and haven't reached digitsBefore, position at end
      if (digitsCount < digitsBefore) {
        newPosition = formattedValue.length;
      }
      
      input.setSelectionRange(newPosition, newPosition);
    }, 0);
  }, [form]);

  const onSubmit = (data: SalaryInput) => {
    calculateMutation.mutate(data);
  };

  const handleReset = useCallback(() => {
    form.reset(emptyValues);
    onClear?.(); // Let parent component handle result clearing
  }, [form, emptyValues, onClear]);

  // Reset form when resetTrigger changes (from external/header reset)
  useEffect(() => {
    if (resetTrigger && resetTrigger > 0) {
      form.reset(emptyValues);
      // Don't call onClear here to avoid feedback loop
    }
  }, [resetTrigger, form, emptyValues]);

  return (
    <Card className="w-full">
      <CardHeader className="border-b border-border">
        <CardTitle className="flex items-center text-xl">
          <Edit className="text-primary mr-3 h-5 w-5" />
          Salary Input Form
        </CardTitle>
        <p className="text-sm text-muted-foreground mt-1">
          Enter employee details for salary calculation
        </p>
      </CardHeader>

      <CardContent className="p-12">
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-10">
          {/* Employee Information */}
          <div className="space-y-4">
            <h3 className="font-medium text-card-foreground border-l-4 border-primary pl-3">
              Employee Information
            </h3>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              <div className="space-y-1">
                <Label htmlFor="employeeNo">Employee No.</Label>
                <Input
                  id="employeeNo"
                  data-testid="input-employee-no"
                  {...form.register("employeeNo")}
                  className="w-full"
                />
                {form.formState.errors.employeeNo && (
                  <p className="text-sm text-red-500">{form.formState.errors.employeeNo.message}</p>
                )}
              </div>
              
              <div className="space-y-1">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  data-testid="input-employee-name"
                  {...form.register("name")}
                  className="w-full"
                />
                {form.formState.errors.name && (
                  <p className="text-sm text-red-500">{form.formState.errors.name.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Salary Components */}
          <div className="space-y-4">
            <h3 className="font-medium text-card-foreground border-l-4 border-primary pl-3">
              Salary Components
            </h3>
            
            {/* First row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
              <div className="space-y-1">
                <Label htmlFor="salary" className="block min-h-[24px]">Base Salary</Label>
                <Input
                  id="salary"
                  type="text"
                  data-testid="input-base-salary"
                  value={
                    focusedField === "salary"
                      ? rawInputValues.salary || form.watch("salary")?.toString() || ""
                      : (form.watch("salary") || form.watch("salary") === 0 ? formatNumber(form.watch("salary")) : "")
                  }
                  onChange={(e) => {
                    const inputValue = e.target.value;
                    // Store the raw input value (including zeros)
                    setRawInputValues(prev => ({ ...prev, salary: inputValue }));
                    // Parse and save the numeric value
                    const value = parseFormattedNumber(inputValue);
                    form.setValue("salary", value, { shouldValidate: true });
                  }}
                  onFocus={() => {
                    setFocusedField("salary");
                    // Initialize raw value if not set
                    if (!rawInputValues.salary && form.watch("salary")) {
                      setRawInputValues(prev => ({ ...prev, salary: form.watch("salary").toString() }));
                    }
                  }}
                  onBlur={() => {
                    setFocusedField(null);
                    // Clear raw value on blur
                    setRawInputValues(prev => ({ ...prev, salary: "" }));
                  }}
                  className="w-full"
                />
                {form.formState.errors.salary && (
                  <p className="text-sm text-red-500">{form.formState.errors.salary.message}</p>
                )}
              </div>
              
              <div className="space-y-1">
                <Label htmlFor="augSalary" className="block min-h-[24px]">Aug's Salary</Label>
                <Input
                  id="augSalary"
                  type="text"
                  data-testid="input-aug-salary"
                  value={form.watch("augSalary") !== undefined ? formatNumber(form.watch("augSalary") || 0) : formatNumber(Math.round((form.watch("salary") || 0) / 21 * 20))}
                  onChange={(e) => handleFormattedNumberChange(e, "augSalary")}
                  onFocus={(e) => {
                    const value = form.watch("augSalary") !== undefined ? form.watch("augSalary") : Math.round((form.watch("salary") || 0) / 21 * 20);
                    if (value && !form.watch("augSalary")) {
                      form.setValue("augSalary", value);
                    }
                  }}
                  className="w-full"
                />
              </div>
              
              <div className="space-y-1">
                <Label htmlFor="bonus" className="block min-h-[24px]">Bonus</Label>
                <Input
                  id="bonus"
                  type="text"
                  data-testid="input-bonus"
                  value={
                    focusedField === "bonus" 
                      ? rawInputValues.bonus || form.watch("bonus")?.toString() || ""
                      : (form.watch("bonus") || form.watch("bonus") === 0 ? formatNumber(form.watch("bonus")) : "")
                  }
                  onChange={(e) => {
                    const inputValue = e.target.value;
                    // Store the raw input value (including zeros)
                    setRawInputValues(prev => ({ ...prev, bonus: inputValue }));
                    // Parse and save the numeric value
                    const value = parseFormattedNumber(inputValue);
                    form.setValue("bonus", value, { shouldValidate: true });
                  }}
                  onFocus={() => {
                    setFocusedField("bonus");
                    // Initialize raw value if not set
                    if (!rawInputValues.bonus && form.watch("bonus")) {
                      setRawInputValues(prev => ({ ...prev, bonus: form.watch("bonus").toString() }));
                    }
                  }}
                  onBlur={() => {
                    setFocusedField(null);
                    // Clear raw value on blur
                    setRawInputValues(prev => ({ ...prev, bonus: "" }));
                  }}
                  className="w-full"
                />
                {form.formState.errors.bonus && (
                  <p className="text-sm text-red-500">{form.formState.errors.bonus.message}</p>
                )}
              </div>
              
              <div className="space-y-1">
                <Label htmlFor="insuranceEmployee" className="block min-h-[24px] text-sm">Insurance (10.5%)</Label>
                <Input
                  id="insuranceEmployee"
                  type="text"
                  data-testid="input-insurance-employee"
                  value={form.watch("insuranceEmployee") !== undefined ? formatNumber(form.watch("insuranceEmployee") || 0) : formatNumber(Math.round((form.watch("salary") || 0) * 0.105))}
                  onChange={(e) => handleFormattedNumberChange(e, "insuranceEmployee")}
                  onFocus={(e) => {
                    const value = form.watch("insuranceEmployee") !== undefined ? form.watch("insuranceEmployee") : Math.round((form.watch("salary") || 0) * 0.105);
                    if (value && !form.watch("insuranceEmployee")) {
                      form.setValue("insuranceEmployee", value);
                    }
                  }}
                  className="w-full"
                />
              </div>
            </div>
            
            {/* Second row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
              <div className="space-y-0">
                <Label htmlFor="personalRelief" className="block min-h-[30px]">Personal relief</Label>
                <Input
                  id="personalRelief"
                  type="text"
                  data-testid="input-personal-relief"
                  value={formatNumber(form.watch("personalRelief") || 11000000)}
                  onChange={(e) => handleFormattedNumberChange(e, "personalRelief")}
                  className="w-full"
                />
              </div>
              
              <div className="space-y-0">
                <Label htmlFor="dependants" className="block min-h-[30px]">Dependants</Label>
                <Input
                  id="dependants"
                  type="number"
                  data-testid="input-dependents"
                  {...form.register("dependants", { valueAsNumber: true })}
                  className="w-full"
                />
                {form.formState.errors.dependants && (
                  <p className="text-sm text-red-500">{form.formState.errors.dependants.message}</p>
                )}
              </div>
              
              <div className="space-y-0">
                <Label htmlFor="dependentRelief" className="block min-h-[30px]">Dependent relief</Label>
                <Input
                  id="dependentRelief"
                  type="text"
                  data-testid="input-dependent-relief"
                  value={form.watch("dependentRelief") !== undefined ? formatNumber(form.watch("dependentRelief") || 0) : formatNumber(4400000 * (form.watch("dependants") || 0))}
                  onChange={(e) => handleFormattedNumberChange(e, "dependentRelief")}
                  onFocus={(e) => {
                    const value = form.watch("dependentRelief") !== undefined ? form.watch("dependentRelief") : 4400000 * (form.watch("dependants") || 0);
                    if (value && !form.watch("dependentRelief")) {
                      form.setValue("dependentRelief", value);
                    }
                  }}
                  className="w-full"
                />
              </div>
              
              <div className="space-y-0">
                <Label htmlFor="pitNonTaxableIncome" className="block min-h-[30px]">thu nhập ko tính thuế (PIT)</Label>
                <Input
                  id="pitNonTaxableIncome"
                  type="text"
                  data-testid="input-pit-non-taxable-income"
                  value={(() => {
                    if (form.watch("pitNonTaxableIncome") !== undefined) {
                      return formatNumber(form.watch("pitNonTaxableIncome") || 0);
                    }
                    const personalRelief = form.watch("personalRelief") || 11000000;
                    const dependentRelief = form.watch("dependentRelief") !== undefined ? form.watch("dependentRelief") || 0 : 4400000 * (form.watch("dependants") || 0);
                    const insuranceEmployee = form.watch("insuranceEmployee") !== undefined ? form.watch("insuranceEmployee") || 0 : Math.round((form.watch("salary") || 0) * 0.105);
                    return formatNumber(personalRelief + dependentRelief + insuranceEmployee);
                  })()}
                  onChange={(e) => handleFormattedNumberChange(e, "pitNonTaxableIncome")}
                  className="w-full"
                />
              </div>
            </div>
          </div>

          {/* Overtime Hours */}
          <div className="space-y-4">
            <h3 className="font-medium text-card-foreground border-l-4 border-primary pl-3">
              Overtime Hours
            </h3>
            
            {/* First row: OT15, OT20, OT30, Total OT hours */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
              <div className="space-y-1">
                <Label htmlFor="ot15">OT15</Label>
                <Input
                  id="ot15"
                  type="number"
                  step="0.5"
                  min="0"
                  data-testid="input-ot-15"
                  {...form.register("ot15", { valueAsNumber: true })}
                  className="w-full"
                />
                {form.formState.errors.ot15 && (
                  <p className="text-sm text-red-500">{form.formState.errors.ot15.message}</p>
                )}
              </div>
              
              <div className="space-y-1">
                <Label htmlFor="ot20">OT20</Label>
                <Input
                  id="ot20"
                  type="number"
                  step="0.5"
                  min="0"
                  data-testid="input-ot-20"
                  {...form.register("ot20", { valueAsNumber: true })}
                  className="w-full"
                />
                {form.formState.errors.ot20 && (
                  <p className="text-sm text-red-500">{form.formState.errors.ot20.message}</p>
                )}
              </div>
              
              <div className="space-y-1">
                <Label htmlFor="ot30">OT30</Label>
                <Input
                  id="ot30"
                  type="number"
                  step="0.5"
                  min="0"
                  data-testid="input-ot-30"
                  {...form.register("ot30", { valueAsNumber: true })}
                  className="w-full"
                />
                {form.formState.errors.ot30 && (
                  <p className="text-sm text-red-500">{form.formState.errors.ot30.message}</p>
                )}
              </div>
              
              <div className="space-y-1">
                <Label htmlFor="totalOTHours">Total OT hours</Label>
                <Input
                  id="totalOTHours"
                  type="text"
                  data-testid="input-total-ot-hours"
                  value={(() => {
                    if (form.watch("totalOTHours") !== undefined) {
                      return formatNumber(form.watch("totalOTHours") || 0);
                    }
                    return formatNumber(Math.round((form.watch("ot15") || 0) + (form.watch("ot20") || 0) + (form.watch("ot30") || 0) + (form.watch("ot15") || 0) * 0.5 + (form.watch("ot20") || 0) + (form.watch("ot30") || 0) * 2));
                  })()}
                  onChange={(e) => handleFormattedNumberChange(e, "totalOTHours")}
                  className="w-full"
                />
              </div>
            </div>
            
            {/* Second row: OT none pay PIT, OT pay PIT, Allowance tính, Total Salary */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
              <div className="space-y-1">
                <Label htmlFor="overtimeNonePayPIT">OT none pay PIT</Label>
                <Input
                  id="overtimeNonePayPIT"
                  type="text"
                  data-testid="input-overtime-none-pay-pit"
                  value={(() => {
                    if (form.watch("overtimeNonePayPIT") !== undefined) {
                      return formatNumber(form.watch("overtimeNonePayPIT") || 0);
                    }
                    const augSalary = form.watch("augSalary") !== undefined ? form.watch("augSalary") || 0 : (form.watch("salary") || 0) / 21 * 20;
                    const ot15 = form.watch("ot15") || 0;
                    const ot20 = form.watch("ot20") || 0;
                    const ot30 = form.watch("ot30") || 0;
                    return formatNumber(Math.round((augSalary / 22 / 8) * (ot15 * 0.5 + ot20 + ot30 * 2)));
                  })()}
                  onChange={(e) => handleFormattedNumberChange(e, "overtimeNonePayPIT")}
                  className="w-full"
                />
              </div>
              
              <div className="space-y-1">
                <Label htmlFor="overtimePayPIT">OT pay PIT</Label>
                <Input
                  id="overtimePayPIT"
                  type="text"
                  data-testid="input-overtime-pay-pit"
                  value={(() => {
                    if (form.watch("overtimePayPIT") !== undefined) {
                      return formatNumber(form.watch("overtimePayPIT") || 0);
                    }
                    const augSalary = form.watch("augSalary") !== undefined ? form.watch("augSalary") || 0 : (form.watch("salary") || 0) / 21 * 20;
                    const ot15 = form.watch("ot15") || 0;
                    const ot20 = form.watch("ot20") || 0;
                    const ot30 = form.watch("ot30") || 0;
                    return formatNumber(Math.floor((augSalary / 22 / 8) * (ot15 + ot20 + ot30)));
                  })()}
                  onChange={(e) => handleFormattedNumberChange(e, "overtimePayPIT")}
                  className="w-full"
                />
              </div>
              
              <div className="space-y-1">
                <Label htmlFor="allowanceTax">Allowance tính</Label>
                <Input
                  id="allowanceTax"
                  type="text"
                  data-testid="input-allowance-tax"
                  value={
                    focusedField === "allowanceTax"
                      ? rawInputValues.allowanceTax || form.watch("allowanceTax")?.toString() || ""
                      : formatNumber(form.watch("allowanceTax") || 0)
                  }
                  onChange={(e) => {
                    const inputValue = e.target.value;
                    setRawInputValues(prev => ({ ...prev, allowanceTax: inputValue }));
                    const value = parseFormattedNumber(inputValue);
                    form.setValue("allowanceTax", value, { shouldValidate: true });
                  }}
                  onFocus={() => {
                    setFocusedField("allowanceTax");
                    if (!rawInputValues.allowanceTax && form.watch("allowanceTax")) {
                      setRawInputValues(prev => ({ ...prev, allowanceTax: form.watch("allowanceTax").toString() }));
                    }
                  }}
                  onBlur={() => {
                    setFocusedField(null);
                    setRawInputValues(prev => ({ ...prev, allowanceTax: "" }));
                  }}
                  className="w-full"
                />
              </div>
              
              <div className="space-y-1">
                <Label htmlFor="totalSalary">Total Salary</Label>
                <Input
                  id="totalSalary"
                  type="text"
                  data-testid="input-total-salary"
                  value={(() => {
                    if (form.watch("totalSalary") !== undefined) {
                      return formatNumber(form.watch("totalSalary") || 0);
                    }
                    const augSalary = form.watch("augSalary") !== undefined ? form.watch("augSalary") || 0 : Math.round((form.watch("salary") || 0) / 21 * 20);
                    const bonus = form.watch("bonus") || 0;
                    const allowTax = form.watch("allowanceTax") || 0;
                    const ot15 = form.watch("ot15") || 0;
                    const ot20 = form.watch("ot20") || 0;
                    const ot30 = form.watch("ot30") || 0;
                    const otPayPit = form.watch("overtimePayPIT") !== undefined ? form.watch("overtimePayPIT") || 0 : Math.floor((augSalary / 22 / 8) * (ot15 + ot20 + ot30));
                    return formatNumber(augSalary + bonus + allowTax + otPayPit);
                  })()}
                  onChange={(e) => handleFormattedNumberChange(e, "totalSalary")}
                  className="w-full"
                />
              </div>
            </div>
          </div>



          {/* After Tax */}
          <div className="space-y-4">
            <h3 className="font-medium text-card-foreground border-l-4 border-primary pl-3">
              After Tax
            </h3>
            
            {/* First row: Allowance tính thuế, Assessable income, Personal Income tax, Trừ Adv */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
              <div className="space-y-1">
                <Label htmlFor="allowanceTaxAfter">Allowance tính thuế</Label>
                <Input
                  id="allowanceTaxAfter"
                  type="text"
                  value={
                    focusedField === "allowanceTaxAfter"
                      ? rawInputValues.allowanceTaxAfter || form.watch("allowanceTax")?.toString() || ""
                      : formatNumber(form.watch("allowanceTax") || 0)
                  }
                  onChange={(e) => {
                    const inputValue = e.target.value;
                    setRawInputValues(prev => ({ ...prev, allowanceTaxAfter: inputValue }));
                    const value = parseFormattedNumber(inputValue);
                    form.setValue("allowanceTax", value, { shouldValidate: true });
                  }}
                  onFocus={() => {
                    setFocusedField("allowanceTaxAfter");
                    if (!rawInputValues.allowanceTaxAfter && form.watch("allowanceTax")) {
                      setRawInputValues(prev => ({ ...prev, allowanceTaxAfter: form.watch("allowanceTax").toString() }));
                    }
                  }}
                  onBlur={() => {
                    setFocusedField(null);
                    setRawInputValues(prev => ({ ...prev, allowanceTaxAfter: "" }));
                  }}
                  data-testid="input-allowance-tax-after"
                  className="w-full"
                />
              </div>
              
              <div className="space-y-1">
                <Label htmlFor="assessableIncome">Assessable income</Label>
                <Input
                  id="assessableIncome"
                  type="text"
                  value={(() => {
                    if (form.watch("assessableIncome") !== undefined) {
                      return formatNumber(form.watch("assessableIncome") || 0);
                    }
                    const augSalary = form.watch("augSalary") !== undefined ? form.watch("augSalary") || 0 : Math.round((form.watch("salary") || 0) / 21 * 20);
                    const bonus = form.watch("bonus") || 0;
                    const allowTax = form.watch("allowanceTax") || 0;
                    const totalSalary = form.watch("totalSalary") !== undefined ? form.watch("totalSalary") || 0 : (augSalary + bonus + allowTax + (form.watch("overtimePayPIT") || 0));
                    
                    const personalRelief = form.watch("personalRelief") || 11000000;
                    const dependentRelief = form.watch("dependentRelief") !== undefined ? form.watch("dependentRelief") || 0 : 4400000 * (form.watch("dependants") || 0);
                    const insuranceEmployee = form.watch("insuranceEmployee") !== undefined ? form.watch("insuranceEmployee") || 0 : Math.round((form.watch("salary") || 0) * 0.105);
                    
                    return formatNumber(Math.max(0, totalSalary - (insuranceEmployee + personalRelief + dependentRelief)));
                  })()}
                  onChange={(e) => handleFormattedNumberChange(e, "assessableIncome")}
                  data-testid="input-assessable-income"
                  className="w-full"
                />
              </div>
              
              <div className="space-y-1">
                <Label htmlFor="personalIncomeTax">Personal Income tax</Label>
                <Input
                  id="personalIncomeTax"
                  type="text"
                  value={(() => {
                    if (form.watch("personalIncomeTax") !== undefined) {
                      return formatNumber(form.watch("personalIncomeTax") || 0);
                    }
                    
                    const taxableIncome = form.watch("assessableIncome") !== undefined ? form.watch("assessableIncome") || 0 : (() => {
                      const augSalary = form.watch("augSalary") !== undefined ? form.watch("augSalary") || 0 : Math.round((form.watch("salary") || 0) / 21 * 20);
                      const bonus = form.watch("bonus") || 0;
                      const allowTax = form.watch("allowanceTax") || 0;
                      const totalSalary = form.watch("totalSalary") !== undefined ? form.watch("totalSalary") || 0 : (augSalary + bonus + allowTax + (form.watch("overtimePayPIT") || 0));
                      const personalRelief = form.watch("personalRelief") || 11000000;
                      const dependentRelief = form.watch("dependentRelief") !== undefined ? form.watch("dependentRelief") || 0 : 4400000 * (form.watch("dependants") || 0);
                      const insuranceEmployee = form.watch("insuranceEmployee") !== undefined ? form.watch("insuranceEmployee") || 0 : Math.round((form.watch("salary") || 0) * 0.105);
                      return Math.max(0, totalSalary - (insuranceEmployee + personalRelief + dependentRelief));
                    })();
                    
                    // Progressive tax calculation
                    const brackets = [
                      [5000000, 0.05, 0],
                      [10000000, 0.10, 250000],
                      [18000000, 0.15, 750000],
                      [32000000, 0.20, 1650000],
                      [52000000, 0.25, 3250000],
                      [80000000, 0.30, 5850000],
                      [Infinity, 0.35, 9850000]
                    ];
                    
                    let pit = 0;
                    for (const [limit, rate, deduction] of brackets) {
                      if (taxableIncome <= limit) {
                        pit = taxableIncome * rate - deduction;
                        break;
                      }
                    }
                    
                    return formatNumber(Math.round(Math.max(pit, 0)));
                  })()}
                  onChange={(e) => handleFormattedNumberChange(e, "personalIncomeTax")}
                  data-testid="input-personal-income-tax"
                  className="w-full"
                />
              </div>
              
              <div className="space-y-1">
                <Label htmlFor="advance">Trừ Adv</Label>
                <Input
                  id="advance"
                  type="text"
                  value={
                    focusedField === "advance"
                      ? rawInputValues.advance || form.watch("advance")?.toString() || ""
                      : formatNumber(form.watch("advance") || 0)
                  }
                  onChange={(e) => {
                    const inputValue = e.target.value;
                    setRawInputValues(prev => ({ ...prev, advance: inputValue }));
                    const value = parseFormattedNumber(inputValue);
                    form.setValue("advance", value, { shouldValidate: true });
                  }}
                  onFocus={() => {
                    setFocusedField("advance");
                    if (!rawInputValues.advance && form.watch("advance")) {
                      setRawInputValues(prev => ({ ...prev, advance: form.watch("advance").toString() }));
                    }
                  }}
                  onBlur={() => {
                    setFocusedField(null);
                    setRawInputValues(prev => ({ ...prev, advance: "" }));
                  }}
                  data-testid="input-advance"
                  className="w-full"
                />
              </div>
            </div>
            
            {/* Second row: Đoàn phí, Total Net Income */}
            <div className="grid grid-cols-2 md:grid-cols-2 gap-10">
              <div className="space-y-1">
                <Label htmlFor="doanPhi">Đoàn phí</Label>
                <Input
                  id="doanPhi"
                  type="text"
                  value={(() => {
                    if (form.watch("doanPhi") !== undefined) {
                      return formatNumber(form.watch("doanPhi") || 0);
                    }
                    const salary = form.watch("salary") || 0;
                    return formatNumber(Math.min(salary * 0.005, 234000));
                  })()}
                  onChange={(e) => handleFormattedNumberChange(e, "doanPhi")}
                  data-testid="input-doan-phi"
                  className="w-full"
                />
              </div>
              
              <div className="space-y-1">
                <Label htmlFor="totalNetIncome">Total Net Income</Label>
                <Input
                  id="totalNetIncome"
                  type="text"
                  value={(() => {
                    if (form.watch("totalNetIncome") !== undefined) {
                      return formatNumber(form.watch("totalNetIncome") || 0);
                    }
                    
                    const totalSalary = form.watch("totalSalary") !== undefined ? form.watch("totalSalary") || 0 : (() => {
                      const augSalary = form.watch("augSalary") !== undefined ? form.watch("augSalary") || 0 : Math.round((form.watch("salary") || 0) / 21 * 20);
                      const bonus = form.watch("bonus") || 0;
                      const allowTax = form.watch("allowanceTax") || 0;
                      const otPayPit = form.watch("overtimePayPIT") || 0;
                      return augSalary + bonus + allowTax + otPayPit;
                    })();
                    
                    const personalIncomeTax = form.watch("personalIncomeTax") !== undefined ? form.watch("personalIncomeTax") || 0 : (() => {
                      const taxableIncome = form.watch("assessableIncome") || 0;
                      const brackets = [
                        [5000000, 0.05, 0],
                        [10000000, 0.10, 250000],
                        [18000000, 0.15, 750000],
                        [32000000, 0.20, 1650000],
                        [52000000, 0.25, 3250000],
                        [80000000, 0.30, 5850000],
                        [Infinity, 0.35, 9850000]
                      ];
                      let pit = 0;
                      for (const [limit, rate, deduction] of brackets) {
                        if (taxableIncome <= limit) {
                          pit = taxableIncome * rate - deduction;
                          break;
                        }
                      }
                      return Math.round(Math.max(pit, 0));
                    })();
                    
                    const insuranceEmployee = form.watch("insuranceEmployee") !== undefined ? form.watch("insuranceEmployee") || 0 : Math.round((form.watch("salary") || 0) * 0.105);
                    const unionFee = form.watch("doanPhi") !== undefined ? form.watch("doanPhi") || 0 : Math.min((form.watch("salary") || 0) * 0.005, 234000);
                    const otNonePayPit = form.watch("overtimeNonePayPIT") || 0;
                    const advance = form.watch("advance") || 0;
                    
                    return formatNumber(Math.round(totalSalary - personalIncomeTax - insuranceEmployee - unionFee + otNonePayPit - advance));
                  })()}
                  onChange={(e) => handleFormattedNumberChange(e, "totalNetIncome")}
                  data-testid="input-total-net-income"
                  className="w-full"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-4 pt-4">
            <Button
              type="submit"
              disabled={calculateMutation.isPending}
              data-testid="button-calculate"
              className="flex-1"
            >
              <Calculator className="mr-2 h-4 w-4" />
              {calculateMutation.isPending ? "Calculating..." : "Calculate Salary"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={handleReset}
              data-testid="button-clear"
            >
              <Eraser className="mr-2 h-4 w-4" />
              Clear
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
