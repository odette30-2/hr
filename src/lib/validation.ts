import { z } from "zod";

const required = (label: string) => z.string().min(1, `${label} est requis`);

export const employeeSchema = z.object({
  lastName: required("Le nom"),
  firstName: required("Le prénom"),
  lastNameAr: z.string().optional().nullable(),
  firstNameAr: z.string().optional().nullable(),
  gender: z.enum(["M", "F"], { message: "Le genre est requis" }),
  dateOfBirth: required("La date de naissance"),
  placeOfBirth: required("Le lieu de naissance"),
  nationalId: required("Le NIN"),
  maritalStatus: z.enum(["CELIBATAIRE", "MARIE", "DIVORCE", "VEUF"], {
    message: "La situation familiale est requise",
  }),
  childrenCount: z.coerce.number().int().min(0).default(0),
  personalEmail: z.string().email("Email invalide").optional().nullable().or(z.literal("")),
  phone: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  wilaya: z.string().optional().nullable(),
  commune: z.string().optional().nullable(),
  positionTitle: z.string().optional().nullable(),
  gradeId: required("Le grade"),
  echelonId: z.string().optional().nullable(),
  organizationId: required("La direction/service"),
});

export const leaveRequestSchema = z.object({
  employeeId: required("L'employé"),
  leaveTypeId: required("Le type de congé"),
  startDate: required("La date de début"),
  endDate: required("La date de fin"),
  days: z.coerce.number().int().min(1, "Le nombre de jours doit être au moins 1"),
  reason: z.string().optional().nullable(),
});

export const invoiceSchema = z.object({
  reference: required("La référence"),
  supplier: required("Le fournisseur"),
  category: required("La catégorie"),
  amount: z.coerce.number().positive("Le montant doit être positif"),
  issuedOn: required("La date d'émission"),
  dueDate: required("La date d'échéance"),
  notes: z.string().optional().nullable(),
});

export const announcementSchema = z.object({
  title: required("Le titre"),
  body: z.string().min(10, "Le contenu doit faire au moins 10 caractères"),
  audience: z.string().default("All staff"),
  priority: z.enum(["high", "medium", "normal"]).default("normal"),
});

export const userSchema = z.object({
  name: required("Le nom"),
  email: z.string().email("Adresse e-mail invalide"),
  password: z.string().min(8, "Le mot de passe doit contenir au moins 8 caractères"),
  role: z.enum(["SUPER_ADMIN", "DRH", "GESTIONNAIRE", "VALIDATEUR", "LECTEUR"]),
});

export const performanceSchema = z.object({
  employeeId: required("L'employé"),
  period: required("La période"),
  objective: z.coerce.number().int().min(0).max(100),
  behavior: z.coerce.number().int().min(0).max(100),
  attendance: z.coerce.number().int().min(0).max(100),
  notes: z.string().optional().nullable(),
});

export const loginSchema = z.object({
  email: z.string().email("Adresse e-mail invalide"),
  password: z.string().min(1, "Le mot de passe est requis"),
});

export const documentGenerateSchema = z.object({
  type: z.string().min(1, "Le type de document est requis"),
  employeeId: z.string().min(1, "L'employé est requis"),
});

export function parseForm<T extends z.ZodType>(
  schema: T,
  formData: FormData,
): { success: true; data: z.infer<T> } | { success: false; fieldErrors: Record<string, string> } {
  const raw: Record<string, unknown> = {};
  formData.forEach((value, key) => {
    raw[key] = typeof value === "string" ? value.trim() : value;
  });

  const result = schema.safeParse(raw);
  if (result.success) return { success: true, data: result.data };

  const fieldErrors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0]?.toString();
    if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return { success: false, fieldErrors };
}
