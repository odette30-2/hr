"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Modal } from "@/components/ui/modal";
import { DataTable, type Column } from "@/components/ui/data-table";
import { ArrowLeft, Plus, ShieldCheck } from "lucide-react";
import type { UserRow } from "@/lib/queries/users";
import { createUser, toggleUserActive } from "@/lib/actions/users";
import { useRouter } from "next/navigation";

const ROLES = ["SUPER_ADMIN", "DRH", "GESTIONNAIRE", "VALIDATEUR", "LECTEUR"] as const;

const roleBadgeVariant: Record<string, "danger" | "default" | "info" | "warning" | "muted"> = {
  SUPER_ADMIN: "danger",
  DRH: "default",
  GESTIONNAIRE: "info",
  VALIDATEUR: "warning",
  LECTEUR: "muted",
};

interface Props {
  users: UserRow[];
  dbConnected: boolean;
}

export function UsersPageClient({ users, dbConnected }: Props) {
  const t = useTranslations("usersPage");
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleCreate = (formData: FormData) => {
    startTransition(async () => {
      const result = await createUser(null, formData);
      if (result?.error) {
        setError(result.error);
      } else {
        setError("");
        setModalOpen(false);
        router.refresh();
      }
    });
  };

  const handleToggle = (userId: string) => {
    startTransition(async () => {
      await toggleUserActive(userId);
      router.refresh();
    });
  };

  const roleOptions = ROLES.map((r) => ({ value: r, label: t(`roles.${r}`) }));

  const columns: Column<UserRow>[] = [
    {
      key: "name",
      header: t("columns.name"),
      render: (row) => <span className="font-medium text-blue-700">{row.name}</span>,
    },
    { key: "email", header: t("columns.email") },
    {
      key: "role",
      header: t("columns.role"),
      render: (row) => <Badge variant={roleBadgeVariant[row.role] ?? "muted"}>{t(`roles.${row.role}`)}</Badge>,
    },
    {
      key: "isActive",
      header: t("columns.status"),
      render: (row) => (
        <Badge variant={row.isActive ? "success" : "muted"}>
          {row.isActive ? t("active") : t("inactive")}
        </Badge>
      ),
    },
    {
      key: "lastLoginAt",
      header: t("columns.lastLogin"),
      render: (row) => <span className="text-sm text-gray-500">{row.lastLoginAt || "—"}</span>,
    },
    {
      key: "actions",
      header: "",
      render: (row) => (
        <Button variant="ghost" size="sm" onClick={() => handleToggle(row.id)} disabled={isPending}>
          {row.isActive ? t("deactivate") : t("activate")}
        </Button>
      ),
    },
  ];

  const activeCount = users.filter((u) => u.isActive).length;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/settings">
          <Button variant="ghost" size="sm"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <PageHeader
          title={t("title")}
          subtitle={t("subtitle")}
          action={
            <Button onClick={() => setModalOpen(true)}>
              <Plus className="h-4 w-4" />
              {t("addUser")}
            </Button>
          }
        />
      </div>

      <Card>
        <div className="flex items-center gap-2 mb-4">
          <ShieldCheck className="h-5 w-5 text-blue-500" />
          <h3 className="text-sm font-bold text-gray-900">{t("rolesOverview")}</h3>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ROLES.map((role) => (
            <div key={role} className="rounded-lg bg-gray-50 p-3">
              <Badge variant={roleBadgeVariant[role]}>{t(`roles.${role}`)}</Badge>
              <p className="mt-1.5 text-xs text-gray-500">{t(`roleDescriptions.${role}`)}</p>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card><p className="text-xs font-semibold uppercase tracking-wider text-gray-500">{t("totalUsers")}</p><p className="mt-2 text-3xl font-extrabold text-blue-500">{users.length}</p></Card>
        <Card><p className="text-xs font-semibold uppercase tracking-wider text-gray-500">{t("activeUsers")}</p><p className="mt-2 text-3xl font-extrabold text-emerald-500">{activeCount}</p></Card>
        <Card><p className="text-xs font-semibold uppercase tracking-wider text-gray-500">{t("inactiveUsers")}</p><p className="mt-2 text-3xl font-extrabold text-gray-400">{users.length - activeCount}</p></Card>
      </div>

      <Card>
        <DataTable columns={columns} data={users} />
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={t("addUser")}>
        <form action={handleCreate} className="space-y-4">
          {error && <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">{error}</div>}
          <Input name="name" label={t("columns.name")} placeholder="Nom complet" required />
          <Input name="email" label={t("columns.email")} type="email" placeholder="nom@administration.dz" required />
          <Input name="password" label="Mot de passe" type="password" placeholder="Minimum 8 caractères" required />
          <Select name="role" label={t("columns.role")} options={roleOptions} />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>{t("cancel")}</Button>
            <Button type="submit" loading={isPending}>{t("createUser")}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
