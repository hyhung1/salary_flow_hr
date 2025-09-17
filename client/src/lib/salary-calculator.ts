import { SalaryInput, SalaryResult } from "@shared/schema";

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('vi-VN').format(amount);
}

export function formatCurrencyWithUnit(amount: number): string {
  return `${formatCurrency(amount)} VND`;
}

export function formatNumber(value: number | string): string {
  const num = typeof value === 'string' ? parseFloat(value) || 0 : value;
  return new Intl.NumberFormat('vi-VN').format(num);
}

export function parseFormattedNumber(value: string): number {
  // Remove all commas and convert to number
  return parseFloat(value.replace(/,/g, '')) || 0;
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
