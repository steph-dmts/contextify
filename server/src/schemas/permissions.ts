import { z } from 'zod';

export const grantPermissionSchema = z.object({
  applicationId: z.string().uuid(),
  contextId: z.string().uuid(),
});

export const applicationSchema = z.object({
  name: z.string().min(1),
  description: z.string().default(''),
});

export const negotiateSchema = z.object({
  fields_needed: z.array(z.string().min(1)).min(1),
  purpose: z.string().min(1),
});

export type GrantPermissionInput = z.infer<typeof grantPermissionSchema>;
export type ApplicationInput = z.infer<typeof applicationSchema>;
export type NegotiateInput = z.infer<typeof negotiateSchema>;
