import { z } from 'zod';
import { planLimitTypeSchema } from './plan-schemas';

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Category name is required')
    .max(120, 'Category name must be at most 120 characters'),
  planLimitType: planLimitTypeSchema.nullable().optional(),
});

const optionalSemesterSchema = z
  .union([
    z.literal(''),
    z.coerce
      .number()
      .int('Semester must be a whole number')
      .min(1, 'Semester must be between 1 and 12')
      .max(12, 'Semester must be between 1 and 12'),
  ])
  .optional();

export const createResourceSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title is required')
    .max(255, 'Title must be at most 255 characters'),
  description: z
    .string()
    .trim()
    .max(2000, 'Description must be at most 2000 characters')
    .optional()
    .or(z.literal('')),
  departmentId: z.string().uuid('Please select a department'),
  categoryId: z.string().uuid('Please select a category'),
  semester: optionalSemesterSchema,
  status: z.enum(['DRAFT', 'PUBLISHED']),
});

export const updateResourceSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title is required')
    .max(255, 'Title must be at most 255 characters'),
  description: z
    .string()
    .trim()
    .max(2000, 'Description must be at most 2000 characters')
    .optional()
    .or(z.literal('')),
  categoryId: z.string().uuid('Please select a category'),
  semester: optionalSemesterSchema,
});

export type CategoryFormValues = z.infer<typeof categorySchema>;
export type CreateResourceFormInput = z.input<typeof createResourceSchema>;
export type CreateResourceFormValues = z.output<typeof createResourceSchema>;
export type UpdateResourceFormInput = z.input<typeof updateResourceSchema>;
export type UpdateResourceFormValues = z.output<typeof updateResourceSchema>;
