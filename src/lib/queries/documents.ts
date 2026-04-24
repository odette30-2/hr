import { db } from "@/lib/db";

export type DocumentRow = {
  id: string;
  title: string;
  type: string;
  employeeName: string;
  employeeMatricule: string;
  reference: string;
  generatedAt: string;
  generatedByName: string;
};

export async function getDocuments(): Promise<{
  data: DocumentRow[];
  dbConnected: boolean;
}> {
  try {
    const docs = await db.document.findMany({
      include: {
        employee: { select: { firstName: true, lastName: true, matricule: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return {
      dbConnected: true,
      data: docs.map((d) => ({
        id: d.id,
        title: d.title,
        type: d.type,
        employeeName: `${d.employee.lastName} ${d.employee.firstName}`,
        employeeMatricule: d.employee.matricule,
        reference: d.reference,
        generatedAt: d.createdAt.toISOString().split("T")[0],
        generatedByName: d.generatedByName,
      })),
    };
  } catch {
    return { dbConnected: false, data: [] };
  }
}
