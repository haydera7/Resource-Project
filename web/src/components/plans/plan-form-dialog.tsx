'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { AlertCircle, Info } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  planKeys,
  useCreatePlanMutation,
  useReplacePlanLimitsMutation,
  useUpdatePlanMetadataMutation,
} from '@/hooks/use-plans';
import { normalizeApiError } from '@/lib/api-client';
import { mapServerErrorsToForm } from '@/lib/auth-schemas';
import {
  PlanFormInput,
  PlanFormValues,
  PlanLimitRowInput,
  planFormSchema,
} from '@/lib/plan-schemas';
import { ALL_PLAN_LIMIT_TYPES, PlanItem } from '@/types/plans';
import { PlanLimitsEditor } from './plan-limits-editor';
import { PlanPreviewPanel } from './plan-preview-panel';

export interface PlanFormDialogProps {
  open: boolean;
  plan?: PlanItem | null;
  onOpenChange: (open: boolean) => void;
}

const DURATION_PRESETS = [30, 90, 180, 365] as const;

function buildDefaultLimits(plan?: PlanItem | null): PlanLimitRowInput[] {
  const existingMap = new Map(
    (plan?.limits ?? []).map((l) => [l.limitType, l]),
  );
  return ALL_PLAN_LIMIT_TYPES.map((limitType) => {
    const found = existingMap.get(limitType);
    if (!found) {
      return {
        limitType,
        canAccess: false,
        unlimited: false,
        maxItems: '',
      };
    }
    return {
      limitType,
      canAccess: found.canAccess,
      unlimited: found.canAccess && found.maxItems === null,
      maxItems:
        found.canAccess && found.maxItems !== null ? found.maxItems : '',
    };
  });
}

