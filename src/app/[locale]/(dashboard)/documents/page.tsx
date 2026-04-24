import { getTranslations } from "next-intl/server";
import { getDocuments } from "@/lib/queries/documents";
import { getActiveEmployees } from "@/lib/queries/leave";
import { DocumentsPageClient } from "./_components/documents-page-client";

export default async function DocumentsPage() {
  const t = await getTranslations("documentsPage");
  const [{ data: docs, dbConnected }, employees] = await Promise.all([
    getDocuments(),
    getActiveEmployees(),
  ]);

  return <DocumentsPageClient docs={docs} employees={employees} dbConnected={dbConnected} />;
}
