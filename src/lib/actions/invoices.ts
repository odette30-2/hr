"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth";
import { requirePermission } from "@/lib/rbac";
import { invoiceSchema, parseForm } from "@/lib/validation";
import { getActor } from "@/lib/helpers/session-actor";

export type InvoiceActionState = {
  success?: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
} | null;

export async function createInvoice(
  _prevState: InvoiceActionState,
  formData: FormData,
): Promise<InvoiceActionState> {
  const session = await getSession();
  requirePermission(session, "invoices.write");

  const parsed = parseForm(invoiceSchema, formData);
  if (!parsed.success) return { fieldErrors: parsed.fieldErrors };
  const { reference, supplier, category, amount, issuedOn, dueDate, notes } = parsed.data;

  try {
    await db.invoice.create({
      data: {
        reference,
        supplier,
        category,
        amount,
        issuedOn: new Date(issuedOn),
        dueDate: new Date(dueDate),
        notes: notes || null,
      },
    });

    const actor = await getActor();
    await db.auditLog.create({
      data: {
        actorId: actor.id,
        actorName: actor.name,
        action: "CREATE",
        resource: "Invoice",
        details: `Facture créée: ${reference} — ${supplier}`,
      },
    });

    revalidatePath("/[locale]/(dashboard)/invoices", "page");
    return { success: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes("reference")) return { fieldErrors: { reference: "Cette référence existe déjà" } };
    return { error: `Erreur: ${msg}` };
  }
}

export async function updateInvoiceStatus(
  id: string,
  newStatus: "APPROVED" | "PAID" | "CANCELLED",
): Promise<InvoiceActionState> {
  const session = await getSession();
  requirePermission(session, "invoices.write");

  try {
    await db.invoice.update({
      where: { id },
      data: {
        status: newStatus,
        ...(newStatus === "PAID" ? { paidAt: new Date() } : {}),
      },
    });

    const actor = await getActor();
    await db.auditLog.create({
      data: {
        actorId: actor.id,
        actorName: actor.name,
        action: "UPDATE",
        resource: "Invoice",
        resourceId: id,
        details: `Statut facture changé à ${newStatus}`,
      },
    });

    revalidatePath("/[locale]/(dashboard)/invoices", "page");
    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Erreur" };
  }
}
