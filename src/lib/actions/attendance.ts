"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import type { AttendanceStatus } from "@/generated/prisma/client/client";
import { getSession } from "@/lib/auth";
import { requirePermission } from "@/lib/rbac";

// ─── Types ────────────────────────────────────────────────────────────────────

export type AttendanceActionState = {
  success?: boolean;
  error?: string;
  valid?: number;
  errors?: number;
} | null;

const VALID_STATUSES: AttendanceStatus[] = [
  "PRESENT",
  "ABSENT",
  "RETARD",
  "DEMI_JOURNEE",
  "EN_CONGE",
  "FERIE",
  "MISSION",
];

// ─── upsertAttendance ─────────────────────────────────────────────────────────

export async function upsertAttendance(
  _prevState: AttendanceActionState,
  formData: FormData,
): Promise<AttendanceActionState> {
  const session = await getSession();
  requirePermission(session, "attendance.write");

  const employeeId = (formData.get("employeeId") as string)?.trim();
  const dateStr = (formData.get("date") as string)?.trim();
  const status = (formData.get("status") as string)?.trim() as AttendanceStatus;
  const checkInStr = (formData.get("checkIn") as string)?.trim() || null;
  const checkOutStr = (formData.get("checkOut") as string)?.trim() || null;
  const note = (formData.get("note") as string)?.trim() || null;

  if (!employeeId || !dateStr || !status) {
    return { error: "Missing required fields" };
  }

  if (!VALID_STATUSES.includes(status)) {
    return { error: "Invalid status" };
  }

  try {
    const date = new Date(dateStr + "T00:00:00");
    let checkIn: Date | null = null;
    let checkOut: Date | null = null;
    let hoursWorked: number | null = null;

    if (checkInStr) {
      const [h, m] = checkInStr.split(":").map(Number);
      checkIn = new Date(date);
      checkIn.setHours(h, m, 0, 0);
    }
    if (checkOutStr) {
      const [h, m] = checkOutStr.split(":").map(Number);
      checkOut = new Date(date);
      checkOut.setHours(h, m, 0, 0);
    }
    if (checkIn && checkOut) {
      hoursWorked =
        Math.round(((checkOut.getTime() - checkIn.getTime()) / 3600000) * 100) / 100;
    }

    await db.attendance.upsert({
      where: {
        employeeId_date: { employeeId, date },
      },
      update: { status, checkIn, checkOut, hoursWorked, note },
      create: { employeeId, date, status, checkIn, checkOut, hoursWorked, note },
    });

    revalidatePath("/[locale]/(dashboard)/attendance", "page");
    return { success: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return { error: msg };
  }
}

// ─── importCsv ────────────────────────────────────────────────────────────────

export async function importCsv(
  _prevState: AttendanceActionState,
  formData: FormData,
): Promise<AttendanceActionState> {
  const session = await getSession();
  requirePermission(session, "attendance.write");

  const file = formData.get("file") as File | null;

  if (!file || file.size === 0) {
    return { error: "No file provided" };
  }

  try {
    const text = await file.text();
    const lines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length < 2) {
      return { error: "CSV must have a header row and at least one data row" };
    }

    const header = lines[0].toLowerCase();
    if (!header.includes("matricule") || !header.includes("date")) {
      return { error: "CSV header must include: matricule, date, checkIn, checkOut, status, note" };
    }

    const employees = await db.employee.findMany({
      select: { id: true, matricule: true },
    });
    const matriculeMap = new Map(employees.map((e) => [e.matricule, e.id]));

    const period = new Date().toISOString().slice(0, 7); // YYYY-MM
    let validCount = 0;
    let errorCount = 0;

    const importRecord = await db.attendanceImport.create({
      data: {
        filename: file.name,
        period,
        totalRows: lines.length - 1,
        validRows: 0,
        errorRows: 0,
        importedBy: "Admin User",
      },
    });

    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(",").map((c) => c.trim());
      if (cols.length < 2) {
        errorCount++;
        continue;
      }

      const [matricule, dateStr, checkInStr, checkOutStr, statusStr, noteStr] = cols;
      const employeeId = matriculeMap.get(matricule);

      if (!employeeId || !dateStr) {
        errorCount++;
        continue;
      }

      const status = (statusStr?.toUpperCase() || "PRESENT") as AttendanceStatus;
      if (!VALID_STATUSES.includes(status)) {
        errorCount++;
        continue;
      }

      try {
        const date = new Date(dateStr + "T00:00:00");
        if (isNaN(date.getTime())) {
          errorCount++;
          continue;
        }

        let checkIn: Date | null = null;
        let checkOut: Date | null = null;
        let hoursWorked: number | null = null;

        if (checkInStr) {
          const [h, m] = checkInStr.split(":").map(Number);
          checkIn = new Date(date);
          checkIn.setHours(h, m, 0, 0);
        }
        if (checkOutStr) {
          const [h, m] = checkOutStr.split(":").map(Number);
          checkOut = new Date(date);
          checkOut.setHours(h, m, 0, 0);
        }
        if (checkIn && checkOut) {
          hoursWorked =
            Math.round(
              ((checkOut.getTime() - checkIn.getTime()) / 3600000) * 100,
            ) / 100;
        }

        await db.attendance.upsert({
          where: { employeeId_date: { employeeId, date } },
          update: {
            status,
            checkIn,
            checkOut,
            hoursWorked,
            note: noteStr || null,
            importId: importRecord.id,
          },
          create: {
            employeeId,
            date,
            status,
            checkIn,
            checkOut,
            hoursWorked,
            note: noteStr || null,
            importId: importRecord.id,
          },
        });

        validCount++;
      } catch {
        errorCount++;
      }
    }

    await db.attendanceImport.update({
      where: { id: importRecord.id },
      data: { validRows: validCount, errorRows: errorCount },
    });

    revalidatePath("/[locale]/(dashboard)/attendance", "page");
    return { success: true, valid: validCount, errors: errorCount };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return { error: msg };
  }
}
