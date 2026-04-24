import { describe, it, expect } from "vitest";
import {
  getPermissions,
  hasPermission,
  hasAnyPermission,
  requirePermission,
  type Permission,
} from "@/lib/rbac";
import type { SessionUser } from "@/lib/auth";

const makeSession = (role: string): SessionUser => ({
  id: "u1",
  email: "test@grh.dz",
  name: "Test User",
  role,
  organizationId: null,
});

describe("RBAC — getPermissions", () => {
  it("returns all 22 permissions for SUPER_ADMIN", () => {
    const perms = getPermissions("SUPER_ADMIN");
    expect(perms.length).toBe(22);
  });

  it("DRH has fewer permissions than SUPER_ADMIN", () => {
    expect(getPermissions("DRH").length).toBeLessThan(
      getPermissions("SUPER_ADMIN").length,
    );
  });

  it("LECTEUR only gets read permissions", () => {
    const perms = getPermissions("LECTEUR");
    expect(perms.every((p) => p.endsWith(".read"))).toBe(true);
  });

  it("unknown role falls back to LECTEUR permissions", () => {
    const perms = getPermissions("UNKNOWN_ROLE");
    expect(perms).toEqual(getPermissions("LECTEUR"));
  });
});

describe("RBAC — hasPermission", () => {
  it("SUPER_ADMIN can do anything", () => {
    const writePerms: Permission[] = [
      "employees.write",
      "employees.delete",
      "payroll.finalize",
      "users.manage",
      "settings.write",
    ];
    for (const p of writePerms) {
      expect(hasPermission("SUPER_ADMIN", p)).toBe(true);
    }
  });

  it("LECTEUR cannot write employees", () => {
    expect(hasPermission("LECTEUR", "employees.write")).toBe(false);
  });

  it("LECTEUR can read employees", () => {
    expect(hasPermission("LECTEUR", "employees.read")).toBe(true);
  });

  it("GESTIONNAIRE can generate documents but not approve leave", () => {
    expect(hasPermission("GESTIONNAIRE", "documents.generate")).toBe(true);
    expect(hasPermission("GESTIONNAIRE", "leave.approve")).toBe(false);
  });

  it("VALIDATEUR can approve leave and validate payroll", () => {
    expect(hasPermission("VALIDATEUR", "leave.approve")).toBe(true);
    expect(hasPermission("VALIDATEUR", "payroll.validate")).toBe(true);
  });

  it("VALIDATEUR cannot finalize payroll or manage users", () => {
    expect(hasPermission("VALIDATEUR", "payroll.finalize")).toBe(false);
    expect(hasPermission("VALIDATEUR", "users.manage")).toBe(false);
  });

  it("DRH cannot manage users", () => {
    expect(hasPermission("DRH", "users.manage")).toBe(false);
  });

  it("DRH can finalize payroll", () => {
    expect(hasPermission("DRH", "payroll.finalize")).toBe(true);
  });
});

describe("RBAC — hasAnyPermission", () => {
  it("returns true if at least one permission matches", () => {
    expect(
      hasAnyPermission("LECTEUR", ["employees.write", "employees.read"]),
    ).toBe(true);
  });

  it("returns false if none match", () => {
    expect(
      hasAnyPermission("LECTEUR", ["employees.write", "users.manage"]),
    ).toBe(false);
  });
});

describe("RBAC — requirePermission", () => {
  it("throws for null session", () => {
    expect(() => requirePermission(null, "employees.read")).toThrow(
      "Non authentifié",
    );
  });

  it("throws for insufficient permissions", () => {
    const session = makeSession("LECTEUR");
    expect(() => requirePermission(session, "employees.write")).toThrow(
      "Accès refusé",
    );
  });

  it("does not throw for valid permission", () => {
    const session = makeSession("SUPER_ADMIN");
    expect(() =>
      requirePermission(session, "employees.delete"),
    ).not.toThrow();
  });

  it("does not throw for LECTEUR reading", () => {
    const session = makeSession("LECTEUR");
    expect(() => requirePermission(session, "employees.read")).not.toThrow();
  });
});
