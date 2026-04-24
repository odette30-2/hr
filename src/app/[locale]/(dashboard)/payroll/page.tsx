import { getTranslations } from "next-intl/server";
import { getPayrollRuns } from "@/lib/queries/payroll";
import { PayrollPageClient } from "./_components/payroll-page-client";

export default async function PayrollPage() {
  const t = await getTranslations("payrollPage");
  const { data: runs, dbConnected } = await getPayrollRuns();

  return <PayrollPageClient runs={runs} dbConnected={dbConnected} />;
}
