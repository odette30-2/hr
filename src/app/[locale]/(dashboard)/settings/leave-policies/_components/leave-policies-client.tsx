"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft } from "lucide-react";
import type { LeaveTypeOption } from "@/lib/queries/leave";

interface Props {
  leaveTypes: LeaveTypeOption[];
}

export function LeavePoliciesClient({ leaveTypes }: Props) {
  const t = useTranslations("leavePoliciesPage");

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/settings">
          <Button variant="ghost" size="sm"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <PageHeader title={t("title")} subtitle={t("subtitle")} />
      </div>

      <div className="grid gap-3">
        {leaveTypes.map((policy) => (
          <Card key={policy.id}>
            <div className="flex flex-wrap items-center gap-4">
              <div
                className="h-4 w-4 shrink-0 rounded"
                style={{ backgroundColor: policy.color || "#6366F1" }}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-gray-900">{policy.name}</h3>
                  <Badge variant="muted">{policy.code}</Badge>
                </div>
                <div className="mt-1 flex flex-wrap gap-2 text-xs text-gray-500">
                  <span>
                    {policy.maxDaysPerYear != null
                      ? `${policy.maxDaysPerYear} ${t("daysPerYear")}`
                      : t("unlimited")}
                  </span>
                </div>
              </div>
            </div>
          </Card>
        ))}

        {leaveTypes.length === 0 && (
          <Card>
            <p className="text-sm text-gray-500">Aucun type de congé configuré. Exécutez le seed pour créer les types par défaut.</p>
          </Card>
        )}
      </div>
    </div>
  );
}
