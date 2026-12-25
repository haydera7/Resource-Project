'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useRejectPaymentMutation } from '@/hooks/use-payments';
import { normalizeApiError } from '@/lib/api-client';
import { mapServerErrorsToForm } from '@/lib/auth-schemas';
import { REJECT_REASON_PRESETS } from '@/lib/payment-helpers';
import {
  RejectPaymentFormValues,
  rejectPaymentSchema,
} from '@/lib/payment-schemas';
import { AdminPaymentDetail } from '@/types/payments';

export interface RejectPaymentDialogProps {
  payment: AdminPaymentDetail | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRejected: () => void;
  onAlreadyDecided: () => void;
}

export function RejectPaymentDialog({
  payment,
  open,
  onOpenChange,
  onRejected,
  onAlreadyDecided,
}: RejectPaymentDialogProps) {
  const rejectMutation = useRejectPaymentMutation();
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm<RejectPaymentFormValues>({
    resolver: zodResolver(rejectPaymentSchema),
    defaultValues: { reason: '' },
  });

  const reasonValue = form.watch('reason') ?? '';

  const handleOpenChange = (nextOpen: boolean) => {
    if (rejectMutation.isPending) return;
    if (!nextOpen) {
      setFormError(null);
      form.reset({ reason: '' });
    }
    onOpenChange(nextOpen);
  };

  const onSubmit = async (values: RejectPaymentFormValues) => {
    if (!payment || rejectMutation.isPending) return;
    setFormError(null);
    try {
      await rejectMutation.mutateAsync({
        id: payment.id,
        reason: values.reason,
      });
      toast.success('Payment rejected');
      form.reset({ reason: '' });
      onOpenChange(false);
      onRejected();
    } catch (error) {
      const apiErr = normalizeApiError(error);
      if (apiErr.code === 'PAYMENT_ALREADY_DECIDED') {
        const msg = 'Another admin already decided this payment.';
        setFormError(msg);
        toast.error(msg);
        onAlreadyDecided();
        return;
      }
      const unmapped = mapServerErrorsToForm(apiErr, form.setError, ['reason']);
      setFormError(
        `${unmapped ?? apiErr.messages[0]} The payment is still pending and nothing was saved.`,
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogHeader>
        <DialogTitle>Reject Payment</DialogTitle>
        <DialogDescription>
          Provide a clear reason. The student will see this reason in their
          payment history and can submit a new payment.
        </DialogDescription>
      </DialogHeader>

      <form
        onSubmit={(e) => void form.handleSubmit(onSubmit)(e)}
        className="mt-4 space-y-4"
        noValidate
      >
        {formError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <div className="space-y-1.5">
          <p className="text-xs font-medium text-muted-foreground">
            Quick-fill reasons
          </p>
          <div className="flex flex-wrap gap-1.5">
            {REJECT_REASON_PRESETS.map((preset) => (
              <Button
                key={preset}
                type="button"
                variant="outline"
                size="sm"
                className="h-auto px-2.5 py-1 text-xs"
                disabled={rejectMutation.isPending}
                onClick={() =>
                  form.setValue('reason', preset, { shouldValidate: true })
                }
              >
                {preset}
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="reject-reason" className="text-sm font-medium">
              Rejection Reason
            </label>
            <span className="text-xs text-muted-foreground">
              {reasonValue.length}/500
            </span>
          </div>
          <textarea
            id="reject-reason"
            rows={3}
            maxLength={500}
            disabled={rejectMutation.isPending}
            placeholder="Explain why this payment is rejected..."
            {...form.register('reason')}
            className="flex w-full rounded-md border bg-background px-3 py-2 text-sm"
          />
          {form.formState.errors.reason && (
            <p className="text-xs text-destructive">
              {form.formState.errors.reason.message}
            </p>
          )}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={rejectMutation.isPending}
            onClick={() => handleOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="destructive"
            disabled={rejectMutation.isPending}
          >
            {rejectMutation.isPending ? 'Rejecting...' : 'Confirm Rejection'}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
