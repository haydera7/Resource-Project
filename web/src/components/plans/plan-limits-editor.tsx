'use client';

import { PLAN_LIMIT_LABELS } from '@/lib/plan-helpers';
import { PlanLimitRowInput } from '@/lib/plan-schemas';
import { cn } from '@/lib/utils';

export interface PlanLimitsEditorProps {
  value: PlanLimitRowInput[];
  onChange: (next: PlanLimitRowInput[]) => void;
  disabled?: boolean;
  errors?: Array<{ maxItems?: { message?: string } } | undefined>;
}

export function PlanLimitsEditor({
  value,
  onChange,
  disabled = false,
  errors,
}: PlanLimitsEditorProps) {
  const updateRow = (
    index: number,
    patch: Partial<PlanLimitRowInput>,
  ) => {
    const next = value.map((row, idx) =>
      idx === index ? { ...row, ...patch } : row,
    );
    onChange(next);
  };

  return (
    <div className="space-y-2 rounded-md border p-3">
      <div className="grid grid-cols-12 gap-2 border-b pb-2 text-xs font-medium text-muted-foreground">
        <span className="col-span-4">Content Type</span>
        <span className="col-span-2 text-center">Allow</span>
        <span className="col-span-3 text-center">Unlimited</span>
        <span className="col-span-3">Max Items</span>
      </div>

      {value.map((row, index) => {
        const label = PLAN_LIMIT_LABELS[row.limitType];
        const controlsDisabled = disabled || !row.canAccess;
        const maxDisabled = controlsDisabled || row.unlimited;
        const rowError = errors?.[index]?.maxItems?.message;

        return (
          <div key={row.limitType} className="space-y-1">
            <div className="grid grid-cols-12 items-center gap-2 py-1">
              <span className="col-span-4 text-sm font-medium">{label}</span>

              <div className="col-span-2 flex justify-center">
                <button
                  type="button"
                  role="switch"
                  aria-checked={row.canAccess}
                  aria-label={`Allow access for ${label}`}
                  disabled={disabled}
                  onClick={() => {
                    const nextAccess = !row.canAccess;
                    updateRow(index, {
                      canAccess: nextAccess,
                      ...(nextAccess
                        ? {}
                        : { unlimited: false, maxItems: '' }),
                    });
                  }}
                  className={cn(
                    'relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
                    row.canAccess ? 'bg-primary' : 'bg-input',
                  )}
                >
                  <span
                    className={cn(
                      'pointer-events-none block h-4 w-4 rounded-full bg-background shadow-sm transition-transform',
                      row.canAccess ? 'translate-x-4' : 'translate-x-0',
                    )}
                  />
                </button>
              </div>

              <div className="col-span-3 flex items-center justify-center gap-1.5">
                <input
                  id={`unlimited-${row.limitType}`}
                  type="checkbox"
                  checked={row.unlimited}
                  disabled={controlsDisabled}
                  aria-label={`Unlimited for ${label}`}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    updateRow(index, {
                      unlimited: checked,
                      maxItems: checked ? '' : row.maxItems ?? 1,
                    });
                  }}
                  className="h-4 w-4 rounded border-input"
                />
                <label
                  htmlFor={`unlimited-${row.limitType}`}
                  className={cn(
                    'text-xs',
                    controlsDisabled
                      ? 'text-muted-foreground/50'
                      : 'text-foreground',
                  )}
                >
                  Unlimited
                </label>
              </div>

              <div className="col-span-3">
                <input
                  type="number"
                  min={1}
                  step={1}
                  disabled={maxDisabled}
                  aria-label={`Max items for ${label}`}
                  placeholder={row.unlimited ? '∞' : 'e.g. 10'}
                  value={
                    row.maxItems === null || row.maxItems === undefined
                      ? ''
                      : String(row.maxItems)
                  }
                  onChange={(e) =>
                    updateRow(index, {
                      maxItems: e.target.value === '' ? '' : e.target.value,
                    })
                  }
                  className="flex h-8 w-full rounded-md border bg-background px-2 py-1 text-sm disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-50"
                />
              </div>
            </div>
            {rowError && (
              <p className="text-right text-xs text-destructive">{rowError}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}
