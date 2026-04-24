"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { getActor } from "@/lib/helpers/session-actor";
import { getSession } from "@/lib/auth";
import { requirePermission } from "@/lib/rbac";
import {
  calculateAlgerianPublicPayroll,
  type PayrollInput,
} from "@/lib/payroll/algerian";

export type PayrollActionState = {
  success?: boolean;
  error?: string;
  runId?: string;
} | null;

const MONTH_LABELS: Record<number, string> = {
  1: "Janvier",
  2: "Février",
  3: "Mars",
  4: "Avril",
  5: "Mai",
  6: "Juin",
  7: "Juillet",
  8: "Août",
  9: "Septembre",
  10: "Octobre",
  11: "Novembre",
  12: "Décembre",
};

export async function createPayrollRun(
  _prevState: PayrollActionState,
  formData: FormData,
): Promise<PayrollActionState> {
  const session = await getSession();
  requirePermission(session, "payroll.validate");

  const period = (formData.get("period") as string)?.trim();
  if (!period) return { error: "Période requise (YYYY-MM)" };

  const [yearStr, monthStr] = period.split("-");
  const year = parseInt(yearStr);
  const month = parseInt(monthStr);
  const periodLabel = `${MONTH_LABELS[month] || monthStr} ${year}`;

  try {
    const existing = await db.payrollRun.findUnique({ where: { period } });
    if (existing) return { error: `Un run existe déjà pour ${periodLabel}` };

    const employees = await db.employee.findMany({
      where: { status: "ACTIF" },
      include: {
        grade: { select: { code: true } },
        echelon: { select: { number: true, indice: true } },
      },
    });

    if (employees.length === 0) return { error: "Aucun employé actif trouvé" };

    const run = await db.payrollRun.create({
      data: {
        period,
        periodLabel,
        status: "BROUILLON",
        employeeCount: employees.length,
      },
    });

    let totalGross = 0;
    let totalNet = 0;

    for (const emp of employees) {
      const hireDate = new Date(emp.hireDate);
      const yearsOfService = Math.max(0, year - hireDate.getFullYear());

      const input: PayrollInput = {
        employeeId: emp.matricule,
        employeeName: `${emp.lastName} ${emp.firstName}`,
        gradeCode: emp.grade.code,
        echelon: emp.echelon?.number ?? 1,
        indice: emp.echelon?.indice ?? 200,
        yearsOfService,
        childrenCount: emp.childrenCount,
        performanceScore: 85,
        residenceZone: "I",
      };

      const breakdown = calculateAlgerianPublicPayroll(input);

      await db.payrollSlip.create({
        data: {
          employeeId: emp.id,
          payrollRunId: run.id,
          baseSalary: breakdown.baseSalary,
          indemnities: breakdown.experienceIndemnity + breakdown.residenceIndemnity,
          bonuses: breakdown.performanceBonus + breakdown.familyAllowance,
          grossSalary: breakdown.grossSalary,
          irg: breakdown.irg,
          cnas: breakdown.cnas,
          otherDeductions: breakdown.otherDeductions,
          netSalary: breakdown.netSalary,
        },
      });

      totalGross += breakdown.grossSalary;
      totalNet += breakdown.netSalary;
    }

    await db.payrollRun.update({
      where: { id: run.id },
      data: { totalGross, totalNet },
    });

    const actor = await getActor();
    await db.auditLog.create({
      data: {
        actorId: actor.id,
        actorName: actor.name,
        action: "GENERATE",
        resource: "PayrollRun",
        resourceId: run.id,
        details: `Run de paie créé pour ${periodLabel}: ${employees.length} employés`,
      },
    });

    revalidatePath("/[locale]/(dashboard)/payroll", "page");
    return { success: true, runId: run.id };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Erreur inattendue" };
  }
}

export async function validatePayrollRun(runId: string): Promise<PayrollActionState> {
  const session = await getSession();
  requirePermission(session, "payroll.validate");

  try {
    const actor = await getActor();

    await db.payrollRun.update({
      where: { id: runId },
      data: {
        status: "VALIDE",
        validatedById: actor.id,
        validatedBy: actor.name,
        validatedAt: new Date(),
      },
    });

    await db.auditLog.create({
      data: {
        actorId: actor.id,
        actorName: actor.name,
        action: "VALIDATE",
        resource: "PayrollRun",
        resourceId: runId,
        details: "Run de paie validé",
      },
    });

    revalidatePath("/[locale]/(dashboard)/payroll", "page");
    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Erreur" };
  }
}

export async function finalizePayrollRun(runId: string): Promise<PayrollActionState> {
  const session = await getSession();
  requirePermission(session, "payroll.finalize");

  try {
    const actor = await getActor();

    await db.payrollRun.update({
      where: { id: runId },
      data: {
        status: "FINALISE",
        finalizedById: actor.id,
        finalizedBy: actor.name,
        finalizedAt: new Date(),
      },
    });

    await db.auditLog.create({
      data: {
        actorId: actor.id,
        actorName: actor.name,
        action: "FINALIZE",
        resource: "PayrollRun",
        resourceId: runId,
        details: "Run de paie finalisé",
      },
    });

    revalidatePath("/[locale]/(dashboard)/payroll", "page");
    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Erreur" };
  }
}
