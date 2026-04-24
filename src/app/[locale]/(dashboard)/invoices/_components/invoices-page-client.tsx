"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Modal } from "@/components/ui/modal";
import { StatCard } from "@/components/ui/stat-card";
import { formatDzd } from "@/lib/payroll/algerian";
import { Plus, Search, Check, Download } from "lucide-react";
import { createInvoice, updateInvoiceStatus } from "@/lib/actions/invoices";
import type { InvoiceRow, InvoiceStats } from "@/lib/queries/invoices";
import { useRouter } from "next/navigation";

const statusVariant: Record<string, "warning" | "info" | "success" | "muted"> = {
  PENDING: "warning",
  APPROVED: "info",
  PAID: "success",
  CANCELLED: "muted",
};

type Props = {
  invoices: InvoiceRow[];
  stats: InvoiceStats;
  total: number;
};

export function InvoicesPageClient({ invoices, stats }: Props) {
  const t = useTranslations("invoicesPage");
  const [addOpen, setAddOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleStatusChange = (id: string, status: "APPROVED" | "PAID") => {
    startTransition(async () => {
      await updateInvoiceStatus(id, status);
      router.refresh();
    });
  };

  const filtered = invoices.filter((inv) => {
    const matchSearch =
      !search ||
      inv.supplier.toLowerCase().includes(search.toLowerCase()) ||
      inv.reference.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !filterStatus || inv.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const columns: Column<InvoiceRow & { [key: string]: unknown }>[] = [
    {
      key: "reference",
      header: t("columns.reference"),
      render: (row) => <span className="font-mono font-bold text-gray-900">{row.reference}</span>,
    },
    { key: "supplier", header: t("columns.supplier") },
    {
      key: "category",
      header: t("columns.category"),
      render: (row) => <Badge variant="muted">{row.category}</Badge>,
    },
    {
      key: "amount",
      header: t("columns.amount"),
      render: (row) => <span className="font-medium text-gray-900">{formatDzd(row.amount)}</span>,
    },
    { key: "issuedOn", header: t("columns.issuedOn") },
    { key: "dueDate", header: t("columns.dueDate") },
    {
      key: "status",
      header: t("columns.status"),
      render: (row) => (
        <Badge variant={statusVariant[row.status] ?? "muted"}>
          {t(`statuses.${row.status.toLowerCase() as "pending" | "approved" | "paid"}`)}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "",
      render: (row) =>
        row.status === "PENDING" ? (
          <div className="flex gap-1">
            <Button variant="ghost" size="sm" disabled={isPending} onClick={() => handleStatusChange(row.id, "APPROVED")}>
              <Check className="h-4 w-4 text-emerald-600" />
            </Button>
            <Button variant="ghost" size="sm" disabled={isPending} onClick={() => handleStatusChange(row.id, "PAID")}>
              <span className="text-xs font-medium text-blue-600">Pay</span>
            </Button>
          </div>
        ) : row.status === "APPROVED" ? (
          <Button variant="ghost" size="sm" disabled={isPending} onClick={() => handleStatusChange(row.id, "PAID")}>
            <span className="text-xs font-medium text-blue-600">Pay</span>
          </Button>
        ) : null,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title={t("title")}
        subtitle={t("subtitle")}
        action={
          <div className="flex items-center gap-2">
            <a href="/api/export/invoices" download>
              <Button variant="secondary" size="sm">
                <Download className="h-4 w-4" />
                CSV
              </Button>
            </a>
            <Button onClick={() => setAddOpen(true)}>
              <Plus className="h-4 w-4" />
              {t("addInvoice")}
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard label={t("stats.total")} value={String(stats.total)} accent="blue" />
        <StatCard label={t("stats.pending")} value={String(stats.pending)} accent="amber" />
        <StatCard label={t("stats.pendingAmount")} value={formatDzd(stats.pendingAmount)} accent="red" />
        <StatCard label={t("stats.paidAmount")} value={formatDzd(stats.paidAmount)} accent="emerald" />
      </div>

      <Card>
        <div className="flex flex-wrap gap-3 mb-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              placeholder={t("searchInvoices")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-md bg-gray-100 py-2.5 pe-4 ps-10 text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <Select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            options={[
              { value: "", label: t("allStatuses") },
              { value: "PENDING", label: t("statuses.pending") },
              { value: "APPROVED", label: t("statuses.approved") },
              { value: "PAID", label: t("statuses.paid") },
            ]}
            className="min-w-[150px]"
          />
        </div>
        <DataTable columns={columns} data={filtered as (InvoiceRow & { [key: string]: unknown })[]} />
      </Card>

      <AddInvoiceModal open={addOpen} onClose={() => setAddOpen(false)} />
    </div>
  );
}

function AddInvoiceModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useTranslations("invoicesPage");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await createInvoice(null, fd);
      if (result?.error) {
        setError(result.error);
      } else if (result?.fieldErrors) {
        setError(Object.values(result.fieldErrors).join(", "));
      } else {
        setError(null);
        onClose();
        router.refresh();
      }
    });
  };

  return (
    <Modal open={open} onClose={onClose} title={t("addInvoiceTitle")}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <p className="text-sm text-red-600">{error}</p>}
        <Input label={t("formReference")} name="reference" required />
        <Input label={t("formSupplier")} name="supplier" required />
        <div className="grid grid-cols-2 gap-3">
          <Select
            label={t("columns.category")}
            name="category"
            options={[
              { value: "Utilities", label: "Utilities" },
              { value: "Maintenance", label: "Maintenance" },
              { value: "Office Equipment", label: "Office Equipment" },
              { value: "Telecommunications", label: "Telecommunications" },
              { value: "Security", label: "Security" },
              { value: "Other", label: "Other" },
            ]}
          />
          <Input label={t("columns.amount")} name="amount" type="number" step="0.01" required />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input label={t("columns.issuedOn")} name="issuedOn" type="date" required />
          <Input label={t("columns.dueDate")} name="dueDate" type="date" required />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" type="button" onClick={onClose}>{t("cancel")}</Button>
          <Button type="submit" disabled={isPending}>{isPending ? "..." : t("addInvoiceBtn")}</Button>
        </div>
      </form>
    </Modal>
  );
}
