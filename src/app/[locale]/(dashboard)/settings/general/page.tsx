import { getSettings } from "@/lib/queries/settings";
import { GeneralSettingsClient } from "./_components/general-settings-client";

export default async function GeneralSettingsPage() {
  const settings = await getSettings();
  return <GeneralSettingsClient settings={settings} />;
}
