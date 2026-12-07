import { z } from 'zod';

export const targetTypes = ['web', 'api', 'surface', 'cloud'] as const;

export const engagementInput = z.object({
  type: z.enum(targetTypes),
  target: z.string().trim().min(3, 'Enter a URL, API or domain to test.').max(300),
  email: z.string().trim().toLowerCase().email('Enter a valid work email.').max(254),
  authorized: z.literal(true, { errorMap: () => ({ message: 'Confirm that you own this target or are authorized to test it.' }) }),
  // Honeypot: real users never fill this in.
  website: z.string().max(0).optional().or(z.literal('')),
});

export const leadInput = z.object({
  kind: z.enum(['contact', 'sample-report']),
  name: z.string().trim().min(1, 'Name is required.').max(120),
  email: z.string().trim().toLowerCase().email('Enter a valid work email.').max(254),
  company: z.string().trim().max(160).optional().default(''),
  message: z.string().trim().max(4000).optional().default(''),
  website: z.string().max(0).optional().or(z.literal('')),
});

export const verifyInput = z.object({
  key: z.string().min(10).max(100),
  method: z.enum(['dns', 'file', 'email']),
  mailbox: z.enum(['admin', 'security', 'hostmaster', 'webmaster', 'postmaster']).optional(),
});

export type EngagementInput = z.infer<typeof engagementInput>;
export type LeadInput = z.infer<typeof leadInput>;
export type VerifyInput = z.infer<typeof verifyInput>;

export function firstError(err: z.ZodError): string {
  return err.issues[0]?.message || 'Check the form and try again.';
}
