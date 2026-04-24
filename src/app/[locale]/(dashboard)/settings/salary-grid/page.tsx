import { getTranslations } from "next-intl/server";
import { getGradesWithEchelons } from "@/lib/queries/employees";
import { SalaryGridClient } from "./_components/salary-grid-client";

export default async function SalaryGridPage() {
  const t = await getTranslations("salaryGridPage");
  const grades = await getGradesWithEchelons();

  return <SalaryGridClient grades={grades} />;
}
