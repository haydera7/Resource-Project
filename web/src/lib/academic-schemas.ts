import { z } from 'zod';

export const facultySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Faculty name is required')
    .max(150, 'Faculty name must be at most 150 characters'),
  description: z
    .string()
    .trim()
    .max(1000, 'Description must be at most 1000 characters')
    .optional()
    .or(z.literal('')),
});

export const departmentSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Department name is required')
    .max(150, 'Department name must be at most 150 characters'),
  code: z
    .string()
    .trim()
    .max(30, 'Department code must be at most 30 characters')
    .optional()
    .or(z.literal('')),
  facultyId: z.string().uuid('Please select a faculty'),
});

export const courseSchema = z.object({
  departmentId: z.string().uuid('Please select a department'),
  code: z
    .string()
    .trim()
    .min(1, 'Course code is required')
    .max(30, 'Course code must be at most 30 characters'),
  name: z
    .string()
    .trim()
    .min(1, 'Course name is required')
    .max(150, 'Course name must be at most 150 characters'),
  description: z
    .string()
    .trim()
    .max(1000, 'Description must be at most 1000 characters')
    .optional()
    .or(z.literal('')),
});

export type FacultyFormValues = z.infer<typeof facultySchema>;
export type DepartmentFormValues = z.infer<typeof departmentSchema>;
export type CourseFormValues = z.infer<typeof courseSchema>;
