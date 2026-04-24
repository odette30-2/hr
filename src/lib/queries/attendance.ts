/**
 * Attendance read queries — called only from Server Components or Server Actions.
 */
import { db } from "@/lib/db";
import type { AttendanceStatus } from "@/generated/prisma/client/client";

export type AttendanceRecord = {
  id: string;
  employeeId: string;
  date: string; // ISO date string YYYY-MM-DD
  status: AttendanceStatus;
  checkIn: string | null;
  checkOut: string | null;
  hoursWorked: number | null;
  note: string | null;
};

export type EmployeeAttendanceRow = {
  id: string;
  matricule: string;
  fullName: string;
};

export type MonthlyAttendanceData = {
  employees: EmployeeAttendanceRow[];
  records: Record<string, AttendanceStatus>; // key: "employeeId-YYYY-MM-DD"
  daysInMonth: number;
  year: number;
  month: number;
  dbConnected: boolean;
};

export type EmployeeSummary = {
  [key: string]: unknown;
  id: string;
  matricule: string;
  fullName: string;
  present: number;
  absent: number;
  late: number;
  totalHours: number;
};

export type AttendanceSummaryData = {
  presentToday: number;
  absentToday: number;
  lateToday: number;
  avgHours: number;
  employeeSummaries: EmployeeSummary[];
  dbConnected: boolean;
};

function parsePeriod(period: string): { year: number; month: number } {
  const [y, m] = period.split("-").map(Number);
  return { year: y, month: m };
}

function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export async function getMonthlyAttendance(
  period: string,
): Promise<MonthlyAttendanceData> {
  try {
    const { year, month } = parsePeriod(period);
    const days = daysInMonth(year, month);
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month - 1, days);

    const [employees, attendances] = await Promise.all([
      db.employee.findMany({
        select: { id: true, matricule: true, lastName: true, firstName: true },
        orderBy: { lastName: "asc" },
      }),
      db.attendance.findMany({
        where: {
          date: { gte: startDate, lte: endDate },
        },
        select: { employeeId: true, date: true, status: true },
      }),
    ]);

    const records: Record<string, AttendanceStatus> = {};
    for (const a of attendances) {
      const dateStr = a.date.toISOString().split("T")[0];
      records[`${a.employeeId}-${dateStr}`] = a.status;
    }

    return {
      employees: employees.map((e) => ({
        id: e.id,
        matricule: e.matricule,
        fullName: `${e.lastName} ${e.firstName}`,
      })),
      records,
      daysInMonth: days,
      year,
      month,
      dbConnected: true,
    };
  } catch {
    const { year, month } = parsePeriod(period);
    return {
      employees: [],
      records: {},
      daysInMonth: daysInMonth(year, month),
      year,
      month,
      dbConnected: false,
    };
  }
}

export async function getAttendanceSummary(
  period: string,
): Promise<AttendanceSummaryData> {
  try {
    const { year, month } = parsePeriod(period);
    const days = daysInMonth(year, month);
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month - 1, days);

    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const todayEnd = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

    const [employees, attendances, todayRecords] = await Promise.all([
      db.employee.findMany({
        select: { id: true, matricule: true, lastName: true, firstName: true },
        orderBy: { lastName: "asc" },
      }),
      db.attendance.findMany({
        where: { date: { gte: startDate, lte: endDate } },
        select: {
          employeeId: true,
          status: true,
          hoursWorked: true,
        },
      }),
      db.attendance.findMany({
        where: { date: { gte: todayStart, lt: todayEnd } },
        select: { status: true },
      }),
    ]);

    const presentToday = todayRecords.filter((r) => r.status === "PRESENT").length;
    const absentToday = todayRecords.filter((r) => r.status === "ABSENT").length;
    const lateToday = todayRecords.filter((r) => r.status === "RETARD").length;

    const empMap = new Map<
      string,
      { present: number; absent: number; late: number; totalHours: number }
    >();

    for (const e of employees) {
      empMap.set(e.id, { present: 0, absent: 0, late: 0, totalHours: 0 });
    }

    let totalHoursAll = 0;
    let countWithHours = 0;

    for (const a of attendances) {
      const stats = empMap.get(a.employeeId);
      if (!stats) continue;

      if (a.status === "PRESENT") stats.present++;
      else if (a.status === "ABSENT") stats.absent++;
      else if (a.status === "RETARD") stats.late++;

      if (a.hoursWorked) {
        stats.totalHours += a.hoursWorked;
        totalHoursAll += a.hoursWorked;
        countWithHours++;
      }
    }

    const avgHours = countWithHours > 0 ? totalHoursAll / countWithHours : 0;

    const employeeSummaries: EmployeeSummary[] = employees.map((e) => {
      const stats = empMap.get(e.id)!;
      return {
        id: e.id,
        matricule: e.matricule,
        fullName: `${e.lastName} ${e.firstName}`,
        present: stats.present,
        absent: stats.absent,
        late: stats.late,
        totalHours: Math.round(stats.totalHours * 10) / 10,
      };
    });

    return {
      presentToday,
      absentToday,
      lateToday,
      avgHours: Math.round(avgHours * 10) / 10,
      employeeSummaries,
      dbConnected: true,
    };
  } catch {
    return {
      presentToday: 0,
      absentToday: 0,
      lateToday: 0,
      avgHours: 0,
      employeeSummaries: [],
      dbConnected: false,
    };
  }
}
