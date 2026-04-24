"use server";

import { db } from "@/lib/db";
import { redirect } from "@/i18n/navigation";
import { getLocale } from "next-intl/server";
import { getActor } from "@/lib/helpers/session-actor";
import { getSession } from "@/lib/auth";
import { requirePermission } from "@/lib/rbac";

// ─── Types ────────────────────────────────────────────────────────────────────

export type EmployeeActionState = {
  success?: boolean;
  error?: string;
  fieldErrors?: Partial<Record<string, string>>;
} | null;

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Generate a unique matricule: AGT-YYYY-NNNN */
async function generateMatricule(): Promise<string> {
  const year = new Date().getFullYear();
  const count = await db.employee.count();
  return `AGT-${year}-${String(count + 1).padStart(4, "0")}`;
}

function required(value: FormDataEntryValue | null, label: string) {
  const str = (value as string | null)?.trim();
  if (!str) return `${label} est requis`;
  return null;
}

// ─── createEmployee ───────────────────────────────────────────────────────────

export async function createEmployee(
  prevState: EmployeeActionState,
  formData: FormData,
): Promise<EmployeeActionState> {
  const session = await getSession();
  requirePermission(session, "employees.write");

  // ── Extract fields
  const lastName      = (formData.get("lastName")      as string)?.trim();
  const firstName     = (formData.get("firstName")     as string)?.trim();
  const lastNameAr    = (formData.get("lastNameAr")    as string)?.trim() || null;
  const firstNameAr   = (formData.get("firstNameAr")   as string)?.trim() || null;
  const gender        = (formData.get("gender")        as string)?.trim();
  const dateOfBirth   = (formData.get("dateOfBirth")   as string)?.trim();
  const placeOfBirth  = (formData.get("placeOfBirth")  as string)?.trim();
  const nationalId    = (formData.get("nationalId")    as string)?.trim();
  const nationality   = (formData.get("nationality")   as string)?.trim() || "DZ";
  const maritalStatus = (formData.get("maritalStatus") as string)?.trim();
  const childrenCount = parseInt(formData.get("childrenCount") as string) || 0;
  const personalEmail = (formData.get("personalEmail") as string)?.trim() || null;
  const phone         = (formData.get("phone")         as string)?.trim() || null;
  const address       = (formData.get("address")       as string)?.trim() || null;
  const wilaya        = (formData.get("wilaya")        as string)?.trim() || null;
  const commune       = (formData.get("commune")       as string)?.trim() || null;
  const hireDate      = (formData.get("hireDate")      as string)?.trim();
  const positionTitle = (formData.get("positionTitle") as string)?.trim() || null;
  const gradeId       = (formData.get("gradeId")       as string)?.trim();
  const echelonId     = (formData.get("echelonId")     as string)?.trim() || null;
  const organizationId = (formData.get("organizationId") as string)?.trim();
  const status        = (formData.get("status")        as string)?.trim() || "ACTIF";

  // ── Validate
  const fieldErrors: Record<string, string> = {};
  const addError = (field: string, msg: string | null) => { if (msg) fieldErrors[field] = msg; };

  addError("lastName",       required(lastName, "Le nom"));
  addError("firstName",      required(firstName, "Le prénom"));
  addError("gender",         required(gender, "Le genre"));
  addError("dateOfBirth",    required(dateOfBirth, "La date de naissance"));
  addError("placeOfBirth",   required(placeOfBirth, "Le lieu de naissance"));
  addError("nationalId",     required(nationalId, "Le NIN"));
  addError("maritalStatus",  required(maritalStatus, "La situation familiale"));
  addError("hireDate",       required(hireDate, "La date de recrutement"));
  addError("gradeId",        required(gradeId, "Le grade"));
  addError("organizationId", required(organizationId, "La direction/service"));

  if (nationalId && nationalId.length !== 18) {
    fieldErrors.nationalId = "Le NIN doit comporter 18 caractères";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  // ── Persist
  let matricule: string;

  try {
    matricule = await generateMatricule();

    await db.employee.create({
      data: {
        matricule,
        lastName:      lastName!,
        firstName:     firstName!,
        lastNameAr,
        firstNameAr,
        gender:        gender as "M" | "F",
        dateOfBirth:   new Date(dateOfBirth!),
        placeOfBirth:  placeOfBirth!,
        nationalId:    nationalId!,
        nationality,
        maritalStatus: maritalStatus as "CELIBATAIRE" | "MARIE" | "DIVORCE" | "VEUF",
        childrenCount,
        personalEmail,
        phone,
        address,
        wilaya,
        commune,
        hireDate:      new Date(hireDate!),
        positionTitle,
        gradeId:       gradeId!,
        echelonId:     echelonId || null,
        organizationId: organizationId!,
        status:        status as "ACTIF",
      },
    });

    const actor = await getActor();
    await db.auditLog.create({
      data: {
        actorId: actor.id,
        actorName: actor.name,
        action: "CREATE",
        resource: "Employee",
        resourceId: matricule,
        details: `Nouveau profil créé: ${firstName} ${lastName} (${matricule})`,
      },
    });

  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);

    // Unique constraint on nationalId
    if (msg.includes("nationalId")) {
      return { fieldErrors: { nationalId: "Ce NIN est déjà enregistré dans le système" } };
    }

    // DB not connected (no DATABASE_URL or tables don't exist yet)
    if (
      msg.includes("ECONNREFUSED") ||
      msg.includes("does not exist") ||
      msg.includes("relation") ||
      msg.includes("connect")
    ) {
      return {
        error:
          "Base de données non disponible. Configurez DATABASE_URL dans .env puis exécutez : npm run db:migrate && npm run db:seed",
      };
    }

    return { error: `Erreur inattendue : ${msg}` };
  }

  // Redirect outside try/catch (redirect() throws internally)
  const locale = await getLocale();
  redirect({ href: `/employees/${matricule}`, locale });

  // redirect() always throws — this line is unreachable but satisfies the TS return type.
  return null;
}

