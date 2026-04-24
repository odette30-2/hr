"use client";

import { usePathname, Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import {
  LayoutDashboard,
  Users,
  Clock,
  CalendarDays,
  Wallet,
  ChartNoAxesCombined,
  Megaphone,
  ReceiptText,
  FileText,
  ShieldCheck,
  Settings,
  PanelLeftClose,
  PanelLeft,
  LogOut,
} from "lucide-react";
import { useState, useTransition } from "react";
import { logout } from "@/lib/auth";
import { useRouter } from "next/navigation";

const navItems = [
  { key: "dashboard", href: "/dashboard", icon: LayoutDashboard },
  { key: "employees", href: "/employees", icon: Users },
  { key: "attendance", href: "/attendance", icon: Clock },
  { key: "leave", href: "/leave", icon: CalendarDays },
  { key: "performance", href: "/performance", icon: ChartNoAxesCombined },
  { key: "announcements", href: "/announcements", icon: Megaphone },
  { key: "payroll", href: "/payroll", icon: Wallet },
  { key: "invoices", href: "/invoices", icon: ReceiptText },
  { key: "documents", href: "/documents", icon: FileText },
  { key: "audit", href: "/audit", icon: ShieldCheck },
  { key: "settings", href: "/settings", icon: Settings },
] as const;

export function Sidebar({ userName, userRole }: { userName?: string; userRole?: string }) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const displayName = userName || "Admin User";
  const displayRole = userRole || "SUPER_ADMIN";
  const initials = displayName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    startTransition(async () => {
      await logout();
      router.push("/login");
      router.refresh();
    });
  };

  return (
    <aside
      className={[
        "fixed inset-y-0 start-0 z-40 flex flex-col",
        "bg-gray-900 transition-all duration-300 lg:static",
        collapsed ? "w-[64px]" : "w-60",
      ].join(" ")}
    >
      {/* Brand */}
      <div
        className={[
          "flex h-16 shrink-0 items-center border-b border-gray-800",
          collapsed ? "justify-center px-0" : "justify-between px-4",
        ].join(" ")}
      >
        {!collapsed && (
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-400">
              GRH
            </p>
            <p className="truncate text-sm font-bold text-white">
              Public HRM
            </p>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="rounded-md p-1.5 text-gray-500 transition-all duration-200 hover:bg-gray-800 hover:text-white focus-visible:ring-2 focus-visible:ring-blue-500"
          aria-label={collapsed ? "Développer le menu" : "Réduire le menu"}
        >
          {collapsed ? (
            <PanelLeft className="h-5 w-5" />
          ) : (
            <PanelLeftClose className="h-5 w-5" />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-2 py-4">
        <ul className="space-y-0.5" role="list">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));
            const Icon = item.icon;

            return (
              <li key={item.key}>
                <Link
                  href={item.href}
                  title={collapsed ? t(item.key) : undefined}
                  className={[
                    "flex items-center gap-3 rounded-md px-3 py-2.5",
                    "text-sm font-medium",
                    "transition-all duration-200",
                    collapsed ? "justify-center" : "",
                    isActive
                      ? "bg-blue-500 text-white"
                      : "text-gray-400 hover:bg-gray-800 hover:text-white",
                  ].join(" ")}
                >
                  <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                  {!collapsed && <span>{t(item.key)}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User area */}
      <div className="shrink-0 border-t border-gray-800 p-3">
        <div
          className={[
            "flex items-center gap-3 rounded-md bg-gray-800 p-2.5",
            collapsed ? "justify-center" : "",
          ].join(" ")}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-blue-500 text-xs font-bold text-white">
            {initials}
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">
                {displayName}
              </p>
              <p className="truncate text-xs text-gray-400">{displayRole}</p>
            </div>
          )}
          {!collapsed && (
            <button
              onClick={handleLogout}
              disabled={isPending}
              className="rounded-md p-1.5 text-gray-500 transition-all duration-200 hover:bg-gray-700 hover:text-white"
              title="Déconnexion"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
