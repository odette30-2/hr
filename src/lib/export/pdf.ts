import { jsPDF } from "jspdf";

type DocumentData = {
  type: string;
  title: string;
  employeeName: string;
  matricule: string;
  grade: string;
  organization: string;
  hireDate: string;
  generatedAt: string;
  reference: string;
};

export function generateDocumentPdf(data: DocumentData): Uint8Array {
  const doc = new jsPDF({ unit: "mm", format: "a4" });

  doc.setFontSize(10);
  doc.text("REPUBLIQUE ALGERIENNE DEMOCRATIQUE ET POPULAIRE", 105, 15, { align: "center" });
  doc.setFontSize(8);
  doc.text(data.organization, 105, 21, { align: "center" });

  doc.setDrawColor(59, 130, 246);
  doc.setLineWidth(0.5);
  doc.line(20, 28, 190, 28);

  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text(data.title, 105, 45, { align: "center" });

  doc.setDrawColor(200);
  doc.setLineWidth(0.2);
  doc.line(60, 48, 150, 48);

  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  const y = 65;
  const indent = 30;

  const lines = [
    [`Nom et Prénom :`, data.employeeName],
    [`Matricule :`, data.matricule],
    [`Grade :`, data.grade],
    [`Direction :`, data.organization],
    [`Date de recrutement :`, data.hireDate],
  ];

  lines.forEach(([label, value], i) => {
    doc.setFont("helvetica", "bold");
    doc.text(label, indent, y + i * 10);
    doc.setFont("helvetica", "normal");
    doc.text(value, indent + 55, y + i * 10);
  });

  const bodyY = y + lines.length * 10 + 15;
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");

  if (data.type === "ATTESTATION_TRAVAIL") {
    const body = `Le soussigné, Directeur des Ressources Humaines, atteste que ${data.employeeName}, matricule ${data.matricule}, grade ${data.grade}, exerce effectivement ses fonctions au sein de ${data.organization} depuis le ${data.hireDate}.\n\nLa présente attestation est délivrée à l'intéressé(e) pour servir et valoir ce que de droit.`;
    const split = doc.splitTextToSize(body, 150);
    doc.text(split, indent, bodyY);
  } else {
    const body = `Ce document certifie que ${data.employeeName}, matricule ${data.matricule}, est employé(e) au grade de ${data.grade} au sein de ${data.organization}.`;
    const split = doc.splitTextToSize(body, 150);
    doc.text(split, indent, bodyY);
  }

  doc.setFontSize(9);
  doc.text(`Fait à Alger, le ${new Date(data.generatedAt).toLocaleDateString("fr-DZ")}`, 140, 250);
  doc.setFont("helvetica", "bold");
  doc.text("Le Directeur des Ressources Humaines", 140, 260);

  doc.setFontSize(7);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(150);
  doc.text(`Ref: ${data.reference}`, 20, 285);
  doc.text(`Généré le ${new Date(data.generatedAt).toISOString()}`, 190, 285, { align: "right" });

  return doc.output("arraybuffer") as unknown as Uint8Array;
}

type PayslipData = {
  employeeName: string;
  matricule: string;
  grade: string;
  organization: string;
  period: string;
  baseSalary: number;
  grossSalary: number;
  netSalary: number;
  lines: Array<{ label: string; base: number; amount: number; type: string }>;
};

export function generatePayslipPdf(data: PayslipData): Uint8Array {
  const doc = new jsPDF({ unit: "mm", format: "a4" });

  doc.setFontSize(10);
  doc.text("REPUBLIQUE ALGERIENNE DEMOCRATIQUE ET POPULAIRE", 105, 15, { align: "center" });
  doc.setFontSize(8);
  doc.text(data.organization, 105, 21, { align: "center" });

  doc.setDrawColor(59, 130, 246);
  doc.setLineWidth(0.5);
  doc.line(20, 26, 190, 26);

  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text(`BULLETIN DE PAIE — ${data.period}`, 105, 38, { align: "center" });

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  const info = [
    [`Employé: ${data.employeeName}`, `Matricule: ${data.matricule}`],
    [`Grade: ${data.grade}`, `Direction: ${data.organization}`],
  ];

  info.forEach(([left, right], i) => {
    doc.text(left, 22, 48 + i * 6);
    doc.text(right, 120, 48 + i * 6);
  });

  let y = 68;
  doc.setFillColor(31, 41, 55);
  doc.rect(20, y, 170, 7, "F");
  doc.setTextColor(255);
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.text("DESIGNATION", 22, y + 5);
  doc.text("BASE", 110, y + 5);
  doc.text("GAINS", 140, y + 5);
  doc.text("RETENUES", 165, y + 5);

  doc.setTextColor(0);
  doc.setFont("helvetica", "normal");
  y += 10;

  for (const line of data.lines) {
    doc.text(line.label, 22, y);
    doc.text(line.base.toLocaleString("fr-DZ"), 110, y);
    if (line.type === "GAIN") {
      doc.text(line.amount.toLocaleString("fr-DZ"), 140, y);
    } else {
      doc.text(line.amount.toLocaleString("fr-DZ"), 165, y);
    }
    y += 6;
    if (y > 250) break;
  }

  y += 5;
  doc.setDrawColor(200);
  doc.line(20, y, 190, y);
  y += 8;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text(`Salaire de base: ${data.baseSalary.toLocaleString("fr-DZ")} DA`, 22, y);
  doc.text(`Salaire brut: ${data.grossSalary.toLocaleString("fr-DZ")} DA`, 22, y + 7);
  doc.setFontSize(12);
  doc.setTextColor(59, 130, 246);
  doc.text(`NET A PAYER: ${data.netSalary.toLocaleString("fr-DZ")} DA`, 22, y + 16);

  return doc.output("arraybuffer") as unknown as Uint8Array;
}
