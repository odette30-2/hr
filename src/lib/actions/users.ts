"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { getActor } from "@/lib/helpers/session-actor";
import { hashPassword, getSession } from "@/lib/auth";
import { requirePermission } from "@/lib/rbac";
import { userSchema, parseForm } from "@/lib/validation";

export type UserActionState = {
  success?: boolean;
  error?: string;
} | null;

export async function createUser(
  _prevState: UserActionState,
  formData: FormData,
): Promise<UserActionState> {
  const session = await getSession();
  requirePermission(session, "users.manage");

  const parsed = parseForm(userSchema, formData);
  if (!parsed.success) {
    return { error: Object.values(parsed.fieldErrors).join(", ") };
  }
  const { name, email, role, password } = parsed.data;

  try {
    const existing = await db.user.findUnique({ where: { email } });
    if (existing) return { error: "Cet email est déjà utilisé" };

    const passwordHash = await hashPassword(password);

    await db.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: role as "LECTEUR",
      },
    });

    const actor = await getActor();
    await db.auditLog.create({
      data: {
        actorId: actor.id,
        actorName: actor.name,
        action: "CREATE",
        resource: "User",
        details: `Utilisateur créé: ${name} (${email}) avec le rôle ${role}`,
      },
    });

    revalidatePath("/[locale]/(dashboard)/settings/users", "page");
    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Erreur" };
  }
}

export async function toggleUserActive(userId: string): Promise<UserActionState> {
  const session = await getSession();
  requirePermission(session, "users.manage");

  try {
    const user = await db.user.findUnique({ where: { id: userId } });
    if (!user) return { error: "Utilisateur introuvable" };

    await db.user.update({
      where: { id: userId },
      data: { isActive: !user.isActive },
    });

    const actor = await getActor();
    await db.auditLog.create({
      data: {
        actorId: actor.id,
        actorName: actor.name,
        action: "UPDATE",
        resource: "User",
        resourceId: userId,
        details: `Utilisateur ${user.isActive ? "désactivé" : "activé"}: ${user.name}`,
      },
    });

    revalidatePath("/[locale]/(dashboard)/settings/users", "page");
    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Erreur" };
  }
}
