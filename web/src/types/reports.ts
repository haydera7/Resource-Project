import { UserStatus } from './auth';
import { PlanLimitType } from './plans';

export type SubscriptionStatus = 'ACTIVE' | 'EXPIRED' | 'PENDING';
export type PaymentStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface PaymentsSummaryReport {
  totalSubmissions: number;
  pending: number;
  approved: number;
  rejected: number;
  totalApprovedAmount: string;
  currency: string;
  flaggedPending: number;
  oldestPendingAt: string | null;
}

export interface PaymentsTimeseriesPoint {
  date: string;
  submissions: number;
  approved: number;
  rejected: number;
  approvedAmount: string;
}

export interface SystemOverviewReport {
  students: {
    total: number;
    newLast30Days: number;
    byFaculty: Array<{
      facultyId: string;
      facultyName: string;
      count: number;
    }>;
    byDepartment: Array<{
      departmentId: string;
      departmentName: string;
      facultyId: string;
      count: number;
    }>;
  };
  admins: number;
  faculties: number;
  departments: number;
  courses: number;
  resources: {
    total: number;
    published: number;
    draft: number;
    conversionFailed: number;
    byCategory: Array<{
      categoryId: string;
      categoryName: string;
      count: number;
    }>;
    byFileKind: Array<{
      fileKind: string;
      count: number;
    }>;
  };
  examinations: {
    total: number;
    conversionFailed: number;
    byYear: Array<{
      year: number;
      count: number;
    }>;
    byType: Array<{
      type: string;
      count: number;
    }>;
  };
  subscriptions: {
    free: number;
    activePaid: number;
    expired: number;
    activePaidByPlan: Array<{
      planId: string;
      planName: string;
      count: number;
    }>;
  };
}

export interface StudentReportRow {
  id: string;
  fullName: string;
  email: string;
  status: UserStatus;
  faculty: { id: string; name: string } | null;
  department: { id: string; name: string } | null;
  currentPlanName: string | null;
  subscriptionStatus: SubscriptionStatus | null;
  subscriptionExpiresAt: string | null;
  registeredAt: string;
}

export interface StudentUsageItem {
  limitType: PlanLimitType;
  canAccess: boolean;
  maxItems: number | null;
  used: number;
}

export interface StudentDetailReport {
  profile: {
    id: string;
    fullName: string;
    email: string;
    phone: string | null;
    status: UserStatus;
    faculty: { id: string; name: string } | null;
    department: { id: string; name: string } | null;
    registeredAt: string;
  };
  subscription: {
    planName: string;
    isFreePlan: boolean;
    status: SubscriptionStatus;
    startsAt: string;
    expiresAt: string | null;
    daysRemaining: number | null;
    usage: StudentUsageItem[];
  };
  payments: Array<{
    id: string;
    plan: string;
    amount: string;
    currency: string;
    status: PaymentStatus;
    date: string;
  }>;
}

export interface SubscriptionReportRow {
  id: string;
  student: { id: string; fullName: string; email: string };
  plan: { id: string; name: string; isDefault: boolean };
  status: SubscriptionStatus;
  startsAt: string;
  expiresAt: string | null;
}

export interface TopOpenedItem {
  id: string;
  title: string;
  department: string;
  distinctStudents: number;
  totalOpens: number;
}

export interface FacultyOverviewReport {
  faculty: { id: string; name: string };
  departmentsCount: number;
  coursesCount: number;
  resources: {
    total: number;
    published: number;
    draft: number;
    conversionFailed: number;
    byCategory: Array<{
      categoryId: string;
      categoryName: string;
      count: number;
    }>;
    byFileKind: Array<{
      fileKind: string;
      count: number;
    }>;
    byDepartment: Array<{
      departmentId: string;
      departmentName: string;
      count: number;
    }>;
  };
  examinations: {
    total: number;
    conversionFailed: number;
    byYear: Array<{
      year: number;
      count: number;
    }>;
    byType: Array<{
      type: string;
      count: number;
    }>;
  };
  topResources: TopOpenedItem[];
  topExaminations: TopOpenedItem[];
}
