import { ExaminationType } from '@/types/examinations';

export const EXAM_TYPE_LABELS: Record<ExaminationType, string> = {
  MIDTERM: 'Midterm',
  FINAL: 'Final',
  SUPPLEMENTARY: 'Supplementary',
  QUIZ: 'Quiz',
  OTHER: 'Other',
};

/**
 * Single helper for displaying examination years across the admin web app.
 * Calendar convention adjustments (e.g. Ethiopian vs Gregorian) belong here.
 */
export function formatExamYear(year: number): string {
  return String(year);
}

export function suggestExamTitle(params: {
  courseCode?: string;
  type?: ExaminationType | '';
  year?: number | string;
}): string {
  const code = params.courseCode?.trim();
  const typeLabel = params.type ? EXAM_TYPE_LABELS[params.type] : '';
  const yearNum =
    typeof params.year === 'number'
      ? params.year
      : Number.parseInt(String(params.year ?? ''), 10);

  if (!code || !typeLabel || !Number.isInteger(yearNum)) {
    return '';
  }

  return `${code} ${typeLabel} ${formatExamYear(yearNum)}`;
}
