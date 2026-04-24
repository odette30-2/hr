"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { getActor } from "@/lib/helpers/session-actor";
import { getSession } from "@/lib/auth";
import { requirePermission } from "@/lib/rbac";
import { performanceSchema, parseForm } from "@/lib/validation";

export type PerformanceActionState = {
  success?: boolean;
  error?: string;
} | null;

export async function upsertPerformanceRating(
  _prevState: PerformanceActionState,
  formData: FormData,
): Promise<PerformanceActionState> {
  const session = await getSession();
  requirePermission(session, "performance.write");

  const parsed = parseForm(performanceSchema, formData);
  if (!parsed.success) {
    return { error: Object.values(parsed.fieldErrors).join(", ") };
  }
  const { employeeId, period } = parsed.data;

  const clamp = (v: number) => Math.min(100, Math.max(0, v));
  const obj = clamp(parsed.data.objective);
  const beh = clamp(parsed.data.behavior);
  const att = clamp(parsed.data.attendance);
  const finalScore = Math.round(obj * 0.4 + beh * 0.3 + att * 0.3);

  try {
    const actor = await getActor();

    await db.performanceRating.upsert({
      where: { employeeId_period: { employeeId, period } },
      update: {
        objective: obj,
        behavior: beh,
        attendance: att,
        finalScore,
        evaluatorId: actor.id,
        evaluator: actor.name,
      },
      create: {
        employeeId,
        period,
        objective: obj,
        behavior: beh,
        attendance: att,
        finalScore,
        evaluatorId: actor.id,
        evaluator: actor.name,
      },
    });

    await db.auditLog.create({
      data: {
        actorId: actor.id,
        actorName: actor.name,
        action: "UPDATE",
        resource: "PerformanceRating",
        employeeId,
        details: `Évaluation mise à jour: ${finalScore}/100 pour ${period}`,
      },
    });

    revalidatePath("/[locale]/(dashboard)/performance", "page");
    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Erreur inattendue" };
  }
}

export async function initializePerformanceRatings(period: string): Promise<PerformanceActionState> {
  const session = await getSession();
  requirePermission(session, "performance.write");

  try {
    const employees = await db.employee.findMany({
      where: { status: "ACTIF" },
      select: { id: true },
    });

    const actor = await getActor();

    for (const emp of employees) {
      const existing = await db.performanceRating.findUnique({
        where: { employeeId_period: { employeeId: emp.id, period } },
      });
      if (!existing) {
        await db.performanceRating.create({
          data: {
            employeeId: emp.id,
            period,
            objective: 80,
            behavior: 80,
            attendance: 85,
            finalScore: Math.round(80 * 0.4 + 80 * 0.3 + 85 * 0.3),
            evaluatorId: actor.id,
            evaluator: actor.name,
          },
        });
      }
    }

    revalidatePath("/[locale]/(dashboard)/performance", "page");
    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Erreur" };
  }
}
