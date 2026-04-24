import { db } from "@/lib/db";

export type InvoiceRow = {
  id: string;
  reference: string;
  supplier: string;
  category: string;
  amount: number;
  issuedOn: string;
  dueDate: string;
  status: string;
  notes: string | null;
  createdAt: string;
};

export type InvoiceStats = {
  total: number;
  pending: number;
  pendingAmount: number;
  paidAmount: number;
};

export async function getInvoices(page = 1, pageSize = 20): Promise<{
  data: InvoiceRow[];
  stats: InvoiceStats;
  total: number;
  dbConnected: boolean;
}> {
  try {
    const [rows, total, stats] = await Promise.all([
      db.invoice.findMany({
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      db.invoice.count(),
      db.invoice.groupBy({
        by: ["status"],
        _count: true,
        _sum: { amount: true },
      }),
    ]);

    const pendingStat = stats.find((s) => s.status === "PENDING");
    const paidStat = stats.find((s) => s.status === "PAID");
    const totalCount = stats.reduce((acc, s) => acc + s._count, 0);
    const pendingCount = pendingStat?._count ?? 0;

    return {
      dbConnected: true,
      total,
      data: rows.map((r) => ({
        id: r.id,
        reference: r.reference,
        supplier: r.supplier,
        category: r.category,
        amount: r.amount,
        issuedOn: r.issuedOn.toISOString().split("T")[0],
        dueDate: r.dueDate.toISOString().split("T")[0],
        status: r.status,
        notes: r.notes,
        createdAt: r.createdAt.toISOString(),
      })),
      stats: {
        total: totalCount,
        pending: pendingCount,
        pendingAmount: pendingStat?._sum?.amount ?? 0,
        paidAmount: paidStat?._sum?.amount ?? 0,
      },
    };
  } catch {
    return {
      dbConnected: false,
      total: 0,
      data: [],
      stats: { total: 0, pending: 0, pendingAmount: 0, paidAmount: 0 },
    };
  }
}
