import { SalaryResult, SalaryInput, SelectEmployee, InsertEmployee } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Salary calculations
  saveSalaryCalculation(calculation: SalaryResult): Promise<SalaryResult>;
  getSalaryCalculation(id: string): Promise<SalaryResult | undefined>;
  getAllSalaryCalculations(): Promise<SalaryResult[]>;
  deleteSalaryCalculation(id: string): Promise<boolean>;
  
  // Employee management
  saveEmployee(employee: InsertEmployee): Promise<SelectEmployee>;
  getEmployee(id: string): Promise<SelectEmployee | undefined>;
  getAllEmployees(): Promise<SelectEmployee[]>;
  deleteEmployee(id: string): Promise<boolean>;
  updateEmployee(id: string, employee: Partial<InsertEmployee>): Promise<SelectEmployee | undefined>;
  
  // Export functionality
  exportCalculationsToJson(): Promise<SalaryResult[]>;
}

export class MemStorage implements IStorage {
  private calculations: Map<string, SalaryResult>;
  private employees: Map<string, SelectEmployee>;

  constructor() {
    this.calculations = new Map();
    this.employees = new Map();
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

  async saveEmployee(employee: InsertEmployee): Promise<SelectEmployee> {
    const id = randomUUID();
    const newEmployee: SelectEmployee = {
      ...employee,
      id,
    };
    this.employees.set(id, newEmployee);
    return newEmployee;
  }

  async getEmployee(id: string): Promise<SelectEmployee | undefined> {
    return this.employees.get(id);
  }

  async getAllEmployees(): Promise<SelectEmployee[]> {
    return Array.from(this.employees.values());
  }

  async deleteEmployee(id: string): Promise<boolean> {
    return this.employees.delete(id);
  }

  async updateEmployee(id: string, employee: Partial<InsertEmployee>): Promise<SelectEmployee | undefined> {
    const existing = this.employees.get(id);
    if (!existing) return undefined;
    
    const updated: SelectEmployee = {
      ...existing,
      ...employee,
    };
    this.employees.set(id, updated);
    return updated;
  }
}

export const storage = new MemStorage();
