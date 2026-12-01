import { z } from "zod";

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name must be under 80 characters"),
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(128, "Password must be under 128 characters"),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  preferences: z
    .object({
      defaultUnit: z.enum(["m", "cm", "ft"]).optional(),
      gridSize: z.number().min(5).max(200).optional(),
      snapToGrid: z.boolean().optional(),
      snapToEndpoints: z.boolean().optional(),
      theme: z.enum(["system", "light", "dark"]).optional(),
    })
    .optional(),
});
