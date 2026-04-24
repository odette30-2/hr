import { db } from "@/lib/db";

export type LeaveRequestRow = {
  id: string;
  employeeName: string;
  employeeMatricule: string;
  leaveType: string;
  leaveTypeCode: string;
  startDate: string;
  endDate: string;
  days: number;
  reason: string | null;
  status: string;
  createdAt: string;
};

export type LeaveTypeOption = {
  id: string;
  code: string;
  name: string;
  maxDaysPerYear: number | null;
  color: string | null;
};

export type EmployeeOption = {
  id: string;
  matricule: string;
  fullName: string;
};

export async function getLeaveRequests(): Promise<{
  data: LeaveRequestRow[];
  dbConnected: boolean;
}> {
  try {
    const rows = await db.leaveRequest.findMany({
      include: {
        employee: { select: { firstName: true, lastName: true, matricule: true } },
        leaveType: { select: { name: true, code: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return {
      dbConnected: true,
      data: rows.map((r) => ({
        id: r.id,
        employeeName: `${r.employee.lastName} ${r.employee.firstName}`,
        employeeMatricule: r.employee.matricule,
        leaveType: r.leaveType.name,
        leaveTypeCode: r.leaveType.code,
        startDate: r.startDate.toISOString().split("T")[0],
        endDate: r.endDate.toISOString().split("T")[0],
        days: r.days,
        reason: r.reason,
        status: r.status,
        createdAt: r.createdAt.toISOString(),
      })),
    };
  } catch {
    return { dbConnected: false, data: [] };
  }
}

export async function getLeaveTypes(): Promise<LeaveTypeOption[]> {
  try {
    return await db.leaveType.findMany({
      select: { id: true, code: true, name: true, maxDaysPerYear: true, color: true },
      orderBy: { name: "asc" },
    });
  } catch {
    return [];
  }
}

export async function getActiveEmployees(): Promise<EmployeeOption[]> {
  try {
    const employees = await db.employee.findMany({
      where: { status: { in: ["ACTIF", "EN_CONGE"] } },
      select: { id: true, matricule: true, firstName: true, lastName: true },
      orderBy: { lastName: "asc" },
    });
    return employees.map((e) => ({
      id: e.id,
      matricule: e.matricule,
      fullName: `${e.lastName} ${e.firstName}`,
    }));
  } catch {
    return [];
  }
}
