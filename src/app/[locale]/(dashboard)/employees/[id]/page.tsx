import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, User, Phone, Briefcase, AlertCircle, Pencil } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { getEmployeeById } from "@/lib/queries/employees";
import { notFound } from "next/navigation";

const statusVariant: Record<string, "success" | "warning" | "danger" | "muted"> = {
  ACTIF: "success",
  EN_CONGE: "warning",
  DETACHE: "muted",
  SUSPENDU: "danger",
  RETRAITE: "muted",
  DECEDE: "muted",
};

const statusLabel: Record<string, string> = {
  ACTIF: "Actif",
  EN_CONGE: "En congé",
  DETACHE: "Détaché",
  SUSPENDU: "Suspendu",
  RETRAITE: "Retraité",
  DECEDE: "Décédé",
};

const maritalLabel: Record<string, string> = {
  CELIBATAIRE: "Célibataire",
  MARIE: "Marié(e)",
  DIVORCE: "Divorcé(e)",
  VEUF: "Veuf / Veuve",
};

function Field({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
        {label}
      </p>
      <p className="mt-0.5 text-sm font-medium text-gray-900">
        {value || "—"}
      </p>
    </div>
  );
}

export default async function EmployeeProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const t = await getTranslations("employees");
  const { data: emp, dbConnected } = await getEmployeeById(id);

  if (!dbConnected) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/employees">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <PageHeader title={t("profile")} subtitle={id} />
        </div>
        <div className="flex items-start gap-3 rounded-lg bg-amber-50 p-4">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
          <div className="text-sm">
            <p className="font-semibold text-amber-800">
              Base de données non connectée
            </p>
            <p className="mt-0.5 text-amber-700">
              Configurez <code className="rounded bg-amber-100 px-1 font-mono">DATABASE_URL</code> dans{" "}
              <code className="rounded bg-amber-100 px-1 font-mono">.env</code>.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!emp) notFound();

  const initials = `${emp.firstName[0]}${emp.lastName[0]}`.toUpperCase();

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/employees">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <PageHeader
          title={`${emp.firstName} ${emp.lastName}`}
          subtitle={`${t("columns.matricule")}: ${emp.matricule}`}
          action={
            <div className="flex items-center gap-2">
              <Badge variant={statusVariant[emp.status] ?? "muted"}>
                {statusLabel[emp.status] ?? emp.status}
              </Badge>
              <Link href={`/employees/${emp.matricule}/edit`}>
                <Button variant="secondary" size="sm">
                  <Pencil className="h-3.5 w-3.5" />
                  Modifier
                </Button>
              </Link>
            </div>
          }
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* ── Profile summary card ──────────────────────────────── */}
        <Card className="lg:col-span-1">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-500 text-2xl font-bold text-white">
              {initials}
            </div>
            <h3 className="mt-4 text-lg font-bold text-gray-900">
              {emp.firstName} {emp.lastName}
            </h3>
            {emp.firstNameAr && emp.lastNameAr && (
              <p className="text-sm text-gray-500" dir="rtl">
                {emp.firstNameAr} {emp.lastNameAr}
              </p>
            )}
            <p className="mt-1 text-sm text-gray-500">
              {emp.grade.name}
            </p>
            <Badge variant={statusVariant[emp.status] ?? "muted"} className="mt-2">
              {statusLabel[emp.status] ?? emp.status}
            </Badge>
            {emp.positionTitle && (
              <p className="mt-3 text-xs text-gray-400">{emp.positionTitle}</p>
            )}
          </div>
        </Card>

        {/* ── Details ───────────────────────────────────────────── */}
        <div className="space-y-6 lg:col-span-2">
          {/* Identity */}
          <Card>
            <CardHeader icon={<User className="h-4 w-4" />} title="Identité" />
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Nom" value={emp.lastName} />
              <Field label="Prénom" value={emp.firstName} />
              <Field label="Genre" value={emp.gender === "M" ? "Masculin" : "Féminin"} />
              <Field label="Date de naissance" value={emp.dateOfBirth} />
              <Field label="Lieu de naissance" value={emp.placeOfBirth} />
              <Field label="NIN" value={emp.nationalId} />
              <Field label="Nationalité" value={emp.nationality} />
              <Field
                label="Situation familiale"
                value={maritalLabel[emp.maritalStatus] ?? emp.maritalStatus}
              />
              <Field label="Enfants" value={String(emp.childrenCount)} />
            </div>
          </Card>

          {/* Contact */}
          <Card>
            <CardHeader icon={<Phone className="h-4 w-4" />} title="Coordonnées" />
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Téléphone" value={emp.phone} />
              <Field label="Email" value={emp.personalEmail} />
              <Field label="Wilaya" value={emp.wilaya} />
              <Field label="Commune" value={emp.commune} />
              <Field label="Adresse" value={emp.address} />
            </div>
          </Card>

          {/* Professional */}
          <Card>
            <CardHeader icon={<Briefcase className="h-4 w-4" />} title="Position professionnelle" />
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label={t("columns.matricule")} value={emp.matricule} />
              <Field label={t("columns.grade")} value={`${emp.grade.code} — ${emp.grade.name}`} />
              <Field
                label="Échelon"
                value={
                  emp.echelon
                    ? `Échelon ${emp.echelon.number} (Indice ${emp.echelon.indice})`
                    : null
                }
              />
              <Field label={t("columns.department")} value={emp.organization.name} />
              <Field label="Date de recrutement" value={emp.hireDate} />
              <Field label="Poste" value={emp.positionTitle} />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
