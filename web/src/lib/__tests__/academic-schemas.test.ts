import { describe, expect, it } from 'vitest';
import {
  courseSchema,
  departmentSchema,
  facultySchema,
} from '@/lib/academic-schemas';

describe('academic-schemas', () => {
  const validUuid = '550e8400-e29b-41d4-a716-446655440000';

  it('trims and validates facultySchema', () => {
    expect(facultySchema.safeParse({ name: '   ' }).success).toBe(false);

    const parsed = facultySchema.parse({
      name: '  Engineering  ',
      description: '  JIT  ',
    });
    expect(parsed).toEqual({ name: 'Engineering', description: 'JIT' });
  });

  it('validates departmentSchema with optional code and UUID facultyId', () => {
    expect(
      departmentSchema.safeParse({
        name: 'Software Engineering',
        facultyId: 'not-a-uuid',
      }).success,
    ).toBe(false);

    const parsed = departmentSchema.parse({
      name: '  Software Engineering ',
      code: '  SWE ',
      facultyId: validUuid,
    });
    expect(parsed).toEqual({
      name: 'Software Engineering',
      code: 'SWE',
      facultyId: validUuid,
    });
  });

  it('validates courseSchema requiring code, name, and UUID departmentId', () => {
    expect(
      courseSchema.safeParse({
        departmentId: validUuid,
        code: '',
        name: 'Algorithms',
      }).success,
    ).toBe(false);

    const parsed = courseSchema.parse({
      departmentId: validUuid,
      code: ' SWE201 ',
      name: ' Algorithms ',
      description: '',
    });
    expect(parsed).toEqual({
      departmentId: validUuid,
      code: 'SWE201',
      name: 'Algorithms',
      description: '',
    });
  });
});
