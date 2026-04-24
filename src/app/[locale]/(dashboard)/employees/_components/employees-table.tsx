"use client";

import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Link } from "@/i18n/navigation";
import type { EmployeeRow } from "@/lib/queries/employees";

const statusVariant: Record<string, "success" | "warning" | "danger" | "muted"> = {
  actif: "success",
  enconge: "warning",
  detache: "muted",
  suspendu: "danger",
  retraite: "muted",
  decede: "muted",
};

export function EmployeesTable({ data }: { data: EmployeeRow[] }) {
  const t = useTranslations("employees");

  const columns: Column<EmployeeRow>[] = [
    { key: "matricule", header: t("columns.matricule") },
    {
      key: "fullName",
      header: t("columns.fullName"),
      render: (row) => (
        <Link
          href={`/employees/${row.matricule}`}
          className="font-medium text-blue-600 hover:underline"
        >
          {row.fullName}
        </Link>
      ),
    },
    { key: "grade", header: t("columns.grade") },
    { key: "department", header: t("columns.department") },
    {
      key: "status",
      header: t("columns.status"),
      render: (row) => (
        <Badge variant={statusVariant[row.status] ?? "muted"}>
          {row.status}
        </Badge>
      ),
    },
  ];

  return <DataTable columns={columns} data={data} />;
}
