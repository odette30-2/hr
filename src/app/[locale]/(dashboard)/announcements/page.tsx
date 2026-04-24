import { getTranslations } from "next-intl/server";
import { getAnnouncements } from "@/lib/queries/announcements";
import { AnnouncementsPageClient } from "./_components/announcements-page-client";

export default async function AnnouncementsPage() {
  const t = await getTranslations("announcementsPage");
  const { data: announcements, dbConnected } = await getAnnouncements();

  return <AnnouncementsPageClient announcements={announcements} dbConnected={dbConnected} />;
}
