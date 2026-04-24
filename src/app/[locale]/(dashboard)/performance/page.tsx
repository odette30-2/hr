import { getTranslations } from "next-intl/server";
import { getPerformanceRatings } from "@/lib/queries/performance";
import { getActiveEmployees } from "@/lib/queries/leave";
import { PerformancePageClient } from "./_components/performance-page-client";

export default async function PerformancePage() {
  const t = await getTranslations("performancePage");
  const currentPeriod = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}`;
  const [{ data: ratings, dbConnected }, employees] = await Promise.all([
    getPerformanceRatings(currentPeriod),
    getActiveEmployees(),
  ]);

  return (
    <PerformancePageClient
      ratings={ratings}
      employees={employees}
      currentPeriod={currentPeriod}
      dbConnected={dbConnected}
    />
  );
}
