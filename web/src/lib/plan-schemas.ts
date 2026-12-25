import { z } from 'zod';
import { ALL_PLAN_LIMIT_TYPES } from '@/types/plans';

export const planLimitTypeSchema = z.enum([
  'EXAMINATION',
  'LECTURE_NOTES',
  'VIDEO',
  'PROJECT',
  'ASSIGNMENT',
  'PRESENTATION',
  'OTHER',
]);

export const planLimitRowSchema = z
  .object({
    limitType: planLimitTypeSchema,
    canAccess: z.boolean(),
    unlimited: z.boolean(),
    maxItems: z
      .union([z.literal(''), z.coerce.number()])
      .nullable()
      .optional(),
  })
  .superRefine((row, ctx) => {
    if (!row.canAccess || row.unlimited) {
      return;
    }

    if (
      row.maxItems === null ||
      row.maxItems === undefined ||
      row.maxItems === ''
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['maxItems'],
        message: 'Enter a max limit or select Unlimited',
      });
      return;
    }

    const num = Number(row.maxItems);
    if (!Number.isInteger(num) || num < 1) {
      ctx.addIssue({
        code: 'custom',
        path: ['maxItems'],
        message: 'Max items must be a whole number of at least 1',
      });
    }
  });

export const planFormSchema = z
  .object({
    isDefault: z.boolean().default(false),
    name: z
      .string()
      .trim()
      .min(1, 'Plan name is required')
      .max(120, 'Plan name must be at most 120 characters'),
    description: z
      .string()
      .trim()
      .max(2000, 'Description must be at most 2000 characters')
      .optional()
      .or(z.literal('')),
    price: z.coerce
      .number({ message: 'Price must be a valid number' })
      .min(0, 'Price cannot be negative')
      .refine(
        (val) => Math.abs(Math.round(val * 100) - val * 100) < 1e-6,
        'Price can have at most 2 decimal places',
      ),
    durationDays: z
      .union([z.literal(''), z.coerce.number()])
      .nullable()
      .optional(),
    limits: z
      .array(planLimitRowSchema)
      .length(ALL_PLAN_LIMIT_TYPES.length, 'All 7 limit types are required'),
  })
  .superRefine((data, ctx) => {
    if (data.isDefault) {
      if (data.price !== 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['price'],
          message: 'Default Free Plan must have a price of 0',
        });
      }
      return;
    }

    if (
      data.durationDays === null ||
      data.durationDays === undefined ||
      data.durationDays === ''
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['durationDays'],
        message: 'Duration in days is required',
      });
      return;
    }

    const days = Number(data.durationDays);
    if (!Number.isInteger(days) || days < 1) {
      ctx.addIssue({
        code: 'custom',
        path: ['durationDays'],
        message: 'Duration must be a whole number of at least 1 day',
      });
    }
  });

export type PlanFormInput = z.input<typeof planFormSchema>;
export type PlanFormValues = z.output<typeof planFormSchema>;
export type PlanLimitRowInput = z.input<typeof planLimitRowSchema>;
