'use client';

import Link from 'next/link';
import { DataTable, DataTableColumn } from '@/components/common/data-table';
import { PageHeader } from '@/components/common/page-header';
import { AuthGuard } from '@/components/layout/auth-guard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { usePlansQuery } from '@/hooks/use-plans';
import { useSubscriptionsReportQuery } from '@/hooks/use-reports';
import { useUrlTableState } from '@/hooks/use-url-table-state';
import { formatDateTime } from '@/lib/payment-helpers';
import { computeDaysLeft } from '@/lib/report-helpers';
import { SubscriptionReportRow, SubscriptionStatus } from '@/types/reports';

function statusVariant(
  status: SubscriptionStatus,
): 'default' | 'secondary' | 'destructive' {
  switch (status) {
    case 'ACTIVE':
      return 'default';
    case 'EXPIRED':
      return 'destructive';
    case 'PENDING':
      return 'secondary';
  }
}

export default function SubscriptionsReportPage() {
  const { page, getParam, setParam, setPage } = useUrlTableState();

  const status = getParam('status') as SubscriptionStatus | '';
  const planId = getParam('planId');
  const expiringRaw = getParam('expiringWithinDays');
  const expiringWithinDays = expiringRaw
    ? Number.parseInt(expiringRaw, 10)
    : undefined;

  const plansQuery = usePlansQuery({ page: 1, limit: 100 });
  const subsQuery = useSubscriptionsReportQuery({
    page,
    limit: 20,
    status: status || undefined,
    planId: planId || undefined,
    expiringWithinDays:
      expiringWithinDays && Number.isFinite(expiringWithinDays)
        ? expiringWithinDays
        : undefined,
  });

  const columns: DataTableColumn<SubscriptionReportRow>[] = [
    {
      key: 'student',
      header: 'Student',
      cell: (row) => (
        <div>
          <Link
            href={`/reports/students/${row.student.id}`}
            className="font-medium text-primary hover:underline"
          >
            {row.student.fullName}
          </Link>
          <p className="text-xs text-muted-foreground">{row.student.email}</p>
        </div>
      ),
    },
    {
      key: 'plan',
      header: 'Plan',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <span className="font-medium">{row.plan.name}</span>
          {row.plan.isDefault && <Badge variant="outline">Free</Badge>}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (row) => (
        <Badge variant={statusVariant(row.status)}>{row.status}</Badge>
      ),
    },
    {
      key: 'startsAt',
      header: 'Starts',
      cell: (row) => (
        <span className="text-xs text-muted-foreground">
          {formatDateTime(row.startsAt)}
        </span>
      ),
    },
    {
      key: 'expiresAt',
      header: 'Expires',
      cell: (row) => (
        <span className="text-xs text-muted-foreground">
          {row.expiresAt ? formatDateTime(row.expiresAt) : 'Never'}
        </span>
      ),
    },
    {
      key: 'daysLeft',
      header: 'Days Left',
      cell: (row) => {
        if (!row.expiresAt) {
          return <span className="text-xs text-muted-foreground">Lifetime</span>;
        }
        const days = computeDaysLeft(row.expiresAt);
        if (days === null) return '—';
        if (days === 0 || row.status === 'EXPIRED') {
          return (
            <span className="text-xs font-medium text-destructive">Expired</span>
          );
        }
        return (
          <span className="text-xs font-medium">
            {days} {days === 1 ? 'day' : 'days'}
          </span>
        );
      },
    },
  ];

  return (
    <AuthGuard allowedRoles={['SUPER_ADMIN']}>
      <div className="space-y-6">
        <PageHeader
          title="Subscriptions Report"
          description="Monitor active, expiring, and expired student subscriptions."
        />

        <div className="flex flex-wrap items-center gap-3 rounded-lg border bg-card p-4">
          <select
            aria-label="Filter by status"
            value={status}
            onChange={(e) => setParam('status', e.target.value || null)}
            className="h-9 rounded-md border bg-background px-3 text-sm"
          >
            <option value="">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="EXPIRED">Expired</option>
            <option value="PENDING">Pending</option>
          </select>

          <select
            aria-label="Filter by plan"
            value={planId}
            onChange={(e) => setParam('planId', e.target.value || null)}
            className="h-9 rounded-md border bg-background px-3 text-sm"
          >
            <option value="">All plans</option>
            {(plansQuery.data?.data ?? []).map((plan) => (
              <option key={plan.id} value={plan.id}>
                {plan.name}
              </option>
            ))}
          </select>

          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              type="button"
              size="sm"
              variant={!expiringWithinDays ? 'default' : 'outline'}
              onClick={() => setParam('expiringWithinDays', null)}
            >
              All dates
            </Button>
            <Button
              type="button"
              size="sm"
              variant={expiringWithinDays === 7 ? 'default' : 'outline'}
              onClick={() => setParam('expiringWithinDays', '7')}
            >
              Expiring within 7 days
            </Button>
            <Button
              type="button"
              size="sm"
              variant={expiringWithinDays === 30 ? 'default' : 'outline'}
              onClick={() => setParam('expiringWithinDays', '30')}
            >
              Expiring within 30 days
            </Button>
          </div>
        </div>

        <DataTable
          columns={columns}
          data={subsQuery.data?.data ?? []}
          meta={subsQuery.data?.meta}
          getRowKey={(row) => row.id}
          isLoading={subsQuery.isLoading}
          error={subsQuery.error}
          onRetry={() => subsQuery.refetch()}
          onPageChange={setPage}
          emptyTitle="No subscriptions found"
          emptyDescription="No subscriptions match the current filters."
        />
      </div>
    </AuthGuard>
  );
}
