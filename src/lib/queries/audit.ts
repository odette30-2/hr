import { db } from "@/lib/db";

export type AuditLogRow = {
  id: string;
  timestamp: string;
  actor: string;
  actorId: string | null;
  action: string;
  resource: string;
  resourceId: string | null;
  details: string | null;
};

export async function getAuditLogs(): Promise<{
  data: AuditLogRow[];
  dbConnected: boolean;
}> {
  try {
    const logs = await db.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 200,
    });

    return {
      dbConnected: true,
      data: logs.map((l) => ({
        id: l.id,
        timestamp: l.createdAt.toLocaleString("fr-DZ"),
        actor: l.actorName,
        actorId: l.actorId,
        action: l.action,
        resource: l.resource,
        resourceId: l.resourceId,
        details: l.details,
      })),
    };
  } catch {
    return { dbConnected: false, data: [] };
  }
}
