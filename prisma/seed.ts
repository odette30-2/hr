/**
 * Seed script — Algerian Public Sector HRM
 *
 * Populates all reference tables required before recording employees:
 *   - Organizations (ministry → direction → service)
 *   - Grades with échelons and indices de traitement
 *   - Leave types (Algerian labour code)
 *   - Salary components (primes, indemnités, retenues)
 *   - One super-admin user
 *   - 5 sample employees (mirrors existing UI fixtures)
 *
 * Run:  npm run db:seed
 */

import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, GradeCategory, Gender, MaritalStatus } from "../src/generated/prisma/client/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const db = new PrismaClient({ adapter });

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Generate a sequential matricule: AGT-2026-0001 */
function matricule(n: number) {
  return `AGT-2026-${String(n).padStart(4, "0")}`;
}

// ─── Organizations ────────────────────────────────────────────────────────────

async function seedOrganizations() {
  console.log("  → Organizations …");

  const ministry = await db.organization.upsert({
    where: { code: "MIN-FPAT" },
    update: {},
    create: {
      code: "MIN-FPAT",
      name: "Ministère de la Fonction Publique et de la Transformation de l'Administration",
      arabicName: "وزارة الوظيفة العمومية وتحويل الدولة",
      type: "MINISTERE",
    },
  });

  const dgfp = await db.organization.upsert({
    where: { code: "DG-FP" },
    update: {},
    create: {
      code: "DG-FP",
      name: "Direction Générale de la Fonction Publique",
      arabicName: "المديرية العامة للوظيفة العمومية",
      type: "DIRECTION_GENERALE",
      parentId: ministry.id,
    },
  });

  const dirRH = await db.organization.upsert({
    where: { code: "DIR-RH" },
    update: {},
    create: {
      code: "DIR-RH",
      name: "Direction des Ressources Humaines",
      arabicName: "مديرية الموارد البشرية",
      type: "DIRECTION",
      parentId: dgfp.id,
    },
  });

  const dirFin = await db.organization.upsert({
    where: { code: "DIR-FIN" },
    update: {},
    create: {
      code: "DIR-FIN",
      name: "Direction des Finances",
      arabicName: "مديرية المالية",
      type: "DIRECTION",
      parentId: dgfp.id,
    },
  });

  const dirTech = await db.organization.upsert({
    where: { code: "DIR-TECH" },
    update: {},
    create: {
      code: "DIR-TECH",
      name: "Direction Technique",
      arabicName: "المديرية التقنية",
      type: "DIRECTION",
      parentId: dgfp.id,
    },
  });

  await db.organization.upsert({
    where: { code: "SVC-GEN" },
    update: {},
    create: {
      code: "SVC-GEN",
      name: "Direction Générale",
      arabicName: "الإدارة العامة",
      type: "SERVICE",
      parentId: ministry.id,
    },
  });

  console.log("    ✓ 6 organizations created");
  return { ministry, dgfp, dirRH, dirFin, dirTech };
}

// ─── Grades & Échelons ────────────────────────────────────────────────────────
// Indices de traitement are simplified approximations of the Algerian salary grid.
// Replace with official values from the statut général de la fonction publique.

