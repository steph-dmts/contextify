import { z } from 'zod';

export const legalIdentitySchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  middleName: z.string().optional(),
  dateOfBirth: z.string().optional(),
  nationality: z.string().optional(),
});

export const professionalIdentitySchema = z.object({
  displayName: z.string().min(1),
  title: z.string().optional(),
  organization: z.string().optional(),
  email: z.string().email().optional(),
  bio: z.string().optional(),
});

export const socialIdentitySchema = z.object({
  nickname: z.string().min(1),
  preferredName: z.string().optional(),
  bio: z.string().optional(),
  pronouns: z.string().optional(),
});

export const medicalIdentitySchema = z.object({
  fullName: z.string().min(1),
  dateOfBirth: z.string().min(1),
  bloodType: z.string().optional(),
  allergies: z.string().optional(),
  emergencyContact: z.string().optional(),
});

export const gamingIdentitySchema = z.object({
  gamertag: z.string().min(1),
  platform: z.string().optional(),
  rank: z.string().optional(),
  clan: z.string().optional(),
});

export const createIdentitySchema = z.object({
  contextId: z.string().uuid(),
  attributes: z.record(z.unknown()),
  locale: z.string().default('en'),
});

export const updateIdentitySchema = z.object({
  attributes: z.record(z.unknown()),
});

export type CreateIdentityInput = z.infer<typeof createIdentitySchema>;
export type UpdateIdentityInput = z.infer<typeof updateIdentitySchema>;
export type LegalIdentity = z.infer<typeof legalIdentitySchema>;
export type ProfessionalIdentity = z.infer<typeof professionalIdentitySchema>;
export type SocialIdentity = z.infer<typeof socialIdentitySchema>;
