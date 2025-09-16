import { SalaryResult, SalaryInput, BatchSalaryResult } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Salary calculations
  saveSalaryCalculation(calculation: SalaryResult): Promise<SalaryResult>;
  getSalaryCalculation(id: string): Promise<SalaryResult | undefined>;
  getAllSalaryCalculations(): Promise<SalaryResult[]>;
  deleteSalaryCalculation(id: string): Promise<boolean>;
  
  // Batch operations
  getAllResults(): Promise<SalaryResult[]>;
  saveRun(run: BatchSalaryResult): Promise<BatchSalaryResult>;
  getRun(runId: string): Promise<BatchSalaryResult | undefined>;
  getAllRuns(): Promise<BatchSalaryResult[]>;
  
  // Export functionality
  exportCalculationsToJson(): Promise<SalaryResult[]>;
}

export class MemStorage implements IStorage {
  private calculations: Map<string, SalaryResult>;
  private runs: Map<string, BatchSalaryResult>;

  constructor() {
    this.calculations = new Map();
    this.runs = new Map();
  }

  async saveSalaryCalculation(calculation: SalaryResult): Promise<SalaryResult> {
    const id = randomUUID();
    const calculationWithId = {
      ...calculation,
      id,
      calculatedAt: new Date().toISOString(),
    };
    this.calculations.set(id, calculationWithId);
    return calculationWithId;
  }

  async getSalaryCalculation(id: string): Promise<SalaryResult | undefined> {
    return this.calculations.get(id);
  }

  async getAllSalaryCalculations(): Promise<SalaryResult[]> {
    return Array.from(this.calculations.values());
  }

  async deleteSalaryCalculation(id: string): Promise<boolean> {
    return this.calculations.delete(id);
  }

  async getAllResults(): Promise<SalaryResult[]> {
    return this.getAllSalaryCalculations();
  }

  async saveRun(run: BatchSalaryResult): Promise<BatchSalaryResult> {
    const runWithTimestamp = {
      ...run,
      generatedAt: new Date().toISOString(),
    };
    this.runs.set(run.runId, runWithTimestamp);
    return runWithTimestamp;
  }

  async getRun(runId: string): Promise<BatchSalaryResult | undefined> {
    return this.runs.get(runId);
  }

  async getAllRuns(): Promise<BatchSalaryResult[]> {
    return Array.from(this.runs.values());
  }

  async exportCalculationsToJson(): Promise<SalaryResult[]> {
    return this.getAllSalaryCalculations();
  }
}

export const storage = new MemStorage();
