import { describe, it, expect } from "vitest";
import { generateDocumentPdf, generatePayslipPdf } from "@/lib/export/pdf";

describe("PDF — generateDocumentPdf", () => {
  const docData = {
    type: "ATTESTATION_TRAVAIL",
    title: "Attestation de travail — Benali Ahmed",
    employeeName: "Benali Ahmed",
    matricule: "MAT-2026-000001",
    grade: "Administrateur Principal",
    organization: "Direction des Ressources Humaines",
    hireDate: "2015-03-01",
    generatedAt: "2026-04-23T10:00:00Z",
    reference: "DOC-2026-000001",
  };

  it("returns a non-empty buffer", () => {
    const pdf = generateDocumentPdf(docData);
    const buf = Buffer.from(pdf);
    expect(buf.length).toBeGreaterThan(100);
  });

  it("generates valid PDF header (starts with %PDF)", () => {
    const pdf = generateDocumentPdf(docData);
    const buf = Buffer.from(pdf);
    const header = buf.subarray(0, 5).toString("ascii");
    expect(header).toBe("%PDF-");
  });

  it("works for non-attestation document types", () => {
    const otherDoc = { ...docData, type: "CERTIFICAT_CESSATION" };
    const pdf = generateDocumentPdf(otherDoc);
    const buf = Buffer.from(pdf);
    expect(buf.length).toBeGreaterThan(100);
  });
});

describe("PDF — generatePayslipPdf", () => {
  const slipData = {
    employeeName: "Benali Ahmed",
    matricule: "MAT-2026-000001",
    grade: "Administrateur Principal",
    organization: "Direction des RH",
    period: "2026-04",
    baseSalary: 26010,
    grossSalary: 35000,
    netSalary: 29500,
    lines: [
      { label: "Traitement de base", base: 26010, amount: 26010, type: "GAIN" },
      { label: "Indemnité expérience", base: 26010, amount: 3901.5, type: "GAIN" },
      { label: "CNAS (9%)", base: 26010, amount: 2340.9, type: "DEDUCTION" },
    ],
  };

  it("returns a non-empty buffer", () => {
    const pdf = generatePayslipPdf(slipData);
    const buf = Buffer.from(pdf);
    expect(buf.length).toBeGreaterThan(100);
  });

  it("generates valid PDF header", () => {
    const pdf = generatePayslipPdf(slipData);
    const buf = Buffer.from(pdf);
    const header = buf.subarray(0, 5).toString("ascii");
    expect(header).toBe("%PDF-");
  });

  it("works with empty lines array", () => {
    const empty = { ...slipData, lines: [] };
    const pdf = generatePayslipPdf(empty);
    const buf = Buffer.from(pdf);
    expect(buf.length).toBeGreaterThan(100);
  });
});
