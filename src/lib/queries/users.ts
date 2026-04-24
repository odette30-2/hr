import { db } from "@/lib/db";

export type UserRow = {
  id: string;
  name: string;
  email: string;
  role: string;
  organizationId: string | null;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
};

export async function getUsers(): Promise<{
  data: UserRow[];
  dbConnected: boolean;
}> {
  try {
    const users = await db.user.findMany({
      orderBy: { createdAt: "desc" },
    });

    return {
      dbConnected: true,
      data: users.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        organizationId: u.organizationId,
        isActive: u.isActive,
        lastLoginAt: u.lastLoginAt?.toLocaleString("fr-DZ") ?? null,
        createdAt: u.createdAt.toISOString(),
      })),
    };
  } catch {
    return { dbConnected: false, data: [] };
  }
}
