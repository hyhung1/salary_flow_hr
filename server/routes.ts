import type { Express } from "express";
import { createServer, type Server } from "http";
import { nanoid } from "nanoid";
import { storage } from "./storage";
import { 
  salaryInputSchema, 
  batchSalaryInputSchema,
  exportQuerySchema,
  type SalaryInput, 
  type SalaryResult,
  type BatchSalaryInput,
  type BatchSalaryResult,
  type ExportQuery
} from "@shared/schema";

// Vietnamese tax brackets for 2024
const TAX_BRACKETS = [
  { limit: 5_000_000, rate: 0.05, deduction: 0 },
  { limit: 10_000_000, rate: 0.10, deduction: 250_000 },
  { limit: 18_000_000, rate: 0.15, deduction: 750_000 },
  { limit: 32_000_000, rate: 0.20, deduction: 1_650_000 },
  { limit: 52_000_000, rate: 0.25, deduction: 3_250_000 },
  { limit: 80_000_000, rate: 0.30, deduction: 5_850_000 },
  { limit: Infinity, rate: 0.35, deduction: 9_850_000 },
];

function calculateSalary(input: SalaryInput): SalaryResult {
  const {
    employeeNo,
    name,
    salary,
    bonus,
    allowanceTax,
    ot15,
    ot20,
    ot30,
    dependants,
    advance,
  } = input;

  // Constants
  const personalRelief = 11_000_000;
  const dependentReliefRate = 4_400_000;

  // Calculations based on Python logic
  const augSalary = Math.floor((salary / 21) * 20);
  const overtimePayPIT = Math.floor((augSalary / 22 / 8) * (ot15 + ot20 + ot30));
  const totalSalary = Math.round(augSalary + bonus + allowanceTax + overtimePayPIT);
  const dependentRelief = dependentReliefRate * dependants;
  const employeeInsurance = salary * 0.105;
  const unionFee = Math.min(salary * 0.005, 234_000);
  const hesoCoeff = ot15 * 0.5 + ot20 + ot30 * 2;
  const overtimePayNonPIT = Math.round((augSalary / 22 / 8) * hesoCoeff);
  const assessableIncome = Math.max(0, totalSalary - (employeeInsurance + personalRelief + dependentRelief));

  // Calculate progressive tax
  let personalIncomeTax = 0;
  for (const bracket of TAX_BRACKETS) {
    if (assessableIncome <= bracket.limit) {
      personalIncomeTax = assessableIncome * bracket.rate - bracket.deduction;
      break;
    }
  }
  personalIncomeTax = Math.round(Math.max(personalIncomeTax, 0));

  const totalNetIncome = Math.round(
    totalSalary - personalIncomeTax - employeeInsurance - unionFee + overtimePayNonPIT - advance
  );

  const totalOTHours = ot15 + ot20 + ot30;

  return {
    employeeNo,
    name,
    salary,
    bonus,
    allowanceTax,
    ot15,
    ot20,
    ot30,
    dependants,
    advance,
    augSalary: Math.round(augSalary),
    overtimePayPIT,
    totalSalary,
    personalRelief,
    dependentRelief,
    assessableIncome,
    personalIncomeTax,
    employeeInsurance,
    unionFee,
    overtimePayNonPIT,
    hesoCoeff,
    totalOTHours,
    totalNetIncome,
    calculatedAt: new Date().toISOString(),
  };
}

// Helper function to calculate batch totals
function calculateBatchTotals(results: SalaryResult[]) {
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

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Calculate salary endpoint
  app.post("/api/salary/calculate", async (req, res) => {
    try {
      const validatedInput = salaryInputSchema.parse(req.body);
      const result = calculateSalary(validatedInput);
      const savedResult = await storage.saveSalaryCalculation(result);
      res.json(savedResult);
    } catch (error: any) {
      res.status(400).json({ 
        message: "Invalid input data", 
        errors: error.errors || [error.message] 
      });
    }
  });

  // Get all calculations
  app.get("/api/salary/calculations", async (req, res) => {
    try {
      const calculations = await storage.getAllSalaryCalculations();
      res.json(calculations);
    } catch (error: any) {
      res.status(500).json({ message: "Failed to retrieve calculations" });
    }
  });

  // Export calculations to JSON with optional filtering
  app.get("/api/salary/export", async (req, res) => {
    try {
      // Validate query parameters using schema
      const validatedQuery = exportQuerySchema.parse(req.query);
      const { ids, period } = validatedQuery;
      
      let calculations = await storage.exportCalculationsToJson();
      
      // Filter by employee IDs if provided
      if (ids) {
        const employeeIds = ids.split(',').map(id => id.trim());
        calculations = calculations.filter(calc => employeeIds.includes(calc.employeeNo));
      }
      
      // Create batch result format
      const runId = nanoid();
      const totals = calculateBatchTotals(calculations);
      
      const batchResult: BatchSalaryResult = {
        runId,
        period,
        results: calculations,
        totals,
        generatedAt: new Date().toISOString(),
      };
      
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', 'attachment; filename="salary_calculations.json"');
      res.json(batchResult);
    } catch (error: any) {
      res.status(400).json({ 
        message: "Invalid query parameters", 
        errors: error.errors || [error.message] 
      });
    }
  });

  // Batch calculate salary endpoint
  app.post("/api/salary/calculate/batch", async (req, res) => {
    try {
      // Get period from query parameter
      const { period } = req.query;
      
      // Validate input as bare array (BatchSalaryInput)
      const validatedInputs = batchSalaryInputSchema.parse(req.body);
      
      // Calculate all employees in parallel
      const results = validatedInputs.map(calculateSalary);
      
      // Calculate totals
      const totals = calculateBatchTotals(results);
      
      // Create batch result
      const runId = nanoid();
      const batchResult: BatchSalaryResult = {
        runId,
        period: typeof period === 'string' ? period : undefined,
        results,
        totals,
        generatedAt: new Date().toISOString(),
      };
      
      // Save the batch run
      const savedRun = await storage.saveRun(batchResult);
      
      res.json(savedRun);
    } catch (error: any) {
      res.status(400).json({ 
        message: "Invalid batch input data", 
        errors: error.errors || [error.message] 
      });
    }
  });

  // Get all batch runs
  app.get("/api/runs", async (req, res) => {
    try {
      const runs = await storage.getAllRuns();
      res.json(runs);
    } catch (error: any) {
      res.status(500).json({ message: "Failed to retrieve batch runs" });
    }
  });

  // Get specific batch run
  app.get("/api/runs/:runId", async (req, res) => {
    try {
      const { runId } = req.params;
      const run = await storage.getRun(runId);
      
      if (!run) {
        return res.status(404).json({ message: "Batch run not found" });
      }
      
      res.json(run);
    } catch (error: any) {
      res.status(500).json({ message: "Failed to retrieve batch run" });
    }
  });

  // Get tax brackets (for reference)
  app.get("/api/salary/tax-brackets", (req, res) => {
    res.json(TAX_BRACKETS);
  });

  const httpServer = createServer(app);
  return httpServer;
}
