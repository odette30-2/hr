"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { getActor } from "@/lib/helpers/session-actor";
import { getSession } from "@/lib/auth";
import { requirePermission } from "@/lib/rbac";
import { announcementSchema, parseForm } from "@/lib/validation";

export type AnnouncementActionState = {
  success?: boolean;
  error?: string;
} | null;

export async function createAnnouncement(
  _prevState: AnnouncementActionState,
  formData: FormData,
): Promise<AnnouncementActionState> {
  const session = await getSession();
  requirePermission(session, "announcements.write");

  const parsed = parseForm(announcementSchema, formData);
  if (!parsed.success) {
    return { error: Object.values(parsed.fieldErrors).join(", ") };
  }
  const { title, body, audience, priority } = parsed.data;
  const pinned = formData.get("pinned") === "on";

  try {
    const actor = await getActor();

    await db.announcement.create({
      data: {
        title,
        body,
        audience,
        priority,
        pinned,
        authorId: actor.id,
        authorName: actor.name,
      },
    });

    await db.auditLog.create({
      data: {
        actorId: actor.id,
        actorName: actor.name,
        action: "CREATE",
        resource: "Announcement",
        details: `Annonce publiée: ${title}`,
      },
    });

    revalidatePath("/[locale]/(dashboard)/announcements", "page");
    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Erreur" };
  }
}

export async function deleteAnnouncement(id: string): Promise<AnnouncementActionState> {
  const session = await getSession();
  requirePermission(session, "announcements.write");

  try {
    const actor = await getActor();

    await db.announcement.delete({ where: { id } });

    await db.auditLog.create({
      data: {
        actorId: actor.id,
        actorName: actor.name,
        action: "DELETE",
        resource: "Announcement",
        resourceId: id,
        details: "Annonce supprimée",
      },
    });

    revalidatePath("/[locale]/(dashboard)/announcements", "page");
    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Erreur" };
  }
}

export async function toggleAnnouncementPin(id: string): Promise<AnnouncementActionState> {
  const session = await getSession();
  requirePermission(session, "announcements.write");

  try {
    const ann = await db.announcement.findUnique({ where: { id } });
    if (!ann) return { error: "Annonce introuvable" };

    await db.announcement.update({
      where: { id },
      data: { pinned: !ann.pinned },
    });

    revalidatePath("/[locale]/(dashboard)/announcements", "page");
    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Erreur" };
  }
}