const GRADE_DEFINITIONS: Array<{
  code: string;
  name: string;
  category: GradeCategory;
  corps: string;
  echelons: number[]; // indice for échelons 1, 2, 3 ...
}> = [
  // ── Catégorie A ─────────────────────────────────────────────────────────────
  {
    code: "ADM-A1",
    name: "Administrateur principal",
    category: "A",
    corps: "Administration générale",
    echelons: [700, 740, 780, 820, 870, 920, 980, 1040, 1110, 1190, 1270, 1360],
  },
  {
    code: "ADM-A2",
    name: "Administrateur",
    category: "A",
    corps: "Administration générale",
    echelons: [560, 595, 630, 670, 710, 755, 800, 855, 910, 975, 1040, 1115],
  },
  {
    code: "ATT-A3",
    name: "Attaché principal d'administration",
    category: "A",
    corps: "Administration générale",
    echelons: [450, 480, 510, 545, 580, 620, 660, 705, 755, 810, 870, 935],
  },
  {
    code: "ATT-A4",
    name: "Attaché d'administration",
    category: "A",
    corps: "Administration générale",
    echelons: [360, 385, 410, 440, 470, 505, 540, 580, 625, 670, 720, 775],
  },
  {
    code: "ING-A1",
    name: "Ingénieur d'état",
    category: "A",
    corps: "Corps de l'ingéniorat",
    echelons: [620, 660, 700, 745, 795, 845, 900, 960, 1025, 1095, 1170, 1250],
  },
  {
    code: "ING-A2",
    name: "Ingénieur principal",
    category: "A",
    corps: "Corps de l'ingéniorat",
    echelons: [500, 535, 570, 610, 650, 695, 740, 790, 845, 905, 970, 1040],
  },
  // ── Catégorie B ─────────────────────────────────────────────────────────────
  {
    code: "TECH-B1",
    name: "Technicien supérieur principal",
    category: "B",
    corps: "Corps technique",
    echelons: [310, 335, 360, 387, 415, 445, 478, 512, 550, 590, 633, 680],
  },
  {
    code: "TECH-B2",
    name: "Technicien supérieur",
    category: "B",
    corps: "Corps technique",
    echelons: [255, 275, 296, 319, 343, 369, 397, 427, 459, 494, 531, 571],
  },
  {
    code: "INS-B1",
    name: "Inspecteur principal",
    category: "B",
    corps: "Corps d'inspection",
    echelons: [290, 312, 336, 362, 389, 419, 451, 486, 523, 563, 606, 652],
  },
  {
    code: "INS-B2",
    name: "Inspecteur",
    category: "B",
    corps: "Corps d'inspection",
    echelons: [235, 254, 274, 296, 319, 344, 371, 400, 431, 464, 500, 539],
  },
  {
    code: "CONT-B",
    name: "Contrôleur",
    category: "B",
    corps: "Corps de contrôle",
    echelons: [220, 238, 257, 278, 300, 323, 349, 376, 406, 438, 472, 509],
  },
  {
    code: "SECDIR-B",
    name: "Secrétaire de direction",
    category: "B",
    corps: "Secrétariat",
    echelons: [210, 228, 247, 267, 288, 311, 336, 362, 391, 422, 455, 491],
  },
  // ── Catégorie C ─────────────────────────────────────────────────────────────
  {
    code: "AGT-C1",
    name: "Agent principal",
    category: "C",
    corps: "Corps d'exécution",
    echelons: [175, 190, 206, 223, 241, 261, 282, 305, 330, 357, 386, 417],
  },
  {
    code: "AGT-C2",
    name: "Agent de bureau",
    category: "C",
    corps: "Corps d'exécution",
    echelons: [155, 168, 182, 197, 213, 231, 250, 271, 293, 317, 343, 371],
  },
  {
    code: "SAISIE-C",
    name: "Agent de saisie",
    category: "C",
    corps: "Corps d'exécution",
    echelons: [148, 161, 174, 189, 205, 222, 240, 260, 282, 305, 330, 357],
  },
  // ── Catégorie D ─────────────────────────────────────────────────────────────
  {
    code: "AGT-D",
    name: "Agent de service",
    category: "D",
    corps: "Agents de service",
    echelons: [120, 130, 141, 153, 166, 180, 195, 211, 228, 247, 267, 289],
  },
];

async function seedGrades() {
  console.log("  → Grades & échelons …");
  let totalEchelons = 0;

  for (const def of GRADE_DEFINITIONS) {
    const grade = await db.grade.upsert({
      where: { code: def.code },
      update: {},
      create: {
        code: def.code,
        name: def.name,
        category: def.category,
        corps: def.corps,
      },
    });

    for (let i = 0; i < def.echelons.length; i++) {
      await db.echelon.upsert({
        where: { gradeId_number: { gradeId: grade.id, number: i + 1 } },
        update: { indice: def.echelons[i] },
        create: { gradeId: grade.id, number: i + 1, indice: def.echelons[i] },
      });
      totalEchelons++;
    }
  }

  console.log(`    ✓ ${GRADE_DEFINITIONS.length} grades, ${totalEchelons} échelons created`);
}

// ─── Leave Types ─────────────────────────────────────────────────────────────

