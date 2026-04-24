import { db } from "@/lib/db";

export type PerformanceRow = {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  period: string;
  objective: number;
  behavior: number;
  attendance: number;
  finalScore: number;
};

export async function getPerformanceRatings(period?: string): Promise<{
  data: PerformanceRow[];
  dbConnected: boolean;
}> {
  try {
    const targetPeriod = period || `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}`;

    const ratings = await db.performanceRating.findMany({
      where: { period: targetPeriod },
      include: {
        employee: {
          select: {
            firstName: true,
            lastName: true,
            organization: { select: { name: true } },
          },
        },
      },
      orderBy: { finalScore: "desc" },
    });

    return {
      dbConnected: true,
      data: ratings.map((r) => ({
        id: r.id,
        employeeId: r.employeeId,
        employeeName: `${r.employee.lastName} ${r.employee.firstName}`,
        department: r.employee.organization.name,
        period: r.period,
        objective: r.objective,
        behavior: r.behavior,
        attendance: r.attendance,
        finalScore: r.finalScore,
      })),
    };
  } catch {
    return { dbConnected: false, data: [] };
  }
}
