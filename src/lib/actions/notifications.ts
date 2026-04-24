"use server";

import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function markNotificationRead(id: string): Promise<void> {
  const session = await getSession();
  if (!session) return;

  await db.notification.updateMany({
    where: { id, userId: session.id },
    data: { read: true },
  });

  revalidatePath("/[locale]/(dashboard)", "layout");
}

export async function markAllNotificationsRead(): Promise<void> {
  const session = await getSession();
  if (!session) return;

  await db.notification.updateMany({
    where: { userId: session.id, read: false },
    data: { read: true },
  });

  revalidatePath("/[locale]/(dashboard)", "layout");
}

export async function createNotification(
  userId: string,
  title: string,
  body: string,
  href?: string,
): Promise<void> {
  await db.notification.create({
    data: { userId, title, body, href: href || null },
  });
}
