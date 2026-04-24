import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generatePayslipPdf } from "@/lib/export/pdf";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ runId: string; slipId: string }> },
) {
  const { slipId } = await params;

  const slip = await db.payrollSlip.findUnique({
    where: { id: slipId },
    include: {
      employee: {
        include: { grade: true, organization: true },
      },
      payrollRun: { select: { period: true } },
      lines: {
        include: { component: { select: { name: true, type: true } } },
      },
    },
  });

  if (!slip) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const pdfBytes = generatePayslipPdf({
    employeeName: `${slip.employee.lastName} ${slip.employee.firstName}`,
    matricule: slip.employee.matricule,
    grade: slip.employee.grade.name,
    organization: slip.employee.organization.name,
    period: slip.payrollRun.period,
    baseSalary: slip.baseSalary,
    grossSalary: slip.grossSalary,
    netSalary: slip.netSalary,
    lines: slip.lines.map((l) => ({
      label: l.component.name,
      base: slip.baseSalary,
      amount: l.amount,
      type: l.component.type === "RETENUE" ? "DEDUCTION" : "GAIN",
    })),
  });

  return new NextResponse(Buffer.from(pdfBytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="fiche-paie-${slip.employee.matricule}-${slip.payrollRun.period}.pdf"`,
    },
  });
}
