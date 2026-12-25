import { z } from 'zod';

const collapseSpaces = (value: string) => value.trim().replace(/\s+/g, ' ');

export const bankAccountTypeSchema = z.enum(['BANK', 'MOBILE_MONEY', 'OTHER']);
export const bankAccountStatusSchema = z.enum(['ACTIVE', 'INACTIVE']);

export const bankAccountFormSchema = z.object({
  bankName: z
    .string()
    .transform(collapseSpaces)
    .pipe(
      z
        .string()
        .min(1, 'Bank or institution name is required')
        .max(120, 'Bank name must be at most 120 characters'),
    ),
  holderName: z
    .string()
    .transform(collapseSpaces)
    .pipe(
      z
        .string()
        .min(1, 'Account holder name is required')
        .max(150, 'Holder name must be at most 150 characters'),
    ),
  accountNumber: z
    .string()
    .transform(collapseSpaces)
    .pipe(
      z
        .string()
        .regex(
          /^[A-Za-z0-9 -]{4,30}$/,
          'Account number must be 4 to 30 characters using letters, digits, spaces, or hyphens',
        ),
    ),
  type: bankAccountTypeSchema,
  status: bankAccountStatusSchema.default('ACTIVE'),
  instructions: z
    .string()
    .trim()
    .max(1000, 'Instructions must be at most 1000 characters')
    .refine(
      (val) => !/[<>]/.test(val),
      'Instructions must be plain text without HTML or markup tags',
    )
    .optional()
    .or(z.literal('')),
});

export type BankAccountFormInput = z.input<typeof bankAccountFormSchema>;
export type BankAccountFormValues = z.output<typeof bankAccountFormSchema>;
