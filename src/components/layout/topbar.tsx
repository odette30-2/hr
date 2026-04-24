"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { User } from "lucide-react";
import { LanguageSwitcher } from "./language-switcher";
import { GlobalSearch } from "./global-search";
import { NotificationBell } from "./notification-bell";

type Notification = {
  id: string;
  title: string;
  body: string;
  href: string | null;
  read: boolean;
  createdAt: string;
};

type Props = {
  userName?: string;
  notifications?: Notification[];
  unreadCount?: number;
};

export function Topbar({ userName, notifications = [], unreadCount = 0 }: Props) {
  const t = useTranslations("topbar");

  return (
    <header className="flex h-16 shrink-0 items-center justify-between bg-white px-6">
      <GlobalSearch />

      <div className="flex items-center gap-1">
        <LanguageSwitcher />

        <NotificationBell notifications={notifications} unreadCount={unreadCount} />

        <Link
          href="/settings"
          className="flex items-center gap-2 rounded-md px-2.5 py-2 text-gray-500 transition-all duration-200 hover:bg-gray-100 hover:text-gray-900 focus-visible:ring-2 focus-visible:ring-blue-500"
          title={t("profile")}
        >
          <User className="h-5 w-5" aria-hidden="true" />
          <span className="hidden text-sm font-medium sm:inline">
            {userName || t("profile")}
          </span>
        </Link>
      </div>
    </header>
  );
}
