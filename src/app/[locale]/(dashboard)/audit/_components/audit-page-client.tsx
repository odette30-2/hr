"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Select } from "@/components/ui/select";
import { StatCard } from "@/components/ui/stat-card";
import { Search, AlertCircle } from "lucide-react";
import type { AuditLogRow } from "@/lib/queries/audit";

const actionVariant: Record<string, "success" | "info" | "warning" | "danger" | "default" | "muted"> = {
  CREATE: "success",
  APPROVE: "info",
  GENERATE: "default",
  UPDATE: "warning",
  IMPORT: "info",
  VALIDATE: "success",
  DELETE: "danger",
  REJECT: "danger",
  LOGIN: "muted",
  LOGOUT: "muted",
  EXPORT: "info",
  FINALIZE: "success",
};

interface Props {
  logs: AuditLogRow[];
  dbConnected: boolean;
}

export function AuditPageClient({ logs, dbConnected }: Props) {
  const t = useTranslations("auditPage");
  const tc = useTranslations("common");

  const [search, setSearch] = useState("");
  const [filterAction, setFilterAction] = useState("");
  const [filterResource, setFilterResource] = useState("");

  const filtered = logs.filter((row) => {
    const matchSearch = !search || row.actor.toLowerCase().includes(search.toLowerCase()) || (row.details?.toLowerCase().includes(search.toLowerCase()) ?? false);
    const matchAction = !filterAction || row.action === filterAction;
    const matchResource = !filterResource || row.resource === filterResource;
    return matchSearch && matchAction && matchResource;
  });

  const actions = [...new Set(logs.map((l) => l.action))];
  const resources = [...new Set(logs.map((l) => l.resource))];
  const actors = [...new Set(logs.map((l) => l.actor))];

  const todayStr = new Date().toLocaleDateString("fr-DZ");
  const todayEvents = logs.filter((l) => l.timestamp.includes(todayStr.split("/")[0]));

  const actionOptions = [
    { value: "", label: t("allActions") },
    ...actions.map((a) => ({ value: a, label: a })),
  ];

  const resourceOptions = [
    { value: "", label: t("allResources") },
    ...resources.map((r) => ({ value: r, label: r })),
  ];

  const columns: Column<AuditLogRow>[] = [
    {
      key: "timestamp",
      header: t("columns.timestamp"),
      render: (row) => <span className="whitespace-nowrap text-xs text-slate-500">{row.timestamp}</span>,
    },
    {
      key: "actor",
      header: t("columns.actor"),
      render: (row) => <span className="font-medium">{row.actor}</span>,
    },
    {
      key: "action",
      header: t("columns.action"),
      render: (row) => <Badge variant={actionVariant[row.action] ?? "muted"}>{row.action}</Badge>,
    },
    {
      key: "resource",
      header: t("columns.resource"),
      render: (row) => (
        <span className="text-sm">
          {row.resource}
          {row.resourceId && <span className="ml-1 text-xs text-gray-400">{row.resourceId}</span>}
        </span>
      ),
    },
    {
      key: "details",
      header: t("columns.details"),
      render: (row) => <span className="text-sm text-gray-600">{row.details || "—"}</span>,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader title={t("title")} subtitle={t("subtitle")} />

      {!dbConnected && (
        <div className="flex items-start gap-3 rounded-lg bg-amber-50 p-4">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
          <p className="text-sm font-semibold text-amber-800">Base de données non connectée</p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard label={t("stats.totalEvents")} value={String(logs.length)} accent="blue" />
        <StatCard label={t("stats.todayEvents")} value={String(todayEvents.length)} accent="emerald" />
        <StatCard label={t("stats.actors")} value={String(actors.length)} accent="amber" />
        <StatCard label={t("stats.criticalActions")} value={String(logs.filter((r) => ["DELETE", "REJECT"].includes(r.action)).length)} accent="red" />
      </div>

      <Card>
        <div className="flex flex-wrap gap-3 mb-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              placeholder={t("searchAudit")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-md bg-gray-100 py-2.5 pe-4 ps-10 text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <Select value={filterAction} onChange={(e) => setFilterAction(e.target.value)} options={actionOptions} className="min-w-[150px]" />
          <Select value={filterResource} onChange={(e) => setFilterResource(e.target.value)} options={resourceOptions} className="min-w-[150px]" />
        </div>
        <DataTable columns={columns} data={filtered} />
      </Card>
    </div>
  );
}
