import { PlanLimitItem, PlanLimitType } from '@/types/plans';

export const PLAN_LIMIT_LABELS: Record<PlanLimitType, string> = {
  EXAMINATION: 'Examinations',
  LECTURE_NOTES: 'Lecture notes',
  VIDEO: 'Videos',
  PROJECT: 'Projects',
  ASSIGNMENT: 'Assignments',
  PRESENTATION: 'Presentations',
  OTHER: 'Other',
};

const PLAN_LIMIT_NOUNS: Record<
  PlanLimitType,
  { singular: string; plural: string }
> = {
  EXAMINATION: { singular: 'examination paper', plural: 'examination papers' },
  LECTURE_NOTES: { singular: 'lecture note', plural: 'lecture notes' },
  VIDEO: { singular: 'video', plural: 'videos' },
  PROJECT: { singular: 'project', plural: 'projects' },
  ASSIGNMENT: { singular: 'assignment', plural: 'assignments' },
  PRESENTATION: { singular: 'presentation', plural: 'presentations' },
  OTHER: { singular: 'other resource', plural: 'other resources' },
};

const SHORT_SUMMARY_LABELS: Record<PlanLimitType, string> = {
  EXAMINATION: 'Exams',
  LECTURE_NOTES: 'Notes',
  VIDEO: 'Videos',
  PROJECT: 'Projects',
  ASSIGNMENT: 'Assignments',
  PRESENTATION: 'Slides',
  OTHER: 'Other',
};

export function formatMoney(amount: number, currency = 'ETB'): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `${safe.toFixed(2)} ${currency}`;
}

export function formatPlanDuration(durationDays: number | null): string {
  if (durationDays === null) return 'Lifetime';
  return durationDays === 1 ? '1 day' : `${durationDays} days`;
}

/**
 * Shared plain-language wording for a plan limit item,
 * designed to be mirrored in the mobile app.
 */
export function formatPlanLimitWording(
  limit: Pick<PlanLimitItem, 'limitType' | 'canAccess' | 'maxItems'>,
): string {
  const label = PLAN_LIMIT_LABELS[limit.limitType];
  if (!limit.canAccess) {
    return `${label} not included`;
  }
  if (limit.maxItems === null) {
    return `Unlimited ${label.toLowerCase()}`;
  }
  const noun =
    limit.maxItems === 1
      ? PLAN_LIMIT_NOUNS[limit.limitType].singular
      : PLAN_LIMIT_NOUNS[limit.limitType].plural;
  return `Up to ${limit.maxItems} ${noun}`;
}

export function summarizePlanLimits(limits: PlanLimitItem[]): string {
  const map = new Map(limits.map((l) => [l.limitType, l]));
  const previewTypes: PlanLimitType[] = [
    'EXAMINATION',
    'LECTURE_NOTES',
    'VIDEO',
  ];

  const parts = previewTypes.map((type) => {
    const item = map.get(type);
    const short = SHORT_SUMMARY_LABELS[type];
    if (!item || !item.canAccess) return `${short} off`;
    if (item.maxItems === null) return `${short} ∞`;
    return `${short} ${item.maxItems}`;
  });

  return parts.join(' · ');
}
