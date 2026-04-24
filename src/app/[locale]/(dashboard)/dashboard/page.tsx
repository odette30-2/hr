import { getTranslations } from "next-intl/server";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { MiniBarChart, Sparkline } from "@/components/ui/mini-chart";
import {
  Users,
  Clock,
  CalendarDays,
  ChartNoAxesCombined,
  Megaphone,
  Wallet,
  ReceiptText,
  FileText,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import { getDashboardStats } from "@/lib/queries/dashboard";

const moduleIcons = {
  "/employees": Users,
  "/attendance": Clock,
  "/leave": CalendarDays,
  "/performance": ChartNoAxesCombined,
  "/announcements": Megaphone,
  "/payroll": Wallet,
  "/invoices": ReceiptText,
  "/documents": FileText,
  "/audit": ShieldCheck,
} as const;

const actionColors: Record<string, string> = {
  CREATE: "bg-emerald-500",
  UPDATE: "bg-blue-500",
  DELETE: "bg-red-500",
  APPROVE: "bg-emerald-500",
  REJECT: "bg-red-500",
  LOGIN: "bg-gray-400",
  LOGOUT: "bg-gray-400",
  IMPORT: "bg-blue-500",
  GENERATE: "bg-amber-400",
  VALIDATE: "bg-emerald-500",
  FINALIZE: "bg-blue-500",
};

export default async function DashboardPage() {
  const t = await getTranslations("dashboard");
  const tm = await getTranslations("modules");
  const ta = await getTranslations("actions");

  const stats = await getDashboardStats();

  const kpis = [
    { label: t("totalAgents"), value: String(stats.totalEmployees), trend: t("thisMonth"), accent: "blue" },
    { label: t("presentToday"), value: String(stats.presentToday), trend: t("attendanceRate"), accent: "emerald" },
    { label: t("pendingLeaves"), value: String(stats.pendingLeaves), trend: t("urgentApprovals"), accent: "amber" },
    { label: t("payrollStatus"), value: stats.payrollStatus, trend: t("runCloses"), accent: "red" },
  ] as const;

  const modules = [
    { title: tm("employeeMasterData"), description: tm("employeeMasterDataDesc"), href: "/employees" },
    { title: tm("attendance"), description: tm("attendanceDesc"), href: "/attendance" },
    { title: tm("leaveManagement"), description: tm("leaveManagementDesc"), href: "/leave" },
    { title: tm("performanceRating"), description: tm("performanceRatingDesc"), href: "/performance" },
    { title: tm("officeAnnouncements"), description: tm("officeAnnouncementsDesc"), href: "/announcements" },
    { title: tm("payroll"), description: tm("payrollDesc"), href: "/payroll" },
    { title: tm("payrollInvoices"), description: tm("payrollInvoicesDesc"), href: "/invoices" },
    { title: tm("officialDocuments"), description: tm("officialDocumentsDesc"), href: "/documents" },
    { title: tm("auditCompliance"), description: tm("auditComplianceDesc"), href: "/audit" },
  ];

  const quickActions = [
    { label: ta("createEmployee"), href: "/employees/new" },
    { label: ta("importAttendance"), href: "/attendance" },
    { label: ta("reviewLeaves"), href: "/leave" },
    { label: ta("reviewPerformance"), href: "/performance" },
    { label: ta("publishAnnouncement"), href: "/announcements" },
    { label: ta("startPayroll"), href: "/payroll" },
    { label: ta("reviewInvoices"), href: "/invoices" },
    { label: ta("generateCertificate"), href: "/documents" },
  ];

  return (
    <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-3">
      <section className="space-y-6 lg:col-span-2">
        {/* Hero */}
        <div className="relative overflow-hidden rounded-lg bg-blue-500 p-8 text-white">
          <div aria-hidden="true" className="pointer-events-none absolute -end-10 -top-10 h-48 w-48 rounded-full bg-white/10" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-14 end-24 h-36 w-36 rounded-full bg-white/5" />
          <div aria-hidden="true" className="pointer-events-none absolute bottom-4 end-4 h-16 w-16 rotate-12 rounded-md bg-white/10" />
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-200">{t("monthlyOverview")}</p>
          <h2 className="mt-3 max-w-xl text-2xl font-extrabold tracking-tight leading-snug">{t("heroText")}</h2>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-blue-100">{t("heroDescription")}</p>
        </div>

        {/* KPI grid */}
        <div className="grid gap-4 sm:grid-cols-2">
          {kpis.map((item) => (
            <StatCard key={item.label} {...item} />
          ))}
        </div>

        {/* Charts */}
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader title={t("weeklyAttendance") ?? "Présence (7 jours)"} />
            <div className="mt-4">
              <MiniBarChart
                data={stats.weeklyAttendance}
                labels={stats.weekLabels}
                color="#10B981"
              />
            </div>
          </Card>
          <Card>
            <CardHeader title={t("monthlyHires") ?? "Recrutements (6 mois)"} />
            <div className="mt-4">
              <Sparkline data={stats.monthlyHires} color="#3B82F6" />
              <div className="mt-2 flex justify-between text-[10px] text-gray-400">
                {stats.monthLabels.map((l) => (
                  <span key={l}>{l}</span>
                ))}
              </div>
            </div>
          </Card>
        </div>

        {/* Core modules */}
        <Card>
          <CardHeader title={t("coreModules")} description={t("coreModulesDesc")} />
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {modules.map((mod) => {
              const Icon = moduleIcons[mod.href as keyof typeof moduleIcons];
              return (
                <Link
                  key={mod.href}
                  href={mod.href}
                  className="group flex items-start gap-4 rounded-lg bg-gray-100 p-4 transition-all duration-200 hover:scale-[1.02] hover:bg-blue-50"
                >
                  {Icon && (
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-blue-500 text-white transition-transform duration-200 group-hover:scale-110">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold tracking-tight text-gray-900">{mod.title}</h4>
                    <p className="mt-1 text-xs leading-relaxed text-gray-500">{mod.description}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </Card>
      </section>

      {/* Sidebar column */}
      <aside className="space-y-6">
        <Card>
          <CardHeader title={t("quickActions")} />
          <div className="mt-4 space-y-2">
            {quickActions.map((action) => (
              <Link key={action.label} href={action.href}>
                <Button variant="secondary" size="sm" className="w-full justify-between">
                  <span>{action.label}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-gray-400" aria-hidden="true" />
                </Button>
              </Link>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader title={t("recentActivity")} />
          <ul className="mt-4 space-y-3" role="list">
            {stats.recentActivity.length > 0 ? (
              stats.recentActivity.map((log) => (
                <li key={log.id} className="flex items-start gap-3">
                  <div
                    className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-sm ${actionColors[log.action] || "bg-gray-400"}`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="text-sm leading-relaxed text-gray-600">{log.details || log.action}</p>
                    <div className="mt-0.5 flex items-center gap-2">
                      <Badge variant="muted">{log.actorName}</Badge>
                      <span className="text-xs text-gray-400">
                        {new Date(log.createdAt).toLocaleDateString("fr-DZ")}
                      </span>
                    </div>
                  </div>
                </li>
              ))
            ) : (
              <li className="text-sm text-gray-400">No recent activity</li>
            )}
          </ul>
        </Card>
      </aside>
    </div>
  );
}
