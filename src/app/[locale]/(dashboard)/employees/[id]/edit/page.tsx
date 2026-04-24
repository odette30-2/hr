import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { ArrowLeft } from "lucide-react";
import { getEmployeeById, getGradesWithEchelons, getOrganizations } from "@/lib/queries/employees";
import { notFound } from "next/navigation";
import { EditEmployeeForm } from "./_components/edit-employee-form";

export default async function EditEmployeePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const t = await getTranslations("employees");

  const [{ data: emp, dbConnected }, grades, organizations] = await Promise.all([
    getEmployeeById(id),
    getGradesWithEchelons(),
    getOrganizations(),
  ]);

  if (!dbConnected || !emp) notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href={`/employees/${id}`}>
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <PageHeader
          title={`${t("edit")} — ${emp.firstName} ${emp.lastName}`}
          subtitle={emp.matricule}
        />
      </div>

      <EditEmployeeForm
        employee={emp}
        grades={grades}
        organizations={organizations}
      />
    </div>
  );
}
