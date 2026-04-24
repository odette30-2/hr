/**
 * Algerian public administration payroll profile.
 *
 * Keep this file as the single source of truth for payroll rates.
 * If your institution publishes an updated barème/circular, only this profile
 * should be updated.
 */
export const ALGERIAN_PAYROLL_RULES = {
  pointValueDzd: 45,
  cnasEmployeeRate: 0.09,
  maxExperienceRate: 0.45,
  experienceRatePerYear: 0.015,
  maxPerformanceBonusRate: 0.2,
  familyAllowancePerChild: 300,
  maxChildrenForAllowance: 5,
  residenceRateByZone: {
    I: 0.1,
    II: 0.15,
    III: 0.2,
  } as const,
  // Monthly IRG profile using rate + deduction brackets.
  // Adjust this array to match your latest official administration barème.
  irgBrackets: [
    { minInclusive: 0, maxInclusive: 30_000, rate: 0, deduction: 0 },
    { minInclusive: 30_000.01, maxInclusive: 120_000, rate: 0.2, deduction: 6_000 },
    { minInclusive: 120_000.01, maxInclusive: 240_000, rate: 0.3, deduction: 18_000 },
    { minInclusive: 240_000.01, maxInclusive: Number.POSITIVE_INFINITY, rate: 0.35, deduction: 30_000 },
  ] as const,
} as const;

export type ResidenceZone = keyof typeof ALGERIAN_PAYROLL_RULES.residenceRateByZone;

export type PayrollInput = {
  employeeId: string;
  employeeName: string;
  gradeCode: string;
  echelon: number;
  indice: number;
  yearsOfService: number;
  childrenCount?: number;
  performanceScore: number; // 0..100
  residenceZone: ResidenceZone;
  otherAllowances?: number;
  otherDeductions?: number;
};

export type PayrollBreakdown = {
  employeeId: string;
  employeeName: string;
  gradeCode: string;
  echelon: number;
  indice: number;
  baseSalary: number;
  experienceIndemnity: number;
  residenceIndemnity: number;
  performanceBonus: number;
  familyAllowance: number;
  grossTaxable: number;
  grossSalary: number;
  irgBase: number;
  cnas: number;
  taxableNet: number;
  irg: number;
  otherDeductions: number;
  netSalary: number;
};

const roundDzd = (value: number) => Math.round(value * 100) / 100;

const getExperienceRate = (yearsOfService: number) => {
  const rate = yearsOfService * ALGERIAN_PAYROLL_RULES.experienceRatePerYear;
  return Math.min(rate, ALGERIAN_PAYROLL_RULES.maxExperienceRate);
};

export function calculateMonthlyIrg(taxableNet: number) {
  if (taxableNet <= 0) return 0;

  const bracket = ALGERIAN_PAYROLL_RULES.irgBrackets.find(
    (item) => taxableNet >= item.minInclusive && taxableNet <= item.maxInclusive,
  );

  if (!bracket) {
    return 0;
  }

  return roundDzd(Math.max(0, taxableNet * bracket.rate - bracket.deduction));
}

export function calculateAlgerianPublicPayroll(input: PayrollInput): PayrollBreakdown {
  const baseSalary = roundDzd(input.indice * ALGERIAN_PAYROLL_RULES.pointValueDzd);
  const experienceIndemnity = roundDzd(baseSalary * getExperienceRate(input.yearsOfService));
  const residenceIndemnity = roundDzd(
    baseSalary * ALGERIAN_PAYROLL_RULES.residenceRateByZone[input.residenceZone],
  );
  const performanceBonus = roundDzd(
    baseSalary *
      ALGERIAN_PAYROLL_RULES.maxPerformanceBonusRate *
      Math.max(0, Math.min(100, input.performanceScore)) /
      100,
  );
  const familyAllowance = roundDzd(
    Math.max(0, Math.min(input.childrenCount ?? 0, ALGERIAN_PAYROLL_RULES.maxChildrenForAllowance)) *
      ALGERIAN_PAYROLL_RULES.familyAllowancePerChild,
  );
  const grossTaxable = roundDzd(baseSalary + experienceIndemnity + performanceBonus);
  const grossSalary = roundDzd(
    grossTaxable + residenceIndemnity + familyAllowance + (input.otherAllowances ?? 0),
  );
  const cnas = roundDzd(grossTaxable * ALGERIAN_PAYROLL_RULES.cnasEmployeeRate);
  const taxableNet = roundDzd(Math.max(0, grossTaxable - cnas));
  const irgBase = calculateMonthlyIrg(taxableNet);
  // Low-income relief used in several payroll grids (kept configurable by rate).
  const irgReliefRate = taxableNet <= 35_000 ? 0.4 : 0;
  const irg = roundDzd(irgBase * (1 - irgReliefRate));
  const otherDeductions = roundDzd(input.otherDeductions ?? 0);
  const netSalary = roundDzd(grossSalary - cnas - irg - otherDeductions);

  return {
    employeeId: input.employeeId,
    employeeName: input.employeeName,
    gradeCode: input.gradeCode,
    echelon: input.echelon,
    indice: input.indice,
    baseSalary,
    experienceIndemnity,
    residenceIndemnity,
    performanceBonus,
    familyAllowance,
    grossTaxable,
    grossSalary,
    irgBase,
    cnas,
    taxableNet,
    irg,
    otherDeductions,
    netSalary,
  };
}

export function formatDzd(amount: number) {
  return `${new Intl.NumberFormat("fr-DZ").format(roundDzd(amount))} DA`;
}
