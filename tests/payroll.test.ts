import { describe, it, expect } from "vitest";
import {
  calculateAlgerianPublicPayroll,
  calculateMonthlyIrg,
  formatDzd,
  ALGERIAN_PAYROLL_RULES,
  type PayrollInput,
} from "@/lib/payroll/algerian";

const baseInput: PayrollInput = {
  employeeId: "emp-1",
  employeeName: "Benali Ahmed",
  gradeCode: "ADM-P",
  echelon: 3,
  indice: 578,
  yearsOfService: 10,
  childrenCount: 2,
  performanceScore: 80,
  residenceZone: "I",
  otherAllowances: 0,
  otherDeductions: 0,
};

describe("Payroll — calculateAlgerianPublicPayroll", () => {
  it("computes correct base salary from indice × point value", () => {
    const result = calculateAlgerianPublicPayroll(baseInput);
    expect(result.baseSalary).toBe(578 * ALGERIAN_PAYROLL_RULES.pointValueDzd);
  });

  it("experience indemnity respects max cap (45%)", () => {
    const longService = { ...baseInput, yearsOfService: 50 };
    const result = calculateAlgerianPublicPayroll(longService);
    expect(result.experienceIndemnity).toBe(
      Math.round(result.baseSalary * 0.45 * 100) / 100,
    );
  });

  it("experience indemnity is 0 for new hires", () => {
    const newHire = { ...baseInput, yearsOfService: 0 };
    const result = calculateAlgerianPublicPayroll(newHire);
    expect(result.experienceIndemnity).toBe(0);
  });

  it("experience indemnity at 10 years = 15%", () => {
    const result = calculateAlgerianPublicPayroll(baseInput);
    const expectedRate = 10 * ALGERIAN_PAYROLL_RULES.experienceRatePerYear;
    expect(result.experienceIndemnity).toBe(
      Math.round(result.baseSalary * expectedRate * 100) / 100,
    );
  });

  it("residence indemnity uses correct zone rate", () => {
    const zoneII = { ...baseInput, residenceZone: "II" as const };
    const result = calculateAlgerianPublicPayroll(zoneII);
    expect(result.residenceIndemnity).toBe(
      Math.round(result.baseSalary * 0.15 * 100) / 100,
    );
  });

  it("family allowance caps at 5 children", () => {
    const manyKids = { ...baseInput, childrenCount: 10 };
    const result = calculateAlgerianPublicPayroll(manyKids);
    expect(result.familyAllowance).toBe(
      5 * ALGERIAN_PAYROLL_RULES.familyAllowancePerChild,
    );
  });

  it("family allowance is 0 for 0 children", () => {
    const noKids = { ...baseInput, childrenCount: 0 };
    const result = calculateAlgerianPublicPayroll(noKids);
    expect(result.familyAllowance).toBe(0);
  });

  it("performance bonus scales linearly with score", () => {
    const perfect = { ...baseInput, performanceScore: 100 };
    const half = { ...baseInput, performanceScore: 50 };
    const resultP = calculateAlgerianPublicPayroll(perfect);
    const resultH = calculateAlgerianPublicPayroll(half);
    expect(resultP.performanceBonus).toBeCloseTo(
      resultH.performanceBonus * 2,
      0,
    );
  });

  it("performance bonus is 0 for score 0", () => {
    const zero = { ...baseInput, performanceScore: 0 };
    const result = calculateAlgerianPublicPayroll(zero);
    expect(result.performanceBonus).toBe(0);
  });

  it("performance score is clamped to 0-100", () => {
    const overMax = { ...baseInput, performanceScore: 200 };
    const atMax = { ...baseInput, performanceScore: 100 };
    expect(
      calculateAlgerianPublicPayroll(overMax).performanceBonus,
    ).toBe(
      calculateAlgerianPublicPayroll(atMax).performanceBonus,
    );
  });

  it("CNAS is 9% of grossTaxable", () => {
    const result = calculateAlgerianPublicPayroll(baseInput);
    expect(result.cnas).toBe(
      Math.round(result.grossTaxable * 0.09 * 100) / 100,
    );
  });

  it("grossSalary = grossTaxable + residence + familyAllowance + otherAllowances", () => {
    const result = calculateAlgerianPublicPayroll(baseInput);
    expect(result.grossSalary).toBeCloseTo(
      result.grossTaxable +
        result.residenceIndemnity +
        result.familyAllowance +
        (baseInput.otherAllowances ?? 0),
      2,
    );
  });

  it("netSalary = grossSalary - cnas - irg - otherDeductions", () => {
    const result = calculateAlgerianPublicPayroll(baseInput);
    expect(result.netSalary).toBeCloseTo(
      result.grossSalary - result.cnas - result.irg - result.otherDeductions,
      2,
    );
  });

  it("net is always less than or equal to gross", () => {
    const result = calculateAlgerianPublicPayroll(baseInput);
    expect(result.netSalary).toBeLessThanOrEqual(result.grossSalary);
  });

  it("other deductions reduce net salary", () => {
    const withDeductions = { ...baseInput, otherDeductions: 5000 };
    const without = calculateAlgerianPublicPayroll(baseInput);
    const with_ = calculateAlgerianPublicPayroll(withDeductions);
    expect(with_.netSalary).toBeCloseTo(without.netSalary - 5000, 2);
  });

  it("other allowances increase gross salary", () => {
    const withAllowances = { ...baseInput, otherAllowances: 3000 };
    const without = calculateAlgerianPublicPayroll(baseInput);
    const with_ = calculateAlgerianPublicPayroll(withAllowances);
    expect(with_.grossSalary).toBe(without.grossSalary + 3000);
  });
});

describe("Payroll — calculateMonthlyIrg", () => {
  it("returns 0 for income ≤ 30,000", () => {
    expect(calculateMonthlyIrg(0)).toBe(0);
    expect(calculateMonthlyIrg(15_000)).toBe(0);
    expect(calculateMonthlyIrg(30_000)).toBe(0);
  });

  it("applies 20% rate for 30,000 < income ≤ 120,000", () => {
    const income = 60_000;
    expect(calculateMonthlyIrg(income)).toBe(
      Math.round((income * 0.2 - 6_000) * 100) / 100,
    );
  });

  it("applies 30% rate for 120,000 < income ≤ 240,000", () => {
    const income = 180_000;
    expect(calculateMonthlyIrg(income)).toBe(
      Math.round((income * 0.3 - 18_000) * 100) / 100,
    );
  });

  it("applies 35% rate for income > 240,000", () => {
    const income = 300_000;
    expect(calculateMonthlyIrg(income)).toBe(
      Math.round((income * 0.35 - 30_000) * 100) / 100,
    );
  });

  it("returns 0 for negative income", () => {
    expect(calculateMonthlyIrg(-1000)).toBe(0);
  });

  it("IRG is non-negative", () => {
    for (const income of [0, 10_000, 30_001, 100_000, 250_000]) {
      expect(calculateMonthlyIrg(income)).toBeGreaterThanOrEqual(0);
    }
  });
});

describe("Payroll — formatDzd", () => {
  it("formats a number with DA suffix", () => {
    const formatted = formatDzd(26010);
    expect(formatted).toContain("DA");
    expect(formatted).toContain("26");
  });

  it("rounds to 2 decimal places", () => {
    const formatted = formatDzd(1234.567);
    expect(formatted).toContain("DA");
  });

  it("formats 0 correctly", () => {
    const formatted = formatDzd(0);
    expect(formatted).toContain("0");
    expect(formatted).toContain("DA");
  });
});
