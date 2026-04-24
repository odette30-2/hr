"use server";

import { db } from "@/lib/db";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import crypto from "crypto";

const SESSION_COOKIE = "hrm_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days in seconds
const COOKIE_SECRET = process.env.COOKIE_SECRET || "hrm-dev-secret-change-in-production-" + crypto.randomBytes(16).toString("hex");

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: string;
  organizationId: string | null;
};

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(
  password: string,
  hash: string,
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

function sign(payload: string): string {
  const hmac = crypto.createHmac("sha256", COOKIE_SECRET);
  hmac.update(payload);
  return hmac.digest("hex");
}

function verifySignature(payload: string, signature: string): boolean {
  const expected = sign(payload);
  return crypto.timingSafeEqual(
    Buffer.from(expected, "hex"),
    Buffer.from(signature, "hex"),
  );
}

export async function createSession(userId: string): Promise<void> {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, name: true, role: true, organizationId: true },
  });

  if (!user) throw new Error("User not found");

  const expiresAt = Date.now() + SESSION_MAX_AGE * 1000;

  const payload = JSON.stringify({
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    organizationId: user.organizationId,
    expiresAt,
  });

  const encoded = Buffer.from(payload).toString("base64");
  const signature = sign(encoded);
  const cookieValue = `${encoded}.${signature}`;

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, cookieValue, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_MAX_AGE,
    path: "/",
  });

  await db.user.update({
    where: { id: userId },
    data: { lastLoginAt: new Date() },
  });
}

export async function getSession(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const cookie = cookieStore.get(SESSION_COOKIE);
    if (!cookie?.value) return null;

    const parts = cookie.value.split(".");
    if (parts.length !== 2) return null;

    const [encoded, signature] = parts;

    try {
      if (!verifySignature(encoded, signature)) return null;
    } catch {
      return null;
    }

    const payload = JSON.parse(
      Buffer.from(encoded, "base64").toString("utf-8"),
    );

    if (!payload.userId || !payload.expiresAt) return null;
    if (Date.now() > payload.expiresAt) return null;

    return {
      id: payload.userId,
      email: payload.email,
      name: payload.name,
      role: payload.role,
      organizationId: payload.organizationId,
    };
  } catch {
    return null;
  }
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export type LoginResult = {
  success?: boolean;
  error?: string;
};

export async function login(
  _prevState: LoginResult | null,
  formData: FormData,
): Promise<LoginResult> {
  const email = (formData.get("email") as string)?.trim();
  const password = (formData.get("password") as string)?.trim();

  if (!email || !password) {
    return { error: "Email et mot de passe requis" };
  }

  try {
    const user = await db.user.findUnique({
      where: { email },
    });

    if (!user || !user.isActive) {
      return { error: "Identifiants incorrects" };
    }

    // Rate limiting: check if account is locked
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      const minutesLeft = Math.ceil((user.lockedUntil.getTime() - Date.now()) / 60000);
      return { error: `Compte verrouillé. Réessayez dans ${minutesLeft} minute(s).` };
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      const attempts = (user.loginAttempts || 0) + 1;
      const MAX_ATTEMPTS = 5;
      const LOCKOUT_MINUTES = 15;

      const updateData: { loginAttempts: number; lockedUntil?: Date } = {
        loginAttempts: attempts,
      };

      if (attempts >= MAX_ATTEMPTS) {
        updateData.lockedUntil = new Date(Date.now() + LOCKOUT_MINUTES * 60 * 1000);
      }

      await db.user.update({ where: { id: user.id }, data: updateData });

      if (attempts >= MAX_ATTEMPTS) {
        return { error: `Trop de tentatives. Compte verrouillé pour ${LOCKOUT_MINUTES} minutes.` };
      }

      return { error: `Identifiants incorrects (${MAX_ATTEMPTS - attempts} tentative(s) restante(s))` };
    }

    // Reset attempts on successful login
    await db.user.update({
      where: { id: user.id },
      data: { loginAttempts: 0, lockedUntil: null },
    });

    await createSession(user.id);

    await db.auditLog.create({
      data: {
        actorId: user.id,
        actorName: user.name,
        action: "LOGIN",
        resource: "Session",
        details: `Connexion réussie pour ${user.email}`,
      },
    });

    return { success: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes("ECONNREFUSED") || msg.includes("connect")) {
      return { error: "Base de données non disponible" };
    }
    return { error: "Erreur de connexion" };
  }
}

export async function logout(): Promise<void> {
  const session = await getSession();
  if (session) {
    try {
      await db.auditLog.create({
        data: {
          actorId: session.id,
          actorName: session.name,
          action: "LOGOUT",
          resource: "Session",
          details: `Déconnexion de ${session.email}`,
        },
      });
    } catch {
      // Audit log failure shouldn't block logout
    }
  }
  await destroySession();
}