// ─── updateEmployee ──────────────────────────────────────────────────────────

export async function updateEmployee(
  prevState: EmployeeActionState,
  formData: FormData,
): Promise<EmployeeActionState> {
  const session = await getSession();
  requirePermission(session, "employees.write");

  const id            = (formData.get("id")             as string)?.trim();
  const lastName      = (formData.get("lastName")       as string)?.trim();
  const firstName     = (formData.get("firstName")      as string)?.trim();
  const lastNameAr    = (formData.get("lastNameAr")     as string)?.trim() || null;
  const firstNameAr   = (formData.get("firstNameAr")    as string)?.trim() || null;
  const gender        = (formData.get("gender")         as string)?.trim();
  const dateOfBirth   = (formData.get("dateOfBirth")    as string)?.trim();
  const placeOfBirth  = (formData.get("placeOfBirth")   as string)?.trim();
  const nationalId    = (formData.get("nationalId")     as string)?.trim();
  const maritalStatus = (formData.get("maritalStatus")  as string)?.trim();
  const childrenCount = parseInt(formData.get("childrenCount") as string) || 0;
  const personalEmail = (formData.get("personalEmail")  as string)?.trim() || null;
  const phone         = (formData.get("phone")          as string)?.trim() || null;
  const address       = (formData.get("address")        as string)?.trim() || null;
  const wilaya        = (formData.get("wilaya")         as string)?.trim() || null;
  const commune       = (formData.get("commune")        as string)?.trim() || null;
  const positionTitle = (formData.get("positionTitle")  as string)?.trim() || null;
  const gradeId       = (formData.get("gradeId")        as string)?.trim();
  const echelonId     = (formData.get("echelonId")      as string)?.trim() || null;
  const organizationId = (formData.get("organizationId") as string)?.trim();
  const status        = (formData.get("status")         as string)?.trim() || "ACTIF";

  if (!id) return { error: "ID manquant" };

  const fieldErrors: Record<string, string> = {};
  const addError = (field: string, msg: string | null) => { if (msg) fieldErrors[field] = msg; };

  addError("lastName",       required(lastName, "Le nom"));
  addError("firstName",      required(firstName, "Le prénom"));
  addError("gender",         required(gender, "Le genre"));
  addError("dateOfBirth",    required(dateOfBirth, "La date de naissance"));
  addError("placeOfBirth",   required(placeOfBirth, "Le lieu de naissance"));
  addError("nationalId",     required(nationalId, "Le NIN"));
  addError("maritalStatus",  required(maritalStatus, "La situation familiale"));
  addError("gradeId",        required(gradeId, "Le grade"));
  addError("organizationId", required(organizationId, "La direction/service"));

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  try {
    const before = await db.employee.findUnique({ where: { id } });

    await db.employee.update({
      where: { id },
      data: {
        lastName: lastName!,
        firstName: firstName!,
        lastNameAr,
        firstNameAr,
        gender: gender as "M" | "F",
        dateOfBirth: new Date(dateOfBirth!),
        placeOfBirth: placeOfBirth!,
        nationalId: nationalId!,
        maritalStatus: maritalStatus as "CELIBATAIRE" | "MARIE" | "DIVORCE" | "VEUF",
        childrenCount,
        personalEmail,
        phone,
        address,
        wilaya,
        commune,
        positionTitle,
        gradeId: gradeId!,
        echelonId: echelonId || null,
        organizationId: organizationId!,
        status: status as "ACTIF",
      },
    });

    const actor = await getActor();
    await db.auditLog.create({
      data: {
        actorId: actor.id,
        actorName: actor.name,
        action: "UPDATE",
        resource: "Employee",
        resourceId: id,
        employeeId: id,
        before: before as object,
        details: `Profil mis à jour: ${firstName} ${lastName}`,
      },
    });

    return { success: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes("nationalId")) {
      return { fieldErrors: { nationalId: "Ce NIN est déjà enregistré" } };
    }
    return { error: `Erreur: ${msg}` };
  }
}

// ─── updateEmployeeStatus ─────────────────────────────────────────────────────

export async function updateEmployeeStatus(
  prevState: EmployeeActionState,
  formData: FormData,
): Promise<EmployeeActionState> {
  const session = await getSession();
  requirePermission(session, "employees.write");

  const id     = (formData.get("id")     as string)?.trim();
  const status = (formData.get("status") as string)?.trim();

  if (!id || !status) return { error: "Données manquantes" };

  try {
    await db.employee.update({
      where: { id },
      data: { status: status as "ACTIF" },
    });

    const actor = await getActor();
    await db.auditLog.create({
      data: {
        actorId: actor.id,
        actorName: actor.name,
        action: "UPDATE",
        resource: "Employee",
        resourceId: id,
        details: `Statut mis à jour : ${status}`,
      },
    });

    return { success: true };
  } catch {
    return { error: "Erreur lors de la mise à jour du statut" };
  }
}
