'use client';

import { useQueryClient } from '@tanstack/react-query';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { AuthGuard } from '@/components/layout/auth-guard';
import { PaymentReviewView } from '@/components/payments/payment-review-view';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  paymentKeys,
  usePaymentDetailQuery,
  usePaymentsQuery,
} from '@/hooks/use-payments';
import { normalizeApiError } from '@/lib/api-client';
import { PaymentStatus } from '@/types/payments';

function PaymentReviewPageContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const paymentId = params.id;
  const queryStr = searchParams.toString();
  const backHref = queryStr ? `/payments?${queryStr}` : '/payments';

  const rawStatus = searchParams.get('status');
  const queueStatus: PaymentStatus | undefined =
    rawStatus === 'ALL'
      ? undefined
      : rawStatus === 'APPROVED' || rawStatus === 'REJECTED'
        ? rawStatus
        : 'PENDING';

  const detailQuery = usePaymentDetailQuery(paymentId);
  const queueQuery = usePaymentsQuery({
    page: Number(searchParams.get('page') ?? '1') || 1,
    limit: 20,
    status: queueStatus,
    planId: searchParams.get('planId') || undefined,
    bankAccountId: searchParams.get('bankAccountId') || undefined,
    dateFrom: searchParams.get('dateFrom') || undefined,
    dateTo: searchParams.get('dateTo') || undefined,
    flagged: searchParams.get('flagged') === 'true' ? true : undefined,
    search: searchParams.get('search') || undefined,
  });

  const queueItems = queueQuery.data?.data ?? [];
  const currentIdx = queueItems.findIndex((item) => item.id === paymentId);
  const suffix = queryStr ? `?${queryStr}` : '';
  const prevId = currentIdx > 0 ? queueItems[currentIdx - 1]?.id : undefined;
  const nextId =
    currentIdx >= 0 && currentIdx < queueItems.length - 1
      ? queueItems[currentIdx + 1]?.id
      : undefined;

  const handleDecisionDone = () => {
    const nextPending = queueItems.find(
      (item) => item.id !== paymentId && item.status === 'PENDING',
    );
    if (nextPending) {
      router.push(`/payments/${nextPending.id}${suffix}`);
    } else {
      router.push(backHref);
    }
  };

  const handleAlreadyDecided = () => {
    void queryClient.invalidateQueries({
      queryKey: paymentKeys.detail(paymentId),
    });
    void queryClient.invalidateQueries({ queryKey: paymentKeys.all });
    void detailQuery.refetch();
  };

  if (detailQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-9 w-48" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-36 w-full" />
          <Skeleton className="h-36 w-full" />
        </div>
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  if (detailQuery.isError || !detailQuery.data) {
    const msg = detailQuery.isError
      ? normalizeApiError(detailQuery.error).messages[0]
      : 'Payment not found';
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border p-10 text-center">
        <AlertCircle className="mb-2 h-8 w-8 text-destructive" />
        <p className="text-sm font-medium text-destructive">{msg}</p>
        <div className="mt-4 flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push(backHref)}
          >
            Back to Queue
          </Button>
          <Button type="button" onClick={() => void detailQuery.refetch()}>
            <RefreshCw className="mr-1.5 h-4 w-4" />
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <PaymentReviewView
      payment={detailQuery.data}
      backHref={backHref}
      prevHref={prevId ? `/payments/${prevId}${suffix}` : undefined}
      nextHref={nextId ? `/payments/${nextId}${suffix}` : undefined}
      onDecisionDone={handleDecisionDone}
      onAlreadyDecided={handleAlreadyDecided}
    />
  );
}

export function PaymentReviewClient() {
  return (
    <AuthGuard allowedRoles={['SUPER_ADMIN']}>
      <Suspense fallback={null}>
        <PaymentReviewPageContent />
      </Suspense>
    </AuthGuard>
  );
}
