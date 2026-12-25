import { z } from 'zod';

export const rejectPaymentSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(3, 'Rejection reason must be at least 3 characters')
    .max(500, 'Rejection reason must be at most 500 characters'),
});

export type RejectPaymentFormValues = z.infer<typeof rejectPaymentSchema>;
