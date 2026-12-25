import { z } from 'zod';

export const examinationTypeSchema = z.enum([
  'MIDTERM',
  'FINAL',
  'SUPPLEMENTARY',
  'QUIZ',
  'OTHER',
]);

export const examYearSchema = z.coerce
  .number({
    message: 'Year must be a valid number',
  })
  .int('Year must be a whole number')
  .min(1900, 'Year must be between 1900 and 2100')
  .max(2100, 'Year must be between 1900 and 2100');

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

export const createExaminationSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title is required')
    .max(255, 'Title must be at most 255 characters'),
  departmentId: z.string().uuid('Please select a department'),
  courseId: z.string().uuid('Please select a course'),
  year: examYearSchema,
  type: examinationTypeSchema,
  semester: optionalSemesterSchema,
});

export const updateExaminationSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title is required')
    .max(255, 'Title must be at most 255 characters'),
  courseId: z.string().uuid('Please select a course'),
  year: examYearSchema,
  type: examinationTypeSchema,
  semester: optionalSemesterSchema,
});

export type CreateExaminationFormInput = z.input<typeof createExaminationSchema>;
export type CreateExaminationFormValues = z.output<
  typeof createExaminationSchema
>;
export type UpdateExaminationFormInput = z.input<typeof updateExaminationSchema>;
export type UpdateExaminationFormValues = z.output<
  typeof updateExaminationSchema
>;
