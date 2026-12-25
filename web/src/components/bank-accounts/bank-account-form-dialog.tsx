'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { AlertCircle, AlertTriangle, Landmark } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { StatusBadge } from '@/components/common/status-badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  bankAccountKeys,
  useCreateBankAccountMutation,
  useUpdateBankAccountMutation,
} from '@/hooks/use-bank-accounts';
import { normalizeApiError } from '@/lib/api-client';
import { mapServerErrorsToForm } from '@/lib/auth-schemas';
import {
  BANK_ACCOUNT_TYPE_LABELS,
  COMMON_BANK_SUGGESTIONS,
} from '@/lib/bank-account-helpers';
import {
  BankAccountFormInput,
  BankAccountFormValues,
  bankAccountFormSchema,
} from '@/lib/bank-account-schemas';
import { cn } from '@/lib/utils';
import { BankAccountItem, BankAccountType } from '@/types/bank-accounts';

export interface BankAccountFormDialogProps {
  open: boolean;
  account?: BankAccountItem | null;
  onOpenChange: (open: boolean) => void;
}

const ACCOUNT_TYPES: BankAccountType[] = ['BANK', 'MOBILE_MONEY', 'OTHER'];

const normalizeForCompare = (val: string) =>
  val.trim().replace(/\s+/g, ' ').toLowerCase();

