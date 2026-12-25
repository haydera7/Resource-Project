'use client';

import { Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DateRangePreset } from '@/lib/report-helpers';
import { cn } from '@/lib/utils';

const PRESET_OPTIONS: Array<{ value: DateRangePreset; label: string }> = [
  { value: 'today', label: 'Today' },
  { value: 'last7', label: 'Last 7 days' },
  { value: 'last30', label: 'Last 30 days' },
  { value: 'thisMonth', label: 'This month' },
  { value: 'all', label: 'All time' },
  { value: 'custom', label: 'Custom' },
];

export interface DateRangeBarProps {
  preset: DateRangePreset;
  from?: string;
  to?: string;
  onPresetChange: (preset: DateRangePreset) => void;
  onCustomChange: (from: string, to: string) => void;
}

export function DateRangeBar({
  preset,
  from = '',
  to = '',
  onPresetChange,
  onCustomChange,
}: DateRangeBarProps) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border bg-card p-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-1.5">
        <Calendar className="mr-1 h-4 w-4 text-muted-foreground" />
        {PRESET_OPTIONS.map((opt) => (
          <Button
            key={opt.value}
            type="button"
            size="sm"
            variant={preset === opt.value ? 'default' : 'outline'}
            className={cn('h-8 text-xs')}
            onClick={() => onPresetChange(opt.value)}
          >
            {opt.label}
          </Button>
        ))}
      </div>

      {preset === 'custom' && (
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
            From
            <input
              type="date"
              value={from}
              onChange={(e) => onCustomChange(e.target.value, to)}
              className="h-8 w-36 rounded-md border bg-background px-2 text-xs text-foreground"
            />
          </label>
          <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
            To
            <input
              type="date"
              value={to}
              onChange={(e) => onCustomChange(from, e.target.value)}
              className="h-8 w-36 rounded-md border bg-background px-2 text-xs text-foreground"
            />
          </label>
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        Payments are counted by submission date (Africa/Addis_Ababa).
      </p>
    </div>
  );
}