async function seedLeaveTypes() {
  console.log("  → Leave types …");

  const types = [
    {
      code: "ANNUEL",
      name: "Congé annuel",
      maxDaysPerYear: 30,
      isPaid: true,
      requiresDoc: false,
      color: "#3B82F6",
    },
    {
      code: "MALADIE",
      name: "Congé de maladie",
      maxDaysPerYear: 180,
      isPaid: true,
      requiresDoc: true,
      color: "#F59E0B",
    },
    {
      code: "MATERNITE",
      name: "Congé de maternité",
      maxDaysPerYear: 98,
      isPaid: true,
      requiresDoc: true,
      color: "#EC4899",
    },
    {
      code: "PATERNITE",
      name: "Congé de paternité",
      maxDaysPerYear: 3,
      isPaid: true,
      requiresDoc: false,
      color: "#8B5CF6",
    },
    {
      code: "EXCEPTIONNEL",
      name: "Congé exceptionnel",
      maxDaysPerYear: 10,
      isPaid: true,
      requiresDoc: false,
      color: "#10B981",
    },
    {
      code: "FORMATION",
      name: "Congé de formation",
      maxDaysPerYear: null,
      isPaid: true,
      requiresDoc: true,
      color: "#6366F1",
    },
    {
      code: "SANS_SOLDE",
      name: "Congé sans solde",
      maxDaysPerYear: null,
      isPaid: false,
      requiresDoc: false,
      color: "#94A3B8",
    },
    {
      code: "DECES",
      name: "Congé pour décès (famille)",
      maxDaysPerYear: 5,
      isPaid: true,
      requiresDoc: false,
      color: "#374151",
    },
    {
      code: "MARIAGE",
      name: "Congé de mariage",
      maxDaysPerYear: 5,
      isPaid: true,
      requiresDoc: false,
      color: "#F97316",
    },
  ];

  for (const t of types) {
    await db.leaveType.upsert({
      where: { code: t.code },
      update: {},
      create: t,
    });
  }

  console.log(`    ✓ ${types.length} leave types created`);
}

// ─── Salary Components ────────────────────────────────────────────────────────

async function seedSalaryComponents() {
  console.log("  → Salary components …");

  const components = [
    // Indemnités (positive, added to gross)
    {
      code: "IND_RESIDENCE",
      name: "Indemnité de résidence",
      type: "INDEMNITE",
      isFixed: false,
      defaultRate: 0.10, // 10% of base salary
      isTaxable: false,
      isActive: true,
    },
    {
      code: "IND_NUISANCE",
      name: "Indemnité pour nuisances",
      type: "INDEMNITE",
      isFixed: false,
      defaultRate: 0.15,
      isTaxable: false,
      isActive: true,
    },
    {
      code: "IND_RESPONSABILITE",
      name: "Indemnité de responsabilité",
      type: "INDEMNITE",
      isFixed: false,
      defaultRate: 0.20,
      isTaxable: true,
      isActive: true,
    },
    {
      code: "IND_DOCUMENTATION",
      name: "Indemnité de documentation",
      type: "INDEMNITE",
      isFixed: true,
      defaultRate: 2000,
      isTaxable: false,
      isActive: true,
    },
    // Primes (positive, added to gross)
    {
      code: "PRIME_RENDEMENT",
      name: "Prime de rendement",
      type: "PRIME",
      isFixed: false,
      defaultRate: 0.20,
      isTaxable: true,
      isActive: true,
    },
    {
      code: "PRIME_ASSIDUITE",
      name: "Prime d'assiduité",
      type: "PRIME",
      isFixed: false,
      defaultRate: 0.10,
      isTaxable: true,
      isActive: true,
    },
    {
      code: "PRIME_BILAN",
      name: "Prime de bilan annuel",
      type: "PRIME",
      isFixed: true,
      defaultRate: 15000,
      isTaxable: true,
      isActive: true,
    },
    // Retenues (deductions, negative)
    {
      code: "RETENUE_CNAS",
      name: "Retenue CNAS (9%)",
      type: "RETENUE",
      isFixed: false,
      defaultRate: 0.09,
      isTaxable: false,
      isActive: true,
    },
    {
      code: "RETENUE_RETRAITE",
      name: "Retenue retraite (6%)",
      type: "RETENUE",
      isFixed: false,
      defaultRate: 0.06,
      isTaxable: false,
      isActive: true,
    },
    {
      code: "RETENUE_IRG",
      name: "Impôt sur le revenu global (IRG)",
      type: "RETENUE",
      isFixed: false,
      defaultRate: 0.0, // Calculated by progressive scale — set per slip
      isTaxable: false,
      isActive: true,
    },
  ];

  for (const c of components) {
    await db.salaryComponent.upsert({
      where: { code: c.code },
      update: {},
      create: c,
    });
  }

  console.log(`    ✓ ${components.length} salary components created`);
}

// ─── Sample Employees ─────────────────────────────────────────────────────────
// Mirrors the fixtures already shown in the UI, giving the app live data
// immediately after the first migration.

