"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, User as UserIcon, Shield, Building2, Clock, Key } from "lucide-react";
import { toggleUserActive } from "@/lib/actions/users";
import { useRouter } from "next/navigation";

const roleBadgeVariant: Record<string, "danger" | "default" | "info" | "warning" | "muted"> = {
  SUPER_ADMIN: "danger",
  DRH: "default",
  GESTIONNAIRE: "info",
  VALIDATEUR: "warning",
  LECTEUR: "muted",
};

type UserData = {
  id: string;
  name: string;
  email: string;
  role: string;
  organization: string;
  isActive: boolean;
  lastLogin: string;
  createdAt: string;
};

type Props = {
  user: UserData;
  permissions: string[];
};

export function UserProfileClient({ user, permissions }: Props) {
  const t = useTranslations("userProfilePage");
  const tu = useTranslations("usersPage");
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<string | null>(null);
  const router = useRouter();

  const initials = user.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleToggleActive = () => {
    startTransition(async () => {
      const result = await toggleUserActive(user.id);
      if (result?.error) setFeedback(result.error);
      else {
        setFeedback(user.isActive ? "Compte désactivé" : "Compte activé");
        router.refresh();
      }
    });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/settings/users">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <PageHeader title={t("title")} subtitle={t("subtitle")} />
      </div>

      {feedback && (
        <div className="rounded-md bg-blue-50 px-4 py-3 text-sm text-blue-700">{feedback}</div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6">
          <Card>
            <div className="flex flex-col items-center text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-blue-500 text-2xl font-bold text-white">
                {initials}
              </div>
              <h3 className="mt-4 text-lg font-bold text-gray-900">{user.name}</h3>
              <p className="text-sm text-gray-500">{user.email}</p>
              <Badge variant={roleBadgeVariant[user.role] ?? "muted"} className="mt-2">
                {tu(`roles.${user.role}`)}
              </Badge>
              <Badge variant={user.isActive ? "success" : "muted"} className="mt-1">
                {user.isActive ? tu("active") : tu("inactive")}
              </Badge>
            </div>
          </Card>

          <Card>
            <CardHeader title={t("accountInfo")} />
            <div className="mt-4 space-y-3">
              <div className="flex items-center gap-3 text-sm">
                <Building2 className="h-4 w-4 text-gray-400" />
                <span className="text-gray-600">{user.organization}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Clock className="h-4 w-4 text-gray-400" />
                <span className="text-gray-600">{t("lastLogin")}: {user.lastLogin}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Key className="h-4 w-4 text-gray-400" />
                <span className="text-gray-600">{t("createdAt")}: {user.createdAt}</span>
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader
              title={t("editDetails")}
              icon={<UserIcon className="h-4 w-4" />}
            />
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg bg-gray-50 px-4 py-3">
                <p className="text-xs font-semibold text-gray-500">{t("fullName")}</p>
                <p className="mt-1 text-sm font-bold text-gray-900">{user.name}</p>
              </div>
              <div className="rounded-lg bg-gray-50 px-4 py-3">
                <p className="text-xs font-semibold text-gray-500">{t("emailAddress")}</p>
                <p className="mt-1 text-sm font-bold text-gray-900">{user.email}</p>
              </div>
              <div className="rounded-lg bg-gray-50 px-4 py-3">
                <p className="text-xs font-semibold text-gray-500">{t("role")}</p>
                <p className="mt-1 text-sm font-bold text-gray-900">{tu(`roles.${user.role}`)}</p>
              </div>
              <div className="rounded-lg bg-gray-50 px-4 py-3">
                <p className="text-xs font-semibold text-gray-500">{t("organization")}</p>
                <p className="mt-1 text-sm font-bold text-gray-900">{user.organization}</p>
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader
              title={t("permissions")}
              description={t("permissionsDesc")}
              icon={<Shield className="h-4 w-4" />}
            />
            <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {permissions.map((perm) => (
                <div key={perm} className="flex items-center gap-2 rounded-md bg-gray-50 px-3 py-2">
                  <div className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span className="text-xs font-medium text-gray-700">{perm}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardHeader title={t("securityActions")} icon={<Key className="h-4 w-4" />} />
            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                variant={user.isActive ? "danger" : "primary"}
                size="sm"
                onClick={handleToggleActive}
                disabled={isPending}
              >
                {user.isActive ? t("deactivateAccount") : "Activer le compte"}
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
