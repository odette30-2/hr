"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { StatCard } from "@/components/ui/stat-card";
import { FilePlus, Search, FileDown } from "lucide-react";
import type { DocumentRow } from "@/lib/queries/documents";
import type { EmployeeOption } from "@/lib/queries/leave";
import { generateDocument } from "@/lib/actions/documents";
import { useRouter } from "next/navigation";

const typeVariant: Record<string, "default" | "info" | "success" | "warning"> = {
  ATTESTATION_TRAVAIL: "default",
  FICHE_DE_PAIE: "info",
  DECISION_CONGE: "success",
  ORDRE_DE_MISSION: "warning",
  CERTIFICAT_CESSATION: "info",
  CERTIFICAT_SCOLARITE: "default",
  AUTRE: "default",
};

const typeLabels: Record<string, string> = {
  ATTESTATION_TRAVAIL: "Attestation de travail",
  FICHE_DE_PAIE: "Fiche de paie",
  DECISION_CONGE: "Décision de congé",
  ORDRE_DE_MISSION: "Ordre de mission",
  CERTIFICAT_SCOLARITE: "Certificat de scolarité",
  CERTIFICAT_CESSATION: "Certificat de cessation",
  AUTRE: "Autre",
};

interface Props {
  docs: DocumentRow[];
  employees: EmployeeOption[];
  dbConnected: boolean;
}

export function DocumentsPageClient({ docs, employees, dbConnected }: Props) {
  const t = useTranslations("documentsPage");
  const [generateOpen, setGenerateOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const filteredDocs = docs.filter((d) => {
    const matchSearch = !search || d.title.toLowerCase().includes(search.toLowerCase()) || d.employeeName.toLowerCase().includes(search.toLowerCase());
    const matchType = !filterType || d.type === filterType;
    return matchSearch && matchType;
  });

  const handleGenerate = (formData: FormData) => {
    startTransition(async () => {
      const result = await generateDocument(null, formData);
      if (result?.error) {
        setError(result.error);
      } else {
        setError("");
        setGenerateOpen(false);
        router.refresh();
      }
    });
  };

  const typeOptions = [
    { value: "", label: t("allTypes") },
    ...Object.entries(typeLabels).map(([value, label]) => ({ value, label })),
  ];

  const columns: Column<DocumentRow>[] = [
    {
      key: "title",
      header: t("columns.title"),
      render: (row) => <span className="font-medium text-slate-900">{row.title}</span>,
    },
    {
      key: "type",
      header: t("columns.type"),
      render: (row) => <Badge variant={typeVariant[row.type] ?? "muted"}>{typeLabels[row.type] || row.type}</Badge>,
    },
    {
      key: "employeeName",
      header: t("columns.employee"),
      render: (row) => (
        <span>{row.employeeName} <span className="text-xs text-gray-400">{row.employeeMatricule}</span></span>
      ),
    },
    { key: "reference", header: t("columns.reference") },
    { key: "generatedAt", header: t("columns.generatedAt") },
    { key: "generatedByName", header: t("columns.generatedBy") },
    {
      key: "id" as keyof DocumentRow,
      header: "PDF",
      render: (row) => (
        <a
          href={`/api/documents/${row.id}/pdf`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800"
        >
          <FileDown className="h-3.5 w-3.5" />
          PDF
        </a>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title={t("title")}
        subtitle={t("subtitle")}
        action={
          <Button onClick={() => setGenerateOpen(true)}>
            <FilePlus className="h-4 w-4" />
            {t("generate")}
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label={t("stats.total")} value={String(docs.length)} accent="blue" />
        <StatCard label={t("stats.thisMonth")} value={String(docs.filter((d) => {
          const now = new Date();
          const docDate = new Date(d.generatedAt);
          return docDate.getMonth() === now.getMonth() && docDate.getFullYear() === now.getFullYear();
        }).length)} accent="emerald" />
        <StatCard label={t("stats.types")} value={String(new Set(docs.map((d) => d.type)).size)} accent="amber" />
      </div>

      <Card>
        <div className="flex flex-wrap gap-3 mb-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              placeholder={t("searchDocs")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-md bg-gray-100 py-2.5 pe-4 ps-10 text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <Select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            options={typeOptions}
            className="min-w-[200px]"
          />
        </div>
        <DataTable columns={columns} data={filteredDocs} />
      </Card>

      <Modal open={generateOpen} onClose={() => setGenerateOpen(false)} title={t("generateTitle")}>
        <form action={handleGenerate} className="space-y-4">
          {error && <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">{error}</div>}
          <Select
            name="employeeId"
            label={t("employeeName")}
            placeholder="— Sélectionner un employé —"
            options={employees.map((e) => ({ value: e.id, label: `${e.fullName} (${e.matricule})` }))}
          />
          <Select
            name="type"
            label={t("documentType")}
            options={Object.entries(typeLabels).filter(([k]) => k !== "").map(([value, label]) => ({ value, label }))}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" type="button" onClick={() => setGenerateOpen(false)}>{t("cancel")}</Button>
            <Button type="submit" loading={isPending}>{t("generateBtn")}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
