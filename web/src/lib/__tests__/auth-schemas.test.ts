import { describe, expect, it } from 'vitest';
import {
  changePasswordSchema,
  createAdminSchema,
  loginSchema,
  passwordSchema,
  resetPasswordSchema,
} from '@/lib/auth-schemas';

describe('auth-schemas', () => {
  it('enforces password policy (min 8 chars, at least one letter and one number)', () => {
    expect(passwordSchema.safeParse('short1').success).toBe(false);
    expect(passwordSchema.safeParse('onlyletters').success).toBe(false);
    expect(passwordSchema.safeParse('12345678').success).toBe(false);
    expect(passwordSchema.safeParse('ValidPass1').success).toBe(true);
  });

  it('validates loginSchema email and non-empty password', () => {
    expect(
      loginSchema.safeParse({ email: 'bad-email', password: '123' }).success,
    ).toBe(false);
    expect(
      loginSchema.safeParse({ email: 'admin@ju.edu.et', password: '' }).success,
    ).toBe(false);
    expect(
      loginSchema.safeParse({ email: 'admin@ju.edu.et', password: 'x' })
        .success,
    ).toBe(true);
  });

  it('validates 6-digit code in resetPasswordSchema', () => {
    expect(
      resetPasswordSchema.safeParse({
        email: 'admin@ju.edu.et',
        code: '12345',
        newPassword: 'Password1',
      }).success,
    ).toBe(false);

    expect(
      resetPasswordSchema.safeParse({
        email: 'admin@ju.edu.et',
        code: '123456',
        newPassword: 'Password1',
      }).success,
    ).toBe(true);
  });

  it('rejects mismatched passwords in changePasswordSchema', () => {
    const result = changePasswordSchema.safeParse({
      currentPassword: 'OldPass1',
      newPassword: 'NewPass1',
      confirmPassword: 'Different1',
    });
    expect(result.success).toBe(false);
  });

  it('validates createAdminSchema with UUID facultyId', () => {
    expect(
      createAdminSchema.safeParse({
        fullName: 'Dr. Kebede',
        email: 'kebede@ju.edu.et',
        password: 'Password1',
        facultyId: 'not-a-uuid',
        status: 'ACTIVE',
      }).success,
    ).toBe(false);

    expect(
      createAdminSchema.safeParse({
        fullName: 'Dr. Kebede',
        email: 'kebede@ju.edu.et',
        password: 'Password1',
        facultyId: '550e8400-e29b-41d4-a716-446655440000',
        status: 'ACTIVE',
      }).success,
    ).toBe(true);
  });
});
