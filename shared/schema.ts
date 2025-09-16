import { z } from "zod";

// Employee information schema
export const employeeSchema = z.object({
  id: z.string().optional(),
  employeeNo: z.string().min(1, "Employee number is required"),
  name: z.string().min(1, "Employee name is required"),
});

// Salary calculation input schema
export const salaryInputSchema = z.object({
  employeeNo: z.string().min(1, "Employee number is required"),
  name: z.string().min(1, "Employee name is required"),
  salary: z.number().min(0, "Base salary must be positive"),
  bonus: z.number().min(0, "Bonus must be positive").default(0),
  allowanceTax: z.number().min(0, "Allowance must be positive").default(0),
  ot15: z.number().min(0, "OT 1.5x hours must be positive").default(0),
  ot20: z.number().min(0, "OT 2.0x hours must be positive").default(0),
  ot30: z.number().min(0, "OT 3.0x hours must be positive").default(0),
  dependants: z.number().min(0, "Dependents must be positive").default(0),
  advance: z.number().min(0, "Advance payment must be positive").default(0),
});

// Salary calculation result schema
export const salaryResultSchema = z.object({
  // Optional ID field (added by storage)
  id: z.string().optional(),
  
  // Input fields
  employeeNo: z.string(),
  name: z.string(),
  salary: z.number(),
  bonus: z.number(),
  allowanceTax: z.number(),
  ot15: z.number(),
  ot20: z.number(),
  ot30: z.number(),
  dependants: z.number(),
  advance: z.number(),
  
  // Calculated fields
  augSalary: z.number(),
  overtimePayPIT: z.number(),
  totalSalary: z.number(),
  personalRelief: z.number(),
  dependentRelief: z.number(),
  assessableIncome: z.number(),
  personalIncomeTax: z.number(),
  employeeInsurance: z.number(),
  unionFee: z.number(),
  overtimePayNonPIT: z.number(),
  hesoCoeff: z.number(),
  totalOTHours: z.number(),
  totalNetIncome: z.number(),
  
  // Timestamps
  calculatedAt: z.string(),
});

// Batch salary calculation schemas
export const batchSalaryInputSchema = z.array(salaryInputSchema);

export const batchSalaryResultSchema = z.object({
  runId: z.string(),
  period: z.string().optional(),
  results: z.array(salaryResultSchema),
  totals: z.object({
    totalGross: z.number(),
    totalPIT: z.number(),
    totalInsurance: z.number(),
    totalUnion: z.number(),
    totalNet: z.number(),
  }),
  generatedAt: z.string(),
});

export type SalaryInput = z.infer<typeof salaryInputSchema>;
export type SalaryResult = z.infer<typeof salaryResultSchema>;
export type Employee = z.infer<typeof employeeSchema>;
export type BatchSalaryInput = z.infer<typeof batchSalaryInputSchema>;
export type BatchSalaryResult = z.infer<typeof batchSalaryResultSchema>;

// Query parameter validation schemas
export const exportQuerySchema = z.object({
  ids: z.string().optional(), // Comma-separated employee IDs
  period: z.string().optional(), // Optional period parameter
});

export const batchRequestSchema = z.object({
  employees: batchSalaryInputSchema,
  period: z.string().optional(),
});

export type ExportQuery = z.infer<typeof exportQuerySchema>;
export type BatchRequest = z.infer<typeof batchRequestSchema>;

// Tax bracket type for reference
export type TaxBracket = {
  limit: number;
  rate: number;
  deduction: number;
};
