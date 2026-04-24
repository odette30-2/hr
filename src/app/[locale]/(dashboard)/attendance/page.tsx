import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { getMonthlyAttendance, getAttendanceSummary } from "@/lib/queries/attendance";
import { PeriodPicker } from "./_components/period-picker";
import { MonthlyGrid } from "./_components/monthly-grid";
import { SummaryView } from "./_components/summary-view";
import { AttendancePageTabs } from "./_components/attendance-page-tabs";

function currentPeriod() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export default async function AttendancePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const t = await getTranslations("attendancePage");
  const params = await searchParams;
  const period = (typeof params.period === "string" ? params.period : null) || currentPeriod();
  const tab = typeof params.tab === "string" ? params.tab : "grid";

  const [gridData, summaryData] = await Promise.all([
    getMonthlyAttendance(period),
    getAttendanceSummary(period),
  ]);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title={t("title")}
        subtitle={t("subtitle")}
        action={
          <a href={`/api/export/attendance?date=${period}-01`} download>
            <Button variant="secondary" size="sm">
              <Download className="h-4 w-4" />
              CSV
            </Button>
          </a>
        }
      />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <AttendancePageTabs activeTab={tab} />
        <PeriodPicker year={gridData.year} month={gridData.month} />
      </div>

      {tab === "grid" ? (
        <Card>
          <CardHeader
            title={t("monthlyGrid")}
          />
          <div className="mt-4">
            <MonthlyGrid
              employees={gridData.employees}
              records={gridData.records}
              daysInMonth={gridData.daysInMonth}
              year={gridData.year}
              month={gridData.month}
            />
          </div>
        </Card>
      ) : (
        <SummaryView data={summaryData} />
      )}
    </div>
  );
}
