"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { DataTable, type Column } from "@/components/ui/data-table";
import { StatCard } from "@/components/ui/stat-card";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Link } from "@/i18n/navigation";
import { Plus, Calendar, Check, X, AlertCircle } from "lucide-react";
import type { LeaveRequestRow, LeaveTypeOption, EmployeeOption } from "@/lib/queries/leave";
import { createLeaveRequest, approveLeaveRequest, rejectLeaveRequest } from "@/lib/actions/leave";
import { useRouter } from "next/navigation";

const statusVariant: Record<string, "success" | "warning" | "danger" | "muted"> = {
  EN_ATTENTE: "warning",
  APPROUVE: "success",
  REJETE: "danger",
  ANNULE: "muted",
};

const statusLabel: Record<string, string> = {
  EN_ATTENTE: "Pending",
  APPROUVE: "Approved",
  REJETE: "Rejected",
  ANNULE: "Cancelled",
};

interface Props {
  requests: LeaveRequestRow[];
  leaveTypes: LeaveTypeOption[];
  employees: EmployeeOption[];
  dbConnected: boolean;
}

export function LeavePageClient({ requests, leaveTypes, employees, dbConnected }: Props) {
  const t = useTranslations("leavePage");
  const [modalOpen, setModalOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const pendingCount = requests.filter((r) => r.status === "EN_ATTENTE").length;
  const approvedCount = requests.filter((r) => r.status === "APPROUVE").length;
  const totalDays = requests.filter((r) => r.status === "APPROUVE").reduce((s, r) => s + r.days, 0);

  const handleApprove = (id: string) => {
    startTransition(async () => {
      await approveLeaveRequest(id);
      router.refresh();
    });
  };

  const handleReject = (id: string) => {
    startTransition(async () => {
      await rejectLeaveRequest(id);
      router.refresh();
    });
  };

  const columns: Column<LeaveRequestRow>[] = [
    {
      key: "employeeName",
      header: t("columns.employee"),
      render: (row) => (
        <div>
          <span className="font-medium text-gray-900">{row.employeeName}</span>
          <span className="ml-2 text-xs text-gray-400">{row.employeeMatricule}</span>
        </div>
      ),
    },
    {
      key: "leaveType",
      header: t("columns.type"),
      render: (row) => <Badge variant="default">{row.leaveType}</Badge>,
    },
    { key: "startDate", header: t("columns.startDate") },
    { key: "endDate", header: t("columns.endDate") },
    {
      key: "days",
      header: t("columns.days"),
      render: (row) => <span className="font-bold">{row.days}</span>,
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
    {
      key: "actions",
      header: t("columns.actions"),
      render: (row) =>
        row.status === "EN_ATTENTE" ? (
          <div className="flex gap-1">
            <Button variant="ghost" size="sm" onClick={() => handleApprove(row.id)} disabled={isPending}>
              <Check className="h-4 w-4 text-emerald-600" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => handleReject(row.id)} disabled={isPending}>
              <X className="h-4 w-4 text-red-500" />
            </Button>
          </div>
        ) : null,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title={t("title")}
        subtitle={t("subtitle")}
        action={
          <div className="flex gap-2">
            <Link href="/leave/calendar">
              <Button variant="secondary">
                <Calendar className="h-4 w-4" />
                {t("calendar")}
              </Button>
            </Link>
            <Button onClick={() => setModalOpen(true)}>
              <Plus className="h-4 w-4" />
              {t("newRequest")}
            </Button>
          </div>
        }
      />

      {!dbConnected && (
        <div className="flex items-start gap-3 rounded-lg bg-amber-50 p-4">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
          <p className="text-sm font-semibold text-amber-800">Base de données non connectée</p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label={t("stats.pending")} value={String(pendingCount)} accent="amber" />
        <StatCard label={t("stats.approved")} value={String(approvedCount)} accent="emerald" />
        <StatCard label={t("stats.totalDays")} value={String(totalDays)} accent="blue" />
      </div>

      <Card>
        <DataTable columns={columns} data={requests} />
      </Card>

      <NewLeaveModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        leaveTypes={leaveTypes}
        employees={employees}
      />
    </div>
  );
}

function NewLeaveModal({
  open,
  onClose,
  leaveTypes,
  employees,
}: {
  open: boolean;
  onClose: () => void;
  leaveTypes: LeaveTypeOption[];
  employees: EmployeeOption[];
}) {
  const t = useTranslations("leavePage");
  const tc = useTranslations("common");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleSubmit = (formData: FormData) => {
    startTransition(async () => {
      const result = await createLeaveRequest(null, formData);
      if (result?.error) {
        setError(result.error);
      } else {
        setError("");
        onClose();
        router.refresh();
      }
    });
  };

  return (
    <Modal open={open} onClose={onClose} title={t("newRequest")}>
      <form action={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">{error}</div>
        )}
        <Select
          name="employeeId"
          label="Employé"
          placeholder="— Sélectionner —"
          options={employees.map((e) => ({ value: e.id, label: `${e.fullName} (${e.matricule})` }))}
        />
        <Select
          name="leaveTypeId"
          label="Type de congé"
          placeholder="— Sélectionner —"
          options={leaveTypes.map((lt) => ({ value: lt.id, label: lt.name }))}
        />
        <div className="grid grid-cols-2 gap-3">
          <Input name="startDate" label="Date début" type="date" />
          <Input name="endDate" label="Date fin" type="date" />
        </div>
        <Input name="days" label="Nombre de jours" type="number" min={1} />
        <Input name="reason" label="Motif" placeholder="Optionnel" />
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" type="button" onClick={onClose}>{tc("cancel")}</Button>
          <Button type="submit" loading={isPending}>{tc("save")}</Button>
        </div>
      </form>
    </Modal>
  );
}
