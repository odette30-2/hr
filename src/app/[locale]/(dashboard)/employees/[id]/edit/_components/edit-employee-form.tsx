"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { updateEmployee } from "@/lib/actions/employees";
import { Link } from "@/i18n/navigation";
import type { EmployeeDetail, GradeWithEchelons, OrgOption } from "@/lib/queries/employees";
import { User, Phone, Briefcase, AlertCircle, CheckCircle2 } from "lucide-react";

const GENDER_OPTIONS = [
  { value: "M", label: "Masculin" },
  { value: "F", label: "Féminin" },
];

const MARITAL_OPTIONS = [
  { value: "CELIBATAIRE", label: "Célibataire" },
  { value: "MARIE", label: "Marié(e)" },
  { value: "DIVORCE", label: "Divorcé(e)" },
  { value: "VEUF", label: "Veuf / Veuve" },
];

const STATUS_OPTIONS = [
  { value: "ACTIF", label: "Actif" },
  { value: "DETACHE", label: "Détaché" },
  { value: "EN_CONGE", label: "En congé" },
  { value: "SUSPENDU", label: "Suspendu" },
  { value: "RETRAITE", label: "Retraité" },
];

interface Props {
  employee: EmployeeDetail;
  grades: GradeWithEchelons[];
  organizations: OrgOption[];
}

export function EditEmployeeForm({ employee, grades, organizations }: Props) {
  const t = useTranslations("employees");
  const tc = useTranslations("common");

  const [state, action, pending] = useActionState(updateEmployee, null);
  const [selectedGradeId, setSelectedGradeId] = useState(employee.grade.id);

  const errs = state?.fieldErrors ?? {};

  const echelons = selectedGradeId
    ? (grades.find((g) => g.id === selectedGradeId)?.echelons ?? [])
    : [];

  const gradeOptions = grades.map((g) => ({
    value: g.id,
    label: `${g.code} – ${g.name}`,
  }));

  const echelonOptions = echelons.map((e) => ({
    value: e.id,
    label: `Échelon ${e.number} (Indice ${e.indice})`,
  }));

  const orgOptions = organizations.map((o) => ({ value: o.id, label: o.name }));

  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="id" value={employee.id} />

      {state?.error && (
        <div className="flex items-start gap-3 rounded-lg bg-red-50 p-4">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
          <p className="text-sm font-medium text-red-700">{state.error}</p>
        </div>
      )}

      {state?.success && (
        <div className="flex items-center gap-3 rounded-lg bg-emerald-50 p-4">
          <CheckCircle2 className="h-5 w-5 text-emerald-500" />
          <p className="text-sm font-medium text-emerald-700">Profil mis à jour avec succès.</p>
        </div>
      )}

      <Card>
        <CardHeader icon={<User className="h-4 w-4" />} title="Identité" />
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Input name="lastName" label="Nom de famille *" defaultValue={employee.lastName} error={errs.lastName} />
          <Input name="firstName" label="Prénom *" defaultValue={employee.firstName} error={errs.firstName} />
          <Input name="lastNameAr" label="الاسم (Nom en arabe)" defaultValue={employee.lastNameAr || ""} dir="rtl" />
          <Input name="firstNameAr" label="اللقب (Prénom en arabe)" defaultValue={employee.firstNameAr || ""} dir="rtl" />
          <Select name="gender" label="Genre *" options={GENDER_OPTIONS} defaultValue={employee.gender} error={errs.gender} />
          <Select name="maritalStatus" label="Situation familiale *" options={MARITAL_OPTIONS} defaultValue={employee.maritalStatus} error={errs.maritalStatus} />
          <Input name="dateOfBirth" label="Date de naissance *" type="date" defaultValue={employee.dateOfBirth} error={errs.dateOfBirth} />
          <Input name="placeOfBirth" label="Lieu de naissance *" defaultValue={employee.placeOfBirth} error={errs.placeOfBirth} />
          <Input name="nationalId" label="NIN *" defaultValue={employee.nationalId} maxLength={18} error={errs.nationalId} className="sm:col-span-2" />
          <Input name="nationality" label="Nationalité" defaultValue={employee.nationality} />
          <Input name="childrenCount" label="Nombre d'enfants" type="number" min={0} defaultValue={String(employee.childrenCount)} />
        </div>
      </Card>

      <Card>
        <CardHeader icon={<Phone className="h-4 w-4" />} title="Coordonnées" />
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Input name="phone" label="Téléphone" type="tel" defaultValue={employee.phone || ""} />
          <Input name="personalEmail" label="Email personnel" type="email" defaultValue={employee.personalEmail || ""} />
          <Input name="wilaya" label="Wilaya" defaultValue={employee.wilaya || ""} />
          <Input name="commune" label="Commune" defaultValue={employee.commune || ""} />
          <Input name="address" label="Adresse complète" defaultValue={employee.address || ""} className="sm:col-span-2" />
        </div>
      </Card>

      <Card>
        <CardHeader icon={<Briefcase className="h-4 w-4" />} title="Position professionnelle" />
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Input name="positionTitle" label="Intitulé du poste" defaultValue={employee.positionTitle || ""} />
          <Select name="status" label="Statut" options={STATUS_OPTIONS} defaultValue={employee.status} />
          <Select
            name="gradeId"
            label={`${t("columns.grade")} *`}
            options={gradeOptions}
            defaultValue={employee.grade.id}
            error={errs.gradeId}
            onChange={(e) => setSelectedGradeId(e.target.value)}
          />
          <Select
            name="echelonId"
            label="Échelon"
            options={echelonOptions}
            defaultValue={employee.echelon?.id || ""}
            placeholder={selectedGradeId ? "— Sélectionner —" : "Choisissez d'abord un grade"}
          />
          <Select
            name="organizationId"
            label={`${t("columns.department")} *`}
            options={orgOptions}
            defaultValue={employee.organization.id}
            error={errs.organizationId}
            className="sm:col-span-2"
          />
        </div>
      </Card>

      <div className="flex items-center justify-end gap-3 rounded-lg bg-gray-50 px-4 py-3">
        <p className="mr-auto text-xs text-gray-400">* Champs obligatoires</p>
        <Link href={`/employees/${employee.matricule}`} className="text-sm font-medium text-gray-600 hover:text-gray-900">
          {tc("cancel")}
        </Link>
        <Button type="submit" disabled={pending}>
          {pending ? "Enregistrement…" : tc("save")}
        </Button>
      </div>
    </form>
  );
}
