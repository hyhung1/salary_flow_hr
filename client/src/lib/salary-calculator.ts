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
  // Smart parsing for large numbers to improve editing experience
  const originalValue = value;
  
  // Remove all formatting except numbers and minus sign
  const cleaned = value.replace(/[^\d-]/g, '');
  
  // If the input looks like they're editing just the first few digits of a large number
  // (e.g., changing "1.000.000" to "2" intending "2.000.000")
  if (originalValue.includes('.') || originalValue.includes(',')) {
    const parts = originalValue.split(/[.,]/);
    if (parts.length > 1) {
      // Check if user is editing just the first part
      if (parts[0].length <= 3 && cleaned.length <= parts[0].length) {
        // User is likely editing the first part of a formatted number
        // Preserve the magnitude (thousands, millions, etc.)
        const firstPart = cleaned.substring(0, parts[0].length);
        const magnitude = Math.pow(1000, parts.length - 1);
        const parsed = parseInt(firstPart || '0', 10) * magnitude;
        return isNaN(parsed) ? 0 : parsed;
      }
    }
  }
  
  // Default parsing for regular numbers or full edits
  const parsed = parseInt(cleaned, 10);
  return isNaN(parsed) ? 0 : parsed;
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
