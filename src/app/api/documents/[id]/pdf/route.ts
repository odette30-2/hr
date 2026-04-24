import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateDocumentPdf } from "@/lib/export/pdf";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const doc = await db.document.findUnique({
    where: { id },
    include: {
      employee: {
        include: { grade: true, organization: true },
      },
    },
  });

  if (!doc) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const pdfBytes = generateDocumentPdf({
    type: doc.type,
    title: doc.title,
    employeeName: `${doc.employee.lastName} ${doc.employee.firstName}`,
    matricule: doc.employee.matricule,
    grade: doc.employee.grade.name,
    organization: doc.employee.organization.name,
    hireDate: doc.employee.hireDate.toLocaleDateString("fr-DZ"),
    generatedAt: doc.createdAt.toISOString(),
    reference: doc.reference,
  });

  return new NextResponse(Buffer.from(pdfBytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${doc.reference}.pdf"`,
    },
  });
}
