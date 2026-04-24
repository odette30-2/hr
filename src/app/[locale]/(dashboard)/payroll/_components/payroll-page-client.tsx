"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { Link } from "@/i18n/navigation";
import { Plus, AlertCircle } from "lucide-react";
import { ALGERIAN_PAYROLL_RULES, formatDzd } from "@/lib/payroll/algerian";
import { createPayrollRun } from "@/lib/actions/payroll";
import { useRouter } from "next/navigation";
import type { PayrollRunRow } from "@/lib/queries/payroll";

const statusVariant: Record<string, "warning" | "info" | "success" | "default"> = {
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

interface Props {
  runs: PayrollRunRow[];
  dbConnected: boolean;
}

export function PayrollPageClient({ runs, dbConnected }: Props) {
  const t = useTranslations("payrollPage");
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleCreate = (formData: FormData) => {
    startTransition(async () => {
      const result = await createPayrollRun(null, formData);
      if (result?.error) {
        setError(result.error);
      } else {
        setError("");
        setModalOpen(false);
        router.refresh();
      }
    });
  };

  const columns: Column<PayrollRunRow>[] = [
    {
      key: "periodLabel",
      header: t("columns.period"),
      render: (row) => (
        <Link href={`/payroll/${row.id}`} className="font-medium text-blue-700 hover:underline">
          {row.periodLabel}
        </Link>
      ),
    },
    { key: "employeeCount", header: t("columns.employees") },
    {
      key: "totalGross",
      header: t("columns.grossTotal"),
      render: (row) => formatDzd(row.totalGross),
    },
    {
      key: "totalNet",
      header: t("columns.netTotal"),
      render: (row) => formatDzd(row.totalNet),
    },
    {
      key: "status",
      header: t("columns.status"),
      render: (row) => (
        <Badge variant={statusVariant[row.status] ?? "muted"}>
          {statusLabel[row.status] ?? row.status}
        </Badge>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title={t("title")}
        subtitle={t("subtitle")}
        action={
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" />
            {t("newRun")}
          </Button>
        }
      />

      {!dbConnected && (
        <div className="flex items-start gap-3 rounded-lg bg-amber-50 p-4">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
          <p className="text-sm font-semibold text-amber-800">Base de données non connectée</p>
        </div>
      )}

      <Card className="space-y-2 bg-blue-50">
        <p className="text-sm font-semibold text-blue-800">{t("algerianModel.title")}</p>
        <p className="text-sm text-blue-700">
          {t("algerianModel.description", { pointValue: ALGERIAN_PAYROLL_RULES.pointValueDzd })}
        </p>
      </Card>

      <Card>
        <DataTable columns={columns} data={runs} />
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={t("newRun")}>
        <form action={handleCreate} className="space-y-4">
          {error && <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">{error}</div>}
          <Input name="period" label="Période (YYYY-MM)" type="month" />
          <p className="text-xs text-gray-500">
            La paie sera calculée automatiquement pour tous les employés actifs.
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>Annuler</Button>
            <Button type="submit" loading={isPending}>Créer le run</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
