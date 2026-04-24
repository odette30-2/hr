import { getDocumentTemplates } from "@/lib/queries/templates";
import { TemplatesClient } from "./_components/templates-client";

export default async function TemplatesPage() {
  const { data } = await getDocumentTemplates();
  return <TemplatesClient templates={data} />;
}