async function seedEmployees() {
  console.log("  → Sample employees …");

  const gradeATT = await db.grade.findUnique({ where: { code: "ATT-A4" } });
  const gradeING = await db.grade.findUnique({ where: { code: "ING-A2" } });
  const gradeADM = await db.grade.findUnique({ where: { code: "ADM-A2" } });
  const gradeTECH = await db.grade.findUnique({ where: { code: "TECH-B2" } });
  const gradeSEC = await db.grade.findUnique({ where: { code: "SECDIR-B" } });

  const echelonFor = async (gradeId: string, n: number) =>
    db.echelon.findUnique({ where: { gradeId_number: { gradeId, number: n } } });

  const dirRH = await db.organization.findUnique({ where: { code: "DIR-RH" } });
  const dirFin = await db.organization.findUnique({ where: { code: "DIR-FIN" } });
  const dirTech = await db.organization.findUnique({ where: { code: "DIR-TECH" } });
  const svcGen = await db.organization.findUnique({ where: { code: "SVC-GEN" } });

  if (!gradeATT || !gradeING || !gradeADM || !gradeTECH || !gradeSEC) {
    throw new Error("Grade seed data missing — run grades seed first.");
  }
  if (!dirRH || !dirFin || !dirTech || !svcGen) {
    throw new Error("Organization seed data missing — run org seed first.");
  }

  const employees = [
    {
      matricule: matricule(1),
      lastName: "Benali",
      firstName: "Amina",
      lastNameAr: "بن علي",
      firstNameAr: "آمنة",
      gender: "F" as Gender,
      dateOfBirth: new Date("1988-03-15"),
      placeOfBirth: "Alger",
      nationalId: "198803150160001",
      maritalStatus: "MARIE" as MaritalStatus,
      childrenCount: 2,
      phone: "0550 123 456",
      wilaya: "Alger",
      hireDate: new Date("2012-09-01"),
      positionTitle: "Attachée d'administration",
      gradeId: gradeATT.id,
      echelonId: (await echelonFor(gradeATT.id, 5))?.id,
      organizationId: dirFin.id,
    },
    {
      matricule: matricule(2),
      lastName: "Khelifi",
      firstName: "Youcef",
      lastNameAr: "خليفي",
      firstNameAr: "يوسف",
      gender: "M" as Gender,
      dateOfBirth: new Date("1985-07-22"),
      placeOfBirth: "Oran",
      nationalId: "198507220310002",
      maritalStatus: "MARIE" as MaritalStatus,
      childrenCount: 3,
      phone: "0661 987 654",
      wilaya: "Alger",
      hireDate: new Date("2010-03-01"),
      positionTitle: "Ingénieur principal en informatique",
      gradeId: gradeING.id,
      echelonId: (await echelonFor(gradeING.id, 7))?.id,
      organizationId: dirTech.id,
    },
    {
      matricule: matricule(3),
      lastName: "Mebarki",
      firstName: "Fatima Zohra",
      lastNameAr: "مبارقي",
      firstNameAr: "فاطمة الزهراء",
      gender: "F" as Gender,
      dateOfBirth: new Date("1990-11-05"),
      placeOfBirth: "Constantine",
      nationalId: "199011050250003",
      maritalStatus: "CELIBATAIRE" as MaritalStatus,
      childrenCount: 0,
      phone: "0770 456 789",
      wilaya: "Alger",
      hireDate: new Date("2015-01-15"),
      status: "EN_CONGE" as const,
      positionTitle: "Administrateur des RH",
      gradeId: gradeADM.id,
      echelonId: (await echelonFor(gradeADM.id, 3))?.id,
      organizationId: dirRH.id,
    },
    {
      matricule: matricule(4),
      lastName: "Cherif",
      firstName: "Mohamed",
      lastNameAr: "شريف",
      firstNameAr: "محمد",
      gender: "M" as Gender,
      dateOfBirth: new Date("1992-04-18"),
      placeOfBirth: "Sétif",
      nationalId: "199204180190004",
      maritalStatus: "MARIE" as MaritalStatus,
      childrenCount: 1,
      phone: "0553 321 654",
      wilaya: "Alger",
      hireDate: new Date("2018-06-01"),
      positionTitle: "Technicien supérieur en réseaux",
      gradeId: gradeTECH.id,
      echelonId: (await echelonFor(gradeTECH.id, 2))?.id,
      organizationId: dirTech.id,
    },
    {
      matricule: matricule(5),
      lastName: "Bouzid",
      firstName: "Salima",
      lastNameAr: "بوزيد",
      firstNameAr: "سليمة",
      gender: "F" as Gender,
      dateOfBirth: new Date("1987-09-30"),
      placeOfBirth: "Tizi Ouzou",
      nationalId: "198709300150005",
      maritalStatus: "MARIE" as MaritalStatus,
      childrenCount: 2,
      phone: "0660 789 123",
      wilaya: "Alger",
      hireDate: new Date("2011-11-01"),
      status: "SUSPENDU" as const,
      positionTitle: "Secrétaire de direction",
      gradeId: gradeSEC.id,
      echelonId: (await echelonFor(gradeSEC.id, 6))?.id,
      organizationId: svcGen.id,
    },
  ];

  for (const emp of employees) {
    await db.employee.upsert({
      where: { matricule: emp.matricule },
      update: {},
      create: emp,
    });
  }

  console.log(`    ✓ ${employees.length} sample employees created`);
}

