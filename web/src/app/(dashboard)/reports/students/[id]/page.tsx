'use client';

import { ArrowLeft, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { PageHeader } from '@/components/common/page-header';
import { AuthGuard } from '@/components/layout/auth-guard';
import {
  KpiGridSkeleton,
  SectionErrorCard,
} from '@/components/reports/section-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useStudentDetailReportQuery } from '@/hooks/use-reports';
import { formatDateTime } from '@/lib/payment-helpers';
import { PLAN_LIMIT_LABELS } from '@/lib/plan-helpers';
import { formatDecimalMoney, formatNumber } from '@/lib/report-helpers';

export default function StudentDetailReportPage() {
  const params = useParams<{ id: string }>();
  const studentId = params?.id ?? '';
  const query = useStudentDetailReportQuery(studentId);
  const data = query.data;

  return (
    <AuthGuard allowedRoles={['SUPER_ADMIN']}>
      <div className="space-y-6">
        <PageHeader
          title={data?.profile.fullName ?? 'Student Details'}
          description="Read-only student profile, subscription usage, and payment history."
          actions={
            <Link href="/reports/students">
              <Button variant="outline" size="sm">
                <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
                Back to Students
              </Button>
            </Link>
          }
        />

        {query.isLoading ? (
          <KpiGridSkeleton count={3} />
        ) : query.isError ? (
          <SectionErrorCard
            title="Student details"
            error={query.error}
            onRetry={() => query.refetch()}
          />
        ) : data ? (
          <>
            <div className="grid gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Student Profile</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div className="flex justify-between gap-4">
                    <span className="text-muted-foreground">Full Name</span>
                    <span className="font-medium">{data.profile.fullName}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-muted-foreground">Email</span>
                    <span>{data.profile.email}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-muted-foreground">Phone</span>
                    <span>{data.profile.phone ?? '—'}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-muted-foreground">Faculty</span>
                    <span>{data.profile.faculty?.name ?? '—'}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-muted-foreground">Department</span>
                    <span>{data.profile.department?.name ?? '—'}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-muted-foreground">Status</span>
                    <Badge
                      variant={
                        data.profile.status === 'ACTIVE'
                          ? 'default'
                          : 'destructive'
                      }
                    >
                      {data.profile.status}
                    </Badge>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-muted-foreground">Registered</span>
                    <span>{formatDateTime(data.profile.registeredAt)}</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-base">
                      Current Subscription
                    </CardTitle>
                    <Badge
                      variant={
                        data.subscription.status === 'ACTIVE'
                          ? 'default'
                          : 'destructive'
                      }
                    >
                      {data.subscription.status}
                    </Badge>
                  </div>
                  <CardDescription>
                    {data.subscription.planName}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div className="flex justify-between gap-4">
                    <span className="text-muted-foreground">Starts</span>
                    <span>{formatDateTime(data.subscription.startsAt)}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-muted-foreground">Expires</span>
                    <span>
                      {data.subscription.expiresAt
                        ? formatDateTime(data.subscription.expiresAt)
                        : 'Never (Lifetime)'}
                    </span>
                  </div>
                  {data.subscription.daysRemaining !== null && (
                    <div className="flex justify-between gap-4">
                      <span className="text-muted-foreground">
                        Days Remaining
                      </span>
                      <span className="font-medium">
                        {formatNumber(data.subscription.daysRemaining)} days
                      </span>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Subscription Usage per Limit Type
                </CardTitle>
                <CardDescription>
                  Items opened under the current subscription
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {data.subscription.usage.map((item) => {
                  const label = PLAN_LIMIT_LABELS[item.limitType];
                  const pct =
                    item.canAccess && item.maxItems && item.maxItems > 0
                      ? Math.min(100, Math.round((item.used / item.maxItems) * 100))
                      : 0;

                  return (
                    <div
                      key={item.limitType}
                      className="space-y-2 rounded-md border p-3"
                    >
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">{label}</span>
                        <span className="text-xs text-muted-foreground">
                          {!item.canAccess
                            ? 'Not included'
                            : item.maxItems === null
                              ? `${formatNumber(item.used)} · Unlimited`
                              : `${formatNumber(item.used)} of ${formatNumber(item.maxItems)}`}
                        </span>
                      </div>
                      {item.canAccess && item.maxItems !== null && (
                        <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                          <div
                            className="h-full bg-primary transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Payment History</CardTitle>
                <CardDescription>
                  Submissions made by this student
                </CardDescription>
              </CardHeader>
              <CardContent>
                {data.payments.length === 0 ? (
                  <p className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
                    No payment submissions recorded for this student.
                  </p>
                ) : (
                  <div className="overflow-x-auto rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Plan</TableHead>
                          <TableHead>Amount</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Submitted</TableHead>
                          <TableHead className="text-right">Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {data.payments.map((payment) => (
                          <TableRow key={payment.id}>
                            <TableCell className="font-medium">
                              {payment.plan}
                            </TableCell>
                            <TableCell>
                              {formatDecimalMoney(
                                payment.amount,
                                payment.currency,
                              )}
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant={
                                  payment.status === 'APPROVED'
                                    ? 'default'
                                    : payment.status === 'REJECTED'
                                      ? 'destructive'
                                      : 'secondary'
                                }
                              >
                                {payment.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-xs text-muted-foreground">
                              {formatDateTime(payment.date)}
                            </TableCell>
                            <TableCell className="text-right">
                              <Link href={`/payments/${payment.id}`}>
                                <Button variant="ghost" size="sm">
                                  Open
                                  <ExternalLink className="ml-1 h-3.5 w-3.5" />
                                </Button>
                              </Link>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        ) : null}
      </div>
    </AuthGuard>
  );
}
