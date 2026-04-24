import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const invoices = await db.invoice.findMany({
    orderBy: { createdAt: "desc" },
  });

  const headers = ["Référence", "Fournisseur", "Catégorie", "Montant", "Date émission", "Échéance", "Statut"];
  const rows = invoices.map((inv) => [
    inv.reference,
    inv.supplier,
    inv.category,
    inv.amount.toString(),
    inv.issuedOn.toISOString().split("T")[0],
    inv.dueDate.toISOString().split("T")[0],
    inv.status,
  ]);

  const escape = (v: unknown) => {
    const s = v == null ? "" : String(v);
    return s.includes(",") || s.includes('"') ? `"${s.replace(/"/g, '""')}"` : s;
  };

  const csv = "\uFEFF" +
    headers.map(escape).join(",") + "\n" +
    rows.map((r) => r.map(escape).join(",")).join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="factures-${new Date().toISOString().split("T")[0]}.csv"`,
    },
  });
}
