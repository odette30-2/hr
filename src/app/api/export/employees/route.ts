import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const employees = await db.employee.findMany({
    include: { grade: true, organization: true },
    orderBy: { lastName: "asc" },
  });

  const headers = [
    "Matricule", "Nom", "Prénom", "Genre", "Date de naissance",
    "NIN", "Situation familiale", "Téléphone", "Email",
    "Grade", "Direction", "Date de recrutement", "Statut",
  ];
  const keys = [
    "matricule", "lastName", "firstName", "gender", "dateOfBirth",
    "nationalId", "maritalStatus", "phone", "personalEmail",
    "grade", "organization", "hireDate", "status",
  ];

  const rows = employees.map((e) => ({
    matricule: e.matricule,
    lastName: e.lastName,
    firstName: e.firstName,
    gender: e.gender,
    dateOfBirth: e.dateOfBirth.toISOString().split("T")[0],
    nationalId: e.nationalId,
    maritalStatus: e.maritalStatus,
    phone: e.phone || "",
    personalEmail: e.personalEmail || "",
    grade: e.grade.name,
    organization: e.organization.name,
    hireDate: e.hireDate.toISOString().split("T")[0],
    status: e.status,
  }));

  const escape = (v: unknown) => {
    const s = v == null ? "" : String(v);
    return s.includes(",") || s.includes('"') ? `"${s.replace(/"/g, '""')}"` : s;
  };

  const csv = "\uFEFF" +
    headers.map(escape).join(",") + "\n" +
    rows.map((r) => keys.map((k) => escape(r[k as keyof typeof r])).join(",")).join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="employes-${new Date().toISOString().split("T")[0]}.csv"`,
    },
  });
}
