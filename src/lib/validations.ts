import { z } from "zod";
import { normalizePhone, PhoneValidationError } from "@/lib/phone";

const codeRegex = /^(MGR|DIR)-[A-F0-9]{6}$/i;

export const ethiopianPhoneSchema = z
  .string()
  .trim()
  .min(1, "Phone number is required")
  .transform((value, ctx) => {
    try {
      return normalizePhone(value);
    } catch (error) {
      const message =
        error instanceof PhoneValidationError
          ? error.message
          : "Enter a valid Ethiopian phone number";
      ctx.addIssue({ code: z.ZodIssueCode.custom, message });
      return z.NEVER;
    }
  });

export const registerSchema = z.discriminatedUnion("role", [
  z.object({
    role: z.literal("sales"),
    name: z.string().trim().min(2).max(80),
    phone: ethiopianPhoneSchema,
    password: z.string().min(6).max(72),
    directorCode: z
      .string()
      .trim()
      .toUpperCase()
      .regex(codeRegex, "Enter a valid director code (e.g. DIR-ABC123)"),
  }),
  z.object({
    role: z.literal("director"),
    name: z.string().trim().min(2).max(80),
    phone: ethiopianPhoneSchema,
    password: z.string().min(6).max(72),
    managerCode: z
      .string()
      .trim()
      .toUpperCase()
      .regex(codeRegex, "Enter a valid manager code (e.g. MGR-ABC123)"),
  }),
]);

export const loginSchema = z.object({
  phone: ethiopianPhoneSchema,
  password: z.string().min(1, "Password is required"),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: ethiopianPhoneSchema,
  currentPassword: z.string().optional(),
  newPassword: z.string().min(6).max(72).optional(),
});

export const forgotPasswordSchema = z.object({
  phone: ethiopianPhoneSchema,
});

export const resetPasswordSchema = z.object({
  phone: ethiopianPhoneSchema,
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter the 6-digit code from your SMS"),
  password: z.string().min(6).max(72),
});

export const visitSchema = z.object({
  id: z.string().uuid().optional(),
  businessName: z.string().trim().min(2).max(120),
  sector: z.enum(["restaurant", "hotel", "shop", "cafe", "other"]),
  area: z.string().trim().min(2).max(80),
  contactName: z.string().trim().max(80).optional().default(""),
  phone: z.string().trim().max(20).optional().default(""),
  website: z.string().trim().max(200).optional().default(""),
  status: z.enum(["accepted", "rejected", "follow-up", "no-decision-maker"]),
  notes: z.string().trim().max(500).optional().default(""),
  visitedAt: z.string().datetime().optional(),
});

export const syncVisitsSchema = z.object({
  visits: z.array(visitSchema.extend({ id: z.string().uuid() })).min(1).max(50),
});

export const createManagerSchema = z.object({
  adminSecret: z.string().min(1, "Admin secret is required"),
  name: z.string().trim().min(2).max(80),
  phone: ethiopianPhoneSchema,
  password: z.string().min(6).max(72),
});

export const createCallCenterSchema = createManagerSchema;

export const updateCallStatusSchema = z.object({
  callStatus: z.enum([
    "pending",
    "contacted",
    "no_answer",
    "callback",
    "completed",
    "not_interested",
  ]),
  callNotes: z.string().trim().max(500).optional().default(""),
});
