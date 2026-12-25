'use client';

import { useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  Layers,
  RefreshCw,
  Users,
  XCircle,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useMemo } from 'react';
import { BreakdownBarChart } from '@/components/charts/breakdown-bar-chart';
import { PaymentsTimeseriesChart } from '@/components/charts/payments-timeseries-chart';
import { PageHeader } from '@/components/common/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  reportKeys,
  usePaymentsSummaryQuery,
  usePaymentsTimeseriesQuery,
  useSystemOverviewQuery,
} from '@/hooks/use-reports';
import { formatDateTime } from '@/lib/payment-helpers';
import {
  DateRangePreset,
  formatDecimalMoney,
  formatNumber,
  formatWaitingAge,
  resolvePresetDateRange,
} from '@/lib/report-helpers';
import { DateRangeBar } from './date-range-bar';
import { KpiGridSkeleton, SectionErrorCard } from './section-state';

const VALID_PRESETS: DateRangePreset[] = [
  'today',
  'last7',
  'last30',
  'thisMonth',
  'all',
  'custom',
];

export function SuperAdminDashboardView() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const rawPreset = searchParams.get('preset') as DateRangePreset | null;
  const preset: DateRangePreset =
    rawPreset && VALID_PRESETS.includes(rawPreset) ? rawPreset : 'last30';
  const customFrom = searchParams.get('from') ?? '';
  const customTo = searchParams.get('to') ?? '';

  const dateParams = useMemo(
    () => resolvePresetDateRange(preset, new Date(), customFrom, customTo),
    [preset, customFrom, customTo],
  );

  const updateUrlRange = useCallback(
    (nextPreset: DateRangePreset, nextFrom?: string, nextTo?: string) => {
      const next = new URLSearchParams(searchParams.toString());
      next.set('preset', nextPreset);
      if (nextPreset === 'custom') {
        if (nextFrom) next.set('from', nextFrom);
        else next.delete('from');
        if (nextTo) next.set('to', nextTo);
        else next.delete('to');
      } else {
        next.delete('from');
        next.delete('to');
      }
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  const summaryQuery = usePaymentsSummaryQuery(dateParams);
  const timeseriesQuery = usePaymentsTimeseriesQuery(dateParams);
  const systemQuery = useSystemOverviewQuery();

  const lastUpdatedAt = Math.max(
    summaryQuery.dataUpdatedAt || 0,
    timeseriesQuery.dataUpdatedAt || 0,
    systemQuery.dataUpdatedAt || 0,
  );
  const isRefreshing =
    summaryQuery.isFetching ||
    timeseriesQuery.isFetching ||
    systemQuery.isFetching;

  const handleRefreshAll = () => {
    void queryClient.invalidateQueries({ queryKey: reportKeys.all });
  };

  const summary = summaryQuery.data;
  const system = systemQuery.data;
  const waitingInfo = summary
    ? formatWaitingAge(summary.oldestPendingAt)
    : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Payments, system growth, and subscription overview."
        actions={
          <div className="flex flex-wrap items-center gap-3">
            {lastUpdatedAt > 0 && (
              <span className="text-xs text-muted-foreground">
                Updated at {formatDateTime(new Date(lastUpdatedAt))}
              </span>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleRefreshAll}
              disabled={isRefreshing}
            >
              <RefreshCw
                className={`mr-1.5 h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
              />
              Refresh
            </Button>
          </div>
        }
      />

      <DateRangeBar
        preset={preset}
        from={customFrom}
        to={customTo}
        onPresetChange={(p) => updateUrlRange(p)}
        onCustomChange={(f, t) => updateUrlRange('custom', f, t)}
      />

      {/* Payment Summary Section */}
      <section aria-label="Payment Summary" className="space-y-3">
        {summaryQuery.isLoading ? (
          <KpiGridSkeleton count={5} />
        ) : summaryQuery.isError ? (
          <SectionErrorCard
            title="Payment summary"
            error={summaryQuery.error}
            onRetry={() => summaryQuery.refetch()}
          />
        ) : summary ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Submissions
                </CardTitle>
                <CreditCard className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatNumber(summary.totalSubmissions)}
                </div>
                <p className="text-xs text-muted-foreground">
                  All statuses in range
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Pending Verification
                </CardTitle>
                <Clock className="h-4 w-4 text-amber-500" />
              </CardHeader>
              <CardContent className="space-y-1.5">
                <Link
                  href="/payments?status=PENDING"
                  className="block text-2xl font-bold text-primary hover:underline"
                >
                  {formatNumber(summary.pending)}
                </Link>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {summary.flaggedPending > 0 && (
                    <Link href="/payments?status=PENDING&flagged=true">
                      <Badge variant="destructive" className="cursor-pointer">
                        {formatNumber(summary.flaggedPending)} flagged
                      </Badge>
                    </Link>
                  )}
                  {waitingInfo && (
                    <span
                      className={
                        waitingInfo.isWarning
                          ? 'font-semibold text-amber-600 dark:text-amber-400'
                          : 'text-muted-foreground'
                      }
                    >
                      Oldest: {waitingInfo.label}
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Approved
                </CardTitle>
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatNumber(summary.approved)}
                </div>
                <p className="text-xs text-muted-foreground">
                  Verified transfers
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Rejected
                </CardTitle>
                <XCircle className="h-4 w-4 text-destructive" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatNumber(summary.rejected)}
                </div>
                <p className="text-xs text-muted-foreground">
                  Declined submissions
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Approved Amount
                </CardTitle>
                <AlertCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatDecimalMoney(
                    summary.totalApprovedAmount,
                    summary.currency,
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  Summed in SQL (ETB)
                </p>
              </CardContent>
            </Card>
          </div>
        ) : null}
      </section>

      {/* Payment Timeseries Chart */}
      <PaymentsTimeseriesChart
        data={timeseriesQuery.data}
        isLoading={timeseriesQuery.isLoading}
        isError={timeseriesQuery.isError}
        error={timeseriesQuery.error}
        onRetry={() => timeseriesQuery.refetch()}
      />

      {/* System Overview Section */}
      <section aria-label="System Overview" className="space-y-4">
        <h2 className="text-lg font-semibold tracking-tight">
          System Overview
        </h2>

        {systemQuery.isLoading ? (
          <KpiGridSkeleton count={4} />
        ) : systemQuery.isError ? (
          <SectionErrorCard
            title="System overview"
            error={systemQuery.error}
            onRetry={() => systemQuery.refetch()}
          />
        ) : system ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Students
                  </CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {formatNumber(system.students.total)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    +{formatNumber(system.students.newLast30Days)} in last 30
                    days
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Resources
                  </CardTitle>
                  <BookOpen className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {formatNumber(system.resources.total)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {formatNumber(system.resources.published)} published ·{' '}
                    {formatNumber(system.resources.draft)} draft
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Examinations
                  </CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {formatNumber(system.examinations.total)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Across {formatNumber(system.faculties)} faculties
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Subscriptions
                  </CardTitle>
                  <Layers className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {formatNumber(system.subscriptions.activePaid)} active paid
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {formatNumber(system.subscriptions.free)} free ·{' '}
                    {formatNumber(system.subscriptions.expired)} expired
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
              <BreakdownBarChart
                title="Students by Faculty"
                items={system.students.byFaculty.map((f) => ({
                  label: f.facultyName,
                  count: f.count,
                }))}
                valueLabel="Students"
                colorIndex={0}
              />
              <BreakdownBarChart
                title="Resources by Category"
                items={system.resources.byCategory.map((c) => ({
                  label: c.categoryName,
                  count: c.count,
                }))}
                valueLabel="Resources"
                colorIndex={1}
              />
              <BreakdownBarChart
                title="Active Paid Subscriptions by Plan"
                items={system.subscriptions.activePaidByPlan.map((p) => ({
                  label: p.planName,
                  count: p.count,
                }))}
                valueLabel="Subscribers"
                colorIndex={2}
              />
            </div>
          </>
        ) : null}
      </section>
    </div>
  );
}
