import type { SessionUser } from "@/lib/auth";

export type Permission =
  | "employees.read"
  | "employees.write"
  | "employees.delete"
  | "attendance.read"
  | "attendance.write"
  | "leave.read"
  | "leave.approve"
  | "payroll.read"
  | "payroll.validate"
  | "payroll.finalize"
  | "documents.read"
  | "documents.generate"
  | "audit.read"
  | "settings.read"
  | "settings.write"
  | "users.manage"
  | "invoices.read"
  | "invoices.write"
  | "announcements.read"
  | "announcements.write"
  | "performance.read"
  | "performance.write";

const ROLE_PERMISSIONS: Record<string, Permission[]> = {
  SUPER_ADMIN: [
    "employees.read", "employees.write", "employees.delete",
    "attendance.read", "attendance.write",
    "leave.read", "leave.approve",
    "payroll.read", "payroll.validate", "payroll.finalize",
    "documents.read", "documents.generate",
    "audit.read",
    "settings.read", "settings.write",
    "users.manage",
    "invoices.read", "invoices.write",
    "announcements.read", "announcements.write",
    "performance.read", "performance.write",
  ],
  DRH: [
    "employees.read", "employees.write",
    "attendance.read", "attendance.write",
    "leave.read", "leave.approve",
    "payroll.read", "payroll.validate", "payroll.finalize",
    "documents.read", "documents.generate",
    "audit.read",
    "settings.read",
    "invoices.read", "invoices.write",
    "announcements.read", "announcements.write",
    "performance.read", "performance.write",
  ],
  GESTIONNAIRE: [
    "employees.read", "employees.write",
    "attendance.read", "attendance.write",
    "leave.read",
    "payroll.read",
    "documents.read", "documents.generate",
    "invoices.read",
    "announcements.read",
    "performance.read",
  ],
  VALIDATEUR: [
    "employees.read",
    "attendance.read",
    "leave.read", "leave.approve",
    "payroll.read", "payroll.validate",
    "documents.read",
    "invoices.read",
    "announcements.read",
    "performance.read",
  ],
  LECTEUR: [
    "employees.read",
    "attendance.read",
    "leave.read",
    "payroll.read",
    "documents.read",
    "invoices.read",
    "announcements.read",
    "performance.read",
  ],
};

export function getPermissions(role: string): Permission[] {
  return ROLE_PERMISSIONS[role] ?? ROLE_PERMISSIONS.LECTEUR;
}

export function hasPermission(role: string, permission: Permission): boolean {
  return getPermissions(role).includes(permission);
}

export function hasAnyPermission(role: string, permissions: Permission[]): boolean {
  const userPerms = getPermissions(role);
  return permissions.some((p) => userPerms.includes(p));
}

export function requirePermission(session: SessionUser | null, permission: Permission): void {
  if (!session) throw new Error("Non authentifié");
  if (!hasPermission(session.role, permission)) {
    throw new Error("Accès refusé: permissions insuffisantes");
  }
}
