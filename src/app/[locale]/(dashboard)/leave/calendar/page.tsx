import { db } from "@/lib/db";
import { LeaveCalendarClient } from "./_components/leave-calendar-client";

export default async function LeaveCalendarPage() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth(); // 0-indexed

  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  const leaveRequests = await db.leaveRequest.findMany({
    where: {
      status: "APPROUVE",
      startDate: { lte: lastDay },
      endDate: { gte: firstDay },
    },
    include: {
      employee: { select: { firstName: true, lastName: true } },
      leaveType: { select: { name: true, color: true } },
    },
    orderBy: { startDate: "asc" },
  });

  const events = leaveRequests.map((lr) => ({
    employee: `${lr.employee.lastName.charAt(0)}. ${lr.employee.firstName}`,
    type: lr.leaveType.name,
    startDay: Math.max(lr.startDate.getDate(), lr.startDate < firstDay ? 1 : lr.startDate.getDate()),
    endDay: Math.min(lr.endDate.getDate(), lr.endDate > lastDay ? lastDay.getDate() : lr.endDate.getDate()),
    color: lr.leaveType.color || "bg-blue-500",
  }));

  return (
    <LeaveCalendarClient
      events={events}
      year={year}
      month={month}
      daysInMonth={lastDay.getDate()}
      firstDayOfWeek={firstDay.getDay()}
    />
  );
}
