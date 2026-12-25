'use client';

import {
  AlertTriangle,
  Check,
  Copy,
  Eye,
  FileImage,
  Hash,
  Search,
} from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { DataTable, DataTableColumn } from '@/components/common/data-table';
import { PageHeader } from '@/components/common/page-header';
import { StatusBadge, StatusTone } from '@/components/common/status-badge';
import { AuthGuard } from '@/components/layout/auth-guard';
import { Button } from '@/components/ui/button';
import { useBankAccountsQuery } from '@/hooks/use-bank-accounts';
import { useDebounce } from '@/hooks/use-debounce';
import { usePaymentsQuery } from '@/hooks/use-payments';
import { usePlansQuery } from '@/hooks/use-plans';
import { useUrlTableState } from '@/hooks/use-url-table-state';
import {
  formatDateTime,
  getHighestFlagSeverity,
  PAYMENT_FLAG_TITLES,
} from '@/lib/payment-helpers';
import { formatMoney } from '@/lib/plan-helpers';
import {
  AdminPaymentListItem,
  PaymentFlagSeverity,
  PaymentStatus,
} from '@/types/payments';

const STATUS_TONE: Record<PaymentStatus, StatusTone> = {
  PENDING: 'warning',
  APPROVED: 'success',
  REJECTED: 'danger',
};

const SEVERITY_TONE: Record<PaymentFlagSeverity, StatusTone> = {
  LOW: 'neutral',
  MEDIUM: 'warning',
  HIGH: 'danger',
};

type StatusTab = PaymentStatus | 'ALL';

