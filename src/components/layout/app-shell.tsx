import type { ReactNode } from "react";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";
import { getSession } from "@/lib/auth";
import { getUserNotifications } from "@/lib/queries/notifications";

interface AppShellProps {
  children: ReactNode;
}

export async function AppShell({ children }: AppShellProps) {
  const session = await getSession();

  const { notifications, unreadCount } = session
    ? await getUserNotifications(session.id)
    : { notifications: [], unreadCount: 0 };

  return (
    <div className="flex h-screen overflow-hidden bg-gray-100">
      <Sidebar userName={session?.name} userRole={session?.role} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar
          userName={session?.name}
          notifications={notifications}
          unreadCount={unreadCount}
        />
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
