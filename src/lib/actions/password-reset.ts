"use server";

import { db } from "@/lib/db";
import crypto from "crypto";
import { hashPassword } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export type ResetRequestResult = {
  success?: boolean;
  error?: string;
  token?: string;
};

export type ResetResult = {
  success?: boolean;
  error?: string;
};

export async function requestPasswordReset(
  _prevState: ResetRequestResult | null,
  formData: FormData,
): Promise<ResetRequestResult> {
  const email = (formData.get("email") as string)?.trim();

  if (!email) return { error: "Adresse e-mail requise" };

  try {
    const user = await db.user.findUnique({ where: { email } });

    // Always return success to prevent email enumeration
    if (!user || !user.isActive) {
      return { success: true };
    }

    // Invalidate any existing tokens for this email
    await db.passwordResetToken.updateMany({
      where: { email, usedAt: null },
      data: { usedAt: new Date() },
    });

    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await db.passwordResetToken.create({
      data: { email, token, expiresAt },
    });

    await db.auditLog.create({
      data: {
        actorName: "System",
        action: "PASSWORD_RESET_REQUEST",
        resource: "User",
        details: `Demande de réinitialisation pour ${email}`,
      },
    });

    // In a real deployment, send an email here with the reset link.
    // For now, we return the token so the UI can show the reset link.
    return { success: true, token };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Erreur inattendue" };
  }
}

export async function resetPassword(
  _prevState: ResetResult | null,
  formData: FormData,
): Promise<ResetResult> {
  const token = (formData.get("token") as string)?.trim();
  const password = (formData.get("password") as string)?.trim();
  const confirmPassword = (formData.get("confirmPassword") as string)?.trim();

  if (!token) return { error: "Jeton de réinitialisation manquant" };
  if (!password || password.length < 8) {
    return { error: "Le mot de passe doit contenir au moins 8 caractères" };
  }
  if (password !== confirmPassword) {
    return { error: "Les mots de passe ne correspondent pas" };
  }

  try {
    const resetToken = await db.passwordResetToken.findUnique({
      where: { token },
    });

    if (!resetToken) return { error: "Jeton invalide ou expiré" };
    if (resetToken.usedAt) return { error: "Ce jeton a déjà été utilisé" };
    if (new Date() > resetToken.expiresAt) return { error: "Ce jeton a expiré" };

    const passwordHash = await hashPassword(password);

    await db.$transaction([
      db.user.update({
        where: { email: resetToken.email },
        data: { passwordHash, loginAttempts: 0, lockedUntil: null },
      }),
      db.passwordResetToken.update({
        where: { id: resetToken.id },
        data: { usedAt: new Date() },
      }),
    ]);

    await db.auditLog.create({
      data: {
        actorName: "System",
        action: "PASSWORD_RESET",
        resource: "User",
        details: `Mot de passe réinitialisé pour ${resetToken.email}`,
      },
    });

    revalidatePath("/[locale]/login", "page");
    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Erreur inattendue" };
  }
}
