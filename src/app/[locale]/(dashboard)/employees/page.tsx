import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { Plus, AlertCircle, Download } from "lucide-react";
import { getEmployees } from "@/lib/queries/employees";
import { EmployeesTable } from "./_components/employees-table";

export default async function EmployeesPage() {
  const t = await getTranslations("employees");
  const { data, dbConnected } = await getEmployees();

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title={t("title")}
        subtitle={t("subtitle")}
        action={
          <div className="flex items-center gap-2">
            <a href="/api/export/employees" download>
              <Button variant="secondary" size="sm">
                <Download className="h-4 w-4" />
                CSV
              </Button>
            </a>
            <Link href="/employees/new">
              <Button>
                <Plus className="h-4 w-4" />
                {t("addEmployee")}
              </Button>
            </Link>
          </div>
        }
      />

      {!dbConnected && (
        <div className="flex items-start gap-3 rounded-lg bg-amber-50 p-4">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
          <div className="text-sm">
            <p className="font-semibold text-amber-800">
              Base de données non connectée
            </p>
            <p className="mt-0.5 text-amber-700">
              Configurez{" "}
              <code className="rounded bg-amber-100 px-1 font-mono">
                DATABASE_URL
              </code>{" "}
              dans{" "}
              <code className="rounded bg-amber-100 px-1 font-mono">.env</code>{" "}
              puis exécutez{" "}
              <code className="rounded bg-amber-100 px-1 font-mono">
                npm run db:migrate &amp;&amp; npm run db:seed
              </code>
              .
            </p>
          </div>
        </div>
      )}

      <Card>
        <EmployeesTable data={data} />
      </Card>
    </div>
  );
}
