import { apiClient } from '@/lib/api-client';
import { PaginatedResponse, PaginationParams } from '@/types/api';
import { UserStatus } from '@/types/auth';
import {
  FacultyOverviewReport,
  PaymentsSummaryReport,
  PaymentsTimeseriesPoint,
  StudentDetailReport,
  StudentReportRow,
  SubscriptionReportRow,
  SubscriptionStatus,
  SystemOverviewReport,
} from '@/types/reports';

export interface DateRangeParams {
  from?: string;
  to?: string;
}

export interface StudentsReportParams extends PaginationParams {
  search?: string;
  facultyId?: string;
  departmentId?: string;
  planId?: string;
  status?: UserStatus;
  subscriptionStatus?: SubscriptionStatus;
}

export interface SubscriptionsReportParams extends PaginationParams {
  status?: SubscriptionStatus;
  planId?: string;
  expiringWithinDays?: number;
}

export const reportsService = {
  async getPaymentsSummary(
    params: DateRangeParams = {},
  ): Promise<PaymentsSummaryReport> {
    const { data } = await apiClient.get<PaymentsSummaryReport>(
      '/reports/payments/summary',
      { params },
    );
    return data;
  },

  async getPaymentsTimeseries(
    params: DateRangeParams = {},
  ): Promise<PaymentsTimeseriesPoint[]> {
    const { data } = await apiClient.get<PaymentsTimeseriesPoint[]>(
      '/reports/payments/timeseries',
      { params },
    );
    return data;
  },

  async getSystemOverview(): Promise<SystemOverviewReport> {
    const { data } = await apiClient.get<SystemOverviewReport>(
      '/reports/system/overview',
    );
    return data;
  },

  async getStudentsReport(
    params: StudentsReportParams = {},
  ): Promise<PaginatedResponse<StudentReportRow>> {
    const { data } = await apiClient.get<PaginatedResponse<StudentReportRow>>(
      '/reports/students',
      { params },
    );
    return data;
  },

  async getStudentDetailReport(id: string): Promise<StudentDetailReport> {
    const { data } = await apiClient.get<StudentDetailReport>(
      `/reports/students/${id}`,
    );
    return data;
  },

  async getSubscriptionsReport(
    params: SubscriptionsReportParams = {},
  ): Promise<PaginatedResponse<SubscriptionReportRow>> {
    const { data } = await apiClient.get<
      PaginatedResponse<SubscriptionReportRow>
    >('/reports/subscriptions', { params });
    return data;
  },

  async getFacultyOverview(
    facultyId?: string,
  ): Promise<FacultyOverviewReport> {
    const { data } = await apiClient.get<FacultyOverviewReport>(
      '/reports/faculty/overview',
      { params: facultyId ? { facultyId } : undefined },
    );
    return data;
  },
};