export function PlanFormDialog({
  open,
  plan,
  onOpenChange,
}: PlanFormDialogProps) {
  const queryClient = useQueryClient();
  const createMutation = useCreatePlanMutation();
  const updateMetadataMutation = useUpdatePlanMetadataMutation();
  const replaceLimitsMutation = useReplacePlanLimitsMutation();

  const [formError, setFormError] = useState<string | null>(null);
  const isEdit = Boolean(plan);
  const isDefault = Boolean(plan?.isDefault);

  const form = useForm<PlanFormInput, unknown, PlanFormValues>({
    resolver: zodResolver(planFormSchema),
    defaultValues: {
      isDefault: false,
      name: '',
      description: '',
      price: 0,
      durationDays: 30,
      limits: buildDefaultLimits(null),
    },
  });

  useEffect(() => {
    if (!open) return;
    form.reset({
      isDefault: Boolean(plan?.isDefault),
      name: plan?.name ?? '',
      description: plan?.description ?? '',
      price: plan ? plan.price : 0,
      durationDays: plan ? plan.durationDays : 30,
      limits: buildDefaultLimits(plan),
    });
  }, [open, plan, form]);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setFormError(null);
    }
    onOpenChange(nextOpen);
  };

  const isSaving =
    createMutation.isPending ||
    updateMetadataMutation.isPending ||
    replaceLimitsMutation.isPending;

  const watchedName = form.watch('name');
  const watchedDesc = form.watch('description');
  const watchedPrice = Number(form.watch('price') ?? 0);
  const watchedDuration = form.watch('durationDays');
  const watchedLimits = form.watch('limits');

  const previewDuration = isDefault
    ? null
    : watchedDuration !== '' &&
        watchedDuration !== null &&
        watchedDuration !== undefined &&
        Number.isFinite(Number(watchedDuration))
      ? Number(watchedDuration)
      : 0;

  const onSubmit = async (values: PlanFormValues) => {
    setFormError(null);

    if (!plan) {
      try {
        await createMutation.mutateAsync(values);
        toast.success('Subscription plan created');
        handleOpenChange(false);
      } catch (error) {
        const apiErr = normalizeApiError(error);
        const unmapped = mapServerErrorsToForm(apiErr, form.setError, [
          'name',
          'description',
          'price',
          'durationDays',
        ]);
        setFormError(unmapped ?? apiErr.messages[0]);
      }
      return;
    }

    // Edit flow: PATCH basic metadata first, then PUT limits
    try {
      await updateMetadataMutation.mutateAsync({ id: plan.id, values });
    } catch (error) {
      const apiErr = normalizeApiError(error);
      if (apiErr.statusCode === 403 || apiErr.statusCode === 404) {
        toast.error(apiErr.messages[0]);
        await queryClient.invalidateQueries({ queryKey: planKeys.all });
        handleOpenChange(false);
        return;
      }
      const unmapped = mapServerErrorsToForm(apiErr, form.setError, [
        'name',
        'description',
        'price',
        'durationDays',
      ]);
      setFormError(unmapped ?? apiErr.messages[0]);
      return;
    }

    try {
      await replaceLimitsMutation.mutateAsync({
        id: plan.id,
        limits: values.limits,
      });
      toast.success('Plan details and limits updated');
      handleOpenChange(false);
    } catch (error) {
      const apiErr = normalizeApiError(error);
      await queryClient.invalidateQueries({ queryKey: planKeys.all });
      setFormError(
        `Basic plan details were saved, but updating limits failed: ${apiErr.messages[0]}`,
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogHeader>
        <DialogTitle>
          {isEdit ? `Edit Plan: ${plan?.name}` : 'Create Subscription Plan'}
        </DialogTitle>
        <DialogDescription>
          Configure pricing, duration, and per-type access limits for students.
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

        <div className="space-y-2 rounded-md border border-blue-500/30 bg-blue-500/5 p-3 text-xs text-blue-900 dark:text-blue-200">
          <div className="flex items-start gap-2">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
            <div className="space-y-1">
              <p>Limit changes apply to current subscribers immediately.</p>
              <p>Price and duration changes apply only to future purchases.</p>
              {plan && plan.subscriberCount > 0 && (
                <p className="font-medium">
                  {plan.subscriberCount} active subscriber(s) will be affected by
                  limit updates.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="plan-name" className="text-sm font-medium">
            Plan Name
          </label>
          <input
            id="plan-name"
            type="text"
            disabled={isSaving}
            placeholder="e.g. Monthly Student Plan"
            {...form.register('name')}
            className="flex h-9 w-full rounded-md border bg-background px-3 py-1 text-sm"
          />
          {form.formState.errors.name && (
            <p className="text-xs text-destructive">
              {form.formState.errors.name.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="plan-description" className="text-sm font-medium">
            Description (optional)
          </label>
          <textarea
            id="plan-description"
            rows={2}
            disabled={isSaving}
            placeholder="Short description shown to students..."
            {...form.register('description')}
            className="flex w-full rounded-md border bg-background px-3 py-2 text-sm"
          />
          {form.formState.errors.description && (
            <p className="text-xs text-destructive">
              {form.formState.errors.description.message}
            </p>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="plan-price" className="text-sm font-medium">
              Price (ETB)
            </label>
            <input
              id="plan-price"
              type="number"
              step="0.01"
              min={0}
              readOnly={isDefault}
              disabled={isSaving || isDefault}
              {...form.register('price')}
              className="flex h-9 w-full rounded-md border bg-background px-3 py-1 text-sm disabled:bg-muted disabled:text-muted-foreground"
            />
            {isDefault && (
              <p className="text-xs text-muted-foreground">
                The default Free Plan is always 0.00 ETB.
              </p>
            )}
            {form.formState.errors.price && (
              <p className="text-xs text-destructive">
                {form.formState.errors.price.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="plan-duration" className="text-sm font-medium">
              Duration (days)
            </label>
            {isDefault ? (
              <>
                <input
                  id="plan-duration"
                  type="text"
                  readOnly
                  disabled
                  value="Lifetime"
                  className="flex h-9 w-full rounded-md border bg-muted px-3 py-1 text-sm text-muted-foreground"
                />
                <p className="text-xs text-muted-foreground">
                  The default Free Plan never expires.
                </p>
              </>
            ) : (
              <>
                <input
                  id="plan-duration"
                  type="number"
                  min={1}
                  step={1}
                  disabled={isSaving}
                  {...form.register('durationDays')}
                  className="flex h-9 w-full rounded-md border bg-background px-3 py-1 text-sm"
                />
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {DURATION_PRESETS.map((preset) => (
                    <Button
                      key={preset}
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-6 px-2 text-xs"
                      onClick={() =>
                        form.setValue('durationDays', preset, {
                          shouldValidate: true,
                        })
                      }
                    >
                      {preset}d
                    </Button>
                  ))}
                </div>
              </>
            )}
            {form.formState.errors.durationDays && (
              <p className="text-xs text-destructive">
                {form.formState.errors.durationDays.message}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium">Access Limits</label>
          <Controller
            control={form.control}
            name="limits"
            render={({ field }) => (
              <PlanLimitsEditor
                value={field.value}
                onChange={field.onChange}
                disabled={isSaving}
                errors={
                  form.formState.errors.limits as
                    | Array<{ maxItems?: { message?: string } } | undefined>
                    | undefined
                }
              />
            )}
          />
        </div>

        <PlanPreviewPanel
          name={watchedName ?? ''}
          description={watchedDesc ?? ''}
          price={watchedPrice}
          currency={plan?.currency ?? 'ETB'}
          durationDays={previewDuration}
          limits={watchedLimits}
        />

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
            {isSaving ? 'Saving...' : isEdit ? 'Save Plan' : 'Create Plan'}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
