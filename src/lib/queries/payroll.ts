import { db } from "@/lib/db";

export type PayrollRunRow = {
  id: string;
  period: string;
  periodLabel: string;
  status: string;
  totalGross: number;
  totalNet: number;
  employeeCount: number;
  createdAt: string;
};

export type PayrollSlipRow = {
  id: string;
  employeeName: string;
  employeeMatricule: string;
  gradeCode: string;
  echelon: number | null;
  baseSalary: number;
  grossSalary: number;
  cnas: number;
  irg: number;
  netSalary: number;
};

export async function getPayrollRuns(): Promise<{
  data: PayrollRunRow[];
  dbConnected: boolean;
}> {
  try {
    const runs = await db.payrollRun.findMany({
      orderBy: { createdAt: "desc" },
    });

    return {
      dbConnected: true,
      data: runs.map((r) => ({
        id: r.id,
        period: r.period,
        periodLabel: r.periodLabel,
        status: r.status,
        totalGross: r.totalGross,
        totalNet: r.totalNet,
        employeeCount: r.employeeCount,
        createdAt: r.createdAt.toISOString(),
      })),
    };
  } catch {
    return { dbConnected: false, data: [] };
  }
}

export async function getPayrollRunDetail(runId: string): Promise<{
  run: PayrollRunRow | null;
  slips: PayrollSlipRow[];
  dbConnected: boolean;
}> {
  try {
    const run = await db.payrollRun.findUnique({ where: { id: runId } });
    if (!run) return { run: null, slips: [], dbConnected: true };

    const slips = await db.payrollSlip.findMany({
      where: { payrollRunId: runId },
      include: {
        employee: {
          select: {
            firstName: true,
            lastName: true,
            matricule: true,
            grade: { select: { code: true } },
            echelon: { select: { number: true } },
          },
        },
      },
    });

    return {
      dbConnected: true,
      run: {
        id: run.id,
        period: run.period,
        periodLabel: run.periodLabel,
        status: run.status,
        totalGross: run.totalGross,
        totalNet: run.totalNet,
        employeeCount: run.employeeCount,
        createdAt: run.createdAt.toISOString(),
      },
      slips: slips.map((s) => ({
        id: s.id,
        employeeName: `${s.employee.lastName} ${s.employee.firstName}`,
        employeeMatricule: s.employee.matricule,
        gradeCode: s.employee.grade.code,
        echelon: s.employee.echelon?.number ?? null,
        baseSalary: s.baseSalary,
        grossSalary: s.grossSalary,
        cnas: s.cnas,
        irg: s.irg,
        netSalary: s.netSalary,
      })),
    };
  } catch {
    return { run: null, slips: [], dbConnected: false };
  }
}
