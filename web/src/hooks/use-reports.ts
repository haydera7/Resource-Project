'use client';

import { useQuery } from '@tanstack/react-query';
import {
  DateRangeParams,
  reportsService,
  StudentsReportParams,
  SubscriptionsReportParams,
} from '@/services/reports.service';

const REPORT_STALE_TIME_MS = 30_000;

export const reportKeys = {
  all: ['reports'] as const,
  paymentsSummary: (params: DateRangeParams) =>
    [...reportKeys.all, 'payments', 'summary', params] as const,
  paymentsTimeseries: (params: DateRangeParams) =>
    [...reportKeys.all, 'payments', 'timeseries', params] as const,
  systemOverview: () => [...reportKeys.all, 'system', 'overview'] as const,
  students: (params: StudentsReportParams) =>
    [...reportKeys.all, 'students', params] as const,
  studentDetail: (id: string) =>
    [...reportKeys.all, 'students', 'detail', id] as const,
  subscriptions: (params: SubscriptionsReportParams) =>
    [...reportKeys.all, 'subscriptions', params] as const,
  facultyOverview: (facultyId?: string) =>
    [...reportKeys.all, 'faculty', 'overview', facultyId ?? 'own'] as const,
};

export function usePaymentsSummaryQuery(
  params: DateRangeParams,
  enabled = true,
) {
  return useQuery({
    queryKey: reportKeys.paymentsSummary(params),
    queryFn: () => reportsService.getPaymentsSummary(params),
    staleTime: REPORT_STALE_TIME_MS,
    enabled,
  });
}

export function usePaymentsTimeseriesQuery(
  params: DateRangeParams,
  enabled = true,
) {
  return useQuery({
    queryKey: reportKeys.paymentsTimeseries(params),
    queryFn: () => reportsService.getPaymentsTimeseries(params),
    staleTime: REPORT_STALE_TIME_MS,
    enabled,
  });
}

export function useSystemOverviewQuery(enabled = true) {
  return useQuery({
    queryKey: reportKeys.systemOverview(),
    queryFn: () => reportsService.getSystemOverview(),
    staleTime: REPORT_STALE_TIME_MS,
    enabled,
  });
}

export function useStudentsReportQuery(params: StudentsReportParams) {
  return useQuery({
    queryKey: reportKeys.students(params),
    queryFn: () => reportsService.getStudentsReport(params),
    staleTime: REPORT_STALE_TIME_MS,
  });
}

export function useStudentDetailReportQuery(id: string) {
  return useQuery({
    queryKey: reportKeys.studentDetail(id),
    queryFn: () => reportsService.getStudentDetailReport(id),
    staleTime: REPORT_STALE_TIME_MS,
    enabled: Boolean(id),
  });
}

export function useSubscriptionsReportQuery(params: SubscriptionsReportParams) {
  return useQuery({
    queryKey: reportKeys.subscriptions(params),
    queryFn: () => reportsService.getSubscriptionsReport(params),
    staleTime: REPORT_STALE_TIME_MS,
  });
}

export function useFacultyOverviewQuery(facultyId?: string, enabled = true) {
  return useQuery({
    queryKey: reportKeys.facultyOverview(facultyId),
    queryFn: () => reportsService.getFacultyOverview(facultyId),
    staleTime: REPORT_STALE_TIME_MS,
    enabled,
  });
}
