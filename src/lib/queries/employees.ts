/**
 * Employee read queries — called only from Server Components or Server Actions.
 * Each function wraps DB access in try/catch so the UI degrades gracefully
 * when the database is not yet configured or migrated.
 */
import { db } from "@/lib/db";

// Shape used by the employees list page
export type EmployeeRow = {
  id: string;
  matricule: string;
  fullName: string;
  grade: string;
  department: string;
  status: string;
};

// Shape used by the employee detail page
export type EmployeeDetail = {
  id: string;
  matricule: string;
  lastName: string;
  firstName: string;
  lastNameAr: string | null;
  firstNameAr: string | null;
  gender: string;
  dateOfBirth: string;
  placeOfBirth: string;
  nationalId: string;
  nationality: string;
  maritalStatus: string;
  childrenCount: number;
  personalEmail: string | null;
  phone: string | null;
  address: string | null;
  wilaya: string | null;
  commune: string | null;
  hireDate: string;
  positionTitle: string | null;
  status: string;
  grade: { id: string; name: string; code: string };
  echelon: { id: string; number: number; indice: number } | null;
  organization: { id: string; name: string; code: string };
};

export type GradeWithEchelons = {
  id: string;
  code: string;
  name: string;
  category: string;
  corps: string;
  echelons: { id: string; number: number; indice: number }[];
};

export type OrgOption = {
  id: string;
  code: string;
  name: string;
  type: string;
};

// ─── Queries ─────────────────────────────────────────────────────────────────

export async function getEmployees(): Promise<{
  data: EmployeeRow[];
  dbConnected: boolean;
}> {
  try {
    const rows = await db.employee.findMany({
      select: {
        id: true,
        matricule: true,
        lastName: true,
        firstName: true,
        status: true,
        grade: { select: { name: true } },
        organization: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return {
      dbConnected: true,
      data: rows.map((r) => ({
        id: r.id,
        matricule: r.matricule,
        fullName: `${r.lastName} ${r.firstName}`,
        grade: r.grade.name,
        department: r.organization.name,
        status: r.status.toLowerCase().replace("_", ""),
      })),
    };
  } catch {
    return { dbConnected: false, data: [] };
  }
}

export async function getEmployeeById(
  matricule: string,
): Promise<{ data: EmployeeDetail | null; dbConnected: boolean }> {
  try {
    const emp = await db.employee.findUnique({
      where: { matricule },
      include: {
        grade: { select: { id: true, name: true, code: true } },
        echelon: { select: { id: true, number: true, indice: true } },
        organization: { select: { id: true, name: true, code: true } },
      },
    });

    if (!emp) return { dbConnected: true, data: null };

    return {
      dbConnected: true,
      data: {
        id: emp.id,
        matricule: emp.matricule,
        lastName: emp.lastName,
        firstName: emp.firstName,
        lastNameAr: emp.lastNameAr,
        firstNameAr: emp.firstNameAr,
        gender: emp.gender,
        dateOfBirth: emp.dateOfBirth.toISOString().split("T")[0],
        placeOfBirth: emp.placeOfBirth,
        nationalId: emp.nationalId,
        nationality: emp.nationality,
        maritalStatus: emp.maritalStatus,
        childrenCount: emp.childrenCount,
        personalEmail: emp.personalEmail,
        phone: emp.phone,
        address: emp.address,
        wilaya: emp.wilaya,
        commune: emp.commune,
        hireDate: emp.hireDate.toISOString().split("T")[0],
        positionTitle: emp.positionTitle,
        status: emp.status,
        grade: emp.grade,
        echelon: emp.echelon,
        organization: emp.organization,
      },
    };
  } catch {
    return { dbConnected: false, data: null };
  }
}

export async function getGradesWithEchelons(): Promise<GradeWithEchelons[]> {
  try {
    const grades = await db.grade.findMany({
      select: {
        id: true,
        code: true,
        name: true,
        category: true,
        corps: true,
        echelons: {
          select: { id: true, number: true, indice: true },
          orderBy: { number: "asc" },
        },
      },
      orderBy: [{ category: "asc" }, { name: "asc" }],
    });
    return grades;
  } catch {
    return [];
  }
}

export async function getOrganizations(): Promise<OrgOption[]> {
  try {
    const orgs = await db.organization.findMany({
      select: { id: true, code: true, name: true, type: true },
      orderBy: { name: "asc" },
    });
    return orgs;
  } catch {
    return [];
  }
}
