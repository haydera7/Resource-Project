import { PaginationParams } from '@/types/api';

export type PlanLimitType =
  | 'EXAMINATION'
  | 'LECTURE_NOTES'
  | 'VIDEO'
  | 'PROJECT'
  | 'ASSIGNMENT'
  | 'PRESENTATION'
  | 'OTHER';

export const ALL_PLAN_LIMIT_TYPES: readonly PlanLimitType[] = [
  'EXAMINATION',
  'LECTURE_NOTES',
  'VIDEO',
  'PROJECT',
  'ASSIGNMENT',
  'PRESENTATION',
  'OTHER',
] as const;

export interface PlanLimitItem {
  id?: string;
  limitType: PlanLimitType;
  canAccess: boolean;
  maxItems: number | null;
}

export interface PlanItem {
  id: string;
  name: string;
  description: string | null;
  price: number;
  currency: string;
  durationDays: number | null;
  isActive: boolean;
  isDefault: boolean;
  subscriberCount: number;
  limits: PlanLimitItem[];
  createdAt: string;
  updatedAt: string;
}

export interface ListPlansParams extends PaginationParams {
  isActive?: boolean;
}
