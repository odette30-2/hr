import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { ArrowLeft } from "lucide-react";
import { getGradesWithEchelons, getOrganizations } from "@/lib/queries/employees";
import { NewEmployeeForm } from "./_components/new-employee-form";

export default async function NewEmployeePage() {
  const t = await getTranslations("employees");

  const [grades, organizations] = await Promise.all([
    getGradesWithEchelons(),
    getOrganizations(),
  ]);

  const dbConnected = grades.length > 0 || organizations.length > 0;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/employees">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <PageHeader
          title={t("newEmployee")}
          subtitle={t("newEmployeeDesc")}
        />
      </div>

      <NewEmployeeForm
        grades={grades}
        organizations={organizations}
        dbConnected={dbConnected}
      />
    </div>
  );
}
