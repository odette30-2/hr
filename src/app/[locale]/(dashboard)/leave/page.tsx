import { getTranslations } from "next-intl/server";
import { getLeaveRequests, getLeaveTypes, getActiveEmployees } from "@/lib/queries/leave";
import { LeavePageClient } from "./_components/leave-page-client";

export default async function LeavePage() {
  const t = await getTranslations("leavePage");

  const [{ data: requests, dbConnected }, leaveTypes, employees] = await Promise.all([
    getLeaveRequests(),
    getLeaveTypes(),
    getActiveEmployees(),
  ]);

  return (
    <LeavePageClient
      requests={requests}
      leaveTypes={leaveTypes}
      employees={employees}
      dbConnected={dbConnected}
    />
  );
}
