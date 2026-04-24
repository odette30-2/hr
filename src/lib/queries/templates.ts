import { db } from "@/lib/db";

export type TemplateRow = {
  id: string;
  name: string;
  type: string;
  version: string;
  isActive: boolean;
  lastModified: string;
};

export async function getDocumentTemplates(): Promise<{
  data: TemplateRow[];
  dbConnected: boolean;
}> {
  try {
    const rows = await db.documentTemplate.findMany({
      orderBy: { lastModified: "desc" },
    });
    return {
      dbConnected: true,
      data: rows.map((r) => ({
        id: r.id,
        name: r.name,
        type: r.type,
        version: r.version,
        isActive: r.isActive,
        lastModified: r.lastModified.toISOString().split("T")[0],
      })),
    };
  } catch {
    return { dbConnected: false, data: [] };
  }
}
