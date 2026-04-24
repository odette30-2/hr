import { getTranslations } from "next-intl/server";
import { getUsers } from "@/lib/queries/users";
import { UsersPageClient } from "./_components/users-page-client";

export default async function UsersRolesPage() {
  const t = await getTranslations("usersPage");
  const { data: users, dbConnected } = await getUsers();

  return <UsersPageClient users={users} dbConnected={dbConnected} />;
}