function PaymentsQueueContent() {
  const searchParams = useSearchParams();
  const { page, search, getParam, setParam, setPage, setSearch } =
    useUrlTableState();

  const rawStatus = getParam('status');
  const activeTab: StatusTab =
    rawStatus === 'APPROVED' || rawStatus === 'REJECTED' || rawStatus === 'ALL'
      ? rawStatus
      : 'PENDING';

  const planId = getParam('planId');
  const bankAccountId = getParam('bankAccountId');
  const dateFrom = getParam('dateFrom');
  const dateTo = getParam('dateTo');
  const flaggedParam = getParam('flagged');

  const [searchInput, setSearchInput] = useState(search);
  const debouncedSearch = useDebounce(searchInput, 350);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (debouncedSearch !== search) {
      setSearch(debouncedSearch);
    }
  }, [debouncedSearch, search, setSearch]);

  const paymentsQuery = usePaymentsQuery({
    page,
    limit: 20,
    status: activeTab === 'ALL' ? undefined : activeTab,
    planId: planId || undefined,
    bankAccountId: bankAccountId || undefined,
    dateFrom: dateFrom || undefined,
    dateTo: dateTo || undefined,
    flagged: flaggedParam === 'true' ? true : undefined,
    search: search || undefined,
  });

  const pendingCountQuery = usePaymentsQuery({
    page: 1,
    limit: 1,
    status: 'PENDING',
  });
  const approvedCountQuery = usePaymentsQuery({
    page: 1,
    limit: 1,
    status: 'APPROVED',
  });
  const rejectedCountQuery = usePaymentsQuery({
    page: 1,
    limit: 1,
    status: 'REJECTED',
  });

  const plansQuery = usePlansQuery({ page: 1, limit: 100 });
  const accountsQuery = useBankAccountsQuery({ page: 1, limit: 100 });

  const handleCopyRef = async (payment: AdminPaymentListItem) => {
    if (!payment.transactionReference) return;
    try {
      await navigator.clipboard.writeText(payment.transactionReference);
      setCopiedId(payment.id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === payment.id ? null : prev));
      }, 2000);
    } catch {
      toast.error('Failed to copy transaction ID');
    }
  };

  const currentQueryStr = searchParams.toString();
  const reviewSuffix = currentQueryStr ? `?${currentQueryStr}` : '';

  const columns: DataTableColumn<AdminPaymentListItem>[] = [
    {
      key: 'student',
      header: 'Student',
      cell: (row) => (
        <div className="min-w-0">
          <p className="truncate font-medium">{row.student.fullName}</p>
          <p className="truncate text-xs text-muted-foreground">
            {row.student.email}
          </p>
        </div>
      ),
    },
    {
      key: 'plan',
      header: 'Plan',
      cell: (row) => row.planName,
    },
    {
      key: 'amount',
      header: 'Amount',
      cell: (row) => (
        <span className="font-medium">
          {formatMoney(row.expectedAmount, row.currency)}
        </span>
      ),
    },
    {
      key: 'bank',
      header: 'Bank',
      cell: (row) => row.bankName,
    },
    {
      key: 'reference',
      header: 'Transaction ID',
      cell: (row) =>
        row.transactionReference ? (
          <div className="flex items-center gap-1">
            <span className="font-mono text-xs">
              {row.transactionReference}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              aria-label={`Copy transaction ID ${row.transactionReference}`}
              onClick={() => void handleCopyRef(row)}
            >
              {copiedId === row.id ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-muted-foreground" />
              )}
            </Button>
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        ),
    },
    {
      key: 'evidence',
      header: 'Evidence',
      cell: (row) => (
        <div className="flex items-center gap-1.5">
          {row.transactionReference && (
            <span
              title="Transaction Reference provided"
              className="inline-flex items-center gap-1 rounded bg-secondary px-1.5 py-0.5 text-xs"
            >
              <Hash className="h-3 w-3" />
              Ref
            </span>
          )}
          {row.hasReceipt && (
            <span
              title="Receipt image attached"
              className="inline-flex items-center gap-1 rounded bg-secondary px-1.5 py-0.5 text-xs"
            >
              <FileImage className="h-3 w-3" />
              Receipt
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'submittedAt',
      header: 'Submitted',
      cell: (row) => (
        <span className="text-xs text-muted-foreground">
          {formatDateTime(row.submittedAt)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (row) => (
        <StatusBadge label={row.status} tone={STATUS_TONE[row.status]} />
      ),
    },
    {
      key: 'flags',
      header: 'Flags',
      cell: (row) => {
        const highest = getHighestFlagSeverity(row.flags);
        if (!highest) {
          return <span className="text-xs text-muted-foreground">—</span>;
        }
        const tooltip = row.flags
          .map(
            (f) =>
              `[${f.severity}] ${PAYMENT_FLAG_TITLES[f.code]}: ${f.detail}`,
          )
          .join('\n');
        return (
          <span title={tooltip} className="inline-flex items-center gap-1">
            <StatusBadge
              label={`${row.flags.length} ${highest}`}
              tone={SEVERITY_TONE[highest]}
            />
          </span>
        );
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      cell: (row) => (
        <Link href={`/payments/${row.id}${reviewSuffix}`}>
          <Button type="button" variant="outline" size="sm">
            <Eye className="mr-1.5 h-3.5 w-3.5" />
            Review
          </Button>
        </Link>
      ),
    },
  ];

  const tabs: Array<{ key: StatusTab; label: string; count?: number }> = [
    {
      key: 'PENDING',
      label: 'Pending',
      count: pendingCountQuery.data?.meta.totalItems,
    },
    {
      key: 'APPROVED',
      label: 'Approved',
      count: approvedCountQuery.data?.meta.totalItems,
    },
    {
      key: 'REJECTED',
      label: 'Rejected',
      count: rejectedCountQuery.data?.meta.totalItems,
    },
    { key: 'ALL', label: 'All' },
  ];

  const hasFilters = Boolean(
    search || planId || bankAccountId || dateFrom || dateTo || flaggedParam,
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payment Verification"
        description="Manually verify student bank transfers and activate paid subscriptions (SUPER_ADMIN only)."
      />

      <div className="flex flex-wrap gap-2 border-b pb-3">
        {tabs.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <Button
              key={tab.key}
              type="button"
              variant={active ? 'default' : 'outline'}
              size="sm"
              onClick={() =>
                setParam('status', tab.key === 'PENDING' ? null : tab.key)
              }
            >
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span className="ml-1.5 rounded-full bg-background/20 px-1.5 py-0.5 text-xs">
                  {tab.count}
                </span>
              )}
            </Button>
          );
        })}
      </div>

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
        <div className="relative">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search student or reference..."
            aria-label="Search payments"
            className="flex h-9 w-full rounded-md border bg-background py-1 pr-3 pl-9 text-sm"
          />
        </div>

        <select
          aria-label="Filter by plan"
          value={planId}
          onChange={(e) => setParam('planId', e.target.value || null)}
          className="flex h-9 w-full rounded-md border bg-background px-3 py-1 text-sm"
        >
          <option value="">All plans</option>
          {(plansQuery.data?.data ?? []).map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by bank account"
          value={bankAccountId}
          onChange={(e) => setParam('bankAccountId', e.target.value || null)}
          className="flex h-9 w-full rounded-md border bg-background px-3 py-1 text-sm"
        >
          <option value="">All bank accounts</option>
          {(accountsQuery.data?.data ?? []).map((a) => (
            <option key={a.id} value={a.id}>
              {a.bankName} ({a.accountNumber})
            </option>
          ))}
        </select>

        <div className="flex items-center gap-2">
          <input
            type="date"
            aria-label="From date"
            value={dateFrom}
            onChange={(e) => setParam('dateFrom', e.target.value || null)}
            className="flex h-9 w-full rounded-md border bg-background px-2 py-1 text-xs"
          />
          <input
            type="date"
            aria-label="To date"
            value={dateTo}
            onChange={(e) => setParam('dateTo', e.target.value || null)}
            className="flex h-9 w-full rounded-md border bg-background px-2 py-1 text-xs"
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={flaggedParam === 'true'}
              onChange={(e) =>
                setParam('flagged', e.target.checked ? 'true' : null)
              }
              className="h-4 w-4 rounded border-input"
            />
            <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
            <span>Flagged only</span>
          </label>

          {hasFilters && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchInput('');
                setSearch('');
                setParam('planId', null);
                setParam('bankAccountId', null);
                setParam('dateFrom', null);
                setParam('dateTo', null);
                setParam('flagged', null);
              }}
            >
              Clear
            </Button>
          )}
        </div>
      </div>

      <DataTable
        columns={columns}
        data={paymentsQuery.data?.data ?? []}
        meta={paymentsQuery.data?.meta}
        getRowKey={(row) => row.id}
        isLoading={paymentsQuery.isLoading}
        error={paymentsQuery.error}
        onRetry={() => void paymentsQuery.refetch()}
        onPageChange={setPage}
        emptyTitle={
          activeTab === 'PENDING' && !hasFilters
            ? 'No pending payments. You are all caught up'
            : 'No payments found'
        }
        emptyDescription={
          hasFilters
            ? 'Try adjusting or clearing your search and filters.'
            : 'New student payment submissions will appear here.'
        }
      />
    </div>
  );
}

export function PaymentsQueueClient() {
  return (
    <AuthGuard allowedRoles={['SUPER_ADMIN']}>
      <Suspense fallback={null}>
        <PaymentsQueueContent />
      </Suspense>
    </AuthGuard>
  );
}
