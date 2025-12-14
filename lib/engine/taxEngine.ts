export type FilingStatus =
  | "Single"
  | "Married filing jointly"
  | "Head of household";

export function parseMoney(value?: string | null): number {
  if (!value) return 0;
  const cleaned = value.replace(/[^0-9.]/g, "");
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : 0;
}

export function standardDeduction(status: FilingStatus): number {
  switch (status) {
    case "Married filing jointly":
      return 27700;
    case "Head of household":
      return 20800;
    default:
      return 13850;
  }
}

export function selfEmploymentTax(netIncome: number): number {
  if (netIncome <= 0) return 0;
  const seBase = netIncome * 0.9235;
  return seBase * 0.153;
}

export function incomeTaxEstimate(taxableIncome: number): number {
  if (taxableIncome <= 0) return 0;

  // Simplified single-bracket estimate for v1
  return taxableIncome * 0.12;
}

export function buildEstimate(params: {
  filingStatus: FilingStatus;
  income: number;
  expenses: number;
  withholding: number;
}) {
  const adjustedIncome = Math.max(0, params.income - params.expenses);
  const deduction = standardDeduction(params.filingStatus);
  const taxableIncome = Math.max(0, adjustedIncome - deduction);

  const incomeTax = incomeTaxEstimate(taxableIncome);
  const seTax = selfEmploymentTax(adjustedIncome);
  const totalTax = incomeTax + seTax;

  const refundOrDue = params.withholding - totalTax;

  return {
    adjustedIncome,
    taxableIncome,
    standardDeduction: deduction,
    incomeTax,
    selfEmploymentTax: seTax,
    totalTax,
    refundOrDue,
  };
}
