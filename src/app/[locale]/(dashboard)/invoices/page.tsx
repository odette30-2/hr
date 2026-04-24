import { getInvoices } from "@/lib/queries/invoices";
import { InvoicesPageClient } from "./_components/invoices-page-client";

export default async function InvoicesPage() {
  const { data, stats, total } = await getInvoices();

  return <InvoicesPageClient invoices={data} stats={stats} total={total} />;
}
