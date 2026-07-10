import { z } from "zod";

const phoneRegex = /^\+?[0-9]{9,15}$/;
const codeRegex = /^(MGR|DIR)-[A-F0-9]{6}$/i;

export const registerSchema = z.discriminatedUnion("role", [
  z.object({
    role: z.literal("sales"),
    name: z.string().trim().min(2).max(80),
    phone: z.string().trim().regex(phoneRegex),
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
    phone: z.string().trim().regex(phoneRegex),
    password: z.string().min(6).max(72),
    managerCode: z
      .string()
      .trim()
      .toUpperCase()
      .regex(codeRegex, "Enter a valid manager code (e.g. MGR-ABC123)"),
  }),
]);

export const loginSchema = z.object({
  phone: z
    .string()
    .trim()
    .regex(phoneRegex, "Enter a valid phone number (9-15 digits)"),
  password: z.string().min(1, "Password is required"),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().regex(phoneRegex),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(6).max(72).optional(),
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
  phone: z.string().trim().regex(phoneRegex),
  password: z.string().min(6).max(72),
});
