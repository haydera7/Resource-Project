import { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { z } from 'zod';
import { ApiError } from '@/types/api';

export const PASSWORD_POLICY_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
export const PASSWORD_POLICY_MESSAGE =
  'Password must be at least 8 characters and include at least one letter and one number';

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(PASSWORD_POLICY_REGEX, PASSWORD_POLICY_MESSAGE);

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
});

export const resetPasswordSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Enter the 6-digit reset code'),
  newPassword: passwordSchema,
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, 'Confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  });

export const updateProfileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, 'Full name is required')
    .max(150, 'Full name must be at most 150 characters'),
  phone: z
    .string()
    .trim()
    .max(30, 'Phone number must be at most 30 characters')
    .optional()
    .or(z.literal('')),
});

export const createAdminSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, 'Full name is required')
    .max(150, 'Full name must be at most 150 characters'),
  email: z.string().trim().email('Enter a valid email address'),
  password: passwordSchema,
  facultyId: z.string().uuid('Select a faculty'),
  status: z.enum(['ACTIVE', 'DISABLED']),
});

export const updateAdminSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, 'Full name is required')
    .max(150, 'Full name must be at most 150 characters'),
  facultyId: z.string().uuid('Select a faculty'),
  status: z.enum(['ACTIVE', 'DISABLED']),
});

export const resetAdminPasswordSchema = z.object({
  newPassword: passwordSchema,
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;
export type UpdateProfileFormValues = z.infer<typeof updateProfileSchema>;
export type CreateAdminFormValues = z.infer<typeof createAdminSchema>;
export type UpdateAdminFormValues = z.infer<typeof updateAdminSchema>;
export type ResetAdminPasswordFormValues = z.infer<
  typeof resetAdminPasswordSchema
>;

/**
 * Maps NestJS class-validator error messages onto matching React Hook Form fields.
 * Returns any unmapped error message so the caller can show a form-level alert.
 */
export function mapServerErrorsToForm<TFieldValues extends FieldValues>(
  error: ApiError,
  setError: UseFormSetError<TFieldValues>,
  fieldNames: readonly Path<TFieldValues>[],
): string | null {
  const unmapped: string[] = [];

  for (const msg of error.messages) {
    const lower = msg.toLowerCase();
    const matchedField = fieldNames.find((field) => {
      const normalized = String(field).toLowerCase();
      return (
        lower.includes(normalized) ||
        (normalized === 'fullname' && lower.includes('full name')) ||
        (normalized === 'facultyid' && lower.includes('faculty')) ||
        (normalized === 'currentpassword' && lower.includes('current password')) ||
        (normalized === 'newpassword' && lower.includes('new password'))
      );
    });

    if (matchedField) {
      setError(matchedField, { type: 'server', message: msg });
    } else {
      unmapped.push(msg);
    }
  }

  return unmapped.length > 0 ? unmapped.join(' ') : null;
}
