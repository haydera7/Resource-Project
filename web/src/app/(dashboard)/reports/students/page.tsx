'use client';

import { ArrowRight, Search } from 'lucide-react';
import Link from 'next/link';
import { DepartmentAsyncSelect } from '@/components/academic/department-async-select';
import { FacultyAsyncSelect } from '@/components/academic/faculty-async-select';
import { DataTable, DataTableColumn } from '@/components/common/data-table';
import { PageHeader } from '@/components/common/page-header';
import { AuthGuard } from '@/components/layout/auth-guard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useDebounce } from '@/hooks/use-debounce';
import { usePlansQuery } from '@/hooks/use-plans';
import { useStudentsReportQuery } from '@/hooks/use-reports';
import { useUrlTableState } from '@/hooks/use-url-table-state';
import { formatDateTime } from '@/lib/payment-helpers';
import { StudentReportRow, SubscriptionStatus } from '@/types/reports';

function subscriptionBadgeVariant(
  status: SubscriptionStatus | null,
): 'default' | 'secondary' | 'destructive' | 'outline' {
  switch (status) {
    case 'ACTIVE':
      return 'default';
    case 'EXPIRED':
      return 'destructive';
    case 'PENDING':
      return 'secondary';
    default:
      return 'outline';
  }
}

export default function StudentsReportPage() {
  const { page, search, getParam, setParam, setPage, setSearch } =
    useUrlTableState();
  const debouncedSearch = useDebounce(search, 300);

  const facultyId = getParam('facultyId');
  const departmentId = getParam('departmentId');
  const planId = getParam('planId');
  const subscriptionStatus = getParam('subscriptionStatus') as
    | SubscriptionStatus
    | '';

  const plansQuery = usePlansQuery({ page: 1, limit: 100 });
  const studentsQuery = useStudentsReportQuery({
    page,
    limit: 20,
    search: debouncedSearch || undefined,
    facultyId: facultyId || undefined,
    departmentId: departmentId || undefined,
    planId: planId || undefined,
    subscriptionStatus: subscriptionStatus || undefined,
  });

  const handleFacultyChange = (nextFacultyId: string) => {
    setParam('facultyId', nextFacultyId || null);
    if (departmentId) {
      setParam('departmentId', null);
    }
  };

  const columns: DataTableColumn<StudentReportRow>[] = [
    {
      key: 'student',
      header: 'Student',
      cell: (row) => (
        <div>
          <Link
            href={`/reports/students/${row.id}`}
            className="font-medium text-primary hover:underline"
          >
            {row.fullName}
          </Link>
          <p className="text-xs text-muted-foreground">{row.email}</p>
        </div>
      ),
    },
    {
      key: 'academic',
      header: 'Faculty / Department',
      cell: (row) => (
        <div className="text-sm">
          <p>{row.faculty?.name ?? '—'}</p>
          <p className="text-xs text-muted-foreground">
            {row.department?.name ?? '—'}
          </p>
        </div>
      ),
    },
    {
      key: 'plan',
      header: 'Current Plan',
      cell: (row) => (
        <span className="text-sm font-medium">
          {row.currentPlanName ?? 'Free Plan'}
        </span>
      ),
    },
    {
      key: 'subscriptionStatus',
      header: 'Subscription',
      cell: (row) => (
        <div className="space-y-1">
          <Badge variant={subscriptionBadgeVariant(row.subscriptionStatus)}>
            {row.subscriptionStatus ?? 'NONE'}
          </Badge>
          {row.subscriptionExpiresAt && (
            <p className="text-xs text-muted-foreground">
              Exp: {formatDateTime(row.subscriptionExpiresAt)}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'registeredAt',
      header: 'Registered',
      cell: (row) => (
        <span className="text-xs text-muted-foreground">
          {formatDateTime(row.registeredAt)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      className: 'text-right',
      cell: (row) => (
        <Link href={`/reports/students/${row.id}`}>
          <Button variant="ghost" size="sm">
            Details
            <ArrowRight className="ml-1 h-3.5 w-3.5" />
          </Button>
        </Link>
      ),
    },
  ];

  return (
    <AuthGuard allowedRoles={['SUPER_ADMIN']}>
      <div className="space-y-6">
        <PageHeader
          title="Students Report"
          description="Read-only overview of registered students, their departments, and current subscriptions."
        />

        <div className="grid gap-3 rounded-lg border bg-card p-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative">
            <Search className="absolute top-2.5 left-2.5 h-4 w-4 text-muted-foreground" />
            <input
              type="search"
              placeholder="Search name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-9 w-full rounded-md border bg-background pr-3 pl-8 text-sm text-foreground placeholder:text-muted-foreground"
            />
          </div>

          <FacultyAsyncSelect
            value={facultyId}
            onChange={handleFacultyChange}
            placeholder="All faculties"
          />

          <DepartmentAsyncSelect
            value={departmentId}
            onChange={(val) => setParam('departmentId', val || null)}
            facultyId={facultyId || undefined}
            disabled={!facultyId}
            placeholder={facultyId ? 'All departments' : 'Select faculty first'}
          />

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

          <select
            aria-label="Filter by subscription status"
            value={subscriptionStatus}
            onChange={(e) =>
              setParam('subscriptionStatus', e.target.value || null)
            }
            className="h-9 rounded-md border bg-background px-3 text-sm"
          >
            <option value="">All subscription statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="EXPIRED">Expired</option>
            <option value="PENDING">Pending</option>
          </select>
        </div>

        <DataTable
          columns={columns}
          data={studentsQuery.data?.data ?? []}
          meta={studentsQuery.data?.meta}
          getRowKey={(row) => row.id}
          isLoading={studentsQuery.isLoading}
          error={studentsQuery.error}
          onRetry={() => studentsQuery.refetch()}
          onPageChange={setPage}
          emptyTitle="No students found"
          emptyDescription="Try clearing or adjusting your search and filter criteria."
        />
      </div>
    </AuthGuard>
  );
}
