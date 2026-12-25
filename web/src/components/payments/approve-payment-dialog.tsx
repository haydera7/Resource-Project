'use client';

import { AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useApprovePaymentMutation } from '@/hooks/use-payments';
import { normalizeApiError } from '@/lib/api-client';
import { formatMoney } from '@/lib/plan-helpers';
import { AdminPaymentDetail } from '@/types/payments';

export interface ApprovePaymentDialogProps {
  payment: AdminPaymentDetail | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApproved: () => void;
  onAlreadyDecided: () => void;
}

export function ApprovePaymentDialog({
  payment,
  open,
  onOpenChange,
  onApproved,
  onAlreadyDecided,
}: ApprovePaymentDialogProps) {
  const approveMutation = useApprovePaymentMutation();
  const [verifiedChecked, setVerifiedChecked] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleOpenChange = (nextOpen: boolean) => {
    if (approveMutation.isPending) return;
    if (!nextOpen) {
      setVerifiedChecked(false);
      setErrorMsg(null);
    }
    onOpenChange(nextOpen);
  };

  const handleConfirm = async () => {
    if (!payment || !verifiedChecked || approveMutation.isPending) return;
    setErrorMsg(null);
    try {
      await approveMutation.mutateAsync(payment.id);
      toast.success('Payment approved and subscription activated');
      setVerifiedChecked(false);
      onOpenChange(false);
      onApproved();
    } catch (error) {
      const apiErr = normalizeApiError(error);
      if (apiErr.code === 'PAYMENT_ALREADY_DECIDED') {
        const msg = 'Another admin already decided this payment.';
        setErrorMsg(msg);
        toast.error(msg);
        onAlreadyDecided();
        return;
      }
      setErrorMsg(
        `${apiErr.messages[0]} The payment is still pending and nothing was saved.`,
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogHeader>
        <DialogTitle>Approve Payment</DialogTitle>
        <DialogDescription>
          Confirm that you verified this transfer in the bank records. Approving
          activates the student&apos;s subscription immediately.
        </DialogDescription>
      </DialogHeader>

      {payment && (
        <div className="mt-4 space-y-4">
          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="space-y-1.5 rounded-md border bg-muted/20 p-3 text-sm">
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">Student:</span>
              <span className="font-medium">{payment.student.fullName}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">Plan:</span>
              <span className="font-medium">{payment.planSnapshot.name}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">Expected Amount:</span>
              <span className="font-semibold">
                {formatMoney(payment.expectedAmount, payment.currency)}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">Bank Account:</span>
              <span className="font-medium">
                {payment.accountSnapshot.bankName} (
                {payment.accountSnapshot.accountNumber})
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">Transaction ID:</span>
              <span className="font-mono">
                {payment.transactionReference ?? 'None provided'}
              </span>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 rounded-md border p-3 text-sm">
            <input
              type="checkbox"
              checked={verifiedChecked}
              disabled={approveMutation.isPending}
              onChange={(e) => setVerifiedChecked(e.target.checked)}
              className="h-4 w-4 rounded border-input"
            />
            <span>I verified this transfer in the bank records</span>
          </label>
        </div>
      )}

      <DialogFooter className="mt-6">
        <Button
          type="button"
          variant="outline"
          disabled={approveMutation.isPending}
          onClick={() => handleOpenChange(false)}
        >
          Cancel
        </Button>
        <Button
          type="button"
          disabled={!verifiedChecked || approveMutation.isPending}
          onClick={() => void handleConfirm()}
        >
          {approveMutation.isPending ? 'Approving...' : 'Confirm Approval'}
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
