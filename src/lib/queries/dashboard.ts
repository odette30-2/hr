import { db } from "@/lib/db";

export type DashboardStats = {
  totalEmployees: number;
  presentToday: number;
  pendingLeaves: number;
  payrollStatus: string;
  recentActivity: Array<{
    id: string;
    action: string;
    details: string;
    createdAt: string;
    actorName: string;
  }>;
  weeklyAttendance: number[];
  weekLabels: string[];
  monthlyHires: number[];
  monthLabels: string[];
  dbConnected: boolean;
};

export async function getDashboardStats(): Promise<DashboardStats> {
  try {
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const todayEnd = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

    const [
      totalEmployees,
      presentToday,
      pendingLeaves,
      latestPayroll,
      recentLogs,
    ] = await Promise.all([
      db.employee.count({ where: { status: { in: ["ACTIF", "EN_CONGE"] } } }),
      db.attendance.count({
        where: {
          date: { gte: todayStart, lt: todayEnd },
          status: "PRESENT",
        },
      }),
      db.leaveRequest.count({ where: { status: "EN_ATTENTE" } }),
      db.payrollRun.findFirst({ orderBy: { createdAt: "desc" }, select: { status: true } }),
      db.auditLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
        select: {
          id: true,
          action: true,
          details: true,
          createdAt: true,
          actorName: true,
        },
      }),
    ]);

    // Weekly attendance (last 7 days)
    const dayNames = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];
    const weeklyAttendance: number[] = [];
    const weekLabels: string[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const start = new Date(d.getFullYear(), d.getMonth(), d.getDate());
      const end = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
      const count = await db.attendance.count({
        where: { date: { gte: start, lt: end }, status: "PRESENT" },
      });
      weeklyAttendance.push(count);
      weekLabels.push(dayNames[d.getDay()]);
    }

    // Monthly hires (last 6 months)
    const monthNames = ["Jan", "Fév", "Mar", "Avr", "Mai", "Jun", "Jul", "Aoû", "Sep", "Oct", "Nov", "Déc"];
    const monthlyHires: number[] = [];
    const monthLabels: string[] = [];
    for (let i = 5; i >= 0; i--) {
      const m = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const mEnd = new Date(today.getFullYear(), today.getMonth() - i + 1, 1);
      const count = await db.employee.count({
        where: { hireDate: { gte: m, lt: mEnd } },
      });
      monthlyHires.push(count);
      monthLabels.push(monthNames[m.getMonth()]);
    }

    const statusMap: Record<string, string> = {
      BROUILLON: "Draft",
      VALIDE: "Validated",
      FINALISE: "Finalized",
      PAYE: "Paid",
    };

    return {
      totalEmployees,
      presentToday,
      pendingLeaves,
      payrollStatus: latestPayroll
        ? statusMap[latestPayroll.status] || latestPayroll.status
        : "No runs",
      recentActivity: recentLogs.map((l) => ({
        id: l.id,
        action: l.action,
        details: l.details ?? "",
        createdAt: l.createdAt.toISOString(),
        actorName: l.actorName,
      })),
      weeklyAttendance,
      weekLabels,
      monthlyHires,
      monthLabels,
      dbConnected: true,
    };
  } catch {
    return {
      totalEmployees: 0,
      presentToday: 0,
      pendingLeaves: 0,
      payrollStatus: "N/A",
      recentActivity: [],
      weeklyAttendance: [0, 0, 0, 0, 0, 0, 0],
      weekLabels: ["", "", "", "", "", "", ""],
      monthlyHires: [0, 0, 0, 0, 0, 0],
      monthLabels: ["", "", "", "", "", ""],
      dbConnected: false,
    };
  }
}
