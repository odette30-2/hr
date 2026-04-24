import { db } from "@/lib/db";

export type AnnouncementRow = {
  id: string;
  title: string;
  body: string;
  audience: string;
  priority: string;
  pinned: boolean;
  authorName: string;
  createdAt: string;
};

export async function getAnnouncements(): Promise<{
  data: AnnouncementRow[];
  dbConnected: boolean;
}> {
  try {
    const announcements = await db.announcement.findMany({
      orderBy: [{ pinned: "desc" }, { createdAt: "desc" }],
    });

    return {
      dbConnected: true,
      data: announcements.map((a) => ({
        id: a.id,
        title: a.title,
        body: a.body,
        audience: a.audience,
        priority: a.priority,
        pinned: a.pinned,
        authorName: a.authorName,
        createdAt: a.createdAt.toLocaleDateString("fr-DZ"),
      })),
    };
  } catch {
    return { dbConnected: false, data: [] };
  }
}
