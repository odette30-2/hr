import { describe, it, expect } from "vitest";
import { toCsv } from "@/lib/export/csv";

describe("CSV Export — toCsv", () => {
  it("generates header row from headers array", () => {
    const csv = toCsv(["Name", "Age"], [], ["name", "age"]);
    const lines = csv.split("\n");
    expect(lines[0]).toContain("Name,Age");
  });

  it("maps row values using keys", () => {
    const csv = toCsv(
      ["Nom", "Prénom"],
      [{ nom: "Benali", prenom: "Ahmed" }],
      ["nom", "prenom"],
    );
    const lines = csv.split("\n");
    expect(lines[1]).toBe("Benali,Ahmed");
  });

  it("escapes values containing commas", () => {
    const csv = toCsv(
      ["Description"],
      [{ desc: "Hello, world" }],
      ["desc"],
    );
    expect(csv).toContain('"Hello, world"');
  });

  it("escapes values containing double quotes", () => {
    const csv = toCsv(
      ["Note"],
      [{ note: 'He said "hello"' }],
      ["note"],
    );
    expect(csv).toContain('"He said ""hello"""');
  });

  it("escapes values containing newlines", () => {
    const csv = toCsv(
      ["Address"],
      [{ address: "Line 1\nLine 2" }],
      ["address"],
    );
    expect(csv).toContain('"Line 1\nLine 2"');
  });

  it("handles null and undefined as empty strings", () => {
    const csv = toCsv(
      ["A", "B"],
      [{ a: null, b: undefined }],
      ["a", "b"],
    );
    const lines = csv.split("\n");
    expect(lines[1]).toBe(",");
  });

  it("handles numeric values", () => {
    const csv = toCsv(
      ["Amount"],
      [{ amount: 45000 }],
      ["amount"],
    );
    expect(csv).toContain("45000");
  });

  it("handles boolean values", () => {
    const csv = toCsv(
      ["Active"],
      [{ active: true }],
      ["active"],
    );
    expect(csv).toContain("true");
  });

  it("starts with UTF-8 BOM", () => {
    const csv = toCsv(["A"], [], ["a"]);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
  });

  it("handles multiple rows", () => {
    const csv = toCsv(
      ["Name"],
      [{ name: "Alice" }, { name: "Bob" }, { name: "Charlie" }],
      ["name"],
    );
    const lines = csv.split("\n");
    expect(lines.length).toBe(4); // header + 3 rows
    expect(lines[1]).toBe("Alice");
    expect(lines[3]).toBe("Charlie");
  });

  it("handles empty rows array", () => {
    const csv = toCsv(["Name", "Age"], [], ["name", "age"]);
    const lines = csv.split("\n");
    expect(lines.length).toBe(1);
  });
});
