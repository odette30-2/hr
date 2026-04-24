import { getSession } from "@/lib/auth";

export async function getActor(): Promise<{ id: string | null; name: string }> {
  const session = await getSession();
  return {
    id: session?.id ?? null,
    name: session?.name ?? "System",
  };
}
