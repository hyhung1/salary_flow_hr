import { SalaryResult, SalaryInput } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Salary calculations
  saveSalaryCalculation(calculation: SalaryResult): Promise<SalaryResult>;
  getSalaryCalculation(id: string): Promise<SalaryResult | undefined>;
  getAllSalaryCalculations(): Promise<SalaryResult[]>;
  deleteSalaryCalculation(id: string): Promise<boolean>;
  
  // Export functionality
  exportCalculationsToJson(): Promise<SalaryResult[]>;
}

export class MemStorage implements IStorage {
  private calculations: Map<string, SalaryResult>;

  constructor() {
    this.calculations = new Map();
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

  async exportCalculationsToJson(): Promise<SalaryResult[]> {
    return this.getAllSalaryCalculations();
  }
}

export const storage = new MemStorage();
