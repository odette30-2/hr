import { getTranslations } from "next-intl/server";
import { getAuditLogs } from "@/lib/queries/audit";
import { AuditPageClient } from "./_components/audit-page-client";

export default async function AuditPage() {
  const t = await getTranslations("auditPage");
  const { data: logs, dbConnected } = await getAuditLogs();

  return <AuditPageClient logs={logs} dbConnected={dbConnected} />;
}
