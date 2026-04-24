"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { getActor } from "@/lib/helpers/session-actor";
import { getSession } from "@/lib/auth";
import { requirePermission } from "@/lib/rbac";
import { leaveRequestSchema, parseForm } from "@/lib/validation";

export type LeaveActionState = {
  success?: boolean;
  error?: string;
} | null;

export async function createLeaveRequest(
  _prevState: LeaveActionState,
  formData: FormData,
): Promise<LeaveActionState> {
  const session = await getSession();
  requirePermission(session, "leave.read");

  const parsed = parseForm(leaveRequestSchema, formData);
  if (!parsed.success) {
    return { error: Object.values(parsed.fieldErrors).join(", ") };
  }
  const { employeeId, leaveTypeId, startDate, endDate, days, reason } = parsed.data;

  try {
    await db.leaveRequest.create({
      data: {
        employeeId,
        leaveTypeId,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        days,
        reason: reason || null,
        status: "EN_ATTENTE",
      },
    });

    const actor = await getActor();
    await db.auditLog.create({
      data: {
        actorId: actor.id,
        actorName: actor.name,
        action: "CREATE",
        resource: "LeaveRequest",
        employeeId,
        details: `Demande de congé créée: ${days} jours`,
      },
    });

    revalidatePath("/[locale]/(dashboard)/leave", "page");
    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Erreur inattendue" };
  }
}

export async function approveLeaveRequest(id: string): Promise<LeaveActionState> {
  const session = await getSession();
  requirePermission(session, "leave.approve");

  try {
    const actor = await getActor();

    await db.leaveRequest.update({
      where: { id },
      data: {
        status: "APPROUVE",
        approvedById: actor.id,
        approvedByName: actor.name,
        approvedAt: new Date(),
      },
    });

    const request = await db.leaveRequest.findUnique({
      where: { id },
      select: { employeeId: true, days: true, leaveTypeId: true },
    });

    if (request) {
      const year = new Date().getFullYear();
      await db.leaveBalance.upsert({
        where: {
          employeeId_leaveTypeId_year: {
            employeeId: request.employeeId,
            leaveTypeId: request.leaveTypeId,
            year,
          },
        },
        update: { used: { increment: request.days } },
        create: {
          employeeId: request.employeeId,
          leaveTypeId: request.leaveTypeId,
          year,
          allocated: 30,
          used: request.days,
        },
      });
    }

    await db.auditLog.create({
      data: {
        actorId: actor.id,
        actorName: actor.name,
        action: "APPROVE",
        resource: "LeaveRequest",
        resourceId: id,
        details: `Demande de congé approuvée`,
      },
    });

    revalidatePath("/[locale]/(dashboard)/leave", "page");
    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Erreur" };
  }
}

export async function rejectLeaveRequest(
  id: string,
  rejectionReason?: string,
): Promise<LeaveActionState> {
  const session = await getSession();
  requirePermission(session, "leave.approve");

  try {
    const actor = await getActor();

    await db.leaveRequest.update({
      where: { id },
      data: {
        status: "REJETE",
        approvedById: actor.id,
        approvedByName: actor.name,
        approvedAt: new Date(),
        rejectionReason: rejectionReason || null,
      },
    });

    await db.auditLog.create({
      data: {
        actorId: actor.id,
        actorName: actor.name,
        action: "REJECT",
        resource: "LeaveRequest",
        resourceId: id,
        details: `Demande de congé rejetée${rejectionReason ? `: ${rejectionReason}` : ""}`,
      },
    });

    revalidatePath("/[locale]/(dashboard)/leave", "page");
    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Erreur" };
  }
}
