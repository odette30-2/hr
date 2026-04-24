import { describe, it, expect } from "vitest";
import {
  employeeSchema,
  leaveRequestSchema,
  invoiceSchema,
  announcementSchema,
  userSchema,
  performanceSchema,
  loginSchema,
  documentGenerateSchema,
  parseForm,
} from "@/lib/validation";

describe("Validation — employeeSchema", () => {
  const validEmployee = {
    lastName: "Benali",
    firstName: "Ahmed",
    gender: "M",
    dateOfBirth: "1990-05-15",
    placeOfBirth: "Alger",
    nationalId: "123456789012345678",
    maritalStatus: "CELIBATAIRE",
    childrenCount: 0,
    gradeId: "grade-1",
    organizationId: "org-1",
  };

  it("accepts valid employee data", () => {
    const result = employeeSchema.safeParse(validEmployee);
    expect(result.success).toBe(true);
  });

  it("rejects missing lastName", () => {
    const result = employeeSchema.safeParse({ ...validEmployee, lastName: "" });
    expect(result.success).toBe(false);
  });

  it("rejects invalid gender", () => {
    const result = employeeSchema.safeParse({ ...validEmployee, gender: "X" });
    expect(result.success).toBe(false);
  });

  it("rejects invalid maritalStatus", () => {
    const result = employeeSchema.safeParse({
      ...validEmployee,
      maritalStatus: "UNKNOWN",
    });
    expect(result.success).toBe(false);
  });

  it("coerces childrenCount string to number", () => {
    const result = employeeSchema.safeParse({
      ...validEmployee,
      childrenCount: "3",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.childrenCount).toBe(3);
    }
  });

  it("accepts optional fields as null", () => {
    const result = employeeSchema.safeParse({
      ...validEmployee,
      lastNameAr: null,
      personalEmail: null,
      phone: null,
    });
    expect(result.success).toBe(true);
  });

  it("accepts empty string for personalEmail", () => {
    const result = employeeSchema.safeParse({
      ...validEmployee,
      personalEmail: "",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid personalEmail", () => {
    const result = employeeSchema.safeParse({
      ...validEmployee,
      personalEmail: "not-an-email",
    });
    expect(result.success).toBe(false);
  });
});

describe("Validation — leaveRequestSchema", () => {
  it("accepts valid leave request", () => {
    const result = leaveRequestSchema.safeParse({
      employeeId: "emp-1",
      leaveTypeId: "type-1",
      startDate: "2026-06-01",
      endDate: "2026-06-15",
      days: 10,
    });
    expect(result.success).toBe(true);
  });

  it("rejects zero days", () => {
    const result = leaveRequestSchema.safeParse({
      employeeId: "emp-1",
      leaveTypeId: "type-1",
      startDate: "2026-06-01",
      endDate: "2026-06-15",
      days: 0,
    });
    expect(result.success).toBe(false);
  });

  it("coerces days from string", () => {
    const result = leaveRequestSchema.safeParse({
      employeeId: "emp-1",
      leaveTypeId: "type-1",
      startDate: "2026-06-01",
      endDate: "2026-06-15",
      days: "5",
    });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.days).toBe(5);
  });
});

describe("Validation — invoiceSchema", () => {
  it("accepts valid invoice", () => {
    const result = invoiceSchema.safeParse({
      reference: "FAC-2026-001",
      supplier: "SONELGAZ",
      category: "Énergie",
      amount: 45000,
      issuedOn: "2026-04-01",
      dueDate: "2026-05-01",
    });
    expect(result.success).toBe(true);
  });

  it("rejects zero amount", () => {
    const result = invoiceSchema.safeParse({
      reference: "FAC-2026-001",
      supplier: "SONELGAZ",
      category: "Énergie",
      amount: 0,
      issuedOn: "2026-04-01",
      dueDate: "2026-05-01",
    });
    expect(result.success).toBe(false);
  });

  it("rejects negative amount", () => {
    const result = invoiceSchema.safeParse({
      reference: "FAC-2026-001",
      supplier: "SONELGAZ",
      category: "Énergie",
      amount: -100,
      issuedOn: "2026-04-01",
      dueDate: "2026-05-01",
    });
    expect(result.success).toBe(false);
  });
});

describe("Validation — announcementSchema", () => {
  it("accepts valid announcement", () => {
    const result = announcementSchema.safeParse({
      title: "Important Notice",
      body: "This is an important announcement for all staff members.",
    });
    expect(result.success).toBe(true);
  });

  it("uses defaults for audience and priority", () => {
    const result = announcementSchema.safeParse({
      title: "Notice",
      body: "Body content here that is long enough.",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.audience).toBe("All staff");
      expect(result.data.priority).toBe("normal");
    }
  });

  it("rejects body shorter than 10 characters", () => {
    const result = announcementSchema.safeParse({
      title: "Notice",
      body: "Short",
    });
    expect(result.success).toBe(false);
  });
});

describe("Validation — userSchema", () => {
  it("accepts valid user", () => {
    const result = userSchema.safeParse({
      name: "Admin User",
      email: "admin@grh.dz",
      password: "SecurePass123!",
      role: "SUPER_ADMIN",
    });
    expect(result.success).toBe(true);
  });

  it("rejects password shorter than 8 characters", () => {
    const result = userSchema.safeParse({
      name: "Admin User",
      email: "admin@grh.dz",
      password: "short",
      role: "SUPER_ADMIN",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid email", () => {
    const result = userSchema.safeParse({
      name: "Admin",
      email: "not-valid",
      password: "LongEnoughPass",
      role: "LECTEUR",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid role", () => {
    const result = userSchema.safeParse({
      name: "Admin",
      email: "admin@grh.dz",
      password: "LongEnoughPass",
      role: "ADMIN",
    });
    expect(result.success).toBe(false);
  });
});

describe("Validation — performanceSchema", () => {
  it("accepts valid performance rating", () => {
    const result = performanceSchema.safeParse({
      employeeId: "emp-1",
      period: "2026-S1",
      objective: 85,
      behavior: 90,
      attendance: 95,
    });
    expect(result.success).toBe(true);
  });

  it("rejects score above 100", () => {
    const result = performanceSchema.safeParse({
      employeeId: "emp-1",
      period: "2026-S1",
      objective: 110,
      behavior: 90,
      attendance: 95,
    });
    expect(result.success).toBe(false);
  });

  it("rejects negative score", () => {
    const result = performanceSchema.safeParse({
      employeeId: "emp-1",
      period: "2026-S1",
      objective: -5,
      behavior: 90,
      attendance: 95,
    });
    expect(result.success).toBe(false);
  });
});

describe("Validation — loginSchema", () => {
  it("accepts valid login", () => {
    const result = loginSchema.safeParse({
      email: "admin@grh.dz",
      password: "x",
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty password", () => {
    const result = loginSchema.safeParse({
      email: "admin@grh.dz",
      password: "",
    });
    expect(result.success).toBe(false);
  });
});

describe("Validation — documentGenerateSchema", () => {
  it("accepts valid data", () => {
    const result = documentGenerateSchema.safeParse({
      type: "ATTESTATION_TRAVAIL",
      employeeId: "emp-1",
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty type", () => {
    const result = documentGenerateSchema.safeParse({
      type: "",
      employeeId: "emp-1",
    });
    expect(result.success).toBe(false);
  });
});

describe("Validation — parseForm helper", () => {
  it("parses valid FormData through a schema", () => {
    const fd = new FormData();
    fd.set("email", "admin@grh.dz");
    fd.set("password", "secret123");

    const result = parseForm(loginSchema, fd);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("admin@grh.dz");
    }
  });

  it("trims whitespace from string values", () => {
    const fd = new FormData();
    fd.set("email", "  admin@grh.dz  ");
    fd.set("password", "secret123");

    const result = parseForm(loginSchema, fd);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("admin@grh.dz");
    }
  });

  it("returns field errors for invalid data", () => {
    const fd = new FormData();
    fd.set("email", "not-valid");
    fd.set("password", "");

    const result = parseForm(loginSchema, fd);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.fieldErrors).toHaveProperty("email");
      expect(result.fieldErrors).toHaveProperty("password");
    }
  });

  it("only returns the first error per field", () => {
    const fd = new FormData();
    fd.set("reference", "");
    fd.set("supplier", "");
    fd.set("category", "");
    fd.set("amount", "0");
    fd.set("issuedOn", "");
    fd.set("dueDate", "");

    const result = parseForm(invoiceSchema, fd);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(typeof result.fieldErrors.reference).toBe("string");
      expect(typeof result.fieldErrors.amount).toBe("string");
    }
  });
});
