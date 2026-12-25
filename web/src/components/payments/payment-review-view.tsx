'use client';

import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  XCircle,
} from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { StatusBadge, StatusTone } from '@/components/common/status-badge';
import { ApprovePaymentDialog } from '@/components/payments/approve-payment-dialog';
import { PaymentReceiptViewer } from '@/components/payments/payment-receipt-viewer';
import { RejectPaymentDialog } from '@/components/payments/reject-payment-dialog';
import { Button } from '@/components/ui/button';
import {
  formatDateTime,
  PAYMENT_FLAG_TITLES,
  sortFlagsBySeverity,
} from '@/lib/payment-helpers';
import { formatMoney, formatPlanDuration } from '@/lib/plan-helpers';
import {
  AdminPaymentDetail,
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

export interface PaymentReviewViewProps {
  payment: AdminPaymentDetail;
  backHref: string;
  prevHref?: string;
  nextHref?: string;
  onDecisionDone: () => void;
  onAlreadyDecided: () => void;
}

export function PaymentReviewView({
  payment,
  backHref,
  prevHref,
  nextHref,
  onDecisionDone,
  onAlreadyDecided,
}: PaymentReviewViewProps) {
  const [approveOpen, setApproveOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2000);
    } catch {
      toast.error('Failed to copy');
    }
  };

  const sortedFlags = sortFlagsBySeverity(payment.flags);
  const highFlags = sortedFlags.filter((f) => f.severity === 'HIGH');
  const isPending = payment.status === 'PENDING';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href={backHref}>
            <Button type="button" variant="outline" size="sm">
              <ArrowLeft className="mr-1.5 h-4 w-4" />
              Back to Queue
            </Button>
          </Link>
          <StatusBadge
            label={payment.status}
            tone={STATUS_TONE[payment.status]}
          />
          <span className="text-xs text-muted-foreground">
            Submitted {formatDateTime(payment.submittedAt)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {prevHref && (
            <Link href={prevHref}>
              <Button type="button" variant="outline" size="sm">
                <ChevronLeft className="mr-1 h-4 w-4" />
                Previous
              </Button>
            </Link>
          )}
          {nextHref && (
            <Link href={nextHref}>
              <Button type="button" variant="outline" size="sm">
                Next
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          )}
          {isPending && (
            <>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => setRejectOpen(true)}
              >
                <XCircle className="mr-1.5 h-4 w-4" />
                Reject
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => setApproveOpen(true)}
              >
                <CheckCircle2 className="mr-1.5 h-4 w-4" />
                Approve
              </Button>
            </>
          )}
        </div>
      </div>

      {highFlags.length > 0 && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <div className="space-y-1">
            <p className="font-semibold">
              High-Severity Flag Detected: {PAYMENT_FLAG_TITLES[highFlags[0].code]}
            </p>
            <p className="text-xs">{highFlags[0].detail}</p>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border bg-card p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Student
              </p>
              <p className="mt-2 text-base font-semibold">
                {payment.student.fullName}
              </p>
              <p className="text-sm text-muted-foreground">
                {payment.student.email}
              </p>
              <div className="mt-3 space-y-1 border-t pt-2 text-xs text-muted-foreground">
                <p>Faculty: {payment.student.facultyName ?? 'N/A'}</p>
                <p>Department: {payment.student.departmentName ?? 'N/A'}</p>
              </div>
            </div>

            <div className="rounded-lg border bg-card p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Plan &amp; Expected Amount
              </p>
              <p className="mt-2 text-base font-semibold">
                {payment.planSnapshot.name}
              </p>
              <p className="text-xs text-muted-foreground">
                Duration: {formatPlanDuration(payment.planSnapshot.durationDays)}
              </p>
              <p className="mt-3 text-2xl font-bold text-primary">
                {formatMoney(payment.expectedAmount, payment.currency)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Set by the system from the plan, not entered by the student.
              </p>
            </div>
          </div>

          <div className="rounded-lg border bg-card p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Transfer to Verify
            </p>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 text-sm">
                <p className="text-xs text-muted-foreground">
                  Receiving Account (Snapshot at submission)
                </p>
                <p className="font-semibold">
                  {payment.accountSnapshot.bankName}
                </p>
                <p className="text-xs text-muted-foreground">
                  Holder: {payment.accountSnapshot.holderName}
                </p>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-semibold">
                    {payment.accountSnapshot.accountNumber}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-7 px-2 text-xs"
                    onClick={() =>
                      void handleCopy(
                        'acc',
                        payment.accountSnapshot.accountNumber,
                      )
                    }
                  >
                    {copiedKey === 'acc' ? (
                      <>
                        <Check className="mr-1 h-3 w-3 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="mr-1 h-3 w-3" />
                        Copy
                      </>
                    )}
                  </Button>
                </div>
              </div>

              <div className="space-y-1.5 text-sm">
                <p className="text-xs text-muted-foreground">
                  Transaction Reference
                </p>
                {payment.transactionReference ? (
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-secondary px-2 py-1 font-mono text-sm font-semibold">
                      {payment.transactionReference}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2 text-xs"
                      onClick={() =>
                        void handleCopy('ref', payment.transactionReference!)
                      }
                    >
                      {copiedKey === 'ref' ? (
                        <>
                          <Check className="mr-1 h-3 w-3 text-emerald-600" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="mr-1 h-3 w-3" />
                          Copy
                        </>
                      )}
                    </Button>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No transaction ID provided
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-lg border bg-card p-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Receipt Image
            </p>
            <PaymentReceiptViewer
              paymentId={payment.id}
              hasReceipt={Boolean(payment.receipt)}
            />
          </div>
        </div>

        <div className="space-y-6">
          {payment.verification && (
            <div className="rounded-lg border bg-card p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Verification Decision (Read-Only)
              </p>
              <div className="mt-2 space-y-2 text-sm">
                <StatusBadge
                  label={payment.verification.decision}
                  tone={
                    payment.verification.decision === 'APPROVED'
                      ? 'success'
                      : 'danger'
                  }
                />
                <p className="text-xs text-muted-foreground">
                  Decided by:{' '}
                  <span className="font-medium text-foreground">
                    {payment.verification.verifiedByName ??
                      payment.verification.verifiedById}
                  </span>
                </p>
                <p className="text-xs text-muted-foreground">
                  At: {formatDateTime(payment.verification.decidedAt)}
                </p>
                {payment.verification.reason && (
                  <div className="rounded bg-destructive/10 p-2.5 text-xs text-destructive">
                    <span className="font-semibold">Reason: </span>
                    {payment.verification.reason}
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="rounded-lg border bg-card p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Suspicious Activity Flags ({sortedFlags.length})
            </p>
            {sortedFlags.length === 0 ? (
              <p className="mt-2 text-xs text-muted-foreground">
                No flags detected on this submission.
              </p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {sortedFlags.map((flag, idx) => (
                  <div key={idx} className="rounded-md border p-2.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold">
                        {PAYMENT_FLAG_TITLES[flag.code]}
                      </span>
                      <StatusBadge
                        label={flag.severity}
                        tone={SEVERITY_TONE[flag.severity]}
                      />
                    </div>
                    <p className="mt-1 text-muted-foreground">{flag.detail}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-lg border bg-card p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              History Timeline
            </p>
            <div className="mt-3 space-y-3">
              {payment.events.map((ev) => (
                <div key={ev.id} className="flex items-start gap-2.5 text-xs">
                  <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  <div className="space-y-0.5">
                    <p className="font-medium">
                      {ev.fromStatus ? `${ev.fromStatus} -> ` : ''}
                      {ev.toStatus}
                    </p>
                    {ev.note && (
                      <p className="text-muted-foreground">{ev.note}</p>
                    )}
                    <p className="text-[11px] text-muted-foreground">
                      {formatDateTime(ev.createdAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border bg-card p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Other Payments by Student
            </p>
            {payment.otherPayments.length === 0 ? (
              <p className="mt-2 text-xs text-muted-foreground">
                No other payment attempts by this student.
              </p>
            ) : (
              <ul className="mt-2 space-y-2">
                {payment.otherPayments.map((op) => (
                  <li key={op.id}>
                    <Link
                      href={`/payments/${op.id}`}
                      className="flex items-center justify-between rounded-md border p-2 text-xs hover:bg-accent"
                    >
                      <StatusBadge
                        label={op.status}
                        tone={STATUS_TONE[op.status]}
                      />
                      <span className="text-muted-foreground">
                        {formatDateTime(op.submittedAt)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      <ApprovePaymentDialog
        payment={payment}
        open={approveOpen}
        onOpenChange={setApproveOpen}
        onApproved={onDecisionDone}
        onAlreadyDecided={onAlreadyDecided}
      />

      <RejectPaymentDialog
        payment={payment}
        open={rejectOpen}
        onOpenChange={setRejectOpen}
        onRejected={onDecisionDone}
        onAlreadyDecided={onAlreadyDecided}
      />
    </div>
  );
}