// ─── Attendance ───────────────────────────────────────────────────────────────

async function seedAttendance() {
  console.log("  → Attendance records …");

  const employees = await db.employee.findMany({ select: { id: true } });
  if (employees.length === 0) {
    console.log("    ⚠ No employees found — skipping attendance seed.");
    return;
  }

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth(); // 0-indexed
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const statuses: Array<"PRESENT" | "ABSENT" | "RETARD" | "EN_CONGE" | "MISSION"> = [
    "PRESENT", "ABSENT", "RETARD", "EN_CONGE", "MISSION",
  ];
  // Weighted distribution: mostly present
  const weights = [70, 8, 10, 7, 5];
  function weightedRandom(): (typeof statuses)[number] {
    const total = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    for (let i = 0; i < weights.length; i++) {
      r -= weights[i];
      if (r <= 0) return statuses[i];
    }
    return "PRESENT";
  }

  let count = 0;
  for (const emp of employees) {
    const today = now.getDate();
    const lastDay = Math.min(today, daysInMonth);

    for (let d = 1; d <= lastDay; d++) {
      const date = new Date(year, month, d);
      const dayOfWeek = date.getDay();
      // Skip Friday & Saturday (Algerian weekend)
      if (dayOfWeek === 5 || dayOfWeek === 6) continue;

      const status = weightedRandom();
      let checkIn: Date | null = null;
      let checkOut: Date | null = null;
      let hoursWorked: number | null = null;
      let lateMinutes: number | null = null;

      if (status === "PRESENT") {
        const inH = 7 + Math.floor(Math.random() * 1); // 7:00-7:59
        const inM = Math.floor(Math.random() * 60);
        checkIn = new Date(year, month, d, inH, inM);
        const outH = 16 + Math.floor(Math.random() * 2); // 16:00-17:59
        const outM = Math.floor(Math.random() * 60);
        checkOut = new Date(year, month, d, outH, outM);
        hoursWorked = Math.round(((checkOut.getTime() - checkIn.getTime()) / 3600000) * 100) / 100;
      } else if (status === "RETARD") {
        const inH = 8 + Math.floor(Math.random() * 2); // 8:00-9:59 (late)
        const inM = Math.floor(Math.random() * 60);
        checkIn = new Date(year, month, d, inH, inM);
        lateMinutes = (inH - 8) * 60 + inM;
        const outH = 16 + Math.floor(Math.random() * 2);
        const outM = Math.floor(Math.random() * 60);
        checkOut = new Date(year, month, d, outH, outM);
        hoursWorked = Math.round(((checkOut.getTime() - checkIn.getTime()) / 3600000) * 100) / 100;
      }

      await db.attendance.upsert({
        where: { employeeId_date: { employeeId: emp.id, date } },
        update: { status, checkIn, checkOut, hoursWorked, lateMinutes },
        create: {
          employeeId: emp.id,
          date,
          status,
          checkIn,
          checkOut,
          hoursWorked,
          lateMinutes,
        },
      });
      count++;
    }
  }

  console.log(`    ✓ ${count} attendance records created`);
}

// ─── Admin User ───────────────────────────────────────────────────────────────

async function seedAdminUser() {
  console.log("  → Admin user …");

  // bcrypt hash of "Admin@2026!" with 12 rounds
  const bcrypt = await import("bcryptjs");
  const devHash = await bcrypt.hash("Admin@2026!", 12);

  await db.user.upsert({
    where: { email: "admin@grh.dz" },
    update: {},
    create: {
      email: "admin@grh.dz",
      name: "Administrateur Système",
      passwordHash: devHash,
      role: "SUPER_ADMIN",
      isActive: true,
    },
  });

  console.log("    ✓ admin@grh.dz created (SUPER_ADMIN) — password: Admin@2026!");
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log("\n🌱 Seeding database …\n");

  await seedOrganizations();
  await seedGrades();
  await seedLeaveTypes();
  await seedSalaryComponents();
  await seedEmployees();
  await seedAttendance();
  await seedAdminUser();

  console.log("\n✅ Seed complete.\n");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
