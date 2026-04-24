"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Settings as SettingsIcon,
  Users,
  Grid3X3,
  CalendarDays,
  FileText,
  Shield,
  ChevronRight,
} from "lucide-react";

type SectionDef = {
  key: string;
  icon: typeof SettingsIcon;
  href?: string;
  count?: number;
};

export default function SettingsPage() {
  const t = useTranslations("settingsPage");

  const sections: SectionDef[] = [
    { key: "general", icon: SettingsIcon, href: "/settings/general" },
    { key: "users", icon: Users, href: "/settings/users", count: 6 },
    { key: "salaryGrid", icon: Grid3X3, href: "/settings/salary-grid" },
    { key: "leavePolicies", icon: CalendarDays, href: "/settings/leave-policies" },
    { key: "templates", icon: FileText, href: "/settings/templates" },
    { key: "security", icon: Shield, href: "/settings/security" },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader title={t("title")} subtitle={t("subtitle")} />

      <div className="grid gap-4 sm:grid-cols-2">
        {sections.map((section) => {
          const Icon = section.icon;
          const inner = (
            <Card className="group cursor-pointer transition hover:bg-blue-50/40">
              <div className="flex items-start gap-4">
                <div className="rounded-xl bg-blue-50 p-3">
                  <Icon className="h-6 w-6 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-slate-900">
                      {t(`sections.${section.key}`)}
                    </h3>
                    {section.count != null && (
                      <Badge variant="muted">{section.count}</Badge>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-slate-500">
                    {t(`sectionDescriptions.${section.key}`)}
                  </p>
                </div>
                <ChevronRight className="mt-1 h-5 w-5 shrink-0 text-gray-300 transition group-hover:text-blue-500" />
              </div>
            </Card>
          );

          if (section.href) {
            return (
              <Link key={section.key} href={section.href}>
                {inner}
              </Link>
            );
          }
          return <div key={section.key}>{inner}</div>;
        })}
      </div>
    </div>
  );
}
