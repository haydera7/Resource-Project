import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SuperAdminDashboardView } from '@/components/reports/super-admin-dashboard-view';
import { reportsService } from '@/services/reports.service';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: vi.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  ComposedChart: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  BarChart: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  CartesianGrid: () => null,
  XAxis: () => null,
  YAxis: () => null,
  Tooltip: () => null,
  Legend: () => null,
  Bar: () => null,
  Line: () => null,
  Cell: () => null,
  LabelList: () => null,
}));

describe('SuperAdminDashboardView section isolation', () => {
  it('renders an error with Retry for a failing section while keeping other sections visible', async () => {
    vi.spyOn(reportsService, 'getPaymentsSummary').mockRejectedValue(
      new Error('Summary service down'),
    );
    vi.spyOn(reportsService, 'getPaymentsTimeseries').mockResolvedValue([
      {
        date: '2026-04-10',
        submissions: 4,
        approved: 3,
        rejected: 1,
        approvedAmount: '450.00',
      },
    ]);
    vi.spyOn(reportsService, 'getSystemOverview').mockResolvedValue({
      students: {
        total: 120,
        newLast30Days: 15,
        byFaculty: [{ facultyId: 'f1', facultyName: 'Computing', count: 120 }],
        byDepartment: [],
      },
      admins: 3,
      faculties: 2,
      departments: 5,
      courses: 20,
      resources: {
        total: 40,
        published: 35,
        draft: 5,
        conversionFailed: 0,
        byCategory: [{ categoryId: 'c1', categoryName: 'Notes', count: 40 }],
        byFileKind: [{ fileKind: 'DOCUMENT', count: 40 }],
      },
      examinations: {
        total: 12,
        conversionFailed: 0,
        byYear: [{ year: 2025, count: 12 }],
        byType: [{ type: 'FINAL', count: 12 }],
      },
      subscriptions: {
        free: 90,
        activePaid: 25,
        expired: 5,
        activePaidByPlan: [{ planId: 'p1', planName: 'Pro', count: 25 }],
      },
    });

    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={client}>
        <SuperAdminDashboardView />
      </QueryClientProvider>,
    );

    await waitFor(() => {
      expect(
        screen.getByText('Payment summary unavailable'),
      ).toBeInTheDocument();
    });

    expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
    expect(screen.getByText('120')).toBeInTheDocument();
    expect(screen.getByText('25 active paid')).toBeInTheDocument();
    expect(
      screen.getByText('Daily Submissions & Approved Revenue'),
    ).toBeInTheDocument();
  });
});
