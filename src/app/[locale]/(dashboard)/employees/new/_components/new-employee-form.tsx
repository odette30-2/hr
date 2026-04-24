"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { createEmployee } from "@/lib/actions/employees";
import { Link } from "@/i18n/navigation";
import type { GradeWithEchelons, OrgOption } from "@/lib/queries/employees";
import {
  User,
  Phone,
  Briefcase,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

// ─── Option constants ─────────────────────────────────────────────────────────

const GENDER_OPTIONS = [
  { value: "M", label: "Masculin" },
  { value: "F", label: "Féminin" },
];

const MARITAL_OPTIONS = [
  { value: "CELIBATAIRE", label: "Célibataire" },
  { value: "MARIE",       label: "Marié(e)" },
  { value: "DIVORCE",     label: "Divorcé(e)" },
  { value: "VEUF",        label: "Veuf / Veuve" },
];

const STATUS_OPTIONS = [
  { value: "ACTIF",     label: "Actif" },
  { value: "DETACHE",   label: "Détaché" },
  { value: "EN_CONGE",  label: "En congé" },
  { value: "SUSPENDU",  label: "Suspendu" },
  { value: "RETRAITE",  label: "Retraité" },
];

// ─── Props ────────────────────────────────────────────────────────────────────

interface Props {
  grades: GradeWithEchelons[];
  organizations: OrgOption[];
  dbConnected: boolean;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function NewEmployeeForm({ grades, organizations, dbConnected }: Props) {
  const t  = useTranslations("employees");
  const tc = useTranslations("common");

  const [state, action, pending] = useActionState(createEmployee, null);
  const [selectedGradeId, setSelectedGradeId] = useState("");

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

  const orgOptions = organizations.map((o) => ({
    value: o.id,
    label: o.name,
  }));

  return (
    <form action={action} className="space-y-6">

      {/* ── DB not connected banner ─────────────────────────────────────── */}
      {!dbConnected && (
        <div className="flex items-start gap-3 rounded-lg bg-amber-50 p-4">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
          <div className="text-sm">
            <p className="font-semibold text-amber-800">Base de données non connectée</p>
            <p className="mt-0.5 text-amber-700">
              Ajoutez <code className="rounded bg-amber-100 px-1 font-mono">DATABASE_URL</code> dans{" "}
              <code className="rounded bg-amber-100 px-1 font-mono">.env</code> puis exécutez{" "}
              <code className="rounded bg-amber-100 px-1 font-mono">npm run db:migrate</code>.
            </p>
          </div>
        </div>
      )}

      {/* ── Server error ────────────────────────────────────────────────── */}
      {state?.error && (
        <div className="flex items-start gap-3 rounded-lg bg-red-50 p-4">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
          <p className="text-sm font-medium text-red-700">{state.error}</p>
        </div>
      )}

      {/* ── Success (shouldn't normally show — redirect fires first) ────── */}
      {state?.success && (
        <div className="flex items-center gap-3 rounded-lg bg-emerald-50 p-4">
          <CheckCircle2 className="h-5 w-5 text-emerald-500" />
          <p className="text-sm font-medium text-emerald-700">Employé créé avec succès.</p>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════
          SECTION 1 — Identité
      ════════════════════════════════════════════════════════════════════ */}
      <Card>
        <CardHeader
          icon={<User className="h-4 w-4" />}
          title="Identité"
        />
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Input
            name="lastName"
            label="Nom de famille *"
            placeholder="BENALI"
            defaultValue=""
            error={errs.lastName}
            autoFocus
          />
          <Input
            name="firstName"
            label="Prénom *"
            placeholder="Amina"
            defaultValue=""
            error={errs.firstName}
          />
          <Input
            name="lastNameAr"
            label="الاسم (Nom en arabe)"
            placeholder="بن علي"
            dir="rtl"
            defaultValue=""
          />
          <Input
            name="firstNameAr"
            label="اللقب (Prénom en arabe)"
            placeholder="أمينة"
            dir="rtl"
            defaultValue=""
          />
          <Select
            name="gender"
            label="Genre *"
            placeholder="— Sélectionner —"
            options={GENDER_OPTIONS}
            error={errs.gender}
            defaultValue=""
          />
          <Select
            name="maritalStatus"
            label="Situation familiale *"
            placeholder="— Sélectionner —"
            options={MARITAL_OPTIONS}
            error={errs.maritalStatus}
            defaultValue=""
          />
          <Input
            name="dateOfBirth"
            label="Date de naissance *"
            type="date"
            error={errs.dateOfBirth}
          />
          <Input
            name="placeOfBirth"
            label="Lieu de naissance *"
            placeholder="Alger"
            defaultValue=""
            error={errs.placeOfBirth}
          />
          <Input
            name="nationalId"
            label="NIN (Numéro d'identification nationale) *"
            placeholder="18 chiffres"
            maxLength={18}
            defaultValue=""
            error={errs.nationalId}
            className="sm:col-span-2"
          />
          <Input
            name="nationality"
            label="Nationalité"
            placeholder="DZ"
            defaultValue="DZ"
          />
          <Input
            name="childrenCount"
            label="Nombre d'enfants"
            type="number"
            min={0}
            defaultValue="0"
          />
        </div>
      </Card>

      {/* ════════════════════════════════════════════════════════════════════
          SECTION 2 — Coordonnées
      ════════════════════════════════════════════════════════════════════ */}
      <Card>
        <CardHeader
          icon={<Phone className="h-4 w-4" />}
          title="Coordonnées"
        />
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Input
            name="phone"
            label="Téléphone"
            type="tel"
            placeholder="0555 xx xx xx"
            defaultValue=""
          />
          <Input
            name="personalEmail"
            label="Email personnel"
            type="email"
            placeholder="amina@example.com"
            defaultValue=""
          />
          <Input
            name="wilaya"
            label="Wilaya"
            placeholder="Alger"
            defaultValue=""
            className="sm:col-span-2"
          />
          <Input
            name="commune"
            label="Commune"
            placeholder="Sidi M'Hamed"
            defaultValue=""
          />
          <Input
            name="address"
            label="Adresse complète"
            placeholder="12 rue des Frères Mentouri, Alger"
            defaultValue=""
          />
        </div>
      </Card>

      {/* ════════════════════════════════════════════════════════════════════
          SECTION 3 — Position professionnelle
      ════════════════════════════════════════════════════════════════════ */}
      <Card>
        <CardHeader
          icon={<Briefcase className="h-4 w-4" />}
          title="Position professionnelle"
        />
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Input
            name="hireDate"
            label="Date de recrutement *"
            type="date"
            error={errs.hireDate}
          />
          <Input
            name="positionTitle"
            label="Intitulé du poste"
            placeholder="Chef de bureau"
            defaultValue=""
          />
          <Select
            name="gradeId"
            label={`${t("columns.grade")} *`}
            placeholder="— Sélectionner un grade —"
            options={gradeOptions}
            error={errs.gradeId}
            defaultValue=""
            onChange={(e) => setSelectedGradeId(e.target.value)}
            disabled={grades.length === 0}
          />
          <Select
            name="echelonId"
            label="Échelon"
            placeholder={
              selectedGradeId
                ? "— Sélectionner un échelon —"
                : "Choisissez d'abord un grade"
            }
            options={echelonOptions}
            defaultValue=""
            disabled={echelons.length === 0}
          />
          <Select
            name="organizationId"
            label={`${t("columns.department")} *`}
            placeholder="— Sélectionner une direction —"
            options={orgOptions}
            error={errs.organizationId}
            defaultValue=""
            disabled={organizations.length === 0}
            className="sm:col-span-2"
          />
          <Select
            name="status"
            label="Statut"
            options={STATUS_OPTIONS}
            defaultValue="ACTIF"
          />
        </div>
      </Card>

      {/* ── Actions ────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-end gap-3 rounded-lg bg-gray-50 px-4 py-3">
        <p className="mr-auto text-xs text-gray-400">* Champs obligatoires</p>
        <Link href="/employees" className="text-sm font-medium text-gray-600 hover:text-gray-900">
          {tc("cancel")}
        </Link>
        <Button type="submit" disabled={pending}>
          {pending ? "Enregistrement…" : tc("save")}
        </Button>
      </div>
    </form>
  );
}
