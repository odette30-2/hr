"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { DataTable, type Column } from "@/components/ui/data-table";
import { ArrowLeft } from "lucide-react";
import type { GradeWithEchelons } from "@/lib/queries/employees";

interface GradeRow {
  [key: string]: unknown;
  code: string;
  name: string;
  category: string;
  corps: string;
  echelonCount: number;
  minIndice: number;
  maxIndice: number;
}

const catVariant: Record<string, "danger" | "default" | "info" | "warning"> = {
  A: "danger",
  B: "default",
  C: "info",
  D: "warning",
};

interface Props {
  grades: GradeWithEchelons[];
}

export function SalaryGridClient({ grades }: Props) {
  const t = useTranslations("salaryGridPage");
  const [pointValue, setPointValue] = useState("45");

  const gradeRows: GradeRow[] = grades.map((g) => {
    const indices = g.echelons.map((e) => e.indice);
    return {
      code: g.code,
      name: g.name,
      category: g.category,
      corps: g.corps,
      echelonCount: g.echelons.length,
      minIndice: indices.length > 0 ? Math.min(...indices) : 0,
      maxIndice: indices.length > 0 ? Math.max(...indices) : 0,
    };
  });

  const columns: Column<GradeRow>[] = [
    {
      key: "code",
      header: t("columns.code"),
      render: (row) => <span className="font-mono font-bold text-gray-900">{row.code}</span>,
    },
    { key: "name", header: t("columns.name") },
    {
      key: "category",
      header: t("columns.category"),
      render: (row) => <Badge variant={catVariant[row.category] ?? "muted"}>{row.category}</Badge>,
    },
    { key: "corps", header: t("columns.corps") },
    { key: "echelonCount", header: t("columns.echelons") },
    {
      key: "minIndice",
      header: t("columns.indiceRange"),
      render: (row) => <span className="text-sm text-gray-700">{row.minIndice} — {row.maxIndice}</span>,
    },
    {
      key: "baseSalary",
      header: t("columns.salaryRange"),
      render: (row) => {
        const pv = parseInt(pointValue) || 45;
        return (
          <span className="text-sm font-medium text-blue-700">
            {(row.minIndice * pv).toLocaleString("fr")} — {(row.maxIndice * pv).toLocaleString("fr")} DA
          </span>
        );
      },
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/settings">
          <Button variant="ghost" size="sm"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <PageHeader title={t("title")} subtitle={t("subtitle")} />
      </div>

      <Card>
        <CardHeader title={t("pointValueTitle")} description={t("pointValueDesc")} />
        <div className="mt-4 flex items-end gap-4">
          <Input
            label={t("pointValueLabel")}
            value={pointValue}
            onChange={(e) => setPointValue(e.target.value)}
            type="number"
            className="max-w-[200px]"
          />
          <span className="pb-2.5 text-sm font-medium text-gray-500">DA / {t("perPoint")}</span>
        </div>
      </Card>

      <Card>
        <CardHeader title={t("gradeTable")} description={t("gradeTableDesc")} />
        <div className="mt-4">
          <DataTable columns={columns} data={gradeRows} />
        </div>
      </Card>
    </div>
  );
}
