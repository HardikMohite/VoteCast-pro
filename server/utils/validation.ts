import { z } from 'zod';

export const voterRegistrationSchema = z.object({
  nationalIdNumber: z.string().min(5).max(50).regex(/^[a-zA-Z0-9]+$/, "National ID must be alphanumeric"),
  firstName: z.string().min(2).max(50).regex(/^[a-zA-Z\s'-]+$/, "Invalid characters in first name"),
  lastName: z.string().min(2).max(50).regex(/^[a-zA-Z\s'-]+$/, "Invalid characters in last name"),
  email: z.string().email().max(100),
  password: z.string().min(8).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).*$/, "Password must contain uppercase, lowercase, and number"),
});

export const loginSchema = z.object({
  email: z.string().email().max(100),
  password: z.string().min(1, "Password is required").max(128),
});

export const electionSchema = z.object({
  title: z.string().min(3).max(255).regex(/^[^<>]+$/, "Invalid characters in title"),
  description: z.string().max(1000).regex(/^[^<>]*$/, "Invalid characters in description").optional(),
  start_time: z.string().datetime({ message: "Must be a valid ISO datetime string" }),
  end_time: z.string().datetime({ message: "Must be a valid ISO datetime string" }),
  election_type: z.string().max(100).regex(/^[a-zA-Z0-9\s_]+$/).optional(),
});

export const candidateSchema = z.object({
  election_id: z.number().int().positive(),
  full_name: z.string().min(2).max(100).regex(/^[^<>]+$/, "Invalid characters"),
  party_name: z.string().max(100).regex(/^[^<>]*$/, "Invalid characters").optional().nullable(),
  age: z.number().int().positive().max(150).optional().nullable(),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY']).optional().nullable(),
  symbol_url: z.string().url().max(1000).optional().nullable(),
  bio: z.string().max(2000).regex(/^[^<>]*$/, "Invalid characters in bio").optional().nullable(),
});

