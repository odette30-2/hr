import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the DB module before importing anything that uses it
vi.mock("@/lib/db", () => ({
  db: {
    user: {
      findUnique: vi.fn(),
      update: vi.fn(),
      create: vi.fn(),
    },
    auditLog: {
      create: vi.fn(),
    },
    employee: {
      count: vi.fn().mockResolvedValue(0),
      create: vi.fn(),
    },
    leaveRequest: {
      create: vi.fn(),
    },
    announcement: {
      create: vi.fn(),
      delete: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    passwordResetToken: {
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
    },
    $transaction: vi.fn(),
  },
}));

// Mock auth & session helpers
vi.mock("@/lib/auth", () => ({
  getSession: vi.fn(),
  hashPassword: vi.fn().mockResolvedValue("hashed-password"),
  verifyPassword: vi.fn(),
  createSession: vi.fn(),
}));

vi.mock("@/lib/helpers/session-actor", () => ({
  getActor: vi.fn().mockResolvedValue({ id: "actor-1", name: "Test Actor" }),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn().mockResolvedValue({
    get: vi.fn(),
    set: vi.fn(),
    delete: vi.fn(),
  }),
}));

import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

describe("Server Actions — RBAC enforcement", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("createAnnouncement rejects unauthenticated user", async () => {
    vi.mocked(getSession).mockResolvedValue(null);

    const { createAnnouncement } = await import("@/lib/actions/announcements");
    const fd = new FormData();
    fd.set("title", "Test");
    fd.set("body", "Test body content that is long enough");

    await expect(createAnnouncement(null, fd)).rejects.toThrow("Non authentifié");
  });

  it("createAnnouncement rejects LECTEUR role", async () => {
    vi.mocked(getSession).mockResolvedValue({
      id: "u1",
      email: "lecteur@grh.dz",
      name: "Lecteur",
      role: "LECTEUR",
      organizationId: null,
    });

    const { createAnnouncement } = await import("@/lib/actions/announcements");
    const fd = new FormData();
    fd.set("title", "Test");
    fd.set("body", "Test body content that is long enough");

    await expect(createAnnouncement(null, fd)).rejects.toThrow("Accès refusé");
  });

  it("createAnnouncement succeeds for SUPER_ADMIN with valid data", async () => {
    vi.mocked(getSession).mockResolvedValue({
      id: "u1",
      email: "admin@grh.dz",
      name: "Admin",
      role: "SUPER_ADMIN",
      organizationId: null,
    });

    vi.mocked(db.announcement.create).mockResolvedValue({} as never);
    vi.mocked(db.auditLog.create).mockResolvedValue({} as never);

    const { createAnnouncement } = await import("@/lib/actions/announcements");
    const fd = new FormData();
    fd.set("title", "Important Notice");
    fd.set("body", "This is a long enough announcement body for validation.");

    const result = await createAnnouncement(null, fd);
    expect(result?.success).toBe(true);
    expect(db.announcement.create).toHaveBeenCalled();
  });

  it("createAnnouncement validates body length", async () => {
    vi.mocked(getSession).mockResolvedValue({
      id: "u1",
      email: "admin@grh.dz",
      name: "Admin",
      role: "SUPER_ADMIN",
      organizationId: null,
    });

    const { createAnnouncement } = await import("@/lib/actions/announcements");
    const fd = new FormData();
    fd.set("title", "Test");
    fd.set("body", "Short");

    const result = await createAnnouncement(null, fd);
    expect(result?.error).toBeTruthy();
    expect(db.announcement.create).not.toHaveBeenCalled();
  });
});

