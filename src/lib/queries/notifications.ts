import { db } from "@/lib/db";

export type NotificationRow = {
  id: string;
  title: string;
  body: string;
  href: string | null;
  read: boolean;
  createdAt: string;
};

export async function getUserNotifications(userId: string): Promise<{
  notifications: NotificationRow[];
  unreadCount: number;
}> {
  try {
    const [notifications, unreadCount] = await Promise.all([
      db.notification.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 20,
      }),
      db.notification.count({
        where: { userId, read: false },
      }),
    ]);

    return {
      notifications: notifications.map((n) => ({
        id: n.id,
        title: n.title,
        body: n.body,
        href: n.href,
        read: n.read,
        createdAt: n.createdAt.toISOString(),
      })),
      unreadCount,
    };
  } catch {
    return { notifications: [], unreadCount: 0 };
  }
}
