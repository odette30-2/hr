"use client";

import { useTranslations } from "next-intl";
import { StatCard } from "@/components/ui/stat-card";
import { DataTable, type Column } from "@/components/ui/data-table";
import type { AttendanceSummaryData, EmployeeSummary } from "@/lib/queries/attendance";

interface SummaryViewProps {
  data: AttendanceSummaryData;
}

export function SummaryView({ data }: SummaryViewProps) {
  const t = useTranslations("attendancePage");

  const columns: Column<EmployeeSummary>[] = [
    { key: "fullName", header: t("employee") },
    { key: "matricule", header: "Matricule" },
    { key: "present", header: t("daysPresent") },
    { key: "absent", header: t("daysAbsent") },
    { key: "late", header: t("daysLate") },
    {
      key: "totalHours",
      header: t("totalHours"),
      render: (row) => <span>{row.totalHours}h</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label={t("presentToday")}
          value={String(data.presentToday)}
          accent="emerald"
        />
        <StatCard
          label={t("absentToday")}
          value={String(data.absentToday)}
          accent="red"
        />
        <StatCard
          label={t("lateToday")}
          value={String(data.lateToday)}
          accent="amber"
        />
        <StatCard
          label={t("avgHours")}
          value={`${data.avgHours}h`}
          accent="blue"
        />
      </div>

      <DataTable
        columns={columns}
        data={data.employeeSummaries}
        emptyMessage={t("noRecords")}
      />
    </div>
  );
}
