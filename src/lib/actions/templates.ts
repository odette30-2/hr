"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth";
import { requirePermission } from "@/lib/rbac";
import { getActor } from "@/lib/helpers/session-actor";

export type TemplateActionState = {
  success?: boolean;
  error?: string;
} | null;

export async function toggleTemplateActive(id: string): Promise<TemplateActionState> {
  const session = await getSession();
  requirePermission(session, "settings.write");

  try {
    const tpl = await db.documentTemplate.findUnique({ where: { id } });
    if (!tpl) return { error: "Template non trouvé" };

    await db.documentTemplate.update({
      where: { id },
      data: { isActive: !tpl.isActive, lastModified: new Date() },
    });

    const actor = await getActor();
    await db.auditLog.create({
      data: {
        actorId: actor.id,
        actorName: actor.name,
        action: "UPDATE",
        resource: "DocumentTemplate",
        resourceId: id,
        details: `Template "${tpl.name}" ${tpl.isActive ? "désactivé" : "activé"}`,
      },
    });

    revalidatePath("/[locale]/(dashboard)/settings/templates", "page");
    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Erreur" };
  }
}

export async function createTemplate(
  _prevState: TemplateActionState,
  formData: FormData,
): Promise<TemplateActionState> {
  const session = await getSession();
  requirePermission(session, "settings.write");

  const name = (formData.get("name") as string)?.trim();
  const type = (formData.get("type") as string)?.trim();
  if (!name || !type) return { error: "Nom et type requis" };

  try {
    await db.documentTemplate.create({
      data: { name, type, version: "1.0" },
    });

    const actor = await getActor();
    await db.auditLog.create({
      data: {
        actorId: actor.id,
        actorName: actor.name,
        action: "CREATE",
        resource: "DocumentTemplate",
        details: `Template créé: ${name}`,
      },
    });

    revalidatePath("/[locale]/(dashboard)/settings/templates", "page");
    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Erreur" };
  }
}
