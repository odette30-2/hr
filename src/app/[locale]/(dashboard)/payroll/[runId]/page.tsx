import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { Link } from "@/i18n/navigation";
import { ArrowLeft, FileDown } from "lucide-react";
import { notFound } from "next/navigation";
import { getPayrollRunDetail } from "@/lib/queries/payroll";
import { formatDzd } from "@/lib/payroll/algerian";
import { PayrollRunActions } from "./_components/payroll-run-actions";

const statusVariant: Record<string, "warning" | "info" | "success"> = {
  BROUILLON: "warning",
  VALIDE: "info",
  FINALISE: "success",
  PAYE: "success",
};

const statusLabel: Record<string, string> = {
  BROUILLON: "Draft",
  VALIDE: "Validated",
  FINALISE: "Finalized",
  PAYE: "Paid",
};

export default async function PayrollRunDetailPage({
  params,
}: {
  params: Promise<{ runId: string }>;
}) {
  const { runId } = await params;
  const t = await getTranslations("payrollPage");
  const { run, slips, dbConnected } = await getPayrollRunDetail(runId);

  if (!dbConnected || !run) notFound();

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/payroll">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <PageHeader
          title={`${t("runDetail")} — ${run.periodLabel}`}
          subtitle={t("runDetailSubtitle")}
          action={
            <div className="flex items-center gap-2">
              <Badge variant={statusVariant[run.status] ?? "muted"}>
                {statusLabel[run.status] ?? run.status}
              </Badge>
              <PayrollRunActions runId={run.id} status={run.status} />
            </div>
          }
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard label="Employés" value={String(run.employeeCount)} accent="blue" />
        <StatCard label="Brut total" value={formatDzd(run.totalGross)} accent="amber" />
        <StatCard label="Net total" value={formatDzd(run.totalNet)} accent="emerald" />
        <StatCard label="Statut" value={statusLabel[run.status] ?? run.status} accent="red" />
      </div>

      <Card>
        <CardHeader title="Fiches de paie" description={`${slips.length} employés dans ce run`} />
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                <th className="px-3 py-2">{t("runTable.employee")}</th>
                <th className="px-3 py-2">{t("runTable.gradeEchelon")}</th>
                <th className="px-3 py-2 text-right">{t("runTable.baseSalary")}</th>
                <th className="px-3 py-2 text-right">{t("runTable.grossSalary")}</th>
                <th className="px-3 py-2 text-right">{t("runTable.cnas")}</th>
                <th className="px-3 py-2 text-right">{t("runTable.irg")}</th>
                <th className="px-3 py-2 text-right">{t("runTable.netSalary")}</th>
                <th className="px-3 py-2 text-center">PDF</th>
              </tr>
            </thead>
            <tbody>
              {slips.map((slip) => (
                <tr key={slip.id} className="border-b last:border-0">
                  <td className="px-3 py-2.5">
                    <span className="font-medium text-gray-900">{slip.employeeName}</span>
                    <span className="ml-2 text-xs text-gray-400">{slip.employeeMatricule}</span>
                  </td>
                  <td className="px-3 py-2.5">
                    <Badge variant="muted">{slip.gradeCode}{slip.echelon ? ` / É${slip.echelon}` : ""}</Badge>
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono">{formatDzd(slip.baseSalary)}</td>
                  <td className="px-3 py-2.5 text-right font-mono">{formatDzd(slip.grossSalary)}</td>
                  <td className="px-3 py-2.5 text-right font-mono text-red-600">{formatDzd(slip.cnas)}</td>
                  <td className="px-3 py-2.5 text-right font-mono text-red-600">{formatDzd(slip.irg)}</td>
                  <td className="px-3 py-2.5 text-right font-mono font-bold text-emerald-700">{formatDzd(slip.netSalary)}</td>
                  <td className="px-3 py-2.5 text-center">
                    <a
                      href={`/api/payroll/${run.id}/${slip.id}/pdf`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800"
                    >
                      <FileDown className="h-3.5 w-3.5" />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
