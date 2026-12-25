'use client';

import { Check, X } from 'lucide-react';
import {
  formatMoney,
  formatPlanDuration,
  formatPlanLimitWording,
} from '@/lib/plan-helpers';
import { PlanLimitRowInput } from '@/lib/plan-schemas';

export interface PlanPreviewPanelProps {
  name: string;
  description?: string;
  price: number;
  currency?: string;
  durationDays: number | null;
  limits: PlanLimitRowInput[];
}

export function PlanPreviewPanel({
  name,
  description,
  price,
  currency = 'ETB',
  durationDays,
  limits,
}: PlanPreviewPanelProps) {
  return (
    <div className="rounded-lg border bg-muted/20 p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        Student Plan Preview
      </p>

      <div className="mt-2 flex items-baseline justify-between gap-2">
        <h4 className="text-base font-semibold">
          {name.trim() || 'Untitled Plan'}
        </h4>
        <div className="text-right">
          <span className="text-base font-bold text-primary">
            {formatMoney(Number.isFinite(price) ? price : 0, currency)}
          </span>
          <span className="block text-xs text-muted-foreground">
            {formatPlanDuration(durationDays)}
          </span>
        </div>
      </div>

      {description?.trim() && (
        <p className="mt-1.5 text-xs text-muted-foreground">
          {description.trim()}
        </p>
      )}

      <ul className="mt-3 space-y-1.5 border-t pt-3">
        {limits.map((row) => {
          const maxNum =
            row.canAccess &&
            !row.unlimited &&
            row.maxItems !== '' &&
            row.maxItems !== null &&
            row.maxItems !== undefined
              ? Number(row.maxItems)
              : null;

          const text = formatPlanLimitWording({
            limitType: row.limitType,
            canAccess: row.canAccess,
            maxItems:
              maxNum !== null && Number.isFinite(maxNum) ? maxNum : null,
          });

          return (
            <li
              key={row.limitType}
              className="flex items-center gap-2 text-xs"
            >
              {row.canAccess ? (
                <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
              ) : (
                <X className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
              )}
              <span
                className={
                  row.canAccess ? 'text-foreground' : 'text-muted-foreground'
                }
              >
                {text}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
