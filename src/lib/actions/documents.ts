"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { getActor } from "@/lib/helpers/session-actor";
import { getSession } from "@/lib/auth";
import { requirePermission } from "@/lib/rbac";
import { documentGenerateSchema, parseForm } from "@/lib/validation";

export type DocumentActionState = {
  success?: boolean;
  error?: string;
} | null;

async function generateReference(): Promise<string> {
  const year = new Date().getFullYear();
  const count = await db.document.count();
  return `DOC-${year}-${String(count + 1).padStart(6, "0")}`;
}

export async function generateDocument(
  _prevState: DocumentActionState,
  formData: FormData,
): Promise<DocumentActionState> {
  const session = await getSession();
  requirePermission(session, "documents.generate");

  const parsed = parseForm(documentGenerateSchema, formData);
  if (!parsed.success) {
    return { error: Object.values(parsed.fieldErrors).join(", ") };
  }
  const { employeeId, type } = parsed.data;

  try {
    const employee = await db.employee.findUnique({
      where: { id: employeeId },
      include: {
        grade: true,
        echelon: true,
        organization: true,
      },
    });

    if (!employee) return { error: "Employé introuvable" };

    const actor = await getActor();
    const reference = await generateReference();

    const typeLabels: Record<string, string> = {
      ATTESTATION_TRAVAIL: "Attestation de travail",
      FICHE_DE_PAIE: "Fiche de paie",
      DECISION_CONGE: "Décision de congé",
      ORDRE_DE_MISSION: "Ordre de mission",
      CERTIFICAT_SCOLARITE: "Certificat de scolarité",
      CERTIFICAT_CESSATION: "Certificat de cessation",
      AUTRE: "Document",
    };

    const title = `${typeLabels[type] || type} — ${employee.lastName} ${employee.firstName}`;

    const content = {
      employeeName: `${employee.lastName} ${employee.firstName}`,
      matricule: employee.matricule,
      grade: employee.grade.name,
      gradeCode: employee.grade.code,
      echelon: employee.echelon?.number,
      organization: employee.organization.name,
      hireDate: employee.hireDate.toISOString().split("T")[0],
      generatedAt: new Date().toISOString(),
    };

    await db.document.create({
      data: {
        employeeId,
        type: type as "ATTESTATION_TRAVAIL",
        title,
        reference,
        content,
        generatedByName: actor.name,
        generatedById: actor.id,
      },
    });

    await db.auditLog.create({
      data: {
        actorId: actor.id,
        actorName: actor.name,
        action: "GENERATE",
        resource: "Document",
        resourceId: reference,
        employeeId,
        details: `Document généré: ${title} (${reference})`,
      },
    });

    revalidatePath("/[locale]/(dashboard)/documents", "page");
    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Erreur inattendue" };
  }
}
