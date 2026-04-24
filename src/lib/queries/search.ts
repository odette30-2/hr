import { db } from "@/lib/db";

export type SearchResult = {
  type: "employee" | "invoice" | "document" | "announcement";
  id: string;
  title: string;
  subtitle: string;
  href: string;
};

export async function globalSearch(query: string): Promise<SearchResult[]> {
  if (!query || query.length < 2) return [];

  const q = query.toLowerCase();
  const results: SearchResult[] = [];

  try {
    const [employees, invoices, announcements] = await Promise.all([
      db.employee.findMany({
        where: {
          OR: [
            { firstName: { contains: q, mode: "insensitive" } },
            { lastName: { contains: q, mode: "insensitive" } },
            { matricule: { contains: q, mode: "insensitive" } },
            { nationalId: { contains: q, mode: "insensitive" } },
          ],
        },
        select: { id: true, firstName: true, lastName: true, matricule: true },
        take: 5,
      }),
      db.invoice.findMany({
        where: {
          OR: [
            { reference: { contains: q, mode: "insensitive" } },
            { supplier: { contains: q, mode: "insensitive" } },
          ],
        },
        select: { id: true, reference: true, supplier: true },
        take: 3,
      }),
      db.announcement.findMany({
        where: {
          title: { contains: q, mode: "insensitive" },
        },
        select: { id: true, title: true, authorName: true },
        take: 3,
      }),
    ]);

    for (const e of employees) {
      results.push({
        type: "employee",
        id: e.id,
        title: `${e.lastName} ${e.firstName}`,
        subtitle: e.matricule,
        href: `/employees/${e.id}`,
      });
    }
    for (const inv of invoices) {
      results.push({
        type: "invoice",
        id: inv.id,
        title: inv.reference,
        subtitle: inv.supplier,
        href: "/invoices",
      });
    }
    for (const a of announcements) {
      results.push({
        type: "announcement",
        id: a.id,
        title: a.title,
        subtitle: a.authorName,
        href: "/announcements",
      });
    }

    return results;
  } catch {
    return [];
  }
}
