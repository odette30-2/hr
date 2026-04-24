import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: NextRequest) {
  const date = request.nextUrl.searchParams.get("date") ||
    new Date().toISOString().split("T")[0];

  const records = await db.attendance.findMany({
    where: { date: new Date(date) },
    include: {
      employee: { select: { matricule: true, lastName: true, firstName: true } },
    },
    orderBy: { employee: { lastName: "asc" } },
  });

  const headers = ["Matricule", "Nom", "Prénom", "Date", "Statut", "Arrivée", "Départ", "Note"];
  const rows = records.map((r) => [
    r.employee.matricule,
    r.employee.lastName,
    r.employee.firstName,
    r.date.toISOString().split("T")[0],
    r.status,
    r.checkIn || "",
    r.checkOut || "",
    r.note || "",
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
      "Content-Disposition": `attachment; filename="presence-${date}.csv"`,
    },
  });
}
