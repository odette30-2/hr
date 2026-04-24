"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth";
import { requirePermission } from "@/lib/rbac";
import { getActor } from "@/lib/helpers/session-actor";

export type SettingsActionState = {
  success?: boolean;
  error?: string;
} | null;

export async function saveSettings(
  _prevState: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  const session = await getSession();
  requirePermission(session, "settings.write");

  const entries: [string, string][] = [];
  formData.forEach((value, key) => {
    if (key.startsWith("setting.")) {
      entries.push([key.replace("setting.", ""), String(value)]);
    }
  });

  if (entries.length === 0) return { error: "Aucun paramètre à sauvegarder" };

  try {
    await db.$transaction(
      entries.map(([key, value]) =>
        db.systemSetting.upsert({
          where: { key },
          update: { value },
          create: { key, value },
        }),
      ),
    );

    const actor = await getActor();
    await db.auditLog.create({
      data: {
        actorId: actor.id,
        actorName: actor.name,
        action: "UPDATE",
        resource: "SystemSetting",
        details: `${entries.length} paramètre(s) mis à jour`,
      },
    });

    revalidatePath("/[locale]/(dashboard)/settings", "layout");
    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Erreur" };
  }
}
