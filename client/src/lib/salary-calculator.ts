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
  // Remove all formatting except numbers and minus sign
  const cleaned = value.replace(/[^\d-]/g, '');
  
  // If the cleaned string is empty, return 0
  if (cleaned === '' || cleaned === '-') {
    return 0;
  }
  
  // Smart parsing only when adding/changing digits at the beginning
  const originalValue = value;
  if (originalValue.includes('.') || originalValue.includes(',')) {
    const parts = originalValue.split(/[.,]/);
    
    // Only apply smart parsing if:
    // 1. We have multiple parts (thousands, millions, etc.)
    // 2. The first part is being edited (not deleted completely)
    // 3. The cleaned length suggests we're replacing, not deleting
    if (parts.length > 1 && parts[0].length > 0 && cleaned.length > 0 && cleaned.length <= 3) {
      // Check if this looks like a replacement (e.g., changing "1.000.000" to "2.000.000")
      // Not a deletion (which would have more remaining digits)
      const expectedRemainingDigits = (parts.length - 1) * 3;
      
      // If we have significantly fewer digits than expected, it's likely a deletion
      // In that case, just parse normally
      if (cleaned.length < expectedRemainingDigits) {
        const parsed = parseInt(cleaned, 10);
        return isNaN(parsed) ? 0 : parsed;
      }
      
      // Smart parsing for replacements
      if (cleaned.length <= parts[0].length) {
        const firstPart = cleaned;
        const magnitude = Math.pow(1000, parts.length - 1);
        const parsed = parseInt(firstPart, 10) * magnitude;
        return isNaN(parsed) ? 0 : parsed;
      }
    }
  }
  
  // Default parsing for regular numbers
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
