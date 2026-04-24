"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/ui/stat-card";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { Search, Pencil, Trophy, Zap } from "lucide-react";
import type { PerformanceRow } from "@/lib/queries/performance";
import type { EmployeeOption } from "@/lib/queries/leave";
import { upsertPerformanceRating, initializePerformanceRatings } from "@/lib/actions/performance";
import { useRouter } from "next/navigation";

interface Props {
  ratings: PerformanceRow[];
  employees: EmployeeOption[];
  currentPeriod: string;
  dbConnected: boolean;
}

export function PerformancePageClient({ ratings, employees, currentPeriod, dbConnected }: Props) {
  const t = useTranslations("performancePage");
  const [search, setSearch] = useState("");
  const [filterDept, setFilterDept] = useState("");
  const [editOpen, setEditOpen] = useState(false);
  const [editRow, setEditRow] = useState<PerformanceRow | null>(null);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const departments = [...new Set(ratings.map((r) => r.department))];

  const filtered = ratings
    .filter((r) => {
      const matchSearch = !search || r.employeeName.toLowerCase().includes(search.toLowerCase());
      const matchDept = !filterDept || r.department === filterDept;
      return matchSearch && matchDept;
    })
    .map((r, idx) => ({ ...r, rank: idx + 1 }));

  const topThree = ratings.slice(0, 3);

  const avgScore = ratings.length > 0
    ? Math.round(ratings.reduce((s, r) => s + r.finalScore, 0) / ratings.length)
    : 0;

  const handleEdit = (formData: FormData) => {
    startTransition(async () => {
      const result = await upsertPerformanceRating(null, formData);
      if (result?.error) {
        setError(result.error);
      } else {
        setError("");
        setEditOpen(false);
        router.refresh();
      }
    });
  };

  const handleInitialize = () => {
    startTransition(async () => {
      await initializePerformanceRatings(currentPeriod);
      router.refresh();
    });
  };

  const columns: Column<PerformanceRow & { rank?: number }>[] = [
    {
      key: "rank",
      header: t("columns.rank"),
      render: (row) => (
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-gray-100 text-xs font-bold text-gray-700">
          {(row as PerformanceRow & { rank: number }).rank}
        </span>
      ),
    },
    {
      key: "employeeName",
      header: t("columns.employee"),
      render: (row) => (
        <div>
          <span className="font-medium text-gray-900">{row.employeeName}</span>
          {(row as PerformanceRow & { rank: number }).rank <= 3 && <Trophy className="ml-1 inline h-3.5 w-3.5 text-amber-400" />}
        </div>
      ),
    },
    {
      key: "department",
      header: t("columns.department"),
      render: (row) => <Badge variant="muted">{row.department}</Badge>,
    },
    {
      key: "objective",
      header: t("columns.objective"),
      render: (row) => <span className="font-medium">{row.objective}%</span>,
    },
    {
      key: "behavior",
      header: t("columns.behavior"),
      render: (row) => <span className="font-medium">{row.behavior}%</span>,
    },
    {
      key: "attendance",
      header: t("columns.attendance"),
      render: (row) => <span className="font-medium">{row.attendance}%</span>,
    },
    {
      key: "finalScore",
      header: t("columns.finalScore"),
      render: (row) => (
        <Badge variant={row.finalScore >= 90 ? "success" : row.finalScore >= 80 ? "info" : "warning"}>
          {row.finalScore}/100
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "",
      render: (row) => (
        <Button variant="ghost" size="sm" onClick={() => { setEditRow(row); setEditOpen(true); }}>
          <Pencil className="h-3.5 w-3.5" />
        </Button>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title={t("title")}
        subtitle={t("subtitle")}
        action={
          ratings.length === 0 ? (
            <Button onClick={handleInitialize} loading={isPending}>
              <Zap className="h-4 w-4" />
              Initialiser les évaluations
            </Button>
          ) : undefined
        }
      />

      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard label={t("stats.evaluated")} value={String(ratings.length)} accent="blue" />
        <StatCard label={t("stats.avgScore")} value={`${avgScore}/100`} accent="emerald" />
        <StatCard label={t("stats.topThreshold")} value="90+" accent="amber" />
        <StatCard label={t("stats.monthlyTop")} value={topThree[0]?.employeeName ?? "-"} accent="red" />
      </div>

      {topThree.length > 0 && (
        <Card>
          <CardHeader title={t("topPerformersTitle")} description={t("topPerformersDesc")} />
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {topThree.map((employee, idx) => (
              <div key={employee.id} className={["rounded-lg p-4", idx === 0 ? "bg-amber-50 ring-1 ring-amber-200" : "bg-gray-100"].join(" ")}>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">#{idx + 1}</p>
                <p className="mt-1 text-sm font-bold text-gray-900">{employee.employeeName}</p>
                <p className="text-xs text-gray-500">{employee.department}</p>
                <p className={["mt-3 text-2xl font-extrabold", idx === 0 ? "text-amber-600" : "text-blue-600"].join(" ")}>
                  {employee.finalScore}/100
                </p>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card>
        <CardHeader title={t("tableTitle")} description={t("tableDesc")} />
        <div className="mt-4 flex flex-wrap gap-3 mb-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input type="search" placeholder={t("searchPerformance")} value={search} onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-md bg-gray-100 py-2.5 pe-4 ps-10 text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <Select
            value={filterDept}
            onChange={(e) => setFilterDept(e.target.value)}
            options={[{ value: "", label: t("allDepartments") }, ...departments.map((d) => ({ value: d, label: d }))]}
            className="min-w-[150px]"
          />
        </div>
        <DataTable columns={columns} data={filtered} />
      </Card>

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title={editRow ? `${t("editScores")} — ${editRow.employeeName}` : t("editScores")}
      >
        {editRow && (
          <form action={handleEdit} className="space-y-4">
            {error && <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">{error}</div>}
            <input type="hidden" name="employeeId" value={editRow.employeeId} />
            <input type="hidden" name="period" value={currentPeriod} />
            <p className="text-xs text-gray-500">{t("editScoresDesc")}</p>
            <Input name="objective" label={t("columns.objective")} defaultValue={String(editRow.objective)} type="number" />
            <Input name="behavior" label={t("columns.behavior")} defaultValue={String(editRow.behavior)} type="number" />
            <Input name="attendance" label={t("columns.attendance")} defaultValue={String(editRow.attendance)} type="number" />
            <p className="text-xs text-gray-500">{t("weightNote")}</p>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" type="button" onClick={() => setEditOpen(false)}>{t("cancel")}</Button>
              <Button type="submit" loading={isPending}>{t("saveScores")}</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
