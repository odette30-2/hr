import { getSettings } from "@/lib/queries/settings";
import { SecuritySettingsClient } from "./_components/security-settings-client";

export default async function SecurityPage() {
  const settings = await getSettings();
  return <SecuritySettingsClient settings={settings} />;
}
