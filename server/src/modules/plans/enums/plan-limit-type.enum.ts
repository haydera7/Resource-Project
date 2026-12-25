export enum PlanLimitType {
  EXAMINATION = 'EXAMINATION',
  LECTURE_NOTES = 'LECTURE_NOTES',
  VIDEO = 'VIDEO',
  PROJECT = 'PROJECT',
  ASSIGNMENT = 'ASSIGNMENT',
  PRESENTATION = 'PRESENTATION',
  OTHER = 'OTHER',
}

export const ALL_PLAN_LIMIT_TYPES: readonly PlanLimitType[] =
  Object.values(PlanLimitType);
