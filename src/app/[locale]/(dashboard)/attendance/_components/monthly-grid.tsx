"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import type { AttendanceStatus } from "@/generated/prisma/client/client";
import type { EmployeeAttendanceRow } from "@/lib/queries/attendance";
import { MarkAttendanceModal } from "./mark-attendance-modal";

interface MonthlyGridProps {
  employees: EmployeeAttendanceRow[];
  records: Record<string, AttendanceStatus>;
  daysInMonth: number;
  year: number;
  month: number;
}

const STATUS_COLORS: Record<AttendanceStatus, string> = {
  PRESENT: "bg-emerald-500",
  ABSENT: "bg-red-500",
  RETARD: "bg-amber-400",
  DEMI_JOURNEE: "bg-gray-300",
  EN_CONGE: "bg-blue-500",
  FERIE: "bg-gray-400",
  MISSION: "bg-sky-500",
};

const STATUS_LABELS: Record<AttendanceStatus, string> = {
  PRESENT: "P",
  ABSENT: "A",
  RETARD: "R",
  DEMI_JOURNEE: "½",
  EN_CONGE: "C",
  FERIE: "F",
  MISSION: "M",
};

export function MonthlyGrid({
  employees,
  records,
  daysInMonth,
  year,
  month,
}: MonthlyGridProps) {
  const t = useTranslations("attendancePage");
  const [modalState, setModalState] = useState<{
    open: boolean;
    employeeId: string;
    employeeName: string;
    date: string;
    currentStatus?: AttendanceStatus;
  }>({ open: false, employeeId: "", employeeName: "", date: "" });

  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  function handleCellClick(
    employee: EmployeeAttendanceRow,
    day: number,
    status?: AttendanceStatus,
  ) {
    const dateStr = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    setModalState({
      open: true,
      employeeId: employee.id,
      employeeName: employee.fullName,
      date: dateStr,
      currentStatus: status,
    });
  }

  if (employees.length === 0) {
    return (
      <p className="py-12 text-center text-sm text-gray-400">
        {t("noRecords")}
      </p>
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-gray-900">
              <th className="sticky left-0 z-10 bg-gray-900 px-3 py-2 text-start text-xs font-semibold uppercase tracking-wider text-white">
                {t("employee")}
              </th>
              {days.map((d) => {
                const dayDate = new Date(year, month - 1, d);
                const isWeekend = dayDate.getDay() === 5 || dayDate.getDay() === 6;
                return (
                  <th
                    key={d}
                    className={`px-1 py-2 text-center text-xs font-semibold text-white ${
                      isWeekend ? "bg-gray-700" : ""
                    }`}
                  >
                    {d}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {employees.map((emp) => (
              <tr key={emp.id} className="hover:bg-gray-50">
                <td className="sticky left-0 z-10 whitespace-nowrap bg-white px-3 py-2 text-sm font-medium text-gray-900 hover:bg-gray-50">
                  {emp.fullName}
                </td>
                {days.map((d) => {
                  const dateStr = `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
                  const key = `${emp.id}-${dateStr}`;
                  const status = records[key];
                  const dayDate = new Date(year, month - 1, d);
                  const isWeekend = dayDate.getDay() === 5 || dayDate.getDay() === 6;

                  return (
                    <td
                      key={d}
                      className={`px-1 py-2 text-center ${isWeekend ? "bg-gray-50" : ""}`}
                    >
                      <button
                        type="button"
                        onClick={() => handleCellClick(emp, d, status)}
                        className="inline-flex h-6 w-6 items-center justify-center rounded-full transition-transform hover:scale-125"
                        title={status ? t(`statuses.${status}`) : "—"}
                      >
                        {status ? (
                          <span
                            className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold text-white ${STATUS_COLORS[status]}`}
                          >
                            {STATUS_LABELS[status]}
                          </span>
                        ) : (
                          <span className="text-gray-300">·</span>
                        )}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap gap-3">
        {(Object.keys(STATUS_COLORS) as AttendanceStatus[]).map((s) => (
          <div key={s} className="flex items-center gap-1.5">
            <span
              className={`inline-flex h-4 w-4 items-center justify-center rounded-full text-[8px] font-bold text-white ${STATUS_COLORS[s]}`}
            >
              {STATUS_LABELS[s]}
            </span>
            <span className="text-xs text-gray-600">{t(`statuses.${s}`)}</span>
          </div>
        ))}
      </div>

      <MarkAttendanceModal
        open={modalState.open}
        onClose={() => setModalState((s) => ({ ...s, open: false }))}
        employeeId={modalState.employeeId}
        employeeName={modalState.employeeName}
        date={modalState.date}
        currentStatus={modalState.currentStatus}
      />
    </>
  );
}
