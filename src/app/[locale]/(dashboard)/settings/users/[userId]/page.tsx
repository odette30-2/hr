import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import { UserProfileClient } from "./_components/user-profile-client";
import { getPermissions } from "@/lib/rbac";

type Props = { params: Promise<{ userId: string }> };

export default async function UserProfilePage({ params }: Props) {
  const { userId } = await params;

  const user = await db.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      organizationId: true,
      isActive: true,
      lastLoginAt: true,
      createdAt: true,
    },
  });

  if (!user) notFound();

  const orgName = user.organizationId
    ? (await db.organization.findUnique({
        where: { id: user.organizationId },
        select: { name: true },
      }))?.name ?? "—"
    : "—";

  const permissions = getPermissions(user.role);

  return (
    <UserProfileClient
      user={{
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        organization: orgName,
        isActive: user.isActive,
        lastLogin: user.lastLoginAt?.toLocaleDateString("fr-DZ", { dateStyle: "short" }) ?? "—",
        createdAt: user.createdAt.toLocaleDateString("fr-DZ", { dateStyle: "short" }),
      }}
      permissions={permissions}
    />
  );
}