describe("Server Actions — toggleUserActive", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects unauthenticated user", async () => {
    vi.mocked(getSession).mockResolvedValue(null);

    const { toggleUserActive } = await import("@/lib/actions/users");
    await expect(toggleUserActive("user-1")).rejects.toThrow("Non authentifié");
  });

  it("rejects non-admin role", async () => {
    vi.mocked(getSession).mockResolvedValue({
      id: "u1",
      email: "user@grh.dz",
      name: "Regular",
      role: "GESTIONNAIRE",
      organizationId: null,
    });

    const { toggleUserActive } = await import("@/lib/actions/users");
    await expect(toggleUserActive("user-1")).rejects.toThrow("Accès refusé");
  });

  it("returns error for nonexistent user", async () => {
    vi.mocked(getSession).mockResolvedValue({
      id: "u1",
      email: "admin@grh.dz",
      name: "Admin",
      role: "SUPER_ADMIN",
      organizationId: null,
    });
    vi.mocked(db.user.findUnique).mockResolvedValue(null);

    const { toggleUserActive } = await import("@/lib/actions/users");
    const result = await toggleUserActive("nonexistent");
    expect(result?.error).toBe("Utilisateur introuvable");
  });
});

describe("Server Actions — password reset", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("requestPasswordReset returns success even for unknown email (prevents enumeration)", async () => {
    vi.mocked(db.user.findUnique).mockResolvedValue(null);

    const { requestPasswordReset } = await import("@/lib/actions/password-reset");
    const fd = new FormData();
    fd.set("email", "unknown@grh.dz");

    const result = await requestPasswordReset(null, fd);
    expect(result.success).toBe(true);
  });

  it("requestPasswordReset requires email", async () => {
    const { requestPasswordReset } = await import("@/lib/actions/password-reset");
    const fd = new FormData();

    const result = await requestPasswordReset(null, fd);
    expect(result.error).toBeTruthy();
  });

  it("resetPassword requires matching passwords", async () => {
    const { resetPassword } = await import("@/lib/actions/password-reset");
    const fd = new FormData();
    fd.set("token", "some-token");
    fd.set("password", "NewPassword1!");
    fd.set("confirmPassword", "DifferentPassword!");

    const result = await resetPassword(null, fd);
    expect(result.error).toContain("ne correspondent pas");
  });

  it("resetPassword requires minimum password length", async () => {
    const { resetPassword } = await import("@/lib/actions/password-reset");
    const fd = new FormData();
    fd.set("token", "some-token");
    fd.set("password", "short");
    fd.set("confirmPassword", "short");

    const result = await resetPassword(null, fd);
    expect(result.error).toContain("8 caractères");
  });

  it("resetPassword rejects invalid token", async () => {
    vi.mocked(db.passwordResetToken.findUnique).mockResolvedValue(null);

    const { resetPassword } = await import("@/lib/actions/password-reset");
    const fd = new FormData();
    fd.set("token", "invalid-token");
    fd.set("password", "NewPassword1!");
    fd.set("confirmPassword", "NewPassword1!");

    const result = await resetPassword(null, fd);
    expect(result.error).toContain("invalide");
  });

  it("resetPassword rejects expired token", async () => {
    vi.mocked(db.passwordResetToken.findUnique).mockResolvedValue({
      id: "tok-1",
      email: "user@grh.dz",
      token: "some-token",
      expiresAt: new Date(Date.now() - 100000),
      usedAt: null,
      createdAt: new Date(),
    });

    const { resetPassword } = await import("@/lib/actions/password-reset");
    const fd = new FormData();
    fd.set("token", "some-token");
    fd.set("password", "NewPassword1!");
    fd.set("confirmPassword", "NewPassword1!");

    const result = await resetPassword(null, fd);
    expect(result.error).toContain("expiré");
  });

  it("resetPassword rejects already-used token", async () => {
    vi.mocked(db.passwordResetToken.findUnique).mockResolvedValue({
      id: "tok-1",
      email: "user@grh.dz",
      token: "some-token",
      expiresAt: new Date(Date.now() + 100000),
      usedAt: new Date(),
      createdAt: new Date(),
    });

    const { resetPassword } = await import("@/lib/actions/password-reset");
    const fd = new FormData();
    fd.set("token", "some-token");
    fd.set("password", "NewPassword1!");
    fd.set("confirmPassword", "NewPassword1!");

    const result = await resetPassword(null, fd);
    expect(result.error).toContain("déjà été utilisé");
  });
});
