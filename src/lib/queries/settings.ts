import { db } from "@/lib/db";

const DEFAULT_SETTINGS: Record<string, string> = {
  "org.name": "Ministère de la Fonction Publique et de la Transformation de l'Administration",
  "org.nameAr": "وزارة الوظيفة العمومية وتحويل الدولة",
  "org.code": "MIN-FPAT",
  "org.address": "Palais du Gouvernement, Rue du Docteur Saâdane, Alger",
  "org.phone": "+213 21 73 00 00",
  "org.email": "contact@grh.dz",
  "org.website": "https://www.fonction-publique.gov.dz",
  "locale.default": "fr",
  "locale.timezone": "Africa/Algiers",
  "locale.dateFormat": "DD/MM/YYYY",
  "locale.currency": "DZD",
  "locale.weekStart": "sunday",
  "locale.fiscalYearStart": "01",
  "system.matriculePrefix": "AGT",
  "system.matriculeYear": "2026",
  "system.sessionTimeout": "30",
  "appearance.primaryColor": "#3B82F6",
  "security.minPasswordLength": "8",
  "security.requireUpper": "true",
  "security.requireDigit": "true",
  "security.requireSpecial": "true",
  "security.passwordExpiry": "90",
  "security.maxAttempts": "5",
  "security.sessionTimeout": "30",
  "security.concurrentSessions": "1",
  "security.ipRestriction": "none",
  "security.auditRetention": "365",
  "security.logLevel": "full",
  "security.twoFactor": "false",
};

export async function getSettings(): Promise<Record<string, string>> {
  try {
    const rows = await db.systemSetting.findMany();
    const fromDb: Record<string, string> = {};
    for (const row of rows) fromDb[row.key] = row.value;
    return { ...DEFAULT_SETTINGS, ...fromDb };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export async function getSetting(key: string): Promise<string> {
  try {
    const row = await db.systemSetting.findUnique({ where: { key } });
    return row?.value ?? DEFAULT_SETTINGS[key] ?? "";
  } catch {
    return DEFAULT_SETTINGS[key] ?? "";
  }
}