export function BankAccountFormDialog({
  open,
  account,
  onOpenChange,
}: BankAccountFormDialogProps) {
  const queryClient = useQueryClient();
  const createMutation = useCreateBankAccountMutation();
  const updateMutation = useUpdateBankAccountMutation();

  const [formError, setFormError] = useState<string | null>(null);
  const [confirmSensitiveChange, setConfirmSensitiveChange] = useState(false);

  const isEdit = Boolean(account);

  const form = useForm<BankAccountFormInput, unknown, BankAccountFormValues>({
    resolver: zodResolver(bankAccountFormSchema),
    defaultValues: {
      bankName: '',
      holderName: '',
      accountNumber: '',
      type: 'BANK',
      status: 'ACTIVE',
      instructions: '',
    },
  });

  useEffect(() => {
    if (!open) return;
    form.reset({
      bankName: account?.bankName ?? '',
      holderName: account?.holderName ?? '',
      accountNumber: account?.accountNumber ?? '',
      type: account?.type ?? 'BANK',
      status: account?.status ?? 'ACTIVE',
      instructions: account?.instructions ?? '',
    });
  }, [open, account, form]);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setFormError(null);
      setConfirmSensitiveChange(false);
    }
    onOpenChange(nextOpen);
  };

  const watchedBankName = form.watch('bankName') ?? '';
  const watchedHolderName = form.watch('holderName') ?? '';
  const watchedAccountNumber = form.watch('accountNumber') ?? '';
  const watchedType = form.watch('type') ?? 'BANK';
  const watchedStatus = form.watch('status') ?? 'ACTIVE';
  const watchedInstructions = form.watch('instructions') ?? '';

  const isSensitiveChanged = Boolean(
    account &&
      (normalizeForCompare(watchedBankName) !==
        normalizeForCompare(account.bankName) ||
        watchedAccountNumber.trim().replace(/\s+/g, ' ') !==
          account.accountNumber),
  );

  const isSaving = createMutation.isPending || updateMutation.isPending;

  const onSubmit = async (values: BankAccountFormValues) => {
    setFormError(null);

    if (account && isSensitiveChanged && !confirmSensitiveChange) {
      setConfirmSensitiveChange(true);
      return;
    }

    try {
      if (account) {
        await updateMutation.mutateAsync({ id: account.id, values });
        toast.success('Bank account updated');
      } else {
        await createMutation.mutateAsync(values);
        toast.success('Bank account created');
      }
      handleOpenChange(false);
    } catch (error) {
      const apiErr = normalizeApiError(error);
      if (apiErr.statusCode === 403 || apiErr.statusCode === 404) {
        toast.error(apiErr.messages[0]);
        await queryClient.invalidateQueries({ queryKey: bankAccountKeys.all });
        handleOpenChange(false);
        return;
      }
      if (apiErr.statusCode === 409) {
        form.setError('accountNumber', { message: apiErr.messages[0] });
        setFormError(apiErr.messages[0]);
        return;
      }
      const unmapped = mapServerErrorsToForm(apiErr, form.setError, [
        'bankName',
        'holderName',
        'accountNumber',
        'type',
        'instructions',
      ]);
      setFormError(unmapped ?? apiErr.messages[0]);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogHeader>
        <DialogTitle>
          {isEdit
            ? `Edit Account: ${account?.bankName}`
            : 'Add Receiving Bank Account'}
        </DialogTitle>
        <DialogDescription>
          Configure a bank or mobile money account where students transfer
          subscription payments.
        </DialogDescription>
      </DialogHeader>

      <form
        onSubmit={(e) => void form.handleSubmit(onSubmit)(e)}
        className="mt-4 max-h-[76vh] space-y-4 overflow-y-auto pr-1"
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
          <label htmlFor="ba-bank-name" className="text-sm font-medium">
            Bank / Institution Name
          </label>
          <input
            id="ba-bank-name"
            type="text"
            list="common-bank-suggestions"
            disabled={isSaving}
            placeholder="e.g. Commercial Bank of Ethiopia"
            {...form.register('bankName', {
              onChange: () => setConfirmSensitiveChange(false),
            })}
            className="flex h-9 w-full rounded-md border bg-background px-3 py-1 text-sm"
          />
          <datalist id="common-bank-suggestions">
            {COMMON_BANK_SUGGESTIONS.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
          {form.formState.errors.bankName && (
            <p className="text-xs text-destructive">
              {form.formState.errors.bankName.message}
            </p>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="ba-holder-name" className="text-sm font-medium">
              Account Holder Name
            </label>
            <input
              id="ba-holder-name"
              type="text"
              disabled={isSaving}
              placeholder="e.g. Jimma University SRMS"
              {...form.register('holderName')}
              className="flex h-9 w-full rounded-md border bg-background px-3 py-1 text-sm"
            />
            {form.formState.errors.holderName && (
              <p className="text-xs text-destructive">
                {form.formState.errors.holderName.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ba-type" className="text-sm font-medium">
              Account Type
            </label>
            <select
              id="ba-type"
              disabled={isSaving}
              {...form.register('type')}
              className="flex h-9 w-full rounded-md border bg-background px-3 py-1 text-sm"
            >
              {ACCOUNT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {BANK_ACCOUNT_TYPE_LABELS[t]}
                </option>
              ))}
            </select>
            {form.formState.errors.type && (
              <p className="text-xs text-destructive">
                {form.formState.errors.type.message}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="ba-account-number" className="text-sm font-medium">
            Account Number / Wallet ID
          </label>
          <input
            id="ba-account-number"
            type="text"
            disabled={isSaving}
            placeholder="4-30 characters (letters, digits, spaces, hyphens)"
            {...form.register('accountNumber', {
              onChange: () => setConfirmSensitiveChange(false),
            })}
            className="flex h-9 w-full rounded-md border bg-background px-3 py-1 font-mono text-sm"
          />
          {form.formState.errors.accountNumber && (
            <p className="text-xs text-destructive">
              {form.formState.errors.accountNumber.message}
            </p>
          )}
        </div>

        {!isEdit && (
          <div className="flex items-center justify-between rounded-md border p-3">
            <div>
              <p className="text-sm font-medium">Initial Status</p>
              <p className="text-xs text-muted-foreground">
                Active accounts are immediately visible to students for new
                payments.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={watchedStatus === 'ACTIVE'}
              aria-label="Initial account active status"
              disabled={isSaving}
              onClick={() =>
                form.setValue(
                  'status',
                  watchedStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE',
                )
              }
              className={cn(
                'relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors',
                watchedStatus === 'ACTIVE' ? 'bg-primary' : 'bg-input',
              )}
            >
              <span
                className={cn(
                  'pointer-events-none block h-4 w-4 rounded-full bg-background shadow-sm transition-transform',
                  watchedStatus === 'ACTIVE' ? 'translate-x-4' : 'translate-x-0',
                )}
              />
            </button>
          </div>
        )}

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="ba-instructions" className="text-sm font-medium">
              Payment Instructions (optional)
            </label>
            <span className="text-xs text-muted-foreground">
              {watchedInstructions.length}/1000
            </span>
          </div>
          <textarea
            id="ba-instructions"
            rows={3}
            maxLength={1000}
            disabled={isSaving}
            placeholder="e.g. Include your full name and student email in the transfer reason."
            {...form.register('instructions')}
            className="flex w-full rounded-md border bg-background px-3 py-2 text-sm"
          />
          <p className="text-xs text-muted-foreground">
            Shown to students as payment instructions on the mobile payment
            screen (plain text only).
          </p>
          {form.formState.errors.instructions && (
            <p className="text-xs text-destructive">
              {form.formState.errors.instructions.message}
            </p>
          )}
        </div>

        <div className="rounded-lg border bg-muted/20 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            How students see this
          </p>
          <div className="mt-2 rounded-md border bg-background p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <Landmark className="h-4 w-4 text-primary" />
                <span className="font-semibold">
                  {watchedBankName.trim() || 'Bank / Institution Name'}
                </span>
              </div>
              <StatusBadge
                label={BANK_ACCOUNT_TYPE_LABELS[watchedType]}
                tone="info"
              />
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Holder: {watchedHolderName.trim() || 'Account Holder'}
            </p>
            <p className="mt-1 font-mono text-sm font-semibold">
              {watchedAccountNumber.trim() || 'Account Number'}
            </p>
            {watchedInstructions.trim() && (
              <p className="mt-2 rounded bg-muted/50 p-2 text-xs text-muted-foreground">
                {watchedInstructions.trim()}
              </p>
            )}
          </div>
        </div>

        {confirmSensitiveChange && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-md border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-900 dark:text-amber-200"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>
              Students will see the new details for future payments. Payments
              already submitted keep the old details. Click{' '}
              <strong>Confirm &amp; Save</strong> to apply.
            </span>
          </div>
        )}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={isSaving}
            onClick={() => handleOpenChange(false)}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isSaving}>
            {isSaving
              ? 'Saving...'
              : confirmSensitiveChange
                ? 'Confirm & Save'
                : isEdit
                  ? 'Save Changes'
                  : 'Create Account'}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
