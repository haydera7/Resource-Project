import { describe, expect, it } from 'vitest';
import { formatExamYear, suggestExamTitle } from '@/lib/exam-helpers';
import {
  createExaminationSchema,
  updateExaminationSchema,
} from '@/lib/examination-schemas';

const DEPT_ID = '550e8400-e29b-41d4-a716-446655440000';
const COURSE_ID = '660e8400-e29b-41d4-a716-446655440001';

describe('examination-schemas', () => {
  it('validates a complete createExaminationSchema payload and trims title', () => {
    const res = createExaminationSchema.safeParse({
      title: '  CS301 Final 2025  ',
      departmentId: DEPT_ID,
      courseId: COURSE_ID,
      year: '2025',
      type: 'FINAL',
      semester: '1',
    });

    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.title).toBe('CS301 Final 2025');
      expect(res.data.year).toBe(2025);
      expect(res.data.semester).toBe(1);
    }
  });

  it('rejects years outside 1900-2100 or non-integers', () => {
    expect(
      createExaminationSchema.safeParse({
        title: 'Exam',
        departmentId: DEPT_ID,
        courseId: COURSE_ID,
        year: 1899,
        type: 'MIDTERM',
      }).success,
    ).toBe(false);

    expect(
      createExaminationSchema.safeParse({
        title: 'Exam',
        departmentId: DEPT_ID,
        courseId: COURSE_ID,
        year: 2101,
        type: 'MIDTERM',
      }).success,
    ).toBe(false);

    expect(
      createExaminationSchema.safeParse({
        title: 'Exam',
        departmentId: DEPT_ID,
        courseId: COURSE_ID,
        year: 2024.5,
        type: 'MIDTERM',
      }).success,
    ).toBe(false);
  });

  it('requires departmentId, courseId, title, type, and year', () => {
    const res = createExaminationSchema.safeParse({
      title: '   ',
      departmentId: 'invalid',
      courseId: '',
      year: 2024,
      type: 'QUIZ',
    });

    expect(res.success).toBe(false);
    if (!res.success) {
      const paths = res.error.issues.map((i) => i.path[0]);
      expect(paths).toContain('title');
      expect(paths).toContain('departmentId');
      expect(paths).toContain('courseId');
    }
  });

  it('validates updateExaminationSchema and semester range', () => {
    expect(
      updateExaminationSchema.safeParse({
        title: 'Updated Exam',
        courseId: COURSE_ID,
        year: 2024,
        type: 'SUPPLEMENTARY',
        semester: 13,
      }).success,
    ).toBe(false);

    expect(
      updateExaminationSchema.safeParse({
        title: 'Updated Exam',
        courseId: COURSE_ID,
        year: 2024,
        type: 'SUPPLEMENTARY',
        semester: '',
      }).success,
    ).toBe(true);
  });
});

describe('exam-helpers', () => {
  it('formats exam year through formatExamYear', () => {
    expect(formatExamYear(2025)).toBe('2025');
    expect(formatExamYear(2017)).toBe('2017');
  });

  it('suggests automatic exam title from course code, type, and year', () => {
    expect(
      suggestExamTitle({
        courseCode: 'CS301',
        type: 'FINAL',
        year: 2025,
      }),
    ).toBe('CS301 Final 2025');

    expect(
      suggestExamTitle({
        courseCode: '',
        type: 'FINAL',
        year: 2025,
      }),
    ).toBe('');
  });
});
